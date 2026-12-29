#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
NATIVE_DIR="$ROOT_DIR/packaging/android-native"
BUILD_DIR="$NATIVE_DIR/.build"
OUT_DIR="$ROOT_DIR/packaging/output"
OUT_APK="$OUT_DIR/querycraft-android.apk"
DIST_DIR="$ROOT_DIR/dist"
KEYSTORE="$NATIVE_DIR/querycraft-debug.keystore"

# Locate android.jar
ANDROID_JAR=""
for candidate in \
  /usr/lib/android-sdk/platforms/android-23/android.jar \
  /usr/share/java/android-23.jar \
  /usr/share/java/android.jar; do
  if [[ -f "$candidate" ]]; then
    ANDROID_JAR="$candidate"
    break
  fi
done

if [[ -z "$ANDROID_JAR" ]]; then
  echo "ERROR: Could not locate android.jar" >&2
  exit 1
fi

if [[ ! -d "$DIST_DIR" ]]; then
  echo "Building production Vite bundle..."
  (cd "$ROOT_DIR" && npm run build)
fi

rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/gen" "$BUILD_DIR/classes" "$BUILD_DIR/dex" "$BUILD_DIR/res/drawable" "$BUILD_DIR/assets/www" "$OUT_DIR"

cp "$ROOT_DIR/public/pwa-192x192.png" "$BUILD_DIR/res/drawable/ic_launcher.png"
(cd "$DIST_DIR" && find . -maxdepth 3 ! -name '*.apk' ! -name '*.exe' -type f -exec sh -c 'for f; do mkdir -p "'"$BUILD_DIR/assets/www"'/$(dirname "$f")"; cp "$f" "'"$BUILD_DIR/assets/www"'/$f"; done' _ {} +)

# Ensure debug signing keystore exists
if [[ ! -f "$KEYSTORE" ]]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -storepass querycraft123 \
    -keypass querycraft123 \
    -alias querycraft \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -dname "CN=QueryCraft, OU=SQLAcademy, O=QueryCraft, L=London, ST=London, C=GB" >/dev/null 2>&1
fi

ANDROID_DX="/usr/lib/android-sdk/build-tools/debian/dx"
if [[ ! -x "$ANDROID_DX" ]]; then
  ANDROID_DX="dalvik-exchange"
fi

# 1. Generate R.java + compile resource/manifest binary APK
aapt package -f -m \
  -J "$BUILD_DIR/gen" \
  -M "$NATIVE_DIR/AndroidManifest.xml" \
  -S "$BUILD_DIR/res" \
  -A "$BUILD_DIR/assets" \
  -I "$ANDROID_JAR" \
  -F "$BUILD_DIR/unsigned-unaligned.apk"

# 2. Compile Java sources
javac --release 8 \
  -classpath "$ANDROID_JAR" \
  -d "$BUILD_DIR/classes" \
  "$NATIVE_DIR/src/com/querycraft/sqlacademy/MainActivity.java" \
  "$BUILD_DIR/gen/com/querycraft/sqlacademy/R.java"

# 3. Convert JVM bytecode to Dalvik classes.dex
"$ANDROID_DX" --dex --output="$BUILD_DIR/dex/classes.dex" "$BUILD_DIR/classes"

# 4. Add classes.dex into APK archive
(cd "$BUILD_DIR/dex" && aapt add "$BUILD_DIR/unsigned-unaligned.apk" classes.dex >/dev/null)

# 5. Zipalign 4-byte boundary
zipalign -f -p 4 "$BUILD_DIR/unsigned-unaligned.apk" "$BUILD_DIR/unsigned-aligned.apk"

# 6. Sign APK with v1 + v2 schemes
apksigner sign \
  --ks "$KEYSTORE" \
  --ks-pass pass:querycraft123 \
  --key-pass pass:querycraft123 \
  --ks-key-alias querycraft \
  --v1-signing-enabled true \
  --v2-signing-enabled true \
  --out "$OUT_APK" \
  "$BUILD_DIR/unsigned-aligned.apk"

apksigner verify --verbose "$OUT_APK" >/dev/null
cp "$OUT_APK" "$ROOT_DIR/public/querycraft-android.apk"
cp "$OUT_APK" "$DIST_DIR/querycraft-android.apk"
rm -rf "$BUILD_DIR"

ls -lh "$OUT_APK" "$ROOT_DIR/public/querycraft-android.apk" "$DIST_DIR/querycraft-android.apk"
