import type { BullRootModuleOptions } from '@nestjs/bullmq';
import type { ConfigType } from '@nestjs/config';
import type { databaseConfig } from '../config/database.config.js';

type DatabaseConfig = ConfigType<typeof databaseConfig>;

export function createRedisModuleOptions(
  db: DatabaseConfig,
): BullRootModuleOptions {
  return {
    connection: {
      host: db.redis.host,
      port: db.redis.port,
      password: db.redis.password || undefined,
    },
  };
}
