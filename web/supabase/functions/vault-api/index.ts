// CreatorPilot Option B: Encrypted Cross-Device Vault Edge Function
// Deploy command:
//   npx supabase functions deploy vault-api --project-ref pinubtryuarddqsisogr
//
// Required Supabase Secrets (set in Dashboard -> Edge Functions -> Secrets):
//   VAULT_MASTER_KEY       (random 32+ char secret passphrase — NEVER commit!)
//   GOOGLE_CLIENT_ID       (your Web OAuth Client ID)
//   GOOGLE_CLIENT_SECRET   (your Web OAuth Client Secret — NEVER commit!)
//
// Auto-injected by Supabase:
//   SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
}

// --- AES-256-GCM Encryption (Web Crypto API) ---
async function deriveAesKey(secret: string): Promise<CryptoKey> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret));
  return crypto.subtle.importKey('raw', hash, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

async function encryptText(plain: string, masterKey: string): Promise<string> {
  const key = await deriveAesKey(masterKey);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(plain));
  const packed = new Uint8Array(iv.length + ct.byteLength);
  packed.set(iv, 0);
  packed.set(new Uint8Array(ct), iv.length);
  return btoa(String.fromCharCode(...packed));
}

async function decryptText(b64: string, masterKey: string): Promise<string> {
  const key = await deriveAesKey(masterKey);
  const packed = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const iv = packed.slice(0, 12);
  const ct = packed.slice(12);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
  return new TextDecoder().decode(pt);
}

