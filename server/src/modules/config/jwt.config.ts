import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { registerAs } from '@nestjs/config';

function resolveRsaKey(envKey: string, fileName: string): string {
  const fromEnv = process.env[envKey];
  if (fromEnv?.trim()) {
    return fromEnv.replace(/\\n/g, '\n');
  }

  const keyPath = join(process.cwd(), 'keys', fileName);
  if (existsSync(keyPath)) {
    return readFileSync(keyPath, 'utf8');
  }

  throw new Error(
    `[jwtConfig] Missing RSA key: set ${envKey} or provide keys/${fileName}`,
  );
}

export const jwtConfig = registerAs('jwt', () => ({
  accessPrivateKey: resolveRsaKey(
    'JWT_ACCESS_PRIVATE_KEY',
    'access-private.pem',
  ),
  accessPublicKey: resolveRsaKey('JWT_ACCESS_PUBLIC_KEY', 'access-public.pem'),
  accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
  refreshPrivateKey: resolveRsaKey(
    'JWT_REFRESH_PRIVATE_KEY',
    'refresh-private.pem',
  ),
  refreshPublicKey: resolveRsaKey(
    'JWT_REFRESH_PUBLIC_KEY',
    'refresh-public.pem',
  ),
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
}));
