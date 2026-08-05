import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

// Fix for Windows SSL cert verification failure with Neon's CA
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

export default defineConfig({
  out: './drizzle',
  schema: './src/db/schema.ts',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
