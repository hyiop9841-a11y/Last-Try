# eSewa App — Downloadable PWA

A GitHub Pages web app that installs on your phone like a normal app:
green **“e”** home-screen icon, fullscreen open, same loading picture inside,
and it keeps working **offline** after the first visit.

## What this project does

- Hosts a static app on GitHub Pages (no server needed).
- Login page at the root; any 10-digit number + MPIN `8840` logs in.
- Home screen uses the icons and labels from the reference screenshot
  (Load Money, Send Money, Bank Transfer, Remittance, Topup & Data,
  Electricity, Khanepani, Internet, Govt. Payment, Data/Voice Pack,
  Education Fee, Airlines, Intl Airlines, Hotels, Bus Ticket, Movies,
  N-Tag Topup, Events — plus Home / Statement / Support / More / QR).
- QR scanner (camera or gallery) fills the receiver name precisely from
  inside the QR payload, with a confirmation preview before paying.
- **Every payment is recorded in Statement** and saved on the phone,
  so the record survives closing/reopening the app.
- Works fully offline: the service worker (`sw.js`) saves the whole app
  on the phone at first visit, including the QR scanner library.

## Files in this repo

| File | Purpose |
|---|---|
| `index.html` | Login page (repo root) + **Install App** button |
| `app.html` | Main app (home, send, QR, statement, success) |
| `manifest.json` | App name, icon, install settings |
| `sw.js` | Offline cache (downloads the app onto your phone) |
| `jsqr.min.js` | QR scanner library (bundled for offline use) |
| `icons/` | Home-screen “e” icons (48–512px) + 18 service icons |
| `icons-src.webp` | Original icon sheet used for the service icons |

## Publish / download on mobile

1. Make sure the repo is **Public**.
2. **Settings → Pages → Deploy from a branch → `main`, `/ (root)` → Save.**
3. Wait 1–2 minutes, then open on your phone (Chrome):
   `https://YOUR-USERNAME.github.io/YOUR-REPO/`
4. Log in (any 10-digit number, MPIN `8840`), then tap **⬇ Install App**
   (or browser menu → *Install app / Add to Home screen*).
5. Open it from your home screen like a normal app — offline included.

> Already installed before? Remove the old shortcut and install again
> so the phone picks up the new icon and offline cache.

## Installable Android APK (real app, offline)

This repo also carries the Android source (`apk/`) and a GitHub Actions workflow
(`.github/workflows/build-apk.yml`) that compiles and signs **`eSewa.apk`** on GitHub's
servers — nothing needs to be installed on your phone or PC.

1. Open the site's **`download.html`** page and tap **Download esewa-app.zip** — it contains
   the web app at the root, `apk/` and `.github/workflows/build-apk.yml`.
2. Unzip it and upload **everything inside** (including the hidden `.github` folder and the
   `apk` folder) to the root of this repo.
3. On GitHub open **Actions → Build eSewa APK**. It starts by itself on upload; you can also
   press **Run workflow**. It takes about 2 minutes.
4. Open **Releases → eSewa APK** and download `eSewa.apk` on your phone, or use the direct link:
   `https://github.com/YOUR-USERNAME/YOUR-REPO/releases/latest/download/eSewa.apk`
5. Tap the downloaded file → allow *Install unknown apps* → Install. Open **eSewa**, log in with
   any 10-digit number and MPIN `8840`.

Notes:
- The APK is a WebView shell (`com.esewa.app`) with the whole app bundled inside, so it works
  completely offline; camera QR scanning asks for camera permission on first use.
- The workflow reuses one cached signing key, so later APK builds install over the old one.
- This is a personal/offline app file, not published on the Play Store.
