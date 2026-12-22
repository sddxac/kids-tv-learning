"use strict";
/* Maths thinking games: generated locally.
   Language mode helpers L(zh,en) / LB(zh,en) / langMode() come from
   index.html; every use is guarded so this file still works (bilingual
   text, Chinese narration) if they are missing. */
function thinkL(zh,en){
 if(typeof L==="function")return L(zh,en);
 return zh+" "+en;
}
function thinkLB(zh,en){
 if(typeof LB==="function")return LB(zh,en);
 return zh+"<br>"+en;
}
function thinkLang(){
 if(typeof langMode==="function")return langMode();
 return "both";
}
/* Speak a prompt/feedback in the chosen language. In both mode the
   English follows the Chinese; a token stops a stale English line
   talking over feedback or the next question. */
/* Bundled-clip narration (narration.js); text is TTS fallback only. */
function thinkSpeak(zh,en,partsZh,partsEn){
 if(partsZh&&typeof narrate==="function"){narrate(partsZh,partsEn||partsZh,zh,en);return;}
 if(typeof speakMode==="function"){speakMode(zh,en);return;}
 speak(zh,"zh");
}
var THINK_NUM_WORDS=["zero","one","two","three","four","five","six","seven",
 "eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen",
 "sixteen","seventeen","eighteen","nineteen","twenty","twenty-one",
 "twenty-two","twenty-three","twenty-four","twenty-five","twenty-six",
 "twenty-seven","twenty-eight","twenty-nine","thirty"];
function thinkNumLabel(n){
 if(thinkLang()==="zh"||n<0||n>=THINK_NUM_WORDS.length)return ""+n;
 return n+" · "+THINK_NUM_WORDS[n];
}
/* Three numeric options: the answer once plus two near misses. */
function thinkNumOptions(ans,step){
 var cands=[ans+1,ans-1,ans+2,ans-2,ans+3,ans-3];
 if(step&&step>1)cands=[ans+step,ans-step,ans+1,ans-1,ans+2,ans-2];
 var seen={},opts=[ans];
 seen[ans]=true;
 shuffle(cands).forEach(function(c){
  if(opts.length<3&&c>=0&&!seen[c]){seen[c]=true;opts.push(c);}
 });
 var extra=ans+4;
 while(opts.length<3){if(!seen[extra]){seen[extra]=true;opts.push(extra);}extra++;}
 return shuffle(opts).map(function(n){
  return {label:thinkNumLabel(n),value:n};
 });
}
function thinkSideOptions(sameZh){
 return shuffle([
  {label:"👈 "+thinkL("左边","Left"),value:"left"},
  {label:"👉 "+thinkL("右边","Right"),value:"right"},
  {label:"🟰 "+thinkL(sameZh||"一样多","The same"),value:"same"}
 ]);
}
function thinkSideZh(side){return side==="left"?"左边":"右边";}
/* Option read-aloud (v2.2): labels are built per language mode
   ("pink · 粉色" in both mode, one language otherwise), so split them
   back into separate ZH/EN text — never feed the combined label to
   both voices. Where a bundled m-* phrase clip exists (colours,
   shapes, animals/items, categories, positions, numbers) use it via
   setOptionNarr, with the split text as TTS fallback. Also used by
   adventure.js for its thinking steps. */
var THINK_OPT_CLIPS={};
[["colour-pink","粉色","pink"],["colour-blue","蓝色","blue"],
 ["colour-green","绿色","green"],["colour-orange","橙色","orange"],
 ["colour-purple","紫色","purple"],
 ["shape-circle","圆形","circle"],["shape-square","正方形","square"],
 ["shape-triangle","三角形","triangle"],
 ["shape-rectangle","长方形","rectangle"],["shape-star","星形","star"],
 ["shape-heart","心形","heart"],["shape-diamond","菱形","diamond"],
 ["shape-oval","椭圆形","oval"],
 ["animal-bird","小鸟","bird"],["animal-butterfly","蝴蝶","butterfly"],
 ["animal-cat","小猫","cat"],["animal-balloon","气球","balloon"],
 ["animal-dog","小狗","dog"],["animal-star","星星","star"],
 ["animal-fish","小鱼","fish"],["animal-apple","苹果","apple"],
 ["animal-tree","大树","tree"],
 ["item-apple","苹果","apple"],["item-banana","香蕉","banana"],
 ["item-milk","牛奶","milk"],["item-bread","面包","bread"],
 ["item-egg","鸡蛋","egg"],["item-cake","蛋糕","cake"],
 ["item-ball","皮球","ball"],["item-book","书","book"],
 ["item-pencil","铅笔","pencil"],["item-sticker","贴纸","sticker"],
 ["cat-fruit","水果","fruit"],["cat-animals","动物","animals"],
 ["cat-vehicles","交通工具","vehicles"],
 ["cat-vegetables","蔬菜","vegetables"],
 ["cat-instruments","乐器","instruments"],["cat-clothes","衣服","clothes"],
 ["pos-left","左边","left"],["pos-middle","中间","middle"],
 ["pos-right","右边","right"]
].forEach(function(row){
 /* first row for a word wins (animal-apple before item-apple) */
 if(!THINK_OPT_CLIPS[row[1]])THINK_OPT_CLIPS[row[1]]=row;
 if(!THINK_OPT_CLIPS[row[2].toLowerCase()])
  THINK_OPT_CLIPS[row[2].toLowerCase()]=row;
});
function thinkOptionSpeech(btn,label,value){
 if(typeof label!=="string"||typeof setOptionSpeech!=="function")
  return false;
 /* strip leading emoji/symbols ("👈 Left · 左边", "🍎 Fruit · 水果") */
 var clean=label.replace(/^[^A-Za-z0-9\u4e00-\u9fff]+/,"").trim();
 if(!clean)return false;
 var num=(typeof value==="number")?value:
  (/^\d+$/.test(String(value))&&/^\d+/.test(clean)?+value:null);
 if(num!==null&&typeof setOptionNarr==="function"){
  setOptionNarr(btn,[{n:num}],[{n:num}],String(num),
   THINK_NUM_WORDS[num]||String(num));
  return true;
 }
 var zh="",en="",parts=clean.split(" · ");
 if(parts.length===2){en=parts[0].trim();zh=parts[1].trim();}
 else if(/[\u4e00-\u9fff]/.test(clean))zh=clean;
 else en=clean;
 var row=THINK_OPT_CLIPS[zh]||THINK_OPT_CLIPS[en.toLowerCase()];
 if(row&&typeof setOptionNarr==="function"){
  setOptionNarr(btn,[row[0]],[row[0]],row[1],row[2]);
  return true;
 }
 if(zh||en){setOptionSpeech(btn,zh,en);return true;}
 return false;
}

