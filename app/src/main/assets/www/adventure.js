"use strict";
/* v1.9: per-item progress, adaptive weighting, Today's Adventure,
   mascot reactions, break reminder. Loaded after why.js, before home.js. */

/* ---- progress data (progress.played) ---- */
function ensurePlayed(){
 if(!progress.played||typeof progress.played!=="object")progress.played={};
 var p=progress.played;
 if(!p.items||typeof p.items!=="object")p.items={};
 if(!p.diff||typeof p.diff!=="object")p.diff={};
 if(typeof p.booksRead!=="number")p.booksRead=0;
 if(!p.week||typeof p.week!=="object")p.week={key:"",stars:0};
 return p;
}
ensurePlayed();
function weekKey(d){
 d=d||new Date();
 var t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));
 var day=t.getUTCDay()||7; t.setUTCDate(t.getUTCDate()+4-day);
 var y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));
 var wk=Math.ceil(((t-y0)/86400000+1)/7);
 return t.getUTCFullYear()+"-W"+wk;
}
/* Record the FIRST attempt at a question (correct or not). */
function recordResult(key,firstTryCorrect){
 if(!key)return;
 var p=ensurePlayed();
 var it=p.items[key]||{a:0,c:0};
 it.a++; if(firstTryCorrect)it.c++;
 it.last=Date.now();
 p.items[key]=it;
 saveProgress();
}
function itemStats(key){
 var it=ensurePlayed().items[key];
 if(!it||!it.a)return null;
 return {a:it.a,c:it.c,acc:it.c/it.a};
}
/* Unified mastery rule (v2.2), shared by the island map, adaptive
   weighting and the parent summary: >=2 first-try correct AND >=70%
   first-try accuracy. For sounds, Listen and Blending evidence is
   combined (soundMasteryStats in phonics.js; adventure Listen/Blend
   record the same sound:/word: keys, so they count too). */
function isMastered(key){
 var s=(key&&key.indexOf("sound:")===0&&
        typeof soundMasteryStats==="function")?
  soundMasteryStats(key.slice(6)):itemStats(key);
 return !!(s&&s.c>=2&&s.acc>=0.7);
}
/* Weak items come back more often; mastered less; never zero. */
function weaknessWeight(key){
 var s=(key&&key.indexOf("sound:")===0&&
        typeof soundMasteryStats==="function")?
  soundMasteryStats(key.slice(6)):itemStats(key);
 if(!s)return 2;
 if(isMastered(key))return 0.4;
 return 1+3*(1-s.acc);
}
function weightedPick(items,keyFn){
 var total=0,ws=items.map(function(it){
  var w=weaknessWeight(keyFn(it)); total+=w; return w;
 });
 var r=Math.random()*total;
 for(var i=0;i<items.length;i++){ r-=ws[i]; if(r<=0)return items[i]; }
 return items[items.length-1];
}
/* Weekly stars: wrap addStars once (defined in index.html). */
var _addStarsBase=addStars;
addStars=function(n,gameId){
 var awarded=_addStarsBase(n,gameId);
 if(awarded>0){
  var p=ensurePlayed(),wk=weekKey();
  if(p.week.key!==wk)p.week={key:wk,stars:0};
  p.week.stars+=awarded; saveProgress();
 }
 return awarded;
};
function recordBookRead(){
 var p=ensurePlayed(); p.booksRead++; saveProgress();
}
function progressSummary(){
 var p=ensurePlayed(),mastered=[],tricky=[];
 if(typeof ALL_SOUNDS!=="undefined")
  ALL_SOUNDS.forEach(function(x){
   if(isMastered("sound:"+x[0]))mastered.push(x[0]);
  });
 Object.keys(p.items).forEach(function(k){
  var s=itemStats(k); if(!s)return;
  if(s.a>=3&&s.acc<0.6)tricky.push({key:k,acc:s.acc,a:s.a});
 });
 tricky.sort(function(x,y){return x.acc-y.acc;});
 var wk=weekKey();
 return {mastered:mastered,tricky:tricky.slice(0,5),
  booksRead:p.booksRead,
  weekStars:(p.week.key===wk?p.week.stars:0)};
}
function friendlyItemName(key){
 var parts=String(key).split(":"),kind=parts[0],id=parts.slice(1).join(":");
 if(kind==="sound")return L("发音 ","sound ")+id;
 if(kind==="word")return L("单词 ","word ")+id;
 if(kind==="maths"){
  var g=MATHS_GAMES.filter(function(x){return x[6]===id;})[0];
  return g?L(g[1],g[2]):id;
 }
 if(kind==="think"){
  var t=THINK_GAMES.filter(function(x){return x[6]===id;})[0];
  return t?L(t[1],t[2]):id;
 }
 if(kind==="why")return L("为什么问题","Why? question");
 if(kind==="book")return L("绘本","picture book");
 if(kind==="sentence")return L("读句子","reading sentences");
 return id||key;
}
function parentSummaryHtml(){
 var s=progressSummary();
 function names(list){
  return list.length?list.join(", "):L("还在积累中","still practising");
 }
 var tricky=s.tricky.map(function(t){return friendlyItemName(t.key);});
 return "<b>"+L("学习小结","Learning summary")+"</b><br>"+
  "· "+LB("已掌握发音："+esc(names(s.mastered)),
          "Sounds mastered: "+esc(names(s.mastered)))+"<br>"+
  "· "+LB("还不熟："+esc(names(tricky)),
          "Finding tricky: "+esc(names(tricky)))+"<br>"+
  "· "+LB("读完的绘本："+s.booksRead+" 本 · 本周星星：⭐ "+s.weekStars,
          "Books finished: "+s.booksRead+" · Stars this week: ⭐ "+s.weekStars);
}

