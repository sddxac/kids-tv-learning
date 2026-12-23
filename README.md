# Kids Learning Park 儿童学习乐园

A bilingual (Chinese / English / side-by-side) learning app for a 5-year-old,
built for Android TV (Hisense TV, Xiaomi box) with remote D-pad navigation,
also usable on Android phones in landscape.

Sections: Phonics (Letters and Sounds order, bundled British-voice audio),
primary maths and maths thinking (14 generated games), both with bundled
EN/ZH question/answer/explanation narration assembled from phrase+number clips, picture books
(5 offline bilingual books with bundled narration + online Global Digital
Library / StoryWeaver catalog), and 十万个为什么 (48 bilingual Q&A cards
with bundled narration + online Wikipedia exploration, 139 topics).

Online/dynamic narration (online books, exploration) streams via online TTS
(translate.google.com, unofficial free endpoint) with device-TTS fallback, so
it does not depend on device voice packs. The home page (and parent area)
has a speech-rate setting (slow / normal / fast) applying to bundled and
online narration. Picture-book readers auto-turn pages after narration
(default on, toggle in the reader, ~8s/page fallback if narration fails).
Online EPUB text is cleaned and language-checked: DOCTYPE/CDATA/entity
artifacts, non-Latin credit lines and publisher back matter are stripped,
and books that do not read as English are refused with a friendly message.

No ads, no login, no analytics. Progress (stars/stickers) stays on device.

Latest APK (Android TV / box / phone): https://github.com/sddxac/kids-tv-learning/releases/latest/download/kids-tv-learning.apk

Updates: the home screen has a "Check for updates" button, and from
v2.8 the app also quietly checks once a day on launch and shows a home
banner when a new version exists. It reads `releases/version.json`
from this repo, downloads the APK from the GitHub Release asset
(`apkUrl`) and hands it to the system installer, which asks the user
to confirm. Future releases: publish a GitHub Release tagged `vX.Y`
with the APK asset named `kids-tv-learning.apk` (fixed name keeps the
latest-download link stable), and update `releases/version.json`
(versionCode/versionName/apkFile/apkUrl/apkSize/notes). The APK copy
in `releases/` is transitional for pre-v2.9 updaters and can be
removed from the next version.

## Web version (free, no install)

Play in a browser: https://sddxac.github.io/kids-tv-learning/
(phones, tablets, computers; keyboard arrows + Enter, touch or mouse;
progress stays in that browser; refresh for the latest version).

Same code as the APK, built into `docs/` by `./web-build.sh` and served
by GitHub Pages (Settings -> Pages -> Source: main branch, /docs folder).
Differences from the APK: online picture books are pictures-only in the
app (the GDL EPUB files have no CORS headers, so browsers cannot fetch
their text/narration) — tapping one offers picture reading here or a
direct link to the original GDL book page (full text, no narration).
The 13 offline books, phonics, maths, thinking games and exploration
work fully, including bundled narration.

## Build

Hand-rolled build, no Gradle: aapt2 + javac + d8 + zipalign + apksigner.
Single Java Activity + WebView shell; JS bridge provides TTS, allowlisted
HTTPS fetch, EPUB parsing and native MediaPlayer playback of bundled clips.

Requirements: JDK 17 and Android SDK platform 34 / build-tools 34 placed in
`./toolchain/` (see build.sh paths), then:

    KEYSTORE_PASS=your-password ./build.sh

The signing keystore (`kids-tv.keystore`) is intentionally not in this repo;
generate your own (build.sh creates one if missing). Note: updates to an
installed app must be signed with the same key.

minSdk 24 (Android 7), targetSdk 34. Permissions: INTERNET,
ACCESS_NETWORK_STATE only.

## Content & licences

See CREDITS.md. Word lists: Dyslexia Steps (CC BY 4.0), Dolch (public
domain). Online books: Global Digital Library, filtered to CC BY titles,
per-book attribution shown in app. Exploration: Wikipedia (CC BY-SA).
Bundled narration was generated for this project.
