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

v3.7 adds Today's Plan (parent-configurable daily checklist with an
optional gentle finish-before-free-play lock), Listening playlists
(story/phonics/Why?/my-book audio with dim-screen mode) and a Weak
Words book (unmastered sounds/words to practise until they clear).

Bundled narration (v5.3): all 1604 speech clips use Microsoft Azure AI
Speech prebuilt neural child voices -- en-GB-MaisieNeural (British
English) and zh-CN-XiaoyouNeural (Chinese) -- generated on the Standard
S0 paid tier (Microsoft Product Terms grant paid-tier customers use of
the output, including commercial use). Disclosure: these are synthetic
(AI-generated) voices, not recordings of real children. See CREDITS.md.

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

minSdk 21 (Android 5.0, for older TVs), targetSdk 34. Permissions: INTERNET,
ACCESS_NETWORK_STATE only.

## Content & licences

See CREDITS.md. Word lists: Dyslexia Steps (CC BY 4.0), Dolch (public
domain). Online books: Global Digital Library, filtered to CC BY titles,
per-book attribution shown in app. Exploration: Wikipedia (CC BY-SA).
Bundled narration was generated for this project.

## Copyright & responsibility / 版权与责任

Built-in content is original to this app or from open-licensed sources
with attribution (see CREDITS.md); online books come from the Global
Digital Library under each book's stated licence. The app does not
scrape websites or bypass paywalls or logins; link bookmarks simply
open the original site.

Books, images and audio that parents import or make in the app are
the parents' responsibility to have the right to use, for personal
family use only. They are stored only on the user's own device — the
developer does not store, access, distribute or sell user content.
Please do not import pirated books, audio or images. The app shows a
copyright confirmation before the first import/book-making.

内置内容为本应用原创，或来自开放授权来源并已署名（见 CREDITS.md）；
在线绘本来自 Global Digital Library，按每本书标注的许可使用。应用
不会抓取网站内容，也不会绕过付费或登录保护；链接书签只是打开原网站。

家长导入/制作的绘本、图片和音频由家长负责确保有权使用，仅供家庭
个人使用；这些内容只存在用户自己的设备上，开发者不会保存、查看、
传播或出售用户内容。请不要导入盗版书籍、音频或图片。应用在首次
导入/做绘本前会显示版权确认提示。
