"use strict";
/* v3.7: Today's Plan (parent-configurable daily checklist), Listening
   (pure-audio playlist from existing bundled/my-book audio) and the
   Weak Words book (explicit list from progress data + targeted
   practice). Original implementation; feature ideas only were inspired
   by a competitor analysis. Loaded after adventure.js, before home.js.
   All state is localStorage, so it survives install-over updates. */

/* ================= Today's Plan ================= */
var PLAN_STEPS=[
 {id:"phonics",icon:"🔤",zh:"自然拼读",en:"Phonics",
  descZh:"拼读 + 听音各一题",descEn:"Blend + listen, one each"},
 {id:"maths",icon:"🔢",zh:"小学数学",en:"Maths",
  descZh:"两道数学题",descEn:"Two maths questions"},
 {id:"thinking",icon:"🧠",zh:"数学思维",en:"Thinking",
  descZh:"两道思维题",descEn:"Two thinking questions"},
 {id:"book",icon:"📖",zh:"读一本绘本",en:"Read a book",
  descZh:"读完一本绘本",descEn:"Finish one picture book"},
 {id:"listening",icon:"🎧",zh:"熏听一会儿",en:"Listening time",
  descZh:"听完一首/一段音频",descEn:"Finish one audio track"}
];
function planToday(){return new Date().toISOString().slice(0,10);}
function planConfig(){
 var c=store.get("ktv-plan-config",null);
 if(!c||typeof c!=="object")c={};
 if(!c.steps||typeof c.steps!=="object")c.steps={};
 PLAN_STEPS.forEach(function(s){
  if(typeof c.steps[s.id]!=="boolean")c.steps[s.id]=true;});
 c.lock=c.lock===true;
 return c;
}
function savePlanConfig(c){store.set("ktv-plan-config",c);}
function planDay(){
 var d=store.get("ktv-plan-day",null);
 if(!d||d.date!==planToday())
  d={date:planToday(),done:{},celebrated:false,override:false};
 if(!d.done||typeof d.done!=="object")d.done={};
 return d;
}
function savePlanDay(d){store.set("ktv-plan-day",d);}
function planEnabledSteps(){
 var c=planConfig();
 return PLAN_STEPS.filter(function(s){return c.steps[s.id];});
}
function planProgress(){
 var steps=planEnabledSteps(),d=planDay();
 var done=steps.filter(function(s){return d.done[s.id];}).length;
 /* v4.2: empty plan (all steps off) is complete — never locks. */
 return {done:done,total:steps.length,
  complete:done>=steps.length};
}
/* Gentle lock: only when parent turned it on, plan unfinished, and no
   parent override today. Plan/listening/weak/parent screens stay open. */
