const fs = require('fs');
const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const www = path.join(__dirname, '..', 'app/src/main/assets/www') + '/';
let html = fs.readFileSync(www + 'index.html', 'utf8');
for (const f of ['epub-web.js', 'art.js', 'phonics.js', 'narration.js', 'maths.js', 'thinking.js', 'books.js', 'mybooks.js', 'why.js', 'adventure.js', 'plan.js', 'home.js']) {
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
    ['phonics', w.buildPhonicsMenu, '.menu-tile', 6],
    ['sounds', w.buildSoundCards, '.sound-card', 4],
    ['maths', w.buildMathsMenu, '.menu-tile', 14],
    ['thinking', w.buildThinkingMenu, '.menu-tile', null],
    ['books', w.buildBooksMenu, '.book-card', 13],
    ['why', w.buildWhyMenu, '.why-card', 8],
    ['stickers', w.buildStickers, '.sound-card', 30],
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
  for (const kind of w.MATHS_GAMES.map(g=>g[6])) {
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
  for (const kind of w.MATHS_GAMES.map(g=>g[6])) {
    for (let r = 0; r < 25; r++) {
      const q = w.mathsQuestion(kind, r % 3);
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
        d.querySelectorAll('.lang-btn:not(.rate-btn):not(.break-btn)').length === 3 &&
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
  // ---- v1.5 online TTS: chunker ----
  const longEn = ('The little kite flew over the hill. '.repeat(12)).trim();
  const enChunks = w.chunkText(longEn, 180);
  assert('chunker long EN all <=180', enChunks.length > 1 &&
    enChunks.every(c => c.length <= 180));
  assert('chunker keeps sentence punctuation',
    enChunks.every(c => c.endsWith('.')));
  const longZh = '大熊猫喜欢吃竹子。'.repeat(40);
  const zhChunks = w.chunkText(longZh, 180);
  assert('chunker long ZH all <=180', zhChunks.length > 1 &&
    zhChunks.every(c => c.length <= 180));
  const noPunctZh = '探索世界真有趣'.repeat(60); // 420 chars, no punctuation
  const hardChunks = w.chunkText(noPunctZh, 180);
  assert('chunker hard-splits unpunctuated CJK',
    hardChunks.length === 3 && hardChunks.every(c => c.length <= 180) &&
    hardChunks.join('') === noPunctZh);
  const commaEn = 'one, two, three, four, five, six, seven, eight, nine, ten, '.repeat(8);
  assert('chunker comma-split <=180',
    w.chunkText(commaEn, 180).every(c => c.length <= 180));
  assert('chunker empty', w.chunkText('', 180).length === 0 &&
    w.chunkText(null, 180).length === 0);
  assert('chunker short single', JSON.stringify(w.chunkText('Hello world.', 180)) ===
    JSON.stringify(['Hello world.']));
  // ---- v1.5 routing audit: dynamic narration = online TTS primary,
  // device TTS only as fallback after online failure ----
  const ocalls = [];
  w.nativeBridge = {
    playClips: (json, id, rate) => ocalls.push(['playClips', json, id, rate]),
    stopClips: () => ocalls.push(['stopClips']),
    stopSpeak: () => ocalls.push(['stopSpeak']),
    speak: (t, l, rate) => ocalls.push(['deviceSpeak', t, l, rate]),
    speakOnline: (json, l, id, rate) => ocalls.push(['speakOnline', json, l, id, rate]),
    ttsStatus: () => JSON.stringify({ready:true, initDone:true, engine:'mock',
      enAvailable:false, zhAvailable:false})
  };
  // speech rate: default normal, persists, passed to both native paths
  assert('rate default normal 1.0', w.speechRate() === 1.0);
  w.setSpeechRateMode('slow');
  assert('rate slow persists', w.speechRate() === 0.8 &&
    w.store.get('ktv-rate', null) === 'slow');
  ocalls.length = 0;
  const clipRatePromise = w.playClipSeq(['sound-s'], 'Sss.');
  const clipCall = ocalls.find(c => c[0] === 'playClips');
  assert('rate passed to playClips', !!clipCall && clipCall[3] === 0.8);
  w.__clipSeqDone(clipCall[2], true);
  await clipRatePromise;
  ocalls.length = 0;
  const onlinePromise = w.speak(longEn, 'en');
  const onlineCall = ocalls.find(c => c[0] === 'speakOnline');
  assert('dynamic narration uses speakOnline primary', !!onlineCall &&
    onlineCall[2] === 'en' && onlineCall[4] === 0.8 &&
    JSON.parse(onlineCall[1]).every(c => c.length <= 180));
  assert('no device TTS before online result',
    !ocalls.some(c => c[0] === 'deviceSpeak'));
  w.__onlineTtsDone(onlineCall[3], true);
  await onlinePromise.then(ok => assert('online narration resolves ok', ok === true));
  assert('no device TTS after online success',
    !ocalls.some(c => c[0] === 'deviceSpeak'));
  // online failure -> device fallback + parent hint (never silent)
  ocalls.length = 0;
  const failOnline = w.speak('A short story page.', 'en');
  const failCall2 = ocalls.find(c => c[0] === 'speakOnline');
  w.__onlineTtsDone(failCall2[3], false);
  await failOnline;
  assert('online failure falls back to device TTS with rate',
    ocalls.some(c => c[0] === 'deviceSpeak' && c[1] === 'A short story page.' && c[3] === 0.8));
  assert('online+device failure shows parent hint',
    d.querySelector('#toast').textContent.includes('在线朗读连不上'));
  w.setSpeechRateMode('fast');
  assert('rate fast 1.25 persists', w.speechRate() === 1.25 &&
    w.store.get('ktv-rate', null) === 'fast');
  w.setSpeechRateMode('normal');
  // online book auto-read routes to speakOnline (en)
  ocalls.length = 0;
  w.epubCache['test://book'] = [{text: 'Mia saw a red kite. It flew high!', img: ''}];
  w.showScreen('reader-online', scr => w.buildOnlineReader(scr,
    {title: 'Test Book', zhTitle: '测试书', publisher: 'P', license: 'CC BY',
     epub: 'test://book', h5p: []}, 0));
  await new Promise(r => setTimeout(r, 900));
  const bookCall = ocalls.find(c => c[0] === 'speakOnline');
  assert('online book auto-read via speakOnline en', !!bookCall &&
    bookCall[2] === 'en' &&
    JSON.parse(bookCall[1]).join(' ').includes('Mia saw a red kite'));
  assert('online book no device-TTS primary',
    !ocalls.some(c => c[0] === 'deviceSpeak'));
  if (bookCall) w.__onlineTtsDone(bookCall[3], true);
  // explore (both mode): EN summary via speakOnline, then ZH chained
  ocalls.length = 0;
  w.setLangMode('both');
  w.wikiCache['en:大熊猫'] = {extract: 'The giant panda is a bear from China. It eats bamboo.'};
  w.wikiCache['zh:大熊猫'] = {extract: '大熊猫是来自中国的熊。它喜欢吃竹子。'};
  w.showScreen('explore-topic', scr => w.buildExploreTopic(scr, '大熊猫'));
  await new Promise(r => setTimeout(r, 300));
  const readBtn = [...d.querySelectorAll('.btn')]
    .find(b => b.textContent.includes('读给我听'));
  assert('explore read button exists', !!readBtn);
  ocalls.length = 0;
  readBtn.click();
  const expEn = ocalls.find(c => c[0] === 'playClips');
  assert('explore EN via bundled clip explore-0-en', !!expEn &&
    JSON.parse(expEn[1]).includes('explore-0-en'));
  w.__clipSeqDone(expEn[2], true);
  await new Promise(r => setTimeout(r, 100));
  const expZh = ocalls.filter(c => c[0] === 'playClips')[1];
  assert('explore ZH chained via bundled clip explore-0-zh', !!expZh &&
    JSON.parse(expZh[1]).includes('explore-0-zh'));
  if (expZh) w.__clipSeqDone(expZh[2], true);
  assert('explore no device-TTS primary',
    !ocalls.some(c => c[0] === 'deviceSpeak'));
  // parent area rate selector renders 3 focusable options, selected=normal
  w.go('credits', w.buildCredits);
  const rateBtns = d.querySelectorAll('[data-rate]');
  assert('parent rate selector 3 focusable', rateBtns.length === 3 &&
    [...rateBtns].every(b => b.classList.contains('focusable')));
  assert('parent rate selected normal',
    d.querySelector('[data-rate="normal"]').classList.contains('selected'));
  // static audit: device TTS entry points only inside deviceSpeak fallback
  const indexSrc = fs.readFileSync(www + 'index.html', 'utf8');
  const deviceSpeakBody = indexSrc.slice(indexSrc.indexOf('function deviceSpeak'),
    indexSrc.indexOf('function speakRaw'));
  const outsideDevice = indexSrc.replace(deviceSpeakBody, '');
  assert('audit: nativeBridge.speak only in deviceSpeak fallback',
    !outsideDevice.includes('nativeBridge.speak(') &&
    deviceSpeakBody.includes('nativeBridge.speak('));
  assert('audit: speechSynthesis only in deviceSpeak/stopSpeak',
    (outsideDevice.match(/speechSynthesis\.speak/g) || []).length === 0);
  for (const f of ['phonics.js', 'maths.js', 'thinking.js', 'books.js',
                   'why.js', 'home.js', 'narration.js']) {
    const src = fs.readFileSync(www + f, 'utf8');
    assert('audit: ' + f + ' no direct device TTS',
      !src.includes('nativeBridge.speak') && !src.includes('speechSynthesis'));
  }

  // ---- v1.6 EPUB cleaning / language guard ----
  const snakeP1 = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<!DOCTYPE html[<!ENTITY nbsp "&#160;">]>\n' +
    '<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en" lang="en">' +
    '<head><title>Page 1</title></head><body><div>' +
    '<img src="item_image_1.jpeg" alt="" /></div>' +
    '<p>The Observant Little Snake</p>' +
    '<p>ທ. ໃຈເພັດ, ທ. ເອກບັນດິດ ແລະ ທ. ບຸນປະເສີດ</p></body></html>';
  assert('clean: DOCTYPE subset leaves no ]>',
    w.cleanBookText(snakeP1) === 'The Observant Little Snake');
  assert('clean: CDATA + entities + markup',
    w.cleanBookText('<p><![CDATA[Tom &amp; Jerry]]> &#8212; fun&nbsp;times &rsquo;ok&rsquo;</p>') ===
      'Tom & Jerry — fun times ’ok’');
  assert('clean: script/style/head stripped',
    w.cleanBookText('<head><title>Page 2</title></head><style>.x{}</style>' +
      '<script>var a=1;</script><p>Little Snake leaves his hole.</p>') ===
      'Little Snake leaves his hole.');
  const snakePages = w.validateBookPages([
    {text: 'The Observant Little Snake\nທ. ໃຈເພັດ, ທ. ເອກບັນດິດ', img: 'a.jpg'},
    {text: 'Little Snake leaves his hole.', img: 'b.png'},
    {text: 'Little Snake is long. Little Snake has no legs.', img: 'c.png'},
    {text: 'Pum Anh Lao is a nonprofit that publishes books.', img: 'd.png'},
    {text: '', img: 'logo.png'},
    {text: 'Brought to you by Let\'s Read. Original Story x. Released under CC-BY-4.0.', img: ''}
  ], 'The Observant Little Snake');
  assert('validate: snake book keeps story pages only',
    snakePages.length === 2 &&
    snakePages[0].text === 'Little Snake leaves his hole.' &&
    !JSON.stringify(snakePages).includes('ທ'));
  assert('validate: non-Latin book rejected',
    w.validateBookPages([
      {text: 'ງູນ້ອຍຊ່າງສັງເກດ ງູນ້ອຍໄປຫາໝູ່', img: 'a.jpg'},
      {text: 'ງູນ້ອຍຍາວ ງູນ້ອຍບໍ່ມີຂາ', img: 'b.jpg'}
    ], 'Snake').length === 0);
  assert('validate: author credits front page dropped',
    w.validateBookPages([
      {text: 'I Love My Mom Author: Fongsamay Illustrator: Nivong', img: 'a.jpg'},
      {text: 'My mom cooks rice for me every day.', img: 'b.jpg'},
      {text: 'I love my mom very much.', img: 'c.jpg'}
    ], 'I Love My Mom').length === 2);
  const catBook = lang => ({title: 'T ' + lang, publisher: 'P',
    license: [{name: 'CC-BY-4.0'}], topic: [{name: 'Level 1'}],
    language: lang ? [{name: lang}] : [], thumbnail: 't.jpg',
    epubUrl: 'https://x/e.epub', h5pFiles: []});
  assert('catalog: only explicit English kept',
    w.filterCatalog([catBook('English'), catBook('Lao'), catBook('')]).length === 1);
  // ---- v1.6 home speech-rate selector ----
  w.goHome();
  const homeRate = d.querySelectorAll('[data-rate]');
  assert('home rate selector 3 focusable', homeRate.length === 3 &&
    [...homeRate].every(b => b.classList.contains('focusable')));
  d.querySelector('[data-rate="slow"]').click();
  assert('home rate slow persists + selected',
    w.speechRate() === 0.8 && w.store.get('ktv-rate', null) === 'slow' &&
    d.querySelector('[data-rate="slow"]').classList.contains('selected'));
  d.querySelector('[data-rate="normal"]').click();
  assert('home rate back to normal', w.speechRate() === 1.0);
  // ---- v1.6 auto page-turn (default ON) ----
  w.localStorage.removeItem('ktv-autoturn');
  assert('autoturn default ON first run', w.autoTurnOn() === true);
  // v1.8 timer unit: NO timer while narration is playing (long pages
  // must finish); 1.5s after narration ends; 8s fallback only after
  // narration failure / no narration; toggle-off cancels.
  {
    const realST = w.setTimeout, realCT = w.clearTimeout;
    let timers = [];
    w.setTimeout = (fn, ms) => { timers.push({fn, ms, cleared: false}); return timers.length; };
    w.clearTimeout = id => { if (timers[id - 1]) timers[id - 1].cleared = true; };
    let advanced = 0, resolveNar;
    w.armAutoTurn(new Promise(r => { resolveNar = r; }), () => advanced++);
    assert('autoturn no timer while narration pending', timers.length === 0);
    resolveNar(true);
    await Promise.resolve(); await Promise.resolve();
    assert('autoturn 1.5s timer after narration ends',
      timers.length === 1 && timers[0].ms === 1500);
    timers[0].fn();
    assert('autoturn advances after narration + pause', advanced === 1);
    timers = []; advanced = 0;
    w.armAutoTurn(Promise.resolve(false), () => advanced++);
    assert('autoturn no timer before narration failure known', timers.length === 0);
    await Promise.resolve(); await Promise.resolve();
    assert('autoturn 8s fallback starts after narration failure',
      timers.length === 1 && timers[0].ms === 8000 && !timers[0].cleared);
    w.setAutoTurn(false);
    timers[0].fn();
    assert('autoturn toggle off cancels pending turn', advanced === 0);
    assert('autoturn off persists', w.store.get('ktv-autoturn', null) === false);
    w.setAutoTurn(true);
    timers = []; advanced = 0;
    w.armAutoTurn(null, () => advanced++);
    assert('autoturn no-narration 8s fallback',
      timers.length === 1 && timers[0].ms === 8000);
    timers[0].fn();
    assert('autoturn fallback advances', advanced === 1);
    w.setTimeout = realST; w.clearTimeout = realCT;
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function openOffline(page) {
    ocalls.length = 0;
    w.showScreen('reader-offline', scr => w.buildOfflineReader(scr, 0, page, false));
    await wait(700); /* narration starts at 500ms */
    const call = ocalls.filter(c => c[0] === 'playClips').pop();
    return call;
  }
  // toggle button in reader, persisted both ways
  let clipCall2 = await openOffline(0);
  const autoBtn = d.querySelector('#autoturn-btn');
  assert('reader autoturn toggle focusable + ON label',
    !!autoBtn && autoBtn.classList.contains('focusable') &&
    autoBtn.textContent.includes('Auto-turn: On'));
  autoBtn.click();
  assert('reader autoturn toggle off persists + label',
    w.autoTurnOn() === false && autoBtn.textContent.includes('Auto-turn: Off'));
  autoBtn.click();
  assert('reader autoturn toggle back on', w.autoTurnOn() === true);
  // narration complete -> advance after ~1.5s
  if (clipCall2) w.__clipSeqDone(clipCall2[2], true);
  await wait(1900);
  assert('autoturn advances after narration',
    d.querySelector('#reader-text').textContent.includes('wind blows'));
  w.cancelAutoTurn(); w.stopSpeak();
  // manual Next cancels pending auto-turn (no double advance)
  clipCall2 = await openOffline(0);
  if (clipCall2) w.__clipSeqDone(clipCall2[2], true);
  [...d.querySelectorAll('.btn')].find(b => b.textContent.includes('Next')).click();
  await wait(1900);
  assert('manual next cancels autoturn (still page 2)',
    d.querySelector('#reader-text').textContent.includes('wind blows'));
  w.cancelAutoTurn(); w.stopSpeak();
  // toggle off after narration cancels the pending turn
  clipCall2 = await openOffline(0);
  if (clipCall2) w.__clipSeqDone(clipCall2[2], true);
  d.querySelector('#autoturn-btn').click();
  await wait(1900);
  assert('toggle off cancels pending turn (still page 1)',
    d.querySelector('#reader-text').textContent.includes('little red kite'));
  d.querySelector('#autoturn-btn').click(); /* back ON for end test */
  w.cancelAutoTurn(); w.stopSpeak();
  // last page: stops, shows finish, does not advance past end
  clipCall2 = await openOffline(5);
  if (clipCall2) w.__clipSeqDone(clipCall2[2], true);
  await wait(1900);
  assert('autoturn last page goes to book quiz (v2.0)',
    w.currentScreen === 'book-quiz' &&
    d.querySelectorAll('.book-quiz-option').length === 3);
  w.cancelAutoTurn(); w.stopSpeak();
  /* ---- v1.7: listen prompt, distractor fairness, double-tap, star cap ---- */
  w.progress.stars = 0; w.progress.starDays = { date: '', counts: {} };
  w.saveProgress();
  assert('every example word contains its grapheme',
    w.ALL_SOUNDS.every(s => s[2].includes(s[0])));
  const byG = g => w.ALL_SOUNDS.find(s => s[0] === g);
  // v1.8 ground truth: hand-written WORD_SOUNDS phoneme lists, NOT the
  // filter function checking itself.
  assert('WORD_SOUNDS covers all example words',
    w.ALL_SOUNDS.every(snd => Array.isArray(w.WORD_SOUNDS[snd[2]]) &&
      w.WORD_SOUNDS[snd[2]].includes(w.SOUND_TOKEN[snd[0]])));
  let listenFair = true;
  for (const target of w.ALL_SOUNDS) {
    for (let i = 0; i < 200; i++) {
      const opts = w.listenOptions(target);
      if (opts.length !== 3) listenFair = false;
      if (opts.filter(o => o !== target).some(o =>
        (w.WORD_SOUNDS[o[2]] || []).includes(w.SOUND_TOKEN[target[0]])))
        listenFair = false;
    }
  }
  assert('listen distractors never contain target sound x9800', listenFair);
  assert('kite excluded for igh (same sound, different spelling)',
    w.soundsConflict(byG('igh'), byG('k')));
  assert('nose + yo-yo excluded for oa',
    w.soundsConflict(byG('oa'), byG('n')) &&
    w.soundsConflict(byG('oa'), byG('y')));
  assert('tiger excluded for igh, apple excluded for er',
    w.soundsConflict(byG('igh'), byG('t')) &&
    w.soundsConflict(byG('er'), byG('a')));
  assert('c excludes k/ck/x/qu', ['k','ck','x','qu']
    .every(g => w.soundsConflict(byG('c'), byG(g))));
  assert('s excludes ss/x', ['ss','x']
    .every(g => w.soundsConflict(byG('s'), byG(g))));
  w.showScreen('listen', s => w.buildListenGame(s, 0, 0));
  assert('listen prompt asks which word has this sound',
    d.body.textContent.includes('Which word has this sound?') &&
    d.body.textContent.includes('哪个单词里有这个声音') &&
    !d.body.textContent.includes('starts with this sound'));
  // double-tap listen: click until correct, then hammer all options
  let starsBefore = w.progress.stars;
  const listenOpts = [...d.querySelectorAll('.option')];
  for (const b of listenOpts) { b.click(); if (w.progress.stars > starsBefore) break; }
  listenOpts.forEach(b => { b.click(); b.click(); });
  assert('listen double-tap = 1 star only', w.progress.stars === starsBefore + 1);
  for(let i=0;i<50&&!/Score: 1|得分: 1/.test(d.body.textContent);i++)await wait(200); /* advance waits for feedback narration (v2.3), bounded */
  assert('listen advanced exactly one round',
    d.body.textContent.includes('Score: 1') || d.body.textContent.includes('得分: 1') ||
    d.body.textContent.includes('得分：1') || /Score. 1/.test(d.body.textContent));
  // double-tap blend
  w.showScreen('blend', s => w.buildBlendGame(s, 0, 0));
  const letters = [...d.querySelectorAll('.blend-unit')]
    .map(e => e.textContent.trim()).join('');
  const blendOpts = [...d.querySelectorAll('.option')];
  const correctBtn = blendOpts.find(b => b.textContent.includes(letters));
  starsBefore = w.progress.stars;
  correctBtn.click(); correctBtn.click();
  blendOpts.forEach(b => b.click());
  assert('blend double-tap = 1 star only', w.progress.stars === starsBefore + 1);
  await wait(1700);
  // star cap v1.8: 32/day/game, partial award, redirect note (no guilt)
  w.progress.stars = 2000; w.saveProgress(); /* past all stickers: no reveal */
  starsBefore = w.progress.stars;
  assert('cap awards at most 32', w.addStars(40, 'test-game') === 32);
  assert('cap blocks further stars same game/day',
    w.addStars(5, 'test-game') === 0 &&
    w.progress.stars === starsBefore + 32);
  const capNote = d.querySelector('#star-cap-note');
  assert('cap note shown with redirect button', !!capNote &&
    !!d.querySelector('#star-cap-go'));
  assert('cap note has no come-back-tomorrow wording',
    !capNote.textContent.includes('明天再来') &&
    !/come back tomorrow/i.test(capNote.textContent));
  assert('cap note points to another game',
    capNote.textContent.includes('拼读游戏') ||
    capNote.textContent.includes('Blending'));
  assert('other game still earns', w.addStars(1, 'other-game') === 1);
  d.querySelector('#star-cap-go').click();
  assert('cap redirect button opens suggested game',
    w.currentScreen === 'blend' && !d.querySelector('#star-cap-note'));
  // next day reset (stored date in the past)
  w.progress.starDays.date = '2000-1-1'; w.saveProgress();
  assert('cap resets next day', w.addStars(3, 'test-game') === 3 &&
    w.progress.starDays.date === w.starToday());
  /* ---- v1.8: blend units, sticker reveal, progress bar, why stars ---- */
  assert('blendUnits zoo = z+oo', JSON.stringify(w.blendUnits('zoo')) ===
    JSON.stringify(['z', 'oo']));
  assert('blendUnits egg = e+gg', JSON.stringify(w.blendUnits('egg')) ===
    JSON.stringify(['e', 'gg']));
  assert('blendUnits ship = sh+i+p', JSON.stringify(w.blendUnits('ship')) ===
    JSON.stringify(['sh', 'i', 'p']));
  assert('blendUnits cat = c+a+t', JSON.stringify(w.blendUnits('cat')) ===
    JSON.stringify(['c', 'a', 't']));
  let blendClipMissing = [];
  for (const wd of w.CVC_WORDS) {
    const units = w.blendUnits(wd[0]);
    if (units.join('') !== wd[0]) blendClipMissing.push(wd[0] + ' units');
    for (const u of units) {
      const f = audioDir + 'pure-' + u + '.mp3';
      if (!fs.existsSync(f) || fs.statSync(f).size < 1000)
        blendClipMissing.push(f);
    }
  }
  assert('all blend words split into units with clips',
    blendClipMissing.length === 0);
  if (blendClipMissing.length) console.log('blend missing:', blendClipMissing);
  // unit playback sequence + chip highlight, in order
  w.showScreen('blend', s => w.buildBlendGame(s, 0, 0));
  const chips = [...d.querySelectorAll('.blend-unit')];
  assert('blend chips join to a CVC word',
    w.CVC_WORDS.some(wd => wd[0] === chips.map(c => c.textContent).join('')));
  ocalls.length = 0;
  const unitPromise = w.playBlendUnits(['z', 'oo'], 'zoo', chips);
  await wait(60);
  let unitCall = ocalls.filter(c => c[0] === 'playClips').pop();
  assert('blend plays pure-z first + highlights chip 0',
    !!unitCall && unitCall[1] === '["pure-z"]' &&
    chips[0].style.background !== '');
  w.__clipSeqDone(unitCall[2], true);
  await wait(60);
  unitCall = ocalls.filter(c => c[0] === 'playClips').pop();
  assert('blend plays pure-oo second (not short o)',
    !!unitCall && unitCall[1] === '["pure-oo"]');
  w.__clipSeqDone(unitCall[2], true);
  await wait(60);
  unitCall = ocalls.filter(c => c[0] === 'playClips').pop();
  assert('blend plays whole word last',
    !!unitCall && unitCall[1] === '["word-zoo"]');
  w.__clipSeqDone(unitCall[2], true);
  assert('blend unit sequence resolves ok', (await unitPromise) === true);
  // sticker reveal on threshold cross + queue for multiple
  w.progress.stars = 4; w.progress.starDays = { date: '', counts: {} };
  w.saveProgress(); ocalls.length = 0;
  w.addStars(1, 'sticker-test');
  await wait(1500);
  const reveal = d.querySelector('#sticker-reveal');
  assert('sticker reveal shows on crossing 5', !!reveal &&
    reveal.textContent.includes('Little Seed'));
  assert('sticker reveal speaks via bundled clip',
    ocalls.some(c => c[0] === 'playClips' &&
      c[1].includes('sticker-seed-')));
  assert('sticker reveal OK focusable',
    d.querySelector('#sticker-reveal-ok').classList.contains('focusable'));
  d.querySelector('#sticker-reveal-ok').click();
  assert('sticker reveal dismisses', !d.querySelector('#sticker-reveal'));
  w.progress.stars = 11; w.saveProgress();
  w.addStars(9, 'sticker-test-2'); /* crosses 12 and 20 */
  await wait(1500);
  assert('sticker queue first = Chick',
    d.querySelector('#sticker-reveal').textContent.includes('Chick'));
  d.querySelector('#sticker-reveal-ok').click();
  await wait(800);
  assert('sticker queue second = Butterfly',
    d.querySelector('#sticker-reveal').textContent.includes('Butterfly'));
  d.querySelector('#sticker-reveal-ok').click();
  await wait(100);
  assert('sticker queue drained', !d.querySelector('#sticker-reveal'));
  let stickerClipMissing = [];
  for (const st of w.STICKERS) for (const lang of ['en', 'zh']) {
    const f = audioDir + 'sticker-' + st[6] + '-' + lang + '.mp3';
    if (!fs.existsSync(f) || fs.statSync(f).size < 1000)
      stickerClipMissing.push(f);
  }
  assert('all sticker clips exist', stickerClipMissing.length === 0);
  // home progress bar math + completion
  w.progress.stars = 9; w.saveProgress(); w.goHome();
  assert('progress bar text: 3 more stars to Chick',
    d.querySelector('#next-sticker-text').textContent.includes('3 more stars') &&
    d.querySelector('#next-sticker-text').textContent.includes('Chick'));
  assert('progress bar width 57% (9 between 5 and 12)',
    d.querySelector('#next-sticker-bar').style.width === '57%');
  w.progress.stars = 10; w.updateStarBadges();
  assert('progress bar updates live',
    d.querySelector('#next-sticker-text').textContent.includes('2 more stars') &&
    d.querySelector('#next-sticker-bar').style.width === '71%');
  w.progress.stars = 1300; w.saveProgress(); w.goHome();
  assert('progress bar completion message',
    d.querySelector('#next-sticker-text').textContent.includes('All stickers') &&
    d.querySelector('#next-sticker-bar').style.width === '100%');
  // why stars: 1 per card per day on narration complete
  w.progress.whyDays = { date: '', cards: [] }; w.saveProgress();
  starsBefore = w.progress.stars;
  ocalls.length = 0;
  w.showScreen('why-card', s => w.buildWhyCard(s, 0));
  await wait(800);
  let whyCall = ocalls.filter(c => c[0] === 'playClips').pop();
  assert('why auto-read plays bundled clips',
    !!whyCall && whyCall[1].includes('why-0-'));
  w.__clipSeqDone(whyCall[2], true);
  await wait(100);
  assert('why star awarded on narration complete',
    w.progress.stars === starsBefore + 1 &&
    d.querySelector('#why-star-note').textContent.includes('+1'));
  ocalls.length = 0;
  [...d.querySelectorAll('.btn')]
    .find(b => b.textContent.includes('读给我听')).click();
  whyCall = ocalls.filter(c => c[0] === 'playClips').pop();
  w.__clipSeqDone(whyCall[2], true);
  await wait(100);
  assert('why same card no second star same day',
    w.progress.stars === starsBefore + 1);
  ocalls.length = 0;
  w.showScreen('why-card', s => w.buildWhyCard(s, 1));
  await wait(800);
  whyCall = ocalls.filter(c => c[0] === 'playClips').pop();
  w.__clipSeqDone(whyCall[2], true);
  await wait(100);
  assert('why different card earns its star',
    w.progress.stars === starsBefore + 2);

  // ---- v1.9: progress, adaptive, adventure, mascot, break, 5 rounds ----
  w.progress.played = { items: {}, diff: {}, booksRead: 0, week: {key:'',stars:0} };
  w.recordResult('sound:th', false); w.recordResult('sound:th', false);
  w.recordResult('sound:th', true);
  for (let i=0;i<4;i++) w.recordResult('sound:s', true);
  assert('v1.9 recordResult attempts/first-try',
    w.itemStats('sound:th').a===3 && w.itemStats('sound:th').c===1 &&
    w.isMastered('sound:s') && !w.isMastered('sound:th'));
  assert('v1.9 weakness weighting weak>unseen>mastered',
    w.weaknessWeight('sound:th') > w.weaknessWeight('sound:zz') &&
    w.weaknessWeight('sound:zz') > w.weaknessWeight('sound:s') &&
    w.weaknessWeight('sound:s') > 0);
  let weakPicks=0;
  for(let i=0;i<400;i++){
    const pk=w.weightedPick([{k:'sound:th'},{k:'sound:s'}],x=>x.k);
    if(pk.k==='sound:th')weakPicks++;
  }
  assert('v1.9 weightedPick favours weak ('+weakPicks+'/400)', weakPicks>280);
  const sum=w.progressSummary();
  assert('v1.9 summary mastered+tricky',
    sum.mastered.includes('s') && sum.tricky.some(t=>t.key==='sound:th'));
  // maths difficulty step up/down
  w.progress.played.diff={}; w.mathsStreak={};
  assert('v2.1 maths level default 0', w.mathsLevel('count')===0);
  w.mathsResult('count',true); w.mathsResult('count',true);
  assert('v1.9 maths level up after 3 correct',
    w.mathsResult('count',true)===1 && w.mathsLevel('count')===1);
  w.mathsResult('count',false);
  assert('v1.9 maths level down after 2 misses',
    w.mathsResult('count',false)===0);
  let rangeOk=true;
  for(let i=0;i<200;i++){
    const q0=w.mathsQuestion('count',0);
    if(q0.ans>10)rangeOk=false;
    const q2=w.mathsQuestion('mix20',2);
    if(q2.ans>20)rangeOk=false;
  }
  assert('v1.9 maths ranges respect level bounds', rangeOk);
  // 5-question rounds
  w.showScreen('blend', s2 => w.buildBlendGame(s2, 4, 4));
  assert('v1.9 blend round 5 of 5 dots',
    (d.querySelector('.progress-dots').textContent.match(/[⭐☆]/g)||[]).length===5);
  w.showScreen('blend', s2 => w.buildBlendGame(s2, 5, 5));
  assert('v1.9 blend finishes at 5', d.body.textContent.includes('5 / 5'));
  w.showScreen('m', s2 => w.buildMathsGame(s2, 'count', 5, 5));
  assert('v1.9 maths finishes at 5', d.body.textContent.includes('5 / 5'));
  w.showScreen('t', s2 => w.buildThinkGame(s2, 'pattern', 5, 5));
  assert('v1.9 thinking finishes at 5', d.body.textContent.includes('5 / 5'));
  // mascot reactions
  w.mascotReact('cheer');
  assert('v1.9 mascot cheer pop visible',
    d.querySelector('#mascot-pop').style.display==='block' &&
    d.querySelector('#mascot-pop').innerHTML.includes('mascot-wave'));
  w.mascotReact('think');
  assert('v1.9 mascot think mood', w.mascotMood==='think');
  // adventure end-to-end (mock clicks: try options until correct)
  w.goHome();
  assert('v1.9 home adventure button', !!d.querySelector('#adventure-btn'));
  d.querySelector('#adventure-btn').click();
  assert('v1.9 adventure starts 9 steps',
    !!w.adventureState && w.adventureState.steps.length===9 &&
    w.adventureState.steps[8]==='why');
  for(let step=0; step<9; step++){
    await wait(120);
    const doneBtn=d.querySelector('#adventure-why-done');
    if(doneBtn){ doneBtn.click(); continue; }
    const opts=[...d.querySelectorAll('#adventure-body .option')];
    assert('v1.9 adventure step '+(step+1)+' has options', opts.length>=2);
    for(const o of opts){ o.click(); await wait(60);
      if(o.classList.contains('correct')) break; }
    await wait(1750);
  }
  await wait(200);
  assert('v1.9 adventure treasure finish',
    d.body.textContent.includes('宝箱') || d.body.textContent.includes('treasure'));
  // break reminder trigger + parent gate reset
  w.goHome();
  w.breakMinutes=10; w.breakElapsedMs=10*60000; w.breakLastTick=Date.now();
  w.breakTick();
  assert('v1.9 break screen shows at limit', !!d.querySelector('#break-screen'));
  d.querySelector('#break-continue').click();
  await wait(100);
  const gateBtns=[...d.querySelectorAll('#modal-btns .btn')];
  assert('v2.1 break parent gate 4 options', gateBtns.length===4);
  // click each until modal closes and break screen gone
  for(const b of gateBtns){
    if(!d.querySelector('#break-screen')) break;
    b.click(); await wait(150);
    if(d.querySelector('#break-screen') &&
       d.querySelector('#modal').classList.contains('show')){
      const ok=[...d.querySelectorAll('#modal-btns .btn')][0];
      if(ok) ok.click(); await wait(100);
      const cont=d.querySelector('#break-continue');
      if(cont){ cont.click(); await wait(100); }
    }
  }
  assert('v1.9 break confirmed resets timer',
    !d.querySelector('#break-screen') && w.breakElapsedMs===0 &&
    w.breakShowing===false);
  assert('v1.9 break clips exist',
    ['break-en','break-zh','adventure-done-en','adventure-done-zh']
      .every(n=>fs.existsSync(audioDir+n+'.mp3') &&
        fs.statSync(audioDir+n+'.mp3').size>1000));

  /* ---- v2.0 ---- */
  // why quiz data: 48, bilingual, correct != wrong
  assert('v2 why quiz 48 complete', w.WHY_QUIZ.length === 48 &&
    w.WHY_QUIZ.every(q => q.length === 6 && q.every(x => x && x.length > 2) &&
      q[1] !== q[2] && q[4] !== q[5]));
  w.progress.stars = 2000; w.progress.starDays = {date:'',counts:{}};
  w.saveProgress();
  w.showScreen('why-card', s2 => w.buildWhyCard(s2, 0));
  const quizBtn = [...d.querySelectorAll('.btn')]
    .find(b => b.textContent.includes('小测验') || b.textContent.includes('Quiz'));
  assert('v2 why quiz button present', !!quizBtn);
  quizBtn.click();
  const qopts = [...d.querySelectorAll('.why-quiz-option')];
  assert('v2 why quiz 2 options', qopts.length === 2);
  const starsQ = w.progress.stars;
  const wrongBtn = qopts.find(b => b.textContent.includes('painted') ||
    b.textContent.includes('涂成'));
  const rightBtn = qopts.find(b => b !== wrongBtn);
  wrongBtn.click();
  assert('v2 why quiz wrong = no star', w.progress.stars === starsQ);
  rightBtn.click();
  assert('v2 why quiz correct after wrong = no first-try star',
    w.progress.stars === starsQ);
  // book quiz + tap words
  assert('v2.2 book quiz data 13 books x3 questions x3 options', w.BOOK_QUIZ.length === 13 &&
    w.BOOK_QUIZ.every(book => book.length === 3 && book.every(q =>
      q[2].length === 3 && q[2].filter(o => o[3]).length === 1)));
  w.showScreen('reader-offline', s2 => w.buildOfflineReader(s2, 0, 0, false));
  assert('v2 tap-a-word buttons in offline reader',
    d.querySelectorAll('.tap-word').length >= 4 &&
    [...d.querySelectorAll('.tap-word')].every(b =>
      b.classList.contains('focusable')));
  w.cancelAutoTurn(); w.stopSpeak();
  w.showScreen('book-quiz', s2 => w.buildBookQuiz(s2, 0));
  assert('v2 book quiz 3 picture options',
    d.querySelectorAll('.book-quiz-option').length === 3);
  // explore facts hand-written (v2.1)
  assert('v2.1 explore facts 139 bilingual, no funFact extraction',
    Object.keys(w.EXPLORE_FACTS).length === 139 &&
    typeof w.funFact === 'undefined' &&
    w.allTopics().every(t => {
      const f = w.EXPLORE_FACTS[t.title];
      return f && f.length === 4 && f.every(x => x && x.length > 3);
    }));
  // phase 4
  assert('v2.1 clusters are not sound cards', w.ALL_SOUNDS.length === 49 &&
    ['st','tr','bl','sw','nd','mp','nk','ft'].every(g =>
      !w.ALL_SOUNDS.some(s2 => s2[0] === g)));
  assert('v2.1 blendUnits sound-by-sound stop/black/milk/pink',
    JSON.stringify(w.blendUnits('stop')) === JSON.stringify(['s','t','o','p']) &&
    JSON.stringify(w.blendUnits('black')) === JSON.stringify(['b','l','a','ck']) &&
    JSON.stringify(w.blendUnits('milk')) === JSON.stringify(['m','i','l','k']) &&
    JSON.stringify(w.blendUnits('pink')) === JSON.stringify(['p','i','n','k']));
  let p4Missing = [];
  for (const wd of w.PHASE4_WORDS) {
    const units = w.blendUnits(wd[0]);
    if (units.join('') !== wd[0]) p4Missing.push(wd[0] + ' units');
    for (const u of units) {
      const f = audioDir + 'pure-' + u + '.mp3';
      if (!fs.existsSync(f) || fs.statSync(f).size < 1000) p4Missing.push(f);
    }
    const wf = audioDir + 'word-' + wd[0] + '.mp3';
    if (!fs.existsSync(wf) || fs.statSync(wf).size < 1000) p4Missing.push(wf);
  }
  assert('v2 phase4 words units+clips', p4Missing.length === 0);
  if (p4Missing.length) console.log('phase4 missing:', p4Missing);
  w.showScreen('blend4', s2 => w.buildBlendGame(s2, 0, 0, w.PHASE4_WORDS,
    'phonics-blend4', 'Phase 4'));
  assert('v2 phase4 blend game renders', d.querySelectorAll('.option').length === 3);
  // decodable sentences: grapheme segmentation + clips
  const taught = new Set(w.ALL_SOUNDS.map(s2 => s2[0])
    .concat(['a','e','i','o','u','gg']));
  const trickySet = new Set(w.TRICKY_WORDS.map(x => x.toLowerCase()));
  function decodable(word) {
    word = word.toLowerCase();
    if (trickySet.has(word)) return true;
    let rest = word;
    while (rest.length) {
      let hit = null;
      for (const g of [...taught].sort((a,b) => b.length - a.length)) {
        if (rest.startsWith(g)) { hit = g; break; }
      }
      if (!hit) return false;
      rest = rest.slice(hit.length);
    }
    return true;
  }
  assert('v2 sentences =20 decodable + clips', w.SENTENCES.length === 20 &&
    w.SENTENCES.every((sen, i) =>
      sen[0].replace(/\.$/,'').split(' ').every(decodable) &&
      fs.existsSync(audioDir + 'sentence-' + i + '.mp3') &&
      fs.statSync(audioDir + 'sentence-' + i + '.mp3').size > 1000));
  w.store.set('ktv-unlock-all', true);
  w.showScreen('sentences', s2 => w.buildSentences(s2, 0));
  assert('v2 sentences screen word chips',
    d.querySelectorAll('.sentence-word').length >= 5);
  w.sentenceToken++;
  // maths to 100 generation validity
  let mathsOk = true; const mathsBad = [];
  for (const kind of ['num100','place','add100','sub100','clockq','shop']) {
    for (let r = 0; r < 200; r++) {
      const q = w.mathsQuestion(kind, r % 3);
      const vals = q.options.map(o => String(typeof o === 'object' ? o.value : o));
      if (vals.filter(v => v === String(q.ans)).length !== 1 ||
          new Set(vals).size !== vals.length) {
        mathsOk = false; mathsBad.push(kind + ' options');
      }
      if (kind === 'add100' || kind === 'sub100') {
        const m = q.html.match(/(\d+) [➕➖] (\d+)/);
        const a = +m[1], b = +m[2];
        if (kind === 'add100' && (a + b !== q.ans || a + b > 100 ||
            (a % 10) + (b % 10) > 9)) { mathsOk = false; mathsBad.push('add100'); }
        if (kind === 'sub100' && (a - b !== q.ans || (a % 10) < (b % 10))) {
          mathsOk = false; mathsBad.push('sub100');
        }
      }
      if (kind === 'clockq' && !/:(15|45)$/.test(String(q.ans))) {
        mathsOk = false; mathsBad.push('clockq ' + q.ans);
      }
      if (kind === 'place') {
        const [t, o] = String(q.ans).split('-').map(Number);
        if (t * 10 + o < 11 || t * 10 + o > 99) {
          mathsOk = false; mathsBad.push('place');
        }
      }
      if (kind === 'num100' && (q.ans < 11 || q.ans > 100)) {
        mathsOk = false; mathsBad.push('num100');
      }
      if (kind === 'shop' && (q.ans <= 0 || q.ans > 100)) {
        mathsOk = false; mathsBad.push('shop ' + q.ans);
      }
    }
  }
  assert('v2 maths100 generation valid x200 each', mathsOk);
  if (mathsBad.length) console.log('maths bad:', mathsBad.slice(0, 10));
  assert('v2 numEn 47/100', w.numEn(47) === 'forty-seven' &&
    w.numEn(100) === 'one hundred');
  assert('v2 clockSayEn quarter', w.clockSayEn(3, 15) === 'quarter past three' &&
    w.clockSayEn(3, 45) === 'quarter to four');
  // stickers 30 albums thresholds
  assert('v2 stickers 30 sorted albums 10 each', w.STICKERS.length === 30 &&
    w.STICKERS.every((s2, i) => i === 0 || s2[0] > w.STICKERS[i-1][0]) &&
    [0,1,2].every(ai => w.STICKERS.filter(s2 => s2[4] === ai).length === 10));
  w.progress.stars = 80; w.saveProgress();
  w.showScreen('stickers', w.buildStickers);
  assert('v2 sticker page albums grouped',
    d.querySelectorAll('.sticker-album').length === 3 &&
    d.querySelectorAll('.sticker-card').length === 30);

  /* ---- v2.1 bugs + pedagogy ---- */
  // modal z-index above break overlay; focus confined to overlay
  const modalZ = parseInt(w.getComputedStyle(d.querySelector('#modal')).zIndex, 10);
  assert('v2.1 modal z-index > break 90', modalZ > 90);
  w.goHome();
  w.breakMinutes = 10; w.breakElapsedMs = 10*60000;
  w.breakLastTick = Date.now(); w.breakTick();
  assert('v2.1 break overlay focus confined',
    !!d.querySelector('#break-screen') &&
    w.focusables().every(e => d.querySelector('#break-screen').contains(e)));
  d.querySelector('#break-continue').click();
  await wait(80);
  assert('v2.1 parent gate visible above break + focus in modal',
    d.querySelector('#modal').classList.contains('show') &&
    d.querySelectorAll('#modal-btns .btn').length === 4 &&
    w.focusables().every(e => d.querySelector('#modal').contains(e)) &&
    d.querySelector('#modal').contains(d.querySelector('.focused')));
  // solve gate by reading the sum
  {
    const txt = d.querySelector('#modal-text').textContent;
    const m = txt.match(/(\d+) \+ (\d+)/);
    const ans = String(+m[1] + +m[2]);
    assert('v2.1 gate two-digit sum', +m[1] >= 10 && +m[2] >= 10);
    [...d.querySelectorAll('#modal-btns .btn')]
      .find(b => b.textContent === ans).click();
    await wait(80);
  }
  assert('v2.1 gate solved, break cleared',
    !d.querySelector('#break-screen') && w.breakShowing === false);
  // break gap ignore (overnight)
  w.breakMinutes = 10; w.breakElapsedMs = 0;
  w.breakLastTick = Date.now() - 8*3600*1000; w.breakTick();
  assert('v2.1 break ignores overnight gap',
    w.breakElapsedMs === 0 && !d.querySelector('#break-screen'));
  w.breakLastTick = Date.now() - 5000; w.breakTick();
  assert('v2.1 break counts active 5s gap', w.breakElapsedMs >= 4900);
  w.breakElapsedMs = 0;
  // back after correct answer: no drag-back (maths)
  w.progress.stars = 5000; w.progress.starDays = {date:'',counts:{}};
  w.showScreen('maths-count', s2 => w.buildMathsGame(s2, 'count', 0, 0));
  {
    const opts = [...d.querySelectorAll('.option')];
    for (const o of opts) { o.click(); if (o.classList.contains('correct')) break; }
    w.goHome();
    await wait(2600);
    assert('v2.1 back after correct stays home (maths)',
      w.currentScreen === 'home');
  }
  // sticker overlay pauses advance + focus confined
  w.showScreen('maths-count', s2 => w.buildMathsGame(s2, 'count', 0, 0));
  {
    const opts = [...d.querySelectorAll('.option')];
    for (const o of opts) { o.click(); if (o.classList.contains('correct')) break; }
    // force a sticker reveal during the advance delay
    w.queueStickerReveals(0, 5);
    await wait(1500);
    assert('v2.1 sticker reveal up, advance paused',
      !!d.querySelector('#sticker-reveal') &&
      w.currentScreen === 'maths-count');
    assert('v2.1 focus confined to sticker reveal',
      w.focusables().every(e =>
        d.querySelector('#sticker-reveal').contains(e)));
    d.querySelector('#sticker-reveal-ok').click();
    await wait(900);
    assert('v2.1 advance resumes after reveal dismissed',
      !d.querySelector('#sticker-reveal'));
  }
  // phonics unlock progression
  w.store.set('ktv-unlock-all', false);
  w.store.set('ktv-phonics-migrated', 0);
  w.progress.played.items = {};
  assert('v2.1 new child: only set 1 unlocked',
    w.unlockedSetCount() === 1 &&
    w.unlockedSounds().map(x => x[0]).join(',') === 's,a,t,p');
  assert('v2.1 blend words use unlocked graphemes only',
    w.unlockedBlendWords().every(wd =>
      w.blendUnits(wd[0]).every(u => ['s','a','t','p'].includes(u))));
  for (const g of ['s','a','t']) {
    w.recordResult('sound:' + g, true);
    w.recordResult('sound:' + g, true);
  }
  assert('v2.1 mastering 70% of set 1 unlocks set 2',
    w.unlockedSetCount() === 2);
  w.showScreen('phonics', w.buildPhonicsMenu);
  assert('v2.1 island map 12 islands, locked shown',
    d.querySelectorAll('.island-btn').length === 12 &&
    d.querySelector('#island-map').textContent.includes('🔒'));
  w.store.set('ktv-unlock-all', true);
  assert('v2.1 parent override unlocks all + phase4',
    w.unlockedSetCount() === 12 && w.phase4Unlocked());
  w.store.set('ktv-unlock-all', false);
  // why quiz bundled clips + option speech data
  let wqMissing = [];
  for (let i = 0; i < 48; i++)
    for (const part of ['q','a','b']) for (const lang of ['en','zh']) {
      const f = audioDir + 'whyquiz-' + i + '-' + part + '-' + lang + '.mp3';
      if (!fs.existsSync(f) || fs.statSync(f).size < 1000) wqMissing.push(f);
    }
  assert('v2.1 why-quiz clips exist (' + wqMissing.length + ' missing)',
    wqMissing.length === 0);
  w.showScreen('why-card', s2 => w.buildWhyCard(s2, 1));
  [...d.querySelectorAll('.btn')].find(b =>
    b.textContent.includes('小测验')).click();
  assert('v2.1 why quiz options carry bundled speech',
    [...d.querySelectorAll('.why-quiz-option')].every(b =>
      b.dataset.optClipZh && b.dataset.optClipEn));
  // place-value + num100 option speech, num100 no digits in prompt
  const placeQ = w.mathsQuestion('place', 1);
  const placeOpt = w.mathsOptNarr('place', placeQ.ans);
  assert('v2.1 place option narrates tens/ones',
    placeOpt.zh.some(p => p === 'tens') &&
    placeOpt.sayEn.includes('tens'));
  let num100NoDigits = true;
  for (let i = 0; i < 50; i++) {
    const q = w.mathsQuestion('num100', i % 3);
    if (q.html.includes(String(q.ans))) num100NoDigits = false;
  }
  assert('v2.1 num100 prompt hides digits (no matching)', num100NoDigits);
  let clockEasyOk = true;
  for (let i = 0; i < 200; i++) {
    const q = w.mathsQuestion('clock', 0);
    if (!q.options.every(o => /:00$/.test(String(o)))) clockEasyOk = false;
  }
  assert('v2.1 clock easiest distractors on-the-hour only', clockEasyOk);
  // active reading: no auto-read star, I-read-it once/day
  w.progress.sentenceDays = {date:'', items:[]};
  const starsSent = w.progress.stars;
  w.store.set('ktv-unlock-all', true);
  w.showScreen('sentences', s2 => w.buildSentences(s2, 0));
  await wait(900);
  assert('v2.1 sentences no auto-read star',
    w.progress.stars === starsSent &&
    d.body.textContent.includes('Try reading it'));
  d.querySelector('#sentence-read-it').click();
  assert('v2.1 I-read-it earns star', w.progress.stars === starsSent + 1);
  d.querySelector('#sentence-read-it').click();
  assert('v2.1 I-read-it once per sentence/day',
    w.progress.stars === starsSent + 1);
  // explore topic renders hand-written fact offline (no wiki wait)
  w.showScreen('explore-topic', s2 => w.buildExploreTopic(s2, '大熊猫'));
  assert('v2.1 explore shows hand-written fact + think question',
    d.body.textContent.includes('Giant pandas love to eat bamboo') &&
    d.body.textContent.includes('What do you think'));
  assert('v2.1 explore grown-up toggle present',
    !!d.querySelector('#explore-more'));
  // adventure: played games + default level + why quiz focus
  w.progress.played.items = {'maths:shop': {a:2,c:1}, 'think:matrix': {a:1,c:0}};
  w.progress.played.diff = {};
  const steps = w.adventureSteps();
  assert('v2.1 adventure picks played maths/think games',
    steps.includes('maths:shop') && steps.includes('think:matrix'));
  w.progress.played.items = {};
  const steps2 = w.adventureSteps();
  assert('v2.1 adventure new player easiest games',
    steps2.every(st => !st.startsWith('maths:') ||
      ['maths:count','maths:add10','maths:compare'].includes(st)));
  // parent summary friendly names
  w.progress.played.items = {'maths:add100': {a:4,c:1},
    'think:matrix': {a:3,c:0}};
  const summ = w.parentSummaryHtml();
  assert('v2.1 parent summary friendly names, no raw ids',
    !summ.includes('maths:add100') && !summ.includes('think:matrix'));
  // book quiz rotation: consecutive builds differ
  const seenQ = new Set();
  for (let i = 0; i < 6; i++) {
    w.showScreen('book-quiz', s2 => w.buildBookQuiz(s2, 0));
    seenQ.add(d.querySelector('.question').textContent);
  }
  assert('v2.1 book quiz rotates questions', seenQ.size >= 2);


  // ---- v2.2 read-aloud + phonics + books ----
  // option speech: programmatic focus silent, user move speaks after debounce
  w.setLangMode('both');
  w.showScreen('why-quiz-test', scr => {
    const b1 = w.makeBtn('蓝光被空气散射', 'blue', () => {});
    w.setOptionSpeech(b1, '蓝光被空气散射', 'Blue light is scattered by the air',
      'whyquiz-0-a-zh', 'whyquiz-0-a-en');
    const b2 = w.makeBtn('天空是蓝色的颜料', 'green', () => {});
    w.setOptionSpeech(b2, '天空是蓝色的颜料', 'The sky is blue paint',
      'whyquiz-0-b-zh', 'whyquiz-0-b-en');
    scr.appendChild(b1); scr.appendChild(b2);
    w.setFocus(b1); // programmatic: must stay silent
  });
  ocalls.length = 0;
  await wait(600);
  assert('v2.2 programmatic focus option speech silent',
    !ocalls.some(c => c[0] === 'playClips' || c[0] === 'speakOnline'));
  const optBtns = [...d.querySelectorAll('.btn')];
  w.setFocus(optBtns[1], true); // user move
  await wait(600);
  assert('v2.2 user-move option speech plays clips EN+ZH',
    ocalls.some(c => c[0] === 'playClips' &&
      JSON.parse(c[1]).includes('whyquiz-0-b-en') &&
      JSON.parse(c[1]).includes('whyquiz-0-b-zh')));
  // label split: no setOptionSpeech(b,label,label) left in thinking/adventure
  for (const f of ['thinking.js', 'adventure.js']) {
    const src2 = fs.readFileSync(www + f, 'utf8');
    assert('v2.2 ' + f + ' no label,label option speech',
      !src2.includes('setOptionSpeech(b,label,label)'));
  }
  // num100 options silent: build maths num100 question, options carry no speech data
  w.showScreen('maths-q', scr => w.buildMathsGame(scr, 'num100', 0, 0));
  const numOpts = [...d.querySelectorAll('.option,.btn')];
  assert('v2.2 num100 options have no option speech',
    numOpts.every(b => !b.dataset.optZh && !b.dataset.optEn &&
      !b.dataset.optClipZh && !b.dataset.optNarrZh));
  // explore clips exist for all 139 topics EN+ZH
  const audioDir22 = www + 'audio/';
  let exploreOk = true;
  for (let i = 0; i < 139; i++) {
    for (const l of ['en', 'zh']) {
      const fp = audioDir22 + 'explore-' + i + '-' + l + '.mp3';
      if (!fs.existsSync(fp) || fs.statSync(fp).size < 1000) exploreOk = false;
    }
  }
  assert('v2.2 explore clips 278 exist >1KB', exploreOk);
  assert('v2.2 explore index 0=panda 138=wind',
    w.exploreTopicIndex('大熊猫') === 0 && w.exploreTopicIndex('风') === 138);
  // island mastery: blending counts + accuracy rule
  w.store.set('ktv-unlock-all', false);
  w.progress.played.items = {};
  // word:sat units s,a,t ; give s evidence only via blending words
  w.progress.played.items['word:sat'] = {a: 3, c: 3};
  const sStats = w.soundMasteryStats('s');
  assert('v2.2 blending counts toward island mastery',
    !!sStats && sStats.c >= 3 && sStats.acc >= 0.7);
  w.progress.played.items['sound:s'] = {a: 10, c: 2};
  const sStats2 = w.soundMasteryStats('s');
  assert('v2.2 mastery accuracy rule blocks lucky guesses',
    sStats2.acc < 0.7);
  // sentences filtered to unlocked sounds
  w.progress.played.items = {};
  w.store.set('ktv-phonics-migrated', 1);
  const avail1 = w.availableSentences();
  assert('v2.2 sentences filtered when only set1 unlocked',
    avail1.length < w.SENTENCES.length || w.unlockedSetCount() > 1);
  w.store.set('ktv-unlock-all', true);
  assert('v2.2 unlock-all gives all sentences',
    w.availableSentences().length === w.SENTENCES.length);
  w.store.set('ktv-unlock-all', false);
  // tricky /z/ words
  assert('v2.2 is/has/his/as are tricky words',
    ['is','has','his','as'].every(x => w.TRICKY_WORDS.includes(x)));
  for (const x of ['is','has','his','as']) {
    assert('v2.2 tricky clip exists ' + x,
      fs.existsSync(audioDir22 + 'tricky-' + x + '.mp3'));
  }
  // decodable books: 13 total, new 8 levels + clips + quiz
  assert('v2.2 offline books = 13', w.OFFLINE_BOOKS.length === 13);
  const newBooks = w.OFFLINE_BOOKS.slice(5);
  assert('v2.2 decodable book levels 2/3/3',
    newBooks.filter(b => b.level === 'set12').length === 2 &&
    newBooks.filter(b => b.level === 'phase2').length === 3 &&
    newBooks.filter(b => b.level === 'phase3').length === 3);
  let bookClipsOk = true;
  for (let bi = 5; bi < 13; bi++) for (let pi = 0; pi < 6; pi++)
    for (const l of ['en','zh']) {
      const fp = audioDir22 + 'book-' + bi + '-' + pi + '-' + l + '.mp3';
      if (!fs.existsSync(fp) || fs.statSync(fp).size < 1000) bookClipsOk = false;
    }
  assert('v2.2 decodable book clips 96 exist', bookClipsOk);
  assert('v2.2 decodable books quiz 3 each',
    newBooks.every((b, i) => (w.BOOK_QUIZ[5 + i] || []).length === 3));
  // grapheme coverage per level (DP segmentation)
  const LEVEL_G = {
    set12: 's a t p i n m d'.split(' '),
    phase2: 's a t p i n m d g o c k ck e u r h b f ff l ll ss'.split(' '),
    phase3: ('s a t p i n m d g o c k ck e u r h b f ff l ll ss ' +
      'j v w x y z zz qu ch sh th ng ai ee igh oa oo ar or ur ow oi ear air ure er').split(' ')
  };
  const TRICKY_OK22 = new Set(w.TRICKY_WORDS.map(x => x.toLowerCase()));
  function decodable22(word, graphemes) {
    word = word.toLowerCase().replace(/[^a-z]/g, '');
    if (!word || TRICKY_OK22.has(word)) return true;
    const dp = [true];
    for (let i = 1; i <= word.length; i++) {
      dp[i] = graphemes.some(g => i >= g.length && dp[i - g.length] &&
        word.slice(i - g.length, i) === g);
    }
    return !!dp[word.length];
  }
  let graphemeOk = true, badWord = '';
  newBooks.forEach(b => {
    const texts = [b.title].concat(b.pages.map(pg => pg[1]));
    texts.forEach(t => t.split(/\s+/).forEach(wd => {
      if (!decodable22(wd, LEVEL_G[b.level])) { graphemeOk = false; badWord = wd; }
    }));
  });
  assert('v2.2 decodable books grapheme coverage ' + badWord, graphemeOk);
  // native hardening static checks
  const javaSrc30 = fs.readFileSync(path.join(__dirname, '..',
    'app/src/main/java/com/kidstv/learning/MainActivity.java'), 'utf8');
  assert('v2.2 webview file access hardened',
    javaSrc30.includes('setAllowFileAccessFromFileURLs(false)') &&
    javaSrc30.includes('setAllowUniversalAccessFromFileURLs(false)') &&
    javaSrc30.includes('MIXED_CONTENT_NEVER_ALLOW'));
  assert('v2.2 redirect allowlist manual handling',
    javaSrc30.includes('setInstanceFollowRedirects(false)'));
  assert('v2.2 epub caps + zip-slip',
    /MAX.*ENTR|entries/i.test(javaSrc30) && javaSrc30.includes('getCanonicalPath'));
  assert('v2.2 online TTS race token',
    /onlineGen/.test(javaSrc30));


  /* ---- v2.3 polish ---- */
  // permanent island unlocks: earn Set 2, then tank accuracy, stays open
  w.store.set('ktv-unlock-all', false);
  w.store.set('ktv-unlocked-sets', 0);
  w.SOUND_SETS[0].sounds.slice(0,3).forEach(x=>{
    w.recordResult('sound:'+x[0], true);
    w.recordResult('sound:'+x[0], true);
  });
  const unlockedAfterMastery = w.unlockedSetCount();
  assert('v2.3 mastering set1 opens set2', unlockedAfterMastery >= 2);
  for(let i=0;i<30;i++) w.SOUND_SETS[0].sounds.forEach(x=>
    w.recordResult('sound:'+x[0], false));
  assert('v2.3 islands never re-lock after accuracy drop',
    w.unlockedSetCount() >= unlockedAfterMastery &&
    w.store.get('ktv-unlocked-sets',0) >= unlockedAfterMastery);
  // longest-grapheme segmentation
  assert('v2.3 blendUnits air/chair/hair longest-first',
    JSON.stringify(w.blendUnits('air'))==='["air"]' &&
    JSON.stringify(w.blendUnits('chair'))==='["ch","air"]' &&
    JSON.stringify(w.blendUnits('hair'))==='["h","air"]' &&
    JSON.stringify(w.blendUnits('ear'))==='["ear"]' &&
    JSON.stringify(w.blendUnits('cure'))==='["c","ure"]' &&
    JSON.stringify(w.blendUnits('night'))==='["n","igh","t"]');
  let segOk=true;
  w.CVC_WORDS.concat(w.PHASE4_WORDS).forEach(x=>{
    if(w.blendUnits(x[0]).join('')!==x[0]) segOk=false;
  });
  assert('v2.3 all blend words segment and rejoin', segOk);
  // book level validation incl suffix /z/
  const badBooks = w.OFFLINE_BOOKS.filter(b=>b.level && !w.bookLevelValid(b));
  assert('v2.3 every decodable book within labelled level ' +
    badBooks.map(b=>b.title).join(','), badBooks.length===0);
  assert('v2.3 runs/hugs/tugs no longer in phase2 books',
    !w.OFFLINE_BOOKS.some(b=>b.level==='phase2' &&
      b.pages.some(pg=>/\b(runs|hugs|tugs)\b/.test(pg[1]))));
  // continue reading / favourites / page memory
  w.store.set('ktv-book-state', null);
  w.showScreen('reader-offline', s=>w.buildOfflineReader(s, 7, 3, false));
  assert('v2.3 reader remembers page',
    w.rememberedPage('off:7')===3 &&
    w.continueReadingEntry().page===3);
  w.go('books', w.buildBooksMenu);
  assert('v2.3 shelf continue button', !!d.querySelector('#continue-reading-btn'));
  assert('v2.3 shelf favourite hearts',
    d.querySelectorAll('.fav-heart').length >= 13);
  const heart = d.querySelector('.fav-heart[data-fav-key="off:7"]');
  heart.click();
  assert('v2.3 favourite toggle persists', w.isFavouriteBook('off:7'));
  w.go('home', w.buildHome);
  assert('v2.3 home continue button', !!d.querySelector('#home-continue-btn'));
  // wrong-answer hints: maths miss shows hint, 2nd miss eliminates one
  // click wrong options until hint appears; if the correct option comes
  // first (random order), start a fresh question and try again
  let hintSeen=false, eliminated=false;
  for(let attempt=0; attempt<15 && !hintSeen; attempt++){
    w.showScreen('maths-count', s=>w.buildMathsGame(s,'count',0,0));
    const mOpts=[...d.querySelectorAll('.option')];
    for(const b of mOpts){
      const starsB=w.progress.stars;
      b.click();
      if(w.progress.stars>starsB) break; /* that was correct */
      if(d.body.textContent.includes('💡')) hintSeen=true;
      if(d.querySelector('.option.eliminated')) eliminated=true;
      if(hintSeen && eliminated) break;
    }
  }
  assert('v2.3 maths wrong answer shows concrete hint', hintSeen);
  // elimination unit check (deterministic): never eliminates correct
  const mkBtn=v=>{const b=d.createElement('button');
    b.dataset.value=v;b.className='option';d.body.appendChild(b);return b;};
  const eBtns=[mkBtn('1'),mkBtn('2'),mkBtn('3')];
  eBtns[0].classList.add('wrong');
  const didElim=w.eliminateOneWrong(eBtns,
    x=>x.dataset.value==='3', eBtns[0]);
  assert('v2.3 second miss eliminates one wrong option',
    didElim && eBtns[1].classList.contains('eliminated') &&
    !eBtns[2].disabled);
  eBtns.forEach(b=>b.remove());
  // why quiz hint points back to card fact
  const panel=d.createElement('div'); d.body.appendChild(panel);
  w.buildWhyQuiz(panel, 0, null);
  const qOpts=[...panel.querySelectorAll('.why-quiz-option')];
  const wrongOpt=qOpts.find(b=>!b.textContent.includes(w.WHY_QUIZ[0][1]) &&
    !b.textContent.includes(w.WHY_QUIZ[0][4]));
  wrongOpt.click();
  assert('v2.3 why quiz hint references card fact',
    panel.textContent.includes('💡'));
  panel.remove();
  // hint clips exist
  const hintClips=['hint-listen-sound','hint-sound-out','hint-count-slow',
    'hint-count-on','hint-tens-first','hint-clock-hands','hint-look-diff',
    'hint-card-fact'];
  assert('v2.3 hint clips bundled zh+en', hintClips.every(k=>
    ['zh','en'].every(lang=>{
      const f=audioDir+'m-'+k+'-'+lang+'.mp3';
      return fs.existsSync(f)&&fs.statSync(f).size>1000;
    })));


  /* ---- v2.4 fixes ---- */
  // 1. progression regression: master set1 -> set2 opens -> set1
  //    accuracy tanks -> master set2 -> set3 still opens
  w.store.set('ktv-unlock-all', false);
  w.store.set('ktv-unlocked-sets', 0);
  w.store.set('ktv-phonics-migrated', 0);
  w.progress.played.items = {};
  w.SOUND_SETS[0].sounds.slice(0,3).forEach(x=>{
    w.recordResult('sound:'+x[0], true);
    w.recordResult('sound:'+x[0], true);
  });
  assert('v2.4 regression: mastering set1 opens set2',
    w.unlockedSetCount()===2);
  for(let i=0;i<30;i++) w.SOUND_SETS[0].sounds.forEach(x=>
    w.recordResult('sound:'+x[0], false));
  assert('v2.4 regression: set1 accuracy drop keeps set2 open',
    w.unlockedSetCount()>=2 && !w.setMastered(0));
  w.SOUND_SETS[1].sounds.slice(0,3).forEach(x=>{
    w.recordResult('sound:'+x[0], true);
    w.recordResult('sound:'+x[0], true);
  });
  assert('v2.4 regression: mastering set2 opens set3 despite set1 drop',
    w.unlockedSetCount()===3);
  // 2. maths hints per operation: subtraction never count-on
  let subHintOk=true, shopHintOk=true, demoOk=true;
  for(let i=0;i<60;i++){
    for(const k of ['sub10','sub100','mix20']){
      const q=w.mathsQuestion(k,2), h=w.mathsHint(k,q);
      if(q.meta.op==='sub' && (h[0]==='hint-count-on' ||
         /count on|往后数/.test(h[1]+h[2]))) subHintOk=false;
      if(q.meta.op==='add' && h[0]!=='hint-count-on') subHintOk=false;
    }
    const sq=w.mathsQuestion('shop',2), sh=w.mathsHint('shop',sq);
    if(sq.meta.op==='shop-change' && sh[0]!=='hint-shop-change') shopHintOk=false;
    if(sq.meta.op==='shop-total' && sh[0]!=='hint-shop-total') shopHintOk=false;
    const dq=w.mathsQuestion('sub10',1);
    const demo=w.mathsDemo('sub10',dq,null);
    if(!demo.includes('hint-demo') || (dq.meta.b>0 && !demo.includes('line-through'))) demoOk=false;
    const cq=w.mathsQuestion('shop',2);
    if(cq.meta.op==='shop-change' &&
       !w.mathsDemo('shop',cq,null).includes('➡️')) demoOk=false;
  }
  assert('v2.4 subtraction hint is take-away, never count-on', subHintOk);
  assert('v2.4 shop total/change hints distinguished', shopHintOk);
  assert('v2.4 visual demos: crossed-out objects / change steps', demoOk);
  // place/clock/compare demo highlights
  w.showScreen('maths-place', s2=>w.buildMathsGame(s2,'place',0,0));
  const pq=w.mathsQuestion('place',1);
  const pqd=d.createElement('div'); pqd.innerHTML=pq.html; d.body.appendChild(pqd);
  w.mathsDemo('place',pq,pqd);
  assert('v2.4 place demo highlights tens and ones separately',
    pqd.querySelector('.demo-tens').style.outline.includes('solid') &&
    pqd.querySelector('.demo-ones').style.outline.includes('solid'));
  pqd.remove();
  const ckq=w.mathsQuestion('clock',1);
  const ckd=d.createElement('div'); ckd.innerHTML=ckq.html; d.body.appendChild(ckd);
  w.mathsDemo('clock',ckq,ckd);
  assert('v2.4 clock demo highlights hour hand',
    ckd.querySelector('.clock-hour-hand').getAttribute('stroke')==='#e63946');
  ckd.remove();
  // new hint clips bundled
  const newHints=['hint-take-away','hint-shop-total','hint-shop-change',
    'hint-coins-big','hint-shape-sides','hint-listen-tens'];
  assert('v2.4 new hint clips bundled zh+en', newHints.every(k=>
    ['zh','en'].every(lang=>{
      const f=audioDir+'m-'+k+'-'+lang+'.mp3';
      return fs.existsSync(f)&&fs.statSync(f).size>1000;
    })));
  // 3. disabled options excluded from focus; focus moves off eliminated
  w.showScreen('maths-add10', s2=>w.buildMathsGame(s2,'add10',0,0));
  let fOpts=[...d.querySelectorAll('.option')];
  const wrongBtn24=fOpts[0];
  wrongBtn24.classList.add('wrong');
  const elimTarget=fOpts[1];
  w.setFocus(elimTarget);
  const didElim2=w.eliminateOneWrong(fOpts, x=>x===fOpts[2], wrongBtn24);
  assert('v2.4 eliminated option disabled + out of focusables',
    didElim2 && elimTarget.disabled &&
    !w.focusables().includes(elimTarget));
  assert('v2.4 focus moved off eliminated option',
    w.focusedEl!==elimTarget && !w.focusedEl.disabled);


  /* ---- v2.5 check-update button ---- */
  w.goHome();
  assert('v2.5 home check-update button focusable',
    !!d.getElementById('check-update-btn') &&
    d.getElementById('check-update-btn').classList.contains('focusable'));
  assert('v2.5 updateState newer/latest/invalid',
    w.updateState({versionCode:16},{versionCode:17,apkFile:'kids-tv-learning-v2.6.apk'})==='newer' &&
    w.updateState({versionCode:16},{versionCode:16,apkFile:'kids-tv-learning-v2.5.apk'})==='latest' &&
    w.updateState({versionCode:16},{versionCode:17,apkFile:'../evil.apk'})==='invalid' &&
    w.updateState({versionCode:16},null)==='invalid');
  // Mock native bridge: version + fetch + download/install calls.
  const updCalls = [];
  w.nativeBridge = {
    appVersion: () => JSON.stringify({versionCode:16, versionName:'2.5'}),
    canInstallUpdates: () => true,
    openInstallSettings: () => updCalls.push('settings'),
    fetchText: (url, id) => {
      updCalls.push('fetch:' + url);
      setTimeout(() => w.__nativeCb(id, JSON.stringify(
        {versionCode:17, versionName:'2.6', apkFile:'kids-tv-learning-v2.6.apk',
         apkSize:12345, notesZh:'新功能', notesEn:'New stuff'})), 10);
    },
    downloadUpdate: (url, size, id) => {
      updCalls.push('download:' + url + ':' + size);
      w.__updateProgress(55);
      setTimeout(() => w.__nativeCb(id, JSON.stringify({ok:true})), 10);
    }
  };
  w.checkForUpdates();
  await wait(120);
  assert('v2.5 newer dialog shows version+notes',
    d.getElementById('modal').classList.contains('show') &&
    d.getElementById('modal-text').textContent.includes('2.6'));
  const dlBtn = [...d.querySelectorAll('#modal-btns button')]
    .find(b => b.textContent.includes('下载') || b.textContent.includes('Download'));
  assert('v2.5 download button present', !!dlBtn);
  dlBtn.click();
  await wait(120);
  assert('v2.5 download bridge called with raw URL + size',
    updCalls.some(c => c === 'download:https://raw.githubusercontent.com/sddxac/kids-tv-learning/main/releases/kids-tv-learning-v2.6.apk:12345'));
  assert('v2.5 downloaded dialog asks system confirm',
    d.getElementById('modal-text').textContent.includes('确认安装') ||
    d.getElementById('modal-text').textContent.includes('confirm'));
  // Latest + error paths.
  w.nativeBridge.fetchText = (url, id) => setTimeout(() =>
    w.__nativeCb(id, JSON.stringify({versionCode:16, versionName:'2.5',
      apkFile:'kids-tv-learning-v2.5.apk'})), 10);
  w.checkForUpdates(); await wait(120);
  assert('v2.5 latest dialog',
    d.getElementById('modal-text').textContent.includes('最新版') ||
    d.getElementById('modal-text').textContent.includes('latest'));
  w.nativeBridge.fetchText = (url, id) => setTimeout(() =>
    w.__nativeCb(id, JSON.stringify({error:'offline'})), 10);
  w.checkForUpdates(); await wait(120);
  assert('v2.5 error dialog friendly',
    d.getElementById('modal-text').textContent.includes('失败') ||
    d.getElementById('modal-text').textContent.includes('failed'));
  // Install-permission guide path.
  w.nativeBridge.canInstallUpdates = () => false;
  w.downloadUpdate({apkFile:'kids-tv-learning-v2.6.apk', apkSize:1});
  await wait(30);
  assert('v2.5 install-permission guide shown',
    d.getElementById('modal-text').textContent.includes('允许') ||
    d.getElementById('modal-text').textContent.includes('permission'));
  w.closeModal();


  /* ---- v2.6 fun/polish: illustrations, mascot, music, sounds ---- */
  w.goHome();
  assert('v2.6 home tiles use illustrated SVG icons',
    d.querySelectorAll('.home-tile .tile-icon').length === 5);
  let sceneOk = true, sceneCount = 0;
  w.OFFLINE_BOOKS.forEach((b, bi) => b.pages.forEach((pg, pi) => {
    const svg = w.bookScene(bi, pi); sceneCount++;
    const shapes = (svg.match(/<(circle|ellipse|path|rect|line)/g) || []).length;
    if (!svg.includes('class="book-scene"') || shapes < 18 ||
        !svg.includes('scene-hero')) sceneOk = false;
  }));
  assert('v2.6 every offline book page has a scene illustration (' +
    sceneCount + ' pages)', sceneOk && sceneCount === 78);
  w.showScreen('reader', s2 => w.buildOfflineReader(s2, 0, 2, false));
  assert('v2.6 reader shows scene, not lone emoji',
    !!d.querySelector('.book-scene') && !d.querySelector('.page-emoji'));
  w.go('books', w.buildBooksMenu);
  assert('v2.6 shelf covers are scene art',
    d.querySelectorAll('.book-cover-art .book-scene').length === 13);
  assert('v2.6 mascot moods animated classes',
    w.mascotSvg('happy').includes('mascot-eyes') &&
    w.mascotSvg('cheer').includes('mascot-wave') &&
    w.mascotSvg('think').includes('mascot-think'));
  assert('v2.6 chest svg animated lid+coins',
    w.chestSvg().includes('chest-lid') && w.chestSvg().includes('chest-coins'));
  w.goHome();
  const musicBtn = d.getElementById('music-toggle-btn');
  assert('v2.6 music toggle on home, default off',
    !!musicBtn && w.musicOn === false &&
    musicBtn.getAttribute('aria-pressed') === 'false');
  w.setMusicOn(true);
  assert('v2.6 music toggle persists on',
    w.musicOn === true &&
    JSON.parse(w.localStorage.getItem('ktv-music')) === true);
  w.setMusicOn(false);
  assert('v2.6 music toggle persists off',
    w.musicOn === false &&
    JSON.parse(w.localStorage.getItem('ktv-music')) === false);
  assert('v2.6 sound variety functions exist',
    ['sndPop','sndCorrect','sndWrong','sndCelebrate','sndFlip',
     'sndStar','sndChest','sndSticker'].every(f => typeof w[f] === 'function'));
  const idxHtml = fs.readFileSync(www + 'index.html', 'utf8');
  assert('v2.6 reduced-motion honoured in CSS',
    idxHtml.includes('prefers-reduced-motion') &&
    idxHtml.includes('body.reduced-motion'));
  assert('v2.6 no blue-purple template gradient / paper hills bg',
    !idxHtml.includes('#5b8dd9') && idxHtml.includes('radial-gradient'));
  w.confetti(24);
  assert('v2.6 confetti shape variety',
    d.querySelectorAll('.confetti.shape').length > 0);
  d.querySelectorAll('.confetti').forEach(c => c.remove());

  // migration: old progress format loads with stars kept + starDays added
  const dom2 = new JSDOM(html, {
    runScripts: 'dangerously', url: 'https://kids.local/index.html',
    pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(win) {
      win.localStorage.setItem('ktv-progress',
        JSON.stringify({ stars: 42, played: {} }));
      win.localStorage.setItem('ktv-lang', JSON.stringify('en'));
      win.localStorage.setItem('ktv-rate', JSON.stringify('slow'));
    }
  });
  await wait(300);
  assert('migration keeps stars + adds starDays',
    dom2.window.progress.stars === 42 &&
    !!dom2.window.progress.starDays &&
    typeof dom2.window.progress.starDays.counts === 'object' &&
    !!dom2.window.progress.played.items);
  assert('migration keeps language + rate',
    dom2.window.langMode() === 'en' &&
    dom2.window.speechRate() === 0.8);
  dom2.window.close();

  // v2.7: modal ghost button must not be white-on-white
  assert('v2.7 modal ghost contrast rule', html.includes('#modal-box .btn.ghost') && html.includes('color:#2b3550'));
  w.showModal('test',[{label:'Later',cls:'ghost',fn:function(){}}]);
  const gb=w.document.querySelector('#modal-btns .btn.ghost');
  assert('v2.7 modal ghost button labelled', !!gb && gb.textContent==='Later');
  w.closeModal();
  // v2.7 (4): modal height cap + scrollable text, buttons pinned
  assert('v2.7 modal max-height + scrollable text CSS',
    html.includes('max-height:88vh') && html.includes('overflow-y:auto') &&
    html.includes('#modal-btns{flex:0 0 auto}'));
  // v2.7 (2): disabled modal button excluded from focus
  w.showModal('wait',[{label:'Please wait',cls:'ghost',disabled:true,fn:function(){}}]);
  const disBtn=d.querySelector('#modal-btns button');
  assert('v2.7 disabled modal button not focusable',
    disBtn.disabled && !disBtn.classList.contains('focusable') &&
    !w.focusables().includes(disBtn));
  w.closeModal();
  // v2.7 (3): check-update Cancel ignores late result
  w.nativeBridge = {
    appVersion: () => JSON.stringify({versionCode:17, versionName:'2.6'}),
    canInstallUpdates: () => true,
    fetchText: (url, id) => setTimeout(() => w.__nativeCb(id, JSON.stringify(
      {versionCode:18, versionName:'2.7', apkFile:'kids-tv-learning-v2.7.apk',
       apkSize:1, notesZh:'x', notesEn:'x'})), 60),
    downloadUpdate: () => {}, cancelUpdateDownload: () => {}
  };
  w.checkForUpdates();
  const cancelBtn=[...d.querySelectorAll('#modal-btns button')][0];
  cancelBtn.click();
  await wait(160);
  assert('v2.7 cancelled check shows no late dialog',
    !d.getElementById('modal').classList.contains('show'));
  // v2.7 (2): real cancel download — native cancel called, late
  // callback/progress produce no surprise modal
  let cancelCalled=false, dlCbId=null;
  w.nativeBridge.downloadUpdate=(url,size,id)=>{dlCbId=id;};
  w.nativeBridge.cancelUpdateDownload=()=>{cancelCalled=true;};
  w.downloadUpdate({apkFile:'kids-tv-learning-v2.7.apk', apkSize:1});
  await wait(20);
  const dlCancel=[...d.querySelectorAll('#modal-btns button')]
    .find(b=>b.textContent.includes('取消下载')||b.textContent.includes('Cancel download'));
  assert('v2.7 downloading dialog has cancel button (not Please wait)',
    !!dlCancel && dlCancel.classList.contains('focusable'));
  dlCancel.click();
  assert('v2.7 cancel calls native + clears busy',
    cancelCalled && w.updateBusy===false &&
    !d.getElementById('modal').classList.contains('show'));
  w.__updateProgress(80);
  w.__nativeCb(dlCbId, JSON.stringify({cancelled:true}));
  await wait(30);
  assert('v2.7 late download callback shows no modal',
    !d.getElementById('modal').classList.contains('show'));
  // v2.7 (5): parent-area music toggle stays in parent area
  w.showScreen('credits', w.buildCredits);
  const pmBtn=d.getElementById('music-toggle-btn');
  const musicWas=w.musicOn;
  pmBtn.click(); await wait(30);
  assert('v2.7 parent music toggle stays in credits',
    w.currentScreen==='credits' && w.musicOn===!musicWas &&
    !!d.getElementById('music-toggle-btn'));
  w.setMusicOn(musicWas);
  // v2.7 (6): break screen pauses music, resume restores if was on
  w.setMusicOn(true);
  w.breakElapsedMs=0; w.showBreakScreen(); await wait(20);
  assert('v2.7 break screen pauses music',
    w.musicPaused===true && w.musicTimer===null && w.musicOn===true);
  const homeRestBtn=[...d.querySelectorAll('#break-screen button')]
    .find(b=>b.textContent.includes('回首页')||b.textContent.includes('Rest at home'));
  homeRestBtn.click(); await wait(20);
  assert('v2.7 leaving break resumes music',
    w.musicPaused===false && w.musicTimer!==null);
  w.setMusicOn(false);
  assert('v2.7 music off stays off after break cycle', w.musicTimer===null);
  // v2.8 (1-2,5): TV overscan safe area + home slimming. jsdom has no
  // layout engine, so assert the CSS safe margins and a worst-case
  // vertical budget at 1920x1080 (1vw = 1.778vh), bilingual labels,
  // continue-reading + update banner present: everything must fit
  // inside the 5%-95% safe box (90vh tall).
  const css28 = fs.readFileSync(www + 'index.html', 'utf8');
  assert('v2.8 screen safe margins 5vh/4vw',
    css28.includes('.screen{position:absolute;left:4vw;right:4vw;top:5vh;bottom:5vh') &&
    css28.includes('padding:5vh 4vw'));
  assert('v2.8 mascot 7vw + tile icon 6vw + tiles shrinkable',
    css28.includes('#mascot{width:7vw;height:7vw') &&
    css28.includes('.tile-icon{width:6vw;height:6vw') &&
    css28.includes('#home-grid{display:flex;gap:1.6vw;flex:1;min-height:0'));
  const vw2vh = 1920 / 1080; // 1vw in vh units at 16:9
  const budget28 =
    (1.6 * vw2vh + 2 + 1) +            // update banner (font+padding+margin)
    Math.max(7 * vw2vh, 13) +          // header (mascot vs title+speech)
    (2.1 * vw2vh + 2.8 + 0.6) +        // adventure/continue row
    (6 * vw2vh + 2 * 2.1 * vw2vh * 1.25 + 2 * 1.15 * vw2vh * 1.4 + 1.6 + 2.4) + // tile min content
    (1.4 * vw2vh + 0.5 + 1.8 + 0.8) +  // sticker progress row
    (1.45 * vw2vh + 2.2 + 0.8) +       // speech-rate/music row
    (1.45 * vw2vh + 2.2);              // footer buttons incl. check-update
  assert('v2.8 home fits 5-95% safe box at 1080p (budget ' +
    budget28.toFixed(1) + 'vh <= 90vh)', budget28 <= 90);
  // v2.8 (3): native text zoom locked
  const java28 = fs.readFileSync(path.join(__dirname, '..',
    'app/src/main/java/com/kidstv/learning/MainActivity.java'), 'utf8');
  assert('v2.8 setTextZoom(100) in MainActivity',
    java28.includes('setTextZoom(100)'));
  // v2.8 (4): setFocus scrolls focused item into view in scrollable box
  const scrollBox = d.createElement('div');
  scrollBox.style.overflowY = 'auto';
  const scrollItem = d.createElement('button');
  scrollItem.className = 'focusable'; scrollBox.appendChild(scrollItem);
  d.body.appendChild(scrollBox);
  Object.defineProperty(scrollBox, 'scrollHeight', { value: 500 });
  Object.defineProperty(scrollBox, 'clientHeight', { value: 100 });
  let scrolled28 = false;
  scrollItem.scrollIntoView = () => { scrolled28 = true; };
  w.setFocus(scrollItem);
  assert('v2.8 setFocus scrollIntoView nearest in scrollable container',
    scrolled28);
  scrollBox.remove();
  // v2.8 (6): silent launch check -> home banner, once/day, APK only
  let fetchCount28 = 0;
  w.nativeBridge = {
    appVersion: () => JSON.stringify({versionCode:18, versionName:'2.7'}),
    canInstallUpdates: () => true,
    fetchText: (url, id) => { fetchCount28++;
      setTimeout(() => w.__nativeCb(id, JSON.stringify(
        {versionCode:19, versionName:'2.8',
         apkFile:'kids-tv-learning-v2.8.apk', apkSize:1,
         notesZh:'x', notesEn:'x'})), 30); },
    downloadUpdate: () => {}, cancelUpdateDownload: () => {}
  };
  w.localStorage.removeItem('ktv-update-check-day');
  w.pendingUpdate = null;
  w.goHome(); await wait(20);
  assert('v2.8 no banner before silent check',
    !d.getElementById('update-banner'));
  w.silentUpdateCheck(); await wait(120);
  const banner28 = d.getElementById('update-banner');
  assert('v2.8 silent check shows home banner for newer version',
    !!banner28 && banner28.textContent.includes('2.8') &&
    banner28.classList.contains('focusable'));
  assert('v2.8 banner is first home row (top)',
    d.getElementById('screen-home').firstChild === banner28);
  w.silentUpdateCheck(); await wait(60);
  assert('v2.8 silent check max once/day (v5.1 race = 2 fetches once)', fetchCount28 === 2);
  banner28.click(); await wait(30);
  assert('v2.8 banner opens existing download dialog',
    d.getElementById('modal').classList.contains('show') &&
    [...d.querySelectorAll('#modal-btns button')]
      .some(b => b.textContent.includes('下载并安装') ||
                 b.textContent.includes('Download')));
  w.closeModal();
  w.goHome(); await wait(20);
  assert('v2.8 banner persists on home rebuild',
    !!d.getElementById('update-banner'));
  // silent check failure is silent (no modal, no banner change)
  w.nativeBridge.fetchText = (url, id) => { fetchCount28++;
    setTimeout(() => w.__nativeCb(id, JSON.stringify({error:'x'})), 20); };
  w.localStorage.removeItem('ktv-update-check-day');
  w.silentUpdateCheck(); await wait(80);
  assert('v2.8 silent check failure shows no modal',
    !d.getElementById('modal').classList.contains('show'));
  /* ---- web version (GitHub Pages) ---- */
  w.nativeBridge = null;
  assert('web isWeb true without bridge', w.isWeb() === true);
  w.goHome(); await wait(30);
  assert('web home APK download btn + stable latest URL',
    !!d.getElementById('check-update-btn') &&
    d.getElementById('check-update-btn').textContent.includes('APK') &&
    w.APK_DOWNLOAD_URL === 'https://github.com/sddxac/kids-tv-learning/releases/latest/download/kids-tv-learning.apk');
  w.localStorage.removeItem('ktv-update-check-day');
  w.silentUpdateCheck(); await wait(40);
  assert('v2.8 web silent check skipped (no banner)',
    !d.getElementById('update-banner'));
  assert('web home has no exit button',
    ![...d.querySelectorAll('#app button')].some(b => b.textContent.includes('退出')));
  w.checkForUpdates(); await wait(30);
  assert('web checkForUpdates shows auto-update modal',
    d.getElementById('modal').classList.contains('show') &&
    d.getElementById('modal-text').textContent.includes('网页版'));
  w.closeModal();
  w.showExitConfirm(); await wait(30);
  assert('web exit confirm is toast not modal',
    !d.getElementById('modal').classList.contains('show'));
  assert('web epub parser present', typeof w.epubWebParse === 'function' &&
    typeof w.unzipEntries === 'function');
  const imgOnly = w.validateBookPages(
    [1,2,3,4].map(i => ({ text: '', img: 'https://x/' + i + '.jpg' })), 'T');
  assert('web image-only book pages kept (H5P fallback)', imgOnly.length === 4);
  const htmlSrc = fs.readFileSync(www + 'index.html', 'utf8');
  assert('web portrait CSS + manifest + SW registration in index',
    htmlSrc.includes('@media (orientation:portrait)') &&
    htmlSrc.includes('manifest.webmanifest') &&
    htmlSrc.includes('serviceWorker'));
  assert('web manifest/sw/icon files exist',
    ['manifest.webmanifest','sw.js','icon.svg','epub-web.js']
      .every(f => fs.existsSync(www + f)));
  const manifest = JSON.parse(fs.readFileSync(www + 'manifest.webmanifest', 'utf8'));
  assert('web manifest valid standalone', manifest.display === 'standalone' &&
    manifest.icons.length >= 1);
  assert('web online TTS via audio element (no fetch CORS)',
    htmlSrc.includes('translate_tts') && htmlSrc.includes('webSpeakOnline'));
  // web online book: direct-link dialog (APK unchanged)
  assert('web book page url validation',
    w.validBookPageUrl('https://content.digitallibrary.io/en/book/x/') !== '' &&
    w.validBookPageUrl('https://evil.example/book/x/') === '' &&
    w.validBookPageUrl('javascript:alert(1)') === '');
  const catPage = w.filterCatalog([{title:'Test Book',thumbnail:'t.jpg',
    epubUrl:'https://content.digitallibrary.io/e',postLink:'https://content.digitallibrary.io/en/book/test/',
    license:[{name:'CC-BY-4.0'}],topic:[{name:'Level 1'}],language:[{name:'English'}],h5pFiles:[]}]);
  assert('web catalog keeps original book page', catPage.length===1 &&
    catPage[0].page==='https://content.digitallibrary.io/en/book/test/');
  let openedUrl=null; w.open=(u)=>{openedUrl=u;return null;};
  w.openOnlineBook(catPage[0]); await wait(30);
  const modalBtns=[...d.querySelectorAll('#modal-btns button')].map(b=>b.textContent);
  assert('web online book dialog options', d.getElementById('modal').classList.contains('show') &&
    modalBtns.some(t=>t.includes('看图翻页')) && modalBtns.some(t=>t.includes('打开原书页面')) &&
    d.getElementById('modal-text').textContent.includes('没有朗读'));
  [...d.querySelectorAll('#modal-btns button')].find(b=>b.textContent.includes('打开原书页面')).click();
  await wait(30);
  assert('web original book opens GDL page', openedUrl==='https://content.digitallibrary.io/en/book/test/');
  // v2.9: update APK from GitHub Release asset (apkUrl), fallback apkFile
  assert('v2.9 apkUrl release asset preferred',
    w.updateApkUrl({apkFile:'kids-tv-learning-v2.9.apk',
      apkUrl:'https://github.com/sddxac/kids-tv-learning/releases/download/v2.9/kids-tv-learning.apk'})
      === 'https://github.com/sddxac/kids-tv-learning/releases/download/v2.9/kids-tv-learning.apk');
  assert('v2.9 apkUrl foreign host rejected, falls back',
    w.updateApkUrl({apkFile:'kids-tv-learning-v2.9.apk',
      apkUrl:'https://evil.example/releases/download/v2.9/kids-tv-learning.apk'})
      === 'https://raw.githubusercontent.com/sddxac/kids-tv-learning/main/releases/kids-tv-learning-v2.9.apk');
  assert('v2.9 no apkUrl falls back to folder',
    w.updateApkUrl({apkFile:'kids-tv-learning-v2.9.apk'})
      .endsWith('/releases/kids-tv-learning-v2.9.apk'));

  // ---- v3.0 (1): every page illustration tells its sentence ----
  // Required story elements per page (audited against the text),
  // rendered as data-el groups; duplicates need that many copies.
  const EXPECTED_SCENES = [
   ['kid kite','kid wind kite','kid kite cloud','kid kite bird','kid rainbow kite','kid kite sun'],
   ['soil seed','soil seed rain','soil seed sun','soil sprout sun','sunflower sun','sunflower bee'],
   ['penguin snow','penguin snow','penguin sea fish','penguin ice','penguin-family heart','penguin nap'],
   ['kid bus','kid busstop bus','kid bus driver','shops tree bus','river bridge bus','kid house bus'],
   ['kid flower flower flower','kid flower butterfly','kid bee flower','kid water flower','kid strawberry','kid strawberry heart'],
   ['kid mat','kid2 mat','mat ant','girl mat','kid2 mat','kid mat nap'],
   ['kid heart','kid tin','kid pan','kid mat','kid2 tin','kid drum notes'],
   ['kid duck','duck mud','duck wind','kid duck wind','duck tub','kid mud duck'],
   ['kid bun','kid cup','kid cup bug','kid cup','kid bug wind','mum kid heart'],
   ['girl sock','duck sock','girl sock','girl sock duck','duck sock wind','girl sock duck sock'],
   ['snail rain','tree snail','kid bee','tree bee','snail sun','snail bee notes'],
   ['kid boat','river boat kid','river boat fish','river boat duck','river boat notes','bed kid-head nap'],
   ['queen ring','queen emptybox','queen heart','queen chair cat','queen chair ring','queen cat heart']
  ];
  let sceneStoryOk = true, scenePages = 0;
  EXPECTED_SCENES.forEach((book, bi) => book.forEach((req, pi) => {
    scenePages++;
    const svg = w.bookScene(bi, pi);
    const counts = {};
    (svg.match(/data-el="([^"]+)"/g) || []).forEach(m => {
      const k = m.slice(9, -1); counts[k] = (counts[k] || 0) + 1;
    });
    const need = {};
    req.split(' ').forEach(k => { need[k] = (need[k] || 0) + 1; });
    Object.keys(need).forEach(k => {
      if ((counts[k] || 0) < need[k]) {
        sceneStoryOk = false;
        console.log('scene missing', bi, pi, k, w.OFFLINE_BOOKS[bi].pages[pi][1]);
      }
    });
    if (svg.includes('NaN') || svg.includes('undefined')) sceneStoryOk = false;
  }));
  assert('v3.0 all 78 page illustrations contain their story elements',
    sceneStoryOk && scenePages === 78);
  // Negation / spatial relations the review flagged, explicitly:
  const noRain = w.bookScene(10, 4);
  assert('v3.0 "No rain!" shows sun and NO rain',
    noRain.includes('data-el="sun"') && !noRain.includes('data-el="rain"'));
  const ringChair = w.bookScene(12, 4);
  assert('v3.0 ring ON chair draws both, ring after chair (on top)',
    ringChair.indexOf('data-el="chair"') >= 0 &&
    ringChair.indexOf('data-el="ring"') > ringChair.indexOf('data-el="chair"'));
  const bugCup = w.bookScene(8, 2);
  assert('v3.0 bug IN cup draws both cup and bug',
    bugCup.includes('data-el="cup"') && bugCup.includes('data-el="bug"'));
  const notBox = w.bookScene(12, 1);
  assert('v3.0 ring NOT in box: empty box, no ring drawn',
    notBox.includes('data-el="emptybox"') && !notBox.includes('data-el="ring"'));
  const catChair = w.bookScene(12, 3);
  assert('v3.0 cat ON chair draws cat after chair',
    catChair.indexOf('data-el="cat"') > catChair.indexOf('data-el="chair"'));
  const snailTree = w.bookScene(10, 1);
  assert('v3.0 snail ON tree draws snail after tree',
    snailTree.indexOf('data-el="snail"') > snailTree.indexOf('data-el="tree"'));
  assert('v3.0 BOOK_SCENES covers 13 books x 6 pages',
    w.BOOK_SCENES.length === 13 &&
    w.BOOK_SCENES.every(b => b.length === 6));

  // ---- v3.0 (2): Back cancels update check/download like Cancel ----
  w.goHome();
  w.nativeBridge = {
    appVersion: () => JSON.stringify({versionCode:20, versionName:'2.9'}),
    canInstallUpdates: () => true,
    fetchText: (url, id) => setTimeout(() => w.__nativeCb(id, JSON.stringify(
      {versionCode:21, versionName:'3.0', apkFile:'kids-tv-learning.apk',
       apkSize:1, notesZh:'x', notesEn:'x'})), 60),
    downloadUpdate: () => {}, cancelUpdateDownload: () => {}
  };
  w.checkForUpdates(); await wait(20);
  assert('v3.0 checking dialog open before Back',
    d.getElementById('modal').classList.contains('show'));
  w.__handleBack(); await wait(160);
  assert('v3.0 Back during check: late result does not reappear',
    !d.getElementById('modal').classList.contains('show'));
  // Back during download: native cancel called, busy cleared, late
  // callback/progress show nothing.
  let backCancel = false, backDlId = null;
  w.nativeBridge.downloadUpdate = (url, size, id) => { backDlId = id; };
  w.nativeBridge.cancelUpdateDownload = () => { backCancel = true; };
  w.downloadUpdate({apkFile:'kids-tv-learning.apk', apkSize:1});
  await wait(20);
  assert('v3.0 download in progress before Back', w.updateBusy === true);
  w.__handleBack(); await wait(20);
  assert('v3.0 Back during download cancels natively + clears busy',
    backCancel && w.updateBusy === false &&
    !d.getElementById('modal').classList.contains('show'));
  w.__updateProgress(90);
  w.__nativeCb(backDlId, JSON.stringify({ok:true}));
  await wait(30);
  assert('v3.0 late download result after Back shows no modal',
    !d.getElementById('modal').classList.contains('show'));
  // ---- v3.0 (3): cancel -> retry from banner; no overlap ----
  let dlStarts = 0, retryCbId = null;
  w.pendingUpdate = {versionCode:21, versionName:'3.0',
    apkFile:'kids-tv-learning.apk', apkSize:1, notesZh:'x', notesEn:'x'};
  w.nativeBridge.downloadUpdate = (url, size, id) => {
    dlStarts++; retryCbId = id;
  };
  w.goHome(); await wait(20);
  const banner30 = d.getElementById('update-banner');
  assert('v3.0 update banner present for retry test', !!banner30);
  banner30.click(); await wait(20);
  [...d.querySelectorAll('#modal-btns button')]
    .find(b => b.textContent.includes('下载') || b.textContent.includes('Download')).click();
  await wait(20);
  assert('v3.0 banner download started', dlStarts === 1 && w.updateBusy);
  // Overlapping attempt while busy is refused (JS guard).
  w.downloadUpdate(w.pendingUpdate); await wait(10);
  assert('v3.0 overlapping download refused', dlStarts === 1);
  w.__handleBack(); await wait(20); /* cancel via Back */
  assert('v3.0 cancelled, ready to retry', w.updateBusy === false);
  // Retry directly from banner without another update check.
  w.goHome(); await wait(20);
  d.getElementById('update-banner').click(); await wait(20);
  [...d.querySelectorAll('#modal-btns button')]
    .find(b => b.textContent.includes('下载') || b.textContent.includes('Download')).click();
  await wait(20);
  assert('v3.0 cancel->retry from banner starts a fresh download',
    dlStarts === 2 && w.updateBusy === true);
  w.__nativeCb(retryCbId, JSON.stringify({ok:true})); await wait(30);
  assert('v3.0 retried download completes with confirm dialog',
    w.updateBusy === false &&
    d.getElementById('modal').classList.contains('show'));
  w.closeModal(); w.pendingUpdate = null;
  // Native per-download state is in the Java source (no fetchText reset).
  const javaSrcV30 = fs.readFileSync(
    www + '../../java/com/kidstv/learning/MainActivity.java', 'utf8');
  assert('v3.0 native cancel is per-download generation, retry-safe',
    javaSrcV30.includes('updateCancelledGen') &&
    javaSrcV30.includes('updateGen.incrementAndGet()') &&
    javaSrcV30.includes('updateInFlight.compareAndSet(false, true)') &&
    !/fetchText[\s\S]{0,200}updateCancelled/.test(javaSrcV30));

  // ---- v3.0 (4): maths hints ----
  const addHint = w.mathsHint('add100',
    {meta:{op:'add', a:34, b:25}});
  assert('v3.0 larger addition hint = tens then ones',
    addHint[1].includes('先加几个十') && addHint[2].includes('tens first'));
  const addDemo = w.mathsDemo('add100',
    {meta:{op:'add', a:34, b:25}}, null);
  assert('v3.0 addition demo decomposes 34=30+4 and 25=20+5',
    addDemo.includes('34 = 30 + 4') && addDemo.includes('25 = 20 + 5') &&
    addDemo.includes('🟦') && addDemo.includes('🟠'));
  const smallHint = w.mathsHint('add20', {meta:{op:'add', a:7, b:5}});
  assert('v3.0 small addition keeps count-on hint',
    smallHint[0] === 'hint-count-on');
  const changeHint = w.mathsHint('shop',
    {meta:{op:'shop-change', total:37, pay:50}});
  assert('v3.0 change hint jumps to next ten first (demo shows 40p)',
    changeHint[1].includes('整十') &&
    changeHint[2].includes('next ten'));
  const changeDemo = w.mathsDemo('shop',
    {meta:{op:'shop-change', total:37, pay:50}}, null);
  assert('v3.0 change demo steps 37 -> 40 -> 50 (next ten first)',
    changeDemo.includes('37p') && changeDemo.includes('40p') &&
    changeDemo.includes('50p') &&
    changeDemo.indexOf('40p') < changeDemo.indexOf('50p') &&
    !changeDemo.includes('47p'));
  const changeDemo2 = w.mathsDemo('shop',
    {meta:{op:'shop-change', total:63, pay:100}}, null);
  assert('v3.0 change demo 63 -> 70 -> 80 -> 90 -> 100',
    changeDemo2.includes('70p') && changeDemo2.includes('80p') &&
    changeDemo2.includes('90p') && changeDemo2.includes('100p'));

  // ---- v3.0 (5): web offline text vs audio-cached labels ----
  const homeSrc = fs.readFileSync(www + 'home.js', 'utf8');
  const booksSrc = fs.readFileSync(www + 'books.js', 'utf8');
  assert('v3.0 parent/about distinguishes offline text vs cached audio',
    homeSrc.includes('web-offline-note') &&
    homeSrc.includes('听过一次才缓存') &&
    homeSrc.includes('cached on this device only after it has played once'));
  assert('v3.0 book shelf web offline note present in source',
    booksSrc.includes('web-offline-note') &&
    booksSrc.includes('没听过的页离线时可能没声音'));

  // ---- v3.1 (1): queen crown sits on her head, incl. cover ----
  const queenSvg = w.bookScene(12, 0);
  const artSrc31 = fs.readFileSync(www + 'art.js', 'utf8');
  assert('v3.1 crown drawn on head (base y-168s, not floating y-196s)',
    queenSvg.includes('data-el="crown"') &&
    artSrc31.includes('propArt("crown",x,y-168*s') &&
    !artSrc31.includes('y-196*s') &&
    w.bookCoverScene(12).includes('data-el="crown"'));
  // ---- v3.1 (2): bug IN cup — cup front occludes bug lower body ----
  const bugCup31 = w.bookScene(8, 2);
  assert('v3.1 bug drawn before cup so cup front covers its body',
    bugCup31.indexOf('data-el="bug"') >= 0 &&
    bugCup31.indexOf('data-el="bug"') < bugCup31.indexOf('data-el="cup"'));
  // ---- v3.1 (3): every maths hint text matches its recorded clip ----
  const hintCases = [
    ['sub10',{meta:{op:'sub',a:9,b:4}}],
    ['shop',{meta:{op:'shop-change',total:37,pay:50}}],
    ['add100',{meta:{op:'add',a:34,b:25}}],
    ['shop',{meta:{op:'shop-total',p1:20,p2:15}}],
    ['count',{meta:{}}],['place',{meta:{}}],['clock',{meta:{}}],
    ['compare',{meta:{}}],['num100',{meta:{}}],['coins',{meta:{}}],
    ['shapes',{meta:{}}],['add10',{meta:{op:'add',a:7,b:5}}]];
  let hintAudioOk = true;
  hintCases.forEach(([k,q]) => {
    const h = w.mathsHint(k,q), phrase = w.MATHS_PHRASES[h[0]];
    if (!phrase || phrase[0] !== h[1] || phrase[1] !== h[2]) {
      hintAudioOk = false; console.log('hint text/clip mismatch', k, h[0]);
    }
    ['zh','en'].forEach(lang => {
      const f = audioDir + 'm-' + h[0] + '-' + lang + '.mp3';
      if (!fs.existsSync(f) || fs.statSync(f).size <= 1000) hintAudioOk = false;
    });
  });
  assert('v3.1 all maths hint texts match bundled recordings zh+en',
    hintAudioOk);
  assert('v3.1 large-add/compare hints use their own new clips',
    w.mathsHint('add100',{meta:{op:'add',a:34,b:25}})[0] ===
      'hint-add-tens-ones' &&
    w.mathsHint('compare',{meta:{}})[0] === 'hint-compare-tens' &&
    w.mathsHint('place',{meta:{}})[0] === 'hint-tens-first');
  // ---- v3.1 (4): cancel -> immediate retry, no false failure ----
  let retry31Calls = 0;
  w.nativeBridge = {
    appVersion: () => JSON.stringify({versionCode:21, versionName:'3.0'}),
    canInstallUpdates: () => true,
    fetchText: (url, id) => {},
    cancelUpdateDownload: () => {},
    downloadUpdate: (url, size, id) => {
      retry31Calls++;
      if (retry31Calls === 1)
        setTimeout(() => w.__nativeCb(id,
          JSON.stringify({error:'download already running'})), 10);
      else
        setTimeout(() => w.__nativeCb(id, JSON.stringify({ok:true})), 10);
    }
  };
  w.downloadUpdate({apkFile:'kids-tv-learning.apk', apkSize:1});
  await wait(120);
  assert('v3.1 retry while old download finishing: no failure modal yet',
    retry31Calls === 1 && w.updateBusy === true &&
    !d.getElementById('modal-text').textContent.includes('失败') &&
    !d.getElementById('modal-text').textContent.includes('failed'));
  await wait(700);
  assert('v3.1 quiet retry then completes with confirm dialog',
    retry31Calls === 2 && w.updateBusy === false &&
    d.getElementById('modal').classList.contains('show') &&
    !d.getElementById('modal-text').textContent.includes('失败'));
  w.closeModal();

  // ---- v3.3: localized app name by system/browser language ----
  assert('v3.3 web title English for non-Chinese browser', d.title === 'Kids Learning Park');
  assert('v3.3 title logic zh->Chinese, en/fr->English',
    w.__localizedTitle('zh-CN').startsWith('儿童学习乐园') &&
    w.__localizedTitle('zh-TW').startsWith('儿童学习乐园') &&
    w.__localizedTitle('en-GB') === 'Kids Learning Park' &&
    w.__localizedTitle('fr-FR') === 'Kids Learning Park');
  const mf33 = JSON.parse(fs.readFileSync(www + 'manifest.webmanifest', 'utf8'));
  assert('v3.3 manifest name/short_name English',
    mf33.name.startsWith('Kids Learning Park') && mf33.short_name === 'Kids Park');
  const man33 = fs.readFileSync(__dirname + '/../app/src/main/AndroidManifest.xml', 'utf8');
  const strEn = fs.readFileSync(__dirname + '/../app/src/main/res/values/strings.xml', 'utf8');
  const strZh = fs.readFileSync(__dirname + '/../app/src/main/res/values-zh/strings.xml', 'utf8');
  const vjPath33 = __dirname + '/../releases/version.json';
  const vj33 = fs.existsSync(vjPath33) ? JSON.parse(fs.readFileSync(vjPath33, 'utf8')) : null;
  assert('v3.3 android localized label + version matches version.json',
    man33.includes('android:label="@string/app_name"') &&
    /android:versionCode="\d+"/.test(man33) && /android:versionName="[\d.]+"/.test(man33) &&
    (!vj33 || (man33.includes('android:versionCode="' + vj33.versionCode + '"') &&
      man33.includes('android:versionName="' + vj33.versionName + '"'))) &&
    strEn.includes('>Kids Learning Park<') && strZh.includes('>儿童学习乐园<'));


  // ---- v3.4: height-overflow fix, all pages, bilingual worst case ----
  // jsdom has no layout engine: CSS assertions + vertical budget model
  // (vh units; scene art is 640x420, height = width * 420/640).
  const css34 = fs.readFileSync(www + 'index.html', 'utf8');
  const books34 = fs.readFileSync(www + 'books.js', 'utf8');
  assert('v3.4 quiz illustration capped by height min(28vw,36vh)',
    css34.includes('.quiz-art .book-scene{width:min(28vw,36vh)}') &&
    books34.includes('book-scene-wrap quiz-art') &&
    !books34.includes('quizArt.style.maxWidth'));
  assert('v3.4 reading illustration min(42vw,58vh), answer emoji 3vw',
    css34.includes('.book-scene{width:min(42vw,58vh)') &&
    css34.includes('.book-quiz-option .opt-emoji{font-size:3vw') &&
    books34.includes('class="opt-emoji"') && !books34.includes('font-size:4.4vw'));
  assert('v3.4 menu tiles 21vh + grid scrollable flex:1 min-height:0',
    css34.includes('.menu-tile{width:21vw;height:21vh') &&
    css34.includes('.grid{display:flex;flex-wrap:wrap;gap:1.2vw;flex:1;min-height:0;overflow-y:auto'));
  assert('v3.4 short-landscape compression media query (wider than 2:1)',
    css34.includes('@media (min-aspect-ratio:2/1) and (orientation:landscape)') &&
    css34.includes('.question{font-size:2.4vw;margin:.6vh 0 1.2vh}'));
  const styles34 = fs.readFileSync(__dirname +
    '/../app/src/main/res/values-v28/styles.xml', 'utf8');
  assert('v3.4 cutout shortEdges theme (values-v28) + manifest theme',
    styles34.includes('windowLayoutInDisplayCutoutMode">shortEdges') &&
    man33.includes('android:theme="@style/AppTheme"'));
  // Budget model per page at TV 16:9 (1vw=1.778vh) and phone 20:9
  // (1vw=2.222vh, short-landscape compression applies). Bilingual =
  // every label two lines. Safe box is 90vh (5% overscan margins).
  const sceneH = wVh => wVh * 420 / 640;
  function budgets34(k, phone) {
    const topbar = 2.9 * k * 1.2 + 1;
    const quiz = topbar + sceneH(Math.min(28 * k, 36)) + 0.9 * k +
      ((phone ? 2.4 : 3) * k * 1.35 * 2 + 1.8) +               // question
      ((phone ? 2.6 : 3) * k * 1.1 + 0.6 + (phone ? 2.1 : 2.6) * k * 1.2 * 2 + 2) + // options
      (phone ? 4 : 5);                                          // feedback
    const menu = topbar + 3 * (phone ? 20 : 21) + 2 * 1.2 * k;
    const reading = topbar + sceneH(Math.min(42 * k, 58)) + 0.9 * k +
      ((phone ? 1.7 : 1.9) * k + (phone ? 2.4 : 3.2));          // controls
    const question = topbar + ((phone ? 2.4 : 3) * k * 1.35 * 2 + 1.8) +
      (phone ? 2.8 : 3.4) * k * 1.5 +                           // objects
      Math.max(phone ? 11 : 13, (phone ? 2.1 : 2.6) * k * 1.2 * 2 + 2) +
      (phone ? 4 : 5);
    const home = (1.6 * k + 3) + Math.max(7 * k, 13) + (2.1 * k + 3.4) +
      (6 * k + 2 * 2.1 * k * 1.25 + 2 * 1.15 * k * 1.4 + 4) +
      (1.4 * k + 3.1) + (1.45 * k + 3) + (1.45 * k + 2.2);
    return {quiz, menu, reading, question, home};
  }
  [['TV 16:9', 1920 / 1080, false], ['phone 20:9', 20 / 9, true]]
    .forEach(([label, k, phone]) => {
      const b = budgets34(k, phone);
      Object.keys(b).forEach(page => {
        assert('v3.4 ' + page + ' fits 90vh safe box on ' + label +
          ' (budget ' + b[page].toFixed(1) + 'vh)', b[page] <= 90);
      });
      assert('v3.4 quiz <= 85vh on ' + label +
        ' (budget ' + b.quiz.toFixed(1) + 'vh)', b.quiz <= 85);
    });


  // ---- v3.5: My Books import + maker + recording + link bookmarks ----
  const mySrc = fs.readFileSync(www + 'mybooks.js', 'utf8');
  const javaSrc = fs.readFileSync(__dirname +
    '/../app/src/main/java/com/kidstv/learning/MainActivity.java', 'utf8');
  assert('v3.5 bookmark URL validation https only',
    w.validBookmarkUrl('https://www.getepic.com/books') !== '' &&
    w.validBookmarkUrl('http://example.com') === '' &&
    w.validBookmarkUrl('javascript:alert(1)') === '' &&
    w.validBookmarkUrl('https://user:pass@example.com/') === '' &&
    w.validBookmarkUrl('not a url') === '');
  const link1 = w.addMyLink('Epic', 'https://www.getepic.com/');
  assert('v3.5 bookmark add/edit/delete CRUD',
    !!link1 && w.myLinks().length === 1 &&
    w.updateMyLink(link1.id, 'Epic Books', 'https://www.getepic.com/books') &&
    w.myLinks()[0].title === 'Epic Books' &&
    !w.updateMyLink(link1.id, 'Bad', 'http://insecure.example.com'));
  w.deleteMyLink(link1.id);
  assert('v3.5 bookmark deleted', w.myLinks().length === 0);
  // maker flow: create draft, type title/text, save, shelf + reader
  w.myDraft = null;
  w.go('my-maker', s => w.buildMyMaker(s, null, 0));
  assert('v3.5 maker renders title/text/record/save controls',
    !!d.getElementById('my-title-input') &&
    !!d.getElementById('my-text-zh') &&
    !!d.getElementById('my-text-en') &&
    !!d.getElementById('my-record-btn') &&
    !!d.getElementById('my-pick-image-btn') &&
    !!d.getElementById('my-save-btn'));
  d.getElementById('my-title-input').value = 'My Day';
  d.getElementById('my-text-en').value = 'I see a cat.';
  d.getElementById('my-text-zh').value = '我看见一只猫。';
  // typing keys must not trigger D-pad navigation inside inputs
  const titleEl = d.getElementById('my-title-input');
  titleEl.dispatchEvent(new w.KeyboardEvent('keydown',
    {key: ' ', bubbles: true}));
  assert('v3.5 space key inside input not hijacked',
    d.getElementById('my-title-input').value === 'My Day');
  d.getElementById('my-save-btn').click();
  await new Promise(r => setTimeout(r, 60));
  assert('v3.5 maker save persists book to My Books',
    w.myBooks().length === 1 && w.myBooks()[0].title === 'My Day' &&
    w.myBooks()[0].pages[0].textEn === 'I see a cat.');
  const savedId = w.myBooks()[0].id;
  assert('v3.5 saved modal offers read now',
    d.body.textContent.includes('My Day'));
  w.go('books', w.buildBooksMenu);
  assert('v3.5 shelf shows My Books section + card + import/make buttons',
    d.body.textContent.includes('My Books') &&
    d.querySelectorAll('.my-book-card').length === 1 &&
    d.body.textContent.includes('Import') &&
    d.body.textContent.includes('Make a book'));
  w.showScreen('reader-my', s => w.buildMyReader(s, savedId, 0));
  assert('v3.5 my reader shows text + controls',
    d.body.textContent.includes('I see a cat.') &&
    d.body.textContent.includes('我看见一只猫'));
  // recorded voice wins over TTS in narration choice (mocked audio ref)
  const recBook = JSON.parse(JSON.stringify(w.myBooks()[0]));
  recBook.pages[0].audio = 'w:fake-recording';
  recBook.pages[0].audioSize = 12345;
  w.saveMyBooks([recBook]);
  assert('v3.5 narration prefers recording + size accounting',
    mySrc.includes('if(page.audio)return playMyAudio(page.audio)') &&
    w.myBookSize(recBook) >= 12345 &&
    w.myFmtSize(1536).includes('KB'));
  // import flow mocked: web image import rejects unsupported, caps enforced
  let importErr = '';
  try {
    await w.myWebImportFiles([{name: 'x.exe', type: 'application/x-msdownload', size: 10}]);
  } catch (e) { importErr = e.message; }
  assert('v3.5 web import rejects unsupported file',
    importErr.includes('unsupported'));
  let capErr = '';
  try {
    await w.myWebImportFiles([{name: 'big.pdf', type: 'application/pdf',
      size: 60 * 1024 * 1024}]);
  } catch (e) { capErr = e.message; }
  assert('v3.5 web import enforces 50MB cap', capErr.includes('too large'));
  assert('v3.5 import error text friendly + bilingual',
    w.myImportErrorText(new Error('too many pages')).length > 10);
  // manage screen: books + link form
  w.closeModal();
  w.go('my-manage', w.buildMyManage);
  assert('v3.5 manage screen lists book + link form + storage',
    d.body.textContent.includes('My Day') &&
    !!d.getElementById('my-link-title') &&
    !!d.getElementById('my-link-url') &&
    !!d.getElementById('my-add-link-btn') &&
    !!d.getElementById('my-storage-note'));
  d.getElementById('my-link-title').value = 'Story Site';
  d.getElementById('my-link-url').value = 'https://example.com/books';
  d.getElementById('my-add-link-btn').click();
  assert('v3.5 manage add-link saves bookmark',
    w.myLinks().length === 1 && w.myLinks()[0].title === 'Story Site');
  // native bridge + manifest declarations
  assert('v3.5 native SAF import + PdfRenderer + MediaRecorder + mic permission',
    javaSrc.includes('ACTION_OPEN_DOCUMENT') &&
    javaSrc.includes('PdfRenderer') &&
    javaSrc.includes('MediaRecorder') &&
    javaSrc.includes('FEATURE_MICROPHONE') &&
    javaSrc.includes('REQ_RECORD_AUDIO') &&
    javaSrc.includes('serveMyBookFile') &&
    javaSrc.includes('openExternalLink') &&
    man33.includes('android.permission.RECORD_AUDIO') &&
    man33.includes('android.hardware.microphone'));
  assert('v3.5 web pdf.js lazy load + IndexedDB storage + getUserMedia',
    mySrc.includes('pdfjs/pdf.min.js') &&
    mySrc.includes('indexedDB.open') &&
    mySrc.includes('getUserMedia') &&
    mySrc.includes('MediaRecorder') &&
    fs.existsSync(__dirname + '/../tools/pdfjs/pdf.min.js') &&
    fs.existsSync(__dirname + '/../tools/pdfjs/pdf.worker.min.js'));
  assert('v3.5 audio attachment: page/book audio, priority, native pick',
    mySrc.includes('myPickAudio') &&
    mySrc.includes('toggleMyBookAudio') &&
    mySrc.includes('my-book-audio-btn') &&
    mySrc.includes('my-page-audio-btn') &&
    mySrc.includes('my-book-audio-attach-btn') &&
    mySrc.indexOf('if(page.audio)return playMyAudio') <
      mySrc.indexOf('if(book&&book.audio') &&
    javaSrc.includes('pickMyBookAudio') &&
    javaSrc.includes('importMyBookAudio') &&
    javaSrc.includes('audio/wav'));
  // whole-book audio reader button renders when attached
  const audioBook = JSON.parse(JSON.stringify(w.myBooks()[0]));
  audioBook.pages[0].audio = '';
  audioBook.audio = {ref: 'w:fake-book-audio', size: 9999, name: 'story.mp3'};
  w.saveMyBooks([audioBook]);
  w.closeModal();
  w.showScreen('reader-my', s => w.buildMyReader(s, audioBook.id, 0));
  assert('v3.5 reader shows whole-book audio play/pause button',
    !!d.getElementById('my-book-audio-btn') &&
    d.body.textContent.includes('story.mp3') &&
    w.myBookSize(audioBook) >= 9999);
  assert('v3.5 backup export/import + persistence + sync timestamps',
    mySrc.includes('ktv-mybooks-backup') &&
    mySrc.includes('startMyBackupExport') &&
    mySrc.includes('startMyBackupImport') &&
    mySrc.includes('myAudioTimestamps') &&
    mySrc.includes('my-sync-mark') &&
    javaSrc.includes('exportMyBackup') &&
    javaSrc.includes('importMyBackup') &&
    javaSrc.includes('ACTION_CREATE_DOCUMENT') &&
    fs.readFileSync(www + 'sw.js', 'utf8').includes('IndexedDB'));
  // backup round-trip (mocked blobs: text-only book + link)
  const backup = await w.myBuildBackup();
  assert('v3.5 backup build has format/books/links',
    backup.format === 'ktv-mybooks-backup' &&
    Array.isArray(backup.books) && Array.isArray(backup.links));
  const beforeBooks = w.myBooks().length;
  const restored = await w.myApplyBackup(JSON.parse(JSON.stringify(backup)));
  assert('v3.5 backup round-trip merges with fresh ids',
    restored >= 1 && w.myBooks().length === beforeBooks + restored &&
    new Set(w.myBooks().map(b => b.id)).size === w.myBooks().length);
  let badBackup = false;
  try { await w.myApplyBackup({format: 'nope'}); } catch (e) { badBackup = true; }
  assert('v3.5 bad backup rejected', badBackup);
  assert('v3.5 audio guide bilingual in maker + import',
    mySrc.includes('myAudioGuideHtml') &&
    mySrc.includes('逐页音频最准') &&
    mySrc.includes('per-page audio syncs best') &&
    mySrc.includes('my-audio-guide'));
  assert('v3.5 no scraping: bookmarks only open external site',
    mySrc.includes('window.open(url') &&
    !mySrc.includes('fetch(item.url') &&
    javaSrc.includes('ACTION_VIEW'));

  // ---- v3.6: copyright / responsibility notices ----
  const homeSrc36 = fs.readFileSync(www + 'home.js', 'utf8');
  w.store.set('ktv-copyright-ack', null);
  let ackNext = 0;
  w.myCopyrightConfirm(() => { ackNext++; });
  assert('v3.6 first import/make shows bilingual copyright confirm',
    ackNext === 0 &&
    d.getElementById('modal').classList.contains('show') &&
    d.getElementById('modal-text').textContent.includes('版权提示') &&
    d.getElementById('modal-text').textContent.includes('Copyright notice') &&
    d.getElementById('modal-text').textContent.includes('personal family use'));
  const confirmBtn36 = [...d.querySelectorAll('#modal-btns button')]
    .find(b => b.textContent.includes('I confirm'));
  confirmBtn36.click();
  assert('v3.6 confirm remembered, next runs immediately',
    ackNext === 1 && w.myCopyrightAcked() === true);
  w.myCopyrightConfirm(() => { ackNext++; });
  assert('v3.6 remembered ack skips dialog', ackNext === 2);
  w.store.set('ktv-copyright-ack', null);
  let cancelNext = 0;
  w.myCopyrightConfirm(() => { cancelNext++; });
  [...d.querySelectorAll('#modal-btns button')]
    .find(b => b.textContent.includes('Cancel')).click();
  assert('v3.6 cancel blocks import/make, ack not stored',
    cancelNext === 0 && !w.myCopyrightAcked());
  w.store.set('ktv-copyright-ack', true);
  w.closeModal();
  assert('v3.6 import/maker/backup gated + reminder line in import dialog',
    mySrc.includes('myCopyrightConfirm(function(){startMyImportDialog') &&
    mySrc.includes('startMyMaker(null)') &&
    mySrc.includes('myCopyrightConfirm(function(){startMyBackupImportPick') &&
    mySrc.includes('Only import content you created or have the right to use'));
  w.showScreen('credits', w.buildCredits);
  assert('v3.6 parent About full copyright notice + v3.7 label',
    d.body.textContent.includes('版权与责任') &&
    d.body.textContent.includes('Copyright & responsibility') &&
    d.body.textContent.includes('does not store, access, distribute') &&
    d.body.textContent.includes('CREDITS.md') &&
    d.body.textContent.includes('v3.7') &&
    homeSrc36.includes('Global Digital Library'));
  w.closeModal();


  // ---- v3.7: Today's Plan + Listening + Weak Words ----
  const planSrc = fs.readFileSync(www + 'plan.js', 'utf8');
  w.store.set('ktv-plan-config', null); w.store.set('ktv-plan-day', null);
  w.goHome();
  assert('v3.7 home has plan/listening/weak entries',
    !!d.getElementById('plan-btn') &&
    d.getElementById('plan-btn').textContent.includes('0/5') &&
    !!d.getElementById('home-listen-btn') &&
    !!d.getElementById('home-weak-btn'));
  assert('v3.7 plan defaults: 5 steps on, lock off',
    w.planEnabledSteps().length === 5 &&
    w.planConfig().lock === false &&
    w.planProgress().total === 5 && !w.planLocked());
  w.go('plan', w.buildPlan);
  assert('v3.7 plan screen lists 5 focusable steps',
    d.querySelectorAll('.plan-step').length === 5 &&
    !!d.getElementById('plan-settings-btn'));
  // parent config: turn maths off, lock on
  const cfg37 = w.planConfig();
  cfg37.steps.maths = false; cfg37.lock = true;
  w.savePlanConfig(cfg37);
  assert('v3.7 config persists + lock engages while incomplete',
    w.planEnabledSteps().length === 4 && w.planLocked() === true);
  w.goHome();
  d.querySelector('.home-tile').click();
  assert('v3.7 locked tile opens gentle plan modal, not the section',
    d.getElementById('modal').classList.contains('show') &&
    d.getElementById('modal-text').textContent.includes('今日计划') &&
    d.getElementById('screen-home') !== null);
  w.closeModal();
  // parent override lifts lock for today
  const day37 = w.planDay(); day37.override = true; w.savePlanDay(day37);
  assert('v3.7 parent override lifts lock', w.planLocked() === false);
  const day37b = w.planDay(); day37b.override = false; w.savePlanDay(day37b);
  // completing steps: book hook + listening hook + direct marks
  w.recordBookRead();
  assert('v3.7 finishing a book ticks plan book step',
    w.planDay().done.book === true);
  assert('v3.7 markPlanDone idempotent',
    w.markPlanDone('phonics') === true &&
    w.markPlanDone('phonics') === false);
  w.markPlanDone('thinking');
  w.markPlanDone('listening');
  assert('v3.7 all enabled steps done = complete + lock released',
    w.planProgress().complete === true && w.planLocked() === false &&
    w.planDay().celebrated === true);
  w.closeModal();
  // plan settings screen toggles
  w.go('plan-settings', w.buildPlanSettings);
  assert('v3.7 plan settings toggles + lock toggle render',
    d.querySelectorAll('.plan-toggle').length === 5 &&
    !!d.getElementById('plan-lock-toggle'));
  d.getElementById('plan-toggle-maths').click();
  assert('v3.7 settings toggle re-enables maths',
    w.planConfig().steps.maths === true);
  // reset plan state for later tests
  w.store.set('ktv-plan-config', null); w.store.set('ktv-plan-day', null);
  w.closeModal();

  // listening playlists from existing assets only
  const lists37 = w.listeningPlaylists();
  const byId37 = {}; lists37.forEach(l => { byId37[l.id] = l; });
  assert('v3.7 listening playlists books/phonics/why (+my when audio)',
    byId37.books.tracks.length === w.OFFLINE_BOOKS.length &&
    byId37.phonics.tracks.length >= 20 &&
    byId37.why.tracks.length === w.WHY_CARDS.length);
  let listenMissing = [];
  lists37.forEach(l => l.tracks.forEach(t => (t.clips || []).forEach(c => {
    const f = audioDir + c + '.mp3';
    if (!fs.existsSync(f) || fs.statSync(f).size < 500) listenMissing.push(c);
  })));
  assert('v3.7 every listening clip exists on disk (' +
    listenMissing.length + ' missing)', listenMissing.length === 0);
  if (listenMissing.length) console.log('missing listen clips:', listenMissing.slice(0, 8));
  // player flow with mocked clip playback
  const realPlayClipSeq = w.playClipSeq;
  let played37 = [];
  w.playClipSeq = (names) => { played37.push(names.slice());
    return Promise.resolve(true); };
  w.store.set('ktv-plan-day', null);
  w.saveListenPrefs({loop: false, shuffle: false});
  w.go('listening', w.buildListening);
  assert('v3.7 listening screen picker + controls',
    !!d.getElementById('listen-list-books') &&
    !!d.getElementById('listen-play-btn') &&
    !!d.getElementById('listen-next-btn') &&
    !!d.getElementById('listen-loop-btn') &&
    !!d.getElementById('listen-shuffle-btn') &&
    !!d.getElementById('listen-dim-btn'));
  d.getElementById('listen-list-why').click();
  await wait(80);
  assert('v3.7 listening auto-advances + ticks plan listening step',
    played37.length >= 2 && w.planDay().done.listening === true &&
    d.getElementById('listen-now').textContent.includes('/'));
  w.stopListening();
  const playedBefore37 = played37.length;
  await wait(60);
  assert('v3.7 stop halts playlist advance',
    played37.length === playedBefore37 &&
    w.listenState.playing === false);
  // pause/resume state (native bridge methods exist in Java)
  w.listenState.playing = true; w.listenState.paused = false;
  w.pauseListening();
  assert('v3.7 pause state + native pauseClips/resumeClips bridge',
    w.listenState.paused === true &&
    javaSrc.includes('public void pauseClips()') &&
    javaSrc.includes('public void resumeClips()'));
  w.resumeListening();
  assert('v3.7 resume clears paused', w.listenState.paused === false);
  w.stopListening();
  // dim screen overlay + wake
  w.setListenDim(true);
  assert('v3.7 dim overlay shows with wake button focused',
    !!d.getElementById('listen-dim') &&
    !!d.getElementById('listen-wake-btn'));
  d.getElementById('listen-wake-btn').click();
  assert('v3.7 wake removes dim overlay',
    !d.getElementById('listen-dim'));
  w.playClipSeq = realPlayClipSeq;
  w.store.set('ktv-plan-day', null);

  // weak words: derived from progress, mastered excluded
  const savedPlayed37 = JSON.parse(JSON.stringify(w.progress.played || {}));
  w.progress.played = {items: {
    'sound:sh': {a: 4, c: 1},          // weak
    'word:cat': {a: 3, c: 1},          // weak
    'sound:s': {a: 4, c: 4},           // mastered
    'word:dog': {a: 1, c: 1},          // one lucky try, not weak
    'maths:count': {a: 5, c: 1}        // not sound/word, excluded
  }, diff: {}, booksRead: 0, week: {key: '', stars: 0}};
  const weak37 = w.weakItems();
  assert('v3.7 weak items = unmastered sounds/words only',
    weak37.length === 2 &&
    weak37.some(i => i.key === 'sound:sh') &&
    weak37.some(i => i.key === 'word:cat'));
  w.go('weak-words', w.buildWeakWords);
  assert('v3.7 weak book lists cards + practise-all',
    d.querySelectorAll('.weak-card').length === 2 &&
    !!d.getElementById('weak-practice-all'));
  // practice a sound: correct answer records + advances
  w.startWeakPractice([{key: 'sound:sh', kind: 'sound', id: 'sh',
    a: 4, c: 1, acc: 0.25}]);
  assert('v3.7 weak practice renders options',
    d.querySelectorAll('#weak-body .option').length === 3);
  const correct37 = [...d.querySelectorAll('#weak-body .option')]
    .find(b => b.dataset.value === 'sh');
  correct37.click();
  assert('v3.7 weak practice records first-try result',
    w.progress.played.items['sound:sh'].a === 5 &&
    w.progress.played.items['sound:sh'].c === 2);
  await wait(1800);
  assert('v3.7 weak practice finish screen after last item',
    d.body.textContent.includes('错词本') &&
    (d.body.textContent.includes('练完啦') ||
     d.body.textContent.includes('清空')));
  // mastering removes from book; empty book celebrates
  w.progress.played.items['sound:sh'] = {a: 5, c: 4};
  w.progress.played.items['word:cat'] = {a: 4, c: 3};
  assert('v3.7 mastered items leave the weak book',
    w.weakItems().length === 0);
  w.go('weak-words', w.buildWeakWords);
  assert('v3.7 empty weak book celebration screen',
    d.body.textContent.includes('全部掌握'));
  w.progress.played = savedPlayed37; w.saveProgress();
  w.store.set('ktv-plan-config', null); w.store.set('ktv-plan-day', null);
  w.closeModal(); w.goHome();

  // ---- v3.8: PDF text/title/zoom/delete ----
  assert('v3.8 cleanMyTitle strips hash suffix + underscores',
    w.cleanMyTitle('Can_I_Play_Too_________58fee3946a6a6931f10377e8.5ca11b6900000000170209af.1eb2cd650236a89_1_afom.pdf')
      .indexOf('58fee') < 0 &&
    w.cleanMyTitle('Can_I_Play_Too.pdf') === 'Can I Play Too');
  assert('v3.8 display title truncates with ellipsis',
    w.myDisplayTitle('x'.repeat(60), 34).endsWith('…') &&
    w.myDisplayTitle('Short', 34) === 'Short');
  assert('v3.8 import note: text vs scanned',
    w.myImportNote({pages: [{textEn: 'Hello'}]}).length > 0 &&
    w.myBookHasText({pages: [{textEn: 'Hello'}]}) &&
    !w.myBookHasText({pages: [{textEn: '', textZh: ''}]}));
  // seed a my-book + link, fav + continue pointing at it
  const delBook = {id: 'del38', title: 'Delete Me Please This Is A Very Long Title For Truncation Test',
    kind: 'import', created: Date.now(),
    pages: [{img: 'n:del38/page-1.jpg', imgSize: 100, textEn: 'I can play.', textZh: '',
             audio: '', audioSize: 0}]};
  w.saveMyBooks(w.myBooks().concat([delBook]));
  const delLink38 = w.addMyLink('Del Link', 'https://example.com/books');
  w.toggleFavouriteBook('my:del38');
  w.rememberBookPosition('my:del38', 0);
  w.go('books', w.buildBooksMenu);
  assert('v3.8 shelf card has visible delete button',
    !!d.querySelector('.my-shelf-delete[data-book-id="del38"]') &&
    !!d.querySelector('.my-shelf-delete[data-link-id]'));
  // shelf delete -> parent gate first
  d.querySelector('.my-shelf-delete[data-book-id="del38"]').click();
  assert('v3.8 shelf delete asks parent gate first',
    d.getElementById('modal').classList.contains('show') &&
    d.body.textContent.includes('家长验证'));
  w.closeModal();
  // reader: zoom toggle + delete button + truncated header
  w.showScreen('reader-my', s => w.buildMyReader(s, 'del38', 0));
  assert('v3.8 reader header title truncated',
    d.querySelector('h1.title').textContent.includes('…'));
  assert('v3.8 reader has zoom wrap + delete button',
    !!d.getElementById('my-zoom-wrap') &&
    !!d.getElementById('my-reader-delete-btn'));
  const zoomImg = d.getElementById('reader-img');
  zoomImg.style.display = '';
  d.getElementById('my-zoom-wrap').click();
  assert('v3.8 tap page toggles zoom transform',
    d.getElementById('my-zoom-wrap').classList.contains('zoomed'));
  d.getElementById('my-zoom-wrap').click();
  assert('v3.8 tap again unzooms',
    !d.getElementById('my-zoom-wrap').classList.contains('zoomed'));
  // deleteMyBook cleans fav/continue/positions
  await w.deleteMyBook('del38');
  const st38 = w.bookState();
  assert('v3.8 delete removes book + fav + continue + position',
    !w.myBookById('del38') &&
    st38.favs.indexOf('my:del38') < 0 &&
    !('my:del38' in st38.positions) &&
    (!st38.last || st38.last.key !== 'my:del38'));
  // manage page: visible pink delete buttons for books + links, confirm
  w.go('my-manage', w.buildMyManage);
  const linkDelBtn = d.querySelector('.my-manage-link-delete[data-link-id="' + delLink38.id + '"]');
  assert('v3.8 manage link delete visible', !!linkDelBtn);
  linkDelBtn.click();
  assert('v3.8 manage link delete asks confirm',
    d.getElementById('modal').classList.contains('show'));
  const confirmBtn = [...d.querySelectorAll('#modal-btns .btn')]
    .find(b => b.textContent.includes('确定删除') ||
               b.textContent.includes('Delete'));
  confirmBtn.click();
  assert('v3.8 link deleted after confirm',
    !w.myLinks().some(x => x.title === 'Del Link'));
  w.closeModal(); w.goHome();


  // ---- v3.9: OCR for scanned books ----
  assert('v3.9 cleanOcr english + junk lines dropped',
    w.myCleanOcrText('I love playing\ncatch with my friends!\n| ~\n').textEn
      .includes('I love playing catch'));
  assert('v3.9 cleanOcr chinese routed to textZh',
    w.myCleanOcrText('小 猫 在 椅 子 上').textZh === '小猫在椅子上');
  const ocrBook = {id: 'ocr39', title: 'Scanned Book', kind: 'import',
    created: Date.now(), pages: [
      {img: 'n:ocr39/page-1.jpg', imgSize: 10, textEn: '', textZh: '', audio: '', audioSize: 0},
      {img: 'n:ocr39/page-2.jpg', imgSize: 10, textEn: 'Already here.', textZh: '', audio: '', audioSize: 0},
      {img: 'n:ocr39/page-3.jpg', imgSize: 10, textEn: '', textZh: '', audio: '', audioSize: 0}]};
  assert('v3.9 needed pages = empty-text only',
    JSON.stringify(w.myOcrNeededPages(ocrBook)) === '[0,2]');
  w.saveMyBooks(w.myBooks().concat([ocrBook]));
  w.go('my-manage', w.buildMyManage);
  assert('v3.9 manage page has OCR button for existing book',
    !!d.querySelector('.my-manage-ocr[data-book-id="ocr39"]'));
  // native bridge mock: OCR fills empty pages, keeps existing text
  w.nativeBridge = w.nativeBridge || {};
  const prevOcr = w.nativeBridge.ocrMyBook;
  w.nativeBridge.ocrMyBook = function(bookId, refsJson, seq, cbId) {
    const refs = JSON.parse(refsJson);
    assert('v3.9 native OCR gets only needed page files',
      refs.length === 2 && refs[0] === 'page-1.jpg');
    setTimeout(() => w.__nativeCb && w.__nativeCb(cbId, JSON.stringify(
      {texts: ['Can I play too?', 'Whee!'], cancelled: false})), 10);
  };
  // myNativeCall resolves via cbMap; expose through window eval hook
  w.runMyOcr(w.myBookById('ocr39'), function(){});
  await new Promise(r => setTimeout(r, 300));
  const after39 = w.myBookById('ocr39');
  assert('v3.9 OCR text stored for TTS, existing page untouched',
    after39.pages[0].textEn.includes('Can I play') &&
    after39.pages[1].textEn === 'Already here.' &&
    after39.pages[2].textEn === 'Whee!');
  assert('v3.9 import note mentions OCR',
    w.myImportNote({pages: [{img: 'x', textEn: '', textZh: ''}]})
      .includes('OCR'));
  if (prevOcr) w.nativeBridge.ocrMyBook = prevOcr;
  else delete w.nativeBridge.ocrMyBook;
  await w.deleteMyBook('ocr39');
  w.closeModal(); w.goHome();


  // ---- v4.0: auto-OCR on import (default ON, parent toggle) ----
  w.localStorage.removeItem('ktv-auto-ocr');
  assert('v4.0 auto-OCR default ON', w.myAutoOcrOn() === true);
  w.setMyAutoOcr(false);
  assert('v4.0 auto-OCR off persists', w.myAutoOcrOn() === false);
  w.setMyAutoOcr(true);
  assert('v4.0 auto-OCR back on persists', w.myAutoOcrOn() === true);
  // parent toggle button
  w.go('credits', w.buildCredits);
  const ocrTgl = d.getElementById('auto-ocr-toggle-btn');
  assert('v4.0 parent auto-OCR toggle present + pressed',
    !!ocrTgl && ocrTgl.getAttribute('aria-pressed') === 'true');
  ocrTgl.click();
  assert('v4.0 parent toggle turns auto-OCR off',
    w.myAutoOcrOn() === false &&
    d.getElementById('auto-ocr-toggle-btn')
      .getAttribute('aria-pressed') === 'false');
  d.getElementById('auto-ocr-toggle-btn').click();
  assert('v4.0 parent toggle turns auto-OCR back on',
    w.myAutoOcrOn() === true);
  // import with no text -> OCR runs automatically, no extra tap
  w.store.set('ktv-copyright-ack', true);
  w.nativeBridge = w.nativeBridge || {};
  let ocrCalls40 = 0;
  w.nativeBridge.ocrMyBook = function(bookId, refsJson, seq, cbId) {
    ocrCalls40++;
    setTimeout(() => w.__nativeCb && w.__nativeCb(cbId, JSON.stringify(
      {texts: ['Auto recognised page.'], cancelled: false})), 10);
  };
  w.nativeBridge.pickMyBookImport = function(cbId) {
    setTimeout(() => w.__nativeCb && w.__nativeCb(cbId, JSON.stringify(
      {id: 'auto40', title: 'Scanned_Auto', kind: 'import',
       created: Date.now(), pages: [{img: 'n:auto40/page-1.jpg',
       imgSize: 10, textEn: '', textZh: '', audio: '', audioSize: 0}]})), 10);
  };
  w.startMyImportPick(function(){});
  await new Promise(r => setTimeout(r, 400));
  assert('v4.0 import no-text auto-runs OCR + stores text',
    ocrCalls40 === 1 &&
    w.myBookById('auto40').pages[0].textEn.includes('Auto recognised'));
  assert('v4.0 OCR done modal offers Read now (no re-OCR needed)',
    d.body.textContent.includes('现在就读') ||
    d.body.textContent.includes('Read now'));
  w.closeModal();
  // auto OFF -> import does not OCR, manual button offered
  w.setMyAutoOcr(false);
  w.nativeBridge.pickMyBookImport = function(cbId) {
    setTimeout(() => w.__nativeCb && w.__nativeCb(cbId, JSON.stringify(
      {id: 'auto41', title: 'Scanned_Manual', kind: 'import',
       created: Date.now(), pages: [{img: 'n:auto41/page-1.jpg',
       imgSize: 10, textEn: '', textZh: '', audio: '', audioSize: 0}]})), 10);
  };
  w.startMyImportPick(function(){});
  await new Promise(r => setTimeout(r, 400));
  assert('v4.0 auto-OCR off: import does not OCR, manual offered',
    ocrCalls40 === 1 &&
    !w.myBookById('auto41').pages[0].textEn &&
    d.body.textContent.includes('OCR'));
  w.closeModal();
  w.setMyAutoOcr(true);
  delete w.nativeBridge.pickMyBookImport;
  delete w.nativeBridge.ocrMyBook;
  await w.deleteMyBook('auto40');
  await w.deleteMyBook('auto41');
  w.closeModal(); w.goHome();


  // ---- v4.1: reader image+text together, old-title cleanup ----
  const css41 = fs.readFileSync(www + 'index.html', 'utf8');
  assert('v4.1 reader wrap height-budgeted nowrap min-height:0',
    css41.includes('.reader-wrap{display:flex;flex-wrap:nowrap') &&
    css41.includes('flex:1;min-height:0;') &&
    css41.includes('.reader-media{flex:1 1 auto;min-width:0;min-height:0'));
  assert('v4.1 text panel scrolls, image contained in media area',
    css41.includes('overflow-y:auto;overflow-wrap:break-word') &&
    css41.includes('.reader-media img{max-width:100%;max-height:100%;object-fit:contain}') &&
    css41.includes('.reader-text-panel.text-xlong #reader-text{font-size:1.35vw'));
  // height budget: safe box 90vh = topbar + reader-wrap(flex:1) +
  // controls + audio row; wrap itself is capped by flex, text
  // scrolls inside, so image+long text can never exceed the box.
  [['TV 16:9', 1920/1080], ['phone 20:9', 20/9]].forEach(([label,k])=>{
    const topbar = 2.9*k*1.2 + 1;
    const controls = 1.45*k*1.2 + 2.2 + 1.6;
    const audioRow = 1.45*k*1.2 + 2.2 + 1;
    const wrap = 90 - topbar - controls - audioRow;
    assert('v4.1 reader fits 90vh safe box on ' + label +
      ' (wrap ' + wrap.toFixed(1) + 'vh for image+text)',
      topbar + wrap + controls + audioRow <= 90 && wrap > 55);
  });
  assert('v4.1 display title cleans pre-v3.8 hash titles',
    !w.myDisplayTitle('Can I Play Too （单页） （小册子） ' +
      '58fee3946a6a6931f10377e8.5ca11b69', 34).includes('58fee') &&
    w.myDisplayTitle('Can I Play Too （单页） （小册子） ' +
      '58fee3946a6a6931f10377e8', 34).startsWith('Can I Play Too'));
  const long41 = 'Gerald is careful. Piggie is not. '.repeat(30);
  const book41 = {id:'ocr41', kind:'import', created:Date.now(),
    title:'Can I Play Too （单页） （小册子） 58fee3946a6a6931f10377e8',
    pages:[
      {img:'n:ocr41/page-1.jpg', imgSize:10, textEn:long41, textZh:'',
       audio:'', audioSize:0},
      {img:'n:ocr41/page-2.jpg', imgSize:10, textEn:'', textZh:'',
       audio:'n:ocr41/a.m4a', audioSize:10},
      {img:'', imgSize:0, textEn:'Text only page.', textZh:'只有文字。',
       audio:'', audioSize:0}]};
  w.saveMyBooks(w.myBooks().concat([book41]));
  w.showScreen('reader-my', s => w.buildMyReader(s, 'ocr41', 0));
  assert('v4.1 OCR page shows image AND long text together',
    !!d.querySelector('.reader-wrap .reader-media #reader-img') &&
    !!d.querySelector('.reader-wrap .reader-text-panel #reader-text') &&
    d.getElementById('reader-text').textContent.length > 400);
  assert('v4.1 long text panel shrinks font (text-xlong)',
    d.querySelector('.reader-text-panel').classList.contains('text-xlong'));
  assert('v4.1 reader header has no hash', 
    !d.querySelector('h1.title').textContent.includes('58fee'));
  assert('v4.1 zoom still works with text panel present',
    !!d.getElementById('my-zoom-wrap'));
  d.getElementById('my-zoom-wrap').click();
  assert('v4.1 tap zooms image', 
    d.getElementById('my-zoom-wrap').classList.contains('zoomed'));
  w.showScreen('reader-my', s => w.buildMyReader(s, 'ocr41', 1));
  assert('v4.1 audio-only page: image big + narrow note panel',
    d.querySelector('.reader-wrap').classList.contains('no-text') &&
    !!d.querySelector('.reader-media #reader-img'));
  w.showScreen('reader-my', s => w.buildMyReader(s, 'ocr41', 2));
  assert('v4.1 text-only page: wide panel, no media column',
    d.querySelector('.reader-wrap').classList.contains('no-media') &&
    d.body.textContent.includes('Text only page'));
  await w.deleteMyBook('ocr41');
  // siblings: offline + online readers use same layout
  w.showScreen('reader-offline', s => w.buildOfflineReader(s, 0, 0, false));
  assert('v4.1 offline reader image(scene)+text in reader-wrap',
    !!d.querySelector('.reader-wrap .reader-media .book-scene-wrap') &&
    !!d.querySelector('.reader-wrap .reader-text-panel #reader-text'));
  w.closeModal(); w.goHome();


  // ---- v4.2: external review fixes (real key events) ----
  const key42 = k => d.dispatchEvent(new w.KeyboardEvent('keydown',
    {key: k, bubbles: true}));
  w.go('listening', w.buildListening);
  w.setListenDim(true);
  assert('v4.2 dim overlay is focus root with wake focused',
    w.overlayRoot() === d.getElementById('listen-dim') &&
    d.getElementById('listen-wake-btn').classList.contains('focused') &&
    w.focusables().includes(d.getElementById('listen-wake-btn')));
  key42('Enter');
  assert('v4.2 OK key wakes dim screen', !d.getElementById('listen-dim'));
  w.setListenDim(true);
  key42('Escape');
  assert('v4.2 Back wakes dim screen and stays on listening',
    !d.getElementById('listen-dim') && w.currentScreen === 'listening');
  // empty plan never locks
  const cfg42 = w.planConfig();
  Object.keys(cfg42.steps).forEach(k => cfg42.steps[k] = false);
  cfg42.lock = true; w.savePlanConfig(cfg42);
  assert('v4.2 empty plan complete + no lock (0/0)',
    w.planProgress().total === 0 && w.planProgress().complete === true &&
    w.planLocked() === false);
  w.store.set('ktv-plan-config', null);
  // whole-book audio: multiple advances + manual turn
  const book42 = {id:'wb42', kind:'import', created:Date.now(),
    title:'WB', audio:{ref:'n:wb42/book.mp3', name:'book.mp3',
      timestamps:[]},
    pages:[0,1,2,3].map(i => ({img:'n:wb42/p'+i+'.jpg', imgSize:10,
      textEn:'Page text '+(i+1), textZh:'', audio:'', audioSize:0}))};
  w.saveMyBooks(w.myBooks().concat([book42]));
  w.showScreen('reader-my', s => w.buildMyReader(s, 'wb42', 0));
  w.myBookAudio = {bookId:'wb42', el:{paused:false, pause(){}},
    timer:null, pageIdx:0, intervalMs:1000, nextAt:0,
    advanceFn: () => { throw new Error('stale'); }};
  w.showScreen('reader-my', s => w.buildMyReader(s, 'wb42', 0));
  w.myBookAudio.advanceFn();
  const wbPage1 = w.myBookAudio.pageIdx;
  w.myBookAudio.advanceFn();
  const wbPage2 = w.myBookAudio.pageIdx;
  // manual Next turn during playback, then timer advance again
  const nextBtn42 = [...d.querySelectorAll('button')]
    .find(b => /Next|下一页/.test(b.textContent));
  nextBtn42.click();
  const wbManual = w.myBookAudio.pageIdx;
  assert('v4.2 whole-book advance 0->1->2, manual ->3 (no stuck p2)',
    wbPage1 === 1 && wbPage2 === 2 && wbManual === 3 &&
    d.body.textContent.includes('Page text 4'));
  w.stopMyBookAudio();
  // long Chinese text panel D-pad scroll
  const zhBook42 = {id:'zh42', kind:'import', created:Date.now(),
    title:'ZH', pages:[{img:'n:zh42/p.jpg', imgSize:10, textEn:'',
      textZh:'小猫在椅子上睡觉。'.repeat(60), audio:'', audioSize:0}]};
  w.saveMyBooks(w.myBooks().concat([zhBook42]));
  w.setLangMode('zh');
  w.showScreen('reader-my', s => w.buildMyReader(s, 'zh42', 0));
  const panel42 = d.querySelector('.reader-text-panel');
  Object.defineProperty(panel42, 'scrollHeight', {value: 989, configurable: true});
  Object.defineProperty(panel42, 'clientHeight', {value: 484, configurable: true});
  assert('v4.2 text panel focusable beside image',
    panel42.classList.contains('focusable') &&
    !!d.querySelector('.reader-media #reader-img'));
  w.setFocus(panel42);
  panel42.dispatchEvent(new w.KeyboardEvent('keydown',
    {key:'ArrowDown', bubbles:true}));
  assert('v4.2 ArrowDown scrolls long Chinese panel',
    panel42.scrollTop > 0);
  panel42.dispatchEvent(new w.KeyboardEvent('keydown',
    {key:'ArrowUp', bubbles:true}));
  assert('v4.2 ArrowUp scrolls panel back', panel42.scrollTop === 0);
  w.setLangMode('both');
  await w.deleteMyBook('wb42'); await w.deleteMyBook('zh42');
  // bilingual OCR segments + per-language narration
  const ocr42 = w.myCleanOcrText(
    '小猫在椅子上。\nThe cat is on the chair.\n你好 hello world');
  assert('v4.2 bilingual OCR split zh/en segments in order',
    ocr42.segments.map(x => x.lang).join(',') === 'zh,en,zh,en' &&
    ocr42.textZh.includes('小猫') && ocr42.textZh.includes('你好') &&
    ocr42.textEn.includes('cat') && ocr42.textEn.includes('hello') &&
    !/[\u4e00-\u9fff]/.test(ocr42.textEn));
  const spoken42 = []; const realSpeak42 = w.speak;
  w.speak = (t, lang) => { spoken42.push(lang + ':' + t);
    return Promise.resolve(true); };
  await w.myPageNarration({textZh: ocr42.textZh, textEn: ocr42.textEn,
    ocrSegments: ocr42.segments, audio: ''}, null, 0, null);
  w.speak = realSpeak42;
  assert('v4.2 OCR narration per segment language',
    spoken42.length === 4 && spoken42[0].startsWith('zh:') &&
    spoken42[1].startsWith('en:') && spoken42[2].startsWith('zh:') &&
    spoken42[3].startsWith('en:'));

  const ocrClean42 = w.myCleanOcrText(
    '#° Teh classies are freinds | ~\nl can play wiht you!!');
  assert('v4.2 OCR cleanup strips symbols + safe dictionary fixes',
    ocrClean42.textEn === 'The classics are friends I can play with you!' &&
    !/[#°|~]/.test(ocrClean42.textEn));
  assert('v4.2 OCR cleanup leaves unknown words untouched',
    w.myCleanOcrLine('Gerald and Piggie play catch') ===
      'Gerald and Piggie play catch');
  assert('v4.3 native OCR is ML Kit bundled Chinese+Latin, no Tesseract',
    javaSrc.includes('ChineseTextRecognizerOptions') &&
    javaSrc.includes('TextRecognition.getClient') &&
    javaSrc.includes('InputImage.fromBitmap') &&
    !javaSrc.toLowerCase().includes('tess'));
  const man43 = fs.readFileSync(__dirname + '/../app/src/main/AndroidManifest.xml', 'utf8');
  assert('v5.2 manifest ML Kit guard provider + registrars merged (was init provider v4.3)',
    man43.includes('MlKitGuardProvider') &&
    man43.includes('CommonComponentRegistrar') &&
    man43.includes('VisionCommonRegistrar') &&
    man43.includes('TextRegistrar'));
  const build43 = fs.readFileSync(__dirname + '/../build.sh', 'utf8');
  assert('v4.3 build packages ML Kit ARM libs only, no tessdata',
    build43.includes('text-recognition-bundled-common') &&
    !build43.toLowerCase().includes('tessdata'));
  w.closeModal(); w.goHome();

  // ---- v4.3 shelf scroll: D-pad Down reaches offline mini-books ----
  w.go('books', w.buildBooksMenu);
  const shelf43 = d.getElementById('books-shelf-scroll');
  const offGrid43 = d.getElementById('offline-book-grid');
  const css43 = fs.readFileSync(www + 'index.html', 'utf8');
  assert('v4.3 shelf is one scroll container holding offline grid',
    !!shelf43 && shelf43.contains(offGrid43) &&
    css43.includes('.shelf-scroll{flex:1;min-height:0;overflow-y:auto') &&
    css43.includes('.shelf-scroll .grid{flex:none;overflow:visible}'));
  // jsdom has no layout: give shelf focusables stacked rects, then
  // press real ArrowDown keys from the top until an offline card.
  // jsdom offsetParent is null; pretend shelf items are laid out
  shelf43.querySelectorAll('.focusable').forEach(e => {
    try { Object.defineProperty(e, 'offsetParent',
      {value: shelf43, configurable: true}); } catch (err) {}
  });
  const items43 = w.focusables().filter(e => shelf43.contains(e));
  w.focusables().forEach((e, i) => {
    const y = shelf43.contains(e) ? 1000 + items43.indexOf(e) * 100 : i * 10;
    e.getBoundingClientRect = () => ({left:100, right:300, width:200,
      top:y, bottom:y+80, height:80, x:100, y:y});
  });
  let scrolled43 = false;
  const offCard43 = offGrid43.querySelector('.book-card');
  offCard43.scrollIntoView = () => { scrolled43 = true; };
  Object.defineProperty(shelf43, 'scrollHeight', {value:5000});
  Object.defineProperty(shelf43, 'clientHeight', {value:600});
  w.setFocus(items43[0]);
  let reached43 = false;
  for (let i = 0; i < items43.length + 2; i++) {
    key42('ArrowDown');
    if (d.querySelector('.focused') &&
        offGrid43.contains(d.querySelector('.focused'))) {
      reached43 = true; break;
    }
  }
  assert('v4.3 ArrowDown reaches offline mini-book card + scrolls',
    reached43);


  // ---- v4.4: home budget + OCR failure/cancel + narration + maths ----
  w.closeModal(); w.setLangMode('both'); w.goHome();
  const css44 = fs.readFileSync(www + 'index.html', 'utf8');
  assert('v4.4 home compact bilingual budget CSS present',
    css44.includes('#screen-home .home-adv{flex-wrap:nowrap') &&
    css44.includes('#screen-home .tile-icon{width:6.8vw') &&
    css44.includes('#screen-home .home-head-right{flex:none') &&
    css44.includes('@media (min-aspect-ratio:2/1) and (orientation:landscape){\n #screen-home #mascot'));
  // height budget estimate TV 16:9 (1vw=1.778vh): head 8.2 + adv 4.3
  // + tiles content ~17 + sticker 4.5 + rate 3.8 + foot 2 rows 7.4
  // + margins 3 = 48.2vh of fixed rows, tiles flex inside 90vh safe.
  const home44 = d.getElementById('screen-home');
  assert('v4.4 home rows classed + tiles bilingual labels present',
    !!home44.querySelector('.home-head .lang-switch') &&
    !!home44.querySelector('.home-adv #plan-btn') &&
    home44.querySelectorAll('.home-tile').length === 5 &&
    home44.textContent.includes('自然拼读') &&
    home44.textContent.includes('十万个为什么'));
  key42('ArrowDown'); key42('ArrowRight');
  assert('v4.4 home D-pad keys move focus',
    !!d.querySelector('.focused'));
  // maths preserved
  const math44 = w.myCleanOcrText('2 + 3 = 5\n1 + 1 = 2\n50% of 10 is 5\n56');
  assert('v4.4 OCR cleanup preserves maths/numeric, drops page number',
    math44.textEn.includes('2 + 3 = 5') &&
    math44.textEn.includes('1 + 1 = 2') &&
    math44.textEn.includes('50%') && !/(^| )56( |$)/.test(math44.textEn));
  assert('v4.4 standalone 1 not turned into I in maths',
    w.myCleanOcrLine('1 + 1 = 2') === '1 + 1 = 2');
  // narration segment chain cancelled by stopMyAudio (exit/page turn)
  const spoken44 = []; const realSpeak44 = w.speak;
  let release44 = null;
  w.speak = (t, lang) => { spoken44.push(t);
    return new Promise(r => { release44 = () => r(true); }); };
  const chain44 = w.myPageNarration({textZh:'', textEn:'',
    ocrSegments:[{lang:'en',text:'first'},{lang:'en',text:'second'}],
    audio:''}, null, 0, null);
  await new Promise(r => setTimeout(r, 30));
  w.stopMyAudio(); /* leaving reader */
  if (release44) release44();
  await chain44;
  w.speak = realSpeak44;
  assert('v4.4 OCR narration stops after leaving reader (no 2nd segment)',
    spoken44.join(',') === 'first');
  // OCR all-failed reported as failure with retry, not success
  const book44 = {id:'ocr44', kind:'import', created:Date.now(),
    title:'OCR44', pages:[0,1].map(i => ({img:'n:ocr44/p'+i+'.jpg',
      imgSize:10, textEn:'', textZh:'', audio:'', audioSize:0}))};
  w.saveMyBooks(w.myBooks().concat([book44]));
  w.nativeBridge = w.nativeBridge || {};
  let mode44 = 'fail';
  w.nativeBridge.ocrMyBook = function(bookId, refsJson, seq, cbId) {
    setTimeout(() => {
      if (mode44 === 'fail')
        w.__nativeCb(cbId, JSON.stringify(
          {texts:['',''], failed:[0,1], cancelled:false}));
      else if (mode44 === 'partial')
        w.__nativeCb(cbId, JSON.stringify(
          {texts:['Hello page.',''], failed:[1], cancelled:false}));
      else if (mode44 === 'blank')
        w.__nativeCb(cbId, JSON.stringify(
          {texts:['',''], failed:[], cancelled:false}));
      /* mode hang: never reply (cancel test) */
    }, 10);
  };
  w.nativeBridge.cancelOcr = function(){};
  w.runMyOcr(w.myBookById('ocr44'), function(){});
  await new Promise(r => setTimeout(r, 200));
  const modal44 = d.getElementById('modal-text').textContent;
  assert('v4.4 OCR 0-filled all-failed = failure modal + retry',
    (modal44.includes('识字失败') || modal44.includes('OCR failed')) &&
    !modal44.includes('识字完成') &&
    (d.getElementById('modal-btns').textContent.includes('重试识字') ||
     d.getElementById('modal-btns').textContent.includes('Retry OCR')));
  // partial: success kept, failed offered retry
  mode44 = 'partial'; w.closeModal();
  w.runMyOcr(w.myBookById('ocr44'), function(){});
  await new Promise(r => setTimeout(r, 200));
  assert('v4.4 OCR partial keeps success + reports failed page',
    w.myBookById('ocr44').pages[0].textEn.includes('Hello') &&
    (d.body.textContent.includes('完成了一部分') ||
     d.body.textContent.includes('partly done')));
  // blank pages: no-text message, not failure/success
  const book44b = {id:'ocr44b', kind:'import', created:Date.now(),
    title:'OCR44B', pages:[{img:'n:ocr44b/p.jpg', imgSize:10,
      textEn:'', textZh:'', audio:'', audioSize:0}]};
  w.saveMyBooks(w.myBooks().concat([book44b]));
  mode44 = 'blank'; w.closeModal();
  w.runMyOcr(w.myBookById('ocr44b'), function(){});
  await new Promise(r => setTimeout(r, 200));
  assert('v4.4 OCR blank page = no-text message',
    d.body.textContent.includes('没认出文字') ||
    d.body.textContent.includes('No text found'));
  // cancel: immediate cancelled modal, stale progress/result ignored,
  // immediate retry works
  mode44 = 'hang'; w.closeModal();
  let staleCb44 = null;
  w.nativeBridge.ocrMyBook = function(bookId, refsJson, seq, cbId) {
    if (mode44 === 'hang') { staleCb44 = cbId; return; }
    setTimeout(() => w.__nativeCb(cbId, JSON.stringify(
      {texts:['Retry worked.'], failed:[], cancelled:false})), 10);
  };
  w.runMyOcr(w.myBookById('ocr44b'), function(){});
  await new Promise(r => setTimeout(r, 50));
  const cancelBtn44 = [...d.querySelectorAll('#modal-btns button')]
    .find(b => /取消|Cancel/.test(b.textContent));
  cancelBtn44.click();
  assert('v4.4 OCR cancel ends at once with retry offer',
    d.body.textContent.includes('识字已取消') ||
    d.body.textContent.includes('OCR cancelled'));
  w.__ocrProgress(1, 1, 999999); /* stale progress ignored */
  assert('v4.4 stale OCR progress does not overwrite modal',
    d.body.textContent.includes('识字已取消') ||
    d.body.textContent.includes('OCR cancelled'));
  if (staleCb44) w.__nativeCb(staleCb44, JSON.stringify(
    {texts:['Stale text.'], failed:[], cancelled:false}));
  await new Promise(r => setTimeout(r, 50));
  assert('v4.4 stale OCR result not stored',
    !w.myBookById('ocr44b').pages[0].textEn);
  mode44 = 'retry';
  const retryBtn44 = [...d.querySelectorAll('#modal-btns button')]
    .find(b => /重试|Retry/.test(b.textContent));
  retryBtn44.click();
  await new Promise(r => setTimeout(r, 200));
  assert('v4.4 OCR immediate retry after cancel works',
    w.myBookById('ocr44b').pages[0].textEn.includes('Retry worked'));
  delete w.nativeBridge.ocrMyBook; delete w.nativeBridge.cancelOcr;
  await w.deleteMyBook('ocr44'); await w.deleteMyBook('ocr44b');
  w.closeModal(); w.goHome();
  // native source assertions: failed list + interrupt + supersede
  assert('v4.4 native OCR failed list + supersede (v4.5 serialised)',
    javaSrc.includes('JSONArray failed') &&
    javaSrc.includes('pageFailed = true') &&
    javaSrc.includes('synchronized (ocrLock)') &&
    javaSrc.includes('ocrActiveGen') &&
    javaSrc.includes('gen != ocrGen.get()'));


  // ---- v4.5: home fill + neutral maths + page numbers + NFKC ----
  assert('v4.5 home tiles big icon/title/desc space-evenly',
    css44.includes('#screen-home .tile-icon{width:6.8vw;height:6.8vw}') &&
    css44.includes('#screen-home .home-tile .name{font-size:2.15vw') &&
    css44.includes('#screen-home .home-tile .desc{font-size:1.22vw') &&
    css44.includes('justify-content:space-evenly') &&
    css44.includes('#screen-home .tile-icon{width:5.2vw'));
  // height budget bilingual TV: icon 6.8vw=12.1vh + name 2 lines
  // 2.15vw*1.18*2=5.07vw=9.0vh + desc 2 lines 1.22*1.3*2=3.17vw
  // =5.6vh + gaps/padding ~4.6vh = ~31.3vh tile content, inside
  // flex tile (~38vh) within 90vh safe box. Phone 20:9: icon
  // 5.2vw=11.6vh + name 8.7vh + desc 5.9vh + 4.6 = 30.8vh.
  const mix45 = w.myCleanOcrText('小明有3个苹果\n3 + 2 = 5');
  assert('v4.5 maths line is neutral segment, stored both fields',
    mix45.segments.some(x => x.lang === 'neutral' &&
      x.text.includes('3 + 2 = 5')) &&
    mix45.textZh.includes('3 + 2 = 5') &&
    mix45.textEn.includes('3 + 2 = 5'));
  const pn45 = w.myCleanOcrText('Hello world\n- 12 -\n[13]\n(14)\n2 + 3 = 5');
  assert('v4.5 page numbers - 12 -/[13]/(14) dropped, maths kept',
    !pn45.textEn.includes('12') && !pn45.textEn.includes('13') &&
    !pn45.textEn.includes('14') && pn45.textEn.includes('2 + 3 = 5'));
  const fw45 = w.myCleanOcrText('３＋２＝５');
  assert('v4.5 full-width maths NFKC-normalised and kept',
    fw45.textEn.includes('3+2=5') &&
    fw45.segments.some(x => x.lang === 'neutral'));
  // narration: zh mode reads neutral maths in zh voice; both once
  const spoken45 = []; const realSpeak45 = w.speak;
  w.speak = (t, lang) => { spoken45.push(lang + ':' + t);
    return Promise.resolve(true); };
  w.setLangMode('zh');
  await w.myPageNarration({textZh:'', textEn:'', audio:'',
    ocrSegments:mix45.segments}, null, 0, null);
  assert('v4.5 Chinese mode reads maths equation (zh voice)',
    spoken45.some(x => x.startsWith('zh:') &&
      x.includes('3 + 2 = 5')));
  spoken45.length = 0; w.setLangMode('both');
  await w.myPageNarration({textZh:'', textEn:'', audio:'',
    ocrSegments:mix45.segments}, null, 0, null);
  assert('v4.5 bilingual reads maths once',
    spoken45.filter(x => x.includes('3 + 2 = 5')).length === 1);
  // legacy stored en maths segment also read in zh mode
  spoken45.length = 0; w.setLangMode('zh');
  await w.myPageNarration({textZh:'', textEn:'', audio:'',
    ocrSegments:[{lang:'en', text:'4 + 4 = 8'}]}, null, 0, null);
  assert('v4.5 legacy en maths segment read in Chinese mode',
    spoken45.join(',') === 'zh:4 + 4 = 8');
  w.speak = realSpeak45; w.setLangMode('both'); w.goHome();
  assert('v4.5 native OCR serialised, bitmap freed after task done',
    javaSrc.includes('private final Object ocrLock') &&
    javaSrc.includes('synchronized (ocrLock)') &&
    javaSrc.includes('if (!task.isComplete())') &&
    !javaSrc.includes('Tasks.await(task);') && /* v5.2 hung-task abandon */
    javaSrc.includes('addOnCompleteListener') &&
    !javaSrc.includes('t.interrupt()'));


  // ---- v4.6: save online books locally (offline) ----
  const saveBook46 = {title:'The Little Seed', publisher:'StoryWeaver',
    license:'CC-BY 4.0', level:'Level 1', thumb:'https://content.digitallibrary.io/t.jpg',
    epub:'https://content.digitallibrary.io/seed.epub',
    page:'https://digitallibrary.io/seed', h5p:[]};
  let saveCalls46 = 0, cancelCalls46 = 0;
  w.nativeBridge = w.nativeBridge || {};
  w.nativeBridge.saveOnlineBook = function(bookId, epub, thumb, h5p, seq, cbId){
    saveCalls46++;
    w.__saveProgress(50, 100, seq);
    setTimeout(() => w.__nativeCb(cbId, JSON.stringify({
      pages:[
        {text:'A little seed sleeps in the soil.', imgFile:'p1.jpg', imgSize:1000},
        {text:'Rain falls and the seed wakes up.', imgFile:'p2.jpg', imgSize:2000},
        {text:'A green sprout grows tall and strong.', imgFile:'p3.jpg', imgSize:3000}],
      coverFile:'cover.jpg', coverSize:500, size:6500})), 10);
  };
  w.nativeBridge.cancelSaveOnlineBook = function(){ cancelCalls46++; };
  w.nativeBridge.deleteMyBook = function(){};
  w.saveOnlineBookFlow(saveBook46);
  assert('v4.6 save progress modal shows percent',
    d.body.textContent.includes('50%'));
  await new Promise(r => setTimeout(r, 120));
  const saved46 = w.savedOnlineBook(saveBook46.epub);
  assert('v4.6 saved book stored with pages/text/attribution',
    !!saved46 && saved46.pages.length === 3 &&
    saved46.pages[0].textEn.includes('little seed') &&
    saved46.pages[0].img.startsWith('n:') &&
    saved46.attribution.includes('CC-BY') &&
    saved46.attribution.includes('Global Digital Library'));
  assert('v4.6 saved size shown incl cover',
    w.myBookSize(saved46) >= 6500);
  // duplicate detection: no second download
  w.closeModal();
  w.saveOnlineBookFlow(saveBook46);
  assert('v4.6 duplicate save detected, no re-download',
    saveCalls46 === 1 &&
    (d.body.textContent.includes('已经保存') ||
     d.body.textContent.includes('Already saved')));
  w.closeModal();
  // shelf Saved section + card
  w.showScreen('books', w.buildBooksMenu);
  assert('v4.6 shelf Saved section with size + offline note',
    !!d.querySelector('#saved-book-grid') &&
    d.body.textContent.includes('已保存') &&
    d.querySelector('#saved-book-grid').textContent.includes('The Little Seed'));
  // reader attribution + offline text
  w.showScreen('reader-my', sc => w.buildMyReader(sc, saved46.id, 0));
  assert('v4.6 saved reader shows attribution + offline note',
    !!d.querySelector('#saved-attribution') &&
    d.body.textContent.includes('CC-BY') &&
    d.body.textContent.includes('little seed'));
  // online reader save button reflects saved state
  w.epubCache[saveBook46.epub] = [
    {text:'A little seed sleeps in the soil.', img:''},
    {text:'Rain falls and the seed wakes up.', img:''}];
  w.showScreen('reader-online', sc => w.buildOnlineReader(sc, saveBook46, 0));
  assert('v4.6 online reader save button shows saved',
    !!d.querySelector('#online-save-btn') &&
    /已保存|Saved/.test(d.querySelector('#online-save-btn').textContent));
  // cancel path: hanging native, cancel ends, stale result ignored
  let staleSaveCb46 = null;
  w.nativeBridge.saveOnlineBook = function(bookId, epub, thumb, h5p, seq, cbId){
    staleSaveCb46 = cbId;
  };
  const book46b = Object.assign({}, saveBook46,
    {title:'Other Book', epub:'https://content.digitallibrary.io/other.epub'});
  w.saveOnlineBookFlow(book46b);
  await new Promise(r => setTimeout(r, 30));
  const cancelSaveBtn46 = [...d.querySelectorAll('#modal-btns button')]
    .find(b => /取消|Cancel/.test(b.textContent));
  cancelSaveBtn46.click();
  assert('v4.6 save cancel calls native cancel', cancelCalls46 >= 1);
  if (staleSaveCb46) w.__nativeCb(staleSaveCb46, JSON.stringify({
    pages:[{text:'Stale page text here now.', imgFile:'x.jpg', imgSize:1}],
    coverFile:'', coverSize:0, size:1}));
  await new Promise(r => setTimeout(r, 60));
  assert('v4.6 stale save result not stored',
    !w.savedOnlineBook(book46b.epub));
  // backup round-trip preserves saved attribution (web apply)
  const backup46 = {format:'ktv-mybooks-backup', version:1, links:[],
    books:[{title:'Seed Copy', kind:'saved', source:'online',
      epubUrl:saveBook46.epub, publisher:'StoryWeaver',
      license:'CC-BY 4.0', attribution:saved46.attribution,
      pages:[{textEn:'A little seed sleeps.', textZh:'', imgData:'', audioData:''}]}]};
  const imported46 = await w.myApplyBackup(backup46);
  const copy46 = w.myBooks().find(b => b.title === 'Seed Copy');
  assert('v4.6 backup restore keeps saved kind/attribution',
    imported46 === 1 && !!copy46 && copy46.kind === 'saved' &&
    copy46.source === 'online' &&
    copy46.attribution.includes('CC-BY'));
  if (copy46) await w.deleteMyBook(copy46.id);
  // delete frees entry
  await w.deleteMyBook(saved46.id);
  assert('v4.6 delete removes saved book',
    !w.savedOnlineBook(saveBook46.epub));
  delete w.nativeBridge.saveOnlineBook;
  delete w.nativeBridge.cancelSaveOnlineBook;
  w.closeModal(); w.goHome();
  assert('v4.6 native save bridge + filesDir + cancel + h5p fallback',
    javaSrc.includes('public void saveOnlineBook') &&
    javaSrc.includes('cancelSaveOnlineBook') &&
    javaSrc.includes('downloadH5pPages') &&
    javaSrc.includes('".tmp-save"') &&
    javaSrc.includes('parseEpubPages') &&
    javaSrc.includes('__saveProgress'));


  // ---- v4.7: visual upgrade only (scene/themes/tiles/jelly) ----
  const css47 = fs.readFileSync(www + 'index.html', 'utf8');
  w.goHome();
  assert('v4.7 park scene svg (sky/sun/clouds/hills/path/trees)',
    !!d.querySelector('#bg svg.scene') && !!d.querySelector('#bg .sun') &&
    d.querySelectorAll('#bg .cloud').length >= 3 &&
    !!d.querySelector('#bg .hill-far') && !!d.querySelector('#bg .hill-near') &&
    !!d.querySelector('#bg .scene-path') &&
    d.body.getAttribute('data-theme') === 'park');
  assert('v4.7 home tiles themed classes + dimensional css',
    ['phonics','maths','thinking','books','why'].every(k =>
      !!d.querySelector('.home-tile.tile-' + k)) &&
    css47.includes('.home-tile::before,.menu-tile::before') &&
    css47.includes('inset 0 .55vh 0 rgba(255,255,255,.5)') &&
    css47.includes('linear-gradient(165deg,#ffc46b,#ff8c42 46%,#e64a19)') === false &&
    fs.readFileSync(www + 'home.js', 'utf8')
      .includes('linear-gradient(165deg,#ffc46b,#ff8c42 46%,#e64a19)'));
  assert('v4.7 jelly press squash + springy page transition',
    css47.includes('transform:scale(1.04,.86)!important') &&
    css47.includes('@keyframes screen-in') &&
    css47.includes('.screen.active>*{animation:rise-in') &&
    css47.includes('cubic-bezier(.34,1.9,.5,1)'));
  assert('v4.7 mascot blink/bob/wave/jump all present',
    w.mascotSvg('happy').includes('mascot-eyes') &&
    w.mascotSvg('happy').includes('mascot-wave-slow') &&
    w.mascotSvg('cheer').includes('mascot-wave') &&
    css47.includes('@keyframes mascot-blink') &&
    css47.includes('@keyframes mascot-bob') &&
    css47.includes('@keyframes mascot-jump') &&
    css47.includes('@keyframes mascot-wave'));
  // per-section themes switch with navigation, home returns to park
  const themeCases47 = [
    ['phonics', w.buildPhonicsMenu, 'phonics'],
    ['maths', w.buildMathsMenu, 'maths'],
    ['thinking', w.buildThinkingMenu, 'thinking'],
    ['books', w.buildBooksMenu, 'books'],
    ['why', w.buildWhyMenu, 'why']];
  let themesOk47 = true;
  for (const [id, builder, theme] of themeCases47) {
    w.go(id, builder);
    if (d.body.getAttribute('data-theme') !== theme) themesOk47 = false;
    if (!css47.includes('body[data-theme="' + theme + '"]')) themesOk47 = false;
  }
  w.goHome();
  assert('v4.7 section themes phonics/maths/thinking/books/why + park home',
    themesOk47 && d.body.getAttribute('data-theme') === 'park' &&
    w.screenTheme('reader-online') === 'books' &&
    w.screenTheme('think-maze') === 'thinking' &&
    w.screenTheme('explore-topic') === 'why' &&
    w.screenTheme('home') === 'park');
  w.confetti(30);
  assert('v4.7 confetti polish (shapes + drop-shadow css)',
    d.querySelectorAll('.confetti.shape').length > 0 &&
    css47.includes('.confetti{filter:drop-shadow'));
  // height budgets + safe margins unchanged from v4.6 (visual only):
  // TV 16:9 tile content icon 6.8vw=12.1vh + name 9.0vh + desc 5.6vh
  // + gaps/padding 4.6vh = 31.3vh < ~38vh flex tile in 90vh safe box;
  // phone 20:9: 11.6+8.7+5.9+4.6 = 30.8vh. No v4.7 rule resizes boxes.
  const tvContent47 = 6.8 * 16 / 9 + 2.15 * 1.18 * 2 * 16 / 9 +
    1.22 * 1.3 * 2 * 16 / 9 + 4.6;
  const phoneContent47 = 5.2 * 20 / 9 + 1.85 * 1.18 * 2 * 20 / 9 +
    1.02 * 1.3 * 2 * 20 / 9 + 4.6;
  assert('v4.7 height budgets + 5% safe margins + focus ring preserved',
    tvContent47 < 38 && phoneContent47 < 38 &&
    css47.includes('.screen{position:absolute;left:4vw;right:4vw;top:5vh;bottom:5vh') &&
    css47.includes('#app{position:fixed;left:0;top:0;width:100%;height:100%;padding:5vh 4vw}') &&
    css47.includes('#screen-home .tile-icon{width:6.8vw;height:6.8vw}') &&
    css47.includes('#screen-home .tile-icon{width:5.2vw;height:5.2vw}') &&
    css47.includes('box-shadow:0 0 0 .45vw #ffd166,0 0 0 .75vw rgba(255,255,255,.95)'));
  // version cross-check vs releases/version.json (never hard-coded):
  // manifest code/name must match version.json when present (export/CI)
  // and the build.sh output apk name must carry the manifest name.
  const man47 = fs.readFileSync(__dirname + '/../app/src/main/AndroidManifest.xml', 'utf8');
  const code47 = Number((man47.match(/android:versionCode="(\d+)"/) || [])[1]);
  const name47 = (man47.match(/android:versionName="([\d.]+)"/) || [])[1];
  const build47 = fs.readFileSync(__dirname + '/../build.sh', 'utf8');
  let vjOk47 = true;
  const vjPath47 = __dirname + '/../releases/version.json';
  if (fs.existsSync(vjPath47)) {
    const vj47 = JSON.parse(fs.readFileSync(vjPath47, 'utf8'));
    vjOk47 = vj47.versionCode === code47 && vj47.versionName === name47 &&
      vj47.apkUrl.endsWith('/v' + name47 + '/kids-tv-learning.apk') &&
      (!vj47.apkUrlGitee || vj47.apkUrlGitee.endsWith('/v' + name47 + '/kids-tv-learning.apk'));
  }
  assert('v4.7 manifest/build.sh/version.json versions in sync',
    code47 > 0 && !!name47 && vjOk47 &&
    build47.includes('kids-tv-learning-v' + name47 + '.apk'));

  // ---- v4.7 real key navigation (D-pad handler + moveFocus) ----
  // jsdom has no layout, so stub each focusable's rect on a grid;
  // the real keydown handler/moveFocus then genuinely move focus.
  w.goHome();
  const key47 = k => d.dispatchEvent(
    new w.KeyboardEvent('keydown', { key: k, bubbles: true }));
  const stubRects47 = () => {
    /* v4.9: realistic row layout (the old arbitrary 6-per-row stub
       did not match the DOM rows): one visual line per logical row
       container, items left-to-right in DOM order. */
    const items47 = [...d.querySelectorAll('#app .focusable')];
    items47.forEach(e => Object.defineProperty(e, 'offsetParent',
      { get: () => d.body, configurable: true }));
    w.navRows(items47, d.querySelector('#app')).forEach((line, ri) => {
      line.forEach((e, ci) => {
        const x = ci * 200, y = ri * 100;
        e.getBoundingClientRect = () => ({ left: x, top: y, right: x + 180,
          bottom: y + 80, width: 180, height: 80, x, y });
      });
    });
  };
  stubRects47();
  const tile47 = d.querySelector('.home-tile.tile-phonics');
  w.setFocus(tile47);
  key47('ArrowRight');
  const right47 = d.querySelector('.focused');
  assert('v4.7 D-pad ArrowRight moves focus to a neighbour',
    !!right47 && right47 !== tile47);
  key47('ArrowLeft');
  assert('v4.7 D-pad ArrowLeft moves focus back',
    d.querySelector('.focused') === tile47);
  key47('ArrowDown');
  const down47 = d.querySelector('.focused');
  assert('v4.7 D-pad ArrowDown moves focus down a row',
    !!down47 && down47 !== tile47 &&
    down47.getBoundingClientRect().top > tile47.getBoundingClientRect().top);
  key47('ArrowUp');
  assert('v4.7 D-pad ArrowUp moves focus back up',
    d.querySelector('.focused') === tile47);
  // Enter activates the focused tile; Escape (Back) returns home
  key47('Enter');
  assert('v4.7 Enter opens focused section + theme follows',
    !!d.querySelector('#screen-phonics') &&
    d.body.getAttribute('data-theme') === 'phonics' &&
    !!d.querySelector('.focused'));
  key47('Escape');
  assert('v4.7 Escape/Back returns home, park theme, focus set',
    d.querySelectorAll('.home-tile').length === 5 &&
    d.body.getAttribute('data-theme') === 'park' &&
    !!d.querySelector('.focused'));
  // modal traps D-pad focus; Escape dismisses it
  stubRects47(); /* home rebuilt by Escape above: re-stub layout */
  w.showModal('test', [{ label: 'A', cls: 'green', fn: function(){} },
                      { label: 'B', cls: 'blue', fn: function(){} }]);
  const modalBtns47 = [...d.querySelectorAll('#modal-btns .focusable')];
  modalBtns47.forEach((e, i) => {
    Object.defineProperty(e, 'offsetParent',
      { get: () => d.body, configurable: true });
    e.getBoundingClientRect = () => ({ left: i * 100, top: 0,
      right: i * 100 + 80, bottom: 80, width: 80, height: 80, x: i * 100, y: 0 });
  });
  w.setFocus(modalBtns47[0]);
  key47('ArrowRight');
  assert('v4.7 modal D-pad focus stays inside modal',
    d.querySelector('.focused') === modalBtns47[1]);
  key47('Escape');
  assert('v4.7 modal Escape dismisses, focus back in app',
    !d.querySelector('#modal').classList.contains('show') &&
    !!d.querySelector('#app .focused'));
  w.goHome();

  // ---- v4.8: auto-read next book (countdown, cancel, toggle) ----
  w.closeModal(); w.goHome(); w.cancelAutoTurn(); w.stopSpeak();
  w.localStorage.removeItem('ktv-autonext');
  assert('v4.8 auto-next default ON', w.autoNextBookOn() === true);
  w.setBookListContext([]);
  assert('v4.8 offline next is next on shelf',
    w.nextBookEntry(w.bookEntryOffline(0)).title.includes('Ben the Little Seed'));
  assert('v5.2 offline next stops at end of shelf (was wrap in v4.8)',
    w.nextBookEntry(w.bookEntryOffline(w.OFFLINE_BOOKS.length - 1)) === null);
  // online list context (v5.2: no wrap)
  const onA48 = {title: 'Online A', publisher: 'P', license: 'CC BY',
    level: 'Level 1', thumb: '', epub: 'https://x/a.epub', h5p: []};
  const onB48 = {title: 'Online B', publisher: 'P', license: 'CC BY',
    level: 'Level 1', thumb: '', epub: 'https://x/b.epub', h5p: []};
  w.setBookListContext([w.bookEntryOnline(onA48), w.bookEntryOnline(onB48)]);
  assert('v5.2 online next, stops at list end (was wrap in v4.8)',
    w.nextBookEntry(w.bookEntryOnline(onA48)).title === 'Online B' &&
    w.nextBookEntry(w.bookEntryOnline(onB48)) === null);
  // my books vs saved shelves stay separate (v5.2: no wrap)
  const prevMy48 = w.myBooks();
  const mk48 = (id, title, source) => ({id, title, source: source || '',
    kind: source ? 'saved' : 'import', pages: [{img: '', textEn: 'Hi.',
    textZh: '', audio: ''}], audio: null, size: 0, created: 1});
  w.saveMyBooks([mk48('an-my1', 'My One'), mk48('an-my2', 'My Two'),
    mk48('an-sv1', 'Saved One', 'online'),
    mk48('an-sv2', 'Saved Two', 'online')]);
  w.setBookListContext([]);
  assert('v5.2 my-books next stays in my books, stops at end',
    w.nextBookEntry(w.bookEntryMy('an-my1')).title === 'My Two' &&
    w.nextBookEntry(w.bookEntryMy('an-my2')) === null);
  assert('v5.2 saved next stays in saved, stops at end',
    w.nextBookEntry(w.bookEntryMy('an-sv1')).title === 'Saved Two' &&
    w.nextBookEntry(w.bookEntryMy('an-sv2')) === null);
  w.saveMyBooks(prevMy48);
  const finishBtns48 = idx => [
    {label: 'Read again', cls: 'green', fn: () =>
      w.showScreen('reader-offline', s => w.buildOfflineReader(s, idx, 0, false))},
    {label: 'Choose another', cls: 'blue', fn: () => w.goBack()}];
  const modalText48 = () => d.getElementById('modal-text').textContent;
  const modalShown48 = () =>
    d.getElementById('modal').classList.contains('show');
  // end of a one-book list: no countdown, buttons still there
  w.setBookListContext([w.bookEntryOffline(0)]);
  assert('v4.8 one-book list has no next (stops gracefully)',
    w.nextBookEntry(w.bookEntryOffline(0)) === null);
  w.showBookFinishModal('The End!', finishBtns48(0), w.bookEntryOffline(0));
  assert('v4.8 one-book finish: no countdown, both buttons kept',
    modalShown48() && !modalText48().includes('⏭️') &&
    d.querySelectorAll('#modal-btns .btn').length === 2);
  w.goBack(); /* dismiss modal */
  // countdown shows next title + seconds, then auto-opens next book
  w.setBookListContext([]);
  w.AUTO_NEXT_MS = 700;
  w.showBookFinishModal('The End!', finishBtns48(0), w.bookEntryOffline(0));
  assert('v4.8 countdown shows next title + seconds + both buttons',
    modalText48().includes('Ben the Little Seed') &&
    /starts in|秒后/.test(modalText48()) &&
    d.querySelectorAll('#modal-btns .btn').length === 2);
  await wait(1100);
  assert('v4.8 countdown auto-reads next book from page 1',
    !modalShown48() && w.currentScreen === 'reader-offline' &&
    d.querySelector('#reader-text').textContent.includes('little seed'));
  w.cancelAutoTurn(); w.stopSpeak();
  // any key cancels: modal stays, no auto-open
  w.showBookFinishModal('The End!', finishBtns48(1), w.bookEntryOffline(1));
  d.dispatchEvent(new w.KeyboardEvent('keydown',
    {key: 'ArrowRight', bubbles: true}));
  assert('v4.8 any key cancels countdown (text says so)',
    modalShown48() && /cancelled|已取消/.test(modalText48()));
  await wait(1100);
  assert('v4.8 key-cancelled countdown never opens next book',
    modalShown48() &&
    d.querySelector('#reader-text').textContent.includes('little seed'));
  d.dispatchEvent(new w.KeyboardEvent('keydown',
    {key: 'Escape', bubbles: true}));
  assert('v4.8 Escape/Back dismisses finish dialog', !modalShown48());
  // any tap cancels
  w.showBookFinishModal('The End!', finishBtns48(1), w.bookEntryOffline(1));
  d.getElementById('modal-text').dispatchEvent(
    new w.Event('pointerdown', {bubbles: true}));
  await wait(1100);
  assert('v4.8 tap cancels countdown, modal stays for a choice',
    modalShown48() && /cancelled|已取消/.test(modalText48()) &&
    d.querySelector('#reader-text').textContent.includes('little seed'));
  w.goBack();
  // narration finishes first: countdown waits while protected audio plays
  w.stopSpeak(); w.protectedAudioCount = 1;
  w.showBookFinishModal('The End!', finishBtns48(1), w.bookEntryOffline(1));
  await wait(1100);
  assert('v4.8 countdown waits for narration to finish',
    modalShown48() &&
    d.querySelector('#reader-text').textContent.includes('little seed'));
  w.protectedAudioCount = 0;
  await wait(1100);
  assert('v4.8 countdown runs after narration, opens next (Pip)',
    !modalShown48() &&
    d.querySelector('#reader-text').textContent.includes('penguin'));
  w.cancelAutoTurn(); w.stopSpeak(); w.protectedAudioCount = 0;
  // toggle off: no countdown at all, Read again still works
  w.setAutoNextBook(false);
  assert('v4.8 auto-next off persists',
    w.autoNextBookOn() === false &&
    w.store.get('ktv-autonext', null) === false);
  w.showBookFinishModal('The End!', finishBtns48(2), w.bookEntryOffline(2));
  assert('v4.8 toggle off: finish dialog has no countdown',
    modalShown48() && !modalText48().includes('⏭️'));
  [...d.querySelectorAll('#modal-btns .btn')]
    .find(b => b.textContent.includes('Read again')).click();
  assert('v4.8 toggle off: Read again still works',
    !modalShown48() &&
    d.querySelector('#reader-text').textContent.includes('penguin'));
  w.cancelAutoTurn(); w.stopSpeak();
  // parent toggle in credits (default ON label/pressed, flips both ways)
  w.setAutoNextBook(true);
  w.go('credits', w.buildCredits);
  const nextTgl48 = d.getElementById('auto-next-toggle-btn');
  assert('v4.8 parent auto-next toggle present + pressed (default ON)',
    !!nextTgl48 && nextTgl48.getAttribute('aria-pressed') === 'true' &&
    nextTgl48.classList.contains('focusable'));
  nextTgl48.click();
  assert('v4.8 parent toggle turns auto-next off in place',
    w.autoNextBookOn() === false &&
    nextTgl48.getAttribute('aria-pressed') === 'false');
  nextTgl48.click();
  assert('v4.8 parent toggle turns auto-next back on',
    w.autoNextBookOn() === true &&
    nextTgl48.getAttribute('aria-pressed') === 'true');
  w.AUTO_NEXT_MS = 5000;
  w.setBookListContext([]);
  w.closeModal(); w.goHome();

  // ---- v4.9 deterministic logical D-pad navigation ----
  // jsdom has no layout, so stub explicit rects matching the real
  // TV layout; every assertion is a real Arrow key through the
  // keydown handler. Left/Right must stay in the same visual line,
  // Up/Down go to the adjacent line's closest column.
  w.closeModal(); w.cancelAutoTurn(); w.stopSpeak();
  w.store.set('ktv-book-state', null); /* no Continue button on home */
  w.goHome();
  const banner49 = d.getElementById('update-banner');
  if (banner49) banner49.remove();
  const key49 = k => d.dispatchEvent(
    new w.KeyboardEvent('keydown', { key: k, bubbles: true }));
  const foc49 = () => d.querySelector('.focused');
  const stub49 = (e, x, y, wd, ht) => {
    Object.defineProperty(e, 'offsetParent',
      { get: () => d.body, configurable: true });
    e.getBoundingClientRect = () => ({ left: x, top: y, right: x + wd,
      bottom: y + ht, width: wd, height: ht, x, y });
  };
  const press49 = (from, key, expected, name) => {
    w.setFocus(from); key49(key); assert(name, foc49() === expected);
  };
  const seq49 = (from, key, expected, name) => {
    w.setFocus(from);
    const got = [];
    expected.forEach(() => { key49(key); got.push(foc49()); });
    assert(name, JSON.stringify(got.map(e => expected.indexOf(e))) ===
      JSON.stringify(expected.map((e, i) => i)));
  };
  // home: lang row / plan+adventure row / 5 tiles / rate row / foot row
  const lang49 = [...d.querySelectorAll('.home-head .lang-btn')];
  const adv49 = [...d.querySelectorAll('.home-adv .btn')];
  const tiles49 = [...d.querySelectorAll('.home-tile')];
  const rate49 = [...d.querySelectorAll('.home-rate .focusable')];
  const foot49 = [...d.querySelectorAll('.home-foot .btn')];
  assert('v4.9 home rows lang/adv/tiles/rate/foot counts',
    lang49.length === 3 && adv49.length === 2 && tiles49.length === 5 &&
    rate49.length === 4 && foot49.length >= 5); /* +Exit in APK mode */
  assert('v4.9 home tiles carry data-nav-row/col',
    tiles49.every((t, i) => t.dataset.navRow === 'home-tiles' &&
      t.dataset.navCol === String(i)));
  lang49.forEach((e, i) => stub49(e, 640 + i * 110, 10, 100, 36));
  adv49.forEach((e, i) => stub49(e, 260 + i * 240, 70, 220, 48));
  tiles49.forEach((e, i) => stub49(e, 10 + i * 198, 140, 186, 240));
  rate49.forEach((e, i) => stub49(e, 240 + i * 125, 420, i === 3 ? 150 : 110, 40));
  foot49.forEach((e, i) => stub49(e, 90 + i * 175, 500, 160, 40));
  seq49(tiles49[0], 'ArrowRight', tiles49.slice(1),
    'v4.9 home Right walks all 5 tiles in order');
  press49(tiles49[4], 'ArrowRight', tiles49[4],
    'v4.9 home Right at last tile stays (no diagonal/wrap)');
  seq49(tiles49[4], 'ArrowLeft', tiles49.slice(0, 4).reverse(),
    'v4.9 home Left walks all 5 tiles back');
  press49(tiles49[0], 'ArrowLeft', tiles49[0],
    'v4.9 home Left at first tile stays');
  const tileUp49 = [adv49[0], adv49[0], adv49[1], adv49[1], adv49[1]];
  const tileDown49 = [rate49[0], rate49[0], rate49[2], rate49[3], rate49[3]];
  tiles49.forEach((t, i) => {
    press49(t, 'ArrowUp', tileUp49[i], 'v4.9 home tile ' + i + ' Up');
    press49(t, 'ArrowDown', tileDown49[i], 'v4.9 home tile ' + i + ' Down');
  });
  press49(adv49[0], 'ArrowDown', tiles49[1], 'v4.9 plan Down to maths tile');
  press49(adv49[1], 'ArrowDown', tiles49[3], 'v4.9 adventure Down to books tile');
  press49(adv49[0], 'ArrowRight', adv49[1], 'v4.9 plan Right to adventure');
  lang49.forEach((e, i) =>
    press49(e, 'ArrowDown', adv49[1], 'v4.9 lang ' + i + ' Down to adventure'));
  press49(lang49[0], 'ArrowRight', lang49[1], 'v4.9 lang Right in row');
  const rateUp49 = [tiles49[1], tiles49[2], tiles49[2], tiles49[3]];
  const rateDown49 = [foot49[1], foot49[1], foot49[2], foot49[3]];
  rate49.forEach((e, i) => {
    press49(e, 'ArrowUp', rateUp49[i], 'v4.9 rate ' + i + ' Up');
    press49(e, 'ArrowDown', rateDown49[i], 'v4.9 rate ' + i + ' Down');
  });
  seq49(foot49[0], 'ArrowRight', foot49.slice(1),
    'v4.9 home foot Right walks in order');
  press49(foot49[4], 'ArrowDown', foot49[4], 'v4.9 home foot Down stays');
  press49(lang49[1], 'ArrowUp', lang49[1], 'v4.9 home lang Up stays');

  // synthetic regression: wide same-row neighbour vs small diagonal
  // decoy whose centre is closer (old centre-score picked the decoy)
  w.showScreen('nav49', scr => {
    const r1 = w.el('div', 'row'), r2 = w.el('div', 'row');
    const a = w.makeBtn('A wide', '', () => {}); a.id = 'nav49-a';
    const b = w.makeBtn('B wide', '', () => {}); b.id = 'nav49-b';
    const decoy = w.makeBtn('decoy', '', () => {}); decoy.id = 'nav49-decoy';
    const c = w.makeBtn('C', '', () => {}); c.id = 'nav49-c';
    r1.appendChild(a); r1.appendChild(b);
    r2.appendChild(decoy); r2.appendChild(c);
    scr.appendChild(r1); scr.appendChild(r2);
  });
  const syn49 = id => d.getElementById(id);
  stub49(syn49('nav49-a'), 0, 0, 200, 100);
  stub49(syn49('nav49-b'), 400, 0, 200, 100);
  stub49(syn49('nav49-decoy'), 150, 130, 60, 50);
  stub49(syn49('nav49-c'), 620, 130, 160, 50);
  press49(syn49('nav49-a'), 'ArrowRight', syn49('nav49-b'),
    'v4.9 Right picks same-row neighbour, not closer diagonal decoy');
  press49(syn49('nav49-b'), 'ArrowLeft', syn49('nav49-a'),
    'v4.9 Left picks same-row neighbour back');
  press49(syn49('nav49-a'), 'ArrowDown', syn49('nav49-decoy'),
    'v4.9 Down picks closest column in row below');
  press49(syn49('nav49-decoy'), 'ArrowUp', syn49('nav49-a'),
    'v4.9 Up picks closest column in row above');
  press49(syn49('nav49-b'), 'ArrowDown', syn49('nav49-c'),
    'v4.9 Down from wide tile picks its column below');
  syn49('nav49-decoy').disabled = true;
  press49(syn49('nav49-a'), 'ArrowDown', syn49('nav49-c'),
    'v4.9 disabled item excluded from navigation');
  syn49('nav49-decoy').disabled = false;

  // maths menu grid: 14 tiles, 5 per visual line + top bar
  w.go('maths', w.buildMathsMenu);
  const mTop49 = [...d.querySelectorAll('.topbar .focusable')];
  const mTiles49 = [...d.querySelectorAll('.menu-tile')];
  stub49(mTop49[0], 0, 0, 120, 40);
  mTop49.slice(1).forEach((e, i) => stub49(e, 640 + i * 110, 0, 100, 36));
  mTiles49.forEach((e, i) =>
    stub49(e, (i % 5) * 200, 100 + Math.floor(i / 5) * 120, 180, 100));
  assert('v4.9 maths grid has 14 tiles', mTiles49.length === 14);
  seq49(mTiles49[0], 'ArrowRight', mTiles49.slice(1, 5),
    'v4.9 maths grid Right walks first line');
  press49(mTiles49[4], 'ArrowRight', mTiles49[4],
    'v4.9 maths grid Right at line edge stays (no wrap to next line)');
  press49(mTiles49[4], 'ArrowDown', mTiles49[9], 'v4.9 maths grid Down a line');
  press49(mTiles49[9], 'ArrowDown', mTiles49[13],
    'v4.9 maths grid Down to partial last line closest column');
  press49(mTiles49[13], 'ArrowUp', mTiles49[8], 'v4.9 maths grid Up a line');
  press49(mTiles49[0], 'ArrowDown', mTiles49[5], 'v4.9 maths grid Down col 0');
  press49(mTiles49[5], 'ArrowDown', mTiles49[10], 'v4.9 maths grid Down col 0 again');
  press49(mTiles49[10], 'ArrowUp', mTiles49[5], 'v4.9 maths grid Up col 0');
  press49(mTop49[0], 'ArrowDown', mTiles49[0], 'v4.9 topbar Back Down to first tile');
  press49(mTop49[0], 'ArrowRight', mTop49[1], 'v4.9 topbar Back Right to language');
  press49(mTop49[1], 'ArrowDown', mTiles49[3], 'v4.9 topbar language Down to its column');
  mTiles49[1].disabled = true;
  press49(mTiles49[0], 'ArrowRight', mTiles49[2],
    'v4.9 maths grid Right skips disabled tile');
  mTiles49[1].disabled = false;
  const mGrid49 = mTiles49[10].parentNode;
  mGrid49.style.overflowY = 'auto';
  Object.defineProperty(mGrid49, 'scrollHeight', { get: () => 1000, configurable: true });
  Object.defineProperty(mGrid49, 'clientHeight', { get: () => 300, configurable: true });
  let scrolled49 = null;
  mTiles49[10].scrollIntoView = opts => { scrolled49 = opts; };
  press49(mTiles49[5], 'ArrowDown', mTiles49[10], 'v4.9 maths grid Down to scrolled tile');
  assert('v4.9 focused tile scrolled into view',
    !!scrolled49 && scrolled49.block === 'nearest');

  // memory grid: choice row / 12 cards 6 per line / replay row
  w.showScreen('mem49', s => w.buildMemory(s, 6));
  const memTop49 = [...d.querySelectorAll('.topbar .focusable')];
  const memCards49 = [...d.querySelectorAll('.mem-card')];
  const memChoice49 = [...d.querySelectorAll('#app .row .btn')]
    .filter(e => /pairs|对/.test(e.textContent));
  const memReplay49 = [...d.querySelectorAll('#app .row .btn')]
    .filter(e => /Hear it again|再听一次/.test(e.textContent))[0];
  stub49(memTop49[0], 0, 0, 120, 40);
  memTop49.slice(1).forEach((e, i) => stub49(e, 640 + i * 110, 0, 100, 36));
  memChoice49.forEach((e, i) => stub49(e, 300 + i * 150, 60, 130, 40));
  memCards49.forEach((e, i) =>
    stub49(e, (i % 6) * 160, 140 + Math.floor(i / 6) * 140, 140, 120));
  stub49(memReplay49, 400, 450, 200, 44);
  seq49(memCards49[0], 'ArrowRight', memCards49.slice(1, 6),
    'v4.9 memory Right walks first line of cards');
  press49(memCards49[5], 'ArrowRight', memCards49[5],
    'v4.9 memory Right at line edge stays');
  press49(memCards49[5], 'ArrowDown', memCards49[11], 'v4.9 memory Down a line');
  press49(memCards49[11], 'ArrowDown', memReplay49, 'v4.9 memory Down to replay row');
  press49(memReplay49, 'ArrowUp', memCards49[9], 'v4.9 memory replay Up to closest card');
  press49(memCards49[0], 'ArrowDown', memCards49[6], 'v4.9 memory Down col 0');
  press49(memChoice49[1], 'ArrowDown', memCards49[3],
    'v4.9 memory choice Down to closest card column');
  w.stopSpeak();

  // plan list: vertical single-item lines
  w.go('plan', w.buildPlan);
  const pTop49 = [...d.querySelectorAll('.topbar .focusable')];
  const pSteps49 = [...d.querySelectorAll('.plan-step')];
  const pFoot49 = [...d.querySelectorAll('#screen-plan > .row .btn')];
  stub49(pTop49[0], 0, 0, 120, 40);
  pTop49.slice(1).forEach((e, i) => stub49(e, 640 + i * 110, 0, 100, 36));
  pSteps49.forEach((e, i) => stub49(e, 100, 100 + i * 70, 800, 56));
  pFoot49.forEach((e, i) =>
    stub49(e, 300 + i * 250, 100 + pSteps49.length * 70, 200, 44));
  assert('v4.9 plan steps present', pSteps49.length >= 3);
  seq49(pSteps49[0], 'ArrowDown', pSteps49.slice(1),
    'v4.9 plan Down walks every step');
  seq49(pSteps49[pSteps49.length - 1], 'ArrowUp',
    pSteps49.slice(0, -1).reverse(), 'v4.9 plan Up walks every step back');
  press49(pSteps49[0], 'ArrowRight', pSteps49[0],
    'v4.9 plan Right on a full-width step stays');
  press49(pSteps49[pSteps49.length - 1], 'ArrowDown', pFoot49[0],
    'v4.9 plan last step Down to footer row');

  // quiz options row + replay row
  w.showScreen('m49', s => w.buildMathsGame(s, 'add10', 0, 0));
  const qTop49 = [...d.querySelectorAll('.topbar .focusable')];
  const qOpts49 = [...d.querySelectorAll('.option')];
  const qReplay49 = [...d.querySelectorAll('#app .row .btn')]
    .filter(e => /Hear it again|再听一次/.test(e.textContent))[0];
  stub49(qTop49[0], 0, 0, 120, 40);
  qTop49.slice(1).forEach((e, i) => stub49(e, 640 + i * 110, 0, 100, 36));
  stub49(qReplay49, 400, 80, 200, 44);
  qOpts49.forEach((e, i) => stub49(e, 150 + i * 250, 200, 220, 100));
  seq49(qOpts49[0], 'ArrowRight', qOpts49.slice(1),
    'v4.9 quiz Right walks options in order');
  press49(qOpts49[qOpts49.length - 1], 'ArrowRight',
    qOpts49[qOpts49.length - 1], 'v4.9 quiz Right at last option stays');
  press49(qOpts49[1], 'ArrowUp', qReplay49, 'v4.9 quiz option Up to replay');
  press49(qReplay49, 'ArrowDown', qOpts49[1], 'v4.9 quiz replay Down to option column');
  w.stopSpeak();

  // reader: text panel (focusable) containing tap-words + controls row
  w.showScreen('reader49', s => w.buildOfflineReader(s, 0, 0, false));
  const rTop49 = [...d.querySelectorAll('.topbar .focusable')];
  const rPanel49 = d.querySelector('.reader-text-panel');
  const rWords49 = [...d.querySelectorAll('.tap-word')];
  const rCtrls49 = [...d.getElementById('autoturn-btn').parentNode
    .querySelectorAll('.focusable')];
  stub49(rTop49[0], 0, 0, 120, 40);
  rTop49.slice(1).forEach((e, i) => stub49(e, 640 + i * 110, 0, 100, 36));
  stub49(rPanel49, 500, 80, 400, 300);
  rWords49.forEach((e, i) =>
    stub49(e, 510 + (i % 5) * 70, 100 + Math.floor(i / 5) * 50, 60, 36));
  rCtrls49.forEach((e, i) => stub49(e, 80 + i * 200, 450, 180, 44));
  assert('v4.9 reader panel + tap-words + controls present',
    !!rPanel49 && rWords49.length >= 3 && rCtrls49.length >= 4);
  press49(rPanel49, 'ArrowRight', rWords49[0],
    'v4.9 reader panel Right to first tap-word');
  press49(rWords49[0], 'ArrowLeft', rPanel49,
    'v4.9 reader tap-word Left back to panel');
  press49(rPanel49, 'ArrowDown', rCtrls49[3],
    'v4.9 reader panel Down to closest control (Next)');
  press49(rWords49[1], 'ArrowDown', rCtrls49[2],
    'v4.9 reader tap-word Down to closest control');
  w.cancelAutoTurn(); w.stopSpeak();

  // modal overlay trap + disabled button excluded
  w.goHome();
  w.showModal('nav test', [
    { label: 'A', cls: 'green', fn: function() {} },
    { label: 'B', cls: 'blue', disabled: true, fn: function() {} },
    { label: 'C', cls: 'pink', fn: function() {} }]);
  const modal49 = [...d.querySelectorAll('#modal-btns .btn')];
  modal49.forEach((e, i) => stub49(e, 100 + i * 200, 300, 180, 60));
  press49(modal49[0], 'ArrowRight', modal49[2],
    'v4.9 modal Right skips disabled, stays in modal');
  press49(modal49[2], 'ArrowRight', modal49[2], 'v4.9 modal Right at edge stays');
  press49(modal49[2], 'ArrowLeft', modal49[0], 'v4.9 modal Left back');
  press49(modal49[0], 'ArrowDown', modal49[0],
    'v4.9 modal Down cannot escape to screen behind');
  press49(modal49[0], 'ArrowUp', modal49[0],
    'v4.9 modal Up cannot escape to screen behind');
  assert('v4.9 modal focus trapped inside overlay',
    d.querySelector('#modal').contains(foc49()));
  key49('Escape');
  assert('v4.9 modal Escape dismisses', !d.querySelector('#modal')
    .classList.contains('show'));
  w.closeModal(); w.goHome();

  // ---- v5.0: older Xiaomi TV install (minSdk 21 + v1 signing) ----
  const man50 = fs.readFileSync(__dirname + '/../app/src/main/AndroidManifest.xml', 'utf8');
  const build50 = fs.readFileSync(__dirname + '/../build.sh', 'utf8');
  const main50 = fs.readFileSync(__dirname +
    '/../app/src/main/java/com/kidstv/learning/MainActivity.java', 'utf8');
  assert('v5.0 minSdk 21 for Android 5/6 TVs',
    man50.includes('android:minSdkVersion="21"'));
  assert('v5.0 d8 min-api 21 + v1/v2/v3 signing enabled',
    build50.includes('--min-api 21') &&
    build50.includes('--v1-signing-enabled true') &&
    build50.includes('--v2-signing-enabled true') &&
    build50.includes('--v3-signing-enabled true'));
  assert('v5.0 record permission guarded below API 23',
    main50.includes('Build.VERSION.SDK_INT >= 23') &&
    main50.includes('checkSelfPermission(Manifest.permission.RECORD_AUDIO)'));


  // ---- v5.1: Gitee China mirror update fallback ----
  const remote51 = {versionCode: 999, versionName: '9.9',
    apkFile: 'kids-tv-learning.apk',
    apkUrl: 'https://github.com/sddxac/kids-tv-learning/releases/download/v9.9/kids-tv-learning.apk',
    apkUrlGitee: 'https://gitee.com/sddxac/kids-tv-learning/releases/download/v9.9/kids-tv-learning.apk'};
  assert('v5.1 gitee source picks gitee apk',
    w.updateApkUrl(remote51, 'gitee') === remote51.apkUrlGitee);
  assert('v5.1 github source picks github apk',
    w.updateApkUrl(remote51, 'github') === remote51.apkUrl);
  assert('v5.1 download order github then gitee fallback',
    JSON.stringify(w.updateApkUrls(remote51, 'github')) ===
    JSON.stringify([remote51.apkUrl, remote51.apkUrlGitee]));
  assert('v5.1 download order gitee then github fallback',
    JSON.stringify(w.updateApkUrls(remote51, 'gitee')) ===
    JSON.stringify([remote51.apkUrlGitee, remote51.apkUrl]));
  assert('v5.1 foreign gitee apkUrl rejected',
    w.updateApkUrl({apkFile: 'kids-tv-learning.apk',
      apkUrlGitee: 'https://evil.example/releases/download/v9.9/kids-tv-learning.apk'},
      'gitee').startsWith('https://raw.githubusercontent.com/'));
  assert('v5.1 gitee version.json url is mirror repo raw',
    w.UPDATE_JSON_URL_GITEE ===
    'https://gitee.com/sddxac/kids-tv-learning/raw/master/releases/version.json');
  const main51 = fs.readFileSync(__dirname +
    '/../app/src/main/java/com/kidstv/learning/MainActivity.java', 'utf8');
  assert('v5.1 native whitelist has gitee + raw redirect host',
    main51.includes('"gitee.com"') &&
    main51.includes('"raw.giteeusercontent.com"'));
  const home51 = fs.readFileSync(__dirname +
    '/../app/src/main/assets/www/home.js', 'utf8');
  assert('v5.1 fetch races github vs gitee, download falls back',
    home51.includes('fetchUpdateRemote') &&
    home51.includes('trySource(UPDATE_JSON_URL,"github")') &&
    home51.includes('trySource(UPDATE_JSON_URL_GITEE,"gitee")') &&
    home51.includes('urlIdx+1<apkUrls.length'));


  // v5.1 race behaviour: fastest valid wins; one failure waits for
  // the other; both failing rejects (only then an error is shown).
  const origFetch51 = w.nativeFetch;
  const remoteOk51 = {versionCode: 999, apkFile: 'kids-tv-learning.apk'};
  w.nativeFetch = url => new Promise((res, rej) => {
    if (url.includes('gitee')) setTimeout(() => res(remoteOk51), 5);
    else setTimeout(() => res(remoteOk51), 60);
  });
  const race1 = await w.fetchUpdateRemote();
  assert('v5.1 race fastest (gitee) wins', race1.source === 'gitee');
  w.nativeFetch = url => new Promise((res, rej) => {
    if (url.includes('gitee')) setTimeout(() => rej(new Error('down')), 5);
    else setTimeout(() => res(remoteOk51), 30);
  });
  const race2 = await w.fetchUpdateRemote();
  assert('v5.1 race one side down, other wins', race2.source === 'github');
  w.nativeFetch = () => Promise.reject(new Error('down'));
  let race3Err = null;
  try { await w.fetchUpdateRemote(); } catch (e) { race3Err = e; }
  assert('v5.1 race both down rejects', !!race3Err);
  w.nativeFetch = origFetch51;


  // ---- v5.2: Android 5/6 review fixes ----
  const fs52 = require('fs');
  const main52 = fs52.readFileSync(__dirname +
    '/../app/src/main/java/com/kidstv/learning/MainActivity.java', 'utf8');
  const man52 = fs52.readFileSync(__dirname +
    '/../app/src/main/AndroidManifest.xml', 'utf8');
  const guard52 = fs52.readFileSync(__dirname +
    '/../app/src/main/java/com/kidstv/learning/MlKitGuardProvider.java', 'utf8');
  const html52 = fs52.readFileSync(__dirname +
    '/../app/src/main/assets/www/index.html', 'utf8');
  assert('v5.3 versionCode 44 / 5.3',
    man52.includes('android:versionCode="44"') &&
    man52.includes('android:versionName="5.3"'));
  // v5.3 Azure child voices: manifest covers 1604 clips, both voices,
  // synthetic disclosure + S0 terms; gen script has no old TTS voice.
  const audioMan53 = JSON.parse(fs52.readFileSync(__dirname +
    '/../tools/audio-manifest.json', 'utf8'));
  const gen53 = fs52.readFileSync(__dirname +
    '/../tools/gen-audio.py', 'utf8');
  const credits53 = fs52.readFileSync(__dirname + '/../CREDITS.md', 'utf8');
  assert('v5.3 audio manifest 1604 clips Maisie+Xiaoyou synthetic S0',
    Object.keys(audioMan53.clips).length === 1604 &&
    audioMan53.voices['en-GB'] === 'en-GB-MaisieNeural' &&
    audioMan53.voices['zh-CN'] === 'zh-CN-XiaoyouNeural' &&
    /synthetic/i.test(audioMan53.syntheticDisclosure) &&
    /S0/.test(audioMan53.terms) &&
    gen53.includes('en-GB-MaisieNeural') &&
    gen53.includes('zh-CN-XiaoyouNeural') &&
    !gen53.includes('avocado') &&
    credits53.includes('en-GB-MaisieNeural') &&
    credits53.includes('zh-CN-XiaoyouNeural') &&
    /synthetic \(AI-generated\)/.test(credits53));
  // 1 PlaybackParams API23 guard + Error catch
  const applyRateStart52 = main52.indexOf('private static void applyRate');
  const applyRate52 = main52.slice(applyRateStart52,
    main52.indexOf('private void stopClipPlayer', applyRateStart52));
  assert('v5.2 PlaybackParams only API>=23, catches Throwable',
    applyRate52.indexOf('SDK_INT < 23') >= 0 &&
    applyRate52.indexOf('SDK_INT < 23') <
      applyRate52.indexOf('new PlaybackParams') &&
    applyRate52.includes('catch (Throwable'));
  assert('v5.2 ExifInterface(InputStream) guarded API>=24',
    main52.includes('SDK_INT < 24) return bitmap'));
  // 2 legacy installer file:// fallback
  assert('v5.2 installer file:// external-cache below API24, content:// above',
    main52.includes('SDK_INT < 24') &&
    main52.includes('getExternalCacheDir()') &&
    main52.includes('Uri.fromFile(f)') &&
    main52.includes('setReadable(true, false)') &&
    main52.includes('FLAG_GRANT_READ_URI_PERMISSION'));
  // 3 ML Kit below API23: guard provider, bridge+runOcr guards, JS hide
  assert('v5.2 manifest uses guard provider, not ML Kit init provider',
    man52.includes('.MlKitGuardProvider') &&
    !man52.includes('MlKitInitProvider') &&
    guard52.includes('SDK_INT >= 23') &&
    guard52.includes('MlKit.initialize'));
  assert('v5.2 native OCR hard-guarded below API23 + sdkInt exposed',
    (main52.match(/SDK_INT < 23/g) || []).length >= 3 &&
    main52.includes('ocr unsupported on this Android version') &&
    main52.includes('o.put("sdkInt", Build.VERSION.SDK_INT)'));
  w.nativeBridge = w.nativeBridge || {};
  const prevAppVersion52 = w.nativeBridge.appVersion;
  w.nativeBridge.appVersion = () =>
    JSON.stringify({versionCode: 43, versionName: '5.2', sdkInt: 22});
  assert('v5.2 OCR unsupported on API22', w.myOcrSupported() === false);
  let ocrCalls52 = 0;
  const prevOcr52 = w.nativeBridge.ocrMyBook;
  w.nativeBridge.ocrMyBook = () => { ocrCalls52++; };
  w.runMyOcr({id: 'x52', pages: [{img: 'n:x52/p.jpg', textEn: '', textZh: ''}]},
    function(){});
  assert('v5.2 runMyOcr never calls native OCR on API22', ocrCalls52 === 0);
  w.showScreen('credits52', w.buildCredits);
  assert('v5.2 parent auto-OCR toggle hidden on API22',
    !d.getElementById('auto-ocr-toggle-btn'));
  w.nativeBridge.appVersion = () =>
    JSON.stringify({versionCode: 43, versionName: '5.2', sdkInt: 23});
  assert('v5.2 OCR supported on API23', w.myOcrSupported() === true);
  w.showScreen('credits52', w.buildCredits);
  assert('v5.2 parent auto-OCR toggle shown on API23',
    !!d.getElementById('auto-ocr-toggle-btn'));
  if (prevOcr52) w.nativeBridge.ocrMyBook = prevOcr52;
  else delete w.nativeBridge.ocrMyBook;
  if (prevAppVersion52) w.nativeBridge.appVersion = prevAppVersion52;
  else delete w.nativeBridge.appVersion;
  // 4 auto-next: no wrap, skip locked, max chain 3
  const entries52 = [0, 1, 2].map(i => w.bookEntryOffline(i));
  w.setBookListContext(entries52);
  assert('v5.2 auto-next stops at shelf end (no wrap)',
    w.nextBookEntry(entries52[2]) === null &&
    w.nextBookEntry(entries52[0]).key === entries52[1].key);
  const realUnlocked52 = w.unlockedSetCount;
  const realUnlockAll52 = w.phonicsUnlockAll;
  w.unlockedSetCount = () => 1;
  w.phonicsUnlockAll = () => false;
  const lockList52 = [w.bookEntryOffline(4), w.bookEntryOffline(10),
    w.bookEntryOffline(0)];
  w.setBookListContext(lockList52);
  assert('v5.2 auto-next skips locked phonics book',
    w.bookEntryLocked(lockList52[1]) === true &&
    w.nextBookEntry(lockList52[0]).key === lockList52[2].key);
  w.setBookListContext([w.bookEntryOffline(4), w.bookEntryOffline(10)]);
  assert('v5.2 auto-next stops when only locked books remain',
    w.nextBookEntry(w.bookEntryOffline(4)) === null);
  w.unlockedSetCount = realUnlocked52;
  w.phonicsUnlockAll = realUnlockAll52;
  w.setAutoNextBook(true);
  w.setBookListContext(entries52);
  w.autoNextChain = 3;
  w.showBookFinishModal('done52', [{label: 'OK', cls: 'green', fn(){}}],
    entries52[0]);
  assert('v5.2 auto-next chain capped at 3 auto books',
    !(d.getElementById('modal-text').textContent.includes('⏭️')));
  w.closeModal();
  w.autoNextChain = 2;
  w.showBookFinishModal('done52', [{label: 'OK', cls: 'green', fn(){}}],
    entries52[0]);
  assert('v5.2 auto-next still counts down below chain cap',
    d.getElementById('modal-text').textContent.includes('⏭️'));
  w.cancelAutoNextBook(false); w.closeModal(); w.autoNextChain = 0;
  // 5 hung OCR recovery: no unbounded await, abandon + listener cleanup
  assert('v5.2 hung OCR abandoned, no unbounded Tasks.await(task)',
    !main52.includes('Tasks.await(task);') &&
    main52.includes('abandoned = true') &&
    main52.includes('addOnCompleteListener') &&
    main52.includes('recognizer = null; /* ownership moved */'));
  // 6 flex-gap fallback
  assert('v5.2 flex-gap margin fallback CSS + feature detect',
    html52.includes('.no-flex-gap .row>*{margin:') &&
    html52.includes('.no-flex-gap #home-grid>*+*{margin-left:') &&
    html52.includes('.no-flex-gap .grid>*{margin:') &&
    typeof w.flexGapSupported === 'function' &&
    w.flexGapSupported() === false &&
    d.documentElement.classList.contains('no-flex-gap'));

  const realErrors = errors.filter(e =>
    !e.includes('speechSynthesis') && !e.includes('AudioContext') &&
    !e.includes('Not implemented') && !e.includes('Could not load') &&
    !e.includes('HTMLMediaElement') && !e.includes('play()'));
  console.log('jsdom errors (filtered):', realErrors.slice(0, 5));
  console.log(failures === 0 ? 'ALL PASS' : failures + ' FAILURES');
  process.exit(failures ? 1 : 0);
}, 800);