function thinkSideEn(side){return side==="left"?"the left side":"the right side";}
function thinkRepeat(emoji,n,perRow){
 var out="";
 for(var i=0;i<n;i++){
  if(i>0&&perRow&&i%perRow===0)out+="<br>";
  out+=emoji;
 }
 return out;
}
function thinkPanel(inner,label,extra){
 return '<div style="display:inline-block;vertical-align:top;width:37vw;'+
  'background:rgba(255,255,255,.16);border-radius:2vw;padding:2vh 1vw;'+
  'margin:0 .6vw;'+(extra||"")+'">'+
  '<div style="font-size:3.2vw;line-height:1.45;letter-spacing:.3vw;min-height:9vh">'+inner+"</div>"+
  '<div style="font-size:1.7vw;margin-top:1vh">'+label+"</div></div>";
}
function thinkCell(content,bg){
 return '<span style="display:inline-block;width:10.5vw;height:11vh;'+
  'line-height:11vh;font-size:4.2vw;vertical-align:top;margin:.3vw;'+
  'border-radius:1.2vw;background:'+(bg||"rgba(255,255,255,.14)")+'">'+content+"</span>";
}

var THINK_GAMES=[
 ["🔁","找规律","Patterns","下一个是什么？","What comes next?","#8b5cf6","pattern"],
 ["🔢","数字接龙","Number Sequences","缺了哪个数？","Which number is missing?","#3d8bfd","seq"],
 ["🤝","凑十朋友","Number Bonds","几和几凑成10？","What makes 10?","#2fbf71","bonds"],
 ["⚖️","哪边多","More or Fewer","数一数比一比","Count and compare","#ff8c42","compare"],
 ["🔺","数图形","Count the Shapes","有几个三角形？","How many triangles?","#ef5da8","shapecount"],
 ["🧭","位置游戏","Positions","左、右、上、下","Left, right, above, below","#06b6d4","position"],
 ["🧩","图案拼图","Pattern Grid","右下角放什么？","What goes in the corner?","#8b5cf6","matrix"],
 ["🏋️","哪边重","Heavier Side","天平往哪边倒？","Which side goes down?","#e8590c","balance"],
 ["📏","比大小","Biggest and Longest","最大、最长的是谁？","Biggest or longest?","#0ca678","order"],
 ["🕵️","找不同","Odd One Out","哪个不一样？","Which one is different?","#ef5da8","odd"],
 ["🧺","分一分","Sorting","它属于哪一类？","Which group is it in?","#2fbf71","sort"],
 ["🪞","镜子游戏","Mirror","镜子里是什么样？","What does the mirror show?","#06b6d4","mirror"],
 ["🃏","记忆翻牌","Memory","找到相同的一对","Find the matching pairs","#ff8c42","memory"],
 ["🐰","小兔子迷宫","Maze","用方向键送小兔子回家","Guide the rabbit home","#3d8bfd","maze"]
];
function buildThinkingMenu(scr){
 topBar(scr,"🧠 "+thinkL("数学思维","Thinking"));
 scr.appendChild(el("p","subtitle",
  thinkL("动动小脑筋，越想越聪明！","Use your brain and get smarter!")));
 var grid=el("div","grid");
 THINK_GAMES.forEach(function(g){
  var b=el("button","menu-tile focusable");
  /* 5 tiles per row x 3 rows: 5*17.6+4*1.2=92.8vw wide,
     3*24vh plus gaps and header fits the 16:9 screen. */
  b.style.background=g[5];b.style.width="17.6vw";b.style.height="24vh";
  b.innerHTML='<div class="icon" style="font-size:3.1vw">'+g[0]+'</div>'+
   '<div class="name" style="font-size:1.5vw">'+thinkL(g[1],g[2])+'</div>'+
   '<div class="desc" style="font-size:1.05vw">'+thinkL(g[3],g[4])+"</div>";
  b.addEventListener("click",function(){
   sndPop();
   if(g[6]==="memory")go("think-memory",function(s){buildMemory(s,6);});
   else if(g[6]==="maze")go("think-maze",function(s){buildMaze(s,1);});
   else go("think-"+g[6],function(s){buildThinkGame(s,g[6],0,0);});
  });
  grid.appendChild(b);
 });
 scr.appendChild(grid);
}

/* Every question returns:
   {html (visual only), promptZh, promptEn, ans, options,
    say, sayEn, explain, explainEn}
   options holds ans exactly once, with no duplicate values. */
