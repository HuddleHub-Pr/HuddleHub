import type { ConfigType } from '@nestjs/config';
import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSource, type DataSourceOptions } from 'typeorm';
import { databaseConfig } from '../config/database.config.js';

type DatabaseConfig = ConfigType<typeof databaseConfig>;

export function createPostgresDataSourceOptions(
  db: DatabaseConfig,
): DataSourceOptions {
  return {
    type: 'postgres',
    host: db.postgres.host,
    port: db.postgres.port,
    username: db.postgres.username,
    password: db.postgres.password,
    database: db.postgres.database,
    logging: process.env.NODE_ENV === 'development',
    synchronize: process.env.NODE_ENV === 'development',
    entities: [import.meta.dirname + '/../entities/**/*.entity{.js,.ts}'],
    migrations: [import.meta.dirname + '/migrations/*{.js,.ts}'],
  };
}

export function createPostgresModuleOptions(
  db: DatabaseConfig,
): TypeOrmModuleOptions {
  return {
    ...createPostgresDataSourceOptions(db),
    entities: [],
    migrations: [],
    autoLoadEntities: true,
  };
}

// Standalone DataSource factory for TypeORM CLI migrations
export const createPostgresDataSource = () =>
  new DataSource(createPostgresDataSourceOptions(databaseConfig()));