function planLocked(){
 var c=planConfig();
 return c.lock&&!planDay().override&&!planProgress().complete;
}
function markPlanDone(stepId){
 var d=planDay();
 if(d.done[stepId])return false;
 d.done[stepId]=true;savePlanDay(d);
 var p=planProgress();
 if(p.complete&&!d.celebrated){
  d.celebrated=true;savePlanDay(d);
  celebrate(5,"","today-plan");
  mascotReact("cheer");
  showModal("🏆 "+L("今日计划全部完成！太棒啦！⭐⭐⭐⭐⭐",
   "Today's Plan complete! Amazing work! ⭐⭐⭐⭐⭐"),
   [{label:L("好的","OK"),cls:"green",fn:function(){}}]);
 }
 return true;
}
function planStepLabel(s){return s.icon+" "+L(s.zh,s.en);}
function startPlanStep(stepId){
 if(stepId==="book"){
  var idx=Math.floor(Date.now()/86400000)%OFFLINE_BOOKS.length;
  go("reader-offline",function(s){buildOfflineReader(s,idx,0,false);});
  showToast(L("读完这本绘本，计划就完成一步啦 📖",
   "Finish this book to tick the plan step 📖"));
  return;
 }
 if(stepId==="listening"){go("listening",buildListening);return;}
 var steps;
 if(stepId==="phonics")steps=["blend","listen"];
 else if(stepId==="maths"){
  var mk=adventureSteps().filter(function(x){
   return x.indexOf("maths:")===0;});
  steps=mk.length?mk:["maths:count","maths:add10"];
 }else if(stepId==="thinking"){
  var tk=adventureSteps().filter(function(x){
   return x.indexOf("think:")===0;});
  steps=tk.length?tk:["think:pattern","think:odd"];
 }else return;
 adventureState={steps:steps,idx:0,score:0,planStep:stepId};
 go("adventure",buildAdventure);
}
function buildPlan(scr){
 topBar(scr,"📋 "+L("今日计划","Today's Plan"));
 var p=planProgress(),d=planDay(),c=planConfig();
 scr.appendChild(el("p","subtitle",LB(
  "今天完成了 "+p.done+" / "+p.total+" 步"+(p.complete?"，全部完成啦！🏆":"，加油！"),
  "Done "+p.done+" of "+p.total+" steps today"+(p.complete?" — all complete! 🏆":" — keep going!"))));
 var list=el("div","grow");list.id="plan-list";
 list.style.overflowY="auto";list.style.minHeight="0";
 planEnabledSteps().forEach(function(s){
  var done=!!d.done[s.id];
  var b=el("button","btn focusable plan-step "+(done?"green":"blue"));
  b.id="plan-step-"+s.id;
  b.style.cssText="display:flex;width:78vw;margin:0 auto 1.4vh;"+
   "justify-content:space-between;text-align:left;padding:1.6vh 2.4vw";
  b.innerHTML="<span>"+(done?"✅":"⬜")+" "+esc(planStepLabel(s))+
   ' <span class="lang-sub">'+esc(L(s.descZh,s.descEn))+"</span></span>"+
   "<span>"+(done?L("完成","Done"):L("开始 ▶","Start ▶"))+"</span>";
  b.addEventListener("click",function(){
   sndPop();
   if(done)showToast(L("这一步今天已经完成啦 ✅","Already done today ✅"));
   else startPlanStep(s.id);
  });
  list.appendChild(b);
 });
 if(!planEnabledSteps().length)
  list.appendChild(el("p","subtitle",LB(
   "家长还没有选今日计划的步骤，去家长区设置吧。",
   "No plan steps chosen yet — a grown-up can set them in Parents.")));
 scr.appendChild(list);
 var row=el("div","row");row.style.justifyContent="center";
 row.appendChild(makeBtn("🗺️ "+L("今日冒险","Today's Adventure"),"pink small",
  function(){
   if(planLocked()){planLockModal();return;}
   adventureState=null;go("adventure",buildAdventure);}));
 var setBtn=makeBtn("⚙️ "+L("家长设置计划","Parent: set plan"),"ghost small",
  function(){parentGateCheck(function(){
   go("plan-settings",buildPlanSettings);});});
 setBtn.id="plan-settings-btn";row.appendChild(setBtn);
 scr.appendChild(row);
 var first=$(".plan-step",scr);if(first)setFocus(first);
}
function buildPlanSettings(scr){
 topBar(scr,"⚙️ "+L("今日计划设置","Today's Plan settings"));
 scr.appendChild(el("p","subtitle",LB(
  "选每天要做的步骤；改动从今天起生效，已完成的不会丢。",
  "Choose the daily steps. Changes apply today; finished steps stay done.")));
 var c=planConfig();
 var list=el("div","grow");list.style.overflowY="auto";list.style.minHeight="0";
 PLAN_STEPS.forEach(function(s){
  var on=c.steps[s.id];
  var b=el("button","btn focusable plan-toggle "+(on?"green":"ghost"));
  b.id="plan-toggle-"+s.id;
  b.setAttribute("aria-pressed",on?"true":"false");
  b.style.cssText="display:flex;width:78vw;margin:0 auto 1.4vh;"+
   "justify-content:space-between;padding:1.5vh 2.4vw";
  b.innerHTML="<span>"+esc(planStepLabel(s))+"</span><span>"+
   (on?L("开 ✅","On ✅"):L("关","Off"))+"</span>";
  b.addEventListener("click",function(){
   var cfg=planConfig();cfg.steps[s.id]=!cfg.steps[s.id];
   savePlanConfig(cfg);sndPop();
   showScreen("plan-settings",buildPlanSettings);
  });
  list.appendChild(b);
 });
 var lockBtn=el("button","btn focusable "+(c.lock?"pink":"ghost"));
 lockBtn.id="plan-lock-toggle";
 lockBtn.setAttribute("aria-pressed",c.lock?"true":"false");
 lockBtn.style.cssText="display:flex;width:78vw;margin:0 auto 1.4vh;"+
  "justify-content:space-between;padding:1.5vh 2.4vw";
 lockBtn.innerHTML="<span>🔒 "+esc(L("先做完今日计划，再自由玩",
  "Finish the plan before free play"))+"</span><span>"+
  (c.lock?L("开 ✅","On ✅"):L("关","Off"))+"</span>";
 lockBtn.addEventListener("click",function(){
  var cfg=planConfig();cfg.lock=!cfg.lock;savePlanConfig(cfg);sndPop();
  showScreen("plan-settings",buildPlanSettings);
 });
 list.appendChild(lockBtn);
 list.appendChild(el("p","footer-note",LB(
  "锁定是温柔的：计划页、熏听、错词本和家长区一直能进，家长验证可当天解除。",
  "The lock is gentle: Plan, Listening, Weak Words and Parents stay open, and a grown-up can lift it for today.")));
 scr.appendChild(list);
}
function planLockModal(){
 showModal("📋 "+L("先做完今日计划，再自由玩哦！",
  "Finish Today's Plan first, then free play!"),
  [{label:L("去做今日计划 ▶","Go to Today's Plan ▶"),cls:"green",
    fn:function(){go("plan",buildPlan);}},
   {label:L("家长解除（今天）","Grown-up: lift for today"),cls:"ghost",
    fn:function(){parentGateCheck(function(){
     var d=planDay();d.override=true;savePlanDay(d);
     showToast(L("今天已解除锁定，自由玩吧 🎉",
      "Unlocked for today — free play! 🎉"));
     goHome();
    });}}]);
}
/* Book finished anywhere ticks the plan book step. */
var _recordBookReadBase=recordBookRead;
recordBookRead=function(){
 _recordBookReadBase();
 markPlanDone("book");
};

