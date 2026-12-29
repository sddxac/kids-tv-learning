"use strict";
/* Home screen, stickers, credits (parent gate). */
function buildHome(scr){
 if(pendingUpdate&&!isWeb())scr.appendChild(updateBannerBtn()); /* v2.8 */
 var head=el("div","row home-head");head.style.alignItems="center";
 var mascot=el("div","");mascot.id="mascot";mascot.innerHTML=mascotSvg(mascotMood);
 head.appendChild(mascot);
 var titleWrap=el("div","grow");
 titleWrap.appendChild(el("h1","title","🌈 "+L("儿童学习乐园","Kids Learning Park")));
 var greetings=[
  ["你好呀！今天想学什么？","Hello! What shall we learn today?"],
  ["用遥控器方向键选一个，确认键开始！","Use the arrow keys to choose, then press OK!"],
  ["集星星，换贴纸，加油！","Collect stars and stickers. You can do it!"]
 ].map(function(g){return L(g[0],g[1]);});
 titleWrap.appendChild(el("div","speech",pick(greetings)));
 head.appendChild(titleWrap);
 var headRight=el("div","row home-head-right");headRight.style.alignItems="center";
 headRight.appendChild(langSelector());
 headRight.appendChild(el("div","badge star-count","⭐ "+progress.stars));
 head.appendChild(headRight);
 scr.appendChild(head);

 var advRow=el("div","row home-adv");advRow.style.justifyContent="center";
 advRow.style.marginBottom=".6vh";
 var pp=planProgress();
 var planBtn=makeBtn("📋 "+L("今日计划","Today's Plan")+" "+
  pp.done+"/"+pp.total+(pp.complete?" 🏆":""),"green",
  function(){go("plan",buildPlan);});
 planBtn.id="plan-btn";planBtn.style.fontSize="2.1vw";
 planBtn.style.padding="1.4vh 3vw";
 advRow.appendChild(planBtn);
 var advBtn=makeBtn("🗺️ "+L("今日冒险","Today's Adventure")+" 🧰","pink",
  function(){
   if(planLocked()){planLockModal();return;}
   adventureState=null;go("adventure",buildAdventure);});
 advBtn.id="adventure-btn";advBtn.style.fontSize="2.1vw";
 advBtn.style.padding="1.4vh 3.4vw";
 advRow.appendChild(advBtn);
 /* Continue reading (v2.3): resume last book at remembered page. */
 if(typeof continueReadingEntry==="function"){
  var cont=continueReadingEntry();
  if(cont){
   var contBtn=makeBtn("▶️ "+L("继续阅读","Continue")+" "+cont.cover,
    "green",function(){sndPop();
     if(planLocked()){planLockModal();return;}cont.open();});
   contBtn.id="home-continue-btn";
   contBtn.style.fontSize="1.8vw";contBtn.style.padding="1.4vh 2.2vw";
   advRow.appendChild(contBtn);
  }
 }
 scr.appendChild(advRow);
 var grid=el("div","");grid.id="home-grid";
 var tiles=[
  ["phonics","自然拼读","Phonics","听音 · 拼读游戏","Sounds · Blending games","linear-gradient(165deg,#ffc46b,#ff8c42 46%,#e64a19)",function(){go("phonics",buildPhonicsMenu);}],
  ["maths","小学数学","Maths","数数 · 加减 · 钟表","Counting · Sums · Clock","linear-gradient(165deg,#7cc4ff,#3d8bfd 46%,#174a96)",function(){go("maths",buildMathsMenu);}],
  ["thinking","数学思维","Thinking","规律 · 记忆 · 迷宫","Patterns · Memory · Maze","linear-gradient(165deg,#c39bff,#8b5cf6 46%,#4a2796)",function(){go("thinking",buildThinkingMenu);}],
  ["books","绘本阅读","Picture Books","在线新书 + 离线绘本","Online + offline books","linear-gradient(165deg,#7fe8a8,#2fbf71 46%,#14663c)",function(){go("books",buildBooksMenu);}],
  ["why","十万个为什么","Why?","问答 + 探索世界","Questions + Explore","linear-gradient(165deg,#ffb3d9,#ef5da8 46%,#8f2a5e)",function(){go("why",buildWhyMenu);}]
 ];
 tiles.forEach(function(t,ti){
  var b=el("button","home-tile focusable tile-"+t[0]);
  /* v4.9: explicit logical row/column for D-pad navigation */
  b.dataset.navRow="home-tiles";b.dataset.navCol=String(ti);
  b.style.background=t[5];
  b.innerHTML='<div class="icon">'+tileIcon(t[0])+'</div><div class="name">'+LB(t[1],t[2])+'</div>'+
   '<div class="desc">'+LB(t[3],t[4])+"</div>";
  b.addEventListener("click",function(){sndPop();
   if(planLocked()){planLockModal();return;}t[6]();});
  grid.appendChild(b);
 });
 scr.appendChild(grid);

 /* Next-sticker progress bar (v1.8), updated live by updateStarBadges. */
 var stickerRow=el("div","home-sticker");
 stickerRow.style.cssText="width:62vw;margin:0 auto .8vh;text-align:center";
 var stickerTxt=el("div","");stickerTxt.id="next-sticker-text";
 stickerTxt.style.cssText="font-size:1.4vw;font-weight:bold;margin-bottom:.5vh";
 stickerRow.appendChild(stickerTxt);
 var track=el("div","");
 track.style.cssText="height:1.8vh;background:rgba(255,255,255,.22);"+
  "border:.25vw solid rgba(255,255,255,.4);border-radius:2vw;overflow:hidden";
 var bar=el("div","");bar.id="next-sticker-bar";
 bar.style.cssText="height:100%;width:0%;border-radius:2vw;"+
  "background:linear-gradient(90deg,#ffd166,#ff8c42);transition:width .5s";
 track.appendChild(bar);
 stickerRow.appendChild(track);
 scr.appendChild(stickerRow);
 updateStarBadges();

 /* Speech-rate selector on HOME too (v1.7: parent area was too hard to
    find); synced with the parent-area one via ktv-rate. */
 var rateRow=el("div","row home-rate");
 rateRow.style.justifyContent="center";rateRow.style.alignItems="center";
 rateRow.appendChild(el("div","",LB("朗读语速","Speech rate")));
 rateRow.appendChild(rateSelector());
 var musicBtn=makeBtn((musicOn?"🎵 ":"🔇 ")+
  L("背景音乐","Music")+" "+(musicOn?L("开","On"):L("关","Off")),
  musicOn?"green small":"ghost small",function(){
   setMusicOn(!musicOn);showScreen("home",buildHome);});
 musicBtn.id="music-toggle-btn";
 musicBtn.setAttribute("aria-pressed",musicOn?"true":"false");
 rateRow.appendChild(musicBtn);
 scr.appendChild(rateRow);
 var foot=el("div","row home-foot");foot.style.justifyContent="center";
 foot.appendChild(makeBtn("🏆 "+L("我的贴纸","My Stickers"),"purple small",function(){go("stickers",buildStickers);}));
 var listenBtn=makeBtn("🎧 "+L("熏听","Listening"),"blue small",
  function(){go("listening",buildListening);});
 listenBtn.id="home-listen-btn";foot.appendChild(listenBtn);
 var weakCount=weakItems().length;
 var weakBtn=makeBtn("🎯 "+L("错词本","Weak Words")+
  (weakCount?" ("+weakCount+")":""),"pink small",
  function(){go("weak-words",buildWeakWords);});
 weakBtn.id="home-weak-btn";foot.appendChild(weakBtn);
 foot.appendChild(makeBtn("👨‍👩‍👧 "+L("家长区 / 关于","Parents / About"),"ghost small",parentGate));
 var updBtn=makeBtn(isWeb()?"⬇️ "+L("下载电视版 APK","Download TV APK")
   :"🔄 "+L("检查更新","Check for updates"),"blue small",function(){isWeb()?downloadApk():checkForUpdates();});
 updBtn.id="check-update-btn";foot.appendChild(updBtn);
 if(!isWeb())foot.appendChild(makeBtn("🚪 "+L("退出","Exit"),"ghost small",showExitConfirm));
 scr.appendChild(foot);
 setFocus(planBtn);
}
/* STICKERS + nextSticker() live in index.html (addStars needs them). */
function buildStickers(scr){
 topBar(scr,"🏆 "+L("我的贴纸","My Stickers"));
 var unlockedCount=STICKERS.filter(function(s){return progress.stars>=s[0];}).length;
 scr.appendChild(el("p","subtitle",LB(
  "你已经集了 ⭐ "+progress.stars+" 颗星星，解锁了 "+unlockedCount+" / "+STICKERS.length+" 张贴纸！",
  "You have ⭐ "+progress.stars+" stars and "+unlockedCount+" / "+STICKERS.length+" stickers!")));
 var wrap=el("div","grow");wrap.style.overflowY="auto";
 STICKER_ALBUMS.forEach(function(album,ai){
  var head=el("div","badge",LB(album[0],album[1]));
  head.style.cssText="display:inline-block;margin:1vh 0";
  wrap.appendChild(head);
  var grid=el("div","grid");grid.className="grid sticker-album";
  STICKERS.filter(function(s){return s[4]===ai;}).forEach(function(s){
   var unlocked=progress.stars>=s[0];
   var b=el("button","sound-card focusable sticker-card");
   b.style.width="15.5vw";b.style.height="21vh";
   if(!unlocked)b.style.opacity="0.45";
   b.innerHTML='<div class="e" style="font-size:4vw">'+(unlocked?s[1]:"🔒")+'</div>'+
    '<div class="w">'+L(s[2],s[3])+"</div>"+
    '<div class="w" style="color:#888">⭐ '+s[0]+"</div>";
   b.addEventListener("click",function(){
    sndPop();
    if(unlocked)speakMode("这是"+s[2]+"贴纸，你真棒！","This is the "+s[3]+" sticker. Well done!");
    else speakMode("集满"+s[0]+"颗星星就能解锁"+s[2],"Collect "+s[0]+" stars to unlock the "+s[3]+".");
   });
   grid.appendChild(b);
  });
  wrap.appendChild(grid);
 });
 scr.appendChild(wrap);
}
function parentGate(){
 parentGateCheck(function(){go("credits",buildCredits);});
}
function buildCredits(scr){
 topBar(scr,"👨‍👩‍👧 "+L("关于与来源","About & Credits"));
 var card=el("div","card credits grow");
 if(langMode()==="both")card.style.fontSize="1.02vw";
 var lines=[
  isWeb()
   ? ["<b>Kids Learning Park 儿童学习乐园 v4.9（网页版）</b> · 为 5 岁孩子设计的双语学习应用：无广告、无登录、无数据收集，进度只存在这个浏览器里。语言可在右上角切换：中文 / English / 中英对照。电视上请用安卓 APK 版（遥控器体验更好）。",
      "<b>Kids Learning Park 儿童学习乐园 v4.9 (web)</b> · Bilingual learning for a 5-year-old: no ads, no login, no data collection, progress stays in this browser. Switch language at the top right. On a TV, use the Android APK for the remote-control experience."]
   : ["<b>Kids Learning Park 儿童学习乐园 v4.9</b> · 为 5 岁孩子设计的电视学习应用：无广告、无登录、无数据收集，进度只存在本机。语言可在右上角切换：中文 / English / 中英对照。",
      "<b>Kids Learning Park 儿童学习乐园 v4.9</b> · A TV learning app for a 5-year-old: no ads, no login, no data collection, progress stays on this device. Switch language at the top right: 中文 / English / 中英对照."],
  ["<b>内容来源与许可</b>","<b>Sources & licences</b>"],
  ["· 在线绘本：Global Digital Library，许多绘本来自 StoryWeaver（Pratham Books）。只展示 CC BY 许可的书，每本标注书名、出版方与许可。",
   "· Online books: Global Digital Library, many from StoryWeaver (Pratham Books). CC BY books only, each credited with title, publisher and licence."],
  ["· 探索世界：139 个主题的趣味小知识为本应用原创（离线可看）；「和大人一起读」为中文/英文维基百科摘要，CC BY-SA 3.0，页面标注来源。",
   "· Explore: hand-written fun facts for 139 topics (work offline); 'Read with a grown-up' shows Chinese/English Wikipedia summaries, CC BY-SA 3.0, credited on each page."],
  ["· Phonics 顺序：Letters and Sounds 经典顺序；单词为常见可拼读词（Dyslexia Steps CC BY 4.0 / Dolch 公版）。未复制商业教材。",
   "· Phonics order: classic Letters and Sounds; decodable words (Dyslexia Steps CC BY 4.0 / Dolch public domain). No commercial scheme copied."],
  ["· 离线绘本与十万个为什么问答（中英）：本应用原创，事实经核对、表述保守。图标与离线绘本插图为本应用原创手绘风 SVG；音效与背景音乐由 WebAudio 原创合成。",
   "· Offline books and Why? Q&A (Chinese + English): original to this app, facts checked. Icons and offline-book illustrations are original hand-drawn-style SVG; effects and background music are original WebAudio."],
  ["· <b>内置朗读</b>：Phonics 发音、离线绘本、十万个为什么问答均为预生成音频（中英双语），离线可用，不依赖设备语音包。在线绘本与探索世界用在线朗读（需联网，失败自动改用设备语音）；数学/思维讲解为内置音频。",
   "· <b>Bundled narration</b>: Phonics, offline books and Why? cards use pre-generated audio (Chinese + English), offline, no voice pack needed. Online books and Explore use online narration (needs internet, falls back to device voice); maths/thinking prompts are bundled audio."],
  ["<b>版权与责任</b>","<b>Copyright & responsibility</b>"],
  ["· 内置内容为本应用原创，或来自开放授权来源并已署名（详见仓库 CREDITS.md）；在线绘本来自 Global Digital Library，按每本书标注的许可使用。应用不会抓取网站内容，也不会绕过付费或登录保护；「我的链接」只是打开原网站。",
   "· Built-in content is original to this app or from open-licensed sources with attribution (see CREDITS.md in the repository); online books come from the Global Digital Library under each book's stated licence. The app does not scrape websites or bypass paywalls or logins; My Links simply opens the original site."],
  ["· 家长导入/制作的绘本、图片和音频由家长负责确保有权使用，仅供家庭个人使用；这些内容只存在这台设备上，开发者不会保存、查看、传播或出售它。请不要导入盗版书籍、音频或图片。",
   "· Books, images and audio that parents import or make are the parents' responsibility to have the right to use, for personal family use only. They stay only on this device — the developer does not store, access, distribute or sell them. Please do not import pirated books, audio or images."],
  ["<b>使用提示</b>","<b>Tips</b>"],
  isWeb()
   ? ["· 操作：点按/触摸，或键盘方向键移动、回车选择、Esc 返回。手机竖屏也能玩，横屏更大。添加到主屏幕可像应用一样打开。",
      "· Controls: tap/click, or keyboard arrows + Enter, Esc to go back. Phone portrait works, landscape is bigger. Add to home screen to open like an app."]
   : ["· 电视：方向键移动，确认键选择，返回键后退。手机：横屏触摸也可玩（电视优先，手机基本可用）。",
      "· TV: arrow keys move, OK selects, Back returns. Phone: landscape touch works too (TV-first design)."],
  isWeb()
   ? ["· <span id=\"web-offline-note\">离线说明（网页版）：页面文字与离线绘本文字打开过一次后可离线看；朗读音频是听过一次才缓存到本机，没听过的音频离线时可能没声音，联网后恢复。在线绘本与探索世界需要联网。</span>",
      "· <span id=\"web-offline-note\">Offline (web): page text and offline-book text work offline after the first visit; narration audio is cached on this device only after it has played once, so unplayed audio may be silent offline until you are back online. Online books and Explore need internet.</span>"]
   : ["· 离线说明：内置朗读与离线内容无网可用；在线绘本与探索世界需要联网。",
      "· Offline: bundled narration and offline content work without internet; online books and Explore need internet."],
  ["· 在线绘本与探索世界需要联网；离线内容无网也能用。书目缓存 24 小时。",
   "· Online books and Explore need internet; offline content works without. Catalog cached 24 hours."],
  ["· 若在线朗读无声，先确认已联网；点下方「声音测试」可测内置+在线朗读。",
   "· If online narration is silent, check the internet connection; Sound Test below tests bundled + online narration."],
  ["· <span id=\"tts-status\">…</span>","· <span id=\"tts-status\">…</span>"],
  isWeb()
   ? ["· 更新：网页版自动更新，刷新页面即是最新版，无需安装。",
      "· Updates: the web version updates itself — refresh for the latest, nothing to install."]
   : ["· 更新：应用每天启动时静默检查一次，有新版会在主页顶部显示横幅，点横幅或「🔄 检查更新」下载安装（系统会请你确认安装），进度与语言选择保留。不会自动安装。",
      "· Updates: the app quietly checks once a day on launch; if a new version exists a banner appears at the top of the home screen. Tap it or 'Check for updates' to download and install (the system asks you to confirm); progress and language choice are kept. Nothing installs automatically."]
 ];
 card.innerHTML=lines.map(function(l){return LB(l[0],l[1]);}).join("<br>")+
  "<br>"+parentSummaryHtml();
 scr.appendChild(card);
 var breakRow=el("div","row");
 breakRow.style.justifyContent="center";breakRow.style.alignItems="center";
 breakRow.style.marginTop="1.2vh";breakRow.style.gap="1.5vw";
 breakRow.appendChild(el("div","",LB("休息提醒（护眼）","Break reminder (eyes)")));
 breakRow.appendChild(breakSelector());
 scr.appendChild(breakRow);
 var unlockRow=el("div","row");
 unlockRow.style.justifyContent="center";unlockRow.style.alignItems="center";
 unlockRow.style.marginTop="1.2vh";unlockRow.style.gap="1.5vw";
 unlockRow.appendChild(el("div","",LB("Phonics 发音小岛","Phonics sound islands")));
 var unlockBtn=makeBtn(phonicsUnlockAll()?
  "🔓 "+L("已全部解锁（点此恢复按顺序）","All unlocked (tap for in-order)"):
  "🏝️ "+L("按顺序解锁中（点此全部解锁）","Unlocking in order (tap to unlock all)"),
  "blue small",function(){
   store.set("ktv-unlock-all",!phonicsUnlockAll());
   showScreen("credits",buildCredits);
  });
 unlockBtn.id="unlock-all-btn";
 unlockRow.appendChild(unlockBtn);
 scr.appendChild(unlockRow);
 var rateRow=el("div","row");
 rateRow.style.justifyContent="center";rateRow.style.alignItems="center";
 rateRow.style.marginTop="1.2vh";rateRow.style.gap="1.5vw";
 rateRow.appendChild(el("div","",LB("朗读语速","Speech rate")));
 rateRow.appendChild(rateSelector());
 var musicBtn=makeBtn((musicOn?"🎵 ":"🔇 ")+
  L("背景音乐","Music")+" "+(musicOn?L("开","On"):L("关","Off")),
  musicOn?"green small":"ghost small",function(){
   setMusicOn(!musicOn);showScreen("credits",buildCredits);});
 musicBtn.id="music-toggle-btn";
 musicBtn.setAttribute("aria-pressed",musicOn?"true":"false");
 rateRow.appendChild(musicBtn);
 scr.appendChild(rateRow);
 var planRow=el("div","row");
 planRow.style.justifyContent="center";planRow.style.marginTop="1.2vh";
 var planSetBtn=makeBtn("📋 "+L("今日计划设置","Today's Plan settings"),
  "green small",function(){go("plan-settings",buildPlanSettings);});
 planSetBtn.id="plan-settings-btn-parent";planRow.appendChild(planSetBtn);
 var listenBtn2=makeBtn("🎧 "+L("熏听","Listening"),"blue small",
  function(){go("listening",buildListening);});
 planRow.appendChild(listenBtn2);
 var weakBtn2=makeBtn("🎯 "+L("错词本","Weak Words"),"pink small",
  function(){go("weak-words",buildWeakWords);});
 planRow.appendChild(weakBtn2);
 scr.appendChild(planRow);
 var myRow=el("div","row");myRow.style.justifyContent="center";myRow.style.marginTop="1.2vh";
 var importBtn=makeBtn("📥 "+L("导入绘本","Import book"),"green small",function(){
  startMyImport(function(){showScreen("credits",buildCredits);});});
 importBtn.id="my-import-btn-parent";myRow.appendChild(importBtn);
 var makeBtn2=makeBtn("✏️ "+L("做绘本","Make a book"),"pink small",function(){
  startMyMaker(null);});
 makeBtn2.id="my-make-btn-parent";myRow.appendChild(makeBtn2);
 var manageBtn=makeBtn("🗂️ "+L("我的绘本与链接","My Books & Links"),"blue small",function(){
  go("my-manage",buildMyManage);});
 manageBtn.id="my-manage-btn-parent";myRow.appendChild(manageBtn);
 myRow.appendChild(el("div","badge","💾 "+myFmtSize(myBooksTotalSize())));
 scr.appendChild(myRow);
 var ocrRow=el("div","row");ocrRow.style.justifyContent="center";
 ocrRow.style.marginTop="1.2vh";ocrRow.style.alignItems="center";
 ocrRow.appendChild(el("div","",LB("导入自动识字（OCR）","Auto-OCR on import")));
 var ocrTgl=makeBtn(myAutoOcrOn()?
  "🔍 "+L("开（无文字自动识字）","On (auto when no text)"):
  "🔍 "+L("关（手动点识字）","Off (manual OCR)"),
  myAutoOcrOn()?"green small":"ghost small",function(){
   setMyAutoOcr(!myAutoOcrOn());showScreen("credits",buildCredits);});
 ocrTgl.id="auto-ocr-toggle-btn";
 ocrTgl.setAttribute("aria-pressed",myAutoOcrOn()?"true":"false");
 ocrRow.appendChild(ocrTgl);
 /* v5.2: no OCR below Android 6.0 (API 23) -- hide the toggle */
 if(typeof myOcrSupported!=="function"||myOcrSupported())
  scr.appendChild(ocrRow);
 /* v4.8: auto-read next book after finishing (default ON) */
 var nextRow=el("div","row");nextRow.style.justifyContent="center";
 nextRow.style.marginTop="1.2vh";nextRow.style.alignItems="center";
 nextRow.appendChild(el("div","",LB("读完自动读下一本","Auto-read next book")));
 function autoNextLabel(){
  return autoNextBookOn()?
   "⏭️ "+L("开（读完 5 秒后读下一本）","On (next book after 5s)"):
   "⏭️ "+L("关（读完停下选书）","Off (stop and choose)");
 }
 var nextTgl=makeBtn(autoNextLabel(),
  autoNextBookOn()?"green small":"ghost small",function(){
   setAutoNextBook(!autoNextBookOn());
   nextTgl.textContent=autoNextLabel();
   nextTgl.className="btn focusable "+
    (autoNextBookOn()?"green small":"ghost small");
   nextTgl.setAttribute("aria-pressed",autoNextBookOn()?"true":"false");
  });
 nextTgl.id="auto-next-toggle-btn";
 nextTgl.setAttribute("aria-pressed",autoNextBookOn()?"true":"false");
 nextRow.appendChild(nextTgl);
 scr.appendChild(nextRow);
 var row=el("div","row");row.style.justifyContent="center";row.style.marginTop="1.6vh";
 row.appendChild(makeBtn("🔊 "+L("声音测试","Sound Test"),"green small",function(){
  updateTtsStatus();
  playClip("sound-s","Sss. Sss, sun.").then(function(){
   updateTtsStatus();
   return speak("你好，这是中文朗读测试。","zh");
  }).then(function(){
   updateTtsStatus();
   speak("Hello, this is the English voice test.","en");
  });
 }));
 row.appendChild(makeBtn("🗑️ "+L("清除进度（星星清零）","Clear progress"),"pink small",function(){
  showModal(L("确定要清除星星和进度吗？","Clear all stars and progress?"),[
   {label:L("取消","Cancel"),"cls":"green",fn:function(){}},
   {label:L("确定清除","Clear"),"cls":"pink",fn:function(){
     progress={stars:0,played:{items:{},diff:{},booksRead:0,week:{key:"",stars:0}},starDays:{date:"",counts:{}},whyDays:{date:"",cards:[]},sentenceDays:{date:"",items:[]}};stickerQueue=[];starCapNoted={};store.set("ktv-unlocked-sets",0);store.set("ktv-phonics-migrated",null);store.set("ktv-book-state",null);saveProgress();updateStarBadges();
     showModal(L("已清除，重新开始集星星吧！⭐","Cleared. Start collecting stars again! ⭐"),
      [{label:L("好的","OK"),"cls":"green",fn:function(){}}]);
   }}]);
 }));
 var updBtn2=makeBtn(isWeb()?"⬇️ "+L("下载电视版 APK","Download TV APK")
   :"🔄 "+L("检查更新","Check for updates"),"blue small",function(){isWeb()?downloadApk():checkForUpdates();});
 updBtn2.id="check-update-btn-parent";row.appendChild(updBtn2);
 row.appendChild(makeBtn("⬅ "+L("返回首页","Home"),"blue small",function(){goHome();}));
 scr.appendChild(row);
 updateTtsStatus();
 setTimeout(updateTtsStatus,1500);
}
function updateTtsStatus(){
 var e=document.getElementById("tts-status");if(!e)return;
 var st=(typeof ttsStatus==="function")?ttsStatus():null;
 if(!st){e.textContent=L("TTS 状态：非安卓应用环境（浏览器预览）","TTS status: not in the Android app (browser preview)");return;}
 e.textContent=L("TTS 状态：","TTS status: ")+
  (st.initDone?(st.ready?L("引擎已就绪","engine ready"):L("引擎初始化失败","engine failed")):L("引擎初始化中…","engine starting…"))+
  " · "+L("英文语音包 ","English voice ")+(st.enAvailable?"✅":"❌")+
  " · "+L("中文语音包 ","Chinese voice ")+(st.zhAvailable?"✅":"❌")+
  (st.engine?(" · "+st.engine):"")+
  L("（内置音频不受影响）"," (bundled audio unaffected)");
}