/* ---- adaptive maths difficulty ---- */
var mathsStreak={};
function mathsLevel(kind){
 var lv=ensurePlayed().diff[kind];
 return (typeof lv==="number")?Math.max(0,Math.min(2,lv)):0;
}
function mathsResult(kind,firstTryCorrect){
 recordResult("maths:"+kind,firstTryCorrect);
 var st=mathsStreak[kind]||0;
 st=firstTryCorrect?(st>0?st+1:1):(st<0?st-1:-1);
 var lv=mathsLevel(kind);
 if(st>=3){lv=Math.min(2,lv+1);st=0;}
 else if(st<=-2){lv=Math.max(0,lv-1);st=0;}
 mathsStreak[kind]=st;
 ensurePlayed().diff[kind]=lv; saveProgress();
 return lv;
}

/* ---- mascot reactions ---- */
function mascotSvg(mood){
 var eyes,mouth,extra="",armR="";
 if(mood==="cheer"){
  eyes='<path d="M54 94 Q68 80 82 94" fill="none" stroke="#28303c" stroke-width="8" stroke-linecap="round"/>'
      +'<path d="M118 94 Q132 80 146 94" fill="none" stroke="#28303c" stroke-width="8" stroke-linecap="round"/>';
  mouth='<path d="M60 124 Q100 170 140 124 Q100 142 60 124" fill="#b45000"/>';
  extra='<path d="M24 34 l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z" fill="#ffd60a"/>'
       +'<path d="M176 30 l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z" fill="#ef476f"/>';
  armR='<g class="mascot-wave"><path d="M172 118 q30-16 34-48" stroke="#e68c00" stroke-width="15" fill="none" stroke-linecap="round"/>'
      +'<circle cx="208" cy="64" r="13" fill="#ffd166" stroke="#e68c00" stroke-width="5"/></g>';
 }else if(mood==="think"){
  eyes='<g class="mascot-eyes"><circle cx="68" cy="92" r="10" fill="#28303c"/><circle cx="132" cy="92" r="10" fill="#28303c"/></g>'
      +'<path d="M52 72 Q68 64 84 70" fill="none" stroke="#b45000" stroke-width="6" stroke-linecap="round"/>'
      +'<path d="M116 70 Q132 64 148 72" fill="none" stroke="#b45000" stroke-width="6" stroke-linecap="round"/>';
  mouth='<path d="M78 140 Q100 132 122 140" fill="none" stroke="#b45000" stroke-width="8" stroke-linecap="round"/>';
  extra='<circle cx="164" cy="62" r="9" fill="#dff4ff"/><circle cx="182" cy="42" r="14" fill="#dff4ff"/>'
       +'<circle cx="196" cy="20" r="18" fill="#dff4ff"/>'
       +'<text x="196" y="30" font-size="26" font-weight="bold" text-anchor="middle" fill="#4361ee">?</text>';
 }else{ /* happy: blinking eyes */
  eyes='<g class="mascot-eyes"><circle cx="68" cy="92" r="11" fill="#28303c"/><circle cx="132" cy="92" r="11" fill="#28303c"/>'
      +'<circle cx="72" cy="88" r="4" fill="#fff"/><circle cx="136" cy="88" r="4" fill="#fff"/></g>';
  mouth='<path d="M64 128 Q100 162 136 128" fill="none" stroke="#b45000" stroke-width="8" stroke-linecap="round"/>';
  armR='<g class="mascot-wave-slow"><path d="M172 118 q30-14 36-44" stroke="#e68c00" stroke-width="15" fill="none" stroke-linecap="round"/>'
      +'<circle cx="210" cy="68" r="13" fill="#ffd166" stroke="#e68c00" stroke-width="5"/></g>';
 }
 return '<svg class="mascot-art mascot-'+mood+'" viewBox="0 0 220 210" width="100%" height="100%">'
  +'<ellipse cx="104" cy="198" rx="58" ry="9" fill="rgba(8,24,64,.28)"/>'
  +'<g class="mascot-body">'
  +'<path d="M30 122 q-24 10-28 34" stroke="#e68c00" stroke-width="15" fill="none" stroke-linecap="round"/>'
  +(armR||'<path d="M172 122 q24 10 28 34" stroke="#e68c00" stroke-width="15" fill="none" stroke-linecap="round"/>')
  +'<circle cx="100" cy="105" r="82" fill="#ffd166" stroke="#e68c00" stroke-width="7"/>'
  +'<ellipse cx="100" cy="148" rx="42" ry="30" fill="#ffe9a8" opacity=".75"/>'
  +'<ellipse cx="72" cy="56" rx="30" ry="17" fill="#ffffff" opacity=".38" transform="rotate(-24 72 56)"/>'
  +'<path d="M100 23 q6-20 26-22" fill="none" stroke="#2fbf71" stroke-width="8" stroke-linecap="round"/>'
  +'<ellipse cx="138" cy="14" rx="20" ry="11" fill="#2fbf71" transform="rotate(-24 138 14)"/>'
  +eyes+mouth
  +'<ellipse cx="42" cy="122" rx="15" ry="10" fill="#ff9696"/><ellipse cx="158" cy="122" rx="15" ry="10" fill="#ff9696"/>'
  +'</g>'+extra+'</svg>';
}
var mascotMood="happy",mascotTimer=null;
function mascotReact(mood){
 mascotMood=mood;
 var m=document.getElementById("mascot");
 if(m)m.innerHTML=mascotSvg(mood);
 var pop=document.getElementById("mascot-pop");
 if(pop){pop.innerHTML=mascotSvg(mood);pop.style.display="block";}
 if(mascotTimer)clearTimeout(mascotTimer);
 mascotTimer=setTimeout(function(){
  mascotMood="happy";
  var m2=document.getElementById("mascot");
  if(m2)m2.innerHTML=mascotSvg("happy");
  var p2=document.getElementById("mascot-pop");
  if(p2)p2.style.display="none";
 },2200);
}
function ensureMascotPop(){
 if(document.getElementById("mascot-pop"))return;
 var pop=el("div","");
 pop.id="mascot-pop";
 pop.style.cssText="position:fixed;right:2vw;bottom:2vh;width:11vw;height:11vw;"+
  "z-index:40;display:none;pointer-events:none";
 pop.innerHTML=mascotSvg("happy");
 document.body.appendChild(pop);
}

