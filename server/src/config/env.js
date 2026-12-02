import dotenv from 'dotenv';

dotenv.config();

const ALLOWED_NODE_ENVS = ['development', 'test', 'production'];

/**
 * Validates Phase 3 environment variables and returns normalized config.
 * Throws a descriptive Error if any provided value is invalid.
 */
export function validateEnv(rawEnv = process.env) {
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

  if (errors.length > 0) {
    throw new Error(`Invalid environment configuration: ${errors.join(' ')}`);
  }

  return {
    port,
    nodeEnv,
    clientUrl,
  };
}

const env = validateEnv(process.env);

export default env;
