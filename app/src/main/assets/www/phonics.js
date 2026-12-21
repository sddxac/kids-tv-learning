"use strict";
/* Phonics: Letters and Sounds order (Phase 2 sets + Phase 3 intro).
   Word choice follows common decodable/CVC lists (Dyslexia Steps CC BY 4.0
   compilation / Dolch public domain). No commercial scheme material copied. */
var SOUND_SETS=[
 {name:"Set 1",sounds:[["s","sss","sun","☀️"],["a","ah","apple","🍎"],["t","t","tiger","🐯"],["p","p","pig","🐷"]]},
 {name:"Set 2",sounds:[["i","ih","insect","🐜"],["n","nnn","nose","👃"],["m","mmm","moon","🌙"],["d","d","dog","🐶"]]},
 {name:"Set 3",sounds:[["g","g","goat","🐐"],["o","o","orange","🍊"],["c","k","cat","🐱"],["k","k","kite","🪁"]]},
 {name:"Set 4",sounds:[["ck","k","duck","🦆"],["e","eh","egg","🥚"],["u","uh","umbrella","☂️"],["r","rrr","rabbit","🐰"]]},
 {name:"Set 5",sounds:[["h","h","hat","🎩"],["b","b","bear","🐻"],["f","fff","fish","🐟"],["ff","fff","puff","💨"],
                        ["l","lll","leg","🦵"],["ll","lll","bell","🔔"],["ss","sss","dress","👗"]]},
 {name:"Phase 3 · 1",sounds:[["j","j","jam","🍓"],["v","vvv","van","🚐"],["w","w","web","🕸️"],["x","ks","fox","🦊"]]},
 {name:"Phase 3 · 2",sounds:[["y","y","yo-yo","🪀"],["z","zzz","zebra","🦓"],["zz","zzz","buzz","🐝"],["qu","kw","queen","👑"]]},
 {name:"Phase 3 · 3",sounds:[["ch","ch","chip","🍟"],["sh","shh","ship","🚢"],["th","th","thumb","👍"],["ng","ng","ring","💍"]]},
 {name:"Phase 3 · 4",sounds:[["ai","ai","rain","🌧️"],["ee","ee","bee","🐝"],["igh","eye","night","🌃"],["oa","oh","boat","⛵"]]},
 {name:"Phase 3 · 5",sounds:[["oo","oo","moon","🌕"],["ar","ar","car","🚗"],["or","or","fork","🍴"],["ur","ur","fur","🐈"]]},
 {name:"Phase 3 · 6",sounds:[["ow","ow","cow","🐄"],["oi","oy","coin","🪙"],["ear","ear","ear","👂"],["air","air","hair","💇"]]},
 {name:"Phase 3 · 7",sounds:[["ure","ure","cure","💊"],["er","er","sister","👧"]]}
];
var ALL_SOUNDS=[];
SOUND_SETS.forEach(function(s){s.sounds.forEach(function(x){ALL_SOUNDS.push(x);});});
var CVC_WORDS=[
 ["cat","🐱"],["dog","🐶"],["pig","🐷"],["hen","🐔"],["sun","☀️"],["bus","🚌"],["bed","🛏️"],["cup","☕"],
 ["hat","🎩"],["fox","🦊"],["box","📦"],["jam","🍓"],["leg","🦵"],["net","🥅"],["pot","🍲"],["van","🚐"],
 ["web","🕸️"],["bag","👜"],["bat","🦇"],["bug","🐛"],["cap","🧢"],["cod","🐟"],["dad","👨"],["dig","⛏️"],
 ["dot","🔴"],["egg","🥚"],["fan","🌀"],["fin","🦈"],["hot","🔥"],["hug","🤗"],["jet","✈️"],["kid","🧒"],
 ["lip","👄"],["log","🪵"],["man","👨"],["map","🗺️"],["mum","👩"],["mug","🍺"],["nap","😴"],["nut","🥜"],
 ["pan","🍳"],["pen","🖊️"],["pet","🐾"],["pin","📌"],["rat","🐀"],["red","🔴"],["rug","🧶"],["run","🏃"],
 ["sad","😢"],["sit","🪑"],["six","6️⃣"],["tap","🚰"],["ten","🔟"],["tin","🥫"],["tub","🛁"],["wet","💧"],
 ["win","🏆"],["yam","🍠"],["zip","🤐"],["zoo","🦁"]
];
var TRICKY_WORDS=["the","to","I","no","go","into","he","she","we","me","be","was"];

