import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';
import JobApplication from '../src/models/JobApplication.js';
import { signAuthToken } from '../src/utils/jwt.js';

let server;
let baseUrl;

const USER_A_ID = new mongoose.Types.ObjectId('507f1f77bcf86cd799439011');
const USER_B_ID = new mongoose.Types.ObjectId('507f1f77bcf86cd799439022');
const inMemoryApps = new Map();

const origUserFindById = User.findById;
const origAppCreate = JobApplication.create;
const origAppCountDocuments = JobApplication.countDocuments;
const origAppFind = JobApplication.find;
const origAppFindById = JobApplication.findById;

function installMocks() {
  User.findById = async (id) => {
    if (String(id) === String(USER_A_ID)) {
      return { _id: USER_A_ID, name: 'User A', email: 'a@example.com' };
    }
    if (String(id) === String(USER_B_ID)) {
      return { _id: USER_B_ID, name: 'User B', email: 'b@example.com' };
    }
    return null;
  };

  JobApplication.create = async (data) => {
    const doc = new JobApplication({
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await doc.validate();
    const record = {
      ...doc.toObject(),
      save: async function saveMock() {
        doc.set(this);
        await doc.validate();
        const updated = { ...doc.toObject(), updatedAt: new Date(), save: record.save, deleteOne: record.deleteOne };
        inMemoryApps.set(String(doc._id), updated);
        return updated;
      },
      deleteOne: async () => {
        inMemoryApps.delete(String(doc._id));
      },
    };
    inMemoryApps.set(String(doc._id), record);
    return record;
  };

  JobApplication.countDocuments = async (filter) => {
    return Array.from(inMemoryApps.values()).filter((item) => {
      if (filter.user && String(item.user) !== String(filter.user)) return false;
      if (filter.status && item.status !== filter.status) return false;
      return true;
    }).length;
  };

  JobApplication.find = (filter) => {
    const list = Array.from(inMemoryApps.values()).filter((item) => {
      if (filter.user && String(item.user) !== String(filter.user)) return false;
      if (filter.status && item.status !== filter.status) return false;
      return true;
    });
    const chain = {
      sort: () => chain,
      skip: (n) => {
        list.splice(0, n);
        return chain;
      },
      limit: async (n) => list.slice(0, n),
    };
    return chain;
  };

  JobApplication.findById = async (id) => {
    return inMemoryApps.get(String(id)) || null;
  };
}

function restoreMocks() {
  User.findById = origUserFindById;
  JobApplication.create = origAppCreate;
  JobApplication.countDocuments = origAppCountDocuments;
  JobApplication.find = origAppFind;
  JobApplication.findById = origAppFindById;
}

async function getCsrf() {
  const res = await fetch(`${baseUrl}/api/auth/csrf-token`);
  const { csrfToken } = await res.json();
  const csrfCookie = res.headers.getSetCookie().find((c) => c.startsWith('csrf_token=')).split(';')[0];
  return { csrfToken, csrfCookie };
}

describe('Phase 6 Job Application CRUD & Ownership Isolation (Mocked DB)', () => {
  before(async () => {
    installMocks();
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
  });

  after(async () => {
    restoreMocks();
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    inMemoryApps.clear();
  });

  it('Rejects unauthenticated requests to all application endpoints with 401', async () => {
    const validId = new mongoose.Types.ObjectId();
    const { csrfToken, csrfCookie } = await getCsrf();

    const getList = await fetch(`${baseUrl}/api/applications`);
    assert.equal(getList.status, 401);

    const postRes = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: csrfCookie, 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({ company: 'Acme', jobTitle: 'Dev' }),
    });
    assert.equal(postRes.status, 401);

    const getOne = await fetch(`${baseUrl}/api/applications/${validId}`);
    assert.equal(getOne.status, 401);

    const patchRes = await fetch(`${baseUrl}/api/applications/${validId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: csrfCookie, 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({ status: 'Interview' }),
    });
    assert.equal(patchRes.status, 401);

    const delRes = await fetch(`${baseUrl}/api/applications/${validId}`, {
      method: 'DELETE',
      headers: { Cookie: csrfCookie, 'X-CSRF-Token': csrfToken },
    });
    assert.equal(delRes.status, 401);
  });

  it('Enforces CSRF, validation, and ObjectId format checks', async () => {
    const tokenA = `access_token=${signAuthToken(USER_A_ID)}`;
    const { csrfToken, csrfCookie } = await getCsrf();

    // Missing CSRF -> 403
    const noCsrf = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: tokenA },
      body: JSON.stringify({ company: 'Acme', jobTitle: 'SWE' }),
    });
    assert.equal(noCsrf.status, 403);

    // Invalid payload -> 400
    const badBody = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: `${csrfCookie}; ${tokenA}`, 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({ company: '', jobTitle: '', status: 'InvalidStatus' }),
    });
    assert.equal(badBody.status, 400);

    // Invalid ObjectId param -> 400
    const badId = await fetch(`${baseUrl}/api/applications/not-an-object-id`, {
      headers: { Cookie: tokenA },
    });
    assert.equal(badId.status, 400);
  });

  it('Supports full CRUD for owner and prevents mass assignment & cross-user access', async () => {
    const tokenA = `access_token=${signAuthToken(USER_A_ID)}`;
    const tokenB = `access_token=${signAuthToken(USER_B_ID)}`;
    const { csrfToken, csrfCookie } = await getCsrf();

    // Create as User A while attempting to spoof `user: USER_B_ID`
    const createRes = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `${csrfCookie}; ${tokenA}`,
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({
        user: String(USER_B_ID),
        company: 'Northstar Systems',
        jobTitle: 'Backend Engineer',
        status: 'Applied',
        appliedDate: '2026-12-01',
        deadline: '2026-12-20',
      }),
    });
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()).application;
    assert.equal(created.user, String(USER_A_ID));
    assert.equal(created.company, 'Northstar Systems');

    // User A sees 1 application; User B sees 0
    const listA = await (await fetch(`${baseUrl}/api/applications`, { headers: { Cookie: tokenA } })).json();
    const listB = await (await fetch(`${baseUrl}/api/applications`, { headers: { Cookie: tokenB } })).json();
    assert.equal(listA.count, 1);
    assert.equal(listB.count, 0);

    // User B cannot GET, PATCH, or DELETE User A's application (403)
    const getB = await fetch(`${baseUrl}/api/applications/${created.id}`, { headers: { Cookie: tokenB } });
    assert.equal(getB.status, 403);

    const patchB = await fetch(`${baseUrl}/api/applications/${created.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: `${csrfCookie}; ${tokenB}`, 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({ status: 'Offer' }),
    });
    assert.equal(patchB.status, 403);

    const delB = await fetch(`${baseUrl}/api/applications/${created.id}`, {
      method: 'DELETE',
      headers: { Cookie: `${csrfCookie}; ${tokenB}`, 'X-CSRF-Token': csrfToken },
    });
    assert.equal(delB.status, 403);

    // User A updates status -> 200
    const patchA = await fetch(`${baseUrl}/api/applications/${created.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: `${csrfCookie}; ${tokenA}`, 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({ status: 'Interview', notes: 'Round 2 scheduled' }),
    });
    assert.equal(patchA.status, 200);
    const updated = (await patchA.json()).application;
    assert.equal(updated.status, 'Interview');
    assert.equal(updated.notes, 'Round 2 scheduled');

    // User A deletes -> 200, then GET -> 404
    const delA = await fetch(`${baseUrl}/api/applications/${created.id}`, {
      method: 'DELETE',
      headers: { Cookie: `${csrfCookie}; ${tokenA}`, 'X-CSRF-Token': csrfToken },
    });
    assert.equal(delA.status, 200);

    const getAfterDel = await fetch(`${baseUrl}/api/applications/${created.id}`, { headers: { Cookie: tokenA } });
    assert.equal(getAfterDel.status, 404);
  });
});
