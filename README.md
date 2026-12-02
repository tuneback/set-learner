# Irish Session Companion — Playlists & BSS 2024

Dark-mode practice and collaborative curation app for **GitHub Pages**, built around your **3 YouTube Playlists** and **BSS Materiály 2024** local folder, paired with **The Session** sheet music.

## 1. Zero-GitHub Team Sync (2-Minute Setup for Owner)
Your fellow curators **don't need a GitHub account or any technical knowledge** — they just open the GitHub Pages URL, enter the PIN (`2024`), and every track, set, edit, and segment marker saves automatically.

### Option A: Firebase Realtime Database (Simplest, 0 lines of backend code)
1. Go to [console.firebase.google.com](https://console.firebase.google.com) → **Create project** → **Build → Realtime Database → Create Database** (start in test mode or with a secret path).
2. Copy your database URL with a secret path, e.g.:
   `https://your-project-default-rtdb.europe-west1.firebasedatabase.app/irish_team_secret_2024.json`
3. Paste it into `DEFAULT_CLOUD_SYNC_URL` in `app.js` (line 10) and push to GitHub Pages once.

### Option B: Google Apps Script (Any Google Account)
1. Open [script.google.com](https://script.google.com) → **New project**, paste:
```javascript
const PROP = PropertiesService.getScriptProperties();
function doGet() {
  const data = PROP.getProperty("curation") || '{"addedTracks":[],"editedTracks":{},"segments":{},"customSets":[]}';
  return ContentService.createTextOutput(data).setMimeType(ContentService.MimeType.JSON);
}
function doPost(e) {
  PROP.setProperty("curation", e.postData.contents);
  return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
}
```
2. Click **Deploy → New deployment → Web app** (*Execute as: Me*, *Who has access: Anyone*), copy the `/exec` URL, and paste it into `DEFAULT_CLOUD_SYNC_URL` in `app.js`.

## 2. Deploy to GitHub Pages
1. Push all files (`index.html`, `styles.css`, `app.js`, `data/tunes.json`, `data/curation.json`, `data/chords.js`) to a GitHub repository.
2. Open **Settings → Pages → Build and deployment** → **Deploy from a branch** (`main` / `/ (root)`).
