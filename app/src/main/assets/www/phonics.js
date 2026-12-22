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
 {name:"Phase 3 · 7",sounds:[["ure","ure","cure","💊"],["er","er","sister","👧"]]},
 {name:"Phase 4 · 1",sounds:[["st","st","star","⭐"],["tr","tr","tree","🌳"],["bl","bl","block","🧱"],["br","br","bread","🍞"],["cl","cl","clock","🕐"],["cr","cr","crab","🦀"],["dr","dr","drum","🥁"]]},
 {name:"Phase 4 · 2",sounds:[["fl","fl","flag","🚩"],["fr","fr","frog","🐸"],["gl","gl","glass","🥛"],["gr","gr","grapes","🍇"],["pl","pl","plane","✈️"],["pr","pr","present","🎁"],["sc","sc","scarf","🧣"]]},
 {name:"Phase 4 · 3",sounds:[["sk","sk","skate","🛼"],["sl","sl","slide","🛝"],["sm","sm","smile","😊"],["sn","sn","snake","🐍"],["sp","sp","spoon","🥄"],["sw","sw","swim","🏊"],["tw","tw","twin","👯"]]},
 {name:"Phase 4 · Endings",sounds:[["nd","nd","hand","✋"],["mp","mp","lamp","💡"],["nk","nk","pink","🩷"],["st","st","nest","🪺"],["ft","ft","gift","🎁"],["lt","lt","belt","👖"],["lp","lp","help","🆘"]]}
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
/* Phase 4 blending: CCVC / CVCC words built from consonant clusters. */
var PHASE4_WORDS=[
 ["stop","🛑"],["step","👣"],["trip","🧳"],["trap","🪤"],["flag","🚩"],["flat","🏠"],
 ["frog","🐸"],["drum","🥁"],["drop","💧"],["clock","🕐"],["clap","👏"],["crab","🦀"],
 ["plan","🗺️"],["plug","🔌"],["swim","🏊"],["swan","🦢"],["twin","👯"],["twig","🌿"],
 ["spin","🌀"],["spot","🔴"],["snap","📸"],["black","⬛"],["block","🧱"],["brush","🖌️"],
 ["hand","✋"],["sand","🏖️"],["lamp","💡"],["camp","⛺"],["jump","🤸"],["pink","🩷"],
 ["sink","🚰"],["nest","🪺"],["best","🏆"],["left","⬅️"],["gift","🎁"],["belt","👖"],
 ["melt","🧊"],["help","🆘"],["milk","🥛"],["desk","🪑"]
];
/* 20 decodable sentences: only Phase 2/3/4 graphemes + tricky the/I/we. */
var SENTENCES=[
 ["The cat sat on a mat.","🐱"],["I can see a red bus.","🚌"],
 ["The dog is in the mud.","🐶"],["The hen sat on ten eggs.","🐔"],
 ["The ship is big.","🚢"],["We can jump and swim.","🏊"],
 ["The frog sat on a log.","🐸"],["A crab is in the sand.","🦀"],
 ["The flag is red and pink.","🚩"],["I can clap and stamp.","👏"],
 ["The milk is in a cup.","🥛"],["Ben has ten pens.","🖊️"],
 ["The sun is hot.","☀️"],["A duck is in the pond.","🦆"],
 ["I see a train.","🚂"],["The queen has a ring.","👑"],
 ["I see the moon at night.","🌙"],["The bee is on a tree.","🐝"],
 ["I see a snail.","🐌"],["We sing a song.","🎵"]
];
/* Listen & Choose fairness (v1.7 spelling filter replaced v1.8):
   distractors are filtered by SOUND, not spelling. SOUND_TOKEN maps
   each grapheme to its phoneme; WORD_SOUNDS is a hand-written list of
   the phonemes in every example word (British pronunciation), e.g.
   kite contains the igh sound /aI/ and nose/yo-yo the oa sound /@U/,
   so they are never offered as wrong answers for igh/oa. */