/* ============ check for updates (v2.5 button; v2.8 silent launch
   check once a day showing a home banner, user approved). Fetches
   releases/version.json from the public GitHub repo, compares with the
   native PackageInfo version, and on request downloads the APK via the
   native bridge (progress %) and hands it to the system installer,
   which always asks the user to confirm. */
var APK_DOWNLOAD_URL="https://github.com/sddxac/kids-tv-learning/releases/latest/download/kids-tv-learning.apk";
function downloadApk(){window.open(APK_DOWNLOAD_URL,"_blank");}
var UPDATE_JSON_URL="https://raw.githubusercontent.com/sddxac/kids-tv-learning/main/releases/version.json";
/* v5.1: China mirror on Gitee (GitHub is often unreachable in China).
   Update check tries GitHub first, then Gitee; APK download likewise
   falls back to the Gitee release asset (apkUrlGitee in version.json). */
var UPDATE_JSON_URL_GITEE="https://gitee.com/sddxac/kids-tv-learning/raw/master/releases/version.json";
var UPDATE_APK_URL_PREFIX_GITEE="https://gitee.com/sddxac/kids-tv-learning/releases/download/";
var UPDATE_APK_BASE="https://raw.githubusercontent.com/sddxac/kids-tv-learning/main/releases/";
/* v2.9: APKs now ship as GitHub Release assets (download counts visible,
   repo stops growing). version.json carries apkUrl; only this repo's
   release-download prefix is trusted, else fall back to apkFile. */
