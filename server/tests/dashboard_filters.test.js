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
const USER_B_ID = new mongoose.Types.ObjectId('507f1f77bcf86cd799439042');
let mockDocs = [];

const origUserFindById = User.findById;
const origCountDocuments = JobApplication.countDocuments;
const origFind = JobApplication.find;
const origAggregate = JobApplication.aggregate;

function matchesFilter(doc, filter) {
  if (filter.user && String(doc.user) !== String(filter.user)) return false;
  if (filter.status && doc.status !== filter.status) return false;
  if (filter.$or) {
    const matched = filter.$or.some((cond) => {
      const [key, regex] = Object.entries(cond)[0];
      return regex.test(doc[key] || '');
    });
    if (!matched) return false;
  }
  return true;
}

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

  JobApplication.countDocuments = async (filter) =>
    mockDocs.filter((d) => matchesFilter(d, filter)).length;

  JobApplication.find = (filter) => {
    let list = mockDocs.filter((d) => matchesFilter(d, filter));
    const chain = {
      sort: (spec) => {
        const [[field, dir]] = Object.entries(spec);
        list = [...list].sort((a, b) => {
          const av = a[field];
          const bv = b[field];
          if (av < bv) return -1 * dir;
          if (av > bv) return 1 * dir;
          return String(a._id).localeCompare(String(b._id)) * dir;
        });
        return chain;
      },
      skip: (n) => {
        list = list.slice(n);
        return chain;
      },
      limit: async (n) => list.slice(0, n),
    };
    return chain;
  };

  JobApplication.aggregate = async (pipeline) => {
    const matchStage = pipeline.find((s) => s.$match)?.$match || {};
    const matched = mockDocs.filter((d) => matchesFilter(d, matchStage));

    if (pipeline.some((s) => s.$facet)) {
      const statusMap = new Map();
      const monthMap = new Map();
      for (const doc of matched) {
        statusMap.set(doc.status, (statusMap.get(doc.status) || 0) + 1);
        if (doc.appliedDate) {
          const m = new Date(doc.appliedDate).toISOString().slice(0, 7);
          monthMap.set(m, (monthMap.get(m) || 0) + 1);
        }
      }

      const statusCounts = Array.from(statusMap.entries()).map(([_id, count]) => ({ _id, count }));
      const monthlyActivity = Array.from(monthMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(0, 6)
        .map(([_id, count]) => ({ _id, count }));
      const recentApplications = [...matched]
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 5)
        .map((d) => ({
          id: String(d._id),
          company: d.company,
          jobTitle: d.jobTitle,
          location: d.location,
          status: d.status,
          appliedDate: d.appliedDate,
          deadline: d.deadline,
        }));
      const upcomingDeadlines = matched
        .filter((d) => d.deadline && !['Offer', 'Rejected'].includes(d.status))
        .sort((a, b) => a.deadline - b.deadline)
        .slice(0, 5)
        .map((d) => ({
          id: String(d._id),
          company: d.company,
          jobTitle: d.jobTitle,
          status: d.status,
          deadline: d.deadline,
        }));

      return [{ statusCounts, monthlyActivity, recentApplications, upcomingDeadlines }];
    }

    // Deadline sort aggregation
    const sortStage = pipeline.find((s) => s.$sort)?.$sort || {};
    const skipStage = pipeline.find((s) => s.$skip)?.$skip || 0;
    const limitStage = pipeline.find((s) => s.$limit)?.$limit || 10;
    const dir = sortStage.deadline || 1;

    return [...matched]
      .sort((a, b) => {
        const aHas = a.deadline ? 0 : 1;
        const bHas = b.deadline ? 0 : 1;
        if (aHas !== bHas) return aHas - bHas;
        if (!a.deadline && !b.deadline) return 0;
        return (a.deadline - b.deadline) * dir;
      })
      .slice(skipStage, skipStage + limitStage);
  };
}

function restoreMocks() {
  User.findById = origUserFindById;
  JobApplication.countDocuments = origCountDocuments;
  JobApplication.find = origFind;
  JobApplication.aggregate = origAggregate;
}