var SOUND_TOKEN={
 s:"s",a:"ae",t:"t",p:"p",i:"ih",n:"n",m:"m",d:"d",g:"g",o:"o",c:"k",k:"k",
 ck:"k",e:"eh",u:"uh",r:"r",h:"h",b:"b",f:"f",ff:"f",l:"l",ll:"l",ss:"s",
 j:"j",v:"v",w:"w",x:"ks",y:"y",z:"z",zz:"z",qu:"kw",ch:"ch",sh:"sh",
 th:"th",ng:"ng",ai:"ai",ee:"ee",igh:"igh",oa:"oa",oo:"oo",ar:"ar",or:"or",
 ur:"ur",ow:"ow",oi:"oi",ear:"ear",air:"air",ure:"ure",er:"er",
 st:"st",tr:"tr",bl:"bl",br:"br",cl:"cl",cr:"cr",dr:"dr",fl:"fl",fr:"fr",
 gl:"gl",gr:"gr",pl:"pl",pr:"pr",sc:"sc",sk:"sk",sl:"sl",sm:"sm",sn:"sn",
 sp:"sp",sw:"sw",tw:"tw",nd:"nd",mp:"mp",nk:"nk",ft:"ft",lt:"lt",lp:"lp"
};
var WORD_SOUNDS={
 "sun":["s","uh","n"],
 "apple":["ae","p","er","l"],
 "tiger":["t","igh","g","er"],
 "pig":["p","ih","g"],
 "insect":["ih","n","s","eh","k","t"],
 "nose":["n","oa","z"],
 "moon":["m","oo","n"],
 "dog":["d","o","g"],
 "goat":["g","oa","t"],
 "orange":["o","r","ih","n","j"],
 "cat":["k","ae","t"],
 "kite":["k","igh","t"],
 "duck":["d","uh","k"],
 "egg":["eh","g"],
 "umbrella":["uh","m","b","r","eh","l","er"],
 "rabbit":["r","ae","b","ih","t"],
 "hat":["h","ae","t"],
 "bear":["b","air"],
 "fish":["f","ih","sh"],
 "puff":["p","uh","f"],
 "leg":["l","eh","g"],
 "bell":["b","eh","l"],
 "dress":["d","r","eh","s"],
 "jam":["j","ae","m"],
 "van":["v","ae","n"],
 "web":["w","eh","b"],
 "fox":["f","o","k","s","ks"],
 "yo-yo":["y","oa","y","oa"],
 "zebra":["z","eh","b","r","er"],
 "buzz":["b","uh","z"],
 "queen":["k","w","kw","ee","n"],
 "chip":["ch","ih","p"],
 "ship":["sh","ih","p"],
 "thumb":["th","uh","m"],
 "ring":["r","ih","ng"],
 "rain":["r","ai","n"],
 "bee":["b","ee"],
 "night":["n","igh","t"],
 "boat":["b","oa","t"],
 "car":["k","ar"],
 "fork":["f","or","k"],
 "fur":["f","ur"],
 "cow":["k","ow"],
 "coin":["k","oi","n"],
 "ear":["ear"],
 "hair":["h","air"],
 "cure":["k","y","ure"],
 "sister":["s","ih","s","t","er"],
 "star":["s","t","st","ar"],
 "tree":["t","r","tr","ee"],
 "block":["b","l","bl","o","k"],
 "bread":["b","r","br","eh","d"],
 "clock":["k","l","cl","o","k"],
 "crab":["k","r","cr","ae","b"],
 "drum":["d","r","dr","uh","m"],
 "flag":["f","l","fl","ae","g"],
 "frog":["f","r","fr","o","g"],
 "glass":["g","l","gl","ar","s"],
 "grapes":["g","r","gr","ai","p","s"],
 "plane":["p","l","pl","ai","n"],
 "present":["p","r","pr","eh","z","er","n","t"],
 "scarf":["s","k","sc","ar","f"],
 "skate":["s","k","sk","ai","t"],
 "slide":["s","l","sl","igh","d"],
 "smile":["s","m","sm","igh","l"],
 "snake":["s","n","sn","ai","k"],
 "spoon":["s","p","sp","oo","n"],
 "swim":["s","w","sw","ih","m"],
 "twin":["t","w","tw","ih","n"],
 "hand":["h","ae","n","d","nd"],
 "lamp":["l","ae","m","p","mp"],
 "pink":["p","ih","ng","k","nk"],
 "nest":["n","eh","s","t","st"],
 "gift":["g","ih","f","t","ft"],
 "belt":["b","eh","l","t","lt"],
 "help":["h","eh","l","p","lp"]
};
/* Near-sound guard kept from v1.7: stressed ur (fur) vs unstressed
   er (sister) are distinct phonemes but too alike for this game. */
