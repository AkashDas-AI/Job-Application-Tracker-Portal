import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import apiClient, { clearCsrfTokenMemory } from '../src/services/apiClient.js';
import {
  listApplications,
  createApplication,
  updateApplication,
  deleteApplication,
} from '../src/features/applications/services/applicationService.js';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
} from '../src/features/auth/services/authService.js';

const origAdapter = apiClient.defaults.adapter;

describe('Frontend Service & CSRF Interceptor Tests (Mocked Axios Adapter)', () => {
  beforeEach(() => {
    clearCsrfTokenMemory();
  });

  afterEach(() => {
    apiClient.defaults.adapter = origAdapter;
    clearCsrfTokenMemory();
  });

  it('apiClient caches CSRF token in memory, attaches X-CSRF-Token to mutating requests, and clears on logout', async () => {
    let csrfFetchCount = 0;
    const seenHeaders = [];

    apiClient.defaults.adapter = async (config) => {
      if (config.url === '/auth/csrf-token') {
        csrfFetchCount += 1;
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: { success: true, csrfToken: 'csrf_mem_token_1' },
        };
      }
      seenHeaders.push({ method: config.method, url: config.url, csrf: config.headers['X-CSRF-Token'] });
      if (config.url === '/auth/login') {
        return { status: 200, statusText: 'OK', headers: {}, config, data: { user: { id: 'u1', email: 'a@b.com' } } };
      }
      if (config.url === '/applications') {
        return { status: 201, statusText: 'Created', headers: {}, config, data: { application: { id: 'a1' } } };
      }
      if (config.url === '/auth/logout') {
        return { status: 200, statusText: 'OK', headers: {}, config, data: { success: true } };
      }
      return { status: 200, statusText: 'OK', headers: {}, config, data: { user: { id: 'u1' } } };
    };

    const user = await loginUser({ email: 'a@b.com', password: 'Password123' });
    assert.equal(user.id, 'u1');

    await createApplication({ company: 'Acme', jobTitle: 'Dev' });
    assert.equal(csrfFetchCount, 1);

    await logoutUser();
    assert.equal(csrfFetchCount, 1);

    // After logoutUser() clears CSRF memory, next mutating call fetches a fresh CSRF token
    await createApplication({ company: 'Beta', jobTitle: 'QA' });
    assert.equal(csrfFetchCount, 2);
    assert.ok(seenHeaders.every((h) => h.csrf === 'csrf_mem_token_1'));
  });

  it('applicationService and authService unwrap payloads and propagate API error responses', async () => {
    apiClient.defaults.adapter = async (config) => {
      if (config.url === '/auth/csrf-token') {
        return { status: 200, statusText: 'OK', headers: {}, config, data: { csrfToken: 'tok' } };
      }
      if (config.url === '/auth/me') {
        const err = new Error('Unauthorized');
        err.response = { status: 401, data: { success: false, message: 'Not authenticated.' } };
        throw err;
      }
      if (config.url === '/applications' && config.method === 'get') {
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: { applications: [{ id: '1' }], pagination: { page: 1, totalPages: 1 }, count: 1 },
        };
      }
      if (config.url === '/applications/1' && config.method === 'patch') {
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: { application: { id: '1', status: 'Offer' } },
        };
      }
      if (config.url === '/applications/1' && config.method === 'delete') {
        const err = new Error('Forbidden');
        err.response = { status: 403, data: { success: false, message: 'Access denied.' } };
        throw err;
      }
      return { status: 200, statusText: 'OK', headers: {}, config, data: {} };
    };

    await assert.rejects(() => fetchCurrentUser(), (err) => err.response?.status === 401);

    const list = await listApplications({ page: 1 });
    assert.equal(list.count, 1);
    assert.equal(list.applications[0].id, '1');

    const updated = await updateApplication('1', { status: 'Offer' });
    assert.equal(updated.status, 'Offer');

    await assert.rejects(() => deleteApplication('1'), (err) => err.response?.status === 403);
  });
});
