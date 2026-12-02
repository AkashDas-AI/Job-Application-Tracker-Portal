import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import app from '../src/app.js';
import { validateEnv } from '../src/config/env.js';
import { createRateLimiter } from '../src/middleware/rateLimiter.js';

let server;
let baseUrl;

describe('Phase 3 Express Backend Foundation', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('GET /api/health returns 200 with safe payload and no secret exposure', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
    assert.equal(typeof body.message, 'string');
    assert.ok(!Number.isNaN(Date.parse(body.timestamp)));
    assert.deepEqual(Object.keys(body).sort(), ['message', 'status', 'success', 'timestamp']);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  });

  it('Unknown route returns 404 with consistent error JSON', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.match(body.message, /Route not found/);
    assert.ok(Array.isArray(body.errors));
  });

  it('Malformed JSON payload returns 400 from centralized error handler', async () => {
    const res = await fetch(`${baseUrl}/api/health`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"badJson":',
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.message, 'Invalid JSON payload');
  });

  it('CORS allows configured origin with credentials and rejects wildcard', async () => {
    const allowedOrigin = 'http://localhost:5173';
    const res = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: allowedOrigin },
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('access-control-allow-origin'), allowedOrigin);
    assert.equal(res.headers.get('access-control-allow-credentials'), 'true');
  });

  it('CORS rejects unauthorized origins with 403 and omits allow-origin header', async () => {
    const res = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://untrusted.example.com' },
    });
    assert.equal(res.status, 403);
    assert.equal(res.headers.get('access-control-allow-origin'), null);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  it('Rate limiter allows requests within limit and returns 429 JSON when exceeded', async () => {
    const limitedApp = express();
    limitedApp.use('/limited', createRateLimiter({ windowMs: 60_000, max: 3 }), (_req, res) => {
      res.status(200).json({ success: true });
    });

    const limitedServer = http.createServer(limitedApp);
    await new Promise((resolve) => limitedServer.listen(0, '127.0.0.1', resolve));
    const { port } = limitedServer.address();

    try {
      for (let i = 0; i < 3; i += 1) {
        const okRes = await fetch(`http://127.0.0.1:${port}/limited`);
        assert.equal(okRes.status, 200);
      }

      const blockedRes = await fetch(`http://127.0.0.1:${port}/limited`);
      assert.equal(blockedRes.status, 429);
      const body = await blockedRes.json();
      assert.equal(body.success, false);
      assert.match(body.message, /Too many requests/);
      assert.deepEqual(body.errors, []);
    } finally {
      await new Promise((resolve) => limitedServer.close(resolve));
    }
  });

  it('validateEnv rejects invalid PORT, NODE_ENV, and CLIENT_URL configurations', () => {
    assert.throws(() => validateEnv({ PORT: 'abc' }), /PORT must be an integer/);
    assert.throws(() => validateEnv({ NODE_ENV: 'staging' }), /NODE_ENV must be one of/);
    assert.throws(() => validateEnv({ CLIENT_URL: 'not-a-url' }), /CLIENT_URL must be a valid URL/);
    assert.throws(
      () => validateEnv({ NODE_ENV: 'production' }),
      /CLIENT_URL is required when NODE_ENV=production/
    );

    const valid = validateEnv({
      PORT: '5050',
      NODE_ENV: 'development',
      CLIENT_URL: 'http://localhost:5173',
    });
    assert.deepEqual(valid, {
      port: 5050,
      nodeEnv: 'development',
      clientUrl: 'http://localhost:5173',
      mongoUri: '',
      jwtSecret: 'test_only_jwt_secret_not_for_production_use_32c',
      jwtExpiresIn: '7d',
      cookieSecure: false,
    });
  });
});
