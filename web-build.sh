#!/bin/bash
# Build the web version (GitHub Pages) into docs/ from the same web
# assets the APK bundles. Run from the repo root; commit docs/ and set
# GitHub Settings -> Pages -> Source: main branch, /docs folder.
# The mp3s are identical files, so git deduplicates the blobs — the
# repo does not grow by another ~27MB of objects.
set -e
cd "$(dirname "$0")"
SRC="app/src/main/assets/www"
rm -rf docs
mkdir -p docs
cp -R "$SRC"/. docs/
touch docs/.nojekyll
# Stamp the service-worker cache with a content hash so browsers pick
# up new shell files after each web build.
HASH=$(cat docs/index.html docs/*.js | sha256sum | cut -c1-12)
sed -i "s/ktv-web-v1/ktv-web-$HASH/" docs/sw.js
echo "web build -> docs/ ($(du -sh docs | cut -f1), sw cache ktv-web-$HASH)"
ls docs | head -20
