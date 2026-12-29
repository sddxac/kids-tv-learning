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
  ["😋","Yum! Lily eats a sweet strawberry.","真甜！莉莉吃了一颗草莓。"]]},
 /* v2.2 decodable books (indices 5-12): every English word is decodable
    with the graphemes taught at the book's level, plus taught tricky
    words (the/to/I/no/go/into/he/she/we/me/be/was, and is/has).
    Narration clips: book-<idx>-<page>-en/zh, as for books 0-4. */
 {title:"Sam sat",zhTitle:"山姆坐下了",cover:"🪑",color:"#ff8c42",
  level:"set12",levelZh:"拼读 Set 1–2",levelEn:"Sounds Set 1–2",pages:[
  ["🪑","Sam sat at a mat.","山姆坐在垫子旁。"],
  ["👦","Dan sat at a mat.","丹坐在垫子旁。"],
  ["🐜","An ant sat at a mat.","一只蚂蚁坐在垫子旁。"],
  ["👧","Pam sat at a mat.","帕姆坐在垫子旁。"],
  ["🧒","Tim sat at a mat.","蒂姆坐在垫子旁。"],
  ["😴","Nap, nap, nap!","睡午觉啦，睡午觉啦！"]]},
 {title:"Tim taps",zhTitle:"蒂姆敲敲敲",cover:"🥫",color:"#0ea5e9",
  level:"set12",levelZh:"拼读 Set 1–2",levelEn:"Sounds Set 1–2",pages:[
  ["🧒","I am Tim.","我是蒂姆。"],
  ["🥫","I tap a tin.","我敲一敲罐子。"],
  ["🍳","I tap a pan.","我敲一敲平底锅。"],
  ["🧘","I pat a mat.","我拍一拍垫子。"],
  ["👦","Dan taps a tin.","丹敲一敲罐子。"],
  ["🥁","Tap, tap, tap!","敲，敲，敲！"]]},
 {title:"Tom and a duck",zhTitle:"汤姆和鸭子",cover:"🦆",color:"#eab308",
  level:"phase2",levelZh:"Phase 2 拼读",levelEn:"Phase 2 sounds",pages:[
  ["🦆","Tom has a duck.","汤姆有一只鸭子。"],
  ["🦆🟤","The duck is in mud.","鸭子在泥里。"],
  ["🦆💨","The duck can run.","鸭子跑起来。"],
  ["🏃","Tom can run.","汤姆也跑起来。"],
  ["🦆🛁","The duck hops into a tub.","鸭子跳进浴盆里。"],
  ["😅🟤","Tom is in mud.","汤姆也在泥里。"]]},
 {title:"Ned and a bug",zhTitle:"内德和虫子",cover:"🐛",color:"#84cc16",
  level:"phase2",levelZh:"Phase 2 拼读",levelEn:"Phase 2 sounds",pages:[
  ["🍞","Ned has a bun.","内德有一个小面包。"],
  ["🥤","Ned has a cup.","内德有一个杯子。"],
  ["🐛🥤","A bug is in the cup.","一只虫子在杯子里。"],
  ["😠","Ned is mad.","内德生气了。"],
  ["🐛💨","The bug can run.","虫子跑掉啦。"],
  ["🤗","Mum can hug Ned.","妈妈抱抱内德。"]]},
 {title:"A red sock",zhTitle:"红袜子",cover:"🧦",color:"#ef4444",
  level:"phase2",levelZh:"Phase 2 拼读",levelEn:"Phase 2 sounds",pages:[
  ["🧦","Kit has a red sock.","基特有一只红袜子。"],
  ["🦆","A duck can tug the sock.","一只鸭子拉住袜子。"],
  ["🧒","Kit can tug the sock.","基特也拉住袜子。"],
  ["🧦","Tug, tug, tug!","拉呀，拉呀，拉！"],
  ["🦆🧦","The duck can run.","鸭子跑起来。"],
  ["😊","Kit has a sock. The duck has a sock.","基特有一只袜子，鸭子也有一只袜子。"]]},
 {title:"A snail in the rain",zhTitle:"雨中的蜗牛",cover:"🐌",color:"#10b981",
  level:"phase3",levelZh:"Phase 3 拼读",levelEn:"Phase 3 sounds",pages:[
  ["🐌🌧️","A snail is in the rain.","一只蜗牛在雨里。"],
  ["🐌🌳","The snail is on a tree.","蜗牛在树上。"],
  ["🐝","I see a bee.","我看见一只蜜蜂。"],
  ["🌳🐝","The bee is in a tree.","蜜蜂在树上。"],
  ["☀️","No rain!","雨停啦！"],
  ["🐌🎵🐝","The snail and the bee sing.","蜗牛和蜜蜂一起唱歌。"]]},
 {title:"Jack and a boat",zhTitle:"杰克和船",cover:"⛵",color:"#0284c7",
  level:"phase3",levelZh:"Phase 3 拼读",levelEn:"Phase 3 sounds",pages:[
  ["⛵","Jack has a boat.","杰克有一条船。"],
  ["🌊⛵","The boat is on a river.","船在河上。"],
  ["🐠","Jack sees a fish.","杰克看见一条鱼。"],
  ["🦆","A duck is in the river.","一只鸭子在河里。"],
  ["🎵","Jack sings a song.","杰克唱起歌来。"],
  ["🌙🛏️","The moon is up. Jack is in bed.","月亮升起来了，杰克上床睡觉啦。"]]},
 {title:"The queen and a ring",zhTitle:"女王和戒指",cover:"👑",color:"#c026d3",
  level:"phase3",levelZh:"Phase 3 拼读",levelEn:"Phase 3 sounds",pages:[
  ["👑💍","The queen has a ring.","女王有一枚戒指。"],
  ["📦","The ring is not in a box.","戒指不在盒子里。"],
  ["😢","The queen is sad.","女王很难过。"],
  ["🐱🪑","A cat is on a chair.","一只猫在椅子上。"],
  ["💍🪑","The ring is on the chair!","戒指在椅子上！"],
  ["🤗","The queen hugs the cat.","女王抱抱小猫。"]]}
];
/* v2.2 decodable-book levels: requiredSets = sound islands (SOUND_SETS
   in phonics.js) that cover the book's graphemes: Set 1-2 = islands
   1-2, Phase 2 = islands 1-5, Phase 3 = all 12 islands. */
var BOOK_LEVELS={
 set12:{requiredSets:2,zh:"拼读 Set 1–2",en:"Sounds Set 1–2"},
 phase2:{requiredSets:5,zh:"Phase 2 拼读",en:"Phase 2 sounds"},
 phase3:{requiredSets:12,zh:"Phase 3 拼读",en:"Phase 3 sounds"}
};
/* Locked-by-sound hint for the shelf: shown only when the book's level
   is above the child's unlocked islands. The book stays openable, and
   the parent unlock-all override removes the hint. */