var UPDATE_APK_URL_PREFIX="https://github.com/sddxac/kids-tv-learning/releases/download/";
function validApkUrl(url,prefix){
 return typeof url==="string"&&url.indexOf(prefix)===0&&
  /^[A-Za-z0-9._\/-]+\.apk$/.test(url.slice(prefix.length));
}
function updateApkUrl(remote,source){
 if(source==="gitee"&&remote&&validApkUrl(remote.apkUrlGitee,UPDATE_APK_URL_PREFIX_GITEE))
  return remote.apkUrlGitee;
 if(remote&&validApkUrl(remote.apkUrl,UPDATE_APK_URL_PREFIX))
  return remote.apkUrl;
 if(remote&&validApkUrl(remote.apkUrlGitee,UPDATE_APK_URL_PREFIX_GITEE))
  return remote.apkUrlGitee;
 return UPDATE_APK_BASE+remote.apkFile;
}
/* Ordered download candidates: source first, other mirror as fallback. */
function updateApkUrls(remote,source){
 var urls=[updateApkUrl(remote,source)];
 var other=updateApkUrl(remote,source==="gitee"?"github":"gitee");
 if(other&&urls.indexOf(other)<0)urls.push(other);
 return urls;
}
/* Fetch version.json: race GitHub vs Gitee mirror, fastest valid
   response wins (auto-connects to the fastest server for this user);
   one side failing/invalid just waits for the other, rejects only
   when both fail. APK then downloads from the winning source first,
   falling back to the other mirror on download failure. */
