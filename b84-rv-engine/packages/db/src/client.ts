import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { env } from '@b84/config';
import * as schema from './schema';

if (!env.databaseUrl) {
  console.warn(
    '[db] DATABASE_URL is empty. Database commands will fail until you set Render Postgres or local Postgres credentials.',
  );
}

export const sql = postgres(env.databaseUrl, {
  max: 1,
  prepare: false,
  idle_timeout: 20,
});

export const db = drizzle(sql, { schema });

export { schema };