function bookLevelHint(b){
 var info=b&&BOOK_LEVELS[b.level];
 if(!info)return "";
 if(typeof phonicsUnlockAll==="function"&&phonicsUnlockAll())return "";
 if(typeof unlockedSetCount!=="function")return "";
 if(unlockedSetCount()>=info.requiredSets)return "";
 return L("🔒 先点亮更多发音小岛，读起来更轻松（也可以先看）",
          "🔒 Light up more sound islands first — or peek now!");
}
/* Book-level validation (v2.3): every word in a decodable book must
   be soundable with graphemes taught at its labelled level, including
   suffix pronunciation (final -s saying /z/ needs the z island, so
   runs/hugs/tugs are NOT Phase 2 -- those pages now read "can run"
   etc.). Tricky words are exempt (taught as whole words). The DOM
   test enforces required <= labelled for every book, no exceptions. */
function levelGraphemes(level){
 var info=BOOK_LEVELS[level];if(!info)return null;
 var ok={};
 for(var i=0;i<info.requiredSets&&i<SOUND_SETS.length;i++)
  SOUND_SETS[i].sounds.forEach(function(x){ok[x[0]]=true;});
 return ok;
}
function bookRequiredSounds(b){
 var req={};
 (b.pages||[]).forEach(function(p){
  String(p[1]).toLowerCase().replace(/[^a-z\s'-]/g," ").split(/\s+/)
   .forEach(function(w){
    if(!w)return;
    if(typeof TRICKY_WORDS!=="undefined"&&
       TRICKY_WORDS.some(function(x){return x.toLowerCase()===w;}))return;
    var units=(typeof wordSoundUnits==="function"&&wordSoundUnits(w))||
              blendUnits(w);
    units.forEach(function(u){req[u==="gg"?"g":u]=true;});
   });
 });
 return Object.keys(req);
}
function bookLevelValid(b){
 if(!b.level)return true;
 var ok=levelGraphemes(b.level);if(!ok)return false;
 return bookRequiredSounds(b).every(function(g){return ok[g];});
}
/* Continue reading + favourites + remembered page (v2.3), persisted
   in ktv-book-state: {last, positions:{key:page}, favs:[key],
   online:{key:bookMeta}}. Keys: "off:<idx>" / "on:<epubUrl>".
   Migration-safe: missing/corrupt state reads as empty. */
function bookState(){
 var st=store.get("ktv-book-state",null);
 if(!st||typeof st!=="object")st={};
 if(!st.positions)st.positions={};
 if(!st.favs)st.favs=[];
 if(!st.online)st.online={};
 return st;
}
function saveBookState(st){store.set("ktv-book-state",st);}
function offlineBookKey(idx){return "off:"+idx;}
function onlineBookKey(b){return "on:"+(b.epub||b.title);}
function rememberBookPosition(key,page,onlineMeta){
 var st=bookState();
 st.positions[key]=page;
 st.last={key:key,page:page};
 if(onlineMeta)st.online[key]=onlineMeta;
 saveBookState(st);
}
function rememberedPage(key){
 var st=bookState();
 return st.positions[key]||0;
}
function isFavouriteBook(key){return bookState().favs.indexOf(key)>=0;}
function toggleFavouriteBook(key,onlineMeta){
 var st=bookState(),i=st.favs.indexOf(key);
 if(i>=0)st.favs.splice(i,1);else st.favs.push(key);
 if(onlineMeta)st.online[key]=onlineMeta;
 saveBookState(st);
 return i<0;
}
function continueReadingEntry(){
 var st=bookState();
 if(!st.last||!st.last.key)return null;
 var key=st.last.key,page=st.positions[key]||0;
 if(key.indexOf("off:")===0){
  var idx=+key.slice(4),b=OFFLINE_BOOKS[idx];
  if(!b)return null;
  if(page>=b.pages.length)page=b.pages.length-1;
  return {key:key,page:page,cover:b.cover,
   zhTitle:b.zhTitle,enTitle:b.title,
   open:function(){go("reader-offline",function(s){
    buildOfflineReader(s,idx,page,false);});}};
 }
 if(key.indexOf("my:")===0){
  var myId=key.slice(3);
  var myBook=(typeof myBookById==="function")?myBookById(myId):null;
  if(!myBook||!myBook.pages.length)return null;
  if(page>=myBook.pages.length)page=myBook.pages.length-1;
  return {key:key,page:page,cover:"📕",
   zhTitle:myBook.title,enTitle:myBook.title,
   open:function(){go("reader-my",function(s){
    buildMyReader(s,myId,page);});}};
 }
 var meta=st.online[key];
 if(!meta)return null;
 return {key:key,page:page,cover:"🌐",
  zhTitle:meta.title,enTitle:meta.title,
  open:function(){openOnlineBook(meta);}};
}
function favouriteBooks(){
 var st=bookState(),out=[];
 st.favs.forEach(function(key){
  if(key.indexOf("off:")===0){
   var idx=+key.slice(4);
   if(OFFLINE_BOOKS[idx])out.push({key:key,idx:idx,book:OFFLINE_BOOKS[idx]});
  }else if(key.indexOf("my:")===0){
   var mb=(typeof myBookById==="function")?myBookById(key.slice(3)):null;
   if(mb)out.push({key:key,myBook:mb});
  }else if(st.online[key]){
   out.push({key:key,online:st.online[key]});
  }
 });
 return out;
}
function favHeartBtn(key,onlineMeta){
 var b=el("button","focusable fav-heart",
  isFavouriteBook(key)?"❤️":"🤍");
 b.dataset.favKey=key;
 b.setAttribute("aria-label",L("收藏","Favourite"));
 b.style.cssText="position:absolute;top:.6vh;right:.6vw;z-index:3;"+
  "background:rgba(255,255,255,.9);border:none;border-radius:50%;"+
  "font-size:1.9vw;width:3.4vw;height:3.4vw;line-height:1;cursor:pointer";
 b.addEventListener("click",function(ev){
  if(ev&&ev.stopPropagation)ev.stopPropagation();
  var on=toggleFavouriteBook(key,onlineMeta);
  b.textContent=on?"❤️":"🤍";sndPop();
  showToast(on?L("❤️ 收藏啦！在书架的「我的收藏」里找它",
                 "❤️ Saved to My Favourites"):
               L("已取消收藏","Removed from favourites"),3500);
 });
 return b;
}
/* Tap-a-word sound-out (phonics.js soundOutWord) only sounds out words
   in DECODABLE_WORDS; register the decodable books' words so tapping
   them blends unit by unit. Tricky words are checked first there, so
   registering them too is harmless. */
if(typeof DECODABLE_WORDS!=="undefined"){
 OFFLINE_BOOKS.forEach(function(b){
  if(!b.level)return;
  b.pages.forEach(function(p){
   String(p[1]).toLowerCase().replace(/[^a-z\s'-]/g," ").split(/\s+/)
    .forEach(function(w){if(w)DECODABLE_WORDS[w]=true;});
  });
 });
}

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
    ["🍬","糖果","sweets",false]]]],
 /* v2.2 decodable books 5-12: 3 rotating questions each, as above */
 [["谁坐在垫子旁？","Who sat at a mat?",
   [["🧒","山姆","Sam",true],["🐱","小猫","a cat",false],
    ["🐶","小狗","a dog",false]]],
  ["什么小虫子也坐下了？","What little bug sat too?",
   [["🐜","蚂蚁","an ant",true],["🐝","蜜蜂","a bee",false],
    ["🦋","蝴蝶","a butterfly",false]]],
  ["最后大家做什么？","What do they do at the end?",
   [["😴","睡午觉","nap",true],["🏃","跑步","run",false],
    ["🏊","游泳","swim",false]]]],
 [["蒂姆敲了什么？","What does Tim tap?",
   [["🥫","罐子","a tin",true],["🍎","苹果","an apple",false],
    ["🚗","汽车","a car",false]]],
  ["谁也敲罐子？","Who taps a tin too?",
   [["👦","丹","Dan",true],["👧","帕姆","Pam",false],
    ["🐜","蚂蚁","an ant",false]]],
  ["蒂姆拍了什么？","What does Tim pat?",
   [["🧘","垫子","a mat",true],["🐶","小狗","a dog",false],
    ["📖","书","a book",false]]]],
 [["汤姆有什么？","What does Tom have?",
   [["🦆","鸭子","a duck",true],["🐱","小猫","a cat",false],
    ["🐷","小猪","a pig",false]]],
  ["鸭子跳进什么里？","What does the duck hop into?",
   [["🛁","浴盆","a tub",true],["🛏️","床","a bed",false],
    ["📦","盒子","a box",false]]],
  ["最后汤姆在哪里？","Where is Tom at the end?",
   [["🟤","在泥里","in mud",true],["🛏️","在床上","in bed",false],
    ["🌳","在树上","in a tree",false]]]],
 [["内德有什么吃的？","What food does Ned have?",
   [["🍞","小面包","a bun",true],["🍰","蛋糕","a cake",false],
    ["🍎","苹果","an apple",false]]],
  ["虫子在哪里？","Where is the bug?",
   [["🥤","在杯子里","in the cup",true],["🛏️","在床上","in bed",false],
    ["🌳","在树上","in a tree",false]]],
  ["谁抱抱内德？","Who hugs Ned?",
   [["👩","妈妈","Mum",true],["👨","爸爸","Dad",false],
    ["🐱","小猫","a cat",false]]]],
 [["袜子是什么颜色？","What colour is the sock?",
   [["🔴","红色","red",true],["🔵","蓝色","blue",false],
    ["🟢","绿色","green",false]]],
  ["谁拉袜子？","Who tugs the sock?",
   [["🦆","鸭子","a duck",true],["🐶","小狗","a dog",false],
    ["🐸","青蛙","a frog",false]]],
  ["最后谁有袜子？","Who has a sock at the end?",
   [["🧒🦆","基特和鸭子","Kit and the duck",true],["🧒","只有基特","only Kit",false],
    ["🦆","只有鸭子","only the duck",false]]]],
 [["谁在雨里？","Who is in the rain?",
   [["🐌","蜗牛","a snail",true],["🐱","小猫","a cat",false],
    ["🐄","奶牛","a cow",false]]],
  ["我看见什么？","What do I see?",
   [["🐝","蜜蜂","a bee",true],["🐠","鱼","a fish",false],
    ["🐦","小鸟","a bird",false]]],
  ["最后蜗牛和蜜蜂做什么？","What do the snail and the bee do at the end?",
   [["🎵","唱歌","sing",true],["😴","睡觉","sleep",false],
    ["🏊","游泳","swim",false]]]],
 [["杰克有什么？","What does Jack have?",
   [["⛵","船","a boat",true],["🚗","汽车","a car",false],
    ["🚂","火车","a train",false]]],
  ["杰克看见什么？","What does Jack see?",
   [["🐠","鱼","a fish",true],["🐸","青蛙","a frog",false],
    ["🐄","奶牛","a cow",false]]],
  ["船在哪里？","Where is the boat?",
   [["🏞️","在河上","on a river",true],["🌳","在树上","in a tree",false],
    ["🛏️","在床上","in bed",false]]]],
 [["女王有什么？","What does the queen have?",
   [["💍","戒指","a ring",true],["🎩","帽子","a hat",false],
    ["📖","书","a book",false]]],
  ["戒指在哪里？","Where is the ring?",
   [["🪑","在椅子上","on the chair",true],["📦","在盒子里","in a box",false],
    ["🥤","在杯子里","in a cup",false]]],
  ["谁在椅子上？","Who is on the chair?",
   [["🐱","猫","a cat",true],["🐶","小狗","a dog",false],
    ["🦆","鸭子","a duck",false]]]]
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
 var quizArt=el("div","book-scene-wrap quiz-art");quizArt.innerHTML=bookCoverScene(bookIdx);
 wrap.appendChild(quizArt);
 wrap.appendChild(el("div","question quiz-question",LB(esc(quiz[0]),esc(quiz[1]))));
 var row=el("div","row");row.style.justifyContent="center";
 var fb=el("div","feedback","");fb.id="book-quiz-fb";
 var answered=false,tried=false;
 shuffle(quiz[2]).forEach(function(o){
  var b=el("button","option focusable book-quiz-option");
  b.innerHTML='<span class="opt-emoji">'+o[0]+'</span><span>🔊 '+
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
     showBookFinishModal("📖 "+L("读完啦！你真棒！","The End! Well done!"),[
      {label:L("再读一次","Read again"),"cls":"green",fn:function(){
        showScreen("reader-offline",function(sc){buildOfflineReader(sc,bookIdx,0,false);});}},
      {label:L("选别的书","Choose another"),"cls":"blue",fn:function(){goBack();}}],
      bookEntryOffline(bookIdx));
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
var booksShelfFilter="all"; /* all | fav */
/* v4.8: entries of the shelf as displayed (favourites grid order:
   offline, then my, then online) for auto-next. */
function booksShelfEntries(){
 if(booksShelfFilter!=="fav")
  return OFFLINE_BOOKS.map(function(b,i){return bookEntryOffline(i);});
 var favs=favouriteBooks(),out=[];
 OFFLINE_BOOKS.forEach(function(b,i){
  if(favs.some(function(f){return f.key===offlineBookKey(i);}))
   out.push(bookEntryOffline(i));});
 favs.forEach(function(f){if(f.myBook)out.push(bookEntryMy(f.myBook.id));});
 favs.forEach(function(f){if(f.online)out.push(bookEntryOnline(f.online));});
 return out.filter(Boolean);
}
function buildBooksMenu(scr){
 topBar(scr,"📚 "+L("绘本阅读","Picture Books"));
 /* v4.3: one scroll container for the whole shelf (see CSS). */
 var shelf=el("div","shelf-scroll");shelf.id="books-shelf-scroll";
 scr.appendChild(shelf);scr=shelf;
 var cont=continueReadingEntry();
 if(cont){
  var contRow=el("div","row");contRow.style.justifyContent="center";
  contRow.style.marginBottom="1.2vh";
  var contBtn=makeBtn("▶️ "+L("继续阅读","Continue reading")+"："+
   cont.cover+" "+L(cont.zhTitle,cont.enTitle)+
   " · "+L("第 "+(cont.page+1)+" 页","page "+(cont.page+1)),"pink",
   function(){sndPop();cont.open();});
  contBtn.id="continue-reading-btn";
  contRow.appendChild(contBtn);
  scr.appendChild(contRow);
 }
 var row=el("div","row");row.style.marginBottom="1.6vh";
 row.appendChild(makeBtn("❤️ "+L("我的收藏","My Favourites")+
  (booksShelfFilter==="fav"?" ✓":""),
  booksShelfFilter==="fav"?"pink":"ghost",function(){
   booksShelfFilter=booksShelfFilter==="fav"?"all":"fav";
   showScreen("books",buildBooksMenu);
  }));
 row.appendChild(makeBtn("🌐 "+L("在线绘本","Online Books"),"green",function(){go("books-online",buildOnlineBooks);}));
 row.appendChild(makeBtn("🔄 "+L("换一批","New Books"),"blue",function(){
   store.set("ktv-book-seed",rand(1000000));
   go("books-online",buildOnlineBooks);
 }));
 scr.appendChild(row);
 if(typeof myShelfSection==="function")myShelfSection(scr);
 scr.appendChild(el("p","subtitle",LB("下面是离线小绘本（没网也能看，中英双语，内置朗读）：","Offline mini-books below (no internet needed, bilingual, built-in narration):")));
 if(isWeb()){
  var offNote=el("div","footer-note",LB(
   "网页版离线说明：绘本文字打开过后可离线看；朗读音频听过一次才缓存到本机，没听过的页离线时可能没声音。",
   "Web offline note: book text works offline after the first visit; narration audio is cached on this device only after it has played once, so unplayed pages may be silent offline."));
  offNote.id="web-offline-note";
  scr.appendChild(offNote);
 }
 var grid=el("div","grid");grid.id="offline-book-grid";
 var favKeys={};
 favouriteBooks().forEach(function(f){favKeys[f.key]=true;});
 if(booksShelfFilter==="fav"&&!favouriteBooks().length){
  grid.appendChild(el("div","subtitle",LB(
   "还没有收藏的书。点书角上的 🤍 就能收藏！",
   "No favourites yet. Tap the 🤍 on a book to save it!")));
 }
 OFFLINE_BOOKS.forEach(function(b,idx){
  if(booksShelfFilter==="fav"&&!favKeys[offlineBookKey(idx)])return;
  var wrapCard=el("div","");wrapCard.style.position="relative";
  var btn=el("button","book-card focusable");
  var levelLine=b.level?LB(esc(b.levelZh),esc(b.levelEn))+" · ":"";
  var hint=bookLevelHint(b);
  btn.innerHTML='<div class="book-cover-art" style="background:'+b.color+';border-radius:.9vw;padding:.6vh .4vw">'+bookCoverScene(idx)+'</div>'+
   '<div class="bt">'+LB(esc(b.zhTitle),esc(b.title))+'</div><div class="bp">'+levelLine+b.pages.length+" "+L("页","pages")+"</div>"+
   (hint?'<div class="bp">'+esc(hint)+"</div>":"");
  btn.addEventListener("click",function(){
   sndPop();setBookListContext(booksShelfEntries());
   var startPage=Math.min(rememberedPage(offlineBookKey(idx)),
    b.pages.length-1);
   go("reader-offline",function(s){
    buildOfflineReader(s,idx,startPage,false);});
  });
  wrapCard.appendChild(btn);
  wrapCard.appendChild(favHeartBtn(offlineBookKey(idx)));
  grid.appendChild(wrapCard);
 });
 if(booksShelfFilter==="fav"){
  favouriteBooks().forEach(function(f){
   if(!f.myBook)return;
   var mb=f.myBook;
   var wrapCard=el("div","");wrapCard.style.position="relative";
   var btn=el("button","book-card focusable my-book-card");
   btn.innerHTML='<div style="font-size:4.6vw;line-height:1.2">📕</div>'+
    '<div class="bt">'+esc(mb.title)+'</div>'+
    '<div class="bp">'+mb.pages.length+" "+L("页","pages")+"</div>";
   btn.addEventListener("click",function(){
    sndPop();setBookListContext(booksShelfEntries());
    go("reader-my",function(s){buildMyReader(s,mb.id,0);});
   });
   wrapCard.appendChild(btn);
   wrapCard.appendChild(favHeartBtn(f.key));
   grid.appendChild(wrapCard);
  });
 }
 /* favourite online books also live on this shelf */
 if(booksShelfFilter==="fav"){
  favouriteBooks().forEach(function(f){
   if(!f.online)return;
   var b=f.online;
   var wrapCard=el("div","");wrapCard.style.position="relative";
   var btn=el("button","book-card focusable");
   btn.innerHTML=(b.thumb?'<img src="'+esc(b.thumb)+'" alt="">':
    '<div style="font-size:5.4vw">🌐</div>')+
    '<div class="bt">'+esc(b.title)+'</div>'+
    '<div class="bp">'+esc(b.publisher||"")+"</div>";
   btn.addEventListener("click",function(){
    sndPop();setBookListContext(booksShelfEntries());openOnlineBook(b);
   });
   wrapCard.appendChild(btn);
   wrapCard.appendChild(favHeartBtn(f.key,b));
   grid.appendChild(wrapCard);
  });
 }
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
/* ---- v4.8 auto-read next book (v5.2 limits) ----
   After finishing a picture book the finish dialog counts down ~5s
   and opens the next book in the same shelf/list (offline / online /
   saved / my books / favourites). v5.2: NO wrap at the shelf end
   (the old wrap looped the whole shelf forever), locked phonics
   (decodable) books above the child's islands are skipped, and at
   most 3 books auto-chain in a row before stopping to choose.
   ANY key, tap or choice
   cancels the countdown and leaves Read again / Choose another.
   Parent toggle ktv-autonext, default ON. The countdown starts only
   after narration (protected audio) finishes, pauses under sticker
   / break overlays, and every tick is guarded by the screen
   generation + its own token so a stale timer can never drag the
   child into another book after Back / a choice / a screen change. */
function autoNextBookOn(){return store.get("ktv-autonext",true)!==false;}
function setAutoNextBook(on){
 store.set("ktv-autonext",!!on);sndPop();
 if(!on)cancelAutoNextBook(true);
}
var AUTO_NEXT_MS=5000;
var bookListContext=null; /* entries of the shelf/list last opened from */
var currentBookEntry=null;
var autoNextSeq=0,autoNextTimer=null,autoNextState=null;
var autoNextChain=0; /* v5.2: consecutive auto-opened books */
var autoNextOpening=false;
var AUTO_NEXT_MAX_CHAIN=3;
function bookEntryLocked(entry){
 /* Offline decodable book above unlocked islands (parent
    unlock-all overrides). Other kinds are never locked. */
 if(!entry||entry.kind!=="offline")return false;
 var b=OFFLINE_BOOKS[+String(entry.key).slice(4)];
 return !!bookLevelHint(b);
}
function bookEntryOffline(idx){
 var b=OFFLINE_BOOKS[idx];if(!b)return null;
 return {kind:"offline",key:offlineBookKey(idx),
  title:L(b.zhTitle,b.title),
  open:function(){showScreen("reader-offline",function(s){
   buildOfflineReader(s,idx,0,false);});}};
}
function bookEntryOnline(b){
 if(!b)return null;
 return {kind:"online",key:onlineBookKey(b),title:b.title,book:b,
  open:function(){showScreen("reader-online",function(s){
   buildOnlineReader(s,b,0);});}};
}
function bookEntryMy(id){
 var b=(typeof myBookById==="function")?myBookById(id):null;
 if(!b)return null;
 return {kind:"my",key:myBookKey(id),
  title:(typeof myDisplayTitle==="function")?
   myDisplayTitle(b.title,40):b.title,
  open:function(){showScreen("reader-my",function(s){
   buildMyReader(s,id,0);});}};
}
function setBookListContext(entries){
 bookListContext=(entries||[]).filter(Boolean);
}
function noteCurrentBook(entry){
 currentBookEntry=entry;
 /* Manual open (shelf/continue/plan) resets the auto chain;
    an auto-next open keeps counting. */
 if(!autoNextOpening)autoNextChain=0;
 if(bookListContext&&entry&&
    !bookListContext.some(function(e){return e.key===entry.key;}))
  bookListContext=null; /* opened elsewhere: use its own shelf */
}
/* Default shelf for a book opened without a list context (continue
   reading, plan, read-now after saving, ...). */
function defaultBookList(entry){
 if(!entry)return [];
 if(entry.kind==="offline")
  return OFFLINE_BOOKS.map(function(b,i){return bookEntryOffline(i);});
 if(entry.kind==="my"&&typeof myBooks==="function"){
  var cur=myBookById(entry.key.slice(3));
  var saved=!!(cur&&cur.source==="online");
  return myBooks().filter(function(b){
   return (b.source==="online")===saved&&b.pages&&b.pages.length;
  }).map(function(b){return bookEntryMy(b.id);}).filter(Boolean);
 }
 if(entry.kind==="online"){
  var cached=store.get("ktv-gdl-catalog-v2",null);
  if(cached&&cached.length){
   var seed=store.get("ktv-book-seed",0);
   var list=seed?seededShuffle(cached,seed).slice(0,12):cached.slice(0,12);
   if(list.some(function(b){return onlineBookKey(b)===entry.key;}))
    return list.map(bookEntryOnline).filter(Boolean);
  }
 }
 return [];
}
function nextBookEntry(entry){
 entry=entry||currentBookEntry;
 if(!entry)return null;
 var list=(bookListContext&&
   bookListContext.some(function(e){return e.key===entry.key;}))?
  bookListContext:defaultBookList(entry);
 /* Re-resolve my/online entries so a deleted book is skipped. */
 list=list.filter(function(e){
  if(e.kind==="my")return !!myBookById(e.key.slice(3));
  return true;
 });
 if(list.length<=1)return null; /* end of a one-book list: stop */
 var i=list.findIndex(function(e){return e.key===entry.key;});
 if(i<0)return null;
 /* v5.2: forward only, no wrap; skip locked phonics books. */
 var nxt=null;
 for(var j=i+1;j<list.length;j++){
  if(list[j].key===entry.key)continue;
  if(bookEntryLocked(list[j]))continue;
  nxt=list[j];break;
 }
 if(!nxt)return null; /* shelf end: stop, choose another */
 /* Fresh title/open for my books (renames, deletions). */
 if(nxt.kind==="my")return bookEntryMy(nxt.key.slice(3));
 if(nxt.kind==="offline")return bookEntryOffline(+nxt.key.slice(4));
 return nxt;
}
function autoNextBlocked(){
 if(typeof protectedAudioCount==="number"&&protectedAudioCount>0)
  return true; /* narration finishes first */
 return !!(document.getElementById("sticker-reveal")||
           document.getElementById("break-screen")||
           document.getElementById("star-cap-note"));
}
function cancelAutoNextBook(updateText){
 autoNextSeq++;
 if(autoNextTimer){clearInterval(autoNextTimer);autoNextTimer=null;}
 var st=autoNextState;autoNextState=null;
 if(st){
  document.removeEventListener("keydown",st.onKey,true);
  document.removeEventListener("pointerdown",st.onTap,true);
  document.removeEventListener("touchstart",st.onTap,true);
  document.removeEventListener("click",st.onTap,true);
  if(updateText&&st.baseText!=null){
   var t=document.getElementById("modal-text");
   var modal=document.getElementById("modal");
   if(t&&modal&&modal.classList.contains("show"))
    t.textContent=st.baseText+"\n⏸ "+
     L("已取消自动读下一本，选一本吧","Auto next book cancelled — pick one!");
  }
 }
}
/* Finish dialog shared by offline (after quiz) / online / my books:
   keeps the caller's Read again / Choose another buttons, adds the
   countdown + next title when auto-next is on and a next exists. */
function showBookFinishModal(baseText,buttons,entry){
 var next=(autoNextBookOn()&&autoNextChain<AUTO_NEXT_MAX_CHAIN)?
  nextBookEntry(entry):null;
 if(!next){showModal(baseText,buttons);return;}
 cancelAutoNextBook(false);
 var seq=++autoNextSeq,gen=screenSeq;
 var st={baseText:baseText,next:next,remaining:AUTO_NEXT_MS,
  lastTick:Date.now(),waited:0,shownSec:-1,
  onKey:function(){cancelAutoNextBook(true);},
  onTap:function(){cancelAutoNextBook(true);}};
 autoNextState=st;
 function render(){
  var sec=Math.max(0,Math.ceil(st.remaining/1000));
  if(sec===st.shownSec)return;st.shownSec=sec;
  var t=document.getElementById("modal-text");
  if(t)t.textContent=baseText+"\n⏭️ "+
   L("下一本《"+next.title+"》，"+sec+" 秒后自动开始读（按任意键或点一下取消）",
     "Next: “"+next.title+"” starts in "+sec+
     "s (press any key or tap to cancel)");
 }
 showModal(baseText,buttons,{onDismiss:function(){
  cancelAutoNextBook(false);}});
 render();
 document.addEventListener("keydown",st.onKey,true);
 document.addEventListener("pointerdown",st.onTap,true);
 document.addEventListener("touchstart",st.onTap,true);
 document.addEventListener("click",st.onTap,true);
 autoNextTimer=setInterval(function(){
  if(seq!==autoNextSeq||gen!==screenSeq||autoNextState!==st){
   cancelAutoNextBook(false);return;}
  var modal=document.getElementById("modal");
  if(!modal||!modal.classList.contains("show")||!autoNextBookOn()){
   cancelAutoNextBook(false);return;}
  var now=Date.now(),dt=now-st.lastTick;st.lastTick=now;
  if(autoNextBlocked()&&st.waited<15000){st.waited+=dt;return;}
  st.remaining-=dt;
  if(st.remaining>0){render();return;}
  var open=next.open;
  cancelAutoNextBook(false);
  closeModal();
  autoNextChain++; /* counts toward the max-3 chain */
  autoNextOpening=true;
  try{open();}finally{autoNextOpening=false;}
 },200);
}
/* v4.1: shared reader layout classes. Long text (OCR back-cover
   blurbs etc.) shrinks a step and scrolls in its panel; the page
   image always stays on screen beside it. */
function readerTextPanelClass(text,hasMedia){
 var len=String(text||"").length;
 return "reader-text-panel"+(len>420?" text-xlong":len>180?" text-long":"");
}
/* v4.2: text panel itself is D-pad focusable and Up/Down scrolls it
   (long Chinese text has no tap-word buttons to move through).
   At the scroll boundary the key falls through to focus movement. */
function readerTextPanel(text,hasMedia){
 var panel=el("div",readerTextPanelClass(text,hasMedia)+" focusable");
 panel.tabIndex=0;
 panel.setAttribute("aria-label",L("故事文字，上下键滚动","Story text, Up/Down to scroll"));
 panel.addEventListener("keydown",function(ev){
  if(ev.key!=="ArrowDown"&&ev.key!=="ArrowUp")return;
  var max=panel.scrollHeight-panel.clientHeight;
  if(max<=0)return;
  var step=Math.max(60,panel.clientHeight*0.45);
  var before=panel.scrollTop;
  panel.scrollTop=Math.max(0,Math.min(max,
   before+(ev.key==="ArrowDown"?step:-step)));
  if(panel.scrollTop!==before){
   ev.preventDefault();ev.stopPropagation();}
 },true);
 return panel;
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
 if(opts.favKey){
  var favBtn=makeBtn((isFavouriteBook(opts.favKey)?"❤️ ":"🤍 ")+
   L("收藏","Favourite"),"ghost small",function(){
    var on=toggleFavouriteBook(opts.favKey,opts.favMeta);
    favBtn.textContent=(on?"❤️ ":"🤍 ")+L("收藏","Favourite");
    sndPop();
   });
  favBtn.id="reader-fav-btn";
  row.appendChild(favBtn);
 }
 return row;
}
var readerAutoToken=0;
function buildOfflineReader(scr,bookIdx,page,zhOn){
 var book=OFFLINE_BOOKS[bookIdx];
 noteCurrentBook(bookEntryOffline(bookIdx));
 rememberBookPosition(offlineBookKey(bookIdx),page);
 topBar(scr,"📖 "+L(book.zhTitle,book.title));
 var p=book.pages[page];
 var wrap=el("div","reader-wrap");
 var left=el("div","reader-media");
 var scene=el("div","book-scene-wrap");scene.innerHTML=bookScene(bookIdx,page);
 left.appendChild(scene);
 var right=readerTextPanel(p[1]+" "+p[2],true);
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
  favKey:offlineBookKey(bookIdx),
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
   return speakMode(p[2],p[1]); /* v4.4 token-guarded */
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
   page:validBookPageUrl(b.postLink),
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
/* Web only: GDL EPUB files have no CORS headers, so the browser cannot
   fetch book text/narration. Offer picture reading here, or a direct
   link to the original GDL book page (full text, no narration). The
   APK reads the EPUB natively and never sees this dialog. */
function validBookPageUrl(u){
 u=String(u||"");
 return /^https:\/\/(content\.)?digitallibrary\.io\//.test(u)?u:"";
}
function openOnlineBook(b){
 var page=rememberedPage(onlineBookKey(b));
 function readHere(){go("reader-online",function(s){
  buildOnlineReader(s,b,page);});}
 var url=validBookPageUrl(b.page);
 if(!isWeb()||!url){readHere();return;}
 showModal("📖 "+b.title+"\n"+
  L("网页版在这里只能看图翻页（没有文字朗读）。打开原书页面可以读全文，但那里没有朗读，需要大人陪着翻页。",
    "On the web, reading here is pictures only (no text or narration). The original book page has the full text, but no narration — a grown-up needs to turn the pages."),
  [{label:L("在应用里看图翻页","Read pictures here"),cls:"green",fn:readHere},
   {label:L("打开原书页面","Open original book")+" ↗",cls:"blue",fn:function(){
     window.open(url,"_blank","noopener");}},
   {label:L("以后再说","Later"),cls:"ghost",fn:function(){}}]);
}
function buildOnlineBooks(scr){
 topBar(scr,"🌐 "+L("在线绘本","Online Books"));
 var body=el("div","grow");body.style.display="flex";
 body.style.flexDirection="column";body.style.minHeight="0";
 scr.appendChild(body);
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
   var wrapCard=el("div","");wrapCard.style.position="relative";
   var btn=el("button","book-card focusable");
   btn.innerHTML='<img src="'+esc(b.thumb)+'" alt="">'+
    '<div class="bt">'+esc(b.title)+'</div>'+
    '<div class="bp">'+esc(b.publisher)+" · "+esc(b.level)+"</div>";
   btn.addEventListener("click",function(){
    sndPop();setBookListContext(list.map(bookEntryOnline));
    openOnlineBook(b);
   });
   wrapCard.appendChild(btn);
   wrapCard.appendChild(favHeartBtn(onlineBookKey(b),b));
   grid.appendChild(wrapCard);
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
     level:b.level,thumb:b.thumb,epub:b.epub,page:b.page||"",h5p:b.h5p||[]};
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
 if(textKept>0){ /* front/back-matter trim only for text books;
    image-only picture pages keep every page */
  while(kept.length>1){
   var t=kept[0].text.trim();
   var titleOnly=normTitle&&t.toLowerCase().replace(/[^a-z0-9]/g,"")===normTitle;
   if(titleOnly||!t)kept.shift();else break;
  }
  while(kept.length>1&&!kept[kept.length-1].text.trim())kept.pop();
 }
 var latin=0,other=0;
 kept.forEach(function(p){var c=letterCounts(p.text);latin+=c[0];other+=c[1];});
 if(latin<20||latin<other){
  /* Picture-only fallback (web: EPUB fetch CORS-blocked, H5P page
     images): keep image pages so the story can still be looked at. */
  var imgPages=kept.filter(function(p){return !!p.img;});
  return imgPages.length>=3?imgPages:[];
 }
 return kept;
}

/* ---- v4.6: save online books locally (offline reading) ----
   Online books are CC BY (filterCatalog enforces it); saving keeps
   pages + attribution on this device only, in the My Books store
   (filesDir / IndexedDB), so it survives app updates and works
   offline. Duplicate saves are detected by EPUB URL. */
function savedOnlineBook(epub){
 if(!epub||typeof myBooks!=="function")return null;
 var all=myBooks();
 for(var i=0;i<all.length;i++)
  if(all[i].source==="online"&&all[i].epubUrl===epub)return all[i];
 return null;
}
function onlineAttribution(book){
 return "《"+book.title+"》· "+(book.publisher||"Global Digital Library")+
  " · "+(book.license||"CC BY")+
  " · via Global Digital Library / StoryWeaver";
}
var saveBookSeq=0,saveBookCancel=false;
window.__saveProgress=function(done,total,seq){
 if(seq!==saveBookSeq||saveBookCancel)return;
 var t=document.getElementById("modal-text");
 if(!t)return;
 var pct=total>0?Math.min(100,Math.round(done*100/total)):0;
 t.textContent="⬇️ "+L("正在保存到本地…","Saving to this device…")+"\n"+
  (total>0?pct+"% · ":"")+
  L("保存后没网也能看、能朗读。","Once saved it works offline, with narration.");
};
function finishSaveOnlineBook(book,pages,coverRef,coverSize,pictureOnly){
 var id=myNewId();
 var stored={
  id:id,title:String(book.title||"Book").slice(0,80),
  kind:"saved",source:"online",epubUrl:book.epub||"",
  publisher:book.publisher||"",license:book.license||"CC BY",
  level:book.level||"",pageUrl:book.page||"",
  attribution:onlineAttribution(book),
  cover:coverRef||"",coverSize:coverSize||0,
  pages:pages,audio:null,size:0,created:Date.now(),savedAt:Date.now()
 };
 stored.size=myBookSize(stored);
 var all=myBooks();all.push(stored);saveMyBooks(all);
 showModal("✅ "+L("保存好啦！","Saved!")+"\n《"+stored.title+"》· "+
  pages.length+" "+L("页","pages")+" · "+myFmtSize(stored.size)+"\n"+
  (pictureOnly?L("网页版只能保存图片版（没有文字朗读）；电视版可保存完整版。\n",
                 "Web saves pictures only (no text narration); the TV app saves the full book.\n"):"")+
  L("在书架「已保存」里找它，没网也能读。更新应用不会删掉它。",
    "Find it under Saved on the shelf — it reads offline and survives app updates."),
  [{label:L("现在就读","Read now"),cls:"green",fn:function(){
     go("reader-my",function(sc){buildMyReader(sc,id,0);});}},
   {label:L("好的","OK"),cls:"ghost",fn:function(){}}]);
 return stored;
}
function saveOnlineBookFlow(book){
 var existing=savedOnlineBook(book.epub);
 if(existing){
  showModal("⬇️ "+L("这本已经保存过啦","Already saved")+"\n《"+
   existing.title+"》· "+existing.pages.length+" "+
   L("页","pages")+" · "+myFmtSize(myBookSize(existing))+"\n"+
   L("不用重复保存，没网也能在书架「已保存」里读。",
     "No need to save it again — read it offline under Saved on the shelf."),
   [{label:L("打开已保存的","Open saved copy"),cls:"green",fn:function(){
      go("reader-my",function(sc){buildMyReader(sc,existing.id,0);});}},
    {label:L("删除已保存的","Delete saved copy"),cls:"pink",fn:function(){
      confirmDeleteMyBook(existing,function(){
       showScreen("books",buildBooksMenu);},true);}},
    {label:L("取消","Cancel"),cls:"ghost",fn:function(){}}]);
  return;
 }
 var seq=++saveBookSeq;saveBookCancel=false;
 var cancelled=false;
 function cancel(){
  cancelled=true;saveBookCancel=true;
  if(nativeBridge&&nativeBridge.cancelSaveOnlineBook)
   try{nativeBridge.cancelSaveOnlineBook();}catch(e){}
  showToast(L("已取消保存","Save cancelled"),3000);
 }
 showModal("⬇️ "+L("正在保存到本地…","Saving to this device…")+"\n"+
  L("保存后没网也能看、能朗读。","Once saved it works offline, with narration."),
  [{label:L("取消","Cancel"),cls:"ghost",fn:cancel}],
  {onDismiss:cancel});
 function fail(err){
  if(cancelled||seq!==saveBookSeq)return;
  showModal("📡 "+L("保存失败","Could not save")+"\n"+
   L("可能没网或这本书暂时下不了。检查网络后再试一次。",
     "Maybe no internet, or this book cannot download right now. Check the connection and retry."),
   [{label:L("重试","Retry"),cls:"green",fn:function(){
      saveOnlineBookFlow(book);}},
    {label:L("以后再说","Later"),cls:"ghost",fn:function(){}}]);
 }
 if(nativeBridge&&nativeBridge.saveOnlineBook){
  var bookId=myNewId();
  myNativeCall("saveOnlineBook",
   [bookId,book.epub||"",book.thumb||"",
    JSON.stringify(book.h5p||[]),seq],300000)
  .then(function(j){
   if(cancelled||seq!==saveBookSeq){
    if(nativeBridge.deleteMyBook)
     try{nativeBridge.deleteMyBook(bookId);}catch(e){}
    return;
   }
   var raw=validateBookPages((j.pages||[]).map(function(pg){
    return {text:pg.text||"",img:pg.imgFile||""};
   }),book.title);
   /* validateBookPages may drop front/back matter; map back to
      stored files by matching order of kept imgFile/text. */
   var used={},pages=[];
   raw.forEach(function(pg){
    var src=null;
    (j.pages||[]).forEach(function(cand,ci){
     if(src||used[ci])return;
     if(pg.img&&cand.imgFile===pg.img){src=cand;used[ci]=true;}
    });
    if(!src)(j.pages||[]).forEach(function(cand,ci){
     if(src||used[ci])return;
     if(!cand.imgFile){src=cand;used[ci]=true;}
    });
    src=src||{};
    pages.push({
     img:src.imgFile?"n:"+bookId+"/"+src.imgFile:"",
     imgSize:src.imgSize||0,textEn:pg.text||"",textZh:"",
     audio:"",audioSize:0});
   });
   if(!pages.length){
    if(nativeBridge.deleteMyBook)
     try{nativeBridge.deleteMyBook(bookId);}catch(e){}
    fail(new Error("no pages"));return;
   }
   var pictureOnly=!pages.some(function(pg){return pg.textEn;});
   /* Reuse the native bookId/dir: finish with that id. */
   var stored={
    id:bookId,title:String(book.title||"Book").slice(0,80),
    kind:"saved",source:"online",epubUrl:book.epub||"",
    publisher:book.publisher||"",license:book.license||"CC BY",
    level:book.level||"",pageUrl:book.page||"",
    attribution:onlineAttribution(book),
    cover:j.coverFile?"n:"+bookId+"/"+j.coverFile:"",
    coverSize:j.coverSize||0,
    pages:pages,audio:null,size:0,created:Date.now(),savedAt:Date.now()
   };
   stored.size=Math.max(myBookSize(stored),j.size||0);
   var all=myBooks();all.push(stored);saveMyBooks(all);
   showModal("✅ "+L("保存好啦！","Saved!")+"\n《"+stored.title+"》· "+
    pages.length+" "+L("页","pages")+" · "+myFmtSize(stored.size)+"\n"+
    (pictureOnly?L("这本只有图片，没有文字朗读。\n",
                   "This copy is pictures only, with no text narration.\n"):"")+
    L("在书架「已保存」里找它，没网也能读。更新应用不会删掉它。",
      "Find it under Saved on the shelf — it reads offline and survives app updates."),
    [{label:L("现在就读","Read now"),cls:"green",fn:function(){
       go("reader-my",function(sc){buildMyReader(sc,bookId,0);});}},
     {label:L("好的","OK"),cls:"ghost",fn:function(){}}]);
  }).catch(function(err){
   if(err&&/cancelled/.test(String(err.message||err)))return;
   fail(err);
  });
  return;
 }
 /* Web: EPUB fetch is CORS-blocked on GDL today, so try it (works
    if GDL enables CORS), else save H5P page images fetchable here.
    Pictures-only is stated plainly; nothing is scraped. */
 var webPages=null;
 nativeEpub(book.epub).then(function(j){
  var pages=validateBookPages((j&&j.pages)||[],book.title);
  if(!pages.length)throw new Error("no pages");
  var chain=Promise.resolve(),out=[];
  pages.forEach(function(pg){
   chain=chain.then(function(){
    if(cancelled)throw new Error("cancelled");
    if(!pg.img){out.push({img:"",imgSize:0,textEn:pg.text||"",
      textZh:"",audio:"",audioSize:0});return;}
    return fetch(pg.img).then(function(r){return r.blob();})
     .then(function(blob){
      return myPutBlob(blob).then(function(ref){
       out.push({img:ref,imgSize:blob.size,textEn:pg.text||"",
        textZh:"",audio:"",audioSize:0});});
     }).catch(function(){
      out.push({img:"",imgSize:0,textEn:pg.text||"",textZh:"",
       audio:"",audioSize:0});});
   });
  });
  return chain.then(function(){webPages=out;});
 }).catch(function(){
  var urls=book.h5p||[];
  if(!urls.length)throw new Error("nothing fetchable");
  var chain=Promise.resolve(),out=[];
  urls.forEach(function(u,i){
   chain=chain.then(function(){
    if(cancelled)throw new Error("cancelled");
    window.__saveProgress(i+1,urls.length,seq);
    return fetch(u).then(function(r){
     if(!r.ok)throw new Error("HTTP "+r.status);
     return r.blob();
    }).then(function(blob){
     return myPutBlob(blob).then(function(ref){
      out.push({img:ref,imgSize:blob.size,textEn:"",textZh:"",
       audio:"",audioSize:0});});
    });
   });
  });
  return chain.then(function(){
   if(out.length<3)throw new Error("too few pages");
   webPages=out;
  });
 }).then(function(){
  if(cancelled||seq!==saveBookSeq)return;
  var pictureOnly=!webPages.some(function(pg){return pg.textEn;});
  finishSaveOnlineBook(book,webPages,"",0,pictureOnly);
 }).catch(function(err){
  if(cancelled||/cancelled/.test(String(err&&err.message||err)))return;
  fail(err);
 });
}

function buildOnlineReader(scr,book,page){
 noteCurrentBook(bookEntryOnline(book));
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
  rememberBookPosition(onlineBookKey(book),page,
   {title:book.title,publisher:book.publisher,license:book.license,
    level:book.level,thumb:book.thumb,epub:book.epub,h5p:book.h5p||[]});
  var p=pages[page];
  body.innerHTML="";
  var wrap=el("div","reader-wrap"+(p.img?"":" no-media")+
   (p.text?"":" no-text"));
  if(p.img){
   var media=el("div","reader-media");
   var img=el("img","");img.id="reader-img";img.src=p.img;img.alt="";
   media.appendChild(img);wrap.appendChild(media);
  }
  var right=readerTextPanel(p.text,!!p.img);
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
   showBookFinishModal("📖 "+L("读完啦！","The End!")+"\n《"+book.title+"》",[
    {label:L("再读一次","Read again"),"cls":"green",fn:function(){showScreen("reader-online",function(s){buildOnlineReader(s,book,0);});}},
    {label:L("选别的书","Choose another"),"cls":"blue",fn:function(){goBack();}}],
    bookEntryOnline(book));
  }
  function advance(){if(page<pages.length-1)goPage(page+1);else finishBook();}
  function readPage(){
   if(!p.text)return Promise.resolve(false);
   return speak(p.text,"en"); /* online TTS first, device fallback */
  }
  body.appendChild(readerControls(body,{
   favKey:onlineBookKey(book),
   favMeta:{title:book.title,publisher:book.publisher,
    license:book.license,level:book.level,thumb:book.thumb,
    epub:book.epub,h5p:book.h5p||[]},
   prev:function(){cancelAutoTurn();if(page>0)goPage(page-1);},
   next:function(){cancelAutoTurn();advance();},
   read:function(){armAutoTurn(readPage(),advance);}
  }));
  var saveRow=el("div","row");saveRow.style.justifyContent="center";
  saveRow.style.marginTop="1vh";
  var already=savedOnlineBook(book.epub);
  var saveBtn=makeBtn(already?"✅ "+L("已保存 · 没网也能读","Saved · reads offline")
    :"⬇️ "+L("保存到本地","Save to this device"),"green small",
   function(){cancelAutoTurn();saveOnlineBookFlow(book);});
  saveBtn.id="online-save-btn";
  saveRow.appendChild(saveBtn);
  body.appendChild(saveRow);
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
