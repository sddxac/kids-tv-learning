const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const www = path.join(__dirname, '..', 'app/src/main/assets/www') + '/';
let html = fs.readFileSync(www + 'index.html', 'utf8');
for (const f of ['phonics.js', 'narration.js', 'maths.js', 'thinking.js', 'books.js', 'why.js', 'home.js']) {
  html = html.replace('<script src="' + f + '"></script>',
    '<script>' + fs.readFileSync(www + f, 'utf8') + '</script>');
}
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push(e.message));
const dom = new JSDOM(html, {
  runScripts: 'dangerously', url: 'https://kids.local/index.html',
  pretendToBeVisual: true, virtualConsole: vc
});
const w = dom.window, d = w.document;
let failures = 0;
function assert(name, cond) {
  console.log((cond ? 'PASS' : 'FAIL') + ' ' + name);
  if (!cond) failures++;
}
setTimeout(async () => {
  assert('home tiles =5', d.querySelectorAll('.home-tile').length === 5);
  assert('home focus set', !!d.querySelector('.focused'));
  d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  const screens = [
    ['phonics', w.buildPhonicsMenu, '.menu-tile', 4],
    ['sounds', w.buildSoundCards, '.sound-card', 4],
    ['maths', w.buildMathsMenu, '.menu-tile', 8],
    ['thinking', w.buildThinkingMenu, '.menu-tile', null],
    ['books', w.buildBooksMenu, '.book-card', 5],
    ['why', w.buildWhyMenu, '.why-card', 8],
    ['stickers', w.buildStickers, '.sound-card', 10],
    ['explore-cats', w.buildExploreCats, '.menu-tile', 10]
  ];
  for (const [id, builder, sel, count] of screens) {
    w.go(id, builder);
    if (count === null) assert(id + ' renders >=12 tiles', d.querySelectorAll(sel).length >= 12);
    else assert(id + ' renders ' + count, d.querySelectorAll(sel).length === count);
    assert(id + ' has focus', !!d.querySelector('.focused'));
  }
  w.go('blend', s => w.buildBlendGame(s, 0, 0));
  assert('blend options=3', d.querySelectorAll('.option').length === 3);
  w.go('listen', s => w.buildListenGame(s, 0, 0));
  assert('listen options=3', d.querySelectorAll('.option').length === 3);
  for (const kind of ['count', 'add10', 'sub10', 'mix20', 'compare', 'shapes', 'clock', 'coins']) {
    w.showScreen('m', s => w.buildMathsGame(s, kind, 0, 0));
    assert('maths ' + kind + ' options>=2', d.querySelectorAll('.option').length >= 2);
  }
  const thinkKinds = w.THINK_GAMES.map(g => g[6]).filter(k => k !== 'memory' && k !== 'maze');
  assert('thinking games >=12 types', w.THINK_GAMES.length >= 12);
  for (const kind of thinkKinds) {
    w.showScreen('t', s => w.buildThinkGame(s, kind, 0, 0));
    assert('think ' + kind + ' options>=2', d.querySelectorAll('.option').length >= 2);
    let genOk = true;
    for (let r = 0; r < 60; r++) {
      const q = w.thinkQuestion(kind, r % 8);
      const vals = q.options.map(o => String(typeof o === 'object' ? o.value : o));
      if (vals.filter(v => v === String(q.ans)).length !== 1) genOk = false;
      if (new Set(vals).size !== vals.length) genOk = false;
    }
    assert('think ' + kind + ' generated ans unique x60', genOk);
  }
  w.showScreen('mem', w.buildMemory);
  assert('memory cards even >=8', d.querySelectorAll('.mem-card').length >= 8 && d.querySelectorAll('.mem-card').length % 2 === 0);
  w.showScreen('maze', w.buildMaze);
  assert('maze cells=45', d.querySelectorAll('.maze-cell').length === 45);
  w.showScreen('reader', s => w.buildOfflineReader(s, 0, 0, false));
  assert('offline reader text', d.body.textContent.includes('little red kite'));
  w.showScreen('why-card', s => w.buildWhyCard(s, 0));
  assert('why card answer', d.body.textContent.includes('天空是蓝色的'));
  // v1.1 bundled phonics audio: every referenced clip must exist on disk
  assert('playClip exists', typeof w.playClip === 'function' && typeof w.playClipSeq === 'function');
  const audioDir = www + 'audio/';
  let missing = [];
  for (const snd of w.ALL_SOUNDS) {
    for (const pre of ['sound-', 'pure-']) {
      const f = audioDir + pre + snd[0] + '.mp3';
      if (!fs.existsSync(f) || fs.statSync(f).size < 1000) missing.push(f);
    }
  }
  for (const wd of w.CVC_WORDS) {
    const f = audioDir + 'word-' + wd[0] + '.mp3';
    if (!fs.existsSync(f) || fs.statSync(f).size < 1000) missing.push(f);
  }
  for (const wd of w.TRICKY_WORDS) {
    const f = audioDir + 'tricky-' + wd.toLowerCase() + '.mp3';
    if (!fs.existsSync(f) || fs.statSync(f).size < 1000) missing.push(f);
  }
  for (const ph of ['yes', 'try-again', 'great-blending', 'super-listening']) {
    const f = audioDir + ph + '.mp3';
    if (!fs.existsSync(f) || fs.statSync(f).size < 1000) missing.push(f);
  }
  assert('all phonics clips exist (' + missing.length + ' missing)', missing.length === 0);
  // v1.2 offline-book narration clips: 5 books x 6 pages x EN/ZH
  let bookMissing = [];
  w.OFFLINE_BOOKS.forEach((b, bi) => b.pages.forEach((pg, pi) => {
    for (const lang of ['en', 'zh']) {
      const f = audioDir + 'book-' + bi + '-' + pi + '-' + lang + '.mp3';
      if (!fs.existsSync(f) || fs.statSync(f).size < 1000) bookMissing.push(f);
    }
  }));
  assert('all offline-book clips exist (' + bookMissing.length + ' missing)', bookMissing.length === 0);
  if (bookMissing.length) console.log('missing book clips:', bookMissing.slice(0, 10));
  // clip URL candidates: relative first, absolute android_asset second
  const cands = w.clipUrlCandidates('sound-s');
  assert('clipUrlCandidates relative+absolute',
    cands[0] === 'audio/sound-s.mp3' &&
    cands[1] === 'file:///android_asset/www/audio/sound-s.mp3');
  if (missing.length) console.log('missing clips:', missing.slice(0, 10));

  // v1.4 maths/thinking bundled narration: phrase + number clips exist,
  // narration sequences assemble for every game type in every mode
  let narrMissing = [];
  for (const [key, pair] of Object.entries(w.MATHS_PHRASES)) {
    if (pair[0]) { const f = audioDir + 'm-' + key + '-zh.mp3';
      if (!fs.existsSync(f) || fs.statSync(f).size < 1000) narrMissing.push(f); }
    if (pair[1]) { const f = audioDir + 'm-' + key + '-en.mp3';
      if (!fs.existsSync(f) || fs.statSync(f).size < 1000) narrMissing.push(f); }
  }
  const numClipsAll = [];
  for (let n = 0; n <= 200; n++) for (const lang of ['zh', 'en'])
    numClipsAll.push(...w.numClips(n, lang));
  for (const c of new Set(numClipsAll)) {
    const f = audioDir + c + '.mp3';
    if (!fs.existsSync(f) || fs.statSync(f).size < 1000) narrMissing.push(f);
  }
  assert('all maths phrase/number clips exist (' + narrMissing.length + ' missing)',
    narrMissing.length === 0);
  if (narrMissing.length) console.log('missing narration clips:', narrMissing.slice(0, 10));
  assert('numClips en 47', JSON.stringify(w.numClips(47, 'en')) ===
    JSON.stringify(['num-en-40', 'num-en-7']));
  assert('numClips zh 47', JSON.stringify(w.numClips(47, 'zh')) ===
    JSON.stringify(['num-zh-40', 'num-zh-7']));
  assert('numClips en 150', JSON.stringify(w.numClips(150, 'en')) ===
    JSON.stringify(['num-en-1', 'num-en-hundred', 'num-en-50']));
  assert('numClips zh 101', JSON.stringify(w.numClips(101, 'zh')) ===
    JSON.stringify(['num-zh-1', 'num-zh-bai', 'num-zh-0', 'num-zh-1']));
  assert('numClips zh 110', JSON.stringify(w.numClips(110, 'zh')) ===
    JSON.stringify(['num-zh-1', 'num-zh-bai', 'num-zh-10']));
  // every generated maths/thinking question has narration parts whose
  // clips all exist, in both languages
  let narrOk = true; const narrBad = [];
  function checkParts(partsZh, partsEn, label) {
    for (const [parts, lang] of [[partsZh, 'zh'], [partsEn, 'en']]) {
      const seq = w.narrSeq(parts, lang);
      if (!seq.length) { narrOk = false; narrBad.push(label + ' empty ' + lang); }
      for (const c of seq) {
        const f = audioDir + c + '.mp3';
        if (!fs.existsSync(f) || fs.statSync(f).size < 1000) {
          narrOk = false; narrBad.push(label + ' ' + c);
        }
      }
    }
  }
  for (const kind of ['count', 'add10', 'sub10', 'mix20', 'compare', 'shapes', 'clock', 'coins']) {
    for (let r = 0; r < 25; r++) {
      const q = w.mathsQuestion(kind);
      checkParts(q.narrZh || q.narr, q.narrEn || q.narr, 'maths-' + kind);
      checkParts(['correct', 'answer-is'].concat(q.ansNarrZh || q.ansNarr || []),
        ['correct', 'answer-is'].concat(q.ansNarrEn || q.ansNarr || []),
        'maths-ans-' + kind);
    }
  }
  for (const kind of thinkKinds) {
    for (let r = 0; r < 25; r++) {
      const q = w.thinkQuestion(kind, r % 8);
      checkParts(q.narrZh || q.narr, q.narrEn || q.narr, 'think-' + kind);
      checkParts(['correct'].concat(q.explainNarrZh || q.explainNarr || []),
        ['correct'].concat(q.explainNarrEn || q.explainNarr || []),
        'think-explain-' + kind);
    }
  }
  assert('maths+thinking narration sequences valid x25 each', narrOk);
  if (narrBad.length) console.log('bad narration:', narrBad.slice(0, 10));
  // replay button present on maths + thinking question screens
  w.showScreen('m', s => w.buildMathsGame(s, 'add10', 0, 0));
  assert('maths replay button', d.body.textContent.includes('再听一次') ||
    d.body.textContent.includes('Hear it again'));
  w.showScreen('t', s => w.buildThinkGame(s, 'bonds', 0, 0));
  assert('thinking replay button', d.body.textContent.includes('再听一次') ||
    d.body.textContent.includes('Hear it again'));
  w.go('credits', w.buildCredits);
  assert('credits has sound test + tts status',
    d.body.textContent.includes('声音测试') && d.body.textContent.includes('TTS 状态'));
  w.goHome();
  assert('back home', d.querySelectorAll('.home-tile').length === 5);
  // v1.3 why cards bilingual + bundled narration clips
  assert('why cards =48 with EN+ZH fields', w.WHY_CARDS.length === 48 &&
    w.WHY_CARDS.every(c => c.length === 8 && c.slice(2).every(x => x && x.length > 2)));
  let whyMissing = [];
  w.WHY_CARDS.forEach((c, i) => {
    for (const lang of ['en', 'zh']) {
      const f = audioDir + 'why-' + i + '-' + lang + '.mp3';
      if (!fs.existsSync(f) || fs.statSync(f).size < 1000) whyMissing.push(f);
    }
  });
  assert('all why clips exist (' + whyMissing.length + ' missing)', whyMissing.length === 0);
  if (whyMissing.length) console.log('missing why clips:', whyMissing.slice(0, 10));
  assert('explore EN titles for all topics', w.allTopics().length === 139 &&
    w.allTopics().every(t => !!w.EXPLORE_EN[t.title]));
  assert('exploreUrl en host', w.exploreUrl('大熊猫', 'en') ===
    'https://en.wikipedia.org/api/rest_v1/page/summary/Giant%20panda');
  assert('exploreUrl zh host', w.exploreUrl('大熊猫', 'zh').startsWith(
    'https://zh.wikipedia.org/api/rest_v1/page/summary/'));
  // v1.3 app-wide language mode: switch re-renders home + one screen/section
  const modeScreens = [
    ['home', () => w.goHome(), '.home-tile'],
    ['phonics', () => w.go('phonics', w.buildPhonicsMenu), '.menu-tile'],
    ['maths', () => w.go('maths', w.buildMathsMenu), '.menu-tile'],
    ['thinking', () => w.go('thinking', w.buildThinkingMenu), '.menu-tile'],
    ['books', () => w.go('books', w.buildBooksMenu), '.book-card'],
    ['why', () => w.go('why', w.buildWhyMenu), '.why-card'],
    ['why-card', () => w.showScreen('why-card', s => w.buildWhyCard(s, 0)), '.btn'],
    ['reader', () => w.showScreen('reader', s => w.buildOfflineReader(s, 0, 0, false)), '.btn'],
    ['stickers', () => w.go('stickers', w.buildStickers), '.sound-card'],
    ['credits', () => w.go('credits', w.buildCredits), '.btn']
  ];
  for (const mode of ['zh', 'en', 'both']) {
    w.setLangMode(mode);
    assert('lang mode set ' + mode, w.langMode() === mode &&
      w.store.get('ktv-lang', null) === mode);
    for (const [id, open, sel] of modeScreens) {
      open();
      assert(mode + ' ' + id + ' renders + selector', d.querySelectorAll(sel).length > 0 &&
        d.querySelectorAll('.lang-btn').length === 3 &&
        d.querySelector('.lang-btn.selected').dataset.lang === mode);
    }
    w.showScreen('why-card', s => w.buildWhyCard(s, 0));
    const txt = d.querySelector('#app').textContent;
    if (mode === 'zh') assert('why zh only', txt.includes('为什么天空是蓝色的') && !txt.includes('Why is the sky blue'));
    if (mode === 'en') assert('why en only', txt.includes('Why is the sky blue') && !txt.includes('为什么天空是蓝色的'));
    if (mode === 'both') assert('why both', txt.includes('Why is the sky blue') && txt.includes('为什么天空是蓝色的'));
    assert('whyClips mode ' + mode, JSON.stringify(w.whyClips(3)) ===
      JSON.stringify(mode === 'both' ? ['why-3-en', 'why-3-zh'] : ['why-3-' + mode]));
  }
  w.setLangMode('both');
  // v1.2 native clip bridge: playClipSeq must use playClips (MediaPlayer),
  // stopSpeak must stop clips via stopClips (not kill via TTS stopSpeak),
  // and a native failure must surface the parent hint + TTS fallback.
  const calls = [];
  w.nativeBridge = {
    playClips: (json, id) => { calls.push(['playClips', json, id]); },
    stopClips: () => calls.push(['stopClips']),
    stopSpeak: () => calls.push(['stopSpeak']),
    speak: (t, l) => calls.push(['speak', t, l]),
    ttsStatus: () => JSON.stringify({ready:true, initDone:true, engine:'mock',
      enAvailable:false, zhAvailable:false})
  };
  const seqPromise = w.playClipSeq(['sound-s', 'word-cat'], 'fallback text');
  const playCall = calls.find(c => c[0] === 'playClips');
  assert('playClipSeq uses native playClips',
    !!playCall && playCall[1] === '["sound-s","word-cat"]');
  w.__clipSeqDone(playCall[2], true);
  await seqPromise.then(ok => assert('native clip seq resolves ok', ok === true));
  calls.length = 0;
  const failPromise = w.playClipSeq(['sound-s'], 'Sss, sun.');
  const failCall = calls.find(c => c[0] === 'playClips');
  w.__clipSeqDone(failCall[2], false);
  await failPromise.then(ok => assert('native clip failure resolves false', ok === false));
  assert('clip failure shows parent hint',
    d.querySelector('#toast').textContent.includes('内置发音音频播放失败'));
  assert('clip failure falls back to TTS speak',
    calls.some(c => c[0] === 'speak' && c[1] === 'Sss, sun.'));
  calls.length = 0;
  w.stopSpeak();
  assert('stopSpeak stops clips and TTS separately',
    calls.some(c => c[0] === 'stopClips') && calls.some(c => c[0] === 'stopSpeak'));
  // TTS hint triggers when engine done but voice pack missing (zh + en)
  w.ttsHintShown = {};
  w.maybeTtsHint('zh');
  assert('zh TTS hint shows when zh pack missing',
    d.querySelector('#toast').textContent.includes('缺少中文语音包'));
  assert('ttsLangOk en false when pack missing', w.ttsLangOk('en') === false);
  w.nativeBridge = null;
  const realErrors = errors.filter(e =>
    !e.includes('speechSynthesis') && !e.includes('AudioContext') &&
    !e.includes('Not implemented') && !e.includes('Could not load') &&
    !e.includes('HTMLMediaElement') && !e.includes('play()'));
  console.log('jsdom errors (filtered):', realErrors.slice(0, 5));
  console.log(failures === 0 ? 'ALL PASS' : failures + ' FAILURES');
  process.exit(failures ? 1 : 0);
}, 800);
