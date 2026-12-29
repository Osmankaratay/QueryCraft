# Packaging QueryCraft as Android `.apk` and Windows `.exe`

QueryCraft ships with a full offline-capable Progressive Web App (PWA) service worker (`vite-plugin-pwa`) that installs directly on Android (WebAPK via Chrome), Windows, macOS, and iOS from your browser.

For standalone installable binaries, three real packaging pipelines are included:

## 1. Android `.apk` — Offline Standalone Bundle (Capacitor, Recommended)
Bundles `dist/` (`index.html`, all SQL lessons, datasets, and `sql-wasm.wasm`) inside the `.apk` so it runs 100% offline with zero external URL dependency.
- Local build: see `packaging/android-capacitor/README.md`.
- Cloud build (no Android Studio needed): trigger `.github/workflows/build-android-apk.yml` in GitHub Actions to download `app-debug.apk`.

## 2. Android `.apk` — Trusted Web Activity (Bubblewrap TWA)
Wraps your deployed HTTPS URL (`packaging/android-twa/twa-manifest.json`) for Google Play Store distribution.
Prerequisites: JDK 17+, Android SDK (`ANDROID_HOME`).
```bash
cd packaging/android-twa
npx @bubblewrap/cli update
npx @bubblewrap/cli build
```
Update `public/.well-known/assetlinks.json` with your keystore SHA-256 fingerprint for fullscreen TWA without a browser URL bar.

## 3. Windows `.exe` & Installer Wizard (Native Win32 + NSIS)
```bash
npm run build:exe
```
Generates both:
- `packaging/output/querycraft-windows.exe` (single-file portable app)
- `packaging/output/querycraft-windows-setup.exe` (NSIS Modern UI Setup Wizard with directory picker, Start Menu & Desktop shortcuts, EN/TR language selector, and Uninstaller)

Both binaries are also copied into `public/` and `dist/` for direct download from the Get App modal.

## 4. Android `.apk` (Offline Standalone WebView APK)
```bash
npm run build:apk
```
Bundles the compiled `dist/` assets into a signed offline Android APK at `packaging/output/querycraft-android.apk` and `public/querycraft-android.apk`.

## 5. Windows `.exe` (Electron + NSIS Alternative)
```bash
npm run build
cd packaging/windows-electron
npm install
npm run build:win
```
Generates a Windows NSIS installer and portable `.exe` in `packaging/windows-electron/dist/`.
