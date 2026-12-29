# Credits & Licenses — Kids TV Learning

## Runtime content (fetched online, not bundled)
- **Online picture books**: Global Digital Library public API
  (`https://content.digitallibrary.io/wp-json/content-api/v1/books/en`).
  Many books originate from StoryWeaver (Pratham Books). App filters to
  CC-BY* licenses only (excludes NC/ND), Level 1 / Level 2 / Emergent Readers,
  dedupes by title, blocklists scary keywords. Each book shows title,
  publisher, license, and source attribution in the reader.
  Verified 2026-12-21: 1,313 English books in catalog; 621 pass the
  CC-BY + level filter before dedupe/blocklist.
- **探索世界 (Explore)**: Chinese and English Wikipedia REST summaries
  (`https://zh.wikipedia.org/...` / `https://en.wikipedia.org/...`),
  CC BY-SA 3.0. Curated allowlist of 139 child-friendly topics with
  hand-mapped English article titles; language follows the app-wide mode
  (zh / en / both); attribution + source shown on every page; parent
  co-reading note displayed.

## Bundled content (original)
- 5 offline mini picture books (English + Chinese), written for this app.
- 48 十万个为什么 Why? Q&A cards in Chinese + English (v1.3), written and
  translated for this app; facts are simple, well-established science,
  conservatively worded, no invented numbers.
  The unlicensed 50k Chinese Q&A dataset found on GitHub was NOT used.
- Maths / thinking questions are generated locally by original code.
  GPL-licensed generators found on GitHub were used as design reference only;
  no code copied.

## Phonics
- Teaching order follows the classic Letters and Sounds sequence
  (Phase 2 sets + Phase 3 introduction). Word selection follows common
  decodable/CVC lists: Dyslexia Steps word-list compilation is CC BY 4.0,
  Dolch words are public domain. No commercial scheme material copied.

## Assets
- Mascot, home-tile icons and offline-book illustrations (v2.6):
  original hand-drawn-style inline SVG written for this app
  (`assets/www/art.js`); remaining UI glyphs are system emoji.
  Launcher icon/banner: generated locally with PIL + Noto Serif CJK (OFL).
  No OpenMoji/Kenney assets bundled: kenney.nl refused the download
  (HTTP 403, 2026-12-23) and a GitHub mirror failed a security check,
  so no third-party art/audio was used.
- Sound effects + background music (v2.6): original WebAudio synthesis
  (pop variants, arpeggios, boing, sparkle, fanfare, page flip, and a
  music-box pentatonic loop, off by default, ducks under narration).
- Phonics speech (v1.1+): pre-generated British English audio clips bundled
  in `assets/www/audio/` (49 sound cards, 49 pure sounds, 60 CVC words,
  12 tricky words, 4 phrases; since v5.3 generated with Microsoft Azure
  AI Speech child voice en-GB-MaisieNeural (see synthetic-voice note
  below); transcoded mono 32kbps mp3,
  silence-trimmed, loudness-normalised; regenerate with
  `tools/gen-audio.py`). Works offline, no device voice pack needed.
  Rationale: v1 relied on device TTS and was silent on the user's phone
  (async init drop + possibly missing en voice data).
- Offline picture-book narration (v1.2+): pre-generated clips bundled in
  `assets/www/audio/book-<book>-<page>-<en|zh>.mp3` (5 books x 6 pages x
  EN+ZH = 60 clips; since v5.3 EN voice en-GB-MaisieNeural, ZH voice
  zh-CN-XiaoyouNeural (Azure child voices, see below), mono 32kbps,
  silence-trimmed, loudness-normalised; regenerate with
  `tools/gen-audio.py`). Reader auto-reads on page open (EN, then ZH if
  Chinese shown), cancellable on page turn/back.
- Synthetic child voices (v5.3): ALL bundled speech clips (1604: phonics,
  books, why-cards/quiz, explore, maths, stickers, phrases) were
  regenerated with Microsoft Azure AI Speech prebuilt neural CHILD voices
  en-GB-MaisieNeural (British English) and zh-CN-XiaoyouNeural (Chinese),
  region uksouth, on the Standard S0 *paid* tier. Microsoft Product Terms
  grant paid-tier customers use of prebuilt neural voice output including
  for commercial purposes (free tier F0 does not carry that grant).
  Disclosure: these voices are synthetic (AI-generated), not recordings
  of real children. Pure phonics sounds are slowed (-20% prosody),
  phonics words/sounds/numbers -10%, narration normal rate; clips are
  silence-trimmed, loudness-normalised (-16 LUFS), mono 22050Hz 32kbps
  mp3, same filenames as before. Regenerate with `tools/gen-audio.py`
  (hash cache in tools/.audio-cache/, terms+per-clip manifest in
  tools/audio-manifest.json).
- Clip playback (v1.2+): native MediaPlayer via JS bridge reading APK
  assets directly. WebView HTMLAudioElement cannot reliably play
  file:///android_asset/ media (v1.1 clips silent on user's phone while
  WebAudio pop worked); HTMLAudio relative/absolute URLs remain only as
  browser fallback, and clip failure shows a parent hint + TTS fallback.
