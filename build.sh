#!/bin/bash
# Requires: JDK 17 + Android SDK (platform 34, build-tools 34) in ./toolchain, and KEYSTORE_PASS env var for signing.
: "${KEYSTORE_PASS:?Set KEYSTORE_PASS to your signing keystore password}"
# Hand-rolled APK build: aapt2 + javac + d8 + zipalign + apksigner (no Gradle)
set -e
cd "$(dirname "$0")"
export JAVA_HOME="$PWD/toolchain/jdk"
export PATH="$JAVA_HOME/bin:$PATH"
SDK="$PWD/toolchain/android-sdk"
BT="$SDK/build-tools/34.0.0"
ANDROID_JAR="$SDK/platforms/android-34/android.jar"
APP="$PWD/app/src/main"
OUT="$PWD/build"
rm -rf "$OUT"
mkdir -p "$OUT/gen" "$OUT/classes" "$OUT/dex"

echo "== stage assets + PdfBox-Android + Tesseract OCR (Apache-2.0) =="
mkdir -p "$OUT/assets" "$OUT/pdfbox" "$OUT/tess"
cp -R "$APP/assets/." "$OUT/assets/"
(cd "$OUT/pdfbox" && unzip -oq "$OLDPWD/libs/pdfbox-android.aar")
cp -R "$OUT/pdfbox/assets/." "$OUT/assets/"
# v3.9 OCR: Tesseract4Android AAR (classes + native libs, ARM only
# for TV boxes/phones) + eng/chi_sim tessdata_fast models.
(cd "$OUT/tess" && unzip -oq "$OLDPWD/libs/tesseract4android.aar")
mkdir -p "$OUT/assets/tessdata"
cp libs/tessdata/eng.traineddata libs/tessdata/chi_sim.traineddata \
  "$OUT/assets/tessdata/"
echo "== aapt2 compile =="
"$BT/aapt2" compile --dir "$APP/res" -o "$OUT/res.zip"
echo "== aapt2 link =="
"$BT/aapt2" link -o "$OUT/app-unsigned.apk" \
  -I "$ANDROID_JAR" \
  --manifest "$APP/AndroidManifest.xml" \
  -A "$OUT/assets" \
  --java "$OUT/gen" \
  "$OUT/res.zip"

echo "== javac =="
find "$APP/java" -name "*.java" > "$OUT/sources.txt"
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$ANDROID_JAR" \
  -cp "$OUT/pdfbox/classes.jar:$OUT/tess/classes.jar" \
  -d "$OUT/classes" @"$OUT/sources.txt" 2>/dev/null || \
javac -encoding UTF-8 --release 8 -cp "$ANDROID_JAR:$OUT/pdfbox/classes.jar:$OUT/tess/classes.jar" \
  -d "$OUT/classes" @"$OUT/sources.txt"

echo "== d8 =="
"$BT/d8" --lib "$ANDROID_JAR" --min-api 24 --output "$OUT/dex" \
  "$OUT/pdfbox/classes.jar" "$OUT/tess/classes.jar" \
  $(find "$OUT/classes" -name "*.class")

echo "== package dex =="
cd "$OUT/dex" && zip -q "$OUT/app-unsigned.apk" classes.dex && cd "$OLDPWD"
echo "== package OCR native libs (arm64 + armv7) =="
mkdir -p "$OUT/lib/arm64-v8a" "$OUT/lib/armeabi-v7a"
cp "$OUT/tess/jni/arm64-v8a/"*.so "$OUT/lib/arm64-v8a/"
cp "$OUT/tess/jni/armeabi-v7a/"*.so "$OUT/lib/armeabi-v7a/"
(cd "$OUT" && zip -q -r "$OUT/app-unsigned.apk" lib)

echo "== zipalign =="
"$BT/zipalign" -f 4 "$OUT/app-unsigned.apk" "$OUT/app-aligned.apk"

if [ ! -f "$PWD/kids-tv.keystore" ]; then
  echo "== generating keystore =="
  keytool -genkeypair -keystore "$PWD/kids-tv.keystore" -alias kidstv \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$KEYSTORE_PASS" -keypass "$KEYSTORE_PASS" \
    -dname "CN=Kids TV Learning, O=Family, C=GB"
fi

echo "== apksigner sign =="
"$BT/apksigner" sign --ks "$PWD/kids-tv.keystore" --ks-pass "pass:$KEYSTORE_PASS" \
  --key-pass "pass:$KEYSTORE_PASS" --ks-key-alias kidstv \
  --out "$OUT/kids-tv-learning-v3.9.apk" "$OUT/app-aligned.apk"

echo "== verify =="
"$BT/apksigner" verify --verbose "$OUT/kids-tv-learning-v3.9.apk"
"$BT/aapt2" dump badging "$OUT/kids-tv-learning-v3.9.apk" | head -30
ls -lh "$OUT/kids-tv-learning-v3.9.apk"
echo "BUILD_OK"