function thinkQuestion(kind,round){
 round=round||0;
 if(kind==="pattern"){
  var pair=pick([["🔴","🔵"],["🍎","🍌"],["⭐","🌙"],["🐶","🐱"],
   ["🟦","🟨"],["🌸","🌻"],["🍓","🍇"],["🚗","🚌"]]);
  var seq=[],ans,unit;
  if(round>=5&&rand(2)===0){
   var tri=pick([["🔴","🔵","🟡"],["⭐","🌙","☀️"],["🍎","🍌","🍇"],
    ["🐶","🐱","🐰"],["🟦","🟨","🟩"]]);
   seq=[tri[0],tri[1],tri[2],tri[0],tri[1]];ans=tri[2];unit=tri;
  }else{
   var type=rand(3);
   if(type===0){seq=[pair[0],pair[1],pair[0],pair[1],pair[0]];ans=pair[1];}
   else if(type===1){seq=[pair[0],pair[0],pair[1],pair[0],pair[0]];ans=pair[1];}
   else{seq=[pair[0],pair[1],pair[1],pair[0],pair[1]];ans=pair[1];}
   var third=pick(["💚","🔶","🎈","🍇","⭐","🌸"].filter(function(x){
    return pair.indexOf(x)<0;
   }));
   unit=[pair[0],pair[1],third];
  }
  return {html:'<div class="objects">'+seq.join(" ")+' ❓</div>',
   promptZh:"下一个是什么？",promptEn:"What comes next?",
   ans:ans,options:shuffle(unit.slice()),
   say:"找规律，下一个是什么？",
   sayEn:"Look at the pattern. What comes next?",
   explain:"它们是按顺序轮流出现的，所以下一个是这个。",
   explainEn:"They take turns in order, so this one comes next.",
   narr:["pattern-next"],explainNarr:["pattern-explain"]};
 }
 if(kind==="seq"){
  var step,start,dir=1;
  if(round<2){step=1;start=1+rand(6);}
  else if(round<4){step=2;start=1+rand(8);}
  else if(round<6){
   if(rand(2)===0){step=3;start=1+rand(10);}
   else{dir=-1;step=1+rand(2);start=12+rand(8);}
  }else{
   var pickType=rand(3);
   if(pickType===0){step=5;start=5*(1+rand(3));}
   else if(pickType===1){step=3;start=15+rand(15);}
   else{dir=-1;step=2+rand(2);start=4*step+2+rand(15);}
  }
  var missing=(rand(4)===0)?4:1+rand(3);
  var values=[],boxes="",i,v;
  for(i=0;i<5;i++){
   v=start+dir*step*i;values.push(v);
   boxes+='<span style="display:inline-block;min-width:8vw;padding:1vh 1vw;'+
    'margin:0 .4vw;border-radius:1.2vw;background:'+
    (i===missing?"#ffd166":"#fff")+';color:#27408f">'+
    (i===missing?"❓":v)+"</span>";
  }
  var seqAns=values[missing];
  return {html:'<div style="font-size:3.6vw;font-weight:bold">'+boxes+"</div>",
   promptZh:"缺了哪个数？",promptEn:"What number is missing?",
   ans:seqAns,options:thinkNumOptions(seqAns,step),
   say:"数一数，缺了哪个数？",
   sayEn:"Count along. What number is missing?",
   explain:(dir>0?"每次加":"每次减")+step+"，所以缺的是"+seqAns+"。",
   explainEn:"It goes "+(dir>0?"up":"down")+" by "+step+
    " each time, so the missing number is "+seqAns+".",
   narr:["seq-missing"],
   explainNarr:[dir>0?"seq-up":"seq-down",{n:step},"seq-so",{n:seqAns}]};
 }
 if(kind==="bonds"){
  var total=round<4?10:20;
  var a;
  if(total===10)a=2+rand(7);
  else if(round<6)a=6+rand(9);
  else a=3+rand(15);
  var bondAns=total-a;
  var askFirst=rand(2)===0;
  var equation=askFirst?("❓ + "+a+" = "+total):(a+" + ❓ = "+total);
  var perRow=total/2,frame="";
  for(var j=0;j<total;j++){
   if(j>0&&j%perRow===0)frame+="<br>";
   frame+='<span style="display:inline-block;width:'+(total===10?"4.4vw":"3.2vw")+
    ';height:'+(total===10?"7vh":"5.6vh")+';line-height:'+(total===10?"7vh":"5.6vh")+
    ';margin:.25vw;border-radius:.8vw;font-size:2vw;color:#27408f;background:'+
    (j<a?"#ffd166":"rgba(255,255,255,.2)")+'">'+(j<a?"●":"·")+"</span>";
  }
  return {html:'<div style="font-size:4.2vw;font-weight:bold">'+equation+"</div>"+
    '<div style="margin-top:1.6vh">'+frame+"</div>",
   promptZh:a+"加几等于"+total+"？",
   promptEn:a+" plus what makes "+total+"?",
   ans:bondAns,options:thinkNumOptions(bondAns,0),
   say:a+"加几等于"+total+"？",
   sayEn:a+" plus what makes "+total+"?",
   explain:a+"+"+bondAns+"="+total+"，合起来正好是"+total+"。",
   explainEn:a+" plus "+bondAns+" makes "+total+".",
   narr:[{n:a},"plus-what",{n:total}],
   explainNarr:[{n:a},"plus",{n:bondAns},"equals",{n:total}]};
 }
 if(kind==="compare"){
  var thing=pick([["🍎","苹果","apples","obj-apples"],["🍓","草莓","strawberries","obj-strawberries"],
   ["⭐","星星","stars","obj-stars"],["🎈","气球","balloons","obj-balloons"],["🐠","小鱼","fish","obj-fish"],
   ["🍪","饼干","cookies","obj-cookies"]]);
  var base,diff;
  if(round<2){base=3+rand(3);diff=2+rand(2);}
  else if(round<4){base=4+rand(4);diff=2;}
  else if(round<6){base=5+rand(5);diff=1+rand(2);}
  else{base=6+rand(5);diff=1;}
  var equal=round>=6&&rand(3)===0;
  var bigSide=rand(2)===0?"left":"right";
  var leftN=equal?base:(bigSide==="left"?base+diff:base);
  var rightN=equal?base:(bigSide==="right"?base+diff:base);
  var askMore=rand(2)===0;
  var cmpAns=equal?"same":(askMore?bigSide:(bigSide==="left"?"right":"left"));
  var cmpExplain,cmpExplainEn;
  if(equal){
   cmpExplain="两边都是"+base+"个，一样多。";
   cmpExplainEn="Both sides have "+base+", so they are the same.";
  }else{
   cmpExplain="左边有"+leftN+"个，右边有"+rightN+"个，"+
    thinkSideZh(cmpAns)+(askMore?"更多。":"更少。");
   cmpExplainEn="The left has "+leftN+" and the right has "+rightN+
    ", so "+thinkSideEn(cmpAns)+" has "+(askMore?"more.":"fewer.");
  }
  return {html:thinkPanel(thinkRepeat(thing[0],leftN,5),thinkL("左边","Left"))+
    thinkPanel(thinkRepeat(thing[0],rightN,5),thinkL("右边","Right")),
   promptZh:"哪边"+thing[1]+(askMore?"更多":"更少")+"？",
   promptEn:"Which side has "+(askMore?"more":"fewer")+" "+thing[2]+"?",
   ans:cmpAns,options:thinkSideOptions(),
   say:"数一数，哪边"+thing[1]+(askMore?"更多":"更少")+"？",
   sayEn:"Count them. Which side has "+(askMore?"more":"fewer")+" "+thing[2]+"?",
   explain:cmpExplain,explainEn:cmpExplainEn,
   narrZh:["count-them","which-side",thing[3],askMore?"more":"fewer"],
   narrEn:["count-them","which-side",askMore?"more":"fewer",thing[3]],
   explainNarr:equal?["both-same",{n:base},"same-count"]:
    ["left-has",{n:leftN},"ge","right-has",{n:rightN},"ge",
     "side-"+cmpAns+"-"+(askMore?"more":"fewer")]};
 }
 if(kind==="shapecount"){
  var shapes=[["🔺","三角形","triangles","shapes-triangles"],["🟦","正方形","squares","shapes-squares"],
   ["🔴","圆形","circles","shapes-circles"],["⭐","星星","stars","shapes-stars"],["🔷","菱形","diamonds","shapes-diamonds"]];
  var target=pick(shapes);
  var others=shapes.filter(function(s){return s[0]!==target[0];});
  var rows=round<3?2:3,cells=rows*5,k;
  if(round<2)k=3+rand(3);
  else if(round<5)k=4+rand(4);
  else k=5+rand(5);
  var bag=[],m;
  for(m=0;m<k;m++)bag.push(target[0]);
  while(bag.length<cells)bag.push(pick(others)[0]);
  bag=shuffle(bag);
  var gridHtml="";
  bag.forEach(function(s,idx){
   if(idx>0&&idx%5===0)gridHtml+="<br>";
   gridHtml+='<span style="display:inline-block;width:7.5vw;height:9.5vh;'+
    'line-height:9.5vh;font-size:3.6vw;vertical-align:top;margin:.3vw;'+
    'border-radius:1vw;background:rgba(255,255,255,.14)">'+s+"</span>";
  });
  return {html:"<div>"+gridHtml+"</div>",
   promptZh:"数一数，有几个"+target[1]+"？",
   promptEn:"Count the "+target[2]+". How many are there?",
   ans:k,options:thinkNumOptions(k,0),
   say:"数一数，有几个"+target[1]+"？",
   sayEn:"Count the "+target[2]+". How many are there?",
   explain:"一共有"+k+"个"+target[1]+"。",
   explainEn:"There are "+k+" "+target[2]+".",
   narrZh:["count-shapes",target[3]],
   narrEn:["count-shapes",target[3],"how-many-there"],
   explainNarrZh:["total-is",{n:k},"ge",target[3]],
   explainNarrEn:["total-is",{n:k},target[3]]};
 }
 if(kind==="position"){
  var scenes=[["🐦","小鸟","bird","🌳","大树","tree","animal-bird","place-tree"],
   ["🦋","蝴蝶","butterfly","🌸","花","flower","animal-butterfly","place-flower"],
   ["🐱","小猫","cat","🏠","房子","house","animal-cat","place-house"],
   ["🎈","气球","balloon","🏠","房子","house","animal-balloon","place-house"],
   ["🐶","小狗","dog","🌳","大树","tree","animal-dog","place-tree"],
   ["⭐","星星","star","🌙","月亮","moon","animal-star","place-moon"]];
  var sc=pick(scenes);
  var dirs=[["left","左边","left","⬅",3],["right","右边","right","➡",5],
   ["above","上面","above","⬆",1],["below","下面","below","⬇",7]];
  var d=pick(dirs);
  var decoyCell=-1,decoy="";
  if(round>=4){
   var free=[0,1,2,3,5,6,7,8].filter(function(c){return c!==d[4];});
   decoyCell=pick(free);
   decoy=pick(["🍎","🌻","🐰","🚗","🍓"].filter(function(x){
    return x!==sc[0]&&x!==sc[3];
   }));
  }
  var posHtml="",cell;
  for(cell=0;cell<9;cell++){
   if(cell>0&&cell%3===0)posHtml+="<br>";
   var content="·";
   if(cell===4)content=sc[3];
   else if(cell===d[4])content=sc[0];
   else if(cell===decoyCell)content=decoy;
   posHtml+=thinkCell(content,cell===4?"rgba(255,209,102,.35)":null);
  }
  var enPhrase=d[0]==="left"?"on the left of the":
   d[0]==="right"?"on the right of the":d[0]+" the";
  return {html:"<div>"+posHtml+"</div>",
   promptZh:sc[1]+"在"+sc[4]+"的哪一边？",
   promptEn:"Is the "+sc[2]+" left, right, above or below the "+sc[5]+"?",
   ans:d[0],
   options:shuffle(dirs.map(function(x){
    return {label:x[3]+" "+thinkL(x[1],x[2]),value:x[0]};
   })),
   say:sc[1]+"在"+sc[4]+"的哪一边？",
   sayEn:"Where is the "+sc[2]+"?",
   explain:sc[1]+"在"+sc[4]+"的"+d[1]+"。",
   explainEn:"The "+sc[2]+" is "+enPhrase+" "+sc[5]+".",
   narrZh:[sc[6],"is-at",sc[7],"de","where-is"],
   narrEn:["where-is",sc[6]],
   explainNarrZh:[sc[6],"is-at",sc[7],"de","dir-"+d[0]],
   explainNarrEn:["the",sc[6],"is-at","dir-"+d[0],sc[7]]};
 }
 if(kind==="matrix"){
  var set=pick([["🔴","🔵","🟡"],["⭐","🌙","☀️"],["🍎","🍌","🍇"],
   ["🐶","🐱","🐰"],["🟦","🟨","🟩"],["🌸","🌻","🌷"]]);
  var mType=round<3?rand(2):rand(3);
  var gridCells,matAns,matExplain,matExplainEn;
  if(mType===0){
   gridCells=[set[0],set[1],set[2],set[1],set[2],set[0],set[2],set[0],null];
   matAns=set[1];
   matExplain="每一行都有这三个图案，缺的就是它。";
   matExplainEn="Every row has the same three pictures, so this one is missing.";
  }else if(mType===1){
   gridCells=[set[0],set[1],set[0],set[1],set[0],set[1],set[0],set[1],null];
   matAns=set[0];
   matExplain="两个图案轮流出现，所以右下角是它。";
   matExplainEn="The two pictures take turns, so this one goes in the corner.";
  }else{
   gridCells=[set[0],set[1],set[2],set[0],set[1],set[2],set[0],set[1],null];
   matAns=set[2];
   matExplain="每一列的图案都一样，所以右下角是它。";
   matExplainEn="Each column stays the same, so this one goes in the corner.";
  }
  var matHtml="";
  gridCells.forEach(function(s,idx){
   if(idx>0&&idx%3===0)matHtml+="<br>";
   matHtml+=thinkCell(s===null?"❓":s,s===null?"#ffd166":null);
  });
  return {html:"<div>"+matHtml+"</div>",
   promptZh:"右下角应该放什么？",
   promptEn:"What goes in the bottom right corner?",
   ans:matAns,options:shuffle(set.slice()),
   say:"右下角应该放什么？",
   sayEn:"What goes in the bottom right corner?",
   explain:matExplain,explainEn:matExplainEn,
   narr:["matrix-prompt"],
   explainNarr:["matrix-explain-"+(mType===0?"rows":mType===1?"turns":"cols")]};
 }
 if(kind==="balance"){
  var heavySide=rand(2)===0?"left":"right";
  var leftInner,rightInner,balExplain,balExplainEn,balNarrZh,balNarrEn;
  if(round<4){
   var item=pick([["🍎","苹果","apples","obj-apples"],["🧱","砖头","bricks","obj-bricks"],
    ["🍊","橘子","oranges","obj-oranges"],["📚","书","books","obj-books"]]);
   var small=2+rand(3),big=small+1+rand(2);
   var leftCount=heavySide==="left"?big:small;
   var rightCount=heavySide==="right"?big:small;
   leftInner=thinkRepeat(item[0],leftCount,5);
   rightInner=thinkRepeat(item[0],rightCount,5);
   balExplain="左边有"+leftCount+"个"+item[1]+"，右边有"+rightCount+
    "个，"+thinkSideZh(heavySide)+"更重。";
   balExplainEn="The left has "+leftCount+" "+item[2]+" and the right has "+
    rightCount+", so "+thinkSideEn(heavySide)+" is heavier.";
   balNarrZh=["left-has",{n:leftCount},"ge",item[3],"right-has",{n:rightCount},"ge",item[3],"side-"+heavySide+"-heavier"];
   balNarrEn=["left-has",{n:leftCount},item[3],"right-has",{n:rightCount},item[3],"side-"+heavySide+"-heavier"];
  }else{
   var heavy=pick([["🐘","大象","An elephant",1,"heavy-elephant"],["🚗","汽车","A car",1,"heavy-car"],
    ["🪨","石头","Rocks",2,"heavy-rocks"],["🧱","砖头","Bricks",2,"heavy-bricks"]]);
   var light=pick([["🎈","气球","balloons",4,"light-balloons"],["🪶","羽毛","feathers",4,"light-feathers"],
    ["🍃","树叶","leaves",4,"light-leaves"],["🫧","泡泡","bubbles",4,"light-bubbles"]]);
   var heavyInner=thinkRepeat(heavy[0],heavy[3],5);
   var lightInner=thinkRepeat(light[0],light[3],5);
   leftInner=heavySide==="left"?heavyInner:lightInner;
   rightInner=heavySide==="right"?heavyInner:lightInner;
   balExplain=heavy[1]+"比"+light[1]+"重得多，所以"+
    thinkSideZh(heavySide)+"更重。";
   balExplainEn=heavy[2]+" "+(heavy[3]>1?"are":"is")+
    " much heavier than "+light[2]+", so "+thinkSideEn(heavySide)+
    " is heavier.";
   balNarrZh=[heavy[4],light[4],"much-heavier-so","side-"+heavySide+"-heavier"];
   balNarrEn=[heavy[4],light[4],"side-"+heavySide+"-heavier"];
  }
  var tilt=heavySide==="right"?"4deg":"-4deg";
  var balHtml='<div style="font-size:4.5vw;line-height:1.1">⚖️</div>'+
   '<div style="width:68vw;height:1.2vh;margin:0 auto 1vh;background:#ffd166;'+
   'border-radius:1vh;transform:rotate('+tilt+')"></div>'+
   thinkPanel(leftInner,thinkL("左边","Left"),
    heavySide==="left"?"margin-top:4.5vh":"")+
   thinkPanel(rightInner,thinkL("右边","Right"),
    heavySide==="right"?"margin-top:4.5vh":"");
  return {html:balHtml,
   promptZh:"哪边更重？",promptEn:"Which side is heavier?",
   ans:heavySide,options:thinkSideOptions("一样重"),
   say:"看天平，哪边更重？",
   sayEn:"Look at the scales. Which side is heavier?",
   explain:balExplain,explainEn:balExplainEn,
   narr:["balance-prompt"],explainNarrZh:balNarrZh,explainNarrEn:balNarrEn};
 }
 if(kind==="order"){
  var askMiddle=round>=6;
  if(round<4||(askMiddle&&rand(2)===0)){
   var animal=pick([["🐶","小狗","dog","animal-dog"],["🐱","小猫","cat","animal-cat"],
    ["🌳","大树","tree","animal-tree"],["🍎","苹果","apple","animal-apple"],["🐠","小鱼","fish","animal-fish"],
    ["🎈","气球","balloon","animal-balloon"]]);
   var sizes=shuffle([2.4,3.8,5.4]);
   var askBig=rand(2)===0;
   var wanted=askMiddle?3.8:(askBig?5.4:2.4);
   var posNames=[["左边","left"],["中间","middle"],["右边","right"]];
   var ordPos=sizes.indexOf(wanted);
   var ordHtml="";
   sizes.forEach(function(sz,idx){
    ordHtml+='<div style="display:inline-flex;flex-direction:column;'+
     'align-items:center;justify-content:center;vertical-align:top;'+
     'width:25vw;height:27vh;margin:0 .6vw;border-radius:2vw;'+
     'background:rgba(255,255,255,.16)">'+
     '<div style="font-size:'+sz+'vw;line-height:1.25">'+animal[0]+"</div>"+
     '<div style="font-size:1.7vw;margin-top:1vh">'+
     thinkL(posNames[idx][0],posNames[idx][1])+"</div></div>";
   });
   var whatZh=askMiddle?"中间大小的":(askBig?"最大的":"最小的");
   var whatEn=askMiddle?"middle-sized":(askBig?"biggest":"smallest");
   var whatKey=askMiddle?"middle-sized":(askBig?"biggest":"smallest");
   return {html:ordHtml,
    promptZh:"哪个"+animal[1]+"是"+whatZh+"？",
    promptEn:"Which "+animal[2]+" is the "+whatEn+"?",
    ans:""+ordPos,
    options:shuffle(posNames.map(function(p,idx){
     return {label:thinkL(p[0],p[1]),value:""+idx};
    })),
    say:"哪个"+animal[1]+"是"+whatZh+"？",
    sayEn:"Which "+animal[2]+" is the "+whatEn+"?",
    explain:posNames[ordPos][0]+"的"+animal[1]+"是"+whatZh+"。",
    explainEn:"The "+animal[2]+" on the "+posNames[ordPos][1]+
     " is the "+whatEn+".",
    narr:["which",animal[3],"is-the",whatKey],
    explainNarrZh:["pos-"+posNames[ordPos][1],"on-the",animal[3],"is-the",whatKey],
    explainNarrEn:["the",animal[3],"on-the","pos-"+posNames[ordPos][1],"is-the",whatKey]};
  }
  var colours=sample([["#ef5da8","粉色","pink","colour-pink"],["#3d8bfd","蓝色","blue","colour-blue"],
   ["#2fbf71","绿色","green","colour-green"],["#ff8c42","橙色","orange","colour-orange"],
   ["#8b5cf6","紫色","purple","colour-purple"]],3);
  var lengths=shuffle([34,52,70]);
  var askLong=rand(2)===0;
  var wantedLen=askMiddle?52:(askLong?70:34);
  var barIdx=lengths.indexOf(wantedLen);
  var barHtml="";
  colours.forEach(function(c,idx){
   barHtml+='<div style="width:'+lengths[idx]+'vw;height:6.5vh;'+
    'line-height:6.5vh;margin:1.6vh 0 1.6vh 10vw;border-radius:3vh;'+
    'background:'+c[0]+';color:#fff;font-size:2vw;text-align:left;'+
    'padding-left:2.5vw">'+thinkL(c[1],c[2])+"</div>";
  });
  var lenZh=askMiddle?"中间长的":(askLong?"最长的":"最短的");
  var lenEn=askMiddle?"middle-length":(askLong?"longest":"shortest");
  var lenKey=lenEn;
  return {html:barHtml,
   promptZh:"哪一条是"+lenZh+"？",
   promptEn:"Which bar is the "+lenEn+"?",
   ans:colours[barIdx][1],
   options:shuffle(colours.map(function(c){
    return {label:thinkL(c[1],c[2]),value:c[1]};
   })),
   say:"哪一条是"+lenZh+"？",
   sayEn:"Which bar is the "+lenEn+"?",
   explain:colours[barIdx][1]+"的那条是"+lenZh+"。",
   explainEn:"The "+colours[barIdx][2]+" bar is the "+lenEn+".",
   narr:["which-bar",lenKey],
   explainNarrZh:[colours[barIdx][3],"bar-is",lenKey],
   explainNarrEn:["the",colours[barIdx][3],"bar-is",lenKey]};
 }
 if(kind==="odd"){
  var groups=[
   {items:["🍎","🍌","🍓","🍇"],odd:"🚗",
    why:"其他都是水果",whyEn:"The others are all fruit.",whyKey:"odd-birds",whyKey:"odd-food",whyKey:"odd-sky",whyKey:"odd-balls",whyKey:"odd-clothes",whyKey:"odd-flowers",whyKey:"odd-circles",whyKey:"odd-ground",whyKey:"odd-land",whyKey:"odd-fruit"},
   {items:["🐶","🐱","🐰","🐷"],odd:"🐠",
    why:"其他都住在陆地上",whyEn:"The others all live on land."},
   {items:["🚗","🚌","🚲","🚂"],odd:"✈️",
    why:"其他都在地上跑",whyEn:"The others all travel on the ground."},
   {items:["🔴","🟠","🟡","🟢"],odd:"⭐",
    why:"其他都是圆形",whyEn:"The others are all circles."},
   {items:["🌸","🌻","🌷","🌹"],odd:"🌳",
    why:"其他都是花",whyEn:"The others are all flowers."},
   {items:["👕","👖","👗","🧦"],odd:"🍞",
    why:"其他都是衣服",whyEn:"The others are all clothes."},
   {items:["⚽","🏀","🎾","🏐"],odd:"🎲",
    why:"其他都是球",whyEn:"The others are all balls."},
   {items:["☀️","🌙","⭐","☁️"],odd:"🏠",
    why:"其他都在天上",whyEn:"The others are all in the sky."},
   {items:["🍕","🍔","🍟","🌭"],odd:"🧦",
    why:"其他都是食物",whyEn:"The others are all food."},
   {items:["🐦","🦉","🦜","🦅"],odd:"🐠",
    why:"其他都是鸟，会飞",whyEn:"The others are all birds that fly."}
  ];
  var g=pick(groups);
  return {html:'<div style="font-size:4.5vw">👀</div>',
   promptZh:"哪个不一样？",promptEn:"Which one is different?",
   ans:g.odd,options:shuffle(sample(g.items,3).concat([g.odd])),
   say:"哪个不一样？",sayEn:"Which one is different?",
   explain:g.why+"。",explainEn:g.whyEn,
   narr:["odd-prompt"],explainNarr:[g.whyKey]};
 }
 if(kind==="sort"){
  var cats=[
   {name:"水果",nameEn:"Fruit",icon:"🍎",key:"cat-fruit",items:["🍌","🍓","🍇","🍊","🍐"]},
   {name:"动物",nameEn:"Animals",icon:"🐶",key:"cat-animals",items:["🐱","🐰","🦁","🐷","🦉"]},
   {name:"交通工具",nameEn:"Vehicles",icon:"🚗",key:"cat-vehicles",items:["🚌","✈️","🚂","🚢","🚲"]},
   {name:"蔬菜",nameEn:"Vegetables",icon:"🥕",key:"cat-vegetables",items:["🥦","🍆","🌽","🥒","🧅"]},
   {name:"乐器",nameEn:"Instruments",icon:"🎹",key:"cat-instruments",items:["🎸","🎺","🥁","🎻","🪈"]},
   {name:"衣服",nameEn:"Clothes",icon:"👕",key:"cat-clothes",items:["👖","👗","🧦","🧢","👟"]}
  ];
  var c=pick(cats),item=pick(c.items);
  var others2=sample(cats.filter(function(x){return x.name!==c.name;}),2);
  var sortOpts=shuffle([c].concat(others2)).map(function(x){
   return {label:x.icon+" "+thinkL(x.name,x.nameEn),value:x.name};
  });
  return {html:'<div style="font-size:7vw;line-height:1.25">'+item+"</div>",
   promptZh:"它属于哪一类？",promptEn:"Which group does it belong to?",
   ans:c.name,options:sortOpts,
   say:"它属于哪一类？",sayEn:"Which group does it belong to?",
   explain:"它属于"+c.name+"这一类。",
   explainEn:"It belongs with the "+c.nameEn.toLowerCase()+".",
   narr:["sort-prompt"],
   explainNarrZh:["sort-belongs",c.key,"sort-group"],
   explainNarrEn:["sort-belongs",c.key]};
 }
 /* mirror */
 var mirrorScenes=round>=4?[
   {left:"🐰🌳⭐",right:"⭐🌳🐰"},
   {left:"🍎🐶🎈",right:"🎈🐶🍎"},
   {left:"🚗🌻🌙",right:"🌙🌻🚗"},
   {left:"⭐🏠🌸",right:"🌸🏠⭐"}
  ]:[
   {left:"🐰🌳",right:"🌳🐰"},
   {left:"⭐🏠",right:"🏠⭐"},
   {left:"🚗🌻",right:"🌻🚗"},
   {left:"🍎🐶",right:"🐶🍎"},
   {left:"🎈🐱",right:"🐱🎈"},
   {left:"🍓🦋",right:"🦋🍓"}
  ];
 var msc=pick(mirrorScenes);
 var rainbow=round>=4?"🌈🌈🌈":"🌈🌈";
 return {html:'<div class="objects">'+msc.left+' 🪞 ❓</div>',
  promptZh:"镜子里看到的是什么样？左右会交换哦",
  promptEn:"What does it look like in the mirror? Left and right swap!",
  ans:msc.right,options:shuffle([msc.right,msc.left,rainbow]),
  say:"镜子里看到的是什么样？左右会交换哦。",
  sayEn:"What does it look like in the mirror? Left and right swap!",
  explain:"镜子里左右会交换位置。",
  explainEn:"In a mirror, left and right swap places.",
  narr:["mirror-prompt"],explainNarr:["mirror-explain"]};
}

