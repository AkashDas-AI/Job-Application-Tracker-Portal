import dotenv from 'dotenv';

dotenv.config();

const ALLOWED_NODE_ENVS = ['development', 'test', 'production'];

function isTestRunnerProcess() {
  return process.execArgv.includes('--test') || process.argv.some((arg) => arg.endsWith('.test.js'));
}

/**
 * Validates Phase 3–5 environment variables and returns normalized config.
 * Throws a descriptive Error without exposing secret values.
 */
export function validateEnv(rawEnv = process.env, options = {}) {
  const errors = [];

  const nodeEnv = rawEnv.NODE_ENV || 'development';
  if (!ALLOWED_NODE_ENVS.includes(nodeEnv)) {
    errors.push(`NODE_ENV must be one of: ${ALLOWED_NODE_ENVS.join(', ')}.`);
  }

  let port = 5000;
  if (rawEnv.PORT !== undefined && rawEnv.PORT !== '') {
    const parsedPort = Number(rawEnv.PORT);
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
      errors.push('PORT must be an integer between 1 and 65535.');
    } else {
      port = parsedPort;
    }
  }

  if (nodeEnv === 'production' && !rawEnv.CLIENT_URL) {
    errors.push('CLIENT_URL is required when NODE_ENV=production.');
  }

  const clientUrl = rawEnv.CLIENT_URL || 'http://localhost:5173';
  try {
    const parsedUrl = new URL(clientUrl);
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      errors.push('CLIENT_URL must use http:// or https://.');
    }
  } catch {
    errors.push('CLIENT_URL must be a valid URL (e.g., http://localhost:5173).');
  }

  const isTestContext =
    options.requireMongoUri !== undefined
      ? !options.requireMongoUri
      : nodeEnv === 'test' || isTestRunnerProcess();

  const mongoUri = rawEnv.MONGO_URI?.trim() || '';
  if (!isTestContext && !mongoUri) {
    errors.push('MONGO_URI is required to connect to MongoDB.');
  } else if (
    mongoUri &&
    !mongoUri.startsWith('mongodb://') &&
    !mongoUri.startsWith('mongodb+srv://')
  ) {
    errors.push('MONGO_URI must start with mongodb:// or mongodb+srv://.');
  }

  const jwtSecret = rawEnv.JWT_SECRET?.trim() || '';
  if (!isTestContext && !jwtSecret) {
    errors.push('JWT_SECRET is required for authentication.');
  } else if (nodeEnv === 'production' && jwtSecret.length < 32) {
    errors.push('JWT_SECRET must be at least 32 characters in production.');
  }

  const jwtExpiresIn = rawEnv.JWT_EXPIRES_IN?.trim() || '7d';
  const cookieSecure =
    rawEnv.COOKIE_SECURE !== undefined
      ? rawEnv.COOKIE_SECURE === 'true'
      : nodeEnv === 'production';

  if (errors.length > 0) {
    throw new Error(`Invalid environment configuration: ${errors.join(' ')}`);
  }

  return {
    port,
    nodeEnv,
    clientUrl,
    mongoUri,
    jwtSecret: jwtSecret || (isTestContext ? 'test_only_jwt_secret_not_for_production_use_32c' : ''),
    jwtExpiresIn,
    cookieSecure,
  };
}

const env = validateEnv(process.env);

export default env;