function fetchUpdateRemote(){
 return new Promise(function(resolve,reject){
  var settled=false,failed=0;
  function trySource(url,source){
   nativeFetch(url).then(function(remote){
    if(settled)return;
    if(updateState({versionCode:0},remote)==="invalid"){
     if(++failed>=2)reject(new Error("bad version file"));
     return;
    }
    settled=true;resolve({remote:remote,source:source});
   }).catch(function(){
    if(!settled&&++failed>=2)reject(new Error("update check failed"));
   });
  }
  trySource(UPDATE_JSON_URL,"github");
  trySource(UPDATE_JSON_URL_GITEE,"gitee");
 });
}
var updateBusy=false;
var updateCheckSeq=0; /* v2.7: Cancel invalidates the in-flight check */
var updateDownloadSeq=0; /* v2.7: cancel-download token */
function currentAppVersion(){
 if(nativeBridge&&nativeBridge.appVersion){
  try{var v=JSON.parse(nativeBridge.appVersion());
   if(v&&typeof v.versionCode==="number")return v;}catch(e){}
 }
 return {versionCode:0,versionName:"?"};
}
/* Pure compare, unit-tested: returns "latest" | "newer" | "invalid". */
function updateState(cur,remote){
 if(!remote||typeof remote.versionCode!=="number"||
    !/^[A-Za-z0-9._-]+\.apk$/.test(String(remote.apkFile||"")))return "invalid";
 return remote.versionCode>cur.versionCode?"newer":"latest";
}
window.__updateProgress=function(pct){
 if(!updateBusy)return; /* cancelled download: ignore late progress */
 var t=document.getElementById("modal-text");
 if(t)t.textContent=L("正在下载新版… ","Downloading update… ")+pct+"%";
};
/* v3.0: one cancellation path shared by Cancel button and Back key */
function cancelUpdateCheck(){updateCheckSeq++;}
function cancelUpdateDownloadFlow(){
 updateDownloadSeq++;updateBusy=false;
 if(nativeBridge&&nativeBridge.cancelUpdateDownload)
  try{nativeBridge.cancelUpdateDownload();}catch(e){}
 showToast(L("已取消下载","Download cancelled"));
}
function checkForUpdates(){
 if(isWeb()){
  showModal(L("🌐 这是网页版，不用检查更新：刷新页面就是最新版，进度保存在这个浏览器里。",
   "🌐 This is the web version — no update check needed: refresh the page for the latest, progress stays in this browser."),
   [{label:L("好的","OK"),cls:"green",fn:function(){}}]);
  return;
 }
 if(updateBusy)return;
 sndPop();
 var cur=currentAppVersion();
 var seq=++updateCheckSeq;
 showModal(L("正在检查更新…（当前 v","Checking for updates… (current v")+cur.versionName+"）",
  [{label:L("取消","Cancel"),cls:"green",fn:cancelUpdateCheck}],
  {onDismiss:cancelUpdateCheck});
 fetchUpdateRemote().then(function(got){
  if(seq!==updateCheckSeq)return; /* cancelled: ignore late result */
  var remote=got.remote;
  var state=updateState(cur,remote);
  if(state==="invalid")throw new Error("bad version file");
  if(state==="latest"){
   showModal(L("✅ 已经是最新版 v","✅ You are on the latest version v")+cur.versionName,
    [{label:L("好的","OK"),cls:"green",fn:function(){}}]);
   return;
  }
  pendingUpdate=remote;pendingUpdateSource=got.source;
  showUpdateAvailable(cur,remote,got.source);
 }).catch(function(){
  if(seq!==updateCheckSeq)return; /* cancelled: ignore late failure */
  showModal(L("😕 检查更新失败，请确认电视已联网后再试。",
              "😕 Update check failed. Please check the TV is online and try again."),
   [{label:L("好的","OK"),cls:"green",fn:function(){}}]);
 });
}