function buildThinkGame(scr,kind,round,score){
 var total=5;
 var game=THINK_GAMES.filter(function(g){return g[6]===kind;})[0];
 var title=game[0]+" "+thinkL(game[1],game[2]);
 if(round>=total){
  topBar(scr,title);
  var c=el("div","center grow");
  c.innerHTML='<div class="big-emoji">🧠✨</div><div class="question">'+
   thinkLB("小脑筋转得真快！答对 "+score+" / "+total,
    "Great thinking! You got "+score+" / "+total)+"</div>";
  var row=el("div","row");
  row.appendChild(makeBtn(thinkL("再玩一次","Play again"),"green",
   function(){showScreen("think-"+kind,function(s){buildThinkGame(s,kind,0,0);});}));
  row.appendChild(makeBtn(thinkL("换个游戏","Another game"),"blue",
   function(){goBack();}));
  c.appendChild(row);scr.appendChild(c);
  celebrate(Math.max(1,score),"","think-"+kind);
  thinkSpeak("小脑筋转得真快！你答对了"+score+"题",
   "Great thinking! You got "+score+" right!",
   ["great-thinking","you-got",{n:score},"right-answers"]);
  return;
 }
 gameHeader(scr,title,round,total,score);
 var q=thinkQuestion(kind,round);
 var qDiv=el("div","question",q.html+
  '<div style="font-size:2.6vw;margin-top:1.4vh">'+
  thinkLB(q.promptZh,q.promptEn)+"</div>");
 scr.appendChild(qDiv);
 function sayQuestion(){
  thinkSpeak(q.say,q.sayEn,q.narrZh||q.narr,q.narrEn||q.narr);
 }
 scr.appendChild(replayRow(sayQuestion));
 var row2=el("div","row");row2.style.justifyContent="center";
 var fb=el("div","feedback","");var answered=false,tried=false,misses=0,optBtns=[];
 q.options.forEach(function(o){
  var isObj=(typeof o==="object");
  var label=isObj?o.label:o;
  var b=el("button","option focusable",esc(label));
  if(String(label).length>16)b.style.fontSize="1.8vw";
  else if(String(label).length>10)b.style.fontSize="2.1vw";
  var value=isObj?o.value:o;
  b.dataset.value=String(value);optBtns.push(b);
  thinkOptionSpeech(b,label,value);
  b.addEventListener("click",function(){
   if(answered)return;
   if(!tried){tried=true;recordResult("think:"+kind,String(value)===String(q.ans));}
   if(String(value)===String(q.ans)){
    answered=true;b.classList.add("correct");sndCorrect();mascotReact("cheer");addStars(1,"think-"+kind);
    fb.innerHTML="🎉 "+thinkLB("答对啦！"+(q.explain||""),
     "Well done! "+(q.explainEn||""));
    var eZh=["correct"].concat(q.explainNarrZh||q.explainNarr||[]);
    var eEn=["correct"].concat(q.explainNarrEn||q.explainNarr||[]);
    thinkSpeak("答对啦！"+(q.explain||""),
     "Well done! "+(q.explainEn||""),eZh,eEn);
    var delay=(typeof narrateDelay==="function")?narrateDelay(eZh,eEn):4600;
    advanceLater(function(){
     showScreen("think-"+kind,function(s){
      buildThinkGame(s,kind,round+1,score+1);
     });
    },delay);
   }else{
    b.classList.add("wrong");sndWrong();mascotReact("think");
    misses++;
    if(misses>=2)eliminateOneWrong(optBtns,function(x){
     return x.dataset.value===String(q.ans);},b);
    qDiv.style.outline=".5vw solid #ffd166";
    qDiv.classList.add("hint-demo");
    hintSpeak(fb,"hint-look-diff","仔细看，找一找不一样的地方",
     "Look carefully. What is different?");
   }
  });
  row2.appendChild(b);
 });
 scr.appendChild(row2);scr.appendChild(fb);
 setTimeout(sayQuestion,450);
}

