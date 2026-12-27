CreatorPilot — Production Deploy Guide
=======================================
1. SUPABASE SETUP (Run Once):
   - Create a project at https://supabase.com/dashboard/projects
   - Open SQL Editor and run the complete script from `supabase/schema.sql`.
   - Sign up in your app using `yash38688@gmail.com` (the trigger auto-sets `is_owner = true` for that email; or run manually):
     update public.profiles set is_owner = true where lower(email) = 'yash38688@gmail.com';

2. CONFIGURE PUBLIC KEYS (`public-deploy/config.js`):
   - Fill in your `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `GOOGLE_OAUTH_CLIENT_ID`.
   - Never put a `service_role` key, Gemini API key, or OAuth client secret in `config.js`.

3. PUBLIC DEPLOY (ONLY `public-deploy/`):
   - Vercel: npx vercel --prod public-deploy
   - Netlify: npx netlify deploy --prod --dir=public-deploy
   - Or upload `public-deploy/` via https://app.netlify.com/drop

4. PRIVATE OWNER ADMIN (NEVER DEPLOY PUBLICLY):
   - Keep `private-owner-only/creatorpilot_owner_admin.html` strictly on your local laptop.
   - It is excluded by `.gitignore` and `.vercelignore`.
   - Double-click it locally, sign in with your Supabase Auth credentials (`yash38688@gmail.com`), and approve ₹99 Pro UTR requests received on `yash38687-1@oksbi`.
