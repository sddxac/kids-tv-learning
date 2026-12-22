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
 ["win","🏆"],["yam","🍠"],["zip","🤐"],["zoo","🦁"],
 ["sat","🪑"],["pat","👋"],["sap","🌳"]
];
/* is/has/his/as (v2.2): final s says /z/, so they are taught as tricky
   words, never sounded out with /s/. Clips: tricky-is/-has/-his/-as
   (TTS fallback until generated). */
var TRICKY_WORDS=["the","to","I","no","go","into","he","she","we","me","be","was",
 "is","has","his","as"];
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
function listenOptions(target,poolSounds){
 var seen={},pool=[];
 (poolSounds||ALL_SOUNDS).forEach(function(s){
  if(soundsConflict(target,s)||seen[s[0]])return;
  seen[s[0]]=true;pool.push(s);
 });
 return shuffle([target].concat(sample(pool,2)));
}
/* Blending sound units (v1.8): words are split into grapheme units,
   never letter-by-letter through a digraph (zoo = z + oo, not z-o-o
   with the short o of orange; egg = e + gg). Units join back to the
   word; every unit has a pure-<unit> clip. */
/* v2.1 Phase 4 pedagogy: consonant clusters are NOT single sounds.
   stop = s-t-o-p, black = b-l-a-ck, milk = m-i-l-k: every consonant
   is heard separately. Only true digraphs (one sound, two/three
   letters) stay as units. */
/* Longest grapheme first (v2.3): air/ear/ure/igh must win over
   ai/ea/ur/i, or chair splits as ch-ai-r and sounds wrong. */
var BLEND_DIGRAPHS=["igh","ear","air","ure","sh","ch","th","ck","ng","qu",
 "oo","ee","ai","oa","ow","oi","ar","or","ur","er",
 "gg","ll","ss","ff","zz"];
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

/* ---- unlock by set (v2.1): only current + previous sets are offered
   in Listen/Blend/Adventure. A set is "mastered" when >=70% of its
   sounds are mastered (>=2 first-try correct and >=70% accuracy,
   Listen+Blending combined); the next set then opens.
   Parent override in parent area. Migration: a child who already has
   sound progress keeps every set up to the highest one attempted. */
/* Combined evidence for one sound (v2.2): Listen & Choose attempts
   (sound:<g>) plus Blending attempts (word:<w>) for every blend word
   containing this grapheme as a unit. Adventure Listen/Blend record
   the same keys, so they count too. Mastery (isMastered in
   adventure.js, shared with the parent summary): >=2 first-try
   correct AND >=70% first-try accuracy on the combined stats. */
