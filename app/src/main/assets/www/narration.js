"use strict";
/* v1.4: maths + maths-thinking narration from bundled clips, so it works
   without device TTS voice packs (user's phone has none). Questions are
   generated, so narration is assembled from fixed phrase clips + number
   clips: m-<key>-<lang>.mp3 and num-<lang>-<n>.mp3 in assets/www/audio/.
   tools/gen-audio.py reads MATHS_PHRASES below (keep it valid JSON) and
   generates every clip. Language mode: zh / en / both (EN then ZH). */
/*MATHS_PHRASES_START*/
var MATHS_PHRASES = {
"correct": ["答对啦！", "Well done!"],
"try-again": ["再想一想", "Try again"],
"look-carefully": ["再仔细看看", "Look carefully"],
"great-job": ["太棒了！", "Great job!"],
"great-thinking": ["小脑筋转得真快！", "Great thinking!"],
"you-got": ["你答对了", "You got"],
"right-answers": ["题", "right"],
"plus": ["加", "plus"],
"minus": ["减", "take away"],
"equals-what": ["等于几？", "equals what?"],
"equals": ["等于", "makes"],
"plus-what": ["加几等于", "plus what makes"],
"answer-is": ["答案是", "The answer is"],
"how-many-count": ["数一数，一共有几个？", "How many can you count?"],
"which-bigger": ["哪个数更大？", "Which number is bigger?"],
"or": ["还是", "or"],
"what-shape": ["这是什么图形？", "What shape is this?"],
"what-time": ["看钟表，现在几点？", "What time is it?"],
"how-many-pence": ["这些硬币一共多少钱？", "How many pence altogether?"],
"pence": ["便士", "pence"],
"oclock": ["点整", "o'clock"],
"half-past": ["点半", "half past"],
"shape-circle": ["圆形", "circle"],
"shape-square": ["正方形", "square"],
"shape-triangle": ["三角形", "triangle"],
"shape-rectangle": ["长方形", "rectangle"],
"shape-star": ["星形", "star"],
"shape-heart": ["心形", "heart"],
"shape-diamond": ["菱形", "diamond"],
"shape-oval": ["椭圆形", "oval"],
"pattern-next": ["找规律，下一个是什么？", "Look at the pattern. What comes next?"],
"pattern-explain": ["它们是按顺序轮流出现的，所以下一个是这个。", "They take turns in order, so this one comes next."],
"seq-missing": ["数一数，缺了哪个数？", "Count along. What number is missing?"],
"seq-up": ["每次加", "It goes up by"],
"seq-down": ["每次减", "It goes down by"],
"seq-so": ["所以缺的是", "each time, so the missing number is"],
"count-them": ["数一数", "Count them"],
"which-side": ["哪边", "Which side has"],
"more": ["更多", "more"],
"fewer": ["更少", "fewer"],
"left-has": ["左边有", "The left has"],
"right-has": ["右边有", "and the right has"],
"ge": ["个", ""],
"side-left-more": ["左边更多", "so the left side has more"],
"side-right-more": ["右边更多", "so the right side has more"],
"side-left-fewer": ["左边更少", "so the left side has fewer"],
"side-right-fewer": ["右边更少", "so the right side has fewer"],
"both-same": ["两边都是", "Both sides have"],
"same-count": ["个，一样多", "so they are the same"],
"obj-apples": ["苹果", "apples"],
"obj-strawberries": ["草莓", "strawberries"],
"obj-stars": ["星星", "stars"],
"obj-balloons": ["气球", "balloons"],
"obj-fish": ["小鱼", "fish"],
"obj-cookies": ["饼干", "cookies"],
"obj-bricks": ["砖头", "bricks"],
"obj-oranges": ["橘子", "oranges"],
"obj-books": ["书", "books"],
"count-shapes": ["数一数，有几个", "Count the"],
"how-many-there": ["", "How many are there?"],
"total-is": ["一共有", "There are"],
"shapes-triangles": ["三角形", "triangles"],
"shapes-squares": ["正方形", "squares"],
"shapes-circles": ["圆形", "circles"],
"shapes-stars": ["星星", "stars"],
"shapes-diamonds": ["菱形", "diamonds"],
"where-is": ["在哪一边？", "Where is the"],
"is-at": ["在", "is"],
"de": ["的", "the"],
"animal-bird": ["小鸟", "bird"],
"animal-butterfly": ["蝴蝶", "butterfly"],
"animal-cat": ["小猫", "cat"],
"animal-balloon": ["气球", "balloon"],
"animal-dog": ["小狗", "dog"],
"animal-star": ["星星", "star"],
"animal-fish": ["小鱼", "fish"],
"animal-apple": ["苹果", "apple"],
"animal-tree": ["大树", "tree"],
"place-tree": ["大树", "tree"],
"place-flower": ["花", "flower"],
"place-house": ["房子", "house"],
"place-moon": ["月亮", "moon"],
"dir-left": ["左边", "on the left of the"],
"dir-right": ["右边", "on the right of the"],
"dir-above": ["上面", "above the"],
"dir-below": ["下面", "below the"],
"matrix-prompt": ["右下角应该放什么？", "What goes in the bottom right corner?"],
"matrix-explain-rows": ["每一行都有这三个图案，缺的就是它。", "Every row has the same three pictures, so this one is missing."],
"matrix-explain-turns": ["两个图案轮流出现，所以右下角是它。", "The two pictures take turns, so this one goes in the corner."],
"matrix-explain-cols": ["每一列的图案都一样，所以右下角是它。", "Each column stays the same, so this one goes in the corner."],
"balance-prompt": ["看天平，哪边更重？", "Look at the scales. Which side is heavier?"],
"side-left-heavier": ["左边更重", "so the left side is heavier"],
"side-right-heavier": ["右边更重", "so the right side is heavier"],
"heavy-elephant": ["大象比", "An elephant is much heavier than"],
"heavy-car": ["汽车比", "A car is much heavier than"],
"heavy-rocks": ["石头比", "Rocks are much heavier than"],
"heavy-bricks": ["砖头比", "Bricks are much heavier than"],
"much-heavier-so": ["重得多，所以", ""],
"light-balloons": ["气球", "balloons"],
"light-feathers": ["羽毛", "feathers"],
"light-leaves": ["树叶", "leaves"],
"light-bubbles": ["泡泡", "bubbles"],
"which": ["哪个", "Which"],
"is-the": ["是", "is the"],
"biggest": ["最大的", "biggest"],
"smallest": ["最小的", "smallest"],
"middle-sized": ["中间大小的", "middle-sized"],
"pos-left": ["左边", "left"],
"pos-middle": ["中间", "middle"],
"pos-right": ["右边", "right"],
"on-the": ["的", "on the"],
"which-bar": ["哪一条是", "Which bar is the"],
"longest": ["最长的", "longest"],
"shortest": ["最短的", "shortest"],
"middle-length": ["中间长的", "middle-length"],
"bar-is": ["的那条是", "bar is the"],
"colour-pink": ["粉色", "pink"],
"colour-blue": ["蓝色", "blue"],
"colour-green": ["绿色", "green"],
"colour-orange": ["橙色", "orange"],
"colour-purple": ["紫色", "purple"],
"the": ["", "The"],
"odd-prompt": ["哪个不一样？", "Which one is different?"],
"odd-fruit": ["其他都是水果。", "The others are all fruit."],
"odd-land": ["其他都住在陆地上。", "The others all live on land."],
"odd-ground": ["其他都在地上跑。", "The others all travel on the ground."],
"odd-circles": ["其他都是圆形。", "The others are all circles."],
"odd-flowers": ["其他都是花。", "The others are all flowers."],
"odd-clothes": ["其他都是衣服。", "The others are all clothes."],
"odd-balls": ["其他都是球。", "The others are all balls."],
"odd-sky": ["其他都在天上。", "The others are all in the sky."],
"odd-food": ["其他都是食物。", "The others are all food."],
"odd-birds": ["其他都是鸟，会飞。", "The others are all birds that fly."],
"sort-prompt": ["它属于哪一类？", "Which group does it belong to?"],
"sort-belongs": ["它属于", "It belongs with the"],
"sort-group": ["这一类", ""],
"cat-fruit": ["水果", "fruit"],
"cat-animals": ["动物", "animals"],
"cat-vehicles": ["交通工具", "vehicles"],
"cat-vegetables": ["蔬菜", "vegetables"],
"cat-instruments": ["乐器", "instruments"],
"cat-clothes": ["衣服", "clothes"],
"mirror-prompt": ["镜子里看到的是什么样？左右会交换哦。", "What does it look like in the mirror? Left and right swap!"],
"mirror-explain": ["镜子里左右会交换位置。", "In a mirror, left and right swap places."],
"memory-done": ["全部找到啦！太厉害了！", "You found them all. Amazing!"],
"memory-prompt": ["翻开两张牌，找到相同的一对！", "Turn over two cards and find a matching pair!"],
"maze-prompt": ["用方向键移动小兔子，走到胡萝卜那里", "Use the arrow keys to guide the rabbit to the carrot"],
"maze-done": ["小兔子吃到胡萝卜啦！太棒了！", "The rabbit got the carrot. Well done!"],
"maze-tree": ["哎呀，前面是树，过不去", "Oops, a tree is in the way"],
"quarter-past": ["点十五分", "quarter past"],
"quarter-to": ["点四十五分", "quarter to"],
"which-number": ["哪个数是", "Which number is"],
"what-number": ["这是哪个数？", "What number is this?"],
"tens-ones-q": ["有几个十和几个一？", "How many tens and ones?"],
"tens": ["个十", "tens"],
"ones": ["个一", "ones"],
"and": ["和", "and"],
"shop-buy": ["买一个", "You buy a"],
"shop-and": ["和一个", "and a"],
"shop-costs": ["要", "costs"],
"shop-total": ["一共要多少钱？", "How much altogether?"],
"shop-pay": ["你付了", "You pay with"],
"shop-change": ["找回多少钱？", "How much change do you get?"],
"item-apple": ["苹果", "apple"],
"item-banana": ["香蕉", "banana"],
"item-milk": ["牛奶", "milk"],
"item-bread": ["面包", "bread"],
"item-egg": ["鸡蛋", "egg"],
"item-cake": ["蛋糕", "cake"],
"item-ball": ["皮球", "ball"],
"item-book": ["书", "book"],
"item-pencil": ["铅笔", "pencil"],
"item-sticker": ["贴纸", "sticker"],
"hint-listen-sound": ["听一听这个声音", "Listen to this sound"],
"hint-sound-out": ["一个一个音慢慢拼", "Say each sound slowly"],
"hint-count-slow": ["用手指一个一个慢慢数", "Count them slowly, one by one"],
"hint-count-on": ["从大数开始，往后数", "Start with the bigger number and count on"],
"hint-tens-first": ["先看几个十，再看几个一", "Look at the tens first, then the ones"],
"hint-clock-hands": ["短针指着几，就是几点", "The short hand tells the hour"],
"hint-look-diff": ["仔细看，找一找不一样的地方", "Look carefully. What is different?"],
"hint-card-fact": ["想一想刚才卡片里说的话", "Think about what the card told us"],
"hint-take-away": ["把拿走的划掉，再数一数剩下的", "Cross out the ones you take away, then count what is left"],
"hint-shop-total": ["把两个价格加起来", "Add the two prices together"],
"hint-shop-change": ["从价格开始，先数到下一个整十，再一十一十数到你付的钱", "Count up from the price to the next ten first, then in tens to the money you paid"],
"hint-add-tens-ones": ["把两个数拆开：先加几个十，再加几个一", "Split both numbers: add the tens first, then the ones"],
"hint-compare-tens": ["先看十位，十位大的数更大", "Look at the tens first. More tens means bigger"],
"hint-coins-big": ["从最大的硬币开始，一个一个加", "Start with the biggest coin and add them one by one"],
"hint-shape-sides": ["数一数它有几条边", "Count how many sides it has"],
"hint-listen-tens": ["听一听有几个十、几个一", "Listen for the tens and the ones"],
"hint-one-gone": ["帮你去掉一个不对的", "I took away one that is not right"]
};
/*MATHS_PHRASES_END*/
function phraseClip(key,lang){
 var p=MATHS_PHRASES[key];
 if(!p)return null;
 var text=(lang==="zh")?p[0]:p[1];
 if(!text)return null; /* language doesn't need this word (e.g. 个 in EN) */
 return "m-"+key+"-"+lang;
}
/* Number clips: EN 0-20 + tens + hundred; ZH 0-10 + tens + 百,
   composed for larger numbers (coins can reach 200). */
