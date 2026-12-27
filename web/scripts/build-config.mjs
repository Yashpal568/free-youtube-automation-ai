/**
 * Generates public-deploy/config.js from environment variables (or local .env file).
 * Usage: node scripts/build-config.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const envPath = path.join(rootDir, '.env');
const outPath = path.join(rootDir, 'public-deploy', 'config.js');

const fileEnv = {};
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    fileEnv[key] = val;
  }
}

const SUPABASE_URL = process.env.SUPABASE_URL || fileEnv.SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || fileEnv.SUPABASE_ANON_KEY || '';
const GOOGLE_OAUTH_CLIENT_ID = process.env.GOOGLE_OAUTH_CLIENT_ID || fileEnv.GOOGLE_OAUTH_CLIENT_ID || '';

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY in environment / .env');
  process.exit(1);
}

const output = `/**
 * CreatorPilot — Generated Public Client Config (DO NOT EDIT MANUALLY)
 * Generated from environment variables via scripts/build-config.mjs.
 * Only PUBLIC client identifiers are included (protected by Postgres FORCE RLS).
 */
window.CREATORPILOT_CONFIG = {
  SUPABASE_URL: ${JSON.stringify(SUPABASE_URL)},
  SUPABASE_ANON_KEY: ${JSON.stringify(SUPABASE_ANON_KEY)},
  GOOGLE_OAUTH_CLIENT_ID: ${JSON.stringify(GOOGLE_OAUTH_CLIENT_ID)}
};
`;

fs.writeFileSync(outPath, output, 'utf8');
console.log('Generated public-deploy/config.js from environment variables.');
