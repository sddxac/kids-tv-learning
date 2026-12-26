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

echo "== stage assets + PdfBox-Android + ML Kit OCR =="
mkdir -p "$OUT/assets" "$OUT/pdfbox" "$OUT/mlkit"
cp -R "$APP/assets/." "$OUT/assets/"
(cd "$OUT/pdfbox" && unzip -oq "$OLDPWD/libs/pdfbox-android.aar")
cp -R "$OUT/pdfbox/assets/." "$OUT/assets/"
# v4.3 OCR: ML Kit Text Recognition bundled Chinese+Latin model
# (on-device, no Play services/network). AARs in libs/mlkit/ from
# Google Maven; only ARM native libs packaged for TV boxes/phones.
ML_JARS=""
ML_RES=""
for aar in "$PWD"/libs/mlkit/*.aar; do
  name=$(basename "$aar" .aar)
  mkdir -p "$OUT/mlkit/$name"
  (cd "$OUT/mlkit/$name" && unzip -oq "$aar")
  ML_JARS="$ML_JARS:$OUT/mlkit/$name/classes.jar"
  if [ -d "$OUT/mlkit/$name/assets" ]; then
    cp -R "$OUT/mlkit/$name/assets/." "$OUT/assets/"
  fi
done
for jar in "$PWD"/libs/mlkit/*.jar; do ML_JARS="$ML_JARS:$jar"; done
ML_JARS=${ML_JARS#:}
echo "== aapt2 compile =="
"$BT/aapt2" compile --dir "$APP/res" -o "$OUT/res.zip"
# Library resources (play-services base/basement, androidx.core)
# with R classes for their packages.
for d in play-services-base-18.5.0 play-services-basement-18.4.0 core-1.2.0; do
  "$BT/aapt2" compile --dir "$OUT/mlkit/$d/res" -o "$OUT/res-$d.zip"
  ML_RES="$ML_RES $OUT/res-$d.zip"
done
echo "== aapt2 link =="
"$BT/aapt2" link -o "$OUT/app-unsigned.apk" \
  -I "$ANDROID_JAR" \
  --manifest "$APP/AndroidManifest.xml" \
  -A "$OUT/assets" \
  --java "$OUT/gen" \
  --extra-packages com.google.android.gms.base:com.google.android.gms.common:androidx.core \
  "$OUT/res.zip" $ML_RES
echo "== javac =="
find "$APP/java" -name "*.java" > "$OUT/sources.txt"
find "$OUT/gen" -name "*.java" >> "$OUT/sources.txt"
javac -encoding UTF-8 --release 8 \
  -cp "$ANDROID_JAR:$OUT/pdfbox/classes.jar:$ML_JARS" \
  -d "$OUT/classes" @"$OUT/sources.txt"
echo "== d8 =="
"$BT/d8" --lib "$ANDROID_JAR" --min-api 21 --output "$OUT/dex" \
  "$OUT/pdfbox/classes.jar" $(echo "$ML_JARS" | tr ':' ' ') \
  $(find "$OUT/classes" -name "*.class")
echo "== package dex =="
cd "$OUT/dex" && zip -q "$OUT/app-unsigned.apk" classes*.dex && cd "$OLDPWD"
echo "== package ML Kit native libs (arm64 + armv7) =="
mkdir -p "$OUT/lib/arm64-v8a" "$OUT/lib/armeabi-v7a"
cp "$OUT/mlkit/text-recognition-bundled-common-17.0.0/jni/arm64-v8a/"*.so "$OUT/lib/arm64-v8a/"
cp "$OUT/mlkit/text-recognition-bundled-common-17.0.0/jni/armeabi-v7a/"*.so "$OUT/lib/armeabi-v7a/"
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
  --min-sdk-version 21 --v1-signing-enabled true \
  --v2-signing-enabled true --v3-signing-enabled true \
  --out "$OUT/kids-tv-learning-v5.0.apk" "$OUT/app-aligned.apk"

echo "== verify =="
"$BT/apksigner" verify --verbose "$OUT/kids-tv-learning-v5.0.apk"
"$BT/aapt2" dump badging "$OUT/kids-tv-learning-v5.0.apk" | head -30
ls -lh "$OUT/kids-tv-learning-v5.0.apk"
echo "BUILD_OK"