/* ================= Listening (熏听) ================= */
/* Playlists built only from audio already in the app: offline-book
   narration, phonics words/sentences, Why? cards, my-books audio. */
function listenLangSuffixes(){
 var m=langMode();
 return m==="zh"?["zh"]:m==="en"?["en"]:["en","zh"];
}
function listeningPlaylists(){
 var lists=[];
 var bookTracks=OFFLINE_BOOKS.map(function(b,bi){
  var clips=[];
  b.pages.forEach(function(pg,pi){
   listenLangSuffixes().forEach(function(lang){
    clips.push("book-"+bi+"-"+pi+"-"+lang);});
  });
  return {id:"book-"+bi,icon:b.cover,zh:b.zhTitle,en:b.title,
   clips:clips,fallback:b.title};
 });
 lists.push({id:"books",icon:"📖",zh:"绘本朗读",en:"Story books",
  tracks:bookTracks});
 var wordTracks=[];
 unlockedBlendWords().slice(0,24).forEach(function(w){
  wordTracks.push({id:"word-"+w[0],icon:w[1],zh:"单词 "+w[0],
   en:"Word "+w[0],clips:["word-"+w[0]],fallback:w[0]+"."});
 });
 SENTENCES.forEach(function(s,i){
  wordTracks.push({id:"sentence-"+i,icon:s[1],zh:"句子 "+(i+1),
   en:"Sentence "+(i+1),clips:["sentence-"+i],fallback:s[0]});
 });
 lists.push({id:"phonics",icon:"🔤",zh:"拼读单词与句子",
  en:"Phonics words & sentences",tracks:wordTracks});
 var whyTracks=WHY_CARDS.map(function(card,i){
  return {id:"why-"+i,icon:card[1],zh:card[2],en:card[5],
   clips:listenLangSuffixes().map(function(lang){
    return "why-"+i+"-"+lang;}),
   fallback:card[5]};
 });
 lists.push({id:"why",icon:"🌈",zh:"十万个为什么",en:"Why? questions",
  tracks:whyTracks});
 var myTracks=[];
 if(typeof myBooks==="function")myBooks().forEach(function(book){
  if(book.audio&&book.audio.ref)
   myTracks.push({id:"my-"+book.id+"-book",icon:"📕",
    zh:book.title,en:book.title,myRef:book.audio.ref});
  (book.pages||[]).forEach(function(pg,pi){
   if(pg.audio)
    myTracks.push({id:"my-"+book.id+"-"+pi,icon:"🎙️",
     zh:book.title+" · "+(pi+1),en:book.title+" · "+(pi+1),
     myRef:pg.audio});
  });
 });
 if(myTracks.length)
  lists.push({id:"my",icon:"💛",zh:"我的绘本音频",en:"My book audio",
   tracks:myTracks});
 return lists;
}
var listenState=null; /* {listId,tracks,idx,playing,paused,token,dim} */
function listenPrefs(){
 var p=store.get("ktv-listen-prefs",{});
 return {loop:p.loop!==false,shuffle:p.shuffle===true};
}
function saveListenPrefs(p){store.set("ktv-listen-prefs",p);}
function listenTrackTitle(t){return t.icon+" "+L(t.zh,t.en);}
function stopListening(){
 if(!listenState)return;
 listenState.token++;
 listenState.playing=false;listenState.paused=false;
 stopSpeak();
 if(typeof stopMyAudio==="function")stopMyAudio();
}
function pauseListening(){
 if(!listenState||!listenState.playing||listenState.paused)return;
 listenState.paused=true;
 if(nativeBridge&&nativeBridge.pauseClips)
  try{nativeBridge.pauseClips();}catch(e){}
 if(typeof clipAudio!=="undefined"&&clipAudio)
  try{clipAudio.pause();}catch(e){}
 if(typeof myAudioEl!=="undefined"&&myAudioEl)
  try{myAudioEl.pause();}catch(e){}
 refreshListeningUi();
}
function resumeListening(){
 if(!listenState||!listenState.paused)return;
 listenState.paused=false;
 if(nativeBridge&&nativeBridge.resumeClips)
  try{nativeBridge.resumeClips();}catch(e){}
 if(typeof clipAudio!=="undefined"&&clipAudio)
  try{var pr=clipAudio.play();if(pr&&pr.catch)pr.catch(function(){});}catch(e){}
 if(typeof myAudioEl!=="undefined"&&myAudioEl)
  try{var pr2=myAudioEl.play();if(pr2&&pr2.catch)pr2.catch(function(){});}catch(e){}
 refreshListeningUi();
}
function playListenTrack(idx){
 var st=listenState;if(!st||!st.tracks.length)return;
 st.idx=((idx%st.tracks.length)+st.tracks.length)%st.tracks.length;
 st.playing=true;st.paused=false;
 var token=++st.token;
 var track=st.tracks[st.idx];
 refreshListeningUi();
 var played;
 if(track.myRef&&typeof playMyAudio==="function")
  played=playMyAudio(track.myRef);
 else
  played=playClipSeq(track.clips||[],track.fallback||track.en);
 Promise.resolve(played).then(function(ok){
  if(!listenState||listenState.token!==token)return;
  if(!ok){listenState.playing=false;refreshListeningUi();return;}
  markPlanDone("listening"); /* one finished track ticks the plan */
  var prefs=listenPrefs();
  if(listenState.idx>=listenState.tracks.length-1&&!prefs.loop){
   listenState.playing=false;refreshListeningUi();return;
  }
  var next=prefs.shuffle&&listenState.tracks.length>1?
   rand(listenState.tracks.length):listenState.idx+1;
  playListenTrack(next);
 });
}
function startListening(listId){
 var lists=listeningPlaylists();
 var list=lists.filter(function(x){return x.id===listId;})[0]||lists[0];
 stopListening();
 listenState={listId:list.id,tracks:list.tracks,idx:0,
  playing:false,paused:false,token:0,dim:false};
 playListenTrack(listenPrefs().shuffle?rand(list.tracks.length):0);
}
function refreshListeningUi(){
 var st=listenState;
 var now=document.getElementById("listen-now");
 if(now&&st&&st.tracks[st.idx])
  now.textContent=(st.playing&&!st.paused?"🎵 ":"🎧 ")+
   listenTrackTitle(st.tracks[st.idx])+"  ("+(st.idx+1)+"/"+
   st.tracks.length+")";
 var playBtn=document.getElementById("listen-play-btn");
 if(playBtn&&st)
  playBtn.textContent=st.playing&&!st.paused?
   "⏸️ "+L("暂停","Pause"):"▶️ "+L("播放","Play");
 var prefs=listenPrefs();
 var loopBtn=document.getElementById("listen-loop-btn");
 if(loopBtn)loopBtn.textContent="🔁 "+L("循环","Loop")+" "+
  (prefs.loop?L("开","On"):L("关","Off"));
 var shBtn=document.getElementById("listen-shuffle-btn");
 if(shBtn)shBtn.textContent="🔀 "+L("随机","Shuffle")+" "+
  (prefs.shuffle?L("开","On"):L("关","Off"));
}
function buildListening(scr){
 topBar(scr,"🎧 "+L("熏听","Listening"));
 scr.appendChild(el("p","subtitle",LB(
  "不用看屏幕，听绘本、单词和为什么，磨磨耳朵。",
  "No need to watch — listen to stories, words and Why? questions.")));
 var picker=el("div","row");picker.style.justifyContent="center";
 listeningPlaylists().forEach(function(list){
  var b=makeBtn(list.icon+" "+L(list.zh,list.en)+" ("+
   list.tracks.length+")","blue small",function(){
    startListening(list.id);});
  b.id="listen-list-"+list.id;
  picker.appendChild(b);
 });
 scr.appendChild(picker);
 var now=el("div","question");now.id="listen-now";
 now.style.cssText="min-height:12vh;display:flex;align-items:center;"+
  "justify-content:center";
 now.textContent="🎧 "+L("选一个列表开始听","Pick a list to start");
 scr.appendChild(now);
 var row=el("div","row");row.style.justifyContent="center";
 var prevBtn=makeBtn("⏮️ "+L("上一首","Previous"),"ghost",function(){
  if(listenState)playListenTrack(listenState.idx-1);});
 prevBtn.id="listen-prev-btn";row.appendChild(prevBtn);
 var playBtn=makeBtn("▶️ "+L("播放","Play"),"green",function(){
  if(!listenState){startListening("books");return;}
  if(listenState.paused)resumeListening();
  else if(listenState.playing)pauseListening();
  else playListenTrack(listenState.idx);
 });
 playBtn.id="listen-play-btn";row.appendChild(playBtn);
 var nextBtn=makeBtn(L("下一首","Next")+" ⏭️","ghost",function(){
  if(listenState)playListenTrack(
   listenPrefs().shuffle?rand(listenState.tracks.length):
   listenState.idx+1);});
 nextBtn.id="listen-next-btn";row.appendChild(nextBtn);
 scr.appendChild(row);
 var row2=el("div","row");row2.style.justifyContent="center";
 row2.style.marginTop="1.6vh";
 var loopBtn=makeBtn("🔁 "+L("循环","Loop"),"purple small",function(){
  var p=listenPrefs();p.loop=!p.loop;saveListenPrefs(p);
  refreshListeningUi();});
 loopBtn.id="listen-loop-btn";row2.appendChild(loopBtn);
 var shBtn=makeBtn("🔀 "+L("随机","Shuffle"),"purple small",function(){
  var p=listenPrefs();p.shuffle=!p.shuffle;saveListenPrefs(p);
  refreshListeningUi();});
 shBtn.id="listen-shuffle-btn";row2.appendChild(shBtn);
 var dimBtn=makeBtn("🌙 "+L("息屏听","Dim screen"),"ghost small",function(){
  setListenDim(true);});
 dimBtn.id="listen-dim-btn";row2.appendChild(dimBtn);
 var stopBtn=makeBtn("⏹️ "+L("停止","Stop"),"pink small",function(){
  stopListening();refreshListeningUi();
  var n=document.getElementById("listen-now");
  if(n)n.textContent="🎧 "+L("已停止，选一个列表开始听",
   "Stopped — pick a list to start");});
 stopBtn.id="listen-stop-btn";row2.appendChild(stopBtn);
 scr.appendChild(row2);
 refreshListeningUi();
 setFocus(playBtn);
}
function setListenDim(on){
 var old=document.getElementById("listen-dim");
 if(old)old.remove();
 if(listenState)listenState.dim=!!on;
 if(!on){
  var items=focusables();if(items.length)setFocus(items[0]);
  return;
 }
 var ov=el("div","");
 ov.id="listen-dim";
 ov.style.cssText="position:fixed;left:0;top:0;width:100%;height:100%;"+
  "z-index:95;background:rgba(4,6,20,.96);display:flex;"+
  "align-items:center;justify-content:center;flex-direction:column;gap:3vh";
 var label=el("div","",listenState&&listenState.tracks[listenState.idx]?
  "🎧 "+esc(listenTrackTitle(listenState.tracks[listenState.idx])):
  "🎧 "+L("熏听中","Listening"));
 label.style.cssText="font-size:2vw;opacity:.75;text-align:center";
 ov.appendChild(label);
 var wake=makeBtn("🌞 "+L("点亮屏幕","Wake screen"),"ghost",function(){
  setListenDim(false);});
 wake.id="listen-wake-btn";
 ov.appendChild(wake);
 document.body.appendChild(ov);
 setFocus(wake);
}

