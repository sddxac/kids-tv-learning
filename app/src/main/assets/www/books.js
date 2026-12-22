"use strict";
/* Picture books: bundled original mini-books (offline) + online catalog from
   Global Digital Library (many books from StoryWeaver), CC-BY licensed only.
   Attribution is shown for every online book. */
var OFFLINE_BOOKS=[
 {title:"The Little Red Kite",zhTitle:"小红风筝",cover:"🪁",color:"#ef5da8",pages:[
  ["🪁","Mia has a little red kite.","米娅有一只小红风筝。"],
  ["🌬️","The wind blows. Whoosh! Whoosh!","风吹起来了，呼——呼——"],
  ["☁️","Up, up, up goes the kite.","风筝飞呀飞，飞得好高。"],
  ["🐦","A little bird says hello.","一只小鸟来打招呼。"],
  ["🌈","The kite dances by the rainbow.","风筝在彩虹旁边跳舞。"],
  ["😊","Mia smiles. What a happy day!","米娅笑了，今天真开心！"]]},
 {title:"Ben the Little Seed",zhTitle:"小种子本",cover:"🌱",color:"#2fbf71",pages:[
  ["🌰","Ben is a little seed in the dark soil.","本是一颗小种子，躺在黑黑的泥土里。"],
  ["🌧️","Rain falls. Drip, drop, drip.","雨落下来，滴答，滴答。"],
  ["☀️","The sun shines warm and bright.","太阳照得暖暖的。"],
  ["🌱","Pop! A tiny green leaf comes out.","啵！一片小绿叶钻出来了。"],
  ["🌻","Ben grows tall, tall, tall.","本长得越来越高。"],
  ["🌻🐝","Now Ben is a big sunflower. Hello, bee!","本变成大向日葵啦。你好呀，小蜜蜂！"]]},
 {title:"Pip the Penguin",zhTitle:"企鹅皮普",cover:"🐧",color:"#3d8bfd",pages:[
  ["🐧","Pip is a little penguin.","皮普是一只小企鹅。"],
  ["❄️","Pip lives where the snow is white.","皮普住在白雪皑皑的地方。"],
  ["🐠","Pip can swim fast in the sea.","皮普在海里游得可快了。"],
  ["⛷️","Pip slides on the ice. Whee!","皮普在冰上滑行，哇——"],
  ["👨‍👩‍👧","Mum and Dad give Pip a warm hug.","爸爸妈妈给皮普一个温暖的拥抱。"],
  ["🌙","Good night, Pip. Sleep tight.","晚安，皮普，睡个好觉。"]]},
 {title:"Sam and the Big Bus",zhTitle:"山姆和大巴士",cover:"🚌",color:"#f59e0b",pages:[
  ["🚌","Sam sees a big red bus.","山姆看见一辆红色大巴士。"],
  ["🚏","The bus stops. Ding! Ding!","巴士停下来，叮！叮！"],
  ["👋","Sam waves to the driver.","山姆向司机挥挥手。"],
  ["🏙️","The bus goes past shops and trees.","巴士开过商店和大树。"],
  ["🌉","Now the bus crosses a bridge.","巴士开过大桥。"],
  ["🏠","Sam is home. Bye-bye, bus!","山姆到家啦，再见，大巴士！"]]},
 {title:"Lily's Garden",zhTitle:"莉莉的花园",cover:"🌸",color:"#8b5cf6",pages:[
  ["🌸","Lily has a garden with many flowers.","莉莉的花园里有好多花。"],
  ["🦋","A butterfly visits the pink flower.","蝴蝶来拜访粉红色的花。"],
  ["🐝","A bee hums a busy song.","蜜蜂嗡嗡地唱着忙碌的歌。"],
  ["💧","Lily gives the flowers some water.","莉莉给花儿浇水。"],
  ["🍓","Look! Red strawberries are growing.","看！红红的草莓长出来了。"],
  ["😋","Yum! Lily eats a sweet strawberry.","真甜！莉莉吃了一颗草莓。"]]}
];

/* v2.0 end-of-book picture question per offline book:
   [qZh,qEn,[[emoji,zh,en,correct],...]] */
