import type { ConfigType } from '@nestjs/config';
import type { MongooseModuleOptions } from '@nestjs/mongoose';
import type { databaseConfig } from '../config/database.config.js';

type DatabaseConfig = ConfigType<typeof databaseConfig>;

export function createMongoModuleOptions(
  db: DatabaseConfig,
): MongooseModuleOptions {
  return {
    uri: db.mongo.uri,
  };
}
