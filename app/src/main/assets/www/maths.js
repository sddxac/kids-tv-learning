"use strict";
/* Primary maths: all questions generated locally, unlimited practice. */
var NUM_EN=["zero","one","two","three","four","five","six","seven","eight","nine","ten",
 "eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty"];
function numEn(n){
 if(NUM_EN[n])return NUM_EN[n];
 if(n===100)return "one hundred";
 var tens=["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
 if(n>20&&n<100)return tens[Math.floor(n/10)]+(n%10?"-"+NUM_EN[n%10]:"");
 return String(n);
}
var COUNT_EMOJI=["🍎","⭐","🐥","🎈","🍓","🐠","🌸","🚗","🍪","🦋"];
/* [icon, nameZh, nameEn, descZh, descEn, colour, kind] */
var MATHS_GAMES=[
 ["🔢","数一数","Counting","数一数有几个 (1–20)","How many? (1–20)","#ff8c42","count"],
 ["➕","10以内加法","Addition","10 以内的加法","Adding within 10","#3d8bfd","add10"],
 ["➖","10以内减法","Subtraction","10 以内的减法","Taking away within 10","#2fbf71","sub10"],
 ["🚀","20以内加减","Add & Subtract","20 以内的加减法","Within 20","#8b5cf6","mix20"],
 ["⚖️","比大小","Compare","哪个数更大？","Which is bigger?","#ef5da8","compare"],
 ["🔷","认识图形","Shapes","圆、方、三角、星星…","Circle, square, triangle…","#f59e0b","shapes"],
 ["🕐","看钟表","Clock","整点和半点","O'clock and half past","#06b6d4","clock"],
 ["🪙","认硬币","Coins","英国硬币 pence","UK coins in pence","#eab308","coins"],
 ["💯","认识100","Numbers to 100","认一认 100 以内的数","Recognise numbers to 100","#0ea5e9","num100"],
 ["🧱","几个十几个一","Tens and Ones","47 是 4 个十和 7 个一","47 is 4 tens and 7 ones","#65a30d","place"],
 ["➕","100以内加法","Add to 100","100 以内的加法","Adding within 100","#2563eb","add100"],
 ["➖","100以内减法","Subtract to 100","100 以内的减法","Taking away within 100","#059669","sub100"],
 ["🕒","一刻钟","Quarter Hours","几点十五分和四十五分","Quarter past and quarter to","#0891b2","clockq"],
 ["🛒","小商店","Little Shop","买东西算多少钱","Shopping with pence","#db2777","shop"]
];
function mathsGameTitle(g){return g[0]+" "+L(g[1],g[2]);}
function buildMathsMenu(scr){
 topBar(scr,"🔢 "+L("小学数学","Maths"));
 scr.appendChild(el("p","subtitle",LB("选一个游戏开始，每答对一题得一颗星星 ⭐","Pick a game. Every right answer earns a star ⭐")));
 var grid=el("div","grid");
 MATHS_GAMES.forEach(function(g){
  var b=el("button","menu-tile focusable");
  b.style.background=g[5];b.style.width="15.6vw";b.style.height="24vh";
  b.innerHTML='<div class="icon">'+g[0]+'</div><div class="name">'+LB(g[1],g[2])+'</div><div class="desc">'+LB(g[3],g[4])+'</div>';
  b.addEventListener("click",function(){sndPop();go("maths-"+g[6],function(s){buildMathsGame(s,g[6],0,0);});});
  grid.appendChild(b);
 });
 scr.appendChild(grid);
}

function clockSayEn(hour,minute){
 if(minute===0)return numEn(hour)+" o'clock";
 if(minute===15)return "quarter past "+numEn(hour);
 if(minute===30)return "half past "+numEn(hour);
 return "quarter to "+numEn(hour%12+1);
}
var SHOP_ITEMS=[
 ["🍎","item-apple","苹果","apple"],["🍌","item-banana","香蕉","banana"],
 ["🥛","item-milk","牛奶","milk"],["🍞","item-bread","面包","bread"],
 ["🥚","item-egg","鸡蛋","egg"],["🍰","item-cake","蛋糕","cake"],
 ["⚽","item-ball","皮球","ball"],["📕","item-book","书","book"],
 ["✏️","item-pencil","铅笔","pencil"],["⭐","item-sticker","贴纸","sticker"]
];
function penceOptions(ans){
 var opts=[ans];
 while(opts.length<3){
  var v=ans+pick([-20,-10,-5,-2,-1,1,2,5,10,20]);
  if(v>0&&opts.indexOf(v)<0)opts.push(v);
 }
 return shuffle(opts).map(function(v){return {label:v+"p",value:v};});
}
function mathsOptNarr(kind,value){
 /* Bundled-clip speech for an option value (focus read-aloud, v2.1).
    num100 gets NO option speech (v2.2): the question asks which
    number was spoken, so reading the options aloud gives it away.
    Shop/clock options keep their speech. This covers both the maths
    game and Today's Adventure maths steps. */
 if(kind==="num100")return null;
 var v=String(value);
 if(kind==="place"){
  var pr=v.split("-");
  return {zh:[{n:+pr[0]},"tens","and",{n:+pr[1]},"ones"],
          en:[{n:+pr[0]},"tens","and",{n:+pr[1]},"ones"],
          sayZh:pr[0]+"个十和"+pr[1]+"个一",
          sayEn:pr[0]+" tens and "+pr[1]+" ones"};
 }
 if(kind==="clock"||kind==="clockq"){
  var hm=v.split(":"),hh=+hm[0],mm=+hm[1];
  return {zh:[{n:hh},mm===30?"half-past":mm===15?"quarter-past":
            mm===45?"quarter-to":"oclock"],
          en:mm===0?[{n:hh},"oclock"]:mm===30?["half-past",{n:hh}]:
            mm===15?["quarter-past",{n:hh}]:["quarter-to",{n:hh%12+1}],
          sayZh:hh+"点"+(mm===0?"整":mm+"分"),sayEn:clockSayEn(hh,mm)};
 }
 if(kind==="shapes"){
  var shapeKeys={"圆形":"shape-circle","正方形":"shape-square",
   "三角形":"shape-triangle","长方形":"shape-rectangle","星形":"shape-star",
   "心形":"shape-heart","菱形":"shape-diamond","椭圆形":"shape-oval"};
  if(shapeKeys[v])return {zh:[shapeKeys[v]],en:[shapeKeys[v]],
   sayZh:v,sayEn:shapeKeys[v].slice(6)};
 }
 if(kind==="coins"||kind==="shop"){
  return {zh:[{n:+v},"pence"],en:[{n:+v},"pence"],
   sayZh:v+"便士",sayEn:v+" pence"};
 }
 if(/^\d+$/.test(v))
  return {zh:[{n:+v}],en:[{n:+v}],sayZh:v,sayEn:numEn(+v)};
 return null;
}
function mathsQuestion(kind,level){
 level=(typeof level==="number")?level:1;
 var a,b,ans,html,sayZh,sayEn,options,narr,ansNarr;
 var meta={kind:kind}; /* v2.4: operation data for correct hints/demos */
 if(kind==="count"){
  ans=2+rand([9,14,19][level]); /* up to 10/15/20 by level */
  var e=pick(COUNT_EMOJI);var objs="";
  for(var i=0;i<ans;i++)objs+=e;
  html='<div class="objects">'+objs+'</div><div>'+LB('一共有几个？','How many are there?')+'</div>';
  sayZh="数一数，一共有几个？";sayEn="How many can you count?";
  narr=["how-many-count"];ansNarr=[{n:ans}];
 }else if(kind==="add10"||kind==="add20"){
  var max=kind==="add10"?[5,10,10][level]:20;
  a=rand(max);b=rand(max-a);ans=a+b;meta.op="add";meta.a=a;meta.b=b;
  html=visualSum(a,b,"➕");
  sayZh=a+" 加 "+b+" 等于几？";sayEn=numEn(a)+" plus "+numEn(b)+" equals?";narr=[{n:a},"plus",{n:b},"equals-what"];ansNarr=[{n:ans}];
 }else if(kind==="sub10"){
  a=1+rand([5,10,10][level]);b=rand(a+1);ans=a-b;meta.op="sub";meta.a=a;meta.b=b;
  html=visualSum(a,b,"➖");
  sayZh=a+" 减 "+b+" 等于几？";sayEn=numEn(a)+" take away "+numEn(b)+" equals?";narr=[{n:a},"minus",{n:b},"equals-what"];ansNarr=[{n:ans}];
 }else if(kind==="mix20"){
  var mx=[10,15,20][level];
  if(Math.random()<0.5){a=rand(mx+1);b=rand(mx+1-a);ans=a+b;meta.op="add";meta.a=a;meta.b=b;html=visualSum(a,b,"➕");
   sayZh=a+" 加 "+b+" 等于几？";sayEn=numEn(a)+" plus "+numEn(b)+" equals?";narr=[{n:a},"plus",{n:b},"equals-what"];ansNarr=[{n:ans}];}
  else{a=1+rand(mx);b=rand(a+1);ans=a-b;meta.op="sub";meta.a=a;meta.b=b;html=visualSum(a,b,"➖");
   sayZh=a+" 减 "+b+" 等于几？";sayEn=numEn(a)+" take away "+numEn(b)+" equals?";narr=[{n:a},"minus",{n:b},"equals-what"];ansNarr=[{n:ans}];}
 }else if(kind==="compare"){
  var cmx=[21,36,51][level];a=rand(cmx);do{b=rand(cmx);}while(b===a);
  ans=Math.max(a,b);
  meta.a=a;meta.b=b;
  html='<div style="font-size:5vw"><span class="demo-cmp">'+a+'</span> &nbsp;🆚&nbsp; <span class="demo-cmp">'+b+'</span></div><div>'+LB('哪个数更大？','Which number is bigger?')+'</div>';
  sayZh="哪个数更大？"+a+" 还是 "+b+"？";sayEn="Which number is bigger? "+a+" or "+b+"?";
  options=shuffle([a,b]);
  return {meta:meta,html:html,ans:ans,options:options,sayZh:sayZh,sayEn:sayEn,
   narr:["which-bigger",{n:a},"or",{n:b}],ansNarr:[{n:ans}]};
 }else if(kind==="shapes"){
  var shapes=[["圆形","circle","🔴","shape-circle"],["正方形","square","🟦","shape-square"],["三角形","triangle","🔺","shape-triangle"],
   ["长方形","rectangle","▬","shape-rectangle"],["星形","star","⭐","shape-star"],["心形","heart","❤️","shape-heart"],["菱形","diamond","🔷","shape-diamond"],["椭圆形","oval","🥚","shape-oval"]];
  var t=pick(shapes);
  html='<div style="font-size:7vw">'+t[2]+'</div><div>'+LB('这是什么图形？','What shape is this?')+'</div>';
  sayZh="这是什么图形？";sayEn="What shape is this?";
  var others=sample(shapes.filter(function(s){return s[0]!==t[0];}),2);
  options=shuffle([t].concat(others)).map(function(s){return {label:L(s[0],s[1]),value:s[0]};});
  return {meta:meta,html:html,ans:t[0],options:options,sayZh:sayZh,sayEn:sayEn,ansSay:t[1],
   narr:["what-shape"],ansNarr:[t[3]]};
 }else if(kind==="clock"){
  var hour=1+rand(12);
  var minute=level===0?0:(level===1?(Math.random()<0.5?30:0):
   pick([0,15,30,45]));
  var half=minute===30;
  ans=hour+":"+(minute===0?"00":minute);
  html=clockSvg(hour,minute)+'<div>'+LB('现在几点？','What time is it?')+'</div>';
  sayZh="看钟表，现在几点？";sayEn="What time is it?";
  var opts=[ans];
  var allowedMin=level===0?["00"]:(level===1?["00","30"]:["00","15","30","45"]);
  while(opts.length<3){
   var h=1+rand(12),m=pick(allowedMin),v=h+":"+m;
   if(opts.indexOf(v)<0)opts.push(v);
  }
  return {meta:meta,html:html,ans:ans,options:shuffle(opts),sayZh:sayZh,sayEn:sayEn,
   ansSay:clockSayEn(hour,minute),
   narr:["what-time"],
   ansNarrZh:[{n:hour},minute===30?"half-past":minute===15?"quarter-past":
     minute===45?"quarter-to":"oclock"],
   ansNarrEn:minute===0?[{n:hour},"oclock"]:
     minute===30?["half-past",{n:hour}]:
     minute===15?["quarter-past",{n:hour}]:
     ["quarter-to",{n:hour%12+1}]};
 }else if(kind==="coins"){
  var coins=[[1,"1p","#b87333"],[2,"2p","#b87333"],[5,"5p","#c0c0c0"],[10,"10p","#c0c0c0"],
   [20,"20p","#c0c0c0"],[50,"50p","#c0c0c0"],[100,"£1","#d4af37"],[200,"£2","#d4af37"]];
  var n=2+rand(level+1);var chosen=[];ans=0;
  for(var i=0;i<n;i++){var c=pick(coins.slice(0,6));chosen.push(c);ans+=c[0];}
  html='<div>'+chosen.map(function(c){
    return '<span class="demo-coin" data-v="'+c[0]+'" style="display:inline-flex;align-items:center;justify-content:center;width:7vw;height:7vw;border-radius:50%;background:'+c[2]+';color:#333;font-size:2vw;font-weight:bold;margin:0 .6vw;border:.35vw solid rgba(0,0,0,.25)">'+c[1]+"</span>";
   }).join("")+'</div><div>'+LB('一共多少钱？','How many pence altogether?')+'</div>';
  sayZh="这些硬币一共多少钱？";sayEn="How many pence altogether?";
  var opts2=[ans];
  while(opts2.length<3){var v=Math.max(1,ans+pick([-10,-5,-2,-1,1,2,5,10]));if(opts2.indexOf(v)<0)opts2.push(v);}
  return {meta:meta,html:html,ans:ans,options:shuffle(opts2).map(function(v){return {label:v+"p",value:v};}),
   sayZh:sayZh,sayEn:sayEn,ansSay:ans+" pence",
   narr:["how-many-pence"],ansNarr:[{n:ans},"pence"]};
 }else if(kind==="num100"){
  var nmax=[30,60,100][level];
  ans=11+rand(nmax-10);
  /* v2.1: speak-only prompt in every mode — showing the digits let
     the child match shapes instead of recognising the number. */
  html='<div>'+LB("听一听，哪个数是它？","Listen! Which number is it?")+'</div>'+
   '<div style="font-size:4.6vw">👂 ❓</div>';
  sayZh="哪个数是"+ans+"？";sayEn="Which number is "+numEn(ans)+"?";
  var nopts=[ans];
  while(nopts.length<3){
   var nv=ans+pick([-10,-2,-1,1,2,10]);
   if(nv>=1&&nv<=100&&nopts.indexOf(nv)<0)nopts.push(nv);
  }
  return {meta:meta,html:html,ans:ans,options:shuffle(nopts),sayZh:sayZh,sayEn:sayEn,
   ansSay:numEn(ans),narr:["which-number",{n:ans}],ansNarr:[{n:ans}]};
 }else if(kind==="place"){
  var pmax=[50,80,99][level];
  ans=11+rand(pmax-10);
  var tens=Math.floor(ans/10),ones=ans%10;meta.tens=tens;meta.ones=ones;meta.a=ans;
  var rods="";for(var ri=0;ri<tens;ri++)rods+="🟦";
  var dots="";for(var di=0;di<ones;di++)dots+="🟠";
  html='<div style="font-size:5vw">'+ans+'</div>'+
   '<div style="font-size:2.2vw"><span class="demo-tens">'+rods+'</span> <span class="demo-ones">'+dots+'</span></div><div>'+
   LB(ans+" 有几个十和几个一？","How many tens and ones in "+ans+"?")+"</div>";
  sayZh=ans+"有几个十和几个一？";
  sayEn="How many tens and ones in "+numEn(ans)+"?";
  var pairs=[[tens,ones]];
  [[tens+1,ones],[tens,ones+1],[ones,tens],[tens-1,ones+2]].forEach(function(pr){
   if(pairs.length<3&&pr[0]>=0&&pr[1]>=0&&pr[1]<=9&&
      !pairs.some(function(x){return x[0]===pr[0]&&x[1]===pr[1];}))
    pairs.push(pr);
  });
  return {meta:meta,html:html,ans:tens+"-"+ones,
   options:shuffle(pairs).map(function(pr){
    return {label:L(pr[0]+" 个十和 "+pr[1]+" 个一",
                    pr[0]+" tens and "+pr[1]+" ones"),
            value:pr[0]+"-"+pr[1]};}),
   sayZh:sayZh,sayEn:sayEn,
   ansSay:tens+" tens and "+ones+" ones",
   narr:[{n:ans},"tens-ones-q"],
   ansNarr:[{n:tens},"tens","and",{n:ones},"ones"]};
 }else if(kind==="add100"||kind==="sub100"){
  /* No regrouping: ones digits never carry/borrow. Range grows by level. */
  var amax=[50,80,100][level];
  if(kind==="add100"){
   do{a=11+rand(amax-11);b=5+rand(45);}while(a+b>amax||(a%10)+(b%10)>9);
   ans=a+b;meta.op="add";meta.a=a;meta.b=b;
   html='<div style="font-size:5vw;font-weight:bold">'+a+" ➕ "+b+" = ?</div>";
   sayZh=a+" 加 "+b+" 等于几？";
   sayEn=numEn(a)+" plus "+numEn(b)+" equals?";
   narr=[{n:a},"plus",{n:b},"equals-what"];
  }else{
   do{a=21+rand(amax-20);b=5+rand(45);}while(b>=a||(a%10)<(b%10));
   ans=a-b;meta.op="sub";meta.a=a;meta.b=b;
   html='<div style="font-size:5vw;font-weight:bold">'+a+" ➖ "+b+" = ?</div>";
   sayZh=a+" 减 "+b+" 等于几？";
   sayEn=numEn(a)+" take away "+numEn(b)+" equals?";
   narr=[{n:a},"minus",{n:b},"equals-what"];
  }
  ansNarr=[{n:ans}];
 }else if(kind==="clockq"){
  var qhour=1+rand(12);
  var qminute=level===0?15:pick([15,45]);
  ans=qhour+":"+(qminute===15?"15":"45");
  html=clockSvg(qhour,qminute)+'<div>'+LB("现在几点？","What time is it?")+"</div>";
  sayZh="看钟表，现在几点？";sayEn="What time is it?";
  var qopts=[ans];
  while(qopts.length<3){
   var qh=1+rand(12),qm=pick(["00","15","30","45"]),qv=qh+":"+qm;
   if(qopts.indexOf(qv)<0)qopts.push(qv);
  }
  return {meta:meta,html:html,ans:ans,options:shuffle(qopts),sayZh:sayZh,sayEn:sayEn,
   ansSay:clockSayEn(qhour,qminute),narr:["what-time"],
   ansNarrZh:[{n:qhour},qminute===15?"quarter-past":"quarter-to"],
   ansNarrEn:qminute===15?["quarter-past",{n:qhour}]:
     ["quarter-to",{n:qhour%12+1}]};
 }else if(kind==="shop"){
  var items=sample(SHOP_ITEMS,2);
  var pmax2=[30,60,90][level];
  var p1=5+rand(pmax2-10),p2=5+rand(Math.max(6,95-p1));
  if(level===0){p1=5*(1+rand(4));p2=5*(1+rand(4));}
  var total=p1+p2;
  var changeMode=level===2&&total<100&&Math.random()<0.5;
  var pay=total<50?50:100;
  ans=changeMode?pay-total:total;
  meta.op=changeMode?"shop-change":"shop-total";
  meta.p1=p1;meta.p2=p2;meta.total=total;meta.pay=pay;
  html='<div style="font-size:3.4vw">'+items[0][0]+" "+p1+"p &nbsp;+&nbsp; "+
   items[1][0]+" "+p2+"p</div><div>"+
   LB("买一个"+items[0][2]+"和一个"+items[1][2]+
      (changeMode?"，付 "+pay+"p，找回多少钱？":"，一共要多少钱？"),
      "You buy a "+items[0][3]+" and a "+items[1][3]+
      (changeMode?". You pay "+pay+"p. How much change?":
                   ". How much altogether?"))+"</div>";
  sayZh="买一个"+items[0][2]+"，"+p1+"便士，和一个"+items[1][2]+"，"+p2+
   "便士。"+(changeMode?"付"+pay+"便士，找回多少钱？":"一共要多少钱？");
  sayEn="You buy a "+items[0][3]+" for "+p1+" pence and a "+items[1][3]+
   " for "+p2+" pence. "+(changeMode?"You pay "+pay+
   " pence. How much change?":"How much altogether?");
  var shopNarr=["shop-buy",items[0][1],{n:p1},"pence","shop-and",items[1][1],
   {n:p2},"pence"];
  if(changeMode)shopNarr=shopNarr.concat(["shop-pay",{n:pay},"pence","shop-change"]);
  else shopNarr.push("shop-total");
  return {meta:meta,html:html,ans:ans,options:penceOptions(ans),
   sayZh:sayZh,sayEn:sayEn,ansSay:ans+" pence",
   narr:shopNarr,ansNarr:[{n:ans},"pence"]};
 }
 /* numeric options */
 var set=[ans];
 while(set.length<3){
  var d=ans+pick([-3,-2,-1,1,2,3,5]);
  if(d>=0&&set.indexOf(d)<0)set.push(d);
 }
 return {meta:meta,html:html,ans:ans,options:shuffle(set),sayZh:sayZh,sayEn:sayEn,ansSay:numEn(ans),
  narr:narr,ansNarr:ansNarr};
}
function visualSum(a,b,op){
 var e=pick(COUNT_EMOJI);
 function dots(n){var s="";for(var i=0;i<n;i++)s+=e;return s||"—";}
 return '<div style="font-size:4.6vw;font-weight:bold">'+a+" "+op+" "+b+" = ?</div>"+
  '<div class="objects" style="font-size:2.6vw">'+dots(a)+' &nbsp;'+op+'&nbsp; '+dots(b)+"</div>";
}
function clockSvg(hour,minute){
 var ha=((hour%12)+minute/60)*30, ma=minute*6;
 var nums="";
 for(var i=1;i<=12;i++){
  var ang=(i*30-90)*Math.PI/180;
  var x=100+78*Math.cos(ang),y=100+78*Math.sin(ang);
  nums+='<text x="'+x.toFixed(1)+'" y="'+(y+7).toFixed(1)+'" font-size="21" font-weight="bold" text-anchor="middle" fill="#27408f">'+i+"</text>";
 }
 return '<svg viewBox="0 0 200 200" style="width:26vh;height:26vh">'+
  '<circle cx="100" cy="100" r="96" fill="#fff" stroke="#27408f" stroke-width="7"/>'+nums+
  '<line class="clock-hour-hand" x1="100" y1="100" x2="100" y2="52" stroke="#223" stroke-width="9" stroke-linecap="round" transform="rotate('+ha+' 100 100)"/>'+
  '<line class="clock-minute-hand" x1="100" y1="100" x2="100" y2="30" stroke="#ef5da8" stroke-width="6" stroke-linecap="round" transform="rotate('+ma+' 100 100)"/>'+
  '<circle cx="100" cy="100" r="8" fill="#223"/></svg>';
}
function buildMathsGame(scr,kind,round,score){
 var total=5;
 var game=MATHS_GAMES.filter(function(g){return g[6]===kind;})[0];
 if(round>=total){
  topBar(scr,mathsGameTitle(game));
  var c=el("div","center grow");
  c.innerHTML='<div class="big-emoji">🏆</div><div class="question">'+LB('太棒了！你答对了 '+score+' / '+total+' 题','Great job! You got '+score+' / '+total)+'</div>';
  var row=el("div","row");
  row.appendChild(makeBtn(L("再玩一次","Play again"),"green",function(){showScreen("maths-"+kind,function(s){buildMathsGame(s,kind,0,0);});}));
  row.appendChild(makeBtn(L("换个游戏","Another game"),"blue",function(){goBack();}));
  c.appendChild(row);scr.appendChild(c);
  celebrate(Math.max(1,score),"","maths-"+kind);
  narrate(["great-job","you-got",{n:score},"right-answers"],["great-job","you-got",{n:score},"right-answers"],
   "太棒了！你答对了"+score+"题","Great job! You got "+score+" right!");
  return;
 }
 gameHeader(scr,mathsGameTitle(game),round,total,score);
 var q=mathsQuestion(kind,mathsLevel(kind));
 var qd=el("div","question",q.html);scr.appendChild(qd);
 function sayQuestion(){narrate(q.narrZh||q.narr,q.narrEn||q.narr,q.sayZh,q.sayEn);}
 scr.appendChild(replayRow(sayQuestion));
 var row=el("div","row");row.style.justifyContent="center";
 var fb=el("div","feedback","");
 var answered=false,tried=false,misses=0,optBtns=[];
 q.options.forEach(function(o){
  var isObj=(typeof o==="object");
  var label=isObj?o.label:String(o);
  var value=isObj?o.value:o;
  var b=el("button","option focusable",esc(label));
  b.dataset.value=String(value);optBtns.push(b);
  var on2=mathsOptNarr(kind,value);
  if(on2)setOptionNarr(b,on2.zh,on2.en,on2.sayZh,on2.sayEn);
  b.addEventListener("click",function(){
   if(answered)return;
   if(!tried){tried=true;mathsResult(kind,String(value)===String(q.ans));}
   if(String(value)===String(q.ans)){
    answered=true;b.classList.add("correct");sndCorrect();mascotReact("cheer");addStars(1,"maths-"+kind);
    fb.textContent="🎉 "+L("答对啦！","Correct!")+" "+(q.ansSay||"");
    var aZh=["correct","answer-is"].concat(q.ansNarrZh||q.ansNarr||[]);
    var aEn=["correct","answer-is"].concat(q.ansNarrEn||q.ansNarr||[]);
    narrate(aZh,aEn,"答对啦！","Yes! "+(q.ansSay||""));
    advanceLater(function(){showScreen("maths-"+kind,function(s){buildMathsGame(s,kind,round+1,score+1);});},
     narrateDelay(aZh,aEn));
   }else{
    b.classList.add("wrong");sndWrong();mascotReact("think");
    misses++;
    if(misses>=2)eliminateOneWrong(optBtns,function(x){
     return x.dataset.value===String(q.ans);},b);
    var hint=mathsHint(kind,q);
    hintSpeak(fb,hint[0],hint[1],hint[2]);
    fb.innerHTML+=mathsDemo(kind,q,qd);
   }
  });
  row.appendChild(b);
 });
 scr.appendChild(row);scr.appendChild(fb);
 setTimeout(sayQuestion,450);
}

/* Concrete maths hint per OPERATION (v2.4): subtraction must never
   get the addition count-on advice. [phraseKey, zh, en]. */
function mathsHint(kind,q){
 var op=q&&q.meta?q.meta.op:null;
 if(op==="sub"||kind==="sub10"||kind==="sub100")return ["hint-take-away",
  "把拿走的划掉，再数一数剩下的",
  "Cross out the ones you take away, then count what is left"];
 if(op==="shop-change"){
  /* v3.0: count up to the next ten first, then in tens to the paid
     amount — the standard change-counting jumps, shown in the demo. */
  var m=q.meta||{},nextTen=Math.ceil(((m.total||0)+1)/10)*10;
  return ["hint-shop-change",
   "从价格开始，先数到下一个整十"+(m.total!=null&&nextTen<m.pay?"（"+nextTen+"p）":"")+"，再一十一十数到你付的钱",
   "Count up from the price to the next ten"+(m.total!=null&&nextTen<m.pay?" ("+nextTen+"p)":"")+" first, then in tens to the money you paid"];}
 if(op==="add"&&q.meta&&typeof q.meta.a==="number"&&q.meta.a+q.meta.b>30)
  /* v3.0: larger addition decomposes into tens and ones */
  return ["hint-tens-first",
   "把两个数拆开：先加几个十，再加几个一",
   "Split both numbers: add the tens first, then the ones"];
 if(op==="shop-total"||kind==="shop")return ["hint-shop-total",
  "把两个价格加起来","Add the two prices together"];
 if(kind==="count")return ["hint-count-slow",
  "用手指一个一个慢慢数","Count them slowly, one by one"];
 if(kind==="place")return ["hint-tens-first",
  "先看几个十，再看几个一","Look at the tens first, then the ones"];
 if(kind==="clock"||kind==="clockq")return ["hint-clock-hands",
  "短针指着几，就是几点","The short hand tells the hour"];
 if(kind==="compare")return ["hint-tens-first",
  "先看十位，十位大的数更大","Look at the tens first. More tens means bigger"];
 if(kind==="num100")return ["hint-listen-tens",
  "听一听有几个十、几个一","Listen for the tens and the ones"];
 if(kind==="coins")return ["hint-coins-big",
  "从最大的硬币开始，一个一个加",
  "Start with the biggest coin and add them one by one"];
 if(kind==="shapes")return ["hint-shape-sides",
  "数一数它有几条边","Count how many sides it has"];
 return ["hint-count-on",
  "从大数开始，往后数","Start with the bigger number and count on"];
}
/* Question-specific visual demonstration shown on first miss (v2.4).
   Returns HTML to append under the hint and/or highlights parts of
   the question element qd. */
function mathsDemo(kind,q,qd){
 var m=(q&&q.meta)||{},html="";
 function dots(n,e,cross){
  var s2="";for(var i=0;i<n;i++)
   s2+='<span style="'+(cross&&i>=n-cross?
    "opacity:.3;text-decoration:line-through":"")+'">'+e+"</span>";
  return s2;
 }
 if(m.op==="sub"&&typeof m.a==="number"){
  if(m.a<=20){
   html='<div class="hint-demo" style="font-size:2.6vw">'+
    dots(m.a,"🍎",m.b)+"</div>";
  }else{
   var rods="",ones="";
   for(var i=0;i<Math.floor(m.a/10);i++)
    rods+='<span style="'+(i>=Math.floor(m.a/10)-Math.floor(m.b/10)?
     "opacity:.3;text-decoration:line-through":"")+'">🟦</span>';
   for(var j=0;j<m.a%10;j++)
    ones+='<span style="'+(j>=m.a%10-(m.b%10)?
     "opacity:.3;text-decoration:line-through":"")+'">🟠</span>';
   html='<div class="hint-demo" style="font-size:2.4vw">'+rods+" "+ones+"</div>";
  }
 }else if(m.op==="add"&&typeof m.a==="number"&&m.a+m.b>30){
  /* v3.0 tens-and-ones decomposition demo (no regrouping in add100,
     so tens add to tens and ones add to ones) */
  function rodsDots(n){
   var r="",d="";
   for(var i=0;i<Math.floor(n/10);i++)r+="🟦";
   for(var j=0;j<n%10;j++)d+="🟠";
   return r+" "+d;
  }
  html='<div class="hint-demo" style="font-size:2.4vw">'+
   m.a+" = "+(Math.floor(m.a/10)*10)+" + "+(m.a%10)+" &nbsp;"+rodsDots(m.a)+"<br>"+
   m.b+" = "+(Math.floor(m.b/10)*10)+" + "+(m.b%10)+" &nbsp;"+rodsDots(m.b)+"<br>"+
   LB("先加十，再加一","Tens first, then ones")+"</div>";
 }else if(m.op==="add"&&typeof m.a==="number"&&m.a+m.b<=30){
  var big=Math.max(m.a,m.b),small=Math.min(m.a,m.b);
  html='<div class="hint-demo" style="font-size:2.6vw">'+
   '<span style="outline:.4vw solid #ffd166;border-radius:1vw;padding:0 .6vw">'+
   dots(big,"⭐",0)+"</span> ➕ "+dots(small,"⭐",0)+"</div>";
 }else if(m.op==="shop-change"){
  /* v3.0: first jump to the next ten, then tens */
  var steps=[],v=m.total;
  var firstJump=Math.min(m.pay,Math.ceil((v+1)/10)*10);
  if(firstJump>v){steps.push(firstJump);v=firstJump;}
  while(v<m.pay){v=Math.min(m.pay,v+10);steps.push(v);}
  html='<div class="hint-demo" style="font-size:2.6vw">🪙 '+m.total+"p"+
   steps.map(function(x){return " ➡️ "+x+"p";}).join("")+"</div>";
 }else if(m.op==="shop-total"){
  html='<div class="hint-demo" style="font-size:2.6vw">🪙 '+m.p1+"p ➕ "+
   m.p2+"p = ❓</div>";
 }
 if(qd){
  if(kind==="place"){
   var t=qd.querySelector(".demo-tens"),o=qd.querySelector(".demo-ones");
   if(t)t.style.outline=".45vw solid #3d8bfd";
   if(o)o.style.outline=".45vw solid #ff8c42";
  }else if(kind==="clock"||kind==="clockq"){
   var hh=qd.querySelector(".clock-hour-hand");
   var mm=qd.querySelector(".clock-minute-hand");
   if(hh){hh.setAttribute("stroke","#e63946");hh.setAttribute("stroke-width","13");}
   if(mm)mm.setAttribute("stroke-width","9");
  }else if(kind==="compare"){
   qd.querySelectorAll(".demo-cmp").forEach(function(e2){
    e2.style.outline=".45vw solid #ffd166";e2.style.borderRadius="1vw";});
  }else if(kind==="coins"){
   var coins=qd.querySelectorAll(".demo-coin"),best=null;
   coins.forEach(function(c){
    if(!best||+c.dataset.v>+best.dataset.v)best=c;});
   if(best)best.style.outline=".5vw solid #ffd166";
  }else{
   qd.style.outline=".5vw solid #ffd166";
  }
 }
 return html;
}
