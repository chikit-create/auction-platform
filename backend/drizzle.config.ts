import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

const url = (process.env.DATABASE_URL ?? './data/auction.db').startsWith('file:')
  ? (process.env.DATABASE_URL as string)
  : `file:${process.env.DATABASE_URL ?? './data/auction.db'}`;

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  dbCredentials: { url },
});