/* ---- break reminder (eye protection) ---- */
var BREAK_OPTIONS=[0,10,15,20,30];
var breakMinutes=store.get("ktv-break",15);
if(BREAK_OPTIONS.indexOf(breakMinutes)<0)breakMinutes=15;
var breakElapsedMs=0,breakLastTick=null,breakShowing=false,breakTimerId=null;
function setBreakMinutes(m){
 if(BREAK_OPTIONS.indexOf(m)<0)return;
 breakMinutes=m; store.set("ktv-break",m);
 breakElapsedMs=0; breakLastTick=Date.now(); sndPop();
 if(currentScreen&&currentBuilder)showScreen(currentScreen,currentBuilder);
}
function breakSelector(){
 var wrap=el("div","lang-switch");
 BREAK_OPTIONS.forEach(function(m){
  var label=m===0?L("关","Off"):m+L("分钟"," min");
  var b=el("button","lang-btn break-btn focusable"+(breakMinutes===m?" selected":""),label);
  b.dataset.breakMin=String(m);
  b.setAttribute("aria-pressed",breakMinutes===m?"true":"false");
  b.addEventListener("click",function(){setBreakMinutes(m);});
  wrap.appendChild(b);
 });
 return wrap;
}
function breakTick(){
 var now=Date.now();
 /* v2.1: ignore long gaps (TV sleep / app backgrounded overnight) —
    only active play counts toward the break reminder. */
 if(breakLastTick&&!breakShowing&&breakMinutes>0){
  var gap=now-breakLastTick;
  if(gap>0&&gap<=30000)breakElapsedMs+=gap;
 }
 breakLastTick=now;
 if(breakMinutes>0&&!breakShowing&&
    breakElapsedMs>=breakMinutes*60000)
  showBreakScreen();
}
function startBreakTimer(){
 if(breakTimerId)return;
 breakLastTick=Date.now();
 breakTimerId=setInterval(breakTick,5000);
}
function showBreakScreen(){
 if(breakShowing)return;
 breakShowing=true;
 if(typeof setMusicPaused==="function")setMusicPaused(true);
 stopSpeak();
 if(typeof cancelAutoTurn==="function")cancelAutoTurn();
 var old=document.getElementById("break-screen");if(old)old.remove();
 var ov=el("div","");
 ov.id="break-screen";
 ov.style.cssText="position:fixed;left:0;top:0;width:100%;height:100%;z-index:90;"+
  "background:rgba(8,12,36,.92);display:flex;align-items:center;justify-content:center";
 var box=el("div","");
 box.style.cssText="text-align:center;max-width:72vw";
 var mas=el("div","");mas.id="break-mascot";
 mas.style.cssText="width:16vw;height:16vw;margin:0 auto";
 mas.innerHTML=mascotSvg("think");
 box.appendChild(mas);
 box.appendChild(el("div","question",
  LB("眼睛休息一下吧！看看远处 🌳","Time to rest your eyes! Look far away 🌳")));
 box.appendChild(el("div","subtitle",
  LB("站起来动一动，喝口水。家长确认后可以继续玩。",
     "Stand up, stretch and have some water. A grown-up can let you play more.")));
 var row=el("div","row");row.style.justifyContent="center";
 var contBtn=makeBtn("👨‍👩‍👧 "+L("家长确认，继续玩","Grown-up: keep playing"),"green",
  function(){breakParentGate(ov);});
 contBtn.id="break-continue";
 row.appendChild(contBtn);
 row.appendChild(makeBtn("🏠 "+L("回首页休息","Rest at home"),"blue",function(){
  ov.remove();breakShowing=false;breakElapsedMs=0;breakLastTick=Date.now();
  if(typeof setMusicPaused==="function")setMusicPaused(false);
  goHome();
 }));
 box.appendChild(row);
 ov.appendChild(box);
 document.body.appendChild(ov);
 setFocus(contBtn);
 var mode=langMode();
 playClipSeq(mode==="zh"?["break-zh"]:mode==="en"?["break-en"]:
  ["break-en","break-zh"],function(){
   return speakMode("眼睛休息一下吧！看看远处。",
    "Time to rest your eyes! Look far away.");
  });
}
function breakParentGate(ov){
 parentGateCheck(function(){
  if(ov&&ov.parentNode)ov.remove();
  breakShowing=false;breakElapsedMs=0;breakLastTick=Date.now();
  if(typeof setMusicPaused==="function")setMusicPaused(false);
  var items=focusables();if(items.length)setFocus(items[0]);
 });
}