var BOOK_QUIZ=[
 [["米娅有什么？","What does Mia have?",
   [["🪁","小红风筝","a little red kite",true],["🎈","气球","a balloon",false],
    ["🚲","自行车","a bicycle",false]]],
  ["谁来和风筝打招呼？","Who says hello to the kite?",
   [["🐦","小鸟","a little bird",true],["🐱","小猫","a cat",false],
    ["🐶","小狗","a dog",false]]],
  ["风筝在什么旁边跳舞？","What does the kite dance by?",
   [["🌈","彩虹","the rainbow",true],["🌳","大树","a big tree",false],
    ["🏠","房子","a house",false]]]],
 [["小种子本最后变成了什么？","What does Ben become?",
   [["🌻","大向日葵","a big sunflower",true],["🌳","大树","a big tree",false],
    ["🍎","苹果","an apple",false]]],
  ["什么落下来叫醒种子？","What falls to wake the seed?",
   [["🌧️","雨","rain",true],["❄️","雪","snow",false],
    ["🍂","落叶","leaves",false]]],
  ["谁来向日葵这里？","Who visits the sunflower?",
   [["🐝","小蜜蜂","a bee",true],["🦋","蝴蝶","a butterfly",false],
    ["🐦","小鸟","a bird",false]]]],
 [["企鹅皮普在哪里游泳？","Where does Pip swim?",
   [["🌊","海里","in the sea",true],["🏊","游泳池","in a pool",false],
    ["🛁","浴缸里","in a bath",false]]],
  ["皮普在冰上做什么？","What does Pip do on the ice?",
   [["⛷️","滑行","slides",true],["💃","跳舞","dances",false],
    ["📖","看书","reads a book",false]]],
  ["谁给皮普温暖的拥抱？","Who gives Pip a warm hug?",
   [["👨‍👩‍👧","爸爸妈妈","Mum and Dad",true],["🐻","大熊","a bear",false],
    ["🦉","猫头鹰","an owl",false]]]],
 [["山姆坐什么回家？","How does Sam get home?",
   [["🚌","红色大巴士","a big red bus",true],["🚂","火车","a train",false],
    ["✈️","飞机","an aeroplane",false]]],
  ["山姆向谁挥手？","Who does Sam wave to?",
   [["👋","司机","the driver",true],["👮","警察","a policeman",false],
    ["🧑‍🏫","老师","a teacher",false]]],
  ["巴士开过什么？","What does the bus cross?",
   [["🌉","大桥","a bridge",true],["🌊","大海","the sea",false],
    ["⛰️","大山","a mountain",false]]]],
 [["莉莉吃了什么？","What does Lily eat?",
   [["🍓","草莓","a strawberry",true],["🍌","香蕉","a banana",false],
    ["🍰","蛋糕","a cake",false]]],
  ["谁拜访粉红色的花？","Who visits the pink flower?",
   [["🦋","蝴蝶","a butterfly",true],["🐞","瓢虫","a ladybird",false],
    ["🐜","蚂蚁","an ant",false]]],
  ["莉莉给花儿什么？","What does Lily give the flowers?",
   [["💧","水","water",true],["🥛","牛奶","milk",false],
    ["🍬","糖果","sweets",false]]]]
];
function renderTapWords(container,text){
 /* English words as D-pad/touch buttons: tap to hear the word. */
 String(text||"").split(/(\s+)/).forEach(function(part){
  if(!part)return;
  if(/^\s+$/.test(part)){container.appendChild(document.createTextNode(" "));return;}
  var b=el("button","focusable tap-word",esc(part));
  b.style.cssText="background:transparent;color:inherit;border:none;"+
   "font:inherit;padding:0 .12em;margin:0;border-radius:.4vw;cursor:pointer";
  b.addEventListener("click",function(){
   cancelAutoTurn();
   speakWord(part);
  });
  container.appendChild(b);
 });
}
function buildBookQuiz(scr,bookIdx,quizIdx){
 var book=OFFLINE_BOOKS[bookIdx];
 var quizzes=BOOK_QUIZ[bookIdx];
 if(typeof quizIdx!=="number"){
  /* rotate: never the same question twice in a row for this book */
  var last=store.get("ktv-book-quiz-"+bookIdx,-1);
  do{quizIdx=rand(quizzes.length);}while(quizzes.length>1&&quizIdx===last);
  store.set("ktv-book-quiz-"+bookIdx,quizIdx);
 }
 var quiz=quizzes[quizIdx%quizzes.length];
 topBar(scr,"🎯 "+L(book.zhTitle,book.title));
 var wrap=el("div","center grow");
 wrap.appendChild(el("div","page-emoji",book.cover));
 wrap.appendChild(el("div","question",LB(esc(quiz[0]),esc(quiz[1]))));
 var row=el("div","row");row.style.justifyContent="center";
 var fb=el("div","feedback","");fb.id="book-quiz-fb";
 var answered=false,tried=false;
 shuffle(quiz[2]).forEach(function(o){
  var b=el("button","option focusable book-quiz-option");
  b.innerHTML='<span style="font-size:4.4vw">'+o[0]+'</span><span>🔊 '+
   LB(esc(o[1]),esc(o[2]))+"</span>";
  setOptionSpeech(b,o[1],o[2]);
  b.addEventListener("click",function(){
   if(answered)return;
   var firstTry=!tried;
   if(!tried){tried=true;recordResult("book:"+bookIdx,!!o[3]);}
   if(o[3]){
    answered=true;b.classList.add("correct");sndCorrect();mascotReact("cheer");
    if(firstTry)addStars(1,"book-quiz");
    fb.textContent="🎉 "+L("答对啦！读完啦！","Correct! The End!");
    speakMode("答对啦！"+quiz[2].filter(function(x){return x[3];})[0][1],
              "Correct! "+quiz[2].filter(function(x){return x[3];})[0][2]);
    recordBookRead();celebrate(2,"","book-offline-"+bookIdx);
    advanceLater(function(){
     showModal("📖 "+L("读完啦！你真棒！","The End! Well done!"),[
      {label:L("再读一次","Read again"),"cls":"green",fn:function(){
        showScreen("reader-offline",function(sc){buildOfflineReader(sc,bookIdx,0,false);});}},
      {label:L("选别的书","Choose another"),"cls":"blue",fn:function(){goBack();}}]);
    },1600);
   }else{
    b.classList.add("wrong");sndWrong();mascotReact("think");
    fb.textContent=L("再想一想 💪","Try again 💪");
    speakMode("再想一想","Try again");
   }
  });
  row.appendChild(b);
 });
 wrap.appendChild(row);wrap.appendChild(fb);
 scr.appendChild(wrap);
 setTimeout(function(){
  if(currentScreen==="book-quiz")speakMode(quiz[0],quiz[1]);
 },500);
}
function buildBooksMenu(scr){
 topBar(scr,"📚 "+L("绘本阅读","Picture Books"));
 var row=el("div","row");row.style.marginBottom="1.6vh";
 row.appendChild(makeBtn("🌐 "+L("在线绘本","Online Books"),"green",function(){go("books-online",buildOnlineBooks);}));
 row.appendChild(makeBtn("🔄 "+L("换一批","New Books"),"blue",function(){
   store.set("ktv-book-seed",rand(1000000));
   go("books-online",buildOnlineBooks);
 }));
 scr.appendChild(row);
 scr.appendChild(el("p","subtitle",LB("下面是离线小绘本（没网也能看，中英双语，内置朗读）：","Offline mini-books below (no internet needed, bilingual, built-in narration):")));
 var grid=el("div","grid");
 OFFLINE_BOOKS.forEach(function(b,idx){
  var btn=el("button","book-card focusable");
  btn.innerHTML='<div style="font-size:5.4vw;background:'+b.color+';border-radius:.9vw;padding:2.4vh 0">'+b.cover+'</div>'+
   '<div class="bt">'+LB(esc(b.zhTitle),esc(b.title))+'</div><div class="bp">'+b.pages.length+" "+L("页","pages")+"</div>";
  btn.addEventListener("click",function(){
   sndPop();
   go("reader-offline",function(s){buildOfflineReader(s,idx,0,false);});
  });
  grid.appendChild(btn);
 });
 scr.appendChild(grid);
 scr.appendChild(el("div","footer-note",L("在线绘本来自 Global Digital Library / StoryWeaver（CC BY 开放许可），每本书都标注来源。","Online books from Global Digital Library / StoryWeaver (CC BY), each credited.")));
}
/* Auto page-turn (v1.6, timer fixed v1.8): DEFAULT ON (first run),
   persisted ktv-autoturn. Advance 1.5s after narration finishes; the
   8s fallback runs only if narration fails/never starts, never while
   it is playing. Manual prev/next/back or toggling off cancels the
   pending turn; last page shows the finish. */
