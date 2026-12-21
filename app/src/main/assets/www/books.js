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
function readerControls(scr,opts){
 var row=el("div","row");row.style.justifyContent="center";row.style.marginTop="1.6vh";
 row.appendChild(makeBtn("⬅ "+L("上一页","Previous"),"blue small",opts.prev));
 row.appendChild(makeBtn("🔊 "+L("读给我听","Read to me"),"purple small",opts.read));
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
 if(mode!=="zh")right.appendChild(el("div","",'<span id="reader-text">'+esc(p[1])+"</span>"));
 if(mode!=="en")right.appendChild(el("div",mode==="both"?"subtitle":"",mode==="zh"?'<span id="reader-text">'+esc(p[2])+"</span>":esc(p[2])));
 right.appendChild(el("div","footer-note",L("第 ","Page ")+(page+1)+" / "+book.pages.length+L(" 页","")));
 wrap.appendChild(left);wrap.appendChild(right);
 scr.appendChild(wrap);
 scr.appendChild(readerControls(scr,{
  zhOn:zhOn,
  prev:function(){if(page>0){sndFlip();showScreen("reader-offline",function(s){buildOfflineReader(s,bookIdx,page-1,zhOn);});}},
  next:function(){
   if(page<book.pages.length-1){sndFlip();showScreen("reader-offline",function(s){buildOfflineReader(s,bookIdx,page+1,zhOn);});}
   else{celebrate(2,"");showModal("📖 "+L("读完啦！你真棒！","The End! Well done!"),[
     {label:L("再读一次","Read again"),"cls":"green",fn:function(){showScreen("reader-offline",function(s){buildOfflineReader(s,bookIdx,0,zhOn);});}},
     {label:L("选别的书","Choose another"),"cls":"blue",fn:function(){goBack();}}]);}
  },
  read:function(){readOfflinePage();},
  toggleZh:function(){showScreen("reader-offline",function(s){buildOfflineReader(s,bookIdx,page,!zhOn);});}
 }));
 function readOfflinePage(){
  /* Bundled narration (v1.2): EN clip, then ZH clip if Chinese is shown,
     sequenced by clip end; page turn/back cancels via stopSpeak(). */
  var mode=langMode();
  var names=[];
  if(mode!=="zh")names.push("book-"+bookIdx+"-"+page+"-en");
  if(mode!=="en")names.push("book-"+bookIdx+"-"+page+"-zh");
  playClipSeq(names,function(){
   if(mode!=="zh")speakRaw(p[1],"en");
   if(mode==="both")setTimeout(function(){speakRaw(p[2],"zh");},2600);
   else if(mode==="zh")speakRaw(p[2],"zh");
  });
 }
 var autoToken=++readerAutoToken;
 setTimeout(function(){
  if(autoToken===readerAutoToken&&currentScreen==="reader-offline")readOfflinePage();
 },500);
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
 var cached=store.get("ktv-gdl-catalog",null);
 var cacheTime=store.get("ktv-gdl-time",0);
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
   store.set("ktv-gdl-catalog",slim);
   store.set("ktv-gdl-time",Date.now());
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
function buildOnlineReader(scr,book,page){
 topBar(scr,"📖 "+L(book.zhTitle,book.title));
 var body=el("div","grow");scr.appendChild(body);
 function renderPages(pages){
  if(!pages.length){
   body.innerHTML='<div class="loading">'+L('这本书打开失败，换一本试试 📚','This book could not open. Try another 📚')+'</div>';
   return;
  }
  if(page<0)page=0;if(page>=pages.length)page=pages.length-1;
  var p=pages[page];
  body.innerHTML="";
  var wrap=el("div","row");wrap.style.alignItems="center";wrap.style.justifyContent="center";wrap.style.gap="3vw";
  if(p.img){
   var img=el("img","");img.id="reader-img";img.src=p.img;img.alt="";
   wrap.appendChild(img);
  }
  var right=el("div","");right.style.maxWidth="42vw";
  right.appendChild(el("div","",'<span id="reader-text">'+esc(p.text||"")+"</span>"));
  right.appendChild(el("div","footer-note",L("第 ","Page ")+(page+1)+" / "+pages.length+L(" 页","")));
  wrap.appendChild(right);
  body.appendChild(wrap);
  body.appendChild(readerControls(body,{
   prev:function(){if(page>0){sndFlip();showScreen("reader-online",function(s){buildOnlineReader(s,book,page-1);});}},
   next:function(){
    if(page<pages.length-1){sndFlip();showScreen("reader-online",function(s){buildOnlineReader(s,book,page+1);});}
    else{celebrate(2,"");showModal("📖 "+L("读完啦！","The End!")+"\n《"+book.title+"》",[
      {label:L("再读一次","Read again"),"cls":"green",fn:function(){showScreen("reader-online",function(s){buildOnlineReader(s,book,0);});}},
      {label:L("选别的书","Choose another"),"cls":"blue",fn:function(){goBack();}}]);}
   },
   read:function(){
    if(!p.text)return;
    if(typeof ttsLangOk==="function"&&ttsLangOk("en")===false){
     showToast(L("👨‍👩‍👧 家长提示：这台设备没有英文语音包，在线绘本朗读无声。离线小绘本有内置朗读，或去系统设置→文字转语音(TTS)安装英文语音包。",
      "👨‍👩‍👧 Parent hint: no English voice pack on this device, so online-book narration is silent. Offline books have built-in narration, or install an English voice in Settings → Text-to-speech."),9000);
    }
    speak(p.text,"en");
   }
  }));
  body.appendChild(el("div","footer-note",
   "《"+esc(book.title)+"》· "+esc(book.publisher)+" · "+esc(book.license)+
   " · via Global Digital Library / StoryWeaver"));
  var ttsNote=el("div","footer-note","");ttsNote.id="online-tts-note";
  body.appendChild(ttsNote);
  (function checkOnlineTts(tries){
   var ok=(typeof ttsLangOk==="function")?ttsLangOk("en"):true;
   if(ok===false){
    ttsNote.textContent=L("👨‍👩‍👧 家长提示：这台设备没有英文语音包，在线绘本朗读会无声。离线小绘本有内置中英朗读；或在系统设置→文字转语音(TTS)里安装英文语音包。",
     "👨‍👩‍👧 Parent hint: no English voice pack, so online-book narration will be silent. Offline books have built-in narration, or install an English voice in Settings → Text-to-speech.");
   }else if(ok===null&&(tries||0)<6){
    setTimeout(function(){checkOnlineTts((tries||0)+1);},2000);
   }
  })(0);
  var nextBtn=$$(".focusable",body)[2]||$(".focusable",body);
  if(nextBtn)setFocus(nextBtn);
  if(p.text){
   var autoToken=++readerAutoToken;
   setTimeout(function(){
    if(autoToken===readerAutoToken&&currentScreen==="reader-online")speak(p.text,"en");
   },600);
  }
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
