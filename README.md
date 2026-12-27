# 🚀 ₹0/Month Fully Automated YouTube Pipeline (Gemini AI + Google Workspace + GitHub Actions)

[![Live Website](https://img.shields.io/badge/Live%20Platform-creatorpilot.quantumesh.in-10B981?style=for-the-badge)](https://creatorpilot.quantumesh.in)
[![Cost](https://img.shields.io/badge/Monthly%20Cost-₹0%20%2F%20%240%20Forever-059669?style=for-the-badge)]()
[![Video Styles](https://img.shields.io/badge/Video%20Engine-2D%20%7C%202.5D%20%7C%203D%20Motion-8B5CF6?style=for-the-badge)]()
[![Audio Engine](https://img.shields.io/badge/AI%20Audio-Studio%20Voiceover-F5C542?style=for-the-badge)]()
[![Trigger Speed](https://img.shields.io/badge/Auto%20Trigger-5%20Seconds-06B6D4?style=for-the-badge)]()
[![YouTube API](https://img.shields.io/badge/YouTube%20Data%20API-v3-FF0000?style=for-the-badge&logo=youtube&logoColor=white)]()
[![License](https://img.shields.io/badge/License-All%20Rights%20Reserved-111827?style=for-the-badge)]()

> **Stop paying ₹5,000–₹20,000/month for Zapier, Make.com, Claude Code, ElevenLabs, and paid video SaaS tools.**  
> This end-to-end architecture handles **viral hook selection, retention script writing, AI studio audio/voiceover generation, 2D / 2.5D / 3D animated video creation, custom thumbnails, YouTube auto-scheduling, smart comment replies, and daily analytics syncing** across multiple channels for **₹0/month** — powered by **Gemini AI, Google Drive, Google Sheets, Google Apps Script, and GitHub Actions**.

### 🌐 Try the Live Web Platform: [**creatorpilot.quantumesh.in**](https://creatorpilot.quantumesh.in)
*Prefer a ready-to-use multi-tenant dashboard with bulk video scheduling, live YouTube analytics, and zero-markup BYOK setup? Launch directly at **[https://creatorpilot.quantumesh.in](https://creatorpilot.quantumesh.in)**.*

### 🎬 Full AI Creation Guide: [**Video Generation Setup**](./VIDEO_GENERATION_SETUP.md)
*Learn how Gemini AI handles viral hooks, humanized scripts, studio Hindi/English audio, and 2D / 2.5D / 3D animated video generation from a single prompt.*

⭐ **If you find this architecture useful, drop a Star on this repo to bookmark it!**

---

## 🧠 Complete System Architecture (Creation → Publishing → Growth)

```mermaid
flowchart TD
    A["1. Gemini AI Studio<br/>Hook Selection, Retention Scripts, Studio Audio & 2D/2.5D/3D Animation"] --> B["2. Google Drive Queue<br/>Stores Rendered MP4s, Voiceovers & Custom Thumbnails"]
    B --> C["3. Google Sheets Control Center<br/>Upload_Queue Row Marked 'READY'"]
    C --> D["4. Google Apps Script Trigger<br/>Detects 'READY' Row in 5 Seconds (0 Cost)"]
    D -->|"GitHub Workflow Dispatch API"| E["5. GitHub Actions Runner<br/>Executes Python Automation Bot"]
    E --> F["6. YouTube Data API v3<br/>Auto-Upload, Schedule & Custom Thumbnail"]
    E --> G["7. Smart Auto-Comment Replies<br/>Replies to Audience Comments Automatically"]
    E --> H["8. Daily Live Analytics Sync<br/>Writes Views, Watch Time & Top Videos Back to Sheets"]
    F --> C
    H --> C
```

---

## ⚡ Why This Replaces Paid AI & Automation Subscriptions

| Capability | Paid Stack (Zapier / Make / Claude Code / ElevenLabs / Video SaaS) | This ₹0 Architecture |
| :--- | :--- | :--- |
| **Monthly Cost** | \$50 – \$200+/month | **₹0 / \$0 Forever** |
| **Live Web Dashboard** | Expensive SaaS tiers | [**creatorpilot.quantumesh.in**](https://creatorpilot.quantumesh.in) (Free BYOK + Pro) |
| **2D, 2.5D & 3D Animated Videos** | Paid animation / AI video credits & coding subscriptions | **Generated directly via Gemini AI prompts** ([Video Generation Setup](./VIDEO_GENERATION_SETUP.md)) |
| **Studio Voiceover & Audio** | Paid TTS tools (e.g., ElevenLabs) | **Native AI Hindi/English Studio Audio via Gemini** |
| **Script & Viral Hook Writing** | Paid LLM / Claude Code subscriptions | **Prompt-driven Gemini AI Hook & Retention Scripts** |
| **Video File Size Limits** | Strict webhook payload caps | **Handles Full HD Shorts & Long Videos via Drive** |
| **Trigger Latency** | 15-min polling on free tiers | **~5 Seconds (Instant Apps Script Webhook)** |
| **Custom Thumbnails** | Paid add-on steps | **Built-in via YouTube Data API v3** |
| **Auto Comment Replies & Analytics** | Extra credits / separate connectors | **Automated & Synced Daily to Google Sheets** |
| **Multi-Channel & Team Support** | Charged per seat / channel | **Unlimited Brand Accounts & Team Editors** |

---

## 🎬 Content Creation Engine (2D, 2.5D, 3D & Studio Audio)

Before publishing even starts, **Gemini AI** powers the entire creative production pipeline — eliminating paid coding, voiceover, and animation subscriptions:
- **2D Animated Storytelling** (mythology, educational explainers, faceless reels)
- **2.5D Character & Comedy Animation** (multi-character Shorts with expressive motion & scene depth)
- **3D Motion Graphics** (Apple-Keynote-style finance & SaaS Reels/Shorts)
- **Native AI Audio Generation** (natural Hindi, Hinglish, and English studio voiceovers with pauses & SFX cues)

👉 **Full prompt templates & step-by-step creation workflow:** [**Video Generation Setup**](./VIDEO_GENERATION_SETUP.md)

---

## 🛠️ Complete Publishing Automation Setup Guide

### Step 1: Create Your Google Drive Queue Folder
1. Create a dedicated folder in Google Drive (e.g., `Channel_Upload_Queue`).
2. Upload your Gemini-generated video files (`.mp4`) and custom thumbnails (`.png` / `.jpg`, strictly under YouTube's **2 MB** thumbnail limit).
3. Copy each file's Drive File ID from its share link (`https://drive.google.com/file/d/<FILE_ID>/view`).

---

### Step 2: Set Up the Google Sheets Control Center
Create a Google Sheet with **4 structured tabs**:

1. **`Upload_Queue`** — Main scheduling table with columns:
   - `Queue_ID` | `Status` (`READY`, `SCHEDULED`, `FAILED`) | `Video_Drive_ID` | `Thumbnail_Drive_ID` | `Title` | `Description` | `Tags` | `Category_ID` | `Is_Short` (`TRUE`/`FALSE`) | `Schedule_Time_IST` (`YYYY-MM-DD HH:MM`) | `YouTube_Video_ID` | `YouTube_URL` | `Last_Error`
2. **`Analytics_Daily`** — Automatically populated daily by the bot:
   - `Date` | `Total_Views` | `Watch_Time_Minutes` | `Avg_View_Duration_Sec` | `Subscribers_Gained` | `Top_Video_Title` | `Top_Video_Views` | `Best_Posting_Hour_IST` | `AI_Insight`
3. **`Comment_Log`** — Tracks every automated comment reply to avoid duplicates:
   - `Comment_ID` | `Video_ID` | `Author` | `Comment_Text` | `Reply_Text` | `Replied_At_IST` | `Status`
4. **`Settings`** — Central channel config (`Channel_Name`, `Drive_Queue_Folder_ID`, `Default_Schedule_Hour_IST`, `Auto_Reply_Enabled`, and live `COUNTIF` pipeline counters).

---

### Step 3: Configure YouTube Data API v3 & OAuth 2.0
1. Open [Google Cloud Console](https://console.cloud.google.com/) and create a free project.
2. Enable **3 APIs**:
   - **YouTube Data API v3**
   - **Google Drive API**
   - **Google Sheets API**
3. Configure **OAuth Consent Screen** (External → add your Gmail as a **Test User**).
4. Create an **OAuth 2.0 Client ID** (Desktop App) and generate your one-time `refresh_token`.

> **Pro Tip for Brand Accounts & Team Managers:**  
> YouTube's newer *YouTube Studio Channel Permissions* do **not** allow invited Managers to authenticate via YouTube Data API OAuth.  
> If a team manager needs API access:
> 1. Go to **YouTube Studio → Settings → Permissions** → click **Opt out of permissions in YouTube Studio**.
> 2. Open **Google Brand Accounts → Manage permissions** and invite them with the **Manager** role (never Owner).
> 3. Use `prompt='consent select_account'` in your local OAuth flow so Google displays the Brand Account channel picker.
>
> *(Even safer alternative: Keep OAuth strictly on the Owner's GitHub bot and simply give team managers **Editor** access to the Drive folder + Google Sheet!)*

---

### Step 4: Set Up GitHub Actions (Free Compute Runner)
1. Create a **Private repository** for your actual bot runner and credentials (never commit keys or `token.json` to a public repo).
2. Store your credentials securely under **Settings → Secrets and variables → Actions**:
   - `YOUTUBE_CLIENT_ID`, `YOUTUBE_CLIENT_SECRET`, `YOUTUBE_REFRESH_TOKEN`
   - `GOOGLE_SERVICE_ACCOUNT_JSON` (for Drive & Sheets read/write)
   - `SPREADSHEET_ID`
3. Configure `.github/workflows/bot.yml` with both `workflow_dispatch` (for instant 5-second triggers) and an odd-minute backup `cron` schedule (avoids GitHub's `:00` peak-hour queue delays):

```yaml
name: YouTube Automation Bot

on:
  workflow_dispatch:
  schedule:
    - cron: '17,47 * * * *' # Backup check every 30 min (UTC)

jobs:
  run-bot:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - run: pip install -r requirements.txt
      - run: python bot.py
        env:
          SPREADSHEET_ID: ${{ secrets.SPREADSHEET_ID }}
          YOUTUBE_CLIENT_ID: ${{ secrets.YOUTUBE_CLIENT_ID }}
          YOUTUBE_CLIENT_SECRET: ${{ secrets.YOUTUBE_CLIENT_SECRET }}
          YOUTUBE_REFRESH_TOKEN: ${{ secrets.YOUTUBE_REFRESH_TOKEN }}
```

---

### Step 5: The Secret Sauce — Free 5-Second Instant Trigger (Google Apps Script)
GitHub Actions cron schedules can lag 15–45 minutes. Instead of waiting, attach this **free Google Apps Script** to your Google Sheet so GitHub fires **within 5 seconds** whenever a video is marked `READY`:

1. Create a GitHub **Fine-Grained Personal Access Token** scoped **only** to your private bot repo with **`Actions: Read and write`** permission.
2. In your Google Sheet, go to **Extensions → Apps Script**, paste the code below, and update the top 5 constants:

```javascript
const GITHUB_OWNER = 'YOUR_GITHUB_USERNAME';
const GITHUB_REPO = 'YOUR_PRIVATE_BOT_REPO';
const GITHUB_BRANCH = 'main';
const WORKFLOW_FILE = 'bot.yml';
const GITHUB_TOKEN = 'PASTE_YOUR_FINE_GRAINED_PAT_HERE';

const COOLDOWN_MINUTES = 5; // Prevents duplicate rapid triggers

function checkReadyAndTrigger() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Upload_Queue');
  if (!sheet) return;

  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return;

  const headers = data[0].map(h => String(h).trim().toLowerCase());
  const statusCol = headers.indexOf('status');
  if (statusCol === -1) return;

  const hasReady = data.slice(1).some(
    row => String(row[statusCol]).trim().toUpperCase() === 'READY'
  );
  if (!hasReady) {
    Logger.log('No READY rows found — skipping dispatch.');
    return;
  }

  const props = PropertiesService.getScriptProperties();
  const lastRun = Number(props.getProperty('LAST_TRIGGER_MS') || 0);
  const now = Date.now();
  if (now - lastRun < COOLDOWN_MINUTES * 60 * 1000) {
    Logger.log('Cooldown active — skipping duplicate trigger.');
    return;
  }

  const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/actions/workflows/${WORKFLOW_FILE}/dispatches`;
  const response = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    payload: JSON.stringify({ ref: GITHUB_BRANCH }),
    muteHttpExceptions: true,
  });

  if (response.getResponseCode() === 204) {
    props.setProperty('LAST_TRIGGER_MS', String(now));
    Logger.log('SUCCESS: GitHub Actions workflow triggered!');
  } else {
    Logger.log(`ERROR ${response.getResponseCode()}: ${response.getContentText()}`);
  }
}
```

3. Save (**Ctrl + S**) → click **▶ Run** once to approve permissions *(do not click Deploy)*.
4. Open **⏰ Triggers → + Add Trigger** and add **2 installable triggers** for `checkReadyAndTrigger`:
   - **From spreadsheet → On edit** *(instant 5-second trigger on manual edits)*
   - **Time-driven → Minutes timer → Every 5 minutes** *(backup trigger for rows added via API / AI assistants)*

---

## 📚 Quick Links & Documentation Index
- 🌐 [**CreatorPilot Live Platform**](https://creatorpilot.quantumesh.in)
- 📄 [**Main Publishing Architecture (README)**](./README.md)
- 🎬 [**Video Generation Setup (2D / 2.5D / 3D Animation, Hooks, Scripts & Audio)**](./VIDEO_GENERATION_SETUP.md)

---

## 🔒 Security Checklist
- Keep your actual Python bot code and secrets in a **Private** repo.
- Never hardcode OAuth tokens, API keys, or Service Account JSON into public files.
- Always schedule `Schedule_Time_IST` in the **future** (YouTube Data API v3 rejects past `publishAt` timestamps).
- Keep custom thumbnails under **2 MB** (`1920x1080` for long-form, `1080x1920` for Shorts).

---

## 📄 Copyright & Usage Notice
**© 2026 Yash Pal. All Rights Reserved.**  
This repository is published strictly as a public educational showcase and architectural reference. Redistribution, commercial resale, or unauthorized re-hosting of this documentation or associated automation system without explicit written permission is prohibited.

⭐ **Found this helpful? Star this repository and visit [creatorpilot.quantumesh.in](https://creatorpilot.quantumesh.in)!**
