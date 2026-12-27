# 🚀 ₹0/Month Fully Automated YouTube Pipeline (Gemini AI + Google Workspace + GitHub Actions)

[![Cost](https://img.shields.io/badge/Monthly%20Cost-₹0%20%2F%20%240%20Forever-10B981?style=for-the-badge)]()
[![Trigger Speed](https://img.shields.io/badge/Auto%20Trigger-5%20Seconds-F5C542?style=for-the-badge)]()
[![YouTube API](https://img.shields.io/badge/YouTube%20Data%20API-v3-FF0000?style=for-the-badge&logo=youtube&logoColor=white)]()
[![GitHub Actions](https://img.shields.io/badge/Compute-GitHub%20Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)]()
[![License](https://img.shields.io/badge/License-All%20Rights%20Reserved-111827?style=for-the-badge)]()

> **Stop paying ₹2,000–₹8,000/month for Zapier, Make.com, or SaaS schedulers.**  
> This architecture automates **YouTube Shorts & Long-Form publishing, custom thumbnails, AI comment replies, and daily analytics syncing** across multiple channels for **₹0/month** — using only free tiers of **Gemini AI, Google Drive, Google Sheets, Google Apps Script, and GitHub Actions**.

⭐ **If you find this architecture useful, drop a Star on this repo to bookmark it!**

---

## 🧠 System Architecture (End-to-End Flow)

```mermaid
flowchart TD
    A["1. Gemini AI Studio<br/>Auto-Generates Scripts, Animations & Thumbnails"] --> B["2. Google Drive Queue<br/>Stores Video MP4s & Custom Thumbnails"]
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

## ⚡ Why This Beats Paid Automation Tools

| Feature | Zapier / Make.com / Paid SaaS | This ₹0 Architecture |
| :--- | :--- | :--- |
| **Monthly Cost** | \$20 – \$99+/month | **₹0 / \$0 Forever** |
| **Video File Size Limits** | Strict payload/transfer caps | **Handles Full HD Shorts & Long Videos via Drive** |
| **Trigger Latency** | 15-min polling on free plans | **~5 Seconds (Instant Apps Script Webhook)** |
| **Custom Thumbnails** | Often requires paid add-on steps | **Built-in via YouTube Data API v3** |
| **Auto Comment Replies** | Extra task credits per comment | **Automated & Logged in Sheets** |
| **Live Analytics Sync** | Separate paid connector | **Native Daily Sync to `Analytics_Daily` Tab** |
| **Multi-Channel & Team Support** | Charged per seat / channel | **Unlimited Brand Accounts & Team Editors** |

---

## 🛠️ Complete Step-by-Step Setup Guide

### Step 1: Create Your Google Drive Queue Folder
1. Create a dedicated folder in Google Drive (e.g., `Channel_Upload_Queue`).
2. Upload your rendered video files (`.mp4`) and custom thumbnails (`.png` / `.jpg`, strictly under YouTube's **2 MB** thumbnail limit).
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

## 🔒 Security Checklist
- Keep your actual Python bot code and secrets in a **Private** repo.
- Never hardcode OAuth tokens, API keys, or Service Account JSON into public files.
- Always schedule `Schedule_Time_IST` in the **future** (YouTube Data API v3 rejects past `publishAt` timestamps).
- Keep custom thumbnails under **2 MB** (`1920x1080` for long-form, `1080x1920` for Shorts).

---

## 📄 Copyright & Usage Notice
**© 2026 Yash Pal. All Rights Reserved.**  
This repository is published strictly as a public educational showcase and architectural reference. Redistribution, commercial resale, or unauthorized re-hosting of this documentation or associated automation system without explicit written permission is prohibited.

⭐ **Found this helpful? Star this repository and follow for more ₹0 AI automation builds!**