/* ---- Today's Adventure ---- */
var adventureState=null;
function adventureSteps(){
 var steps=[],i;
 for(i=0;i<4;i++)steps.push(i%2===0?"blend":"listen");
 /* v2.1: pick games she has already played (at her level); fall back
    to the easiest games for a brand-new player. */
 var played=ensurePlayed().items;
 function playedKinds(prefix,all,easiest){
  var got=all.filter(function(k){
   var it=played[prefix+k];return it&&it.a>0;});
  return got.length?got:easiest;
 }
 var mathsKinds=playedKinds("maths:",
  MATHS_GAMES.map(function(g){return g[6];}),["count","add10","compare"]);
 var thinkKinds=playedKinds("think:",
  THINK_GAMES.map(function(g){return g[6];})
   .filter(function(k){return k!=="memory"&&k!=="maze";}),
  ["pattern","odd","sort"]);
 for(i=0;i<4;i++)
  steps.push(i%2===0?("maths:"+pick(mathsKinds)):("think:"+pick(thinkKinds)));
 steps.push("why");
 return steps;
}
function buildAdventure(scr){
 if(!adventureState)
  adventureState={steps:adventureSteps(),idx:0,score:0};
 var st=adventureState;
 if(st.idx>=st.steps.length){buildAdventureFinish(scr);return;}
 topBar(scr,"🗺️ "+L("今日冒险","Today's Adventure"));
 var dots="";
 for(var i=0;i<st.steps.length;i++)
  dots+=(i<st.idx?"⭐":i===st.idx?"🔵":"☆");
 scr.appendChild(el("div","progress-dots",dots+"  "+
  L("第 "+(st.idx+1)+" / "+st.steps.length+" 关",
    "Step "+(st.idx+1)+" of "+st.steps.length)));
 var kind=st.steps[st.idx];
 var body=el("div","grow");body.id="adventure-body";
 scr.appendChild(body);
 var foot=el("div","row");foot.style.justifyContent="center";
 foot.appendChild(makeBtn("🏠 "+L("先不玩了","Stop for now"),"ghost small",
  function(){adventureState=null;goHome();}));
 scr.appendChild(foot);
 if(kind==="blend")adventureBlend(body);
 else if(kind==="listen")adventureListen(body);
 else if(kind==="why")adventureWhy(body);
 else if(kind.indexOf("maths:")===0)adventureMaths(body,kind.slice(6));
 else adventureThink(body,kind.slice(6));
}
function adventureNext(correctFirst){
 var st=adventureState;if(!st)return;
 if(correctFirst)st.score++;
 st.idx++;
 showScreen("adventure",buildAdventure);
}
function adventureOptions(body,options,ansValue,onFirst,onCorrect,optNarrFn,optSpeechFn,hintFn){
 var row=el("div","row");row.style.justifyContent="center";
 var fb=el("div","feedback","");
 var answered=false,tried=false,firstCorrect=false,misses=0,optBtns=[];
 options.forEach(function(o){
  var isObj=(typeof o==="object"&&o!==null&&"value" in o);
  var label=isObj?o.label:String(o);
  var value=isObj?o.value:o;
  var b=el("button","option focusable");
  b.dataset.value=String(value);optBtns.push(b);
  b.innerHTML=isObj&&o.html?o.html:esc(label);
  if(optSpeechFn)optSpeechFn(b,o,value,label);
  else if(optNarrFn){var on3=optNarrFn(value);
   if(on3)setOptionNarr(b,on3.zh,on3.en,on3.sayZh,on3.sayEn);}
  else if(typeof thinkOptionSpeech==="function")
   thinkOptionSpeech(b,label,value);
  b.addEventListener("click",function(){
   if(answered)return;
   var correct=String(value)===String(ansValue);
   if(!tried){tried=true;firstCorrect=correct;onFirst(correct);}
   if(correct){
    answered=true;b.classList.add("correct");sndCorrect();
    mascotReact("cheer");
    addStars(1,adventureState&&adventureState.planStep?"today-plan":"adventure");
    fb.textContent="🎉 "+L("太棒了！","Well done!");
    if(onCorrect)onCorrect();
    advanceLater(function(){adventureNext(firstCorrect);},1600);
   }else{
    b.classList.add("wrong");sndWrong();mascotReact("think");
    misses++;
    if(misses>=2)eliminateOneWrong(optBtns,function(x){
     return x.dataset.value===String(ansValue);},b);
    if(hintFn)hintFn(misses,fb);
    else hintSpeak(fb,"hint-look-diff",
     "仔细看，找一找不一样的地方","Look carefully. What is different?");
   }
  });
  row.appendChild(b);
 });
 body.appendChild(row);body.appendChild(fb);
 var first=$(".option",row);if(first)setFocus(first);
 return fb;
}
function adventureBlend(body){
 var advWords=unlockedBlendWords();
 var target=weightedPick(advWords,function(w){return "word:"+w[0];});
 var others=sample(advWords.filter(function(w){return w[0]!==target[0];}),2);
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
 adventureOptions(body,shuffle([target].concat(others)).map(function(o){
  return {value:o[0],html:'<span style="font-size:4vw">'+o[1]+
   '</span><span>'+esc(o[0])+"</span>"};
 }),target[0],function(correct){
  recordResult("word:"+target[0],correct);
 },function(){
  blendPlayToken++;
  playClipSeq(["yes","word-"+target[0]],"Yes! "+target[0]);
 },null,null,function(misses,fb){
  hintSpeak(fb,"hint-sound-out","一个一个音慢慢拼",
   "Say each sound slowly");
  playBlendUnits(units,null,chips);
 });
 setTimeout(function(){
  if(currentScreen==="adventure")playBlendUnits(units,null,chips);
 },450);
}
function adventureListen(body){
 var pool=unlockedSounds();
 var target=weightedPick(pool,function(s){return "sound:"+s[0];});
 var options=listenOptions(target,pool);
 while(options.length<3){
  var extra=pick(ALL_SOUNDS);
  if(!soundsConflict(target,extra)&&
     !options.some(function(o){return o[0]===extra[0];}))options.push(extra);
 }
 body.appendChild(el("div","question",
  LB("哪个单词里有这个声音？","Which word has this sound?")));
 var hear=el("div","row");hear.style.justifyContent="center";
 hear.style.marginBottom="2vh";
 hear.appendChild(makeBtn("🔊 "+L("再听一次","Hear it again"),"purple",
  function(){playClip("pure-"+target[0],target[1]+". "+target[1]);}));
 body.appendChild(hear);
 adventureOptions(body,options.map(function(o){
  return {value:o[0],word:o[2],
   html:'<span style="font-size:4.4vw">'+o[3]+
   '</span><span class="sub">'+esc(o[2])+"</span>"};
 }),target[0],function(correct){
  recordResult("sound:"+target[0],correct);
 },function(){
  playClipSeq(["yes","sound-"+target[0]],
   "Yes! "+target[0]+" is for "+target[2]);
 },null,function(b,o){
  if(typeof setListenPictureSpeech==="function")
   setListenPictureSpeech(b,o.word);
 },function(misses,fb){
  hintSpeak(fb,"hint-listen-sound","听一听这个声音",
   "Listen to this sound");
  setTimeout(function(){
   playClip("pure-"+target[0],target[1]+". "+target[1]);},900);
 });
 setTimeout(function(){
  playClip("pure-"+target[0],target[1]+". "+target[1]);
 },450);
}
function adventureMaths(body,kind){
 var q=mathsQuestion(kind,mathsLevel(kind));
 var qd=el("div","question",q.html);body.appendChild(qd);
 function sayQ(){narrate(q.narrZh||q.narr,q.narrEn||q.narr,q.sayZh,q.sayEn);}
 body.appendChild(replayRow(sayQ));
 adventureOptions(body,q.options,q.ans,function(correct){
  mathsResult(kind,correct);
 },function(){
  var aZh=["correct","answer-is"].concat(q.ansNarrZh||q.ansNarr||[]);
  var aEn=["correct","answer-is"].concat(q.ansNarrEn||q.ansNarr||[]);
  narrate(aZh,aEn,"答对啦！","Yes! "+(q.ansSay||""));
 },function(v){return mathsOptNarr(kind,v);},null,function(misses,fb){
  var hint=mathsHint(kind,q);
  hintSpeak(fb,hint[0],hint[1],hint[2]);
  if(typeof mathsDemo==="function")fb.innerHTML+=mathsDemo(kind,q,qd);
 });
 setTimeout(sayQ,450);
}
function adventureThink(body,kind){
 var q=thinkQuestion(kind,2);
 body.appendChild(el("div","question",q.html+
  '<div style="font-size:2.6vw;margin-top:1.4vh">'+
  thinkLB(q.promptZh,q.promptEn)+"</div>"));
 function sayQ(){thinkSpeak(q.say,q.sayEn,q.narrZh||q.narr,q.narrEn||q.narr);}
 body.appendChild(replayRow(sayQ));
 adventureOptions(body,q.options,q.ans,function(correct){
  recordResult("think:"+kind,correct);
 },function(){
  var eZh=["correct"].concat(q.explainNarrZh||q.explainNarr||[]);
  var eEn=["correct"].concat(q.explainNarrEn||q.explainNarr||[]);
  thinkSpeak("答对啦！"+(q.explain||""),"Well done! "+(q.explainEn||""),eZh,eEn);
 });
 setTimeout(sayQ,450);
}
function adventureWhy(body){
 var idx=rand(WHY_CARDS.length),card=WHY_CARDS[idx];
 var wrap=el("div","row");wrap.style.alignItems="center";
 wrap.style.gap="3vw";wrap.style.flexWrap="nowrap";
 var left=el("div","center");
 left.appendChild(el("div","page-emoji",card[1]));
 var right=el("div","");right.style.maxWidth="62vw";
 var q=el("div","question",LB(esc(card[2]),esc(card[5])));
 q.style.textAlign="left";
 q.style.fontSize=(langMode()==="both"?"2.5vw":"3vw");
 right.appendChild(q);
 var ans=el("div","",'<span id="why-answer">'+
  LB(esc(card[3]),esc(card[6]))+"</span>");
 if(langMode()==="both")ans.style.fontSize="1.55vw";
 right.appendChild(ans);
 wrap.appendChild(left);wrap.appendChild(right);
 body.appendChild(wrap);
 var starNote=el("div","feedback","");starNote.id="why-star-note";
 body.appendChild(starNote);
 var quizPanel=el("div","");quizPanel.id="adventure-why-quiz";
 body.appendChild(quizPanel);
 var row=el("div","row");row.style.justifyContent="center";
 var readBtn=makeBtn("🔊 "+L("读给我听","Read to me"),"purple",
  function(){readWhyCard(idx);});
 row.appendChild(readBtn);
 row.appendChild(makeBtn("🎯 "+L("小测验","Quiz"),"pink",function(){
  buildWhyQuiz(quizPanel,idx,function(){adventureNext(true);});
 }));
 var doneBtn=makeBtn("⭐ "+L("听完啦，下一关","Done, next step"),"green",
  function(){adventureNext(true);});
 doneBtn.id="adventure-why-done";
 row.appendChild(doneBtn);
 body.appendChild(row);
 setFocus(readBtn); /* v2.1: OK must not skip the card */
 setTimeout(function(){
  if(currentScreen==="adventure")readWhyCard(idx);
 },500);
}
function buildAdventureFinish(scr){
 var st=adventureState||{score:0,steps:[]};
 if(st.planStep){ /* v3.7: plan mini-round finish */
  var stepId=st.planStep;adventureState=null;
  topBar(scr,"📋 "+L("今日计划","Today's Plan"));
  var pc=el("div","center grow");
  pc.innerHTML='<div class="big-emoji">✅</div><div class="question">'+
   LB("这一步完成啦！","Step complete!")+"</div>";
  var prow=el("div","row");prow.style.justifyContent="center";
  prow.appendChild(makeBtn("📋 "+L("回今日计划","Back to Today's Plan"),
   "green",function(){showScreen("plan",buildPlan);}));
  prow.appendChild(makeBtn("🏠 "+L("回首页","Home"),"blue",
   function(){goHome();}));
  pc.appendChild(prow);scr.appendChild(pc);
  mascotReact("cheer");sndCelebrate();confetti(30);
  markPlanDone(stepId);
  return;
 }
 topBar(scr,"🗺️ "+L("今日冒险","Today's Adventure"));
 var c=el("div","center grow");
 c.innerHTML='<div class="chest-wrap">'+chestSvg()+'</div><div class="question">'+
  LB("宝箱打开啦！你完成了今日冒险！","The treasure chest is open! Adventure complete!")+
  "</div>";
 var row=el("div","row");row.style.justifyContent="center";
 row.appendChild(makeBtn("🏠 "+L("回首页","Home"),"green",
  function(){adventureState=null;goHome();}));
 row.appendChild(makeBtn("🔁 "+L("再来一次冒险","Adventure again"),"blue",
  function(){adventureState=null;
   showScreen("adventure",buildAdventure);}));
 c.appendChild(row);scr.appendChild(c);
 celebrate(5,"","adventure");sndChest();
 mascotReact("cheer");
 var mode=langMode();
 playClipSeq(mode==="zh"?["adventure-done-zh"]:
  mode==="en"?["adventure-done-en"]:
  ["adventure-done-en","adventure-done-zh"],function(){
   return speakMode("宝箱打开啦！你完成了今日冒险！",
    "The treasure chest is open! Adventure complete!");
  });
 adventureState=null;
}
ensureMascotPop();
startBreakTimer();
document.addEventListener("visibilitychange",function(){
 breakLastTick=Date.now(); /* background time never counts */
});
