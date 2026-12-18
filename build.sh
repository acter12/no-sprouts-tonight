#!/usr/bin/env bash
# Build the local WebView APK using the Android SDK, without Gradle or Node.
set -eu
cd "$(dirname "$0")"
sdk=${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}
if [ -n "${JAVA_HOME:-}" ]; then export PATH="$JAVA_HOME/bin:$PATH"; fi
if [ -n "${ANDROID_BUILD_TOOLS:-}" ]; then
  export PATH="$ANDROID_BUILD_TOOLS:$PATH"
elif [ -n "$sdk" ]; then
  export PATH="$sdk/build-tools/35.0.0:$PATH"
fi
jar=${ANDROID_JAR:-"$sdk/platforms/android-35/android.jar"}
if [ ! -f "$jar" ]; then echo 'Set ANDROID_HOME or ANDROID_JAR for Android API 35.' >&2; exit 1; fi
for tool in python3 javac keytool d8 aapt2 zip zipalign apksigner; do
  command -v "$tool" >/dev/null || { echo "Missing $tool" >&2; exit 1; }
done
python3 assemble.py
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir "$work/dex" "$work/assets"
cp assets/index.html assets/worlds.png "$work/assets/"
javac --release 8 -d "$work" -cp "$jar" Main.java
d8 --lib "$jar" --min-api 24 --output "$work/dex" "$work"/fun/moon/bun/*.class
aapt2 compile --dir res -o "$work/res.zip"
aapt2 link "$work/res.zip" -I "$jar" --manifest AndroidManifest.xml -A "$work/assets" -o "$work/game.apk"
zip -jq "$work/game.apk" "$work/dex/classes.dex"
zipalign -f 4 "$work/game.apk" "$work/aligned.apk"
if [ -n "${KEYSTORE:-}" ]; then
  test -f "$KEYSTORE"
  : "${KEYSTORE_PASS:?Set KEYSTORE_PASS for the supplied keystore}"
else
  # Each checkout owner generates a separate local development identity.
  mkdir -p "$HOME/.android"
  KEYSTORE="$HOME/.android/zvp-development.jks"
  KEYSTORE_PASS=android
  if [ ! -f "$KEYSTORE" ]; then
    keytool -genkeypair -keystore "$KEYSTORE" -storepass "$KEYSTORE_PASS" -keypass "$KEYSTORE_PASS" \
      -alias dev -keyalg RSA -keysize 2048 -validity 10000 -dname CN=ZVP-Development
  fi
fi
export KEYSTORE_PASS
apksigner sign --ks "$KEYSTORE" --ks-pass env:KEYSTORE_PASS --out MoonRun.apk "$work/aligned.apk"
apksigner verify --verbose MoonRun.apk
zipalign -c 4 MoonRun.apk
cp MoonRun.apk '僵尸大战植物.apk'