function numClips(n,lang){
 n=Math.max(0,Math.round(n));
 if(lang==="en"){
  if(n<=20||n%10===0&&n<100)return ["num-en-"+n];
  if(n<100)return ["num-en-"+(Math.floor(n/10)*10),"num-en-"+(n%10)];
  var h=Math.floor(n/100),r=n%100;
  var out=["num-en-"+h,"num-en-hundred"];
  if(r)out=out.concat(numClips(r,"en"));
  return out;
 }
 if(n<=10)return ["num-zh-"+n];
 if(n<20)return ["num-zh-10","num-zh-"+(n-10)];
 if(n<100){
  var t=["num-zh-"+(Math.floor(n/10)*10)];
  if(n%10)t.push("num-zh-"+(n%10));
  return t;
 }
 var hh=Math.floor(n/100),rr=n%100;
 var out2=["num-zh-"+hh,"num-zh-bai"];
 if(rr>0&&rr<10)out2.push("num-zh-0");
 if(rr)out2=out2.concat(numClips(rr,"zh"));
 return out2;
}
/* Build a clip sequence from parts: strings are phrase keys,
   {n:5} is a number, arrays are flattened. */
function narrSeq(parts,lang){
 var out=[];
 (parts||[]).forEach(function(p){
  if(p==null)return;
  if(Array.isArray(p)){out=out.concat(narrSeq(p,lang));return;}
  if(typeof p==="object"){out=out.concat(numClips(p.n,lang));return;}
  var c=phraseClip(p,lang);
  if(c)out.push(c);
 });
 return out;
}
/* Narrate assembled parts in the language mode. partsZh/partsEn are
   part lists; textZh/textEn are TTS fallback text if clips fail. */