async function mintYouTubeAccessToken(refreshToken: string, clientId: string, clientSecret: string) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(data.error_description || data.error || 'Failed to refresh YouTube token.');
  }
  return { accessToken: data.access_token as string, expiresIn: Number(data.expires_in || 3500) };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
  const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY') || '';
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const VAULT_MASTER_KEY = Deno.env.get('VAULT_MASTER_KEY') || '';
  const GOOGLE_CLIENT_ID = Deno.env.get('GOOGLE_CLIENT_ID') || '';
  const GOOGLE_CLIENT_SECRET = Deno.env.get('GOOGLE_CLIENT_SECRET') || '';

  if (!VAULT_MASTER_KEY || VAULT_MASTER_KEY.length < 16) {
    return json({ error: 'Server secret VAULT_MASTER_KEY is not configured yet.' }, 500);
  }

  // Authenticate calling user strictly via Supabase JWT
  const authHeader = req.headers.get('Authorization') || '';
  const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user }, error: authErr } = await userClient.auth.getUser();
  if (authErr || !user) return json({ error: 'Unauthorized' }, 401);

  const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
  const body = await req.json().catch(() => ({}));
  const action = String(body.action || '');

  try {
    // 1. STATUS — returns only non-secret flags & masked key hint!
    if (action === 'status') {
      const { data: row } = await admin
        .from('user_secrets')
        .select('gemini_key_mask, yt_refresh_token_enc, yt_channel_id, yt_channel_title, yt_channel_subs, yt_channel_views, yt_channel_videos')
        .eq('user_id', user.id)
        .maybeSingle();

      return json({
        hasGemini: Boolean(row?.gemini_key_mask),
        geminiMask: row?.gemini_key_mask || '',
        hasYouTube: Boolean(row?.yt_refresh_token_enc),
        channel: row?.yt_channel_id
          ? {
              id: row.yt_channel_id,
              title: row.yt_channel_title || 'YouTube Channel',
              subscribers: Number(row.yt_channel_subs || 0),
              views: Number(row.yt_channel_views || 0),
              videoCount: Number(row.yt_channel_videos || 0),
            }
          : null,
      });
    }

    // 2. SAVE GEMINI KEY (verifies live against Google AI Studio, stores AES-256-GCM encrypted)
    if (action === 'save_gemini') {
      const key = String(body.apiKey || '').trim();
      if (key.length < 20) return json({ error: 'Invalid Gemini API key format.' }, 400);
      const checkRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=20&key=${encodeURIComponent(key)}`);
      if (!checkRes.ok) {
        const ej = await checkRes.json().catch(() => ({}));
        return json({ error: ej?.error?.message || `Google rejected key (${checkRes.status}).` }, 400);
      }
      const enc = await encryptText(key, VAULT_MASTER_KEY);
      const mask = `${key.slice(0, 4)}••••••••${key.slice(-4)}`;
      await admin.from('user_secrets').upsert({
        user_id: user.id,
        gemini_key_enc: enc,
        gemini_key_mask: mask,
        updated_at: new Date().toISOString(),
      });
      return json({ ok: true, geminiMask: mask });
    }

    // 3. DELETE GEMINI KEY
    if (action === 'delete_gemini') {
      await admin.from('user_secrets').update({
        gemini_key_enc: null,
        gemini_key_mask: null,
        updated_at: new Date().toISOString(),
      }).eq('user_id', user.id);
      return json({ ok: true });
    }

    // 4. GEMINI PROXY (calls Gemini server-side using decrypted key — raw key never leaves server!)
    if (action === 'gemini_generate') {
      const { data: row } = await admin
        .from('user_secrets')
        .select('gemini_key_enc')
        .eq('user_id', user.id)
        .maybeSingle();
      if (!row?.gemini_key_enc) return json({ error: 'No Gemini API key saved in vault.' }, 400);
      const apiKey = await decryptText(row.gemini_key_enc, VAULT_MASTER_KEY);
      const model = String(body.model || 'gemini-flash-latest');
      const payload = body.payload || {};
      const gRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const gData = await gRes.json().catch(() => ({}));
      return json(gData, gRes.status);
    }

    // 4b. GEMINI FILES API START (returns temporary signed uploadUrl — raw API key NEVER leaves server!)
    if (action === 'gemini_upload_start') {
      const { data: row } = await admin
        .from('user_secrets')
        .select('gemini_key_enc')
        .eq('user_id', user.id)
        .maybeSingle();
      if (!row?.gemini_key_enc) return json({ error: 'No Gemini API key saved in vault.' }, 400);
      const apiKey = await decryptText(row.gemini_key_enc, VAULT_MASTER_KEY);
      const mimeType = String(body.mimeType || 'video/mp4');
      const size = Number(body.size || 0);
      const displayName = String(body.displayName || 'video.mp4').slice(0, 80);
      const startRes = await fetch(
        `https://generativelanguage.googleapis.com/upload/v1beta/files?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: {
            'X-Goog-Upload-Protocol': 'resumable',
            'X-Goog-Upload-Command': 'start',
            'X-Goog-Upload-Header-Content-Length': String(size),
            'X-Goog-Upload-Header-Content-Type': mimeType,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ file: { display_name: displayName } }),
        }
      );
      if (!startRes.ok) {
        const ej = await startRes.json().catch(() => ({}));
        return json({ error: ej?.error?.message || `Files API start failed (${startRes.status})` }, startRes.status);
      }
      const uploadUrl = startRes.headers.get('X-Goog-Upload-URL') || startRes.headers.get('x-goog-upload-url') || '';
      if (!uploadUrl) return json({ error: 'Files API did not return upload URL.' }, 500);
      return json({ ok: true, uploadUrl });
    }

    // 4c. GEMINI FILE STATUS POLL
    if (action === 'gemini_file_status') {
      const { data: row } = await admin
        .from('user_secrets')
        .select('gemini_key_enc')
        .eq('user_id', user.id)
        .maybeSingle();
      if (!row?.gemini_key_enc) return json({ error: 'No Gemini API key saved in vault.' }, 400);
      const apiKey = await decryptText(row.gemini_key_enc, VAULT_MASTER_KEY);
      const name = String(body.name || '');
      if (!name.startsWith('files/')) return json({ error: 'Invalid file name.' }, 400);
      const pRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/${name}?key=${encodeURIComponent(apiKey)}`);
      const pData = await pRes.json().catch(() => ({}));
      return json(pData, pRes.status);
    }

    // 4d. GEMINI FILE CLEANUP
    if (action === 'gemini_file_delete') {
      const { data: row } = await admin
        .from('user_secrets')
        .select('gemini_key_enc')
        .eq('user_id', user.id)
        .maybeSingle();
      if (!row?.gemini_key_enc) return json({ ok: true });
      const apiKey = await decryptText(row.gemini_key_enc, VAULT_MASTER_KEY);
      const name = String(body.name || '');
      if (name.startsWith('files/')) {
        await fetch(`https://generativelanguage.googleapis.com/v1beta/${name}?key=${encodeURIComponent(apiKey)}`, { method: 'DELETE' }).catch(() => {});
      }
      return json({ ok: true });
    }

    // 5. YOUTUBE EXCHANGE OAUTH AUTH CODE -> PERMANENT ENCRYPTED REFRESH TOKEN
    if (action === 'yt_exchange_code') {
      const code = String(body.code || '').trim();
      const redirectUri = String(body.redirectUri || 'postmessage');
      if (!code) return json({ error: 'Missing OAuth authorization code.' }, 400);
      if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
        return json({ error: 'Server secrets GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET not configured.' }, 500);
      }
      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: GOOGLE_CLIENT_ID,
          client_secret: GOOGLE_CLIENT_SECRET,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
        }),
      });
      const tok = await tokenRes.json();
      if (!tokenRes.ok || !tok.access_token) {
        return json({ error: tok.error_description || tok.error || 'OAuth code exchange failed.' }, 400);
      }

      // Fetch real connected YouTube channel details
      const chRes = await fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true', {
        headers: { Authorization: `Bearer ${tok.access_token}` },
      });
      const chData = await chRes.json().catch(() => ({}));
      const ch = chData?.items?.[0];
      if (!ch) return json({ error: 'No YouTube channel found on this Google account.' }, 400);

      const updateFields: Record<string, unknown> = {
        user_id: user.id,
        yt_channel_id: ch.id,
        yt_channel_title: ch.snippet?.title || 'YouTube Channel',
        yt_channel_subs: Number(ch.statistics?.subscriberCount || 0),
        yt_channel_views: Number(ch.statistics?.viewCount || 0),
        yt_channel_videos: Number(ch.statistics?.videoCount || 0),
        updated_at: new Date().toISOString(),
      };
      if (tok.refresh_token) {
        updateFields.yt_refresh_token_enc = await encryptText(tok.refresh_token, VAULT_MASTER_KEY);
      }
      await admin.from('user_secrets').upsert(updateFields);

      return json({
        ok: true,
        hasRefreshToken: Boolean(tok.refresh_token),
        accessToken: tok.access_token,
        expiresIn: Number(tok.expires_in || 3500),
        channel: {
          id: ch.id,
          title: ch.snippet?.title || 'YouTube Channel',
          subscribers: Number(ch.statistics?.subscriberCount || 0),
          views: Number(ch.statistics?.viewCount || 0),
          videoCount: Number(ch.statistics?.videoCount || 0),
        },
      });
    }

    // 6. YOUTUBE MINT FRESH ACCESS TOKEN (permanent cross-device access on Phone & PC!)
    if (action === 'yt_get_token') {
      const { data: row } = await admin
        .from('user_secrets')
        .select('yt_refresh_token_enc')
        .eq('user_id', user.id)
        .maybeSingle();
      if (!row?.yt_refresh_token_enc) return json({ error: 'No permanent YouTube connection saved yet.' }, 404);
      const refreshToken = await decryptText(row.yt_refresh_token_enc, VAULT_MASTER_KEY);
      const minted = await mintYouTubeAccessToken(refreshToken, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET);
      return json({ ok: true, ...minted });
    }

    // 7. YOUTUBE DISCONNECT
    if (action === 'yt_disconnect') {
      await admin.from('user_secrets').update({
        yt_refresh_token_enc: null,
        yt_channel_id: null,
        yt_channel_title: null,
        yt_channel_subs: 0,
        yt_channel_views: 0,
        yt_channel_videos: 0,
        updated_at: new Date().toISOString(),
      }).eq('user_id', user.id);
      return json({ ok: true });
    }

    return json({ error: `Unknown action: ${action}` }, 400);
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : 'Vault error' }, 500);
  }
});
