import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../src/app.js';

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

  it('GET /api/health returns 200 with status, message, and timestamp', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
    assert.equal(typeof body.message, 'string');
    assert.ok(!Number.isNaN(Date.parse(body.timestamp)));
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
});