function autoTurnOn(){return store.get("ktv-autoturn",true)!==false;}
var autoTurnTimer=null,autoTurnSeq=0;
var readerAdvanceFn=null,readerNarrationPromise=null;
function cancelAutoTurn(){
 autoTurnSeq++;
 if(autoTurnTimer){clearTimeout(autoTurnTimer);autoTurnTimer=null;}
}
function armAutoTurn(narrationPromise,advanceFn){
 readerAdvanceFn=advanceFn||null;
 readerNarrationPromise=narrationPromise||null;
 cancelAutoTurn();
 if(!autoTurnOn()||!advanceFn)return;
 var seq=autoTurnSeq,fired=false;
 function fire(){
  if(fired||seq!==autoTurnSeq||!autoTurnOn())return;
  fired=true;advanceFn();
 }
 function fallback(){
  /* v1.8: the 8s fallback starts ONLY when narration has failed or
     there is none. While narration is still playing (long online-TTS
     pages, bilingual slow offline pages) no timer runs, so the page
     can never turn mid-sentence. */
  if(seq!==autoTurnSeq||fired||!autoTurnOn())return;
  if(autoTurnTimer)clearTimeout(autoTurnTimer);
  autoTurnTimer=setTimeout(fire,8000);
 }
 if(narrationPromise&&narrationPromise.then){
  narrationPromise.then(function(ok){
   if(seq!==autoTurnSeq||fired||!autoTurnOn())return;
   if(ok){ /* narration done: short pause, then turn */
    if(autoTurnTimer)clearTimeout(autoTurnTimer);
    autoTurnTimer=setTimeout(fire,1500);
   }else fallback(); /* narration failed: 8s fallback still turns */
  },function(){fallback();});
 }else fallback(); /* no narration at all */
}
function setAutoTurn(on){
 store.set("ktv-autoturn",!!on);sndPop();
 if(!on)cancelAutoTurn();
 else if(readerAdvanceFn)armAutoTurn(readerNarrationPromise,readerAdvanceFn);
}
function autoTurnLabel(){
 return autoTurnOn()?"🔁 "+L("自动翻页：开","Auto-turn: On")
                    :"⏸ "+L("自动翻页：关","Auto-turn: Off");
}
function readerControls(scr,opts){
 var row=el("div","row");row.style.justifyContent="center";row.style.marginTop="1.6vh";
 row.appendChild(makeBtn("⬅ "+L("上一页","Previous"),"blue small",opts.prev));
 row.appendChild(makeBtn("🔊 "+L("读给我听","Read to me"),"purple small",opts.read));
 var autoBtn=makeBtn(autoTurnLabel(),"pink small",function(){
  setAutoTurn(!autoTurnOn());
  autoBtn.textContent=autoTurnLabel();
  autoBtn.setAttribute("aria-pressed",autoTurnOn()?"true":"false");
 });
 autoBtn.id="autoturn-btn";
 autoBtn.setAttribute("aria-pressed",autoTurnOn()?"true":"false");
 row.appendChild(autoBtn);
 row.appendChild(makeBtn(L("下一页","Next")+" ➡","green small",opts.next));
 return row;
}
var readerAutoToken=0;
function buildOfflineReader(scr,bookIdx,page,zhOn){
 var book=OFFLINE_BOOKS[bookIdx];
 topBar(scr,"📖 "+L(book.zhTitle,book.title));
 var p=book.pages[page];
 var wrap=el("div","row grow");wrap.style.alignItems="center";wrap.style.justifyContent="center";wrap.style.gap="3vw";
 var left=el("div","center");left.appendChild(el("div","page-emoji",p[0]));
 var right=el("div","");right.style.maxWidth="46vw";
 var mode=langMode();
 if(mode!=="zh"){
  var enLine=el("div","");enLine.id="reader-text";
  renderTapWords(enLine,p[1]);
  right.appendChild(enLine);
 }
 if(mode!=="en")right.appendChild(el("div",mode==="both"?"subtitle":"",mode==="zh"?'<span id="reader-text">'+esc(p[2])+"</span>":esc(p[2])));
 right.appendChild(el("div","footer-note",L("第 ","Page ")+(page+1)+" / "+book.pages.length+L(" 页","")));
 wrap.appendChild(left);wrap.appendChild(right);
 scr.appendChild(wrap);
 function goPage(n){sndFlip();showScreen("reader-offline",function(s){buildOfflineReader(s,bookIdx,n,zhOn);});}
 var finished=false;
 function finishBook(){
  if(finished)return;finished=true;
  showScreen("book-quiz",function(s){buildBookQuiz(s,bookIdx);});
 }
 function advance(){if(page<book.pages.length-1)goPage(page+1);else finishBook();}
 scr.appendChild(readerControls(scr,{
  zhOn:zhOn,
  prev:function(){cancelAutoTurn();if(page>0)goPage(page-1);},
  next:function(){cancelAutoTurn();advance();},
  read:function(){armAutoTurn(readOfflinePage(),advance);},
  toggleZh:function(){showScreen("reader-offline",function(s){buildOfflineReader(s,bookIdx,page,!zhOn);});}
 }));
 function readOfflinePage(){
  /* Bundled narration (v1.2): EN clip, then ZH clip if Chinese is shown,
     sequenced by clip end; page turn/back cancels via stopSpeak().
     Returns a promise resolving true when narration actually finished
     (auto-turn waits on it). */
  var mode=langMode();
  var names=[];
  if(mode!=="zh")names.push("book-"+bookIdx+"-"+page+"-en");
  if(mode!=="en")names.push("book-"+bookIdx+"-"+page+"-zh");
  return playClipSeq(names,function(){
   if(mode==="zh")return speakRaw(p[2],"zh");
   if(mode==="en")return speakRaw(p[1],"en");
   return speakRaw(p[1],"en").then(function(){return speakRaw(p[2],"zh",speechToken);});
  });
 }
 var autoToken=++readerAutoToken;
 var narration=new Promise(function(resolve){
  setTimeout(function(){
   if(autoToken===readerAutoToken&&currentScreen==="reader-offline")
    resolve(readOfflinePage());
   else resolve(false);
  },500);
 });
 armAutoTurn(narration,advance);
}
/* ---------- online catalog (GDL) ---------- */
var GDL_URL="https://content.digitallibrary.io/wp-json/content-api/v1/books/en";
var BOOK_BLOCKLIST=["war","death","dead","kill","gun","scary","horror","ghost","devil","witch",
 "monster","blood","fight","soldier","bomb","thief","robber"];