/* ================= Weak Words book ================= */
/* Explicit list from progress: sounds/words practised but not yet
   mastered (same mastery rule as islands: >=2 first-try correct and
   >=70% accuracy). An item leaves the book only by being mastered. */
function weakItems(){
 var p=ensurePlayed(),out=[];
 Object.keys(p.items).forEach(function(key){
  var kind=key.split(":")[0];
  if(kind!=="sound"&&kind!=="word")return;
  var s=itemStats(key);if(!s||s.a<1)return;
  if(isMastered(key))return;
  if(s.acc>=0.7&&s.c>=1&&s.a<2)return; /* one lucky try: not weak yet */
  out.push({key:key,kind:kind,id:key.slice(kind.length+1),
   a:s.a,c:s.c,acc:s.acc});
 });
 out.sort(function(x,y){return x.acc-y.acc||y.a-x.a;});
 return out;
}
var weakPracticeState=null;
function buildWeakWords(scr){
 topBar(scr,"🎯 "+L("错词本","Weak Words"));
 var items=weakItems();
 if(!items.length){
  var c=el("div","center grow");
  c.innerHTML='<div class="big-emoji">🏆</div><div class="question">'+
   LB("错词本是空的，全部掌握啦！","Your Weak Words book is empty — all mastered!")+
   "</div>";
  var row=el("div","row");row.style.justifyContent="center";
  row.appendChild(makeBtn("🏠 "+L("回首页","Home"),"green",
   function(){goHome();}));
  c.appendChild(row);scr.appendChild(c);
  return;
 }
 scr.appendChild(el("p","subtitle",LB(
  "这里有 "+items.length+" 个还不熟的发音/单词，练到掌握就会消失。",
  items.length+" sounds/words to practise. Master one and it leaves the book.")));
 var grid=el("div","grid");grid.id="weak-grid";
 items.forEach(function(it){
  var b=el("button","sound-card focusable weak-card");
  b.dataset.key=it.key;
  var icon="🔤";
  if(it.kind==="sound"){
   var snd=ALL_SOUNDS.filter(function(x){return x[0]===it.id;})[0];
   icon=snd?snd[3]:"🔤";
  }else{
   var wd=CVC_WORDS.concat(PHASE4_WORDS).filter(function(x){
    return x[0]===it.id;})[0];
   icon=wd?wd[1]:"📝";
  }
  b.innerHTML='<div class="e">'+icon+'</div><div class="g" style="font-size:2.6vw">'+
   esc(it.id)+'</div><div class="w" style="color:#888">'+
   L("答对 ","Right ")+it.c+"/"+it.a+"</div>";
  b.addEventListener("click",function(){
   sndPop();startWeakPractice([it]);});
  grid.appendChild(b);
 });
 scr.appendChild(grid);
 var row=el("div","row");row.style.justifyContent="center";
 var allBtn=makeBtn("🎯 "+L("全部练一遍","Practise them all"),"pink",
  function(){startWeakPractice(items.slice(0,8));});
 allBtn.id="weak-practice-all";row.appendChild(allBtn);
 scr.appendChild(row);
 setFocus(allBtn);
}
function startWeakPractice(items){
 if(!items.length)return;
 weakPracticeState={items:items,idx:0};
 go("weak-practice",buildWeakPractice);
}
function buildWeakPractice(scr){
 var st=weakPracticeState;
 if(!st||st.idx>=st.items.length){
  topBar(scr,"🎯 "+L("错词本","Weak Words"));
  var left=weakItems().length;
  var c=el("div","center grow");
  c.innerHTML='<div class="big-emoji">'+(left?"💪":"🏆")+
   '</div><div class="question">'+
   (left?LB("练完啦！错词本还剩 "+left+" 个，继续加油。",
            "Done! "+left+" left in the book — keep going.")
        :LB("错词本清空啦，太厉害了！",
            "Weak Words book cleared — amazing!"))+"</div>";
  var row=el("div","row");row.style.justifyContent="center";
  row.appendChild(makeBtn("🎯 "+L("回错词本","Back to Weak Words"),
   "green",function(){weakPracticeState=null;
    showScreen("weak-words",buildWeakWords);}));
  row.appendChild(makeBtn("🏠 "+L("回首页","Home"),"blue",
   function(){weakPracticeState=null;goHome();}));
  c.appendChild(row);scr.appendChild(c);
  if(!left){celebrate(3,"","weak-words");mascotReact("cheer");}
  return;
 }
 var it=st.items[st.idx];
 topBar(scr,"🎯 "+L("错词练习","Weak word practice"));
 scr.appendChild(el("div","progress-dots",
  L("第 "+(st.idx+1)+" / "+st.items.length+" 个",
    "Item "+(st.idx+1)+" of "+st.items.length)));
 var body=el("div","grow");body.id="weak-body";
 scr.appendChild(body);
 var foot=el("div","row");foot.style.justifyContent="center";
 foot.appendChild(makeBtn("🏠 "+L("先不练了","Stop for now"),"ghost small",
  function(){weakPracticeState=null;goHome();}));
 scr.appendChild(foot);
 if(it.kind==="sound")weakSoundQuestion(body,it);
 else weakWordQuestion(body,it);
}
function weakNext(){
 if(!weakPracticeState)return;
 weakPracticeState.idx++;
 showScreen("weak-practice",buildWeakPractice);
}
/* Reuse adventure option mechanics; correct answers advance, first
   attempt is recorded so mastery (and leaving the book) is earned. */