function soundMasteryStats(grapheme){
 var a=0,c=0;
 function add(st){if(st){a+=st.a;c+=st.c;}}
 if(typeof itemStats!=="function")return null;
 add(itemStats("sound:"+grapheme));
 CVC_WORDS.concat(PHASE4_WORDS).forEach(function(w){
  if(blendUnits(w[0]).indexOf(grapheme)>=0)
   add(itemStats("word:"+w[0]));
 });
 return a?{a:a,c:c,acc:c/a}:null;
}
function setMastered(i){
 var sounds=SOUND_SETS[i].sounds,got=0;
 sounds.forEach(function(x){
  var st=soundMasteryStats(x[0]);
  if(st&&st.c>=2&&st.acc>=0.7)got++;
 });
 return got>=Math.ceil(sounds.length*0.7);
}
function phonicsUnlockAll(){return store.get("ktv-unlock-all",false)===true;}
function unlockedSetCount(){
 if(phonicsUnlockAll())return SOUND_SETS.length;
 var migrated=store.get("ktv-phonics-migrated",null);
 if(migrated===null){
  var highest=-1;
  SOUND_SETS.forEach(function(set,i){
   set.sounds.forEach(function(x){
    var st=(typeof itemStats==="function")?itemStats("sound:"+x[0]):null;
    if(st&&st.a>0&&i>highest)highest=i;
   });
  });
  migrated=highest+1; /* sets already attempted stay open */
  store.set("ktv-phonics-migrated",migrated);
 }
 /* Permanent unlocks (v2.3/v2.4): persist the highest island ever
    opened and start the mastery loop FROM there. Accuracy dropping
    on an earlier set only weights revision (weightedPick) -- it never
    re-locks an earned island and never blocks later unlocks. */
 var earned=Math.min(store.get("ktv-unlocked-sets",0)||0,SOUND_SETS.length);
 var count=Math.max(1,migrated||0,earned);
 while(count<SOUND_SETS.length&&setMastered(count-1))count++;
 if(count>earned)store.set("ktv-unlocked-sets",count);
 return Math.min(count,SOUND_SETS.length);
}
function unlockedSounds(){
 var n=unlockedSetCount(),out=[];
 for(var i=0;i<n;i++)out=out.concat(SOUND_SETS[i].sounds);
 return out;
}
function phase4Unlocked(){
 return phonicsUnlockAll()||unlockedSetCount()>=SOUND_SETS.length;
}
function unlockedBlendWords(){
 var ok={};
 unlockedSounds().forEach(function(x){ok[x[0]]=true;});
 var words=CVC_WORDS.filter(function(w){
  return blendUnits(w[0]).every(function(u){return ok[u];});
 });
 return words.length>=3?words:CVC_WORDS.slice(0,12);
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
  ["🚀","Phase 4 拼读","Phase 4 Blending","逐个音拼 s-t-o-p","Sound by sound: s-t-o-p","#0ea5e9",function(){
    if(!phase4Unlocked()){
     showToast(L("🔒 先把前面的发音小岛都点亮，再来 Phase 4 哦！家长可在家长区全部解锁。",
      "🔒 Light up the sound islands first, then Phase 4 opens! Parents can unlock all in the parent area."),7000);
     speakMode("先把前面的发音小岛都点亮哦","Light up the sound islands first");
     return;
    }
    go("blend4",function(s){buildBlendGame(s,0,0,PHASE4_WORDS,"phonics-blend4","🚀 "+L("Phase 4 拼读","Phase 4 Blending"));});}],
  ["📖","读句子","Read Sentences",availableSentences().length+" 个可拼读短句",availableSentences().length+" decodable sentences","#65a30d",function(){go("sentences",function(s){buildSentences(s,0);});}]
 ];
 tiles.forEach(function(t){
  var b=el("button","menu-tile focusable");
  b.style.background=t[5];b.style.width="15.6vw";b.style.height="21vh";
  b.innerHTML='<div class="icon">'+t[0]+'</div><div class="name">'+LB(t[1],t[2])+'</div><div class="desc">'+LB(t[3],t[4])+'</div>';
  b.addEventListener("click",function(){sndPop();t[6]();});
  grid.appendChild(b);
 });
 scr.appendChild(grid);
 /* Island map (v2.1): one island per set; mastered = star, current =
    flag, locked = padlock. Tapping an open island goes to its cards. */
 var unlocked=unlockedSetCount();
 var mapTitle=el("div","subtitle","🏝️ "+
  LB("发音小岛：点亮一个小岛，打开下一个！",
     "Sound islands: light one up to open the next!"));
 mapTitle.style.margin="1.2vh 0 .6vh";
 scr.appendChild(mapTitle);
 var map=el("div","row");map.id="island-map";
 map.style.flexWrap="nowrap";map.style.gap=".7vw";
 SOUND_SETS.forEach(function(set,i){
  var open=i<unlocked,mastered=open&&setMastered(i);
  var current=open&&i===unlocked-1&&!mastered;
  var b=el("button","focusable island-btn");
  b.dataset.setIndex=String(i);
  b.style.cssText="flex:1;border:none;border-radius:1.2vw;color:#fff;"+
   "font-family:inherit;font-weight:bold;padding:1.1vh .2vw;"+
   "background:"+(mastered?"#2fbf71":current?"#ff8c42":
    open?"#3d8bfd":"rgba(255,255,255,.18)")+
   (open?"":";opacity:.65");
  b.innerHTML='<div style="font-size:2vw">'+
   (mastered?"⭐":current?"🚩":open?"🏝️":"🔒")+"</div>"+
   '<div style="font-size:1.05vw">'+esc(set.name)+"</div>"+
   '<div style="font-size:1.15vw">'+
   set.sounds.map(function(x){return x[0];}).join(" ")+"</div>";
  b.addEventListener("click",function(){
   sndPop();
   if(!open){
    showToast(L("🔒 这个小岛还没打开，先点亮前面的小岛吧！",
     "🔒 This island is not open yet. Light up the islands before it!"),6000);
    speakMode("这个小岛还没打开哦","This island is not open yet");
    return;
   }
   store.set("ktv-sound-set",i);
   go("sounds",buildSoundCards);
  });
  map.appendChild(b);
 });
 scr.appendChild(map);
}
function buildSoundCards(scr){
 topBar(scr,"🃏 "+L("发音卡","Sound Cards"));
 var setIdx=Math.min(store.get("ktv-sound-set",0),unlockedSetCount()-1);
 if(setIdx<0)setIdx=0;
 var nav=el("div","row");nav.style.marginBottom="1.4vh";nav.style.alignItems="center";
 var prev=makeBtn("⬅ "+L("上一组","Previous"),"blue small",function(){var n=unlockedSetCount();setIdx=(setIdx+n-1)%n;store.set("ktv-sound-set",setIdx);render();});
 var label=el("div","badge","");
 var next=makeBtn(L("下一组","Next")+" ➡","blue small",function(){setIdx=(setIdx+1)%unlockedSetCount();store.set("ktv-sound-set",setIdx);render();});
 nav.appendChild(prev);nav.appendChild(label);nav.appendChild(next);
 nav.appendChild(el("div","subtitle",L("按确认键听发音","Press OK to hear the sound")));
 scr.appendChild(nav);
 var grid=el("div","grid");scr.appendChild(grid);
 function render(){
  var set=SOUND_SETS[setIdx];
  label.textContent=set.name+"  ("+(setIdx+1)+"/"+unlockedSetCount()+(setMastered(setIdx)?" ⭐":"")+")";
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
 words=words||unlockedBlendWords();gameId=gameId||"phonics-blend";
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
 var answered=false,tried=false,misses=0,optBtns=[];
 options.forEach(function(o){
  var b=el("button","option focusable");
  b.dataset.value=o[0];optBtns.push(b);
  b.innerHTML='<span style="font-size:4vw">'+o[1]+'</span><span>'+esc(o[0])+"</span>";
  b.addEventListener("click",function(){
   if(answered)return;
   if(!tried){tried=true;recordResult("word:"+target[0],o[0]===target[0]);}
   if(o[0]===target[0]){
    answered=true;blendPlayToken++;mascotReact("cheer");
    b.classList.add("correct");sndCorrect();addStars(1,gameId);
    fb.textContent="🎉 "+L("太棒了！","Yes!")+" "+target[0]+"!";
    playClipSeq(["yes","word-"+target[0]],"Yes! "+target[0]);
    var scrId=currentScreen;
    advanceLater(function(){showScreen(scrId,function(s){buildBlendGame(s,round+1,score+1,words,gameId,title);});},1500);
   }else{
    b.classList.add("wrong");sndWrong();mascotReact("think");
    misses++;
    if(misses>=2)eliminateOneWrong(optBtns,function(x){
     return x.dataset.value===target[0];},b);
    hintSpeak(fb,"hint-sound-out","一个一个音慢慢拼",
     "Say each sound slowly");
    playBlendUnits(units,null,chips);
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
 var pool=unlockedSounds();
 var target=weightedPick(pool,function(x){return "sound:"+x[0];});
 var options=listenOptions(target,pool);
 while(options.length<3){ /* tiny early pool: top up from all sounds */
  var extra=pick(ALL_SOUNDS);
  if(!soundsConflict(target,extra)&&
     !options.some(function(o){return o[0]===extra[0];}))options.push(extra);
 }
 scr.appendChild(el("div","question",LB("哪个单词里有这个声音？","Which word has this sound?")));
 var hear=el("div","row");hear.style.justifyContent="center";hear.style.marginBottom="2vh";
 hear.appendChild(makeBtn("🔊 "+L("再听一次","Hear it again"),"purple",function(){
  playClip("pure-"+target[0],target[1]+". "+target[1]);
 }));
 scr.appendChild(hear);
 var row=el("div","row");row.style.justifyContent="center";
 var fb=el("div","feedback","");
 var answered=false,tried=false,misses=0,optBtns=[];
 options.forEach(function(o){
  var b=el("button","option focusable");
  b.dataset.value=o[0];optBtns.push(b);
  b.innerHTML='<span style="font-size:4.4vw">'+o[3]+'</span><span class="sub">'+esc(o[2])+"</span>";
  setListenPictureSpeech(b,o[2]);
  b.addEventListener("click",function(){
   if(answered)return;
   if(!tried){tried=true;recordResult("sound:"+target[0],o[0]===target[0]);}
   if(o[0]===target[0]){
    answered=true;mascotReact("cheer");
    b.classList.add("correct");sndCorrect();addStars(1,"phonics-listen");
    fb.textContent="🎉 Yes! "+target[2]+" has "+target[0]+"!";
    playClipSeq(["yes","sound-"+target[0]],"Yes! "+target[0]+" is for "+target[2]);
    advanceLater(function(){showScreen("listen",function(s){buildListenGame(s,round+1,score+1);});},1700);
   }else{
    b.classList.add("wrong");sndWrong();mascotReact("think");
    misses++;
    if(misses>=2)eliminateOneWrong(optBtns,function(x){
     return x.dataset.value===target[0];},b);
    hintSpeak(fb,"hint-listen-sound","听一听这个声音",
     "Listen to this sound");
    setTimeout(function(){
     playClip("pure-"+target[0],target[1]+". "+target[1]);},900);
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

/* Tap-a-word (v2.1): decodable words are sounded out unit by unit,
   then the whole word; tricky/irregular words just say the word. */
var DECODABLE_WORDS={};
CVC_WORDS.concat(PHASE4_WORDS).forEach(function(w){DECODABLE_WORDS[w[0]]=true;});
SENTENCES.forEach(function(item){
 item[0].replace(/\.$/,"").split(" ").forEach(function(w){
  DECODABLE_WORDS[w.toLowerCase()]=true;
 });
});
["mat","pond","snail","stamp","train","queen","night","moon","bee","tree",
 "song","sing","ring","duck","ship","frog","crab","sand","flag","pink",
 "milk","clap","jump","swim","see","can","sat","big","hot","red",
 "ten","six"].forEach(function(w){DECODABLE_WORDS[w]=true;});
function wordClipKnown(w){
 return CVC_WORDS.concat(PHASE4_WORDS).some(function(x){return x[0]===w;});
}
/* Listen picture read-aloud (v2.2): focusing a picture speaks that
   picture's own word name (bundled word-<word> clip when one exists,
   online/device TTS otherwise), in English in every language mode.
   Every option speaks its own name, so it never reveals the answer;
   core gating speaks it only on user movement, after the target
   sound. Used by Listen & Choose and Adventure Listen. */
function setListenPictureSpeech(btn,word){
 if(typeof setOptionSpeechEn!=="function")return btn;
 return setOptionSpeechEn(btn,word,
  wordClipKnown(word)?"word-"+word:null);
}
/* Final-s voicing (v2.2): pens/eggs/runs/hugs say /z/, taps/hops say
   /s/. Sounding out must never use pure-s for a /z/ ending. Explicit
   units for the sentence words; otherwise a decodable stem + s takes
   /z/ after a voiced sound or vowel, /s/ after a voiceless sound.
   is/has/his/as/was are tricky words and never reach here. */
var Z_FINAL_S_UNITS={"pens":["p","e","n","z"],"eggs":["e","g","z"]};
var VOICED_UNITS=["b","d","g","v","z","zz","m","n","ng","l","ll","r",
 "a","e","i","o","u","ai","ee","oa","oo","ow","oi","igh","ar","or",
 "ur","er","ear","air","ure"];
function wordSoundUnits(w){
 if(Z_FINAL_S_UNITS[w])return Z_FINAL_S_UNITS[w].slice();
 var units=blendUnits(w);
 if(w.length>2&&w.charAt(w.length-1)==="s"&&
    w.slice(-2)!=="ss"&&units[units.length-1]==="s"){
  var stem=w.slice(0,-1);
  if(DECODABLE_WORDS[w]||DECODABLE_WORDS[stem]){
   /* only a suffix -s voices (runs); a stem-final s stays /s/ (bus) */
   var prev=units[units.length-2];
   if(DECODABLE_WORDS[stem]&&VOICED_UNITS.indexOf(prev)>=0)
    units[units.length-1]="z";
   return units;
  }
 }
 return DECODABLE_WORDS[w]?units:null;
}
function soundOutWord(word,chips){
 var w=String(word||"").toLowerCase().replace(/[^a-z'-]/g,"");
 if(!w)return Promise.resolve(false);
 if(TRICKY_WORDS.some(function(x){return x.toLowerCase()===w;}))
  return playClip("tricky-"+w,w+". "+w);
 var units=wordSoundUnits(w);
 if(!units){
  if(wordClipKnown(w))return playClip("word-"+w,w+".");
  return speak(w,"en");
 }
 var token=++blendPlayToken;
 var seq=Promise.resolve(true);
 units.forEach(function(u,i){
  seq=seq.then(function(){
   if(token!==blendPlayToken)return false;
   (chips||[]).forEach(function(c){c.style.background="#fff";});
   if(chips&&chips[i])chips[i].style.background="#ffd166";
   return playClip("pure-"+u,u+".");
  });
 });
 return seq.then(function(){
  if(token!==blendPlayToken)return false;
  (chips||[]).forEach(function(c){c.style.background="#fff";});
  if(wordClipKnown(w))return playClip("word-"+w,w+".");
  return speak(w,"en");
 });
}
function speakWord(word){return soundOutWord(word);}
var sentenceToken=0;
/* Decodable sentences filtered to unlocked sounds (v2.2): a sentence
   is offered only when every grapheme it needs is on an unlocked
   island (tricky words exempt; pens/eggs need the z sound for their
   final /z/). Parent unlock-all overrides the filter. The original
   SENTENCES index is kept for sentence-<idx> clips and records. */
function sentenceRequiredSounds(text){
 var req={};
 text.replace(/\.$/,"").split(" ").forEach(function(raw){
  var w=raw.toLowerCase();
  if(TRICKY_WORDS.some(function(x){return x.toLowerCase()===w;}))return;
  (wordSoundUnits(w)||blendUnits(w)).forEach(function(u){
   req[u==="gg"?"g":u]=true;
  });
 });
 return Object.keys(req);
}
function availableSentences(){
 var unlocked={},all=phonicsUnlockAll();
 unlockedSounds().forEach(function(x){unlocked[x[0]]=true;});
 var out=[];
 SENTENCES.forEach(function(item,idx){
  if(all||sentenceRequiredSounds(item[0]).every(function(g){
       return unlocked[g];}))
   out.push({item:item,idx:idx});
 });
 return out;
}
function buildSentences(scr,pos){
 var avail=availableSentences();
 topBar(scr,"📖 "+L("读句子","Read Sentences"));
 if(!avail.length){
  var locked=el("div","center grow");
  locked.innerHTML='<div class="big-emoji">🏝️🔒</div><div class="question">'+
   LB("先点亮发音小岛，就能读句子啦！",
      "Light up the sound islands first, then sentences open!")+"</div>";
  var lrow=el("div","row");lrow.style.justifyContent="center";
  lrow.appendChild(makeBtn("🃏 "+L("去看发音卡","Sound Cards"),"green",
   function(){go("sounds",buildSoundCards);}));
  lrow.appendChild(makeBtn("⬅ "+L("返回","Back"),"ghost",
   function(){goBack();}));
  locked.appendChild(lrow);scr.appendChild(locked);
  return;
 }
 pos=((pos%avail.length)+avail.length)%avail.length;
 var idx=avail[pos].idx,item=avail[pos].item,text=item[0];
 scr.appendChild(el("div","progress-dots",
  L("第 "+(pos+1)+" / "+avail.length+" 句",
    "Sentence "+(pos+1)+" of "+avail.length)));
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
 wrap.appendChild(el("div","subtitle",LB(
  "先自己试着读一读 👀 点单词可以逐个音拼出来",
  "Try reading it first! 👀 Tap a word to sound it out")));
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
   return ok; /* listening earns no star (v2.1): trying earns it */
  });
 }
 var row=el("div","row");row.style.justifyContent="center";
 row.appendChild(makeBtn("⬅ "+L("上一句","Previous"),"blue small",function(){
  sentenceToken++;showScreen("sentences",function(s){buildSentences(s,pos-1);});
 }));
 row.appendChild(makeBtn("🔊 "+L("读给我听","Read to me"),"purple small",readSentence));
 var readItBtn=makeBtn("⭐ "+L("我读完啦！","I read it!"),"pink small",function(){
  var today=starToday();
  if(!progress.sentenceDays||progress.sentenceDays.date!==today)
   progress.sentenceDays={date:today,items:[]};
  if(progress.sentenceDays.items.indexOf(idx)>=0){
   fb.textContent="🌈 "+L("这一句今天已经读过啦，试试下一句！",
    "You read this one today. Try the next sentence!");
   return;
  }
  progress.sentenceDays.items.push(idx);
  recordResult("sentence:"+idx,true);
  mascotReact("cheer");sndCorrect();
  var awarded=addStars(1,"sentences");
  saveProgress();
  fb.textContent="🎉 "+L("你自己读出来啦，太棒了！","You read it yourself. Well done!")+
   (awarded?" ⭐ +1":"");
  playClip("great-blending","Great reading!");
 });
 readItBtn.id="sentence-read-it";
 row.appendChild(readItBtn);
 row.appendChild(makeBtn(L("下一句","Next")+" ➡","green small",function(){
  sentenceToken++;showScreen("sentences",function(s){buildSentences(s,pos+1);});
 }));
 scr.appendChild(row);
 /* v2.1: no auto-read. The child tries first; "Read to me" is help,
    "I read it!" earns the star (once per sentence per day). */
}
