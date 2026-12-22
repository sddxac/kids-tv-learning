"use strict";
/* Home screen, stickers, credits (parent gate). */
function buildHome(scr){
 var head=el("div","row");head.style.alignItems="center";head.style.gap="2vw";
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
 var headRight=el("div","row");headRight.style.alignItems="center";headRight.style.flexWrap="nowrap";
 headRight.appendChild(langSelector());
 headRight.appendChild(el("div","badge star-count","⭐ "+progress.stars));
 head.appendChild(headRight);
 scr.appendChild(head);

 var advRow=el("div","row");advRow.style.justifyContent="center";
 advRow.style.marginBottom="1vh";
 var advBtn=makeBtn("🗺️ "+L("今日冒险","Today's Adventure")+" 🧰","pink",
  function(){adventureState=null;go("adventure",buildAdventure);});
 advBtn.id="adventure-btn";advBtn.style.fontSize="2.3vw";
 advBtn.style.padding="1.8vh 4vw";
 advRow.appendChild(advBtn);
 /* Continue reading (v2.3): resume last book at remembered page. */
 if(typeof continueReadingEntry==="function"){
  var cont=continueReadingEntry();
  if(cont){
   var contBtn=makeBtn("▶️ "+L("继续阅读","Continue")+" "+cont.cover,
    "green",function(){sndPop();cont.open();});
   contBtn.id="home-continue-btn";
   contBtn.style.fontSize="2vw";contBtn.style.padding="1.8vh 2.6vw";
   advRow.appendChild(contBtn);
  }
 }
 scr.appendChild(advRow);
 var grid=el("div","");grid.id="home-grid";
 var tiles=[
  ["🔤","自然拼读","Phonics","听音 · 拼读游戏","Sounds · Blending games","linear-gradient(160deg,#ff8c42,#f45d22)",function(){go("phonics",buildPhonicsMenu);}],
  ["🔢","小学数学","Maths","数数 · 加减 · 钟表","Counting · Sums · Clock","linear-gradient(160deg,#3d8bfd,#1f5fc0)",function(){go("maths",buildMathsMenu);}],
  ["🧠","数学思维","Thinking","规律 · 记忆 · 迷宫","Patterns · Memory · Maze","linear-gradient(160deg,#8b5cf6,#6538c9)",function(){go("thinking",buildThinkingMenu);}],
  ["📚","绘本阅读","Picture Books","在线新书 + 离线绘本","Online + offline books","linear-gradient(160deg,#2fbf71,#1d8a4f)",function(){go("books",buildBooksMenu);}],
  ["❓","十万个为什么","Why?","问答 + 探索世界","Questions + Explore","linear-gradient(160deg,#ef5da8,#b93a7d)",function(){go("why",buildWhyMenu);}]
 ];
 tiles.forEach(function(t){
  var b=el("button","home-tile focusable");
  b.style.background=t[5];
  b.innerHTML='<div class="icon">'+t[0]+'</div><div class="name">'+LB(t[1],t[2])+'</div>'+
   '<div class="desc">'+LB(t[3],t[4])+"</div>";
  b.addEventListener("click",function(){sndPop();t[6]();});
  grid.appendChild(b);
 });
 scr.appendChild(grid);

 /* Next-sticker progress bar (v1.8), updated live by updateStarBadges. */
 var stickerRow=el("div","");
 stickerRow.style.cssText="width:62vw;margin:0 auto 1.2vh;text-align:center";
 var stickerTxt=el("div","");stickerTxt.id="next-sticker-text";
 stickerTxt.style.cssText="font-size:1.6vw;font-weight:bold;margin-bottom:.7vh";
 stickerRow.appendChild(stickerTxt);
 var track=el("div","");
 track.style.cssText="height:2.2vh;background:rgba(255,255,255,.22);"+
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
 var rateRow=el("div","row");
 rateRow.style.justifyContent="center";rateRow.style.alignItems="center";
 rateRow.style.gap="1.5vw";rateRow.style.marginBottom="1.2vh";
 rateRow.appendChild(el("div","",LB("朗读语速","Speech rate")));
 rateRow.appendChild(rateSelector());
 scr.appendChild(rateRow);
 var foot=el("div","row");foot.style.justifyContent="center";
 foot.appendChild(makeBtn("🏆 "+L("我的贴纸","My Stickers"),"purple small",function(){go("stickers",buildStickers);}));
 foot.appendChild(makeBtn("👨‍👩‍👧 "+L("家长区 / 关于","Parents / About"),"ghost small",parentGate));
 foot.appendChild(makeBtn("🚪 "+L("退出","Exit"),"ghost small",showExitConfirm));
 scr.appendChild(foot);
 setFocus(advBtn);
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
  ["<b>儿童学习乐园 v2.3</b> · 为 5 岁孩子设计的电视学习应用：无广告、无登录、无数据收集，进度只存在本机。语言可在右上角切换：中文 / English / 中英对照。",
   "<b>Kids Learning Park v2.3</b> · A TV learning app for a 5-year-old: no ads, no login, no data collection, progress stays on this device. Switch language at the top right: 中文 / English / 中英对照."],
  ["<b>内容来源与许可</b>","<b>Sources & licences</b>"],
  ["· 在线绘本：Global Digital Library，许多绘本来自 StoryWeaver（Pratham Books）。只展示 CC BY 许可的书，每本标注书名、出版方与许可。",
   "· Online books: Global Digital Library, many from StoryWeaver (Pratham Books). CC BY books only, each credited with title, publisher and licence."],
  ["· 探索世界：139 个主题的趣味小知识为本应用原创（离线可看）；「和大人一起读」为中文/英文维基百科摘要，CC BY-SA 3.0，页面标注来源。",
   "· Explore: hand-written fun facts for 139 topics (work offline); 'Read with a grown-up' shows Chinese/English Wikipedia summaries, CC BY-SA 3.0, credited on each page."],
  ["· Phonics 顺序：Letters and Sounds 经典顺序；单词为常见可拼读词（Dyslexia Steps CC BY 4.0 / Dolch 公版）。未复制商业教材。",
   "· Phonics order: classic Letters and Sounds; decodable words (Dyslexia Steps CC BY 4.0 / Dolch public domain). No commercial scheme copied."],
  ["· 离线绘本与十万个为什么问答（中英）：本应用原创，事实经核对、表述保守。图标为 emoji 与自绘 SVG；音效由 WebAudio 合成。",
   "· Offline books and Why? Q&A (Chinese + English): original to this app, facts checked. Icons are emoji and hand-drawn SVG; effects are WebAudio."],
  ["· <b>内置朗读</b>：Phonics 发音、离线绘本、十万个为什么问答均为预生成音频（中英双语），离线可用，不依赖设备语音包。在线绘本与探索世界用在线朗读（需联网，失败自动改用设备语音）；数学/思维讲解为内置音频。",
   "· <b>Bundled narration</b>: Phonics, offline books and Why? cards use pre-generated audio (Chinese + English), offline, no voice pack needed. Online books and Explore use online narration (needs internet, falls back to device voice); maths/thinking prompts are bundled audio."],
  ["<b>使用提示</b>","<b>Tips</b>"],
  ["· 电视：方向键移动，确认键选择，返回键后退。手机：横屏触摸也可玩（电视优先，手机基本可用）。",
   "· TV: arrow keys move, OK selects, Back returns. Phone: landscape touch works too (TV-first design)."],
  ["· 在线绘本与探索世界需要联网；离线内容无网也能用。书目缓存 24 小时。",
   "· Online books and Explore need internet; offline content works without. Catalog cached 24 hours."],
  ["· 若在线朗读无声，先确认已联网；点下方「声音测试」可测内置+在线朗读。",
   "· If online narration is silent, check the internet connection; Sound Test below tests bundled + online narration."],
  ["· <span id=\"tts-status\">…</span>","· <span id=\"tts-status\">…</span>"],
  ["· 更新：直接安装新版 APK 覆盖即可（同一签名），进度与语言选择保留。",
   "· Updates: install the new APK over the old one (same signature); progress and language choice are kept."]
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
 scr.appendChild(rateRow);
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
})();