describe('Phase 7 Dashboard Analytics & Application Querying (Mocked DB)', () => {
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
    mockDocs = [
      {
        _id: new mongoose.Types.ObjectId('65f1a2b3c4d5e6f7a8b9c001'),
        user: USER_A_ID,
        company: 'Beta Labs',
        jobTitle: 'Backend Developer',
        location: 'Bengaluru',
        status: 'Applied',
        appliedDate: new Date('2026-11-10T00:00:00Z'),
        deadline: new Date('2026-12-20T00:00:00Z'),
        createdAt: new Date('2026-11-10T00:00:00Z'),
      },
      {
        _id: new mongoose.Types.ObjectId('65f1a2b3c4d5e6f7a8b9c002'),
        user: USER_A_ID,
        company: 'Alpha Corp',
        jobTitle: 'Full Stack Engineer',
        location: 'Remote',
        status: 'Interview',
        appliedDate: new Date('2026-12-01T00:00:00Z'),
        deadline: null,
        createdAt: new Date('2026-12-01T00:00:00Z'),
      },
      {
        _id: new mongoose.Types.ObjectId('65f1a2b3c4d5e6f7a8b9c003'),
        user: USER_A_ID,
        company: 'Zeta Systems',
        jobTitle: 'React Engineer',
        location: 'Pune',
        status: 'Offer',
        appliedDate: new Date('2026-12-02T00:00:00Z'),
        deadline: new Date('2026-12-10T00:00:00Z'),
        createdAt: new Date('2026-12-02T00:00:00Z'),
      },
      {
        _id: new mongoose.Types.ObjectId('65f1a2b3c4d5e6f7a8b9c004'),
        user: USER_B_ID,
        company: 'Other User Inc',
        jobTitle: 'Secret Role',
        location: 'Delhi',
        status: 'Rejected',
        appliedDate: new Date('2026-12-02T00:00:00Z'),
        deadline: null,
        createdAt: new Date('2026-12-02T00:00:00Z'),
      },
    ];
  });

  it('GET /api/dashboard/stats requires auth and isolates & reconciles user stats', async () => {
    const unauth = await fetch(`${baseUrl}/api/dashboard/stats`);
    assert.equal(unauth.status, 401);

    const tokenA = `access_token=${signAuthToken(USER_A_ID)}`;
    const resA = await fetch(`${baseUrl}/api/dashboard/stats`, { headers: { Cookie: tokenA } });
    assert.equal(resA.status, 200);
    const bodyA = await resA.json();
    assert.equal(bodyA.stats.totalApplications, 3);
    assert.equal(bodyA.stats.applied, 1);
    assert.equal(bodyA.stats.interview, 1);
    assert.equal(bodyA.stats.offer, 1);
    assert.equal(bodyA.stats.rejected, 0);
    assert.equal(
      bodyA.stats.applied +
        bodyA.stats.underReview +
        bodyA.stats.shortlisted +
        bodyA.stats.interview +
        bodyA.stats.offer +
        bodyA.stats.rejected,
      bodyA.stats.totalApplications
    );

    // Empty collection -> zero-value stats
    mockDocs = [];
    const emptyRes = await fetch(`${baseUrl}/api/dashboard/stats`, { headers: { Cookie: tokenA } });
    assert.equal(emptyRes.status, 200);
    const emptyBody = await emptyRes.json();
    assert.equal(emptyBody.stats.totalApplications, 0);
    assert.deepEqual(emptyBody.recentApplications, []);
  });

  it('GET /api/applications validates query params and supports search, filter, sort, and pagination', async () => {
    const tokenA = `access_token=${signAuthToken(USER_A_ID)}`;

    // Invalid query params -> 400
    assert.equal(
      (await fetch(`${baseUrl}/api/applications?status=Bogus`, { headers: { Cookie: tokenA } })).status,
      400
    );
    assert.equal(
      (await fetch(`${baseUrl}/api/applications?sort=passwordHash`, { headers: { Cookie: tokenA } })).status,
      400
    );
    assert.equal(
      (await fetch(`${baseUrl}/api/applications?limit=200`, { headers: { Cookie: tokenA } })).status,
      400
    );

    // Search + status filter combined (never returns User B's docs)
    const searchRes = await (
      await fetch(`${baseUrl}/api/applications?search=alpha&status=Interview`, {
        headers: { Cookie: tokenA },
      })
    ).json();
    assert.equal(searchRes.pagination.totalResults, 1);
    assert.equal(searchRes.applications[0].company, 'Alpha Corp');

    // Sort company_asc + pagination limit=2
    const page1 = await (
      await fetch(`${baseUrl}/api/applications?sort=company_asc&page=1&limit=2`, {
        headers: { Cookie: tokenA },
      })
    ).json();
    assert.equal(page1.pagination.totalResults, 3);
    assert.equal(page1.pagination.totalPages, 2);
    assert.equal(page1.applications.length, 2);
    assert.equal(page1.applications[0].company, 'Alpha Corp');
    assert.equal(page1.applications[1].company, 'Beta Labs');

    const page2 = await (
      await fetch(`${baseUrl}/api/applications?sort=company_asc&page=2&limit=2`, {
        headers: { Cookie: tokenA },
      })
    ).json();
    assert.equal(page2.applications.length, 1);
    assert.equal(page2.applications[0].company, 'Zeta Systems');

    // Deadline asc puts non-null deadlines first and null deadlines last
    const dlAsc = await (
      await fetch(`${baseUrl}/api/applications?sort=deadline_asc`, {
        headers: { Cookie: tokenA },
      })
    ).json();
    assert.equal(dlAsc.applications[0].company, 'Zeta Systems');
    assert.equal(dlAsc.applications[1].company, 'Beta Labs');
    assert.equal(dlAsc.applications[2].company, 'Alpha Corp');
  });
});
