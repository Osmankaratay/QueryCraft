#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
WIN_DIR="$ROOT_DIR/packaging/windows-native"
WEBVIEW2_DIR="$WIN_DIR/webview2"
BUILD_DIR="$WIN_DIR/.build"
OUT_DIR="$ROOT_DIR/packaging/output"
OUT_EXE="$OUT_DIR/querycraft-windows.exe"
OUT_SETUP="$OUT_DIR/querycraft-windows-setup.exe"
DIST_DIR="$ROOT_DIR/dist"

if [[ ! -d "$DIST_DIR" ]]; then
  echo "Building production Vite bundle..."
  (cd "$ROOT_DIR" && npm run build)
fi

if [[ ! -f "$WEBVIEW2_DIR/WebView2.h" || ! -f "$WEBVIEW2_DIR/WebView2Loader.dll" ]]; then
  echo "Downloading Microsoft.Web.WebView2 SDK (header + x64 loader DLL)..."
  mkdir -p "$WEBVIEW2_DIR"
  curl -fsSL -L "https://www.nuget.org/api/v2/package/Microsoft.Web.WebView2/1.0.2903.40" -o /tmp/webview2.nupkg
  unzip -o -j /tmp/webview2.nupkg "build/native/include/WebView2.h" "build/native/x64/WebView2Loader.dll" -d "$WEBVIEW2_DIR"
  rm -f /tmp/webview2.nupkg
fi

if [[ ! -f "$WEBVIEW2_DIR/EventToken.h" ]]; then
  printf '#pragma once\n#include <eventtoken.h>\n' > "$WEBVIEW2_DIR/EventToken.h"
fi

rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR" "$OUT_DIR"

python3 "$WIN_DIR/gen_assets.py" \
  "$DIST_DIR" \
  "$ROOT_DIR/public/pwa-192x192.png" \
  "$BUILD_DIR/embedded_assets.h" \
  "$BUILD_DIR/querycraft.ico"

cp "$WIN_DIR/resource.rc" "$BUILD_DIR/resource.rc"
cp "$WIN_DIR/app.manifest" "$BUILD_DIR/app.manifest"
cp "$WEBVIEW2_DIR/WebView2Loader.dll" "$BUILD_DIR/WebView2Loader.dll"

x86_64-w64-mingw32-windres "$BUILD_DIR/resource.rc" -O coff -o "$BUILD_DIR/resource.res"

x86_64-w64-mingw32-g++ \
  -O2 -s -std=c++17 -Wall -Wextra -Wno-unknown-pragmas \
  -mwindows -municode \
  -DUNICODE -D_UNICODE \
  -static -static-libgcc -static-libstdc++ \
  -I"$BUILD_DIR" \
  -I"$WEBVIEW2_DIR" \
  "$WIN_DIR/querycraft_win.cpp" \
  "$BUILD_DIR/resource.res" \
  -o "$OUT_EXE" \
  -lws2_32 -lole32 -lshell32 -lshlwapi -ldwmapi -luser32 -lgdi32 -luuid

cp "$OUT_EXE" "$ROOT_DIR/public/querycraft-windows.exe"
cp "$OUT_EXE" "$DIST_DIR/querycraft-windows.exe"

if command -v makensis >/dev/null 2>&1; then
  echo "Building Windows Setup Installer Wizard (.exe) with NSIS..."
  makensis -V2 \
    -DAPP_EXE="$OUT_EXE" \
    -DOUT_SETUP="$OUT_SETUP" \
    -DICON_FILE="$BUILD_DIR/querycraft.ico" \
    -DLICENSE_FILE="$WIN_DIR/LICENSE.txt" \
    "$WIN_DIR/installer.nsi"
  cp "$OUT_SETUP" "$ROOT_DIR/public/querycraft-windows-setup.exe"
  cp "$OUT_SETUP" "$DIST_DIR/querycraft-windows-setup.exe"
else
  echo "WARNING: makensis not found; skipping Setup Installer Wizard build." >&2
fi

rm -rf "$BUILD_DIR"

ls -lh "$OUT_EXE" "$ROOT_DIR/public/querycraft-windows.exe" "$DIST_DIR/querycraft-windows.exe"
if [[ -f "$OUT_SETUP" ]]; then
  ls -lh "$OUT_SETUP" "$ROOT_DIR/public/querycraft-windows-setup.exe" "$DIST_DIR/querycraft-windows-setup.exe"
fi
