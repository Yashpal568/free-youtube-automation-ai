const fs = require('fs');
const c = {
  SUPABASE_URL: process.env.SUPABASE_URL || '',
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || '',
  GOOGLE_OAUTH_CLIENT_ID: process.env.GOOGLE_OAUTH_CLIENT_ID || ''
};
if (!c.SUPABASE_URL || !c.SUPABASE_ANON_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_ANON_KEY env vars');
  process.exit(1);
}
fs.writeFileSync('config.js', 'window.CREATORPILOT_CONFIG=' + JSON.stringify(c) + ';\n', 'utf8');
console.log('Generated config.js from Vercel environment variables.');
