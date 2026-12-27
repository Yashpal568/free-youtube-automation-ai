/**
 * CreatorPilot — Reusable Live Automation Test Harness (DEV/QA ONLY)
 * Paste into DevTools Console (or inject via browser test) to verify:
 *   1. Dummy YouTube Data API v3 channel & videos fetch
 *   2. Dummy BYOK Gemini 2.5 Flash title/description/tags generation
 *   3. Dummy YouTube Resumable Upload (snippet, status, publishAt UTC, thumbnail.set)
 *
 * ZERO production code is modified. Only intercepts outbound googleapis requests
 * in the current browser tab and records every payload in `window.__CP_TEST_LOG`.
 */
(function installCreatorPilotTestHarness() {
  const log = (window.__CP_TEST_LOG = {
    geminiCalls: [],
    ytInitUploads: [],
    ytPutUploads: [],
    ytThumbUploads: [],
    ytChannelFetches: 0,
  });

  const origFetch = window.fetch.bind(window);
  window.fetch = async function (input, init = {}) {
    const url = typeof input === 'string' ? input : input.url;

    // 1. Dummy YouTube Channel Fetch
    if (url.includes('youtube/v3/channels')) {
      log.ytChannelFetches++;
      return new Response(
        JSON.stringify({
          items: [
            {
              id: 'UC_DUMMY_CREATORPILOT_01',
              snippet: { title: 'CreatorPilot AutoTest Channel' },
              statistics: { subscriberCount: '15200', viewCount: '240000', videoCount: '28' },
              contentDetails: { relatedPlaylists: { uploads: 'UU_DUMMY_UPLOADS' } },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 2. Dummy Playlist Items
    if (url.includes('youtube/v3/playlistItems')) {
      return new Response(
        JSON.stringify({
          items: [
            { contentDetails: { videoId: 'vid_demo_1' } },
            { contentDetails: { videoId: 'vid_demo_2' } },
            { contentDetails: { videoId: 'vid_demo_3' } },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 3. Dummy Videos List
    if (url.includes('youtube/v3/videos?') && !url.includes('uploadType=resumable')) {
      return new Response(
        JSON.stringify({
          items: [
            {
              id: 'vid_demo_1',
              snippet: { title: 'Hook Formula That Doubled Retention', publishedAt: '2026-12-20T13:30:00Z', thumbnails: {} },
              statistics: { viewCount: '62000' },
              status: { privacyStatus: 'public' },
            },
            {
              id: 'vid_demo_2',
              snippet: { title: 'AI Script to Viral Short in 60s', publishedAt: '2026-12-22T13:30:00Z', thumbnails: {} },
              statistics: { viewCount: '84000' },
              status: { privacyStatus: 'public' },
            },
            {
              id: 'vid_demo_3',
              snippet: { title: 'Scheduled Short — Auto Test', publishAt: '2026-12-30T13:30:00Z', thumbnails: {} },
              statistics: { viewCount: '0' },
              status: { privacyStatus: 'private', publishAt: '2026-12-30T13:30:00Z' },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 4. Dummy Gemini 2.5 Flash Packaging & Audit
    if (url.includes('generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent')) {
      const body = init.body ? JSON.parse(init.body) : {};
      const promptText = body?.contents?.[0]?.parts?.[0]?.text || '';
      log.geminiCalls.push({ url, promptPreview: promptText.slice(0, 120) });

      const isAudit = /Audit these REAL YouTube videos/i.test(promptText);
      const reply = isAudit
        ? {
            title: 'Evening 19:30 IST Hook Slot Winning',
            summary: 'AI script Shorts outperform tutorials by 35%. Keep 3-second visual hooks and shift default posting to 19:30 IST.',
            newSlot: '19:30',
          }
        : {
            title: `Viral Short: ${promptText.match(/Draft Title:\s*(.+)/)?.[1]?.trim() || 'AI Automation Secret'} 🔥`,
            description: 'Is trick se apni YouTube Shorts reach 3x karo! Full workflow step-by-step. Follow & subscribe for daily creator automation tips.',
            tags: '#shorts #youtubeautomation #viral #ai #creatorpilot',
          };

      return new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: JSON.stringify(reply) }] } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // 5. Dummy YouTube Resumable Upload INIT
    if (url.includes('upload/youtube/v3/videos') && url.includes('uploadType=resumable')) {
      const metadata = init.body ? JSON.parse(init.body) : {};
      const idx = log.ytInitUploads.length + 1;
      const fakeUploadUrl = `https://dummy-upload.googleapis.local/session/${idx}`;
      log.ytInitUploads.push({ metadata, uploadUrl: fakeUploadUrl });
      return new Response('', {
        status: 200,
        headers: { Location: fakeUploadUrl },
      });
    }

    // 6. Dummy YouTube Thumbnail Set
    if (url.includes('upload/youtube/v3/thumbnails/set')) {
      const m = url.match(/videoId=([^&]+)/);
      log.ytThumbUploads.push({ videoId: m ? decodeURIComponent(m[1]) : 'unknown', size: init.body?.size || 0 });
      return new Response(JSON.stringify({ items: [{ default: { url: 'https://dummy.local/thumb.png' } }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return origFetch(input, init);
  };

  // 7. Intercept XMLHttpRequest for Resumable PUT video bytes
  const OrigXHR = window.XMLHttpRequest;
  window.XMLHttpRequest = function () {
    const xhr = new OrigXHR();
    let targetUrl = '';
    const origOpen = xhr.open.bind(xhr);
    const origSend = xhr.send.bind(xhr);
    const origSetHeader = xhr.setRequestHeader.bind(xhr);

    xhr.open = function (method, url, async = true) {
      targetUrl = url;
      if (!String(url).includes('dummy-upload.googleapis.local')) {
        return origOpen(method, url, async);
      }
      this._isDummyUpload = true;
    };

    xhr.setRequestHeader = function (k, v) {
      if (!this._isDummyUpload) return origSetHeader(k, v);
    };

    xhr.send = function (body) {
      if (!this._isDummyUpload) return origSend(body);
      const id = 'YT_DUMMY_' + (log.ytPutUploads.length + 1);
      log.ytPutUploads.push({ uploadUrl: targetUrl, videoId: id, size: body?.size || 0 });
      setTimeout(() => {
        if (this.upload?.onprogress) {
          this.upload.onprogress({ lengthComputable: true, loaded: body?.size || 100, total: body?.size || 100 });
        }
        Object.defineProperty(this, 'status', { value: 200 });
        Object.defineProperty(this, 'responseText', { value: JSON.stringify({ id }) });
        if (typeof this.onload === 'function') this.onload();
      }, 150);
    };

    return xhr;
  };

  console.info('[CreatorPilot QA Harness] Installed! Ready to test YouTube + Gemini automation.');
  return 'HARNESS_READY';
})();
