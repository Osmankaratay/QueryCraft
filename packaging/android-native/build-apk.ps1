$ErrorActionPreference = "Stop"

$RootDir = (Resolve-Path "$PSScriptRoot\..\..").Path
$NativeDir = "$RootDir\packaging\android-native"
$BuildDir = "$NativeDir\.build"
$OutDir = "$RootDir\packaging\output"
$OutApk = "$OutDir\querycraft-android.apk"
$DistDir = "$RootDir\dist"
$Keystore = "$NativeDir\querycraft-debug.keystore"

$AndroidHome = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "$env:LOCALAPPDATA\Android\Sdk" }
$AndroidJar = Get-ChildItem "$AndroidHome\platforms\android-*\android.jar" -ErrorAction SilentlyContinue | Sort-Object FullName -Descending | Select-Object -First 1 -ExpandProperty FullName
$BuildToolsDir = Get-ChildItem "$AndroidHome\build-tools" -Directory -ErrorAction SilentlyContinue | Sort-Object Name -Descending | Select-Object -First 1 -ExpandProperty FullName

if (-not $AndroidJar -or -not $BuildToolsDir) {
  throw "Android SDK platforms or build-tools not found under $AndroidHome"
}

$Aapt = "$BuildToolsDir\aapt.exe"
$D8 = "$BuildToolsDir\d8.bat"
$ZipAlign = "$BuildToolsDir\zipalign.exe"
$ApkSigner = "$BuildToolsDir\apksigner.bat"

Write-Host "Using Android JAR : $AndroidJar"
Write-Host "Using Build Tools : $BuildToolsDir"

if (Test-Path $BuildDir) { Remove-Item -Recurse -Force $BuildDir }
New-Item -ItemType Directory -Force -Path "$BuildDir\gen", "$BuildDir\classes", "$BuildDir\dex", "$BuildDir\res\drawable", "$BuildDir\assets\www", $OutDir | Out-Null

Copy-Item "$RootDir\public\pwa-192x192.png" "$BuildDir\res\drawable\ic_launcher.png" -Force

# Copy dist/ into assets/www excluding .apk and .exe files
$DistFiles = Get-ChildItem -Path $DistDir -Recurse -File | Where-Object { $_.Extension -notin @('.apk', '.exe', '.idsig') }
foreach ($f in $DistFiles) {
  $rel = $f.FullName.Substring($DistDir.Length).TrimStart('\', '/')
  $dest = Join-Path "$BuildDir\assets\www" $rel
  $destParent = Split-Path $dest -Parent
  if (-not (Test-Path $destParent)) { New-Item -ItemType Directory -Force -Path $destParent | Out-Null }
  Copy-Item $f.FullName $dest -Force
}

Write-Host "1/6 Packaging resources with aapt..."
& $Aapt package -f -m `
  -J "$BuildDir\gen" `
  -M "$NativeDir\AndroidManifest.xml" `
  -S "$BuildDir\res" `
  -A "$BuildDir\assets" `
  -I "$AndroidJar" `
  -F "$BuildDir\unsigned-unaligned.apk"
if ($LASTEXITCODE -ne 0) { throw "aapt package failed" }

Write-Host "2/6 Compiling Java sources..."
& javac --release 8 `
  -classpath "$AndroidJar" `
  -d "$BuildDir\classes" `
  "$NativeDir\src\com\querycraft\sqlacademy\MainActivity.java" `
  "$BuildDir\gen\com\querycraft\sqlacademy\R.java"
if ($LASTEXITCODE -ne 0) { throw "javac failed" }

Write-Host "3/6 Converting bytecode to Dalvik classes.dex with d8..."
$ClassFiles = Get-ChildItem -Path "$BuildDir\classes" -Recurse -Filter "*.class" | Select-Object -ExpandProperty FullName
$ClassArgs = ($ClassFiles | ForEach-Object { '"' + $_ + '"' }) -join ' '
& cmd /c "`"$D8`" --min-api 23 --lib `"$AndroidJar`" --output `"$BuildDir\dex`" $ClassArgs"
if ($LASTEXITCODE -ne 0) { throw "d8 failed" }

Write-Host "4/6 Adding classes.dex into APK..."
Push-Location "$BuildDir\dex"
& $Aapt add "$BuildDir\unsigned-unaligned.apk" "classes.dex" | Out-Null
$addExit = $LASTEXITCODE
Pop-Location
if ($addExit -ne 0) { throw "aapt add failed" }

Write-Host "5/6 Zipaligning APK..."
& $ZipAlign -f -p 4 "$BuildDir\unsigned-unaligned.apk" "$BuildDir\unsigned-aligned.apk"
if ($LASTEXITCODE -ne 0) { throw "zipalign failed" }

Write-Host "6/6 Signing and verifying APK..."
& cmd /c "`"$ApkSigner`" sign --ks `"$Keystore`" --ks-pass pass:querycraft123 --key-pass pass:querycraft123 --ks-key-alias querycraft --v1-signing-enabled true --v2-signing-enabled true --out `"$OutApk`" `"$BuildDir\unsigned-aligned.apk`""
if ($LASTEXITCODE -ne 0) { throw "apksigner sign failed" }

& cmd /c "`"$ApkSigner`" verify `"$OutApk`""
if ($LASTEXITCODE -ne 0) { throw "apksigner verify failed" }

Copy-Item $OutApk "$RootDir\public\querycraft-android.apk" -Force
Remove-Item -Recurse -Force $BuildDir

$info = Get-Item $OutApk
Write-Host ("SUCCESS: Built signed Android APK -> {0} ({1:N2} MB)" -f $info.FullName, ($info.Length / 1MB))