function termNames(v){
 if(!v)return [];
 if(Object.prototype.toString.call(v)==="[object Array]")
  return v.map(function(x){return (x&&x.name)?x.name:String(x);});
 return [String(v)];
}
function filterCatalog(books){
 var seen={},out=[];
 books.forEach(function(b){
  var lic=termNames(b.license).join(" ").toUpperCase();
  if(lic.indexOf("CC-BY")!==0)return;
  if(lic.indexOf("NC")>=0||lic.indexOf("ND")>=0)return;
  var topics=termNames(b.topic);
  var levelOk=topics.some(function(t){
   return t==="Level 1"||t==="Level 2"||t==="Emergent Readers";
  });
  if(!levelOk)return;
  if(topics.indexOf("Test")>=0)return;
  /* Strict language: catalog endpoint is /books/en and every filtered
     book sampled declared English, but require it explicitly so a
     mislabeled non-English edition never reaches the shelf. */
  var langs=termNames(b.language);
  if(!langs.some(function(x){return /english/i.test(x)||/^en\b/i.test(x);}))return;
  if(!b.title||!b.thumbnail||!b.epubUrl)return;
  var titleLow=String(b.title).toLowerCase();
  for(var i=0;i<BOOK_BLOCKLIST.length;i++)
   if(titleLow.indexOf(BOOK_BLOCKLIST[i])>=0)return;
  var key=titleLow.replace(/[^a-z0-9]/g,"");
  if(seen[key])return;seen[key]=true;
  out.push({
   title:b.title,
   publisher:b.publisher||"Global Digital Library",
   license:termNames(b.license).join(", "),
   level:topics.filter(function(t){return t.indexOf("Level")===0||t==="Emergent Readers";}).join(", "),
   thumb:b.thumbnail,
   epub:b.epubUrl,
   h5p:(b.h5pFiles||[]).filter(function(u){return /\.(jpg|jpeg|png)$/i.test(u);}).slice(0,24)
  });
 });
 return out;
}
function seededShuffle(a,seed){
 a=a.slice();var s=seed||1;
 function rnd(){s=(s*1103515245+12345)%2147483648;return s/2147483648;}
 for(var i=a.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}
 return a;
}
function buildOnlineBooks(scr){
 topBar(scr,"🌐 "+L("在线绘本","Online Books"));
 var body=el("div","grow");scr.appendChild(body);
 body.appendChild(el("div","loading",'<span class="spin">📚</span><br>'+L('正在从网上找新绘本…','Finding new books online…')));
 var cached=store.get("ktv-gdl-catalog-v2",null);
 var cacheTime=store.get("ktv-gdl-time-v2",0);
 var fresh=cached&&cached.length&&(Date.now()-cacheTime<24*3600*1000);
 function render(books,fromCache){
  body.innerHTML="";
  var seed=store.get("ktv-book-seed",0);
  if(!seed){seed=rand(1000000);store.set("ktv-book-seed",seed);}
  var list=seededShuffle(books,seed).slice(0,12);
  var head=el("div","row");head.style.alignItems="center";head.style.marginBottom="1.2vh";
  head.appendChild(el("div","badge",L("共 "+books.length+" 本可选",""+books.length+" books to choose")+(fromCache?L("（缓存）"," (cached)"):"")));
  head.appendChild(makeBtn("🔄 "+L("换一批","New Books"),"blue small",function(){
   store.set("ktv-book-seed",rand(1000000));
   showScreen("books-online",buildOnlineBooks);
  }));
  body.appendChild(head);
  var grid=el("div","grid");
  list.forEach(function(b){
   var btn=el("button","book-card focusable");
   btn.innerHTML='<img src="'+esc(b.thumb)+'" alt="">'+
    '<div class="bt">'+esc(b.title)+'</div>'+
    '<div class="bp">'+esc(b.publisher)+" · "+esc(b.level)+"</div>";
   btn.addEventListener("click",function(){
    sndPop();
    go("reader-online",function(s){buildOnlineReader(s,b,0);});
   });
   grid.appendChild(btn);
  });
  body.appendChild(grid);
  body.appendChild(el("div","footer-note",L("来源：Global Digital Library / StoryWeaver · 许可 CC BY（署名）· 点开一本书开始读","Source: Global Digital Library / StoryWeaver · CC BY · Tap a book to start reading")));
  var first=$(".book-card",grid);if(first)setFocus(first);
 }
 if(fresh){render(cached,true);return;}
 nativeFetch(GDL_URL).then(function(j){
  var books=filterCatalog((j&&j.books)||[]);
  if(books.length){
   var slim=books.map(function(b){
    return {title:b.title,publisher:b.publisher,license:b.license,
     level:b.level,thumb:b.thumb,epub:b.epub,h5p:[]};
   });
   store.set("ktv-gdl-catalog-v2",slim);
   store.set("ktv-gdl-time-v2",Date.now());
   render(books,false);
  }else if(cached&&cached.length){render(cached,true);}
  else throw new Error("empty catalog");
 }).catch(function(err){
  if(cached&&cached.length){render(cached,true);return;}
  body.innerHTML="";
  var c=el("div","center grow");
  c.innerHTML='<div class="big-emoji">📡</div><div class="question">'+LB('现在连不上网，暂时看不了在线绘本。先看离线小绘本吧！','No internet right now. Try the offline mini-books!')+'</div>';
  var row=el("div","row");
  row.appendChild(makeBtn(L("重试","Retry"),"green",function(){showScreen("books-online",buildOnlineBooks);}));
  row.appendChild(makeBtn(L("看离线绘本","Offline books"),"blue",function(){goBack();}));
  c.appendChild(row);body.appendChild(c);
  var first=$(".focusable",c);if(first)setFocus(first);
 });
}
var epubCache={};
/* JS-side mirror of the native EPUB cleaning (v1.6), as a second line of
   defence for any page text that reaches the reader: strip markup
   fragments (the "]>" left by DOCTYPE internal subsets), decode entities,
   drop mostly-non-Latin lines (e.g. Lao author names), drop credits and
   title-only front matter. A book that fails validation shows a friendly
   "pick another" instead of garbage. */