function narrate(partsZh,partsEn,textZh,textEn){
 var mode=(typeof langMode==="function")?langMode():"both";
 var zh=narrSeq(partsZh,"zh"),en=narrSeq(partsEn||partsZh,"en");
 var seq=mode==="zh"?zh:(mode==="en"?en:en.concat(zh));
 if(!seq.length){speakMode(textZh,textEn);return;}
 playClipSeq(seq,function(){speakMode(textZh,textEn);});
}
function narrateDelay(partsZh,partsEn){
 var mode=(typeof langMode==="function")?langMode():"both";
 var n=narrSeq(partsZh,"zh").length+narrSeq(partsEn||partsZh,"en").length;
 if(mode!=="both")n=Math.ceil(n/2);
 return Math.min(12000,1400+n*780);
}
/* 🔊 replay button row for a question screen */
function replayRow(onReplay){
 var row=el("div","row");
 row.style.justifyContent="center";row.style.margin="0 0 1.2vh";
 row.appendChild(makeBtn("🔊 "+L("再听一次","Hear it again"),"purple small",onReplay));
 return row;
}

/* Wrong-answer hints (v2.3): concrete help instead of only
   "try again". First miss = spoken/visual hint; second miss =
   stronger hint + one wrong option eliminated (dimmed/disabled).
   The answer is never given away on the first miss. */
function hintSpeak(fb,phraseKey,zh,en){
 if(fb)fb.textContent="💡 "+L(zh,en);
 narrate([phraseKey],[phraseKey],zh,en);
}
function eliminateOneWrong(buttons,isCorrectFn,clickedBtn){
 for(var i=0;i<buttons.length;i++){
  var b=buttons[i];
  if(b===clickedBtn||b.disabled||b.classList.contains("wrong")||
     b.classList.contains("eliminated"))continue;
  if(isCorrectFn(b))continue;
  b.disabled=true;
  b.setAttribute("aria-disabled","true");
  b.classList.add("eliminated");
  /* v2.4: disabled options leave D-pad navigation; if the eliminated
     button held focus, move focus to the next enabled option. */
  if(typeof focusedEl!=="undefined"&&focusedEl===b&&
     typeof setFocus==="function"){
   var next=null;
   for(var j=0;j<buttons.length;j++)
    if(!buttons[j].disabled){next=buttons[j];break;}
   if(next)setFocus(next);
  }
  b.style.opacity="0.25";
  b.style.textDecoration="line-through";
  return true;
 }
 return false;
}