/* memory match: 4, 6 or 8 pairs */
function buildMemory(scr,pairs){
 pairs=pairs||6;
 topBar(scr,"🃏 "+thinkL("记忆翻牌","Memory"));
 scr.appendChild(el("p","subtitle",thinkL(
  "翻开两张牌，找到相同的一对！用方向键移动，确认键翻牌。",
  "Turn over two cards and find a matching pair!")));
 var choice=el("div","row");choice.style.justifyContent="center";
 [4,6,8].forEach(function(n){
  choice.appendChild(makeBtn(
   thinkL(n+" 对",n+" pairs"),n===pairs?"green":"ghost small",
   function(){showScreen("think-memory",function(s){buildMemory(s,n);});}));
 });
 scr.appendChild(choice);
 var icons=sample(["🐶","🍎","⭐","🚗","🌸","🐠","🎈","🍓","🦋","🌙","🍇","🐰"],pairs);
 var deck=shuffle(icons.concat(icons));
 var cardW=pairs===4?13:(pairs===6?11:9.6);
 var cardH=pairs===4?21:(pairs===6?17:15.5);
 var grid=el("div","grid");
 grid.style.justifyContent="center";
 grid.style.maxWidth=(pairs*cardW+(pairs-1)*1.2+0.5)+"vw";
 grid.style.margin="1.6vh auto 0";
 var open=[],matched=0,moves=0,lock=false;
 var status=el("div","feedback",
  thinkL("找到 0 / "+pairs+" 对","Found 0 / "+pairs+" pairs"));
 deck.forEach(function(icon){
  var b=el("button","mem-card focusable","❓");
  b.style.width=cardW+"vw";b.style.height=cardH+"vh";
  b.style.fontSize=(pairs===4?5:(pairs===6?4:3.4))+"vw";
  b.dataset.icon=icon;
  b.addEventListener("click",function(){
   if(lock||b.classList.contains("open")||b.classList.contains("done"))return;
   sndFlip();b.textContent=icon;b.classList.add("open");open.push(b);
   if(open.length===2){
    moves++;lock=true;
    if(open[0].dataset.icon===open[1].dataset.icon){
     setTimeout(function(){
      if(currentScreen!=="think-memory")return;
      open.forEach(function(x){x.classList.add("done");});
      open=[];matched++;lock=false;sndCorrect();addStars(1,"think-memory");
      status.textContent="🎉 "+thinkL(
       "找到 "+matched+" / "+pairs+" 对",
       "Found "+matched+" / "+pairs+" pairs");
      if(matched===pairs){
       celebrate(3,"","think-memory");
       status.textContent="🏆 "+thinkL(
        "全部找到啦！你用了 "+moves+" 次，太厉害了！",
        "You found them all in "+moves+" moves. Amazing!");
       thinkSpeak("全部找到啦！太厉害了！",
        "You found them all. Amazing!",["memory-done"]);
      }
     },450);
    }else{
     setTimeout(function(){
      open.forEach(function(x){x.textContent="❓";x.classList.remove("open");});
      open=[];lock=false;
     },950);
    }
   }
  });
  grid.appendChild(b);
 });
 scr.appendChild(grid);scr.appendChild(status);
 scr.appendChild(replayRow(function(){
  thinkSpeak("翻开两张牌，找到相同的一对！",
   "Turn over two cards and find a matching pair!",["memory-prompt"]);
 }));
 setTimeout(function(){
  thinkSpeak("翻开两张牌，找到相同的一对！",
   "Turn over two cards and find a matching pair!",["memory-prompt"]);
 },450);
}