function decodeBookEntities(t){
 t=String(t||"").replace(/&#(x[0-9a-fA-F]+|\d+);/g,function(m,code){
  var cp=code.charAt(0)==="x"?parseInt(code.slice(1),16):parseInt(code,10);
  return cp===160?" ":String.fromCharCode(cp);
 });
 var named={"&nbsp;":" ","&amp;":"&","&lt;":"<","&gt;":">","&quot;":'\"',
  "&apos;":"'","&rsquo;":"\u2019","&lsquo;":"\u2018","&rdquo;":"\u201d",
  "&ldquo;":"\u201c","&hellip;":"\u2026","&mdash;":"\u2014","&ndash;":"\u2013"};
 Object.keys(named).forEach(function(k){t=t.split(k).join(named[k]);});
 return t.replace(/&[a-zA-Z][a-zA-Z0-9]{1,10};/g," ");
}
function letterCounts(t){
 var latin=0,other=0;
 String(t||"").split("").forEach(function(c){
  var code=c.charCodeAt(0);
  if((code>=65&&code<=90)||(code>=97&&code<=122)||(code>=0xC0&&code<=0x24F))latin++;
  else if((code>=0x370&&code<=0x1FFF)||(code>=0x3040&&code<=0x30FF)||
          (code>=0x3400&&code<=0x9FFF)||(code>=0xAC00&&code<=0xD7AF)||
          (code>=0xF900&&code<=0xFAFF))other++; /* Greek..Lao/Thai, kana, CJK, Hangul */
 });
 return [latin,other];
}
function cleanBookText(text){
 var t=String(text||"");
 t=t.replace(/<!DOCTYPE(?:[^>\[]|\[[\s\S]*?\])*>/gi," ");
 t=t.replace(/<!--[\s\S]*?-->/g," ");
 t=t.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1");
 t=t.replace(/<\?[\s\S]*?\?>/g," ");
 t=t.replace(/<(script|style|head|nav)\b[\s\S]*?<\/\1>/gi," ");
 t=t.replace(/<br\s*\/?>/gi,"\n");
 t=t.replace(/<\/(p|div|h[1-6]|li|tr|section|article)>/gi,"\n");
 t=t.replace(/<(?:[^>'"]|"[^"]*"|'[^']*')*>/g," ");
 t=decodeBookEntities(t);
 t=t.split("]]>").join(" ").split("]>").join(" ");
 var lines=t.split("\n").map(function(ln){
  return ln.replace(/^[\s>]+/,"").replace(/[ \t]+/g," ").trim();
 }).filter(function(ln){
  if(!ln||/^page\s+\d+$/i.test(ln))return false;
  var c=letterCounts(ln);
  return !(c[0]+c[1]>=4&&c[0]<c[1]); /* mostly non-Latin line */
 });
 return lines.join("\n").trim();
}
var BOOK_CREDITS_MARKERS=["brought to you by","original story","released under",
 "creative commons","all children reading","does not necessarily reflect",
 "letsreadasia","booksforasia","for full terms","contributing translators",
 "nonprofit","global book alliance","some rights reserved"];
function isBookCreditsPage(text,textKept){
 if(!text)return false;
 var low=text.toLowerCase();
 for(var i=0;i<BOOK_CREDITS_MARKERS.length;i++)
  if(low.indexOf(BOOK_CREDITS_MARKERS[i])>=0)return true;
 if(text.length>400&&(low.indexOf("\u00a9")>=0||low.indexOf("copyright")>=0||
    low.indexOf("license")>=0||low.indexOf("licence")>=0))return true;
 if(textKept===0&&text.length<300&&(low.indexOf("author:")>=0||
    low.indexOf("illustrator:")>=0||low.indexOf("translator:")>=0))return true;
 return false;
}
function validateBookPages(pages,title){
 var kept=[],textKept=0;
 (pages||[]).forEach(function(p){
  var text=cleanBookText(p&&p.text);
  if(isBookCreditsPage(text,textKept))return;
  if(!text&&!(p&&p.img))return;
  kept.push({text:text,img:(p&&p.img)||""});
  if(text)textKept++;
 });
 var normTitle=String(title||"").toLowerCase().replace(/[^a-z0-9]/g,"");
 while(kept.length>1){
  var t=kept[0].text.trim();
  var titleOnly=normTitle&&t.toLowerCase().replace(/[^a-z0-9]/g,"")===normTitle;
  if(titleOnly||!t)kept.shift();else break;
 }
 while(kept.length>1&&!kept[kept.length-1].text.trim())kept.pop();
 var latin=0,other=0;
 kept.forEach(function(p){var c=letterCounts(p.text);latin+=c[0];other+=c[1];});
 if(latin<20||latin<other)return []; /* not readable English here */
 return kept;
}
function buildOnlineReader(scr,book,page){
 topBar(scr,"📖 "+L(book.zhTitle,book.title));
 var body=el("div","grow");scr.appendChild(body);
 function unreadable(){
  body.innerHTML="";
  var c=el("div","center grow");
  c.innerHTML='<div class="big-emoji">📚</div><div class="question">'+
   LB('这本书在这里读不了，换一本试试吧！','This book can\'t be read here. Pick another one!')+'</div>';
  c.appendChild(makeBtn(L("返回书架","Back to shelf"),"blue",function(){goBack();}));
  body.appendChild(c);
  var first=$(".focusable",c);if(first)setFocus(first);
 }
 function renderPages(rawPages){
  var pages=validateBookPages(rawPages,book.title);
  if(!pages.length){unreadable();return;}
  if(page<0)page=0;if(page>=pages.length)page=pages.length-1;
  var p=pages[page];
  body.innerHTML="";
  var wrap=el("div","row");wrap.style.alignItems="center";wrap.style.justifyContent="center";wrap.style.gap="3vw";
  if(p.img){
   var img=el("img","");img.id="reader-img";img.src=p.img;img.alt="";
   wrap.appendChild(img);
  }
  var right=el("div","");right.style.maxWidth="42vw";
  var onLine=el("div","");onLine.id="reader-text";
  if(p.text&&p.text.split(/\s+/).length<=40)renderTapWords(onLine,p.text);
  else onLine.textContent=p.text||"";
  right.appendChild(onLine);
  right.appendChild(el("div","footer-note",L("第 ","Page ")+(page+1)+" / "+pages.length+L(" 页","")));
  wrap.appendChild(right);
  body.appendChild(wrap);
  function goPage(n){sndFlip();showScreen("reader-online",function(s){buildOnlineReader(s,book,n);});}
  var finished=false;
  function finishBook(){
   if(finished)return;finished=true;
   recordBookRead();celebrate(2,"","book-online");
   showModal("📖 "+L("读完啦！","The End!")+"\n《"+book.title+"》",[
    {label:L("再读一次","Read again"),"cls":"green",fn:function(){showScreen("reader-online",function(s){buildOnlineReader(s,book,0);});}},
    {label:L("选别的书","Choose another"),"cls":"blue",fn:function(){goBack();}}]);
  }
  function advance(){if(page<pages.length-1)goPage(page+1);else finishBook();}
  function readPage(){
   if(!p.text)return Promise.resolve(false);
   return speak(p.text,"en"); /* online TTS first, device fallback */
  }
  body.appendChild(readerControls(body,{
   prev:function(){cancelAutoTurn();if(page>0)goPage(page-1);},
   next:function(){cancelAutoTurn();advance();},
   read:function(){armAutoTurn(readPage(),advance);}
  }));
  body.appendChild(el("div","footer-note",
   "《"+esc(book.title)+"》· "+esc(book.publisher)+" · "+esc(book.license)+
   " · via Global Digital Library / StoryWeaver"));
  var ttsNote=el("div","footer-note",
   L("🔊 在线朗读需要联网（无网时自动改用设备语音）。",
     "🔊 Online narration needs internet (falls back to device voice offline)."));
  ttsNote.id="online-tts-note";
  body.appendChild(ttsNote);
  var btns=$$(".focusable",body);
  var nextBtn=btns[btns.length-1]||btns[0];
  if(nextBtn)setFocus(nextBtn);
  var autoToken=++readerAutoToken;
  var narration=new Promise(function(resolve){
   setTimeout(function(){
    if(autoToken===readerAutoToken&&currentScreen==="reader-online")
     resolve(readPage());
    else resolve(false);
   },600);
  });
  armAutoTurn(narration,advance);
 }
 if(epubCache[book.epub]){renderPages(epubCache[book.epub]);return;}
 body.appendChild(el("div","loading",'<span class="spin">📖</span><br>'+L('正在打开《','Opening ')+esc(book.title)+L('》…','…')));
 nativeEpub(book.epub).then(function(j){
  var pages=(j&&j.pages)||[];
  epubCache[book.epub]=pages;
  renderPages(pages);
 }).catch(function(err){
  /* fallback: h5p page images */
  if(book.h5p&&book.h5p.length){
   var pages=book.h5p.map(function(u){return {text:"",img:u};});
   epubCache[book.epub]=pages;
   renderPages(pages);
  }else{
   body.innerHTML="";
   var c=el("div","center grow");
   c.innerHTML='<div class="big-emoji">📡</div><div class="question">'+LB('这本书现在打不开（可能没网）。换一本试试吧！','This book cannot open right now (maybe no internet). Try another!')+'</div>';
   c.appendChild(makeBtn(L("返回书架","Back to shelf"),"blue",function(){goBack();}));
   body.appendChild(c);
   var first=$(".focusable",c);if(first)setFocus(first);
  }
 });
}