function buildPhonicsMenu(scr){
 topBar(scr,"🔤 "+L("自然拼读","Phonics"));
 scr.appendChild(el("p","subtitle",LB("听一听，读出声音，把单词拼出来！","Listen, say the sound, and blend the words!")));
 var grid=el("div","grid");
 var tiles=[
  ["🃏","发音卡","Sound Cards",ALL_SOUNDS.length+" 个发音",ALL_SOUNDS.length+" sounds","#ff8c42",function(){go("sounds",buildSoundCards);}],
  ["🧩","拼读游戏","Blending Game","c-a-t → cat","c-a-t → cat","#3d8bfd",function(){go("blend",function(s){buildBlendGame(s,0,0);});}],
  ["👂","听音选图","Listen & Choose","听声音选图片","Hear it, pick the picture","#2fbf71",function(){go("listen",function(s){buildListenGame(s,0,0);});}],
  ["⭐","高频词","Tricky Words",TRICKY_WORDS.length+" 个高频词",TRICKY_WORDS.length+" tricky words","#ef5da8",function(){go("tricky",buildTricky);}]
 ];
 tiles.forEach(function(t){
  var b=el("button","menu-tile focusable");
  b.style.background=t[5];
  b.innerHTML='<div class="icon">'+t[0]+'</div><div class="name">'+LB(t[1],t[2])+'</div><div class="desc">'+LB(t[3],t[4])+'</div>';
  b.addEventListener("click",function(){sndPop();t[6]();});
  grid.appendChild(b);
 });
 scr.appendChild(grid);
}
function buildSoundCards(scr){
 topBar(scr,"🃏 "+L("发音卡","Sound Cards"));
 var setIdx=store.get("ktv-sound-set",0);
 var nav=el("div","row");nav.style.marginBottom="1.4vh";nav.style.alignItems="center";
 var prev=makeBtn("⬅ "+L("上一组","Previous"),"blue small",function(){setIdx=(setIdx+SOUND_SETS.length-1)%SOUND_SETS.length;store.set("ktv-sound-set",setIdx);render();});
 var label=el("div","badge","");
 var next=makeBtn(L("下一组","Next")+" ➡","blue small",function(){setIdx=(setIdx+1)%SOUND_SETS.length;store.set("ktv-sound-set",setIdx);render();});
 nav.appendChild(prev);nav.appendChild(label);nav.appendChild(next);
 nav.appendChild(el("div","subtitle",L("按确认键听发音","Press OK to hear the sound")));
 scr.appendChild(nav);
 var grid=el("div","grid");scr.appendChild(grid);
 function render(){
  var set=SOUND_SETS[setIdx];
  label.textContent=set.name+"  ("+(setIdx+1)+"/"+SOUND_SETS.length+")";
  grid.innerHTML="";
  set.sounds.forEach(function(s){
   var b=el("button","sound-card focusable");
   b.innerHTML='<div class="g">'+esc(s[0])+'</div><div class="e">'+s[3]+'</div><div class="w">'+esc(s[2])+'</div>';
   b.addEventListener("click",function(){
    sndPop();
    playClip("sound-"+s[0],s[1]+". "+s[1]+", "+s[2]+".");
    b.style.background="#fff3d6";
    setTimeout(function(){b.style.background="#fff";},900);
   });
   grid.appendChild(b);
  });
  var first=$(".sound-card",grid);if(first)setFocus(first);
 }
 render();
}
function gameHeader(scr,title,round,total,score){
 topBar(scr,title);
 var dots="";
 for(var i=0;i<total;i++)dots+=(i<round?"⭐":"☆");
 var p=el("div","progress-dots",dots+"   "+L("得分","Score")+": "+score);
 scr.appendChild(p);
}
function buildBlendGame(scr,round,score){
 var total=8;
 if(round>=total){
  topBar(scr,"🧩 "+L("拼读游戏","Blending Game"));
  var c=el("div","center grow");
  c.innerHTML='<div class="big-emoji">🏆</div><div class="question">'+LB('你拼对了 '+score+' / '+total,'Great blending! '+score+' / '+total)+'</div>';
  var row=el("div","row");
  row.appendChild(makeBtn(L("再玩一次","Play again"),"green",function(){showScreen("blend",function(s){buildBlendGame(s,0,0);});}));
  row.appendChild(makeBtn(L("返回","Back"),"ghost",function(){goBack();}));
  c.appendChild(row);scr.appendChild(c);
  celebrate(Math.max(1,score),"");
  playClip("great-blending","Great blending!");
  return;
 }
 gameHeader(scr,"🧩 "+L("拼读游戏","Blending Game"),round,total,score);
 var target=pick(CVC_WORDS);
 var others=sample(CVC_WORDS.filter(function(w){return w[0]!==target[0];}),2);
 var options=shuffle([target].concat(others));
 var letters=target[0].split("");
 var q=el("div","question",LB("把声音拼起来：","Blend the sounds!")+"<br>"+
  letters.map(function(l){return '<span style="display:inline-block;background:#fff;color:#27408f;border-radius:1vw;padding:.4vh 1.6vw;margin:0 .4vw">'+l+"</span>";}).join(""));
 scr.appendChild(q);
 var hear=el("div","row");hear.style.justifyContent="center";hear.style.marginBottom="2vh";
 hear.appendChild(makeBtn("🔊 "+L("听发音","Hear the sounds"),"purple",function(){
  playClipSeq(letters.map(function(l){return "pure-"+l;}).concat(["word-"+target[0]]),
   letters.join(". ")+". "+target[0]);
 }));
 scr.appendChild(hear);
 var row=el("div","row");row.style.justifyContent="center";
 var fb=el("div","feedback","");
 options.forEach(function(o){
  var b=el("button","option focusable");
  b.innerHTML='<span style="font-size:4vw">'+o[1]+'</span><span>'+esc(o[0])+"</span>";
  b.addEventListener("click",function(){
   if(o[0]===target[0]){
    b.classList.add("correct");sndCorrect();addStars(1);
    fb.textContent="🎉 "+L("太棒了！","Yes!")+" "+target[0]+"!";
    playClipSeq(["yes","word-"+target[0]],"Yes! "+target[0]);
    setTimeout(function(){showScreen("blend",function(s){buildBlendGame(s,round+1,score+1);});},1500);
   }else{
    b.classList.add("wrong");sndWrong();
    fb.textContent=L("再试一次 💪","Try again! 💪");
    playClip("try-again","Try again");
   }
  });
  row.appendChild(b);
 });
 scr.appendChild(row);scr.appendChild(fb);
 setTimeout(function(){
  playClipSeq(letters.map(function(l){return "pure-"+l;}),letters.join(". "));
 },450);
}
function buildListenGame(scr,round,score){
 var total=8;
 if(round>=total){
  topBar(scr,"👂 "+L("听音选图","Listen & Choose"));
  var c=el("div","center grow");
  c.innerHTML='<div class="big-emoji">🎧</div><div class="question">'+LB('你听对了 '+score+' / '+total,'Super listening! '+score+' / '+total)+'</div>';
  var row=el("div","row");
  row.appendChild(makeBtn(L("再玩一次","Play again"),"green",function(){showScreen("listen",function(s){buildListenGame(s,0,0);});}));
  row.appendChild(makeBtn(L("返回","Back"),"ghost",function(){goBack();}));
  c.appendChild(row);scr.appendChild(c);
  celebrate(Math.max(1,score),"");
  playClip("super-listening","Super listening!");
  return;
 }
 gameHeader(scr,"👂 "+L("听音选图","Listen & Choose"),round,total,score);
 var target=pick(ALL_SOUNDS);
 var others=sample(ALL_SOUNDS.filter(function(s){return s[0]!==target[0];}),2);
 var options=shuffle([target].concat(others));
 scr.appendChild(el("div","question",LB("哪个图片是这个声音开头的？","Which picture starts with this sound?")));
 var hear=el("div","row");hear.style.justifyContent="center";hear.style.marginBottom="2vh";
 hear.appendChild(makeBtn("🔊 "+L("再听一次","Hear it again"),"purple",function(){
  playClip("pure-"+target[0],target[1]+". "+target[1]);
 }));
 scr.appendChild(hear);
 var row=el("div","row");row.style.justifyContent="center";
 var fb=el("div","feedback","");
 options.forEach(function(o){
  var b=el("button","option focusable");
  b.innerHTML='<span style="font-size:4.4vw">'+o[3]+'</span><span class="sub">'+esc(o[2])+"</span>";
  b.addEventListener("click",function(){
   if(o[0]===target[0]){
    b.classList.add("correct");sndCorrect();addStars(1);
    fb.textContent="🎉 Yes! "+target[0]+" is for "+target[2]+"!";
    playClipSeq(["yes","sound-"+target[0]],"Yes! "+target[0]+" is for "+target[2]);
    setTimeout(function(){showScreen("listen",function(s){buildListenGame(s,round+1,score+1);});},1700);
   }else{
    b.classList.add("wrong");sndWrong();
    fb.textContent=L("再听一听 👂","Listen again! 👂");
    playClip("pure-"+target[0],target[1]+". "+target[1]);
   }
  });
  row.appendChild(b);
 });
 scr.appendChild(row);scr.appendChild(fb);
 setTimeout(function(){playClip("pure-"+target[0],target[1]+". "+target[1]);},450);
}
function buildTricky(scr){
 topBar(scr,"⭐ "+L("高频词","Tricky Words"));
 scr.appendChild(el("p","subtitle",LB("这些词到处都会出现！按确认键听一听，跟着读。","These words pop up everywhere! Press OK, listen and say them.")));
 var grid=el("div","grid");
 TRICKY_WORDS.forEach(function(w){
  var b=el("button","sound-card focusable");
  b.innerHTML='<div class="g" style="font-size:2.8vw">'+esc(w)+'</div><div class="e">⭐</div>';
  b.addEventListener("click",function(){
   sndPop();playClip("tricky-"+w.toLowerCase(),w+". "+w);
   b.style.background="#ffe3f1";setTimeout(function(){b.style.background="#fff";},800);
  });
  grid.appendChild(b);
 });
 scr.appendChild(grid);
}
