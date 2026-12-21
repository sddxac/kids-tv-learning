# 儿童学习乐园 Kids TV Learning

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
it does not depend on device voice packs. Parent area has a speech-rate
setting (slow / normal / fast) applying to bundled and online narration.

No ads, no login, no analytics. Progress (stars/stickers) stays on device.

Latest APK: `releases/kids-tv-learning-v1.5.apk`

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
