import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

const url =
  process.env.DATABASE_URL ||
  process.env.RENDER_POSTGRES_EXTERNAL_URL ||
  process.env.RENDER_POSTGRES_INTERNAL_URL;

if (!url) {
  throw new Error(
    'Missing DATABASE_URL (or RENDER_POSTGRES_EXTERNAL_URL / RENDER_POSTGRES_INTERNAL_URL) for Drizzle.',
  );
}

export default defineConfig({
  schema: './packages/db/src/schema.ts',
  out: './packages/db/drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url,
  },
  verbose: true,
  strict: true,
});