var SOUND_EXTRA_CONFLICTS=[["er","ur"]];
function wordHasSound(word,grapheme){
 var list=WORD_SOUNDS[word];
 return !!list&&list.indexOf(SOUND_TOKEN[grapheme])>=0;
}
function soundsConflict(a,b){
 if(a[0]===b[0])return true;
 if(SOUND_TOKEN[a[0]]===SOUND_TOKEN[b[0]])return true;
 for(var i=0;i<SOUND_EXTRA_CONFLICTS.length;i++){
  var pr=SOUND_EXTRA_CONFLICTS[i];
  if((pr[0]===a[0]&&pr[1]===b[0])||(pr[0]===b[0]&&pr[1]===a[0]))return true;
 }
 /* either example word actually contains the other's sound */
 if(wordHasSound(b[2],a[0])||wordHasSound(a[2],b[0]))return true;
 return false;
}
function listenOptions(target){
 var seen={},pool=[];
 ALL_SOUNDS.forEach(function(s){
  if(soundsConflict(target,s)||seen[s[0]])return;
  seen[s[0]]=true;pool.push(s);
 });
 return shuffle([target].concat(sample(pool,2)));
}
/* Blending sound units (v1.8): words are split into grapheme units,
   never letter-by-letter through a digraph (zoo = z + oo, not z-o-o
   with the short o of orange; egg = e + gg). Units join back to the
   word; every unit has a pure-<unit> clip. */
var BLEND_DIGRAPHS=["igh","sh","ch","th","ck","ng","oo","ee","ai","oa",
 "gg","ll","ss","ff","zz",
 "st","tr","bl","br","cl","cr","dr","fl","fr","gl","gr","pl","pr","sc",
 "sk","sl","sm","sn","sp","sw","tw","nd","mp","nk","ft","lt","lp","lk"];
function blendUnits(word){
 var units=[],i=0;
 while(i<word.length){
  var matched=null;
  for(var d=0;d<BLEND_DIGRAPHS.length;d++){
   var dg=BLEND_DIGRAPHS[d];
   if(word.substr(i,dg.length)===dg){matched=dg;break;}
  }
  if(matched){units.push(matched);i+=matched.length;}
  else{units.push(word.charAt(i));i++;}
 }
 return units;
}
var blendPlayToken=0;
function playBlendUnits(units,word,chips){
 var token=++blendPlayToken;
 function clearChips(){
  (chips||[]).forEach(function(c){c.style.background="#fff";});
 }
 var seq=Promise.resolve(true);
 units.forEach(function(u,i){
  seq=seq.then(function(){
   if(token!==blendPlayToken)return false;
   clearChips();
   if(chips&&chips[i])chips[i].style.background="#ffd166";
   return playClip("pure-"+u,u+".");
  });
 });
 return seq.then(function(){
  if(token!==blendPlayToken)return false;
  clearChips();
  if(word)return playClip("word-"+word,word+".");
  return true;
 });
}

