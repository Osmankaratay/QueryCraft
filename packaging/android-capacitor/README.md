# Offline Standalone Android `.apk` (Capacitor)

Unlike a Trusted Web Activity (which wraps a live URL), **Capacitor bundles `dist/` (`index.html`, all SQL lessons, datasets, and `sql-wasm.wasm`) directly inside the `.apk` file** so QueryCraft runs 100% offline on any Android device.

## Local Build Prerequisites
- Node.js 20+
- JDK 17 (`JAVA_HOME`)
- Android SDK Platform 34 & Build Tools (`ANDROID_HOME`)

## Build `app-debug.apk`
```bash
# 1. Build the production web bundle + WebAssembly SQL engine in the repo root
npm run build

# 2. Generate the native Android Gradle project and bundle dist/ inside it
cd packaging/android-capacitor
npm install
npx cap add android
npx cap sync android

# 3. Compile the installable .apk
cd android
./gradlew assembleDebug
```

Output `.apk` location:
`packaging/android-capacitor/android/app/build/outputs/apk/debug/app-debug.apk`

Transfer this `.apk` to your Android device (or install over USB with `adb install app-debug.apk`).

## Cloud Build (Zero Android Studio Setup)
A ready-to-run GitHub Actions workflow is included at `/.github/workflows/build-android-apk.yml`. Push the project to GitHub and trigger the **Build Android APK** workflow to download `app-debug.apk` directly from the Actions Artifacts tab.
