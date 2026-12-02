import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { validateEnv } from '../src/config/env.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import User from '../src/models/User.js';
import JobApplication, {
  APPLICATION_STATUSES,
  JOB_TYPES,
} from '../src/models/JobApplication.js';

describe('Phase 4 Database Configuration & Mongoose Schemas', () => {
  it('validateEnv requires valid MONGO_URI in development/production and allows omission in test', () => {
    assert.throws(
      () => validateEnv({ NODE_ENV: 'development' }, { requireMongoUri: true }),
      /MONGO_URI is required/
    );
    assert.throws(
      () => validateEnv({ NODE_ENV: 'production', CLIENT_URL: 'https://app.example.com' }, { requireMongoUri: true }),
      /MONGO_URI is required/
    );
    assert.throws(
      () => validateEnv({ MONGO_URI: 'http://invalid-uri' }, { requireMongoUri: true }),
      /MONGO_URI must start with mongodb:\/\/ or mongodb\+srv:\/\//
    );

    const testConfig = validateEnv({ NODE_ENV: 'test' }, { requireMongoUri: false });
    assert.equal(testConfig.mongoUri, '');

    const validConfig = validateEnv(
      {
        NODE_ENV: 'development',
        MONGO_URI: 'mongodb+srv://user:pass@cluster.example.mongodb.net/job_tracker',
        JWT_SECRET: 'test_jwt_secret_for_env_validation_32c',
      },
      { requireMongoUri: true }
    );
    assert.ok(validConfig.mongoUri.startsWith('mongodb+srv://'));
  });

  it('connectDatabase rejects empty URI cleanly without exposing secrets', async () => {
    await assert.rejects(
      () => connectDatabase(''),
      /Cannot connect to MongoDB: MONGO_URI is not configured/
    );
  });

  it('User schema validates required fields, normalizes email, and hides passwordHash', async () => {
    const emptyUser = new User({});
    await assert.rejects(() => emptyUser.validate(), (err) => {
      assert.ok(err.errors.name);
      assert.ok(err.errors.email);
      assert.ok(err.errors.passwordHash);
      return true;
    });

    const invalidEmailUser = new User({
      name: 'Akash Das',
      email: 'invalid-email',
      passwordHash: 'hashed_secret_value',
    });
    await assert.rejects(() => invalidEmailUser.validate(), (err) => {
      assert.ok(err.errors.email);
      return true;
    });

    const validUser = new User({
      name: '  Akash Das  ',
      email: '  AKASH@EXAMPLE.COM ',
      passwordHash: 'hashed_secret_value',
    });
    await validUser.validate();
    assert.equal(validUser.name, 'Akash Das');
    assert.equal(validUser.email, 'akash@example.com');

    assert.equal(User.schema.path('email').options.unique, true);
    assert.equal(User.schema.path('passwordHash').options.select, false);
  });

  it('JobApplication schema validates required fields, status/jobType enums, URL, dates, and indexes', async () => {
    const emptyApp = new JobApplication({});
    await assert.rejects(() => emptyApp.validate(), (err) => {
      assert.ok(err.errors.user);
      assert.ok(err.errors.company);
      assert.ok(err.errors.jobTitle);
      return true;
    });

    const userId = new mongoose.Types.ObjectId();

    const invalidApp = new JobApplication({
      user: userId,
      company: 'Acme Corp',
      jobTitle: 'Full Stack Developer',
      status: 'Pending',
      jobType: 'Freelance',
      jobUrl: 'ftp://invalid.example.com',
      appliedDate: new Date('2026-12-10'),
      deadline: new Date('2026-12-01'),
    });
    await assert.rejects(() => invalidApp.validate(), (err) => {
      assert.ok(err.errors.status);
      assert.ok(err.errors.jobType);
      assert.ok(err.errors.jobUrl);
      assert.ok(err.errors.deadline);
      return true;
    });

    const validApp = new JobApplication({
      user: userId,
      company: 'Northstar Systems',
      jobTitle: 'Junior Full Stack Developer',
      location: 'Bengaluru',
      jobType: 'Full-Time',
      salary: '10 LPA',
      jobUrl: 'https://careers.northstar.example/jobs/101',
      appliedDate: new Date('2026-12-01'),
      deadline: new Date('2026-12-15'),
      status: 'Interview',
      notes: 'Technical round scheduled.',
    });
    await validApp.validate();
    assert.equal(validApp.status, 'Interview');
    assert.equal(APPLICATION_STATUSES.length, 6);
    assert.equal(JOB_TYPES.length, 5);
    assert.equal(JobApplication.schema.path('user').options.ref, 'User');

    const indexes = JobApplication.schema.indexes().map(([fields]) => fields);
    assert.ok(indexes.some((idx) => idx.user === 1 && idx.createdAt === -1));
    assert.ok(indexes.some((idx) => idx.user === 1 && idx.status === 1));
  });

  it('connectDatabase handles connection failure cleanly without exposing credentials and disconnectDatabase is idempotent', async () => {
    // disconnectDatabase when already disconnected (readyState === 0) is a safe no-op
    await assert.doesNotReject(() => disconnectDatabase());

    // Simulate connection failure on a credentialed URI without exposing user/password
    const origConnect = mongoose.connect;
    mongoose.connect = async () => {
      throw new Error('ECONNREFUSED 127.0.0.1:27099');
    };
    try {
      await assert.rejects(
        () => connectDatabase('mongodb://secretUser:secretPass@127.0.0.1:27099/job_tracker'),
        (err) => {
          assert.match(err.message, /ECONNREFUSED/);
          assert.equal(err.message.includes('secretPass'), false);
          return true;
        }
      );
    } finally {
      mongoose.connect = origConnect;
    }
  });
});
