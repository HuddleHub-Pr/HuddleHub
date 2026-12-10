import { registerAs } from '@nestjs/config';

function getEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`[databaseConfig] Missing environment variable: ${key}`);
  }
  return value;
}

export const databaseConfig = registerAs('database', () => ({
  postgres: {
    host: getEnv('DB_HOST'),
    port: Number(getEnv('DB_PORT')),
    username: getEnv('DB_USERNAME'),
    password: getEnv('DB_PASSWORD'),
    database: getEnv('DB_NAME'),
  },
  mongo: {
    uri: getEnv('MONGODB_URI'),
  },
  redis: {
    host: getEnv('REDIS_HOST'),
    port: Number(getEnv('REDIS_PORT')),
    password: process.env.REDIS_PASSWORD ?? '',
  },
}));