/* maze: arrow keys move the rabbit; level 2 is a bigger maze */
function buildMaze(scr,level){
 level=level||1;
 topBar(scr,"🐰 "+thinkL("小兔子迷宫","Rabbit Maze"));
 scr.appendChild(el("p","subtitle",thinkL(
  "用遥控器方向键移动小兔子，走到胡萝卜那里！🥕",
  "Use the arrow keys to guide the rabbit to the carrot! 🥕")));
 var choice=el("div","row");
 choice.style.justifyContent="center";choice.style.marginBottom="1vh";
 [1,2].forEach(function(n){
  choice.appendChild(makeBtn(
   n===1?thinkL("简单","Easy"):thinkL("挑战","Challenge"),
   n===level?"green":"ghost small",
   function(){showScreen("think-maze",function(s){buildMaze(s,n);});}));
 });
 scr.appendChild(choice);
 var W,H,wallList,cellW,cellH,cellFont;
 if(level===2){
  W=11;H=6;cellW=7.4;cellH=7.4;cellFont=2.6;
  wallList=[[0,1],[1,1],[2,1],[4,1],[5,1],[6,1],[7,1],[8,1],
   [6,2],
   [2,3],[3,3],[4,3],[5,3],[6,3],[7,3],[8,3],[9,3],[10,3],
   [5,4],[8,4],
   [0,5],[1,5]];
 }else{
  W=9;H=5;cellW=6.2;cellH=9.5;cellFont=2.8;
  wallList=[[1,1],[2,1],[4,0],[4,1],[6,1],[7,1],[1,3],[3,3],[5,3],[6,3],[2,4],[7,3]];
 }
 var walls={};
 wallList.forEach(function(w){walls[w[0]+","+w[1]]=true;});
 var px=0,py=0,gx=W-1,gy=H-1,steps=0,done=false;
 var grid=el("div","");grid.id="maze";
 grid.style.gridTemplateColumns="repeat("+W+","+cellW+"vw)";
 var cells={};
 for(var y=0;y<H;y++)for(var x=0;x<W;x++){
  var c=el("div","maze-cell"+(walls[x+","+y]?" wall":"")+(x===gx&&y===gy?" goal":""),
   walls[x+","+y]?"🌳":(x===gx&&y===gy?"🥕":""));
  c.style.width=cellW+"vw";c.style.height=cellH+"vh";
  c.style.fontSize=cellFont+"vw";
  cells[x+","+y]=c;grid.appendChild(c);
 }
 var status=el("div","feedback",thinkL("小兔子出发啦！","Off goes the rabbit!"));
 function draw(){
  Object.keys(cells).forEach(function(k){
   var parts=k.split(","),cx=+parts[0],cy=+parts[1];
   if(walls[k])cells[k].textContent="🌳";
   else if(cx===px&&cy===py)cells[k].textContent="🐰";
   else if(cx===gx&&cy===gy)cells[k].textContent="🥕";
   else cells[k].textContent="";
  });
 }
 function tryMove(dx,dy){
  if(done)return;
  var nx=px+dx,ny=py+dy;
  if(nx<0||ny<0||nx>=W||ny>=H||walls[nx+","+ny]){
   sndWrong();
   status.textContent=thinkL("哎呀，前面是树，过不去 🌳",
    "Oops, a tree is in the way 🌳");
   thinkSpeak("哎呀，前面是树，过不去","Oops, a tree is in the way",["maze-tree"]);
   return;
  }
  px=nx;py=ny;steps++;sndMove();draw();
  if(px===gx&&py===gy){
   done=true;
   celebrate(3,"","think-maze");
   status.textContent="🏆 "+thinkL(
    "小兔子吃到胡萝卜啦！你走了 "+steps+" 步",
    "The rabbit got the carrot in "+steps+" steps!");
   thinkSpeak("小兔子吃到胡萝卜啦！太棒了！",
    "The rabbit got the carrot. Well done!",["maze-done"]);
   window.__mazeKey=null;
  }else{
   status.textContent=thinkL("走了 "+steps+" 步，继续加油！",
    steps+" steps so far. Keep going!");
  }
 }
 function registerKey(){
  window.__mazeKey=function(k){
   if(currentScreen!=="think-maze"){window.__mazeKey=null;return false;}
   if(k==="ArrowLeft")tryMove(-1,0);
   else if(k==="ArrowRight")tryMove(1,0);
   else if(k==="ArrowUp")tryMove(0,-1);
   else if(k==="ArrowDown")tryMove(0,1);
   else return false;
   return true;
  };
 }
 registerKey();
 var pad=el("div","row");pad.style.justifyContent="center";pad.style.marginTop="1.6vh";
 pad.appendChild(makeBtn("⬅","blue small",function(){tryMove(-1,0);}));
 pad.appendChild(makeBtn("⬆","blue small",function(){tryMove(0,-1);}));
 pad.appendChild(makeBtn("⬇","blue small",function(){tryMove(0,1);}));
 pad.appendChild(makeBtn("➡","blue small",function(){tryMove(1,0);}));
 pad.appendChild(makeBtn(thinkL("重新开始","Start again"),"ghost small",
  function(){
   px=0;py=0;steps=0;done=false;draw();registerKey();
   status.textContent=thinkL("小兔子出发啦！","Off goes the rabbit!");
  }));
 scr.appendChild(grid);scr.appendChild(status);scr.appendChild(pad);
 draw();
 scr.appendChild(replayRow(function(){
  thinkSpeak("用方向键移动小兔子，走到胡萝卜那里",
   "Use the arrow keys to guide the rabbit to the carrot",["maze-prompt"]);
 }));
 setTimeout(function(){
  thinkSpeak("用方向键移动小兔子，走到胡萝卜那里",
   "Use the arrow keys to guide the rabbit to the carrot",["maze-prompt"]);
 },450);
}
