"use strict";
/* Primary maths: all questions generated locally, unlimited practice. */
var NUM_EN=["zero","one","two","three","four","five","six","seven","eight","nine","ten",
 "eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty"];
function numEn(n){return NUM_EN[n]||String(n);}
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
 ["🪙","认硬币","Coins","英国硬币 pence","UK coins in pence","#eab308","coins"]
];
function mathsGameTitle(g){return g[0]+" "+L(g[1],g[2]);}
function buildMathsMenu(scr){
 topBar(scr,"🔢 "+L("小学数学","Maths"));
 scr.appendChild(el("p","subtitle",LB("选一个游戏开始，每答对一题得一颗星星 ⭐","Pick a game. Every right answer earns a star ⭐")));
 var grid=el("div","grid");
 MATHS_GAMES.forEach(function(g){
  var b=el("button","menu-tile focusable");
  b.style.background=g[5];b.style.width="21.8vw";b.style.height="30vh";
  b.innerHTML='<div class="icon">'+g[0]+'</div><div class="name">'+LB(g[1],g[2])+'</div><div class="desc">'+LB(g[3],g[4])+'</div>';
  b.addEventListener("click",function(){sndPop();go("maths-"+g[6],function(s){buildMathsGame(s,g[6],0,0);});});
  grid.appendChild(b);
 });
 scr.appendChild(grid);
}
function mathsQuestion(kind,level){
 level=(typeof level==="number")?level:1;
 var a,b,ans,html,sayZh,sayEn,options,narr,ansNarr;
 if(kind==="count"){
  ans=2+rand([9,14,19][level]); /* up to 10/15/20 by level */
  var e=pick(COUNT_EMOJI);var objs="";
  for(var i=0;i<ans;i++)objs+=e;
  html='<div class="objects">'+objs+'</div><div>'+LB('一共有几个？','How many are there?')+'</div>';
  sayZh="数一数，一共有几个？";sayEn="How many can you count?";
  narr=["how-many-count"];ansNarr=[{n:ans}];
 }else if(kind==="add10"||kind==="add20"){
  var max=kind==="add10"?[5,10,10][level]:20;
  a=rand(max);b=rand(max-a);ans=a+b;
  html=visualSum(a,b,"➕");
  sayZh=a+" 加 "+b+" 等于几？";sayEn=numEn(a)+" plus "+numEn(b)+" equals?";narr=[{n:a},"plus",{n:b},"equals-what"];ansNarr=[{n:ans}];
 }else if(kind==="sub10"){
  a=1+rand([5,10,10][level]);b=rand(a+1);ans=a-b;
  html=visualSum(a,b,"➖");
  sayZh=a+" 减 "+b+" 等于几？";sayEn=numEn(a)+" take away "+numEn(b)+" equals?";narr=[{n:a},"minus",{n:b},"equals-what"];ansNarr=[{n:ans}];
 }else if(kind==="mix20"){
  var mx=[10,15,20][level];
  if(Math.random()<0.5){a=rand(mx+1);b=rand(mx+1-a);ans=a+b;html=visualSum(a,b,"➕");
   sayZh=a+" 加 "+b+" 等于几？";sayEn=numEn(a)+" plus "+numEn(b)+" equals?";narr=[{n:a},"plus",{n:b},"equals-what"];ansNarr=[{n:ans}];}
  else{a=1+rand(mx);b=rand(a+1);ans=a-b;html=visualSum(a,b,"➖");
   sayZh=a+" 减 "+b+" 等于几？";sayEn=numEn(a)+" take away "+numEn(b)+" equals?";narr=[{n:a},"minus",{n:b},"equals-what"];ansNarr=[{n:ans}];}
 }else if(kind==="compare"){
  var cmx=[21,36,51][level];a=rand(cmx);do{b=rand(cmx);}while(b===a);
  ans=Math.max(a,b);
  html='<div style="font-size:5vw">'+a+' &nbsp;🆚&nbsp; '+b+'</div><div>'+LB('哪个数更大？','Which number is bigger?')+'</div>';
  sayZh="哪个数更大？"+a+" 还是 "+b+"？";sayEn="Which number is bigger? "+a+" or "+b+"?";
  options=shuffle([a,b]);
  return {html:html,ans:ans,options:options,sayZh:sayZh,sayEn:sayEn,
   narr:["which-bigger",{n:a},"or",{n:b}],ansNarr:[{n:ans}]};
 }else if(kind==="shapes"){
  var shapes=[["圆形","circle","🔴","shape-circle"],["正方形","square","🟦","shape-square"],["三角形","triangle","🔺","shape-triangle"],
   ["长方形","rectangle","▬","shape-rectangle"],["星形","star","⭐","shape-star"],["心形","heart","❤️","shape-heart"],["菱形","diamond","🔷","shape-diamond"],["椭圆形","oval","🥚","shape-oval"]];
  var t=pick(shapes);
  html='<div style="font-size:7vw">'+t[2]+'</div><div>'+LB('这是什么图形？','What shape is this?')+'</div>';
  sayZh="这是什么图形？";sayEn="What shape is this?";
  var others=sample(shapes.filter(function(s){return s[0]!==t[0];}),2);
  options=shuffle([t].concat(others)).map(function(s){return {label:L(s[0],s[1]),value:s[0]};});
  return {html:html,ans:t[0],options:options,sayZh:sayZh,sayEn:sayEn,ansSay:t[1],
   narr:["what-shape"],ansNarr:[t[3]]};
 }else if(kind==="clock"){
  var hour=1+rand(12);var half=level>0&&Math.random()<0.5;
  var minute=half?30:0;
  ans=hour+":"+(half?"30":"00");
  html=clockSvg(hour,minute)+'<div>'+LB('现在几点？','What time is it?')+'</div>';
  sayZh="看钟表，现在几点？";sayEn="What time is it?";
  var opts=[ans];
  while(opts.length<3){
   var h=1+rand(12),m=Math.random()<0.5?"30":"00",v=h+":"+m;
   if(opts.indexOf(v)<0)opts.push(v);
  }
  return {html:html,ans:ans,options:shuffle(opts),sayZh:sayZh,sayEn:sayEn,
   ansSay:(half?("half past "+numEn(hour)): (numEn(hour)+" o'clock")),
   narr:["what-time"],
   ansNarrZh:[{n:hour},half?"half-past":"oclock"],
   ansNarrEn:half?["half-past",{n:hour}]:[{n:hour},"oclock"]};
 }else if(kind==="coins"){
  var coins=[[1,"1p","#b87333"],[2,"2p","#b87333"],[5,"5p","#c0c0c0"],[10,"10p","#c0c0c0"],
   [20,"20p","#c0c0c0"],[50,"50p","#c0c0c0"],[100,"£1","#d4af37"],[200,"£2","#d4af37"]];
  var n=2+rand(level+1);var chosen=[];ans=0;
  for(var i=0;i<n;i++){var c=pick(coins.slice(0,6));chosen.push(c);ans+=c[0];}
  html='<div>'+chosen.map(function(c){
    return '<span style="display:inline-flex;align-items:center;justify-content:center;width:7vw;height:7vw;border-radius:50%;background:'+c[2]+';color:#333;font-size:2vw;font-weight:bold;margin:0 .6vw;border:.35vw solid rgba(0,0,0,.25)">'+c[1]+"</span>";
   }).join("")+'</div><div>'+LB('一共多少钱？','How many pence altogether?')+'</div>';
  sayZh="这些硬币一共多少钱？";sayEn="How many pence altogether?";
  var opts2=[ans];
  while(opts2.length<3){var v=Math.max(1,ans+pick([-10,-5,-2,-1,1,2,5,10]));if(opts2.indexOf(v)<0)opts2.push(v);}
  return {html:html,ans:ans,options:shuffle(opts2).map(function(v){return {label:v+"p",value:v};}),
   sayZh:sayZh,sayEn:sayEn,ansSay:ans+" pence",
   narr:["how-many-pence"],ansNarr:[{n:ans},"pence"]};
 }
 /* numeric options */
 var set=[ans];
 while(set.length<3){
  var d=ans+pick([-3,-2,-1,1,2,3,5]);
  if(d>=0&&set.indexOf(d)<0)set.push(d);
 }
 return {html:html,ans:ans,options:shuffle(set),sayZh:sayZh,sayEn:sayEn,ansSay:numEn(ans),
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
  '<line x1="100" y1="100" x2="100" y2="52" stroke="#223" stroke-width="9" stroke-linecap="round" transform="rotate('+ha+' 100 100)"/>'+
  '<line x1="100" y1="100" x2="100" y2="30" stroke="#ef5da8" stroke-width="6" stroke-linecap="round" transform="rotate('+ma+' 100 100)"/>'+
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
 var answered=false,tried=false;
 q.options.forEach(function(o){
  var isObj=(typeof o==="object");
  var label=isObj?o.label:String(o);
  var value=isObj?o.value:o;
  var b=el("button","option focusable",esc(label));
  b.addEventListener("click",function(){
   if(answered)return;
   if(!tried){tried=true;mathsResult(kind,String(value)===String(q.ans));}
   if(String(value)===String(q.ans)){
    answered=true;b.classList.add("correct");sndCorrect();mascotReact("cheer");addStars(1,"maths-"+kind);
    fb.textContent="🎉 "+L("答对啦！","Correct!")+" "+(q.ansSay||"");
    var aZh=["correct","answer-is"].concat(q.ansNarrZh||q.ansNarr||[]);
    var aEn=["correct","answer-is"].concat(q.ansNarrEn||q.ansNarr||[]);
    narrate(aZh,aEn,"答对啦！","Yes! "+(q.ansSay||""));
    setTimeout(function(){showScreen("maths-"+kind,function(s){buildMathsGame(s,kind,round+1,score+1);});},
     narrateDelay(aZh,aEn));
   }else{
    b.classList.add("wrong");sndWrong();mascotReact("think");
    fb.textContent=L("再想一想，你可以的 💪","Try again, you can do it 💪");
    narrate(["try-again"],["try-again"],"再想一想","Try again");
   }
  });
  row.appendChild(b);
 });
 scr.appendChild(row);scr.appendChild(fb);
 setTimeout(sayQuestion,450);
}
