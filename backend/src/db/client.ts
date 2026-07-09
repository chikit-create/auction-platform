import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { config } from '../config/env.js';
import * as schema from './schema.js';

/**
 * A local SQLite file accessed through the libsql driver.
 * To move to a hosted database later (e.g. Turso or Postgres), only this file
 * and the Drizzle driver import need to change — application code is unaffected.
 */
const url = config.databaseUrl.startsWith('file:')
  ? config.databaseUrl
  : `file:${config.databaseUrl}`;

export const libsql = createClient({ url });
export const db = drizzle(libsql, { schema });