/* v2.8: silent launch check (APK only, max once/day, fail silent).
   A newer version only adds a home banner; install still needs the
   user to tap through the existing download + system confirm flow. */
var pendingUpdate=null;
var pendingUpdateSource="github";
function showUpdateAvailable(cur,remote,source){
 var notes=L(remote.notesZh||"",remote.notesEn||"");
 showModal(L("🎉 有新版 v","🎉 New version v")+remote.versionName+
   L("（当前 v"," (current v")+cur.versionName+"）"+
   (notes?"\n"+notes:"")+
   L("\n下载后系统会请你确认安装，进度不会丢。",
     "\nAfter downloading, the system will ask you to confirm the install. Progress is kept."),
  [{label:L("⬇️ 下载并安装","⬇️ Download & install"),cls:"green",
    fn:function(){downloadUpdate(remote,source);}},
   {label:L("以后再说","Later"),cls:"ghost",fn:function(){}}]);
}
function updateBannerBtn(){
 var b=makeBtn("🎉 "+L("有新版 v","New version v")+pendingUpdate.versionName+
  L("，点此更新"," — tap to update"),"green",function(){
   showUpdateAvailable(currentAppVersion(),pendingUpdate,pendingUpdateSource);});
 b.id="update-banner";
 return b;
}
function silentUpdateCheck(){
 if(isWeb()||updateBusy)return;
 var today=new Date().toISOString().slice(0,10);
 if(store.get("ktv-update-check-day","")===today)return;
 store.set("ktv-update-check-day",today);
 var cur=currentAppVersion();
 fetchUpdateRemote().then(function(got){
  var remote=got.remote;
  if(updateState(cur,remote)!=="newer")return;
  pendingUpdate=remote;pendingUpdateSource=got.source;
  var scr=document.getElementById("screen-home");
  if(scr&&!document.getElementById("update-banner"))
   scr.insertBefore(updateBannerBtn(),scr.firstChild);
 }).catch(function(){}); /* silent */
}
function downloadUpdate(remote,source){
 if(updateBusy)return; /* v3.0: no overlapping downloads */
 if(nativeBridge&&nativeBridge.canInstallUpdates&&
    !nativeBridge.canInstallUpdates()){
  showModal(L("第一次更新需要允许本应用安装新版：点「去设置」打开「允许安装未知应用」，回来再点一次检查更新。",
              "First update needs permission: tap Settings, allow installing unknown apps for this app, then check for updates again."),
   [{label:L("⚙️ 去设置","⚙️ Settings"),cls:"green",fn:function(){
      if(nativeBridge.openInstallSettings)nativeBridge.openInstallSettings();}},
    {label:L("取消","Cancel"),cls:"ghost",fn:function(){}}]);
  return;
 }
 if(!nativeBridge||!nativeBridge.downloadUpdate){
  showModal(L("😕 这个环境不能下载安装，请在电视应用里检查更新。",
              "😕 Downloads need the TV app."),
   [{label:L("好的","OK"),cls:"green",fn:function(){}}]);
  return;
 }
 updateBusy=true;
 var dseq=++updateDownloadSeq;
 showModal(L("正在下载新版… 0%","Downloading update… 0%"),
  [{label:L("取消下载","Cancel download"),cls:"ghost",
    fn:cancelUpdateDownloadFlow}],
  {onDismiss:cancelUpdateDownloadFlow});
 /* v3.1: cancel -> immediate retry can reach native while the old
    download thread is still finishing; native then answers "download
    already running". That is not a failure: wait and retry quietly
    (bounded), keeping the downloading dialog up. A cancelled payload
    never shows a modal either. */
 var attempts=0;
 var apkUrls=updateApkUrls(remote,source),urlIdx=0;
 function attemptDownload(){
  if(dseq!==updateDownloadSeq)return; /* cancelled while waiting */
  var id="cb"+(++cbSeq);
  cbMap[id]=function(payload){
   if(dseq!==updateDownloadSeq)return; /* cancelled: no surprise modal */
   var res={};try{res=JSON.parse(payload);}catch(e){}
   if(res.cancelled){updateBusy=false;return;}
   if(res.error==="download already running"&&attempts<40){
    attempts++;setTimeout(attemptDownload,500);return;
   }
   if(!res.ok&&urlIdx+1<apkUrls.length){
    urlIdx++;attempts=0;attemptDownload();return;
   }
   updateBusy=false;
   if(res.ok){
    showModal(L("📦 下载完成，请在系统弹窗里确认安装。",
                "📦 Downloaded. Please confirm the install in the system dialog."),
     [{label:L("好的","OK"),cls:"green",fn:function(){}}]);
   }else{
    showModal(L("😕 下载失败，请确认联网后再试一次。",
                "😕 Download failed. Please check the connection and try again."),
     [{label:L("好的","OK"),cls:"green",fn:function(){}}]);
   }
  };
  try{
   nativeBridge.downloadUpdate(apkUrls[urlIdx],
    remote.apkSize||0,id);
  }catch(e){cbMap[id]('{"error":"bridge"}');}
 }
 attemptDownload();
}

/* background stars + boot */
(function(){
 var bg=$("#bg");
 for(var i=0;i<46;i++){
  var s=el("div","star-bg","✦");
  s.style.left=rand(98)+"vw";s.style.top=rand(94)+"vh";
  s.style.fontSize=(0.7+Math.random()*1.3)+"vw";
  s.style.animationDelay=(Math.random()*2.6)+"s";
  bg.appendChild(s);
 }
 showScreen("home",buildHome);
 silentUpdateCheck();
})();
