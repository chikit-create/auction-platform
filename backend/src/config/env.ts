import 'dotenv/config';

/**
 * Central, validated environment configuration.
 * Every module imports config from here rather than reading process.env directly,
 * so there is a single place to see and change runtime settings.
 */
function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 4000),
  clientOrigin: required('CLIENT_ORIGIN', 'http://localhost:5173'),
  jwtSecret: required('JWT_SECRET', 'dev-secret-change-me'),
  jwtExpiresIn: required('JWT_EXPIRES_IN', '7d'),
  databaseUrl: required('DATABASE_URL', './data/auction.db'),
  uploadsDir: 'uploads',
} as const;