function buildPhonicsMenu(scr){
 topBar(scr,"🔤 "+L("自然拼读","Phonics"));
 scr.appendChild(el("p","subtitle",LB("听一听，读出声音，把单词拼出来！","Listen, say the sound, and blend the words!")));
 var grid=el("div","grid");
 var tiles=[
  ["🃏","发音卡","Sound Cards",ALL_SOUNDS.length+" 个发音",ALL_SOUNDS.length+" sounds","#ff8c42",function(){go("sounds",buildSoundCards);}],
  ["🧩","拼读游戏","Blending Game","c-a-t → cat","c-a-t → cat","#3d8bfd",function(){go("blend",function(s){buildBlendGame(s,0,0);});}],
  ["👂","听音选图","Listen & Choose","听声音选图片","Hear it, pick the picture","#2fbf71",function(){go("listen",function(s){buildListenGame(s,0,0);});}],
  ["⭐","高频词","Tricky Words",TRICKY_WORDS.length+" 个高频词",TRICKY_WORDS.length+" tricky words","#ef5da8",function(){go("tricky",buildTricky);}],
  ["🚀","Phase 4 拼读","Phase 4 Blending","st · tr · bl 辅音组合","Consonant clusters","#0ea5e9",function(){go("blend4",function(s){buildBlendGame(s,0,0,PHASE4_WORDS,"phonics-blend4","🚀 "+L("Phase 4 拼读","Phase 4 Blending"));});}],
  ["📖","读句子","Read Sentences",SENTENCES.length+" 个可拼读短句",SENTENCES.length+" decodable sentences","#65a30d",function(){go("sentences",function(s){buildSentences(s,0);});}]
 ];
 tiles.forEach(function(t){
  var b=el("button","menu-tile focusable");
  b.style.background=t[5];b.style.width="15.6vw";b.style.height="24vh";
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
function buildBlendGame(scr,round,score,words,gameId,title){
 var total=5;
 words=words||CVC_WORDS;gameId=gameId||"phonics-blend";
 title=title||("🧩 "+L("拼读游戏","Blending Game"));
 if(round>=total){
  topBar(scr,title);
  var c=el("div","center grow");
  c.innerHTML='<div class="big-emoji">🏆</div><div class="question">'+LB('你拼对了 '+score+' / '+total,'Great blending! '+score+' / '+total)+'</div>';
  var row=el("div","row");
  row.appendChild(makeBtn(L("再玩一次","Play again"),"green",function(){showScreen(currentScreen,function(s){buildBlendGame(s,0,0,words,gameId,title);});}));
  row.appendChild(makeBtn(L("返回","Back"),"ghost",function(){goBack();}));
  c.appendChild(row);scr.appendChild(c);
  celebrate(Math.max(1,score),"",gameId);
  playClip("great-blending","Great blending!");
  return;
 }
 gameHeader(scr,title,round,total,score);
 var target=weightedPick(words,function(w){return "word:"+w[0];});
 var others=sample(words.filter(function(w){return w[0]!==target[0];}),2);
 var options=shuffle([target].concat(others));
 var units=blendUnits(target[0]);
 var q=el("div","question",LB("把声音拼起来：","Blend the sounds!")+"<br>");
 var chips=units.map(function(u){
  var chip=el("span","blend-unit",u);
  chip.style.cssText="display:inline-block;background:#fff;color:#27408f;"+
   "border-radius:1vw;padding:.4vh 1.6vw;margin:0 .4vw";
  q.appendChild(chip);
  return chip;
 });
 scr.appendChild(q);
 var hear=el("div","row");hear.style.justifyContent="center";hear.style.marginBottom="2vh";
 hear.appendChild(makeBtn("🔊 "+L("听发音","Hear the sounds"),"purple",function(){
  playBlendUnits(units,target[0],chips);
 }));
 scr.appendChild(hear);
 var row=el("div","row");row.style.justifyContent="center";
 var fb=el("div","feedback","");
 var answered=false,tried=false;
 options.forEach(function(o){
  var b=el("button","option focusable");
  b.innerHTML='<span style="font-size:4vw">'+o[1]+'</span><span>'+esc(o[0])+"</span>";
  b.addEventListener("click",function(){
   if(answered)return;
   if(!tried){tried=true;recordResult("word:"+target[0],o[0]===target[0]);}
   if(o[0]===target[0]){
    answered=true;blendPlayToken++;mascotReact("cheer");
    b.classList.add("correct");sndCorrect();addStars(1,gameId);
    fb.textContent="🎉 "+L("太棒了！","Yes!")+" "+target[0]+"!";
    playClipSeq(["yes","word-"+target[0]],"Yes! "+target[0]);
    setTimeout(function(){showScreen(currentScreen,function(s){buildBlendGame(s,round+1,score+1,words,gameId,title);});},1500);
   }else{
    b.classList.add("wrong");sndWrong();mascotReact("think");
    fb.textContent=L("再试一次 💪","Try again! 💪");
    playClip("try-again","Try again");
   }
  });
  row.appendChild(b);
 });
 scr.appendChild(row);scr.appendChild(fb);
 setTimeout(function(){
  if(currentScreen==="blend"||currentScreen==="blend4")playBlendUnits(units,null,chips);
 },450);
}
function buildListenGame(scr,round,score){
 var total=5;
 if(round>=total){
  topBar(scr,"👂 "+L("听音选图","Listen & Choose"));
  var c=el("div","center grow");
  c.innerHTML='<div class="big-emoji">🎧</div><div class="question">'+LB('你听对了 '+score+' / '+total,'Super listening! '+score+' / '+total)+'</div>';
  var row=el("div","row");
  row.appendChild(makeBtn(L("再玩一次","Play again"),"green",function(){showScreen("listen",function(s){buildListenGame(s,0,0);});}));
  row.appendChild(makeBtn(L("返回","Back"),"ghost",function(){goBack();}));
  c.appendChild(row);scr.appendChild(c);
  celebrate(Math.max(1,score),"","phonics-listen");
  playClip("super-listening","Super listening!");
  return;
 }
 gameHeader(scr,"👂 "+L("听音选图","Listen & Choose"),round,total,score);
 var target=weightedPick(ALL_SOUNDS,function(x){return "sound:"+x[0];});
 var options=listenOptions(target);
 scr.appendChild(el("div","question",LB("哪个单词里有这个声音？","Which word has this sound?")));
 var hear=el("div","row");hear.style.justifyContent="center";hear.style.marginBottom="2vh";
 hear.appendChild(makeBtn("🔊 "+L("再听一次","Hear it again"),"purple",function(){
  playClip("pure-"+target[0],target[1]+". "+target[1]);
 }));
 scr.appendChild(hear);
 var row=el("div","row");row.style.justifyContent="center";
 var fb=el("div","feedback","");
 var answered=false,tried=false;
 options.forEach(function(o){
  var b=el("button","option focusable");
  b.innerHTML='<span style="font-size:4.4vw">'+o[3]+'</span><span class="sub">'+esc(o[2])+"</span>";
  b.addEventListener("click",function(){
   if(answered)return;
   if(!tried){tried=true;recordResult("sound:"+target[0],o[0]===target[0]);}
   if(o[0]===target[0]){
    answered=true;mascotReact("cheer");
    b.classList.add("correct");sndCorrect();addStars(1,"phonics-listen");
    fb.textContent="🎉 Yes! "+target[2]+" has "+target[0]+"!";
    playClipSeq(["yes","sound-"+target[0]],"Yes! "+target[0]+" is for "+target[2]);
    setTimeout(function(){showScreen("listen",function(s){buildListenGame(s,round+1,score+1);});},1700);
   }else{
    b.classList.add("wrong");sndWrong();mascotReact("think");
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

/* Tap-a-word: bundled clip if we have one, else online TTS. */
function speakWord(word){
 var w=String(word||"").toLowerCase().replace(/[^a-z'-]/g,"");
 if(!w)return;
 var known=CVC_WORDS.concat(PHASE4_WORDS).some(function(x){return x[0]===w;});
 if(known)playClip("word-"+w,w+".");
 else if(TRICKY_WORDS.some(function(x){return x.toLowerCase()===w;}))
  playClip("tricky-"+w,w+".");
 else speak(w,"en");
}
var sentenceToken=0;
function buildSentences(scr,idx){
 idx=((idx%SENTENCES.length)+SENTENCES.length)%SENTENCES.length;
 var item=SENTENCES[idx],text=item[0];
 topBar(scr,"📖 "+L("读句子","Read Sentences"));
 scr.appendChild(el("div","progress-dots",
  L("第 "+(idx+1)+" / "+SENTENCES.length+" 句",
    "Sentence "+(idx+1)+" of "+SENTENCES.length)));
 var wrap=el("div","center grow");
 wrap.appendChild(el("div","page-emoji",item[1]));
 var line=el("div","question");line.id="sentence-line";
 var words=text.replace(/\.$/,"").split(" ");
 var chips=words.map(function(w){
  var b=el("button","focusable sentence-word",esc(w));
  b.style.cssText="background:#fff;color:#27408f;border:none;border-radius:1vw;"+
   "font-size:3vw;font-weight:bold;font-family:inherit;padding:.6vh 1.4vw;margin:.4vh .35vw";
  b.addEventListener("click",function(){
   sentenceToken++;speakWord(w);
  });
  line.appendChild(b);
  return b;
 });
 line.appendChild(el("span","","."));
 wrap.appendChild(line);
 wrap.appendChild(el("div","subtitle",
  LB("点一个单词可以听它怎么读","Tap a word to hear it")));
 var fb=el("div","feedback","");fb.id="sentence-fb";
 wrap.appendChild(fb);
 scr.appendChild(wrap);
 function readSentence(){
  var token=++sentenceToken;
  chips.forEach(function(c){c.style.background="#fff";});
  var perWord=Math.max(420,650/speechRate());
  chips.forEach(function(c,i){
   setTimeout(function(){
    if(token!==sentenceToken||currentScreen!=="sentences")return;
    chips.forEach(function(x){x.style.background="#fff";});
    c.style.background="#ffd166";
   },i*perWord);
  });
  return playClip("sentence-"+idx,text).then(function(ok){
   if(token!==sentenceToken)return ok;
   chips.forEach(function(c){c.style.background="#fff";});
   if(ok&&currentScreen==="sentences"){
    recordResult("sentence:"+idx,true);
    if(addStars(1,"sentences")>0)
     fb.textContent="⭐ +1 "+L("读完啦！","Well read!");
   }
   return ok;
  });
 }
 var row=el("div","row");row.style.justifyContent="center";
 row.appendChild(makeBtn("⬅ "+L("上一句","Previous"),"blue small",function(){
  sentenceToken++;showScreen("sentences",function(s){buildSentences(s,idx-1);});
 }));
 row.appendChild(makeBtn("🔊 "+L("读给我听","Read to me"),"purple small",readSentence));
 row.appendChild(makeBtn(L("下一句","Next")+" ➡","green small",function(){
  sentenceToken++;showScreen("sentences",function(s){buildSentences(s,idx+1);});
 }));
 scr.appendChild(row);
 var tok=sentenceToken;
 setTimeout(function(){
  if(tok===sentenceToken&&currentScreen==="sentences")readSentence();
 },500);
}