- Why-card narration (v1.3+): pre-generated clips bundled in
  `assets/www/audio/why-<i>-<en|zh>.mp3` (48 cards x EN+ZH = 96 clips,
  question + answer + think prompt; same voices/settings as book
  narration; regenerate with `tools/gen-audio.py`, card texts in
  `tools/why-cards.json` exported from why.js). No device TTS dependence.
- App-wide language mode (v1.3+): 中文 / English / 中英对照 selector on home
  and every section header, persisted in localStorage (`ktv-lang`, default
  both). UI, prompts and feedback render per mode; bundled narration
  follows mode; online book text remains English (source content).
- Maths/thinking narration (v1.4+): bundled phrase + number clips
  (`m-<key>-<en|zh>.mp3`, `num-<en|zh>-<n>.mp3`) assembled per generated
  question/explanation, language-mode aware, replay button on question
  screens; same voices/settings, regenerate with `tools/gen-audio.py`
  (phrase list canonical in `narration.js` MATHS_PHRASES). No device TTS
  dependence; TTS is fallback only.
- Dynamic narration (v1.5+): online GDL books (EN), explore summaries
  (ZH/EN), sticker feedback and clip-failure fallbacks stream via online
  TTS (`https://translate.google.com/translate_tts`, tl=en-GB/zh-CN,
  client=tw-ob) through the native bridge: JS chunks text to <=180 chars,
  native downloads/caches (SHA-256 filename, 30MB cap) and plays mp3s
  sequentially with next-chunk prefetch. This is an unofficial free Google
  endpoint; it may change or rate-limit, so failure falls back to device
  system TTS, then a parent hint — never silent. Rationale: the user's
  phone TTS engine was silent in-app and has no Chinese voice, so online
  books were mute in v1.4. Verified live 2026-12-21 (en-GB + zh-CN samples
  returned audio/mpeg). No text is sent anywhere except this endpoint, and
  only the narration text itself.
- Speech rate (v1.5+, home page too since v1.6): parent-area 慢/正常/快 (0.8x/1.0x/1.25x), persisted
  (`ktv-rate`, default normal), applied to bundled clips and online TTS
  via MediaPlayer PlaybackParams (pitch-corrected) and to the device-TTS
  fallback via setSpeechRate.
- Auto page-turn (v1.6+): picture-book readers (offline + online) advance
  ~1.5s after narration finishes, ~8s/page fallback if narration fails or
  a page has no text; default ON, toggle in reader, persisted
  (`ktv-autoturn`); manual navigation/toggle-off cancels; stops at the
  last page with the finish celebration.
- Online-book text cleaning (v1.6+): EPUB pages are stripped of DOCTYPE
  internal subsets (the source of stray "]>"), comments, CDATA, scripts
  and markup; entities decoded; mostly-non-Latin lines (e.g. Lao author
  names on English title pages), title/credits front matter and publisher
  back matter dropped; catalog requires explicit English language and the
  EPUB dc:language + Latin-letter ratio are verified, otherwise the book
  is refused with a friendly "pick another" message.
- Device TTS (fallback only, v1.1+): pre-init queueing, locale fallbacks,
  parent hint when a voice pack is missing, parent-area status/sound-test.

## Code
- Original HTML/CSS/JS + single Java WebView shell.
- Web PDF import (v3.5): PDF.js 3.11.174 by Mozilla Foundation,
  Apache License 2.0 (tools/pdfjs/, copied into docs/pdfjs/ by
  web-build.sh; not bundled in the APK).
- Android PDF text extraction (v3.8): PdfBox-Android 2.0.27.0 by
  Tom Roush (Android port of Apache PDFBox), Apache License 2.0
  (libs/pdfbox-android.aar from Maven Central; classes + fontbox
  cmap assets bundled in the APK). Page rendering still uses the
  native PdfRenderer. Scanned/image-only PDFs have no text layer
  to extract; the app says so and suggests recording/adding audio.
- My Books (v3.5): parent-imported/made books and voice recordings are
  the family's own content, stored only on-device (app-private files /
  browser IndexedDB), never uploaded. Link bookmarks open the original
  site; no third-party book content is fetched or scraped.
- Build: Temurin JDK 17 + Android SDK build-tools 34 (aapt2/d8/zipalign/
  apksigner), hand-rolled `build.sh`. Signing keystore: `kids-tv.keystore`
  in project root — keep it; updates must use the same key.

- OCR (v4.3): Google ML Kit Text Recognition, bundled Chinese+Latin
  model (com.google.mlkit:text-recognition-chinese 16.0.1 +
  text-recognition-bundled-common 17.0.0 and dependencies, AARs in
  libs/mlkit/ from Google Maven). ML Kit is provided by Google under
  the ML Kit Terms of Service (free to use; not open source). The
  model ships inside the APK and OCR runs fully on-device — no
  Google Play services and no network needed, page images are never
  uploaded. Web version still loads Tesseract.js (Apache-2.0) from
  CDN on demand; page images are never uploaded.

- Auto-OCR (v4.0): imported pages with no text are OCR-recognised
  automatically on import (progress + cancel, parent toggle
  ktv-auto-ocr default ON); manual OCR remains for older books.
