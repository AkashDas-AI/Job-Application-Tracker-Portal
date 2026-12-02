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

const USER_A_ID = new mongoose.Types.ObjectId('507f1f77bcf86cd799439031');
const inMemoryApps = new Map();

const origUserFindById = User.findById;
const origAppCreate = JobApplication.create;
const origAppCountDocuments = JobApplication.countDocuments;
const origAppFind = JobApplication.find;
const origAppFindById = JobApplication.findById;
const origAppAggregate = JobApplication.aggregate;

function matchesFilter(item, filter) {
  if (filter.user && String(item.user) !== String(filter.user)) return false;
  if (filter.status && item.status !== filter.status) return false;
  if (filter.$or) {
    const ok = filter.$or.some((cond) => {
      const [field, regex] = Object.entries(cond)[0];
      return regex.test(String(item[field] || ''));
    });
    if (!ok) return false;
  }
  return true;
}

function installMocks() {
  User.findById = async (id) => {
    if (String(id) === String(USER_A_ID)) {
      return { _id: USER_A_ID, name: 'Edge Case User', email: 'edge@example.com' };
    }
    return null;
  };

  JobApplication.create = async (data) => {
    const doc = new JobApplication({
      ...data,
      createdAt: data.createdAt || new Date(),
      updatedAt: new Date(),
    });
    await doc.validate();
    const record = {
      ...doc.toObject(),
      save: async function saveMock() {
        const plain = { ...this };
        delete plain.save;
        delete plain.deleteOne;
        doc.set(plain);
        await doc.validate();
        const updated = {
          ...doc.toObject(),
          updatedAt: new Date(),
          save: record.save,
          deleteOne: record.deleteOne,
        };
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
    return Array.from(inMemoryApps.values()).filter((item) => matchesFilter(item, filter)).length;
  };

  JobApplication.find = (filter) => {
    const items = Array.from(inMemoryApps.values()).filter((item) => matchesFilter(item, filter));
    const state = { sortSpec: { createdAt: -1 }, skipCount: 0, limitCount: 50 };
    const query = {
      sort(spec) {
        state.sortSpec = spec;
        return query;
      },
      skip(n) {
        state.skipCount = n;
        return query;
      },
      limit(n) {
        state.limitCount = n;
        return query;
      },
      then(resolve, reject) {
        try {
          const [[field, dir]] = Object.entries(state.sortSpec);
          const sorted = [...items].sort((a, b) => {
            const av = a[field];
            const bv = b[field];
            if (av === bv) return 0;
            return av > bv ? dir : -dir;
          });
          resolve(sorted.slice(state.skipCount, state.skipCount + state.limitCount));
        } catch (err) {
          reject(err);
        }
      },
    };
    return query;
  };

  JobApplication.findById = async (id) => inMemoryApps.get(String(id)) || null;

  JobApplication.aggregate = async (pipeline) => {
    const matchStage = pipeline.find((s) => s.$match)?.$match || {};
    const docs = Array.from(inMemoryApps.values()).filter((item) => matchesFilter(item, matchStage));

    // Handle deadline_asc / deadline_desc aggregation query
    if (pipeline.some((s) => s.$addFields?.hasDeadline)) {
      const sortStage = pipeline.find((s) => s.$sort)?.$sort || {};
      const dir = sortStage.deadline || 1;
      const skipCount = pipeline.find((s) => s.$skip !== undefined)?.$skip || 0;
      const limitCount = pipeline.find((s) => s.$limit !== undefined)?.$limit || 50;

      const sorted = [...docs].sort((a, b) => {
        const aHas = a.deadline !== null && a.deadline !== undefined ? 0 : 1;
        const bHas = b.deadline !== null && b.deadline !== undefined ? 0 : 1;
        if (aHas !== bHas) return aHas - bHas;
        if (aHas === 1) return 0;
        return (new Date(a.deadline) - new Date(b.deadline)) * dir;
      });
      return sorted.slice(skipCount, skipCount + limitCount);
    }

    // Handle $facet dashboard stats aggregation
    const facetStage = pipeline.find((s) => s.$facet)?.$facet;
    const statusMap = new Map();
    const monthMap = new Map();
    for (const d of docs) {
      statusMap.set(d.status, (statusMap.get(d.status) || 0) + 1);
      const dt = new Date(d.appliedDate || d.createdAt);
      const ym = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
      monthMap.set(ym, (monthMap.get(ym) || 0) + 1);
    }

    const startOfToday = facetStage?.upcomingDeadlines?.[0]?.$match?.deadline?.$gte || new Date(0);
    const upcoming = docs
      .filter(
        (d) =>
          d.deadline &&
          new Date(d.deadline) >= startOfToday &&
          !['Offer', 'Rejected'].includes(d.status)
      )
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
      .slice(0, 5)
      .map((d) => ({
        id: String(d._id),
        company: d.company,
        jobTitle: d.jobTitle,
        status: d.status,
        deadline: d.deadline,
      }));

    return [
      {
        statusCounts: Array.from(statusMap.entries()).map(([_id, count]) => ({ _id, count })),
        monthlyActivity: Array.from(monthMap.entries())
          .sort((a, b) => a[0].localeCompare(b[0]))
          .slice(0, 6)
          .map(([_id, count]) => ({ _id, count })),
        recentApplications: [...docs]
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 5)
          .map((d) => ({
            id: String(d._id),
            company: d.company,
            jobTitle: d.jobTitle,
            location: d.location,
            status: d.status,
            appliedDate: d.appliedDate,
            deadline: d.deadline,
          })),
        upcomingDeadlines: upcoming,
      },
    ];
  };
}

function restoreMocks() {
  User.findById = origUserFindById;
  JobApplication.create = origAppCreate;
  JobApplication.countDocuments = origAppCountDocuments;
  JobApplication.find = origAppFind;
  JobApplication.findById = origAppFindById;
  JobApplication.aggregate = origAppAggregate;
}

async function getCsrf() {
  const res = await fetch(`${baseUrl}/api/auth/csrf-token`);
  const data = await res.json();
  const cookie = res.headers.getSetCookie().find((c) => c.startsWith('csrf_token=')).split(';')[0];
  return { csrfToken: data.csrfToken, csrfCookie: cookie };
}

describe('Phase 9 Edge Cases & Boundary Validation (Mocked DB)', () => {
  before(async () => {
    installMocks();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    restoreMocks();
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    inMemoryApps.clear();
  });

  it('rejects empty PATCH updates, invalid URLs, deadline < appliedDate, and repeated DELETEs cleanly', async () => {
    const { csrfToken, csrfCookie } = await getCsrf();
    const token = `access_token=${signAuthToken(USER_A_ID)}`;

    // Create valid record
    const createRes = await fetch(`${baseUrl}/api/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: `${csrfCookie}; ${token}`, 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({
        company: 'C++ Core Lab',
        jobTitle: 'Systems Engineer (Test)',
        status: 'Applied',
        appliedDate: '2026-12-10',
        deadline: '2026-12-20',
      }),
    });
    assert.equal(createRes.status, 201);
    const { application } = await createRes.json();

    // Empty/unallowlisted PATCH body -> 400
    const emptyPatch = await fetch(`${baseUrl}/api/applications/${application.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: `${csrfCookie}; ${token}`, 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({ user: String(new mongoose.Types.ObjectId()) }),
    });
    assert.equal(emptyPatch.status, 400);

    // PATCH with invalid URL -> 400
    const badUrlPatch = await fetch(`${baseUrl}/api/applications/${application.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: `${csrfCookie}; ${token}`, 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({ jobUrl: 'ftp://invalid.example.com' }),
    });
    assert.equal(badUrlPatch.status, 400);

    // PATCH with deadline earlier than appliedDate -> 400
    const badDeadlinePatch = await fetch(`${baseUrl}/api/applications/${application.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: `${csrfCookie}; ${token}`, 'X-CSRF-Token': csrfToken },
      body: JSON.stringify({ deadline: '2026-12-01' }),
    });
    assert.equal(badDeadlinePatch.status, 400);

    // DELETE nonexistent valid ObjectId -> 404
    const ghostId = new mongoose.Types.ObjectId();
    const delMissing = await fetch(`${baseUrl}/api/applications/${ghostId}`, {
      method: 'DELETE',
      headers: { Cookie: `${csrfCookie}; ${token}`, 'X-CSRF-Token': csrfToken },
    });
    assert.equal(delMissing.status, 404);

    // DELETE existing -> 200, repeated DELETE -> 404
    const delFirst = await fetch(`${baseUrl}/api/applications/${application.id}`, {
      method: 'DELETE',
      headers: { Cookie: `${csrfCookie}; ${token}`, 'X-CSRF-Token': csrfToken },
    });
    assert.equal(delFirst.status, 200);

    const delSecond = await fetch(`${baseUrl}/api/applications/${application.id}`, {
      method: 'DELETE',
      headers: { Cookie: `${csrfCookie}; ${token}`, 'X-CSRF-Token': csrfToken },
    });
    assert.equal(delSecond.status, 404);
  });

  it('safely handles regex metacharacters in search, whitespace search, out-of-range page, and deadline_desc sort', async () => {
    const token = `access_token=${signAuthToken(USER_A_ID)}`;
    await JobApplication.create({
      user: USER_A_ID,
      company: 'C++ Core Lab',
      jobTitle: 'Systems (Senior) [Remote]',
      status: 'Applied',
      appliedDate: new Date('2026-12-01T00:00:00Z'),
      deadline: new Date('2026-12-15T00:00:00Z'),
    });
    await JobApplication.create({
      user: USER_A_ID,
      company: 'Beta Cloud',
      jobTitle: 'Platform Engineer',
      status: 'Interview',
      appliedDate: new Date('2026-12-02T00:00:00Z'),
      deadline: new Date('2026-12-30T00:00:00Z'),
    });
    await JobApplication.create({
      user: USER_A_ID,
      company: 'No Deadline Corp',
      jobTitle: 'QA Engineer',
      status: 'Shortlisted',
      appliedDate: new Date('2026-12-03T00:00:00Z'),
      deadline: null,
    });

    // Regex metacharacters C++ and (Senior) must not crash or inject regex
    const regexSearch = await fetch(
      `${baseUrl}/api/applications?search=${encodeURIComponent('C++')}`,
      { headers: { Cookie: token } }
    );
    assert.equal(regexSearch.status, 200);
    const regexBody = await regexSearch.json();
    assert.equal(regexBody.count, 1);
    assert.equal(regexBody.applications[0].company, 'C++ Core Lab');

    // Whitespace-only search returns all records
    const wsSearch = await fetch(`${baseUrl}/api/applications?search=%20%20%20`, {
      headers: { Cookie: token },
    });
    assert.equal(wsSearch.status, 200);
    assert.equal((await wsSearch.json()).count, 3);

    // Page beyond totalPages returns empty array with accurate metadata
    const highPage = await fetch(`${baseUrl}/api/applications?page=99&limit=2`, {
      headers: { Cookie: token },
    });
    assert.equal(highPage.status, 200);
    const highPageBody = await highPage.json();
    assert.equal(highPageBody.count, 0);
    assert.equal(highPageBody.pagination.totalResults, 3);
    assert.equal(highPageBody.pagination.totalPages, 2);

    // deadline_desc puts latest deadline first and null deadlines last
    const descRes = await fetch(`${baseUrl}/api/applications?sort=deadline_desc`, {
      headers: { Cookie: token },
    });
    assert.equal(descRes.status, 200);
    const descBody = await descRes.json();
    assert.deepEqual(
      descBody.applications.map((a) => a.company),
      ['Beta Cloud', 'C++ Core Lab', 'No Deadline Corp']
    );
  });

  it('excludes Offer/Rejected/past deadlines from upcomingDeadlines and orders monthlyActivity across year boundary', async () => {
    const token = `access_token=${signAuthToken(USER_A_ID)}`;
    const futureDate = new Date(Date.now() + 10 * 86400000);
    const pastDate = new Date(Date.now() - 10 * 86400000);

    await JobApplication.create({
      user: USER_A_ID,
      company: 'Dec 2025 Past',
      jobTitle: 'Analyst',
      status: 'Applied',
      appliedDate: new Date('2025-12-15T00:00:00Z'),
      deadline: pastDate,
    });
    await JobApplication.create({
      user: USER_A_ID,
      company: 'Jan 2026 Offer',
      jobTitle: 'Lead Dev',
      status: 'Offer',
      appliedDate: new Date('2026-01-10T00:00:00Z'),
      deadline: futureDate,
    });
    await JobApplication.create({
      user: USER_A_ID,
      company: 'Jan 2026 Rejected',
      jobTitle: 'DevOps',
      status: 'Rejected',
      appliedDate: new Date('2026-01-12T00:00:00Z'),
      deadline: futureDate,
    });
    await JobApplication.create({
      user: USER_A_ID,
      company: 'Active Upcoming',
      jobTitle: 'Full Stack Dev',
      status: 'Interview',
      appliedDate: new Date('2026-01-15T00:00:00Z'),
      deadline: futureDate,
    });

    const statsRes = await fetch(`${baseUrl}/api/dashboard/stats`, { headers: { Cookie: token } });
    assert.equal(statsRes.status, 200);
    const body = await statsRes.json();

    assert.equal(body.stats.totalApplications, 4);
    assert.deepEqual(
      body.upcomingDeadlines.map((d) => d.company),
      ['Active Upcoming']
    );
    assert.deepEqual(body.monthlyActivity, [
      { month: '2025-12', count: 1 },
      { month: '2026-01', count: 3 },
    ]);

    // Repeated logout succeeds cleanly
    const { csrfToken, csrfCookie } = await getCsrf();
    const logout1 = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: `${csrfCookie}; ${token}`, 'X-CSRF-Token': csrfToken },
    });
    const logout2 = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: csrfCookie, 'X-CSRF-Token': csrfToken },
    });
    assert.equal(logout1.status, 200);
    assert.equal(logout2.status, 200);
  });
});
