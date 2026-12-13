import dotenv from 'dotenv';
import path from 'path';

// Load packages/backend/.env (works from both src/ via ts-node and dist/ once built).
dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env'), quiet: true });

const NODE_ENVS = ['development', 'production', 'test'] as const;
type NodeEnv = (typeof NODE_ENVS)[number];

export interface Config {
  nodeEnv: NodeEnv;
  port: number;
  jwtSecret: string;
  jwtExpiresIn: number;
  corsOrigin: string | string[];
}

const MIN_SECRET_LENGTH = 32;

export const loadConfig = (env: NodeJS.ProcessEnv = process.env): Config => {
  const errors: string[] = [];

  const nodeEnv = (env.NODE_ENV || 'development') as NodeEnv;
  if (!NODE_ENVS.includes(nodeEnv)) {
    errors.push(`NODE_ENV must be one of ${NODE_ENVS.join(', ')} (got "${env.NODE_ENV}")`);
  }

  const port = Number(env.PORT || 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    errors.push(`PORT must be an integer between 1 and 65535 (got "${env.PORT}")`);
  }

  const jwtSecret = env.JWT_SECRET ?? '';
  if (!jwtSecret) {
    errors.push('JWT_SECRET is required (see .env.example)');
  } else if (nodeEnv === 'production' && jwtSecret.length < MIN_SECRET_LENGTH) {
    errors.push(`JWT_SECRET must be at least ${MIN_SECRET_LENGTH} characters in production`);
  }

  const jwtExpiresIn = Number(env.JWT_EXPIRES_IN || 86400);
  if (!Number.isInteger(jwtExpiresIn) || jwtExpiresIn <= 0) {
    errors.push(`JWT_EXPIRES_IN must be a positive number of seconds (got "${env.JWT_EXPIRES_IN}")`);
  }

  const corsRaw = env.CORS_ORIGIN || '*';
  if (nodeEnv === 'production' && corsRaw === '*') {
    errors.push('CORS_ORIGIN must be set to explicit origin(s) in production (not "*")');
  }
  const corsOrigin = corsRaw === '*' ? '*' : corsRaw.split(',').map((o) => o.trim()).filter(Boolean);

  if (errors.length > 0) {
    throw new Error(`Invalid environment configuration:\n - ${errors.join('\n - ')}`);
  }

  return { nodeEnv, port, jwtSecret, jwtExpiresIn, corsOrigin };
};

export const config: Config = loadConfig();
