import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import User from '../src/models/User.js';
import { hashPassword, verifyPassword, BCRYPT_SALT_ROUNDS } from '../src/utils/password.js';
import { signAuthToken, verifyAuthToken } from '../src/utils/jwt.js';

let server;
let baseUrl;
const inMemoryUsers = new Map();

// Stub User Mongoose methods for isolated unit/HTTP auth tests (no live Atlas required)
const origFindOne = User.findOne;
const origFindById = User.findById;
const origCreate = User.create;

function installUserMocks() {
  User.findOne = (query) => {
    const found = Array.from(inMemoryUsers.values()).find((u) => u.email === query.email) || null;
    return {
      select: async (fields) => {
        if (!found) return null;
        if (fields === '+passwordHash') return { ...found };
        const { passwordHash: _ph, ...safe } = found;
        return safe;
      },
      then: (resolve, reject) => {
        if (!found) return Promise.resolve(null).then(resolve, reject);
        const { passwordHash: _ph, ...safe } = found;
        return Promise.resolve(safe).then(resolve, reject);
      },
    };
  };

  User.findById = async (id) => {
    const found = inMemoryUsers.get(String(id)) || null;
    if (!found) return null;
    const { passwordHash: _ph, ...safe } = found;
    return safe;
  };

  User.create = async ({ name, email, passwordHash }) => {
    const normalized = email.trim().toLowerCase();
    for (const existing of inMemoryUsers.values()) {
      if (existing.email === normalized) {
        const err = new Error('E11000 duplicate key error');
        err.code = 11000;
        throw err;
      }
    }
    const id = `507f1f77bcf86cd7994390${String(inMemoryUsers.size + 10).padStart(2, '0')}`;
    const doc = {
      _id: id,
      name: name.trim(),
      email: normalized,
      passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    inMemoryUsers.set(id, doc);
    return { ...doc };
  };
}

function restoreUserMocks() {
  User.findOne = origFindOne;
  User.findById = origFindById;
  User.create = origCreate;
}

function extractCookies(res) {
  const setCookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  const jar = {};
  for (const raw of setCookies) {
    const [pair] = raw.split(';');
    const eqIdx = pair.indexOf('=');
    if (eqIdx > 0) {
      jar[pair.slice(0, eqIdx).trim()] = pair.slice(eqIdx + 1).trim();
    }
  }
  return { jar, rawList: setCookies };
}

async function fetchCsrf() {
  const res = await fetch(`${baseUrl}/api/auth/csrf-token`);
  assert.equal(res.status, 200);
  const body = await res.json();
  const { jar } = extractCookies(res);
  return {
    csrfToken: body.csrfToken,
    csrfCookie: `csrf_token=${jar.csrf_token}`,
  };
}

describe('Phase 5 Authentication & Security (Mocked DB)', () => {
  before(async () => {
    installUserMocks();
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
    restoreUserMocks();
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    inMemoryUsers.clear();
  });

  it('Password utility hashes with bcryptjs and verifies safely', async () => {
    assert.ok(BCRYPT_SALT_ROUNDS >= 10);
    const hash = await hashPassword('SecurePass123');
    assert.notEqual(hash, 'SecurePass123');
    assert.ok(hash.startsWith('$2'));
    assert.equal(await verifyPassword('SecurePass123', hash), true);
    assert.equal(await verifyPassword('WrongPass123', hash), false);
  });

  it('JWT utility signs with HS256, verifies valid tokens, and rejects expired or tampered tokens', () => {
    const token = signAuthToken('user-123');
    const decoded = verifyAuthToken(token);
    assert.equal(decoded.sub, 'user-123');

    const expired = signAuthToken('user-123', { expiresIn: '-1s' });
    assert.throws(() => verifyAuthToken(expired), /session expired/i);

    const unsignedToken = jwt.sign({ sub: 'user-123' }, '', { algorithm: 'none' });
    assert.throws(() => verifyAuthToken(unsignedToken), /Invalid authentication token/);
  });

  it('CSRF middleware rejects missing or invalid CSRF tokens on state-changing auth routes', async () => {
    const missingRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Akash Das', email: 'akash@example.com', password: 'Password123' }),
    });
    assert.equal(missingRes.status, 403);

    const { csrfCookie } = await fetchCsrf();
    const invalidRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: csrfCookie,
        'X-CSRF-Token': 'tampered.token',
      },
      body: JSON.stringify({ name: 'Akash Das', email: 'akash@example.com', password: 'Password123' }),
    });
    assert.equal(invalidRes.status, 403);
  });

  it('POST /api/auth/register validates input, hashes password, sets HTTP-only cookie, and rejects duplicates', async () => {
    const { csrfToken, csrfCookie } = await fetchCsrf();

    const invalidRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: csrfCookie,
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({ name: 'A', email: 'bad-email', password: 'short' }),
    });
    assert.equal(invalidRes.status, 400);

    const validRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: csrfCookie,
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({
        name: 'Akash Das',
        email: 'AKASH@example.com',
        password: 'Password123',
      }),
    });
    assert.equal(validRes.status, 201);
    const body = await validRes.json();
    assert.equal(body.success, true);
    assert.equal(body.user.email, 'akash@example.com');
    assert.equal(body.user.passwordHash, undefined);
    assert.equal(body.token, undefined);

    const { jar, rawList } = extractCookies(validRes);
    assert.ok(jar.access_token);
    const accessCookieHeader = rawList.find((c) => c.startsWith('access_token='));
    assert.match(accessCookieHeader, /HttpOnly/i);

    const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: csrfCookie,
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({
        name: 'Akash Das',
        email: 'akash@example.com',
        password: 'Password123',
      }),
    });
    assert.equal(dupRes.status, 409);
  });

  it('POST /api/auth/login, GET /api/auth/me, and POST /api/auth/logout enforce full session lifecycle', async () => {
    const { csrfToken, csrfCookie } = await fetchCsrf();

    await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: csrfCookie,
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({
        name: 'Akash Das',
        email: 'akash@example.com',
        password: 'Password123',
      }),
    });

    // Wrong password & unknown email return generic 401
    const wrongPass = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: csrfCookie, 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({ email: 'akash@example.com', password: 'WrongPassword1' }),
    });
    assert.equal(wrongPass.status, 401);
    const wrongPassBody = await wrongPass.json();

    const unknownUser = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: csrfCookie, 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({ email: 'nobody@example.com', password: 'Password123' }),
    });
    assert.equal(unknownUser.status, 401);
    const unknownBody = await unknownUser.json();
    assert.equal(wrongPassBody.message, unknownBody.message);

    // Valid login
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: csrfCookie, 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({ email: 'akash@example.com', password: 'Password123' }),
    });
    assert.equal(loginRes.status, 200);
    const { jar } = extractCookies(loginRes);
    const authCookie = `access_token=${jar.access_token}`;

    // /api/auth/me without cookie -> 401
    const unauthMe = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(unauthMe.status, 401);

    // /api/auth/me with valid cookie -> 200
    const authMe = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: authCookie },
    });
    assert.equal(authMe.status, 200);
    const meBody = await authMe.json();
    assert.equal(meBody.user.email, 'akash@example.com');
    assert.equal(meBody.user.passwordHash, undefined);

    // /api/auth/me after deleting user -> 401
    inMemoryUsers.delete(meBody.user.id);
    const deletedMe = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: authCookie },
    });
    assert.equal(deletedMe.status, 401);

    // Logout clears access_token cookie
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: `${csrfCookie}; ${authCookie}`, 'X-CSRF-Token': csrfToken },
    });
    assert.equal(logoutRes.status, 200);
    const { jar: clearedJar } = extractCookies(logoutRes);
    assert.equal(clearedJar.access_token, '');

    // Logout followed by /api/auth/me with cleared cookie -> 401
    const postLogoutMe = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: `access_token=${clearedJar.access_token}` },
    });
    assert.equal(postLogoutMe.status, 401);
  });

  it('GET /api/auth/me rejects expired, malformed, and invalid-signature JWTs with 401; CSRF rejects missing header or missing cookie with 403', async () => {
    // Expired JWT via HTTP
    const expiredToken = signAuthToken('507f1f77bcf86cd799439011', { expiresIn: '-1s' });
    const expiredRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: `access_token=${expiredToken}` },
    });
    assert.equal(expiredRes.status, 401);

    // Malformed JWT via HTTP
    const malformedRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: 'access_token=not.a.jwt' },
    });
    assert.equal(malformedRes.status, 401);

    // Invalid signature JWT via HTTP
    const wrongSigToken = jwt.sign({ sub: '507f1f77bcf86cd799439011' }, 'wrong_secret_key_for_test', {
      algorithm: 'HS256',
    });
    const wrongSigRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: `access_token=${wrongSigToken}` },
    });
    assert.equal(wrongSigRes.status, 401);

    // Missing X-CSRF-Token header when csrf_token cookie IS present -> 403
    const { csrfToken, csrfCookie } = await fetchCsrf();
    const missingHeaderRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: csrfCookie },
      body: JSON.stringify({ name: 'Akash Das', email: 'csrf1@example.com', password: 'Password123' }),
    });
    assert.equal(missingHeaderRes.status, 403);

    // Missing csrf_token cookie when X-CSRF-Token header IS present -> 403
    const missingCookieRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({ name: 'Akash Das', email: 'csrf2@example.com', password: 'Password123' }),
    });
    assert.equal(missingCookieRes.status, 403);
  });
});