function weakOptions(body,options,ansValue,it,onCorrect,speechFn,hintFn){
 var row=el("div","row");row.style.justifyContent="center";
 var fb=el("div","feedback","");
 var answered=false,tried=false,misses=0,optBtns=[];
 options.forEach(function(o){
  var b=el("button","option focusable");
  b.dataset.value=String(o.value);optBtns.push(b);
  b.innerHTML=o.html||esc(o.label||String(o.value));
  if(speechFn)speechFn(b,o);
  b.addEventListener("click",function(){
   if(answered)return;
   var correct=String(o.value)===String(ansValue);
   if(!tried){tried=true;recordResult(it.key,correct);}
   if(correct){
    answered=true;b.classList.add("correct");sndCorrect();
    mascotReact("cheer");addStars(1,"weak-words");
    fb.textContent="🎉 "+L("太棒了！","Well done!");
    if(onCorrect)onCorrect();
    advanceLater(weakNext,1600);
   }else{
    b.classList.add("wrong");sndWrong();mascotReact("think");
    misses++;
    if(misses>=2)eliminateOneWrong(optBtns,function(x){
     return x.dataset.value===String(ansValue);},b);
    if(hintFn)hintFn(misses,fb);
   }
  });
  row.appendChild(b);
 });
 body.appendChild(row);body.appendChild(fb);
 var first=$(".option",row);if(first)setFocus(first);
 return fb;
}
function weakSoundQuestion(body,it){
 var target=ALL_SOUNDS.filter(function(x){return x[0]===it.id;})[0];
 if(!target){weakNext();return;}
 var options=listenOptions(target,ALL_SOUNDS);
 body.appendChild(el("div","question",
  LB("哪个单词里有这个声音？","Which word has this sound?")));
 var hear=el("div","row");hear.style.justifyContent="center";
 hear.style.marginBottom="2vh";
 hear.appendChild(makeBtn("🔊 "+L("再听一次","Hear it again"),"purple",
  function(){playClip("pure-"+target[0],target[1]+". "+target[1]);}));
 body.appendChild(hear);
 weakOptions(body,options.map(function(o){
  return {value:o[0],word:o[2],
   html:'<span style="font-size:4vw">'+o[3]+
   '</span><span class="sub">'+esc(o[2])+"</span>"};
 }),target[0],it,function(){
  playClipSeq(["yes","sound-"+target[0]],
   "Yes! "+target[0]+" is for "+target[2]);
 },function(b,o){
  if(typeof setListenPictureSpeech==="function")
   setListenPictureSpeech(b,o.word);
 },function(misses,fb){
  hintSpeak(fb,"hint-listen-sound","听一听这个声音",
   "Listen to this sound");
  setTimeout(function(){
   playClip("pure-"+target[0],target[1]+". "+target[1]);},900);
 });
 setTimeout(function(){
  if(currentScreen==="weak-practice")
   playClip("pure-"+target[0],target[1]+". "+target[1]);
 },450);
}
function weakWordQuestion(body,it){
 var pool=CVC_WORDS.concat(PHASE4_WORDS);
 var target=pool.filter(function(x){return x[0]===it.id;})[0]||
  [it.id,"📝"];
 var others=sample(pool.filter(function(x){
  return x[0]!==target[0];}),2);
 var units=blendUnits(target[0]);
 var q=el("div","question",LB("把声音拼起来：","Blend the sounds!")+"<br>");
 var chips=units.map(function(u){
  var chip=el("span","blend-unit",u);
  chip.style.cssText="display:inline-block;background:#fff;color:#27408f;"+
   "border-radius:1vw;padding:.4vh 1.6vw;margin:0 .4vw";
  q.appendChild(chip);return chip;
 });
 body.appendChild(q);
 var hear=el("div","row");hear.style.justifyContent="center";
 hear.style.marginBottom="2vh";
 hear.appendChild(makeBtn("🔊 "+L("听发音","Hear the sounds"),"purple",
  function(){playBlendUnits(units,target[0],chips);}));
 body.appendChild(hear);
 weakOptions(body,shuffle([target].concat(others)).map(function(o){
  return {value:o[0],html:'<span style="font-size:4vw">'+o[1]+
   '</span><span>'+esc(o[0])+"</span>"};
 }),target[0],it,function(){
  blendPlayToken++;
  playClipSeq(["yes","word-"+target[0]],"Yes! "+target[0]);
 },null,function(misses,fb){
  hintSpeak(fb,"hint-sound-out","一个一个音慢慢拼",
   "Say each sound slowly");
  playBlendUnits(units,null,chips);
 });
 setTimeout(function(){
  if(currentScreen==="weak-practice")playBlendUnits(units,null,chips);
 },450);
}
