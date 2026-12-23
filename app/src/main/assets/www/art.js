"use strict";
/* v2.6 original hand-drawn-style SVG illustrations.
   Every shape below was drawn for this app (no third-party assets):
   recurring characters + a scene background + a page prop, so offline
   book pages read as little story scenes instead of one emoji. */
function artSeed(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);}
function cloud(x,y,s,c){return '<g fill="'+(c||"#ffffff")+'" opacity=".92">'
 +'<ellipse cx="'+x+'" cy="'+y+'" rx="'+(46*s)+'" ry="'+(20*s)+'"/>'
 +'<ellipse cx="'+(x-30*s)+'" cy="'+(y+7*s)+'" rx="'+(30*s)+'" ry="'+(15*s)+'"/>'
 +'<ellipse cx="'+(x+32*s)+'" cy="'+(y+7*s)+'" rx="'+(32*s)+'" ry="'+(16*s)+'"/></g>';}
function sunArt(x,y,r){var rays="";for(var i=0;i<8;i++){var a=i*Math.PI/4;
 rays+='<line x1="'+(x+Math.cos(a)*(r+6))+'" y1="'+(y+Math.sin(a)*(r+6))
 +'" x2="'+(x+Math.cos(a)*(r+20))+'" y2="'+(y+Math.sin(a)*(r+20))
 +'" stroke="#ffb703" stroke-width="7" stroke-linecap="round"/>';}
 return rays+'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#ffd60a" stroke="#fb8500" stroke-width="5"/>'
 +'<circle cx="'+(x-r*.35)+'" cy="'+(y-3)+'" r="4" fill="#7f4f24"/>'
 +'<circle cx="'+(x+r*.35)+'" cy="'+(y-3)+'" r="4" fill="#7f4f24"/>'
 +'<path d="M'+(x-r*.4)+' '+(y+r*.25)+' Q'+x+' '+(y+r*.65)+' '+(x+r*.4)+' '+(y+r*.25)
 +'" fill="none" stroke="#7f4f24" stroke-width="5" stroke-linecap="round"/>';}
function moonArt(x,y,r){return '<path d="M'+(x+r)+' '+(y-r)+' A'+r+' '+r+' 0 1 0 '+(x+r)+' '+(y+r)
 +' A'+(r*.78)+' '+(r*.78)+' 0 1 1 '+(x+r)+' '+(y-r)+'Z" fill="#ffe9a8" stroke="#e9c46a" stroke-width="5"/>'
 +'<circle cx="'+(x-r*.2)+'" cy="'+(y-4)+'" r="4" fill="#7f4f24"/>'
 +'<path d="M'+(x-r*.45)+' '+(y+r*.3)+' Q'+(x-r*.1)+' '+(y+r*.55)+' '+(x+r*.2)+' '+(y+r*.3)
 +'" fill="none" stroke="#7f4f24" stroke-width="4" stroke-linecap="round"/>';}
function treeArt(x,y,s,leaf){return '<g><path d="M'+x+' '+y+' q6 '+(-58*s)+' -2 '+(-104*s)
 +'" stroke="#8a5a2b" stroke-width="'+(15*s)+'" fill="none" stroke-linecap="round"/>'
 +'<circle cx="'+(x-34*s)+'" cy="'+(y-112*s)+'" r="'+(38*s)+'" fill="'+leaf+'"/>'
 +'<circle cx="'+(x+32*s)+'" cy="'+(y-116*s)+'" r="'+(42*s)+'" fill="'+leaf+'"/>'
 +'<circle cx="'+x+'" cy="'+(y-146*s)+'" r="'+(46*s)+'" fill="'+leaf+'"/>'
 +'<circle cx="'+(x-18*s)+'" cy="'+(y-128*s)+'" r="'+(7*s)+'" fill="#ef476f"/>'
 +'<circle cx="'+(x+24*s)+'" cy="'+(y-104*s)+'" r="'+(7*s)+'" fill="#ffd166"/></g>';}
function flowerArt(x,y,s,petal){var p="";for(var i=0;i<6;i++){var a=i*Math.PI/3;
 p+='<ellipse cx="'+(x+Math.cos(a)*13*s)+'" cy="'+(y-34*s+Math.sin(a)*13*s)+'" rx="'+(11*s)
 +'" ry="'+(8*s)+'" fill="'+petal+'" transform="rotate('+(i*60)+' '+(x+Math.cos(a)*13*s)+' '+(y-34*s+Math.sin(a)*13*s)+')"/>';}
 return '<path d="M'+x+' '+y+' q-4 '+(-18*s)+' 0 '+(-34*s)+'" stroke="#2a9d4a" stroke-width="'+(5*s)
 +'" fill="none" stroke-linecap="round"/><ellipse cx="'+(x+11*s)+'" cy="'+(y-15*s)+'" rx="'+(11*s)
 +'" ry="'+(6*s)+'" fill="#57cc6a" transform="rotate(-28 '+(x+11*s)+' '+(y-15*s)+')"/>'+p
 +'<circle cx="'+x+'" cy="'+(y-34*s)+'" r="'+(9*s)+'" fill="#ffd60a"/>';}
function kidArt(x,y,s,o){o=o||{};var skin=o.skin||"#ffd9b3",hair=o.hair||"#5b3a29",
 shirt=o.shirt||"#ef5da8",pants=o.pants||"#3d8bfd";
 var armL=o.pose==="wave"
  ?'<path d="M'+(x-26*s)+' '+(y-96*s)+' q'+(-34*s)+' '+(-28*s)+' '+(-30*s)+' '+(-58*s)+'" stroke="'+skin+'" stroke-width="'+(13*s)+'" fill="none" stroke-linecap="round"/>'
  :'<path d="M'+(x-26*s)+' '+(y-96*s)+' q'+(-26*s)+' '+(24*s)+' '+(-18*s)+' '+(50*s)+'" stroke="'+skin+'" stroke-width="'+(13*s)+'" fill="none" stroke-linecap="round"/>';
 var armR=o.pose==="hold"
  ?'<path d="M'+(x+26*s)+' '+(y-96*s)+' q'+(38*s)+' '+(-14*s)+' '+(52*s)+' '+(-38*s)+'" stroke="'+skin+'" stroke-width="'+(13*s)+'" fill="none" stroke-linecap="round"/>'
  :'<path d="M'+(x+26*s)+' '+(y-96*s)+' q'+(26*s)+' '+(24*s)+' '+(18*s)+' '+(50*s)+'" stroke="'+skin+'" stroke-width="'+(13*s)+'" fill="none" stroke-linecap="round"/>';
 var hairTop=o.girl
  ?'<path d="M'+(x-34*s)+' '+(y-138*s)+' a'+(36*s)+' '+(38*s)+' 0 0 1 '+(68*s)+' 0 l'+(4*s)+' '+(34*s)+' q'+(-12*s)+' '+(-14*s)+' '+(-16*s)+' '+(-30*s)+' q'+(-22*s)+' '+(10*s)+' '+(-44*s)+' 0 q'+(-4*s)+' '+(16*s)+' '+(-16*s)+' '+(30*s)+'Z" fill="'+hair+'"/>'
   +'<circle cx="'+(x+30*s)+'" cy="'+(y-166*s)+'" r="'+(10*s)+'" fill="#ffd166"/>'
  :'<path d="M'+(x-34*s)+' '+(y-140*s)+' a'+(36*s)+' '+(36*s)+' 0 0 1 '+(68*s)+' 0 q'+(-16*s)+' '+(-16*s)+' '+(-34*s)+' '+(-8*s)+' q'+(-18*s)+' '+(-8*s)+' '+(-34*s)+' '+(8*s)+'Z" fill="'+hair+'"/>';
 return '<g class="scene-hero">'
  +'<path d="M'+(x-14*s)+' '+(y-52*s)+' l'+(-6*s)+' '+(44*s)+'" stroke="'+pants+'" stroke-width="'+(17*s)+'" stroke-linecap="round"/>'
  +'<path d="M'+(x+14*s)+' '+(y-52*s)+' l'+(8*s)+' '+(44*s)+'" stroke="'+pants+'" stroke-width="'+(17*s)+'" stroke-linecap="round"/>'
  +'<ellipse cx="'+(x-22*s)+'" cy="'+(y-4*s)+'" rx="'+(15*s)+'" ry="'+(7*s)+'" fill="#343a40"/>'
  +'<ellipse cx="'+(x+24*s)+'" cy="'+(y-4*s)+'" rx="'+(15*s)+'" ry="'+(7*s)+'" fill="#343a40"/>'
  +armL+armR
  +'<path d="M'+(x-30*s)+' '+(y-112*s)+' q'+(30*s)+' '+(-14*s)+' '+(60*s)+' 0 l'+(6*s)+' '+(58*s)+' q'+(-36*s)+' '+(12*s)+' '+(-72*s)+' 0Z" fill="'+shirt+'" stroke="rgba(0,0,0,.18)" stroke-width="3"/>'
  +'<circle cx="'+x+'" cy="'+(y-140*s)+'" r="'+(34*s)+'" fill="'+skin+'"/>'+hairTop
  +'<circle cx="'+(x-12*s)+'" cy="'+(y-138*s)+'" r="'+(4.5*s)+'" fill="#28303c"/>'
  +'<circle cx="'+(x+12*s)+'" cy="'+(y-138*s)+'" r="'+(4.5*s)+'" fill="#28303c"/>'
  +'<path d="M'+(x-11*s)+' '+(y-124*s)+' Q'+x+' '+(y-112*s)+' '+(x+11*s)+' '+(y-124*s)+'" fill="none" stroke="#b45000" stroke-width="'+(4.5*s)+'" stroke-linecap="round"/>'
  +'<ellipse cx="'+(x-22*s)+'" cy="'+(y-126*s)+'" rx="'+(8*s)+'" ry="'+(5.5*s)+'" fill="#ffadad"/>'
  +'<ellipse cx="'+(x+22*s)+'" cy="'+(y-126*s)+'" rx="'+(8*s)+'" ry="'+(5.5*s)+'" fill="#ffadad"/></g>';}
function penguinArt(x,y,s){return '<g class="scene-hero">'
 +'<ellipse cx="'+x+'" cy="'+(y-62*s)+'" rx="'+(52*s)+'" ry="'+(66*s)+'" fill="#2b3a55"/>'
 +'<ellipse cx="'+x+'" cy="'+(y-48*s)+'" rx="'+(36*s)+'" ry="'+(50*s)+'" fill="#ffffff"/>'
 +'<path d="M'+(x-48*s)+' '+(y-84*s)+' q'+(-30*s)+' '+(28*s)+' '+(-14*s)+' '+(58*s)+'" stroke="#2b3a55" stroke-width="'+(17*s)+'" fill="none" stroke-linecap="round"/>'
 +'<path d="M'+(x+48*s)+' '+(y-84*s)+' q'+(30*s)+' '+(-24*s)+' '+(38*s)+' '+(-50*s)+'" stroke="#2b3a55" stroke-width="'+(17*s)+'" fill="none" stroke-linecap="round"/>'
 +'<circle cx="'+(x-16*s)+'" cy="'+(y-104*s)+'" r="'+(6*s)+'" fill="#fff"/>'
 +'<circle cx="'+(x+16*s)+'" cy="'+(y-104*s)+'" r="'+(6*s)+'" fill="#fff"/>'
 +'<circle cx="'+(x-16*s)+'" cy="'+(y-104*s)+'" r="'+(3*s)+'" fill="#28303c"/>'
 +'<circle cx="'+(x+16*s)+'" cy="'+(y-104*s)+'" r="'+(3*s)+'" fill="#28303c"/>'
 +'<path d="M'+(x-11*s)+' '+(y-90*s)+' L'+(x+11*s)+' '+(y-90*s)+' L'+x+' '+(y-78*s)+'Z" fill="#fb8500"/>'
 +'<ellipse cx="'+(x-24*s)+'" cy="'+(y-3*s)+'" rx="'+(17*s)+'" ry="'+(7*s)+'" fill="#fb8500"/>'
 +'<ellipse cx="'+(x+24*s)+'" cy="'+(y-3*s)+'" rx="'+(17*s)+'" ry="'+(7*s)+'" fill="#fb8500"/></g>';}
function duckArt(x,y,s){return '<g class="scene-hero">'
 +'<ellipse cx="'+x+'" cy="'+(y-34*s)+'" rx="'+(54*s)+'" ry="'+(38*s)+'" fill="#ffd60a"/>'
 +'<circle cx="'+(x+42*s)+'" cy="'+(y-72*s)+'" r="'+(27*s)+'" fill="#ffd60a"/>'
 +'<ellipse cx="'+(x-8*s)+'" cy="'+(y-42*s)+'" rx="'+(30*s)+'" ry="'+(19*s)+'" fill="#f4b400" transform="rotate(-14 '+x+' '+(y-42*s)+')"/>'
 +'<path d="M'+(x+62*s)+' '+(y-74*s)+' q'+(30*s)+' '+(2*s)+' '+(30*s)+' '+(12*s)+' q'+(-16*s)+' '+(10*s)+' '+(-32*s)+' '+(2*s)+'Z" fill="#fb8500"/>'
 +'<circle cx="'+(x+48*s)+'" cy="'+(y-80*s)+'" r="'+(5*s)+'" fill="#28303c"/>'
 +'<path d="M'+(x-50*s)+' '+(y-52*s)+' l'+(-24*s)+' '+(-18*s)+' l'+(8*s)+' '+(30*s)+'Z" fill="#f4b400"/>'
 +'<path d="M'+(x-14*s)+' '+(y-4*s)+' h'+(24*s)+'" stroke="#fb8500" stroke-width="'+(7*s)+'" stroke-linecap="round"/>'
 +'<path d="M'+(x+18*s)+' '+(y-4*s)+' h'+(24*s)+'" stroke="#fb8500" stroke-width="'+(7*s)+'" stroke-linecap="round"/></g>';}
function catArt(x,y,s,c){c=c||"#f4a259";return '<g class="scene-hero">'
 +'<ellipse cx="'+x+'" cy="'+(y-30*s)+'" rx="'+(46*s)+'" ry="'+(32*s)+'" fill="'+c+'"/>'
 +'<circle cx="'+(x+38*s)+'" cy="'+(y-62*s)+'" r="'+(27*s)+'" fill="'+c+'"/>'
 +'<path d="M'+(x+18*s)+' '+(y-82*s)+' l'+(-4*s)+' '+(-22*s)+' l'+(20*s)+' '+(12*s)+'Z" fill="'+c+'"/>'
 +'<path d="M'+(x+52*s)+' '+(y-84*s)+' l'+(10*s)+' '+(-20*s)+' l'+(8*s)+' '+(24*s)+'Z" fill="'+c+'"/>'
 +'<path d="M'+(x-42*s)+' '+(y-44*s)+' q'+(-34*s)+' '+(-8*s)+' '+(-30*s)+' '+(-42*s)+'" stroke="'+c+'" stroke-width="'+(13*s)+'" fill="none" stroke-linecap="round"/>'
 +'<circle cx="'+(x+30*s)+'" cy="'+(y-66*s)+'" r="'+(4.5*s)+'" fill="#28303c"/>'
 +'<circle cx="'+(x+48*s)+'" cy="'+(y-66*s)+'" r="'+(4.5*s)+'" fill="#28303c"/>'
 +'<path d="M'+(x+34*s)+' '+(y-52*s)+' q'+(5*s)+' '+(5*s)+' '+(10*s)+' 0" stroke="#b45000" stroke-width="'+(3.5*s)+'" fill="none" stroke-linecap="round"/>'
 +'<path d="M'+(x-24*s)+' '+(y-6*s)+' h'+(20*s)+' M'+(x+16*s)+' '+(y-6*s)+' h'+(20*s)+'" stroke="#c97b3f" stroke-width="'+(8*s)+'" stroke-linecap="round"/></g>';}
function beeArt(x,y,s){return '<g class="scene-hero scene-float">'
 +'<ellipse cx="'+(x-16*s)+'" cy="'+(y-58*s)+'" rx="'+(26*s)+'" ry="'+(15*s)+'" fill="#dff4ff" opacity=".9" transform="rotate(-28 '+(x-16*s)+' '+(y-58*s)+')"/>'
 +'<ellipse cx="'+(x+22*s)+'" cy="'+(y-58*s)+'" rx="'+(24*s)+'" ry="'+(14*s)+'" fill="#dff4ff" opacity=".9" transform="rotate(24 '+(x+22*s)+' '+(y-58*s)+')"/>'
 +'<ellipse cx="'+x+'" cy="'+(y-34*s)+'" rx="'+(42*s)+'" ry="'+(34*s)+'" fill="#ffd60a"/>'
 +'<path d="M'+(x-14*s)+' '+(y-66*s)+' q'+(8*s)+' '+(32*s)+' 0 '+(64*s)+'" stroke="#343a40" stroke-width="'+(13*s)+'" fill="none"/>'
 +'<path d="M'+(x+14*s)+' '+(y-66*s)+' q'+(8*s)+' '+(32*s)+' 0 '+(64*s)+'" stroke="#343a40" stroke-width="'+(13*s)+'" fill="none"/>'
 +'<circle cx="'+(x+30*s)+'" cy="'+(y-42*s)+'" r="'+(5*s)+'" fill="#28303c"/>'
 +'<path d="M'+(x+24*s)+' '+(y-28*s)+' q'+(8*s)+' '+(7*s)+' '+(16*s)+' 0" stroke="#7f4f24" stroke-width="'+(4*s)+'" fill="none" stroke-linecap="round"/></g>';}
function snailArt(x,y,s){return '<g class="scene-hero">'
 +'<path d="M'+(x-58*s)+' '+y+' q'+(10*s)+' '+(-30*s)+' '+(58*s)+' '+(-30*s)+' q'+(52*s)+' 0 '+(62*s)+' '+(14*s)+' q'+(6*s)+' '+(16*s)+' '+(-14*s)+' '+(16*s)+'Z" fill="#8ac926"/>'
 +'<circle cx="'+(x-24*s)+'" cy="'+(y-62*s)+'" r="'+(46*s)+'" fill="#ff9f1c"/>'
 +'<circle cx="'+(x-24*s)+'" cy="'+(y-62*s)+'" r="'+(32*s)+'" fill="#ffb703"/>'
 +'<circle cx="'+(x-24*s)+'" cy="'+(y-62*s)+'" r="'+(18*s)+'" fill="#ff9f1c"/>'
 +'<path d="M'+(x+44*s)+' '+(y-28*s)+' q'+(4*s)+' '+(-34*s)+' '+(-8*s)+' '+(-52*s)+'" stroke="#8ac926" stroke-width="'+(9*s)+'" fill="none" stroke-linecap="round"/>'
 +'<path d="M'+(x+58*s)+' '+(y-28*s)+' q'+(10*s)+' '+(-32*s)+' '+(24*s)+' '+(-44*s)+'" stroke="#8ac926" stroke-width="'+(9*s)+'" fill="none" stroke-linecap="round"/>'
 +'<circle cx="'+(x+36*s)+'" cy="'+(y-82*s)+'" r="'+(7*s)+'" fill="#28303c"/>'
 +'<circle cx="'+(x+84*s)+'" cy="'+(y-74*s)+'" r="'+(7*s)+'" fill="#28303c"/>'
 +'<circle cx="'+(x+50*s)+'" cy="'+(y-18*s)+'" r="'+(4.5*s)+'" fill="#28303c"/></g>';}
function bugArt(x,y,s){return '<g class="scene-hero">'
 +'<ellipse cx="'+x+'" cy="'+(y-34*s)+'" rx="'+(38*s)+'" ry="'+(34*s)+'" fill="#6a4c93"/>'
 +'<circle cx="'+(x+34*s)+'" cy="'+(y-52*s)+'" r="'+(22*s)+'" fill="#8e6cc8"/>'
 +'<circle cx="'+(x-14*s)+'" cy="'+(y-48*s)+'" r="'+(8*s)+'" fill="#ffd166"/>'
 +'<circle cx="'+(x+8*s)+'" cy="'+(y-26*s)+'" r="'+(7*s)+'" fill="#ffd166"/>'
 +'<circle cx="'+(x+40*s)+'" cy="'+(y-58*s)+'" r="'+(5*s)+'" fill="#28303c"/>'
 +'<path d="M'+(x+28*s)+' '+(y-72*s)+' q'+(-8*s)+' '+(-22*s)+' '+(-24*s)+' '+(-26*s)+' M'+(x+44*s)+' '+(y-72*s)+' q'+(6*s)+' '+(-22*s)+' '+(22*s)+' '+(-28*s)+'" stroke="#343a40" stroke-width="'+(5*s)+'" fill="none" stroke-linecap="round"/>'
 +'<path d="M'+(x-26*s)+' '+(y-8*s)+' l'+(-14*s)+' '+(8*s)+' M'+x+' '+(y-4*s)+' v'+(6*s)+' M'+(x+26*s)+' '+(y-8*s)+' l'+(14*s)+' '+(8*s)+'" stroke="#343a40" stroke-width="'+(7*s)+'" stroke-linecap="round"/></g>';}
function birdArt(x,y,s,c){c=c||"#4cc9f0";return '<g class="scene-float">'
 +'<ellipse cx="'+x+'" cy="'+y+'" rx="'+(42*s)+'" ry="'+(32*s)+'" fill="'+c+'"/>'
 +'<circle cx="'+(x+34*s)+'" cy="'+(y-26*s)+'" r="'+(23*s)+'" fill="'+c+'"/>'
 +'<path d="M'+(x-16*s)+' '+(y-8*s)+' q'+(26*s)+' '+(-34*s)+' '+(52*s)+' '+(-12*s)+' q'+(-24*s)+' '+(30*s)+' '+(-52*s)+' '+(12*s)+'Z" fill="#4361ee"/>'
 +'<path d="M'+(x+52*s)+' '+(y-28*s)+' l'+(24*s)+' '+(7*s)+' l'+(-24*s)+' '+(9*s)+'Z" fill="#fb8500"/>'
 +'<circle cx="'+(x+40*s)+'" cy="'+(y-32*s)+'" r="'+(5*s)+'" fill="#28303c"/>'
 +'<path d="M'+(x-40*s)+' '+(y-8*s)+' l'+(-26*s)+' '+(-14*s)+' l'+(6*s)+' '+(28*s)+'Z" fill="#4361ee"/></g>';}
function fishArt(x,y,s,c){c=c||"#ff8c42";return '<g class="scene-float">'
 +'<path d="M'+(x-58*s)+' '+y+' q'+(44*s)+' '+(-40*s)+' '+(96*s)+' 0 q'+(-52*s)+' '+(40*s)+' '+(-96*s)+' 0Z" fill="'+c+'"/>'
 +'<path d="M'+(x-52*s)+' '+y+' l'+(-34*s)+' '+(-28*s)+' v'+(56*s)+'Z" fill="#f45d22"/>'
 +'<circle cx="'+(x+16*s)+'" cy="'+(y-8*s)+'" r="'+(6*s)+'" fill="#28303c"/>'
 +'<path d="M'+(x-12*s)+' '+y+' q'+(14*s)+' '+(-20*s)+' '+(30*s)+' '+(-6*s)+' q'+(-14*s)+' '+(18*s)+' '+(-30*s)+' '+(6*s)+'Z" fill="#ffd166"/>'
 +'<circle cx="'+(x+58*s)+'" cy="'+(y-34*s)+'" r="'+(7*s)+'" fill="#dff4ff" opacity=".85"/>'
 +'<circle cx="'+(x+76*s)+'" cy="'+(y-56*s)+'" r="'+(5*s)+'" fill="#dff4ff" opacity=".85"/></g>';}
function heartArt(x,y,s,c){return '<path d="M'+x+' '+(y+22*s)+' C'+(x-44*s)+' '+(y-8*s)+' '+(x-30*s)+' '+(y-38*s)+' '+x+' '+(y-18*s)
 +' C'+(x+30*s)+' '+(y-38*s)+' '+(x+44*s)+' '+(y-8*s)+' '+x+' '+(y+22*s)+'Z" fill="'+(c||"#ef476f")+'"/>';}
function propArt(kind,x,y,s){
 switch(kind){
 case "kite":return '<g class="scene-float"><path d="M'+x+' '+(y-92*s)+' L'+(x+52*s)+' '+(y-34*s)+' L'+x+' '+(y+34*s)+' L'+(x-52*s)+' '+(y-34*s)+'Z" fill="#ef476f" stroke="#c9184a" stroke-width="4"/>'
  +'<path d="M'+x+' '+(y-92*s)+' L'+x+' '+(y+34*s)+' M'+(x-52*s)+' '+(y-34*s)+' L'+(x+52*s)+' '+(y-34*s)+'" stroke="#ffd166" stroke-width="5"/>'
  +'<path d="M'+x+' '+(y+34*s)+' q'+(-26*s)+' '+(34*s)+' '+(4*s)+' '+(58*s)+' q'+(28*s)+' '+(22*s)+' '+(8*s)+' '+(52*s)+'" fill="none" stroke="#4361ee" stroke-width="4" stroke-dasharray="8 7"/>'
  +'<path d="M'+(x-14*s)+' '+(y+66*s)+' l'+(28*s)+' '+(10*s)+' l'+(-28*s)+' '+(10*s)+'Z" fill="#ffd166"/></g>';
 case "rainbow":return '<g fill="none" stroke-width="'+(17*s)+'" stroke-linecap="round">'
  +'<path d="M'+(x-110*s)+' '+y+' A'+(110*s)+' '+(110*s)+' 0 0 1 '+(x+110*s)+' '+y+'" stroke="#ef476f"/>'
  +'<path d="M'+(x-90*s)+' '+y+' A'+(90*s)+' '+(90*s)+' 0 0 1 '+(x+90*s)+' '+y+'" stroke="#fb8500"/>'
  +'<path d="M'+(x-70*s)+' '+y+' A'+(70*s)+' '+(70*s)+' 0 0 1 '+(x+70*s)+' '+y+'" stroke="#ffd60a"/>'
  +'<path d="M'+(x-50*s)+' '+y+' A'+(50*s)+' '+(50*s)+' 0 0 1 '+(x+50*s)+' '+y+'" stroke="#57cc6a"/>'
  +'<path d="M'+(x-30*s)+' '+y+' A'+(30*s)+' '+(30*s)+' 0 0 1 '+(x+30*s)+' '+y+'" stroke="#4cc9f0"/></g>'
  +cloud(x-112*s,y,0.85*s)+cloud(x+112*s,y,0.85*s);
 case "rain":return cloud(x,y-86*s,1.25*s,"#dbeafe")
  +'<g stroke="#4cc9f0" stroke-width="'+(7*s)+'" stroke-linecap="round">'
  +[-58,-24,12,48].map(function(dx){return '<line x1="'+(x+dx*s)+'" y1="'+(y-44*s)+'" x2="'+(x+(dx-12)*s)+'" y2="'+(y+8*s)+'"/>';}).join("")+'</g>';
 case "snow":return '<g fill="#ffffff">'+[-70,-30,10,52,84].map(function(dx,i){
   return '<circle cx="'+(x+dx*s)+'" cy="'+(y-(70-i*17)*s)+'" r="'+((7+i%3*3)*s)+'"/>';}).join("")+'</g>'
  +'<circle cx="'+x+'" cy="'+(y-18*s)+'" r="'+(30*s)+'" fill="#fff"/><circle cx="'+x+'" cy="'+(y-62*s)+'" r="'+(21*s)+'" fill="#fff"/>'
  +'<circle cx="'+(x-7*s)+'" cy="'+(y-66*s)+'" r="'+(3.5*s)+'" fill="#28303c"/><circle cx="'+(x+7*s)+'" cy="'+(y-66*s)+'" r="'+(3.5*s)+'" fill="#28303c"/>'
  +'<path d="M'+x+' '+(y-60*s)+' l'+(18*s)+' '+(5*s)+' l'+(-18*s)+' '+(5*s)+'Z" fill="#fb8500"/>';
 case "seed":return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+(76*s)+'" ry="'+(24*s)+'" fill="#7f4f24"/>'
  +'<ellipse cx="'+x+'" cy="'+(y-30*s)+'" rx="'+(24*s)+'" ry="'+(32*s)+'" fill="#b08968" transform="rotate(18 '+x+' '+(y-30*s)+')"/>'
  +'<circle cx="'+(x-8*s)+'" cy="'+(y-38*s)+'" r="'+(4*s)+'" fill="#28303c"/><circle cx="'+(x+10*s)+'" cy="'+(y-38*s)+'" r="'+(4*s)+'" fill="#28303c"/>'
  +'<path d="M'+(x-8*s)+' '+(y-24*s)+' Q'+x+' '+(y-16*s)+' '+(x+10*s)+' '+(y-24*s)+'" stroke="#5b3a29" stroke-width="'+(4*s)+'" fill="none" stroke-linecap="round"/>';
 case "sprout":return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+(70*s)+'" ry="'+(20*s)+'" fill="#7f4f24"/>'
  +'<path d="M'+x+' '+y+' q'+(-4*s)+' '+(-52*s)+' '+(6*s)+' '+(-88*s)+'" stroke="#2a9d4a" stroke-width="'+(9*s)+'" fill="none" stroke-linecap="round"/>'
  +'<ellipse cx="'+(x-30*s)+'" cy="'+(y-92*s)+'" rx="'+(34*s)+'" ry="'+(17*s)+'" fill="#57cc6a" transform="rotate(-32 '+(x-30*s)+' '+(y-92*s)+')"/>'
  +'<ellipse cx="'+(x+38*s)+'" cy="'+(y-104*s)+'" rx="'+(36*s)+'" ry="'+(18*s)+'" fill="#38b000" transform="rotate(28 '+(x+38*s)+' '+(y-104*s)+')"/>';
 case "sunflower":var petals="";for(var i=0;i<12;i++){var a=i*Math.PI/6;
   petals+='<ellipse cx="'+(x+Math.cos(a)*48*s)+'" cy="'+(y-118*s+Math.sin(a)*48*s)+'" rx="'+(24*s)+'" ry="'+(13*s)
   +'" fill="#ffd60a" transform="rotate('+(i*30)+' '+(x+Math.cos(a)*48*s)+' '+(y-118*s+Math.sin(a)*48*s)+')"/>';}
  return '<path d="M'+x+' '+y+' q'+(6*s)+' '+(-58*s)+' 0 '+(-104*s)+'" stroke="#2a9d4a" stroke-width="'+(10*s)+'" fill="none" stroke-linecap="round"/>'
  +'<ellipse cx="'+(x-30*s)+'" cy="'+(y-52*s)+'" rx="'+(30*s)+'" ry="'+(14*s)+'" fill="#57cc6a" transform="rotate(-28 '+(x-30*s)+' '+(y-52*s)+')"/>'
  +petals+'<circle cx="'+x+'" cy="'+(y-118*s)+'" r="'+(38*s)+'" fill="#8a5a2b"/>'
  +'<circle cx="'+(x-13*s)+'" cy="'+(y-126*s)+'" r="'+(5*s)+'" fill="#fff"/><circle cx="'+(x+13*s)+'" cy="'+(y-126*s)+'" r="'+(5*s)+'" fill="#fff"/>'
  +'<path d="M'+(x-14*s)+' '+(y-106*s)+' Q'+x+' '+(y-94*s)+' '+(x+14*s)+' '+(y-106*s)+'" stroke="#fff" stroke-width="'+(5*s)+'" fill="none" stroke-linecap="round"/>';
 case "bus":return '<g><rect x="'+(x-112*s)+'" y="'+(y-118*s)+'" width="'+(224*s)+'" height="'+(104*s)+'" rx="'+(24*s)+'" fill="#e63946"/>'
  +'<rect x="'+(x-112*s)+'" y="'+(y-52*s)+'" width="'+(224*s)+'" height="'+(18*s)+'" fill="#ffd166"/>'
  +[-78,-28,24].map(function(dx){return '<rect x="'+(x+dx*s)+'" y="'+(y-102*s)+'" width="'+(42*s)+'" height="'+(38*s)+'" rx="'+(8*s)+'" fill="#dff4ff"/>';}).join("")
  +'<rect x="'+(x+76*s)+'" y="'+(y-102*s)+'" width="'+(28*s)+'" height="'+(76*s)+'" rx="'+(8*s)+'" fill="#ffb3c1"/>'
  +'<circle cx="'+(x-68*s)+'" cy="'+(y-8*s)+'" r="'+(24*s)+'" fill="#343a40"/><circle cx="'+(x-68*s)+'" cy="'+(y-8*s)+'" r="'+(11*s)+'" fill="#ced4da"/>'
  +'<circle cx="'+(x+70*s)+'" cy="'+(y-8*s)+'" r="'+(24*s)+'" fill="#343a40"/><circle cx="'+(x+70*s)+'" cy="'+(y-8*s)+'" r="'+(11*s)+'" fill="#ced4da"/>'
  +'<circle cx="'+(x+104*s)+'" cy="'+(y-42*s)+'" r="'+(8*s)+'" fill="#ffe9a8"/></g>';
 case "bridge":return '<path d="M'+(x-130*s)+' '+y+' Q'+x+' '+(y-118*s)+' '+(x+130*s)+' '+y+'" fill="none" stroke="#b08968" stroke-width="'+(20*s)+'"/>'
  +'<path d="M'+(x-130*s)+' '+(y-22*s)+' Q'+x+' '+(y-140*s)+' '+(x+130*s)+' '+(y-22*s)+'" fill="none" stroke="#8a5a2b" stroke-width="'+(8*s)+'"/>'
  +[-86,-42,0,42,86].map(function(dx){var yy=y-22*s-Math.cos(dx/130*Math.PI/2)*74*s;
    return '<line x1="'+(x+dx*s)+'" y1="'+yy+'" x2="'+(x+dx*s)+'" y2="'+(y-6*s)+'" stroke="#8a5a2b" stroke-width="'+(7*s)+'"/>';}).join("");
 case "house":return '<rect x="'+(x-72*s)+'" y="'+(y-92*s)+'" width="'+(144*s)+'" height="'+(92*s)+'" rx="'+(8*s)+'" fill="#fff3d6"/>'
  +'<path d="M'+(x-88*s)+' '+(y-88*s)+' L'+x+' '+(y-154*s)+' L'+(x+88*s)+' '+(y-88*s)+'Z" fill="#e63946"/>'
  +'<rect x="'+(x-20*s)+'" y="'+(y-58*s)+'" width="'+(40*s)+'" height="'+(58*s)+'" rx="'+(16*s)+'" fill="#8a5a2b"/>'
  +'<rect x="'+(x-58*s)+'" y="'+(y-72*s)+'" width="'+(30*s)+'" height="'+(30*s)+'" rx="'+(6*s)+'" fill="#a9d6ff"/>'
  +'<rect x="'+(x+30*s)+'" y="'+(y-72*s)+'" width="'+(30*s)+'" height="'+(30*s)+'" rx="'+(6*s)+'" fill="#a9d6ff"/>'
  +'<circle cx="'+(x+12*s)+'" cy="'+(y-30*s)+'" r="'+(4*s)+'" fill="#ffd166"/>';
 case "shops":return propArt("house",x-58*s,y,0.82*s)
  +'<rect x="'+(x+18*s)+'" y="'+(y-86*s)+'" width="'+(92*s)+'" height="'+(86*s)+'" fill="#ffe5ec"/>'
  +'<path d="M'+(x+8*s)+' '+(y-84*s)+' h'+(112*s)+' l'+(-12*s)+' '+(24*s)+' h'+(-88*s)+'Z" fill="#ef5da8"/>'
  +'<rect x="'+(x+38*s)+'" y="'+(y-48*s)+'" width="'+(52*s)+'" height="'+(34*s)+'" rx="'+(6*s)+'" fill="#a9d6ff"/>';
 case "butterfly":return '<g class="scene-float">'
  +'<ellipse cx="'+(x-34*s)+'" cy="'+(y-58*s)+'" rx="'+(38*s)+'" ry="'+(26*s)+'" fill="#c77dff" transform="rotate(-30 '+(x-34*s)+' '+(y-58*s)+')"/>'
  +'<ellipse cx="'+(x+34*s)+'" cy="'+(y-58*s)+'" rx="'+(38*s)+'" ry="'+(26*s)+'" fill="#ff8fab" transform="rotate(30 '+(x+34*s)+' '+(y-58*s)+')"/>'
  +'<ellipse cx="'+(x-28*s)+'" cy="'+(y-18*s)+'" rx="'+(30*s)+'" ry="'+(20*s)+'" fill="#9d4edd" transform="rotate(28 '+(x-28*s)+' '+(y-18*s)+')"/>'
  +'<ellipse cx="'+(x+28*s)+'" cy="'+(y-18*s)+'" rx="'+(30*s)+'" ry="'+(20*s)+'" fill="#ffb3c1" transform="rotate(-28 '+(x+28*s)+' '+(y-18*s)+')"/>'
  +'<ellipse cx="'+x+'" cy="'+(y-38*s)+'" rx="'+(10*s)+'" ry="'+(38*s)+'" fill="#343a40"/>'
  +'<path d="M'+x+' '+(y-72*s)+' q'+(-20*s)+' '+(-24*s)+' '+(-34*s)+' '+(-26*s)+' M'+x+' '+(y-72*s)+' q'+(20*s)+' '+(-24*s)+' '+(34*s)+' '+(-26*s)+'" stroke="#343a40" stroke-width="'+(5*s)+'" fill="none" stroke-linecap="round"/></g>';
 case "strawberry":return '<path d="M'+x+' '+(y+8*s)+' C'+(x-52*s)+' '+(y-34*s)+' '+(x-38*s)+' '+(y-84*s)+' '+x+' '+(y-78*s)
  +' C'+(x+38*s)+' '+(y-84*s)+' '+(x+52*s)+' '+(y-34*s)+' '+x+' '+(y+8*s)+'Z" fill="#ef476f"/>'
  +'<path d="M'+(x-34*s)+' '+(y-78*s)+' q'+(18*s)+' '+(-20*s)+' '+(34*s)+' '+(-4*s)+' q'+(16*s)+' '+(-16*s)+' '+(34*s)+' '+(4*s)+' q'+(-20*s)+' '+(14*s)+' '+(-34*s)+' '+(4*s)+' q'+(-14*s)+' '+(10*s)+' '+(-34*s)+' '+(-8*s)+'Z" fill="#38b000"/>'
  +[[-22,-52],[0,-62],[22,-50],[-12,-28],[14,-26],[0,-8]].map(function(p){
   return '<ellipse cx="'+(x+p[0]*s)+'" cy="'+(y+p[1]*s)+'" rx="'+(4*s)+'" ry="'+(6*s)+'" fill="#ffe5ec"/>';}).join("");
 case "water":return '<path d="M'+(x-34*s)+' '+(y-92*s)+' h'+(58*s)+' l'+(18*s)+' '+(34*s)+' h'+(-86*s)+'Z" fill="#4cc9f0"/>'
  +'<path d="M'+(x+28*s)+' '+(y-78*s)+' q'+(44*s)+' '+(10*s)+' '+(52*s)+' '+(40*s)+'" stroke="#4361ee" stroke-width="'+(11*s)+'" fill="none" stroke-linecap="round"/>'
  +'<g stroke="#4cc9f0" stroke-width="'+(6*s)+'" stroke-linecap="round">'
  +[64,82,100].map(function(dx){return '<line x1="'+(x+dx*s)+'" y1="'+(y-28*s)+'" x2="'+(x+(dx-8)*s)+'" y2="'+(y+12*s)+'"/>';}).join("")+'</g>';
 case "mat":return '<g transform="rotate(-4 '+x+' '+y+')"><rect x="'+(x-104*s)+'" y="'+(y-24*s)+'" width="'+(208*s)+'" height="'+(34*s)+'" rx="'+(16*s)+'" fill="#ff8fab"/>'
  +'<rect x="'+(x-104*s)+'" y="'+(y-24*s)+'" width="'+(208*s)+'" height="'+(11*s)+'" fill="#ffd166"/>'
  +'<rect x="'+(x-104*s)+'" y="'+(y-2*s)+'" width="'+(208*s)+'" height="'+(11*s)+'" fill="#4cc9f0"/></g>';
 case "chair":return '<rect x="'+(x-46*s)+'" y="'+(y-118*s)+'" width="'+(92*s)+'" height="'+(78*s)+'" rx="'+(16*s)+'" fill="#b08968"/>'
  +'<rect x="'+(x-58*s)+'" y="'+(y-46*s)+'" width="'+(116*s)+'" height="'+(22*s)+'" rx="'+(10*s)+'" fill="#8a5a2b"/>'
  +'<path d="M'+(x-42*s)+' '+(y-24*s)+' v'+(24*s)+' M'+(x+42*s)+' '+(y-24*s)+' v'+(24*s)+'" stroke="#8a5a2b" stroke-width="'+(13*s)+'" stroke-linecap="round"/>';
 case "tin":return '<rect x="'+(x-42*s)+'" y="'+(y-96*s)+'" width="'+(84*s)+'" height="'+(96*s)+'" rx="'+(12*s)+'" fill="#ced4da"/>'
  +'<ellipse cx="'+x+'" cy="'+(y-96*s)+'" rx="'+(42*s)+'" ry="'+(13*s)+'" fill="#e9ecef"/>'
  +'<rect x="'+(x-42*s)+'" y="'+(y-64*s)+'" width="'+(84*s)+'" height="'+(34*s)+'" fill="#ef476f"/>'
  +'<circle cx="'+x+'" cy="'+(y-47*s)+'" r="'+(11*s)+'" fill="#ffd166"/>';
 case "pan":return '<circle cx="'+x+'" cy="'+(y-42*s)+'" r="'+(52*s)+'" fill="#343a40"/>'
  +'<circle cx="'+x+'" cy="'+(y-42*s)+'" r="'+(40*s)+'" fill="#495057"/>'
  +'<path d="M'+(x+44*s)+' '+(y-54*s)+' l'+(66*s)+' '+(-24*s)+'" stroke="#343a40" stroke-width="'+(16*s)+'" stroke-linecap="round"/>'
  +'<ellipse cx="'+x+'" cy="'+(y-42*s)+'" rx="'+(24*s)+'" ry="'+(18*s)+'" fill="#fff"/>'
  +'<circle cx="'+x+'" cy="'+(y-42*s)+'" r="'+(11*s)+'" fill="#ffb703"/>';
 case "drum":return '<ellipse cx="'+x+'" cy="'+(y-78*s)+'" rx="'+(62*s)+'" ry="'+(18*s)+'" fill="#fff3d6"/>'
  +'<path d="M'+(x-62*s)+' '+(y-78*s)+' v'+(58*s)+' a'+(62*s)+' '+(18*s)+' 0 0 0 '+(124*s)+' 0 v'+(-58*s)+'" fill="#e63946"/>'
  +'<path d="M'+(x-40*s)+' '+(y-118*s)+' l'+(34*s)+' '+(34*s)+' M'+(x+44*s)+' '+(y-120*s)+' l'+(-30*s)+' '+(36*s)+'" stroke="#b08968" stroke-width="'+(9*s)+'" stroke-linecap="round"/>'
  +'<circle cx="'+(x-44*s)+'" cy="'+(y-122*s)+'" r="'+(10*s)+'" fill="#ffd166"/><circle cx="'+(x+48*s)+'" cy="'+(y-124*s)+'" r="'+(10*s)+'" fill="#ffd166"/>';
 case "mud":return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+(104*s)+'" ry="'+(28*s)+'" fill="#8a5a2b"/>'
  +'<ellipse cx="'+(x-36*s)+'" cy="'+(y-8*s)+'" rx="'+(42*s)+'" ry="'+(15*s)+'" fill="#a47148"/>'
  +'<circle cx="'+(x+34*s)+'" cy="'+(y-12*s)+'" r="'+(10*s)+'" fill="#6f4518"/>'
  +'<circle cx="'+(x+66*s)+'" cy="'+(y-4*s)+'" r="'+(7*s)+'" fill="#6f4518"/>';
 case "tub":return '<path d="M'+(x-96*s)+' '+(y-66*s)+' h'+(192*s)+' q'+(-8*s)+' '+(58*s)+' '+(-52*s)+' '+(66*s)+' h'+(-88*s)+' q'+(-44*s)+' '+(-8*s)+' '+(-52*s)+' '+(-66*s)+'Z" fill="#a9d6ff"/>'
  +'<ellipse cx="'+x+'" cy="'+(y-66*s)+'" rx="'+(96*s)+'" ry="'+(18*s)+'" fill="#dff4ff"/>'
  +[-58,-18,26,62].map(function(dx,i){return '<circle cx="'+(x+dx*s)+'" cy="'+(y-(76+i%2*14)*s)+'" r="'+((13+i%3*4)*s)+'" fill="#fff" opacity=".92"/>';}).join("");
 case "bun":return '<ellipse cx="'+x+'" cy="'+(y-34*s)+'" rx="'+(64*s)+'" ry="'+(42*s)+'" fill="#e9b872"/>'
  +'<path d="M'+(x-44*s)+' '+(y-52*s)+' q'+(44*s)+' '+(-24*s)+' '+(88*s)+' 0" stroke="#c98a4b" stroke-width="'+(8*s)+'" fill="none" stroke-linecap="round"/>'
  +[[-26,-58],[0,-66],[28,-56]].map(function(p){return '<ellipse cx="'+(x+p[0]*s)+'" cy="'+(y+p[1]*s)+'" rx="'+(6*s)+'" ry="'+(3.5*s)+'" fill="#fff3d6"/>';}).join("");
 case "cup":return '<path d="M'+(x-44*s)+' '+(y-92*s)+' h'+(88*s)+' l'+(-10*s)+' '+(92*s)+' h'+(-68*s)+'Z" fill="#4cc9f0"/>'
  +'<path d="M'+(x+40*s)+' '+(y-72*s)+' q'+(42*s)+' '+(8*s)+' '+(34*s)+' '+(38*s)+' q'+(-6*s)+' '+(26*s)+' '+(-40*s)+' '+(24*s)+'" fill="none" stroke="#4361ee" stroke-width="'+(11*s)+'"/>'
  +'<ellipse cx="'+x+'" cy="'+(y-92*s)+'" rx="'+(44*s)+'" ry="'+(11*s)+'" fill="#dff4ff"/>';
 case "sock":return '<path d="M'+(x-30*s)+' '+(y-116*s)+' h'+(62*s)+' v'+(62*s)+' q'+(44*s)+' '+(18*s)+' '+(38*s)+' '+(44*s)+' q'+(-6*s)+' '+(24*s)+' '+(-38*s)+' '+(20*s)+' h'+(-62*s)+'Z" fill="#ef476f"/>'
  +'<rect x="'+(x-30*s)+'" y="'+(y-116*s)+'" width="'+(62*s)+'" height="'+(20*s)+'" fill="#ffd166"/>'
  +'<path d="M'+(x-30*s)+' '+(y-70*s)+' h'+(62*s)+'" stroke="#fff" stroke-width="'+(9*s)+'"/>';
 case "boat":return '<path d="M'+(x-96*s)+' '+(y-22*s)+' h'+(192*s)+' l'+(-30*s)+' '+(42*s)+' h'+(-132*s)+'Z" fill="#b08968"/>'
  +'<path d="M'+x+' '+(y-24*s)+' v'+(-112*s)+'" stroke="#8a5a2b" stroke-width="'+(9*s)+'" stroke-linecap="round"/>'
  +'<path d="M'+(x+8*s)+' '+(y-132*s)+' L'+(x+8*s)+' '+(y-34*s)+' L'+(x+82*s)+' '+(y-34*s)+'Z" fill="#ffffff"/>'
  +'<path d="M'+(x-8*s)+' '+(y-118*s)+' L'+(x-8*s)+' '+(y-34*s)+' L'+(x-66*s)+' '+(y-34*s)+'Z" fill="#ffd166"/>'
  +'<path d="M'+x+' '+(y-136*s)+' l'+(34*s)+' '+(10*s)+' l'+(-34*s)+' '+(10*s)+'Z" fill="#ef476f"/>';
 case "ring":return '<circle cx="'+x+'" cy="'+(y-34*s)+'" r="'+(42*s)+'" fill="none" stroke="#ffb703" stroke-width="'+(15*s)+'"/>'
  +'<path d="M'+(x-22*s)+' '+(y-82*s)+' L'+x+' '+(y-118*s)+' L'+(x+22*s)+' '+(y-82*s)+' L'+x+' '+(y-64*s)+'Z" fill="#a9d6ff" stroke="#4cc9f0" stroke-width="4"/>'
  +'<path d="M'+(x+58*s)+' '+(y-108*s)+' l'+(6*s)+' '+(16*s)+' l'+(16*s)+' '+(6*s)+' l'+(-16*s)+' '+(6*s)+' l'+(-6*s)+' '+(16*s)+' l'+(-6*s)+' '+(-16*s)+' l'+(-16*s)+' '+(-6*s)+' l'+(16*s)+' '+(-6*s)+'Z" fill="#ffd166"/>';
 case "box":return '<rect x="'+(x-64*s)+'" y="'+(y-78*s)+'" width="'+(128*s)+'" height="'+(78*s)+'" rx="'+(10*s)+'" fill="#d9a05b"/>'
  +'<path d="M'+(x-64*s)+' '+(y-78*s)+' L'+(x-34*s)+' '+(y-108*s)+' h'+(128*s)+' L'+(x+64*s)+' '+(y-78*s)+'" fill="#b08968"/>'
  +'<path d="M'+x+' '+(y-108*s)+' v'+(108*s)+'" stroke="#8a5a2b" stroke-width="'+(10*s)+'"/>';
 case "bed":return '<rect x="'+(x-110*s)+'" y="'+(y-58*s)+'" width="'+(220*s)+'" height="'+(42*s)+'" rx="'+(14*s)+'" fill="#8e6cc8"/>'
  +'<rect x="'+(x-110*s)+'" y="'+(y-104*s)+'" width="'+(28*s)+'" height="'+(88*s)+'" rx="'+(12*s)+'" fill="#6a4c93"/>'
  +'<rect x="'+(x-76*s)+'" y="'+(y-82*s)+'" width="'+(62*s)+'" height="'+(34*s)+'" rx="'+(15*s)+'" fill="#ffffff"/>'
  +'<path d="M'+(x-16*s)+' '+(y-58*s)+' h'+(126*s)+' v'+(42*s)+' h'+(-126*s)+'Z" fill="#ffd166"/>'
  +moonArt(x+72*s,y-118*s,30*s);
 case "notes":return '<g fill="#6a4c93"><ellipse cx="'+(x-34*s)+'" cy="'+y+'" rx="'+(17*s)+'" ry="'+(13*s)+'" transform="rotate(-18 '+(x-34*s)+' '+y+')"/>'
  +'<rect x="'+(x-20*s)+'" y="'+(y-76*s)+'" width="'+(7*s)+'" height="'+(76*s)+'"/>'
  +'<path d="M'+(x-20*s)+' '+(y-76*s)+' q'+(38*s)+' '+(8*s)+' '+(34*s)+' '+(38*s)+' q'+(-8*s)+' '+(-22*s)+' '+(-34*s)+' '+(-24*s)+'Z"/>'
  +'<ellipse cx="'+(x+52*s)+'" cy="'+(y-24*s)+'" rx="'+(15*s)+'" ry="'+(11*s)+'" transform="rotate(-18 '+(x+52*s)+' '+(y-24*s)+')"/>'
  +'<rect x="'+(x+64*s)+'" y="'+(y-92*s)+'" width="'+(6*s)+'" height="'+(68*s)+'"/></g>';
 case "ant":return '<g class="scene-hero"><ellipse cx="'+(x-34*s)+'" cy="'+(y-26*s)+'" rx="'+(34*s)+'" ry="'+(26*s)+'" fill="#7f4f24"/>'
  +'<ellipse cx="'+(x+8*s)+'" cy="'+(y-30*s)+'" rx="'+(24*s)+'" ry="'+(21*s)+'" fill="#9c6644"/>'
  +'<circle cx="'+(x+42*s)+'" cy="'+(y-44*s)+'" r="'+(21*s)+'" fill="#7f4f24"/>'
  +'<circle cx="'+(x+48*s)+'" cy="'+(y-50*s)+'" r="'+(4.5*s)+'" fill="#fff"/>'
  +'<path d="M'+(x+36*s)+' '+(y-62*s)+' q'+(-10*s)+' '+(-24*s)+' '+(-28*s)+' '+(-28*s)+' M'+(x+52*s)+' '+(y-62*s)+' q'+(8*s)+' '+(-24*s)+' '+(26*s)+' '+(-30*s)+'" stroke="#343a40" stroke-width="'+(5*s)+'" fill="none" stroke-linecap="round"/>'
  +'<path d="M'+(x-12*s)+' '+(y-8*s)+' l'+(-16*s)+' '+(10*s)+' M'+(x+10*s)+' '+(y-8*s)+' l'+(-4*s)+' '+(12*s)+' M'+(x+30*s)+' '+(y-12*s)+' l'+(14*s)+' '+(12*s)+'" stroke="#343a40" stroke-width="'+(7*s)+'" stroke-linecap="round"/></g>';
 case "nap":return moonArt(x-30*s,y-84*s,42*s)
  +'<text x="'+(x+34*s)+'" y="'+(y-84*s)+'" font-size="'+(44*s)+'" font-weight="bold" fill="#6a4c93">Z</text>'
  +'<text x="'+(x+70*s)+'" y="'+(y-116*s)+'" font-size="'+(32*s)+'" font-weight="bold" fill="#9d4edd">z</text>';
 case "heart":return heartArt(x,y-30*s,1.5*s)+heartArt(x-72*s,y-64*s,0.9*s,"#ff8fab")+heartArt(x+72*s,y-70*s,0.8*s,"#ffb3c1");
 case "crown":return '<path d="M'+(x-62*s)+' '+y+' l'+(-12*s)+' '+(-76*s)+' l'+(42*s)+' '+(34*s)+' l'+(32*s)+' '+(-58*s)+' l'+(32*s)+' '+(58*s)+' l'+(42*s)+' '+(-34*s)+' l'+(-12*s)+' '+(76*s)+'Z" fill="#ffd60a" stroke="#fb8500" stroke-width="5"/>'
  +'<circle cx="'+(x-34*s)+'" cy="'+(y-24*s)+'" r="'+(9*s)+'" fill="#ef476f"/><circle cx="'+x+'" cy="'+(y-30*s)+'" r="'+(10*s)+'" fill="#4cc9f0"/><circle cx="'+(x+34*s)+'" cy="'+(y-24*s)+'" r="'+(9*s)+'" fill="#57cc6a"/>';
 case "wave":return '<path d="M'+(x-90*s)+' '+y+' q'+(30*s)+' '+(-34*s)+' '+(60*s)+' 0 q'+(30*s)+' '+(34*s)+' '+(60*s)+' 0 q'+(30*s)+' '+(-34*s)+' '+(60*s)+' 0" fill="none" stroke="#4cc9f0" stroke-width="'+(13*s)+'" stroke-linecap="round"/>'
  +'<path d="M'+(x-70*s)+' '+(y+34*s)+' q'+(30*s)+' '+(-30*s)+' '+(60*s)+' 0 q'+(30*s)+' '+(30*s)+' '+(60*s)+' 0" fill="none" stroke="#4361ee" stroke-width="'+(11*s)+'" stroke-linecap="round"/>';
 default:return flowerArt(x,y,1.6*s,"#ff8fab")+flowerArt(x+72*s,y,1.2*s,"#c77dff");
 }
}
/* theme per book: [skyTop, skyBottom, ground, hero, shirt, hair, girl] */
var BOOK_THEMES=[
 ["#aee7ff","#fff3d6","#8ac926","kid","#ef5da8","#5b3a29",1],
 ["#bde0fe","#fff8e1","#7f5539","seed","#57cc6a","#5b3a29",0],
 ["#caf0f8","#ffffff","#eaf6ff","penguin","#3d8bfd","#28303c",0],
 ["#aee7ff","#ffe5ec","#9aa5b1","kid","#ffb703","#28303c",0],
 ["#d8f3dc","#fff8e1","#74c69d","kid","#8e6cc8","#3a2a1a",1],
 ["#ffe5ec","#fff8e1","#f4a259","kid","#ff8c42","#28303c",0],
 ["#caf0f8","#fff8e1","#90e0a8","kid","#0ea5e9","#28303c",0],
 ["#fff3b0","#e0fbfc","#8ac926","kid","#eab308","#5b3a29",0],
 ["#d8f3dc","#fff8e1","#95d5b2","kid","#84cc16","#28303c",0],
 ["#ffe5ec","#fff8e1","#ffb3c1","kid","#ef4444","#5b3a29",1],
 ["#caf0f8","#e0fbfc","#74c69d","snail","#10b981","#28303c",0],
 ["#aee7ff","#e0fbfc","#4cc9f0","kid","#0284c7","#28303c",0],
 ["#f3e8ff","#ffe5ec","#cdb4db","kid","#c026d3","#3a2a1a",1]
];
function pagePropKind(bookIdx,page,emoji,text){
 var t=(emoji+" "+text).toLowerCase();
 var rules=[["kite","kite"],["rainbow","rainbow"],["wind","kite"],
  ["bird","bird"],["rain","rain"],["seed","seed"],["leaf","sprout"],
  ["sunflower","sunflower"],["sun","sun"],["snow","snow"],
  ["swim","fish"],["fish","fish"],["slide","snow"],["hug","heart"],
  ["good night","nap"],["bus","bus"],["stop","bus"],["wave","heart"],
  ["shop","shops"],["bridge","bridge"],["home","house"],
  ["butterfly","butterfly"],["bee","bee"],["water","water"],
  ["strawberr","strawberry"],["garden","flower"],["flower","flower"],
  ["ant","ant"],["nap","nap"],["tin","tin"],["pan","pan"],["drum","drum"],
  ["tap","drum"],["pat","mat"],["mat","mat"],["mud","mud"],["tub","tub"],
  ["duck","duck"],["bun","bun"],["cup","cup"],["bug","bug"],
  ["sock","sock"],["tug","sock"],["snail","snail"],["tree","tree"],
  ["boat","boat"],["river","wave"],["sing","notes"],["song","notes"],
  ["bed","bed"],["moon","nap"],["ring","ring"],["box","box"],
  ["cat","cat"],["chair","chair"],["queen","crown"],["sad","heart"]];
 for(var i=0;i<rules.length;i++)if(t.indexOf(rules[i][0])>=0)return rules[i][1];
 return "flower";
}
function heroArt(theme,x,y,s,page){
 if(theme[3]==="penguin")return penguinArt(x,y,s);
 if(theme[3]==="snail")return snailArt(x,y,s);
 if(theme[3]==="seed"){
  var inner=page>=4?propArt("sunflower",x,y,1.25*s):
   page===3?propArt("sprout",x,y,1.3*s):propArt("seed",x,y,1.3*s);
  return '<g class="scene-hero">'+inner+'</g>';
 }
 return kidArt(x,y,s,{shirt:theme[4],hair:theme[5],girl:!!theme[6],
  pose:page%3===1?"wave":(page%3===2?"hold":"down")});
}
function bookScene(bookIdx,page){
 var book=(typeof OFFLINE_BOOKS!=="undefined")?OFFLINE_BOOKS[bookIdx]:null;
 var theme=BOOK_THEMES[bookIdx%BOOK_THEMES.length];
 var p=book&&book.pages[page]?book.pages[page]:["","",""];
 var kind=pagePropKind(bookIdx,page,p[0]||"",p[1]||"");
 var gid="sky"+bookIdx+"-"+page;
 var deco="";
 for(var i=0;i<7;i++){
  var fx=36+artSeed(bookIdx*31+page*7+i)*568, fy=330+artSeed(i*13+page)*52;
  deco+=flowerArt(fx,fy,0.55+artSeed(i+page)*0.4,
   ["#ff8fab","#ffd166","#c77dff","#ffffff"][i%4]);
 }
 var prop="";
 if(kind==="sun")prop=sunArt(478,118,52);
 else if(kind==="bird")prop=birdArt(452,150,1.25);
 else if(kind==="bee")prop=beeArt(452,300,1.25);
 else if(kind==="duck")prop=duckArt(452,348,1.25);
 else if(kind==="cat")prop=catArt(452,348,1.25);
 else if(kind==="bug")prop=bugArt(452,348,1.25);
 else if(kind==="fish")prop=fishArt(452,292,1.25);
 else if(kind==="tree")prop=treeArt(470,368,1.25,"#40916c");
 else if(kind==="flower")prop=flowerArt(438,372,2.5,"#ff8fab")+flowerArt(516,372,1.9,"#c77dff");
 else prop=propArt(kind,452,kind==="rainbow"?330:356,1.18);
 var hero=heroArt(theme,168,372,1.28,page);
 if(bookIdx===1&&page>=2)hero=heroArt(theme,210,372,1.28,page);
 return '<svg class="book-scene" viewBox="0 0 640 420" role="img" aria-label="story illustration">'
  +'<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1">'
  +'<stop offset="0" stop-color="'+theme[0]+'"/><stop offset="1" stop-color="'+theme[1]+'"/></linearGradient></defs>'
  +'<rect width="640" height="420" fill="url(#'+gid+')"/>'
  +(kind==="nap"||page===5&&bookIdx===2?moonArt(540,86,40):sunArt(84,82,38))
  +cloud(196,74,0.9)+cloud(452,58,0.72)+cloud(574,132,0.6)
  +'<path d="M0 318 Q150 262 320 306 T640 292 V420 H0Z" fill="'+theme[2]+'" opacity=".72"/>'
  +'<path d="M0 356 Q180 316 360 348 T640 338 V420 H0Z" fill="'+theme[2]+'"/>'
  +treeArt(52,360,0.92,"#57cc6a")+treeArt(604,366,0.78,"#40916c")
  +hero+prop+deco
  +'<path d="M18 402 q26-14 52 0 M96 410 q26-14 52 0 M470 406 q26-14 52 0" stroke="rgba(0,0,0,.16)" stroke-width="5" fill="none" stroke-linecap="round"/>'
  +'</svg>';
}
function bookCoverScene(bookIdx){return bookScene(bookIdx,0);}
/* illustrated home-tile icons (original SVG, no emoji) */
function tileIcon(kind){
 var inner="";
 if(kind==="phonics")inner='<rect x="18" y="52" width="52" height="52" rx="12" fill="#fff3d6" transform="rotate(-8 44 78)"/>'
  +'<rect x="66" y="34" width="52" height="52" rx="12" fill="#ffd166" transform="rotate(7 92 60)"/>'
  +'<text x="44" y="92" font-size="42" font-weight="bold" text-anchor="middle" fill="#e63946">a</text>'
  +'<text x="92" y="74" font-size="42" font-weight="bold" text-anchor="middle" fill="#4361ee">b</text>'
  +'<path d="M28 122 q42-18 84 0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="2 14"/>';
 else if(kind==="maths")inner='<rect x="24" y="26" width="92" height="92" rx="14" fill="#fff3d6"/>'
  +[48,72,96].map(function(y,i){return '<line x1="34" y1="'+y+'" x2="106" y2="'+y+'" stroke="#8a5a2b" stroke-width="5"/>'
   +[0,1,2,3].map(function(j){return '<circle cx="'+(48+j*16+(i%2)*7)+'" cy="'+y+'" r="8" fill="'+["#ef476f","#ffd166","#57cc6a","#4cc9f0"][j]+'"/>';}).join("");}).join("");
 else if(kind==="thinking")inner='<path d="M38 34 h34 a14 14 0 1 1 20 12 h18 v34 a14 14 0 1 0 12 20 v18 H72 a14 14 0 1 0-20-12 H34 V72 a14 14 0 1 0 12-20Z" fill="#ffd166" stroke="#fff" stroke-width="5"/>'
  +'<circle cx="70" cy="76" r="10" fill="#ef476f"/><circle cx="94" cy="96" r="8" fill="#4cc9f0"/>';
 else if(kind==="books")inner='<path d="M70 34 C52 20 30 20 18 28 V112 C30 104 52 104 70 118 C88 104 110 104 122 112 V28 C110 20 88 20 70 34Z" fill="#fff"/>'
  +'<path d="M70 34 V118" stroke="#d9a05b" stroke-width="5"/>'
  +'<path d="M30 48 q22-8 32 2 M30 68 q22-8 32 2 M78 50 q10-10 32-2 M78 70 q10-10 32-2" stroke="#8ecae6" stroke-width="6" fill="none" stroke-linecap="round"/>'
  +'<path d="M104 26 l4 12 12 4-12 4-4 12-4-12-12-4 12-4Z" fill="#ffd60a"/>';
 else inner='<circle cx="62" cy="62" r="40" fill="#dff4ff" stroke="#fff" stroke-width="8"/>'
  +'<text x="62" y="84" font-size="58" font-weight="bold" text-anchor="middle" fill="#ef5da8">?</text>'
  +'<path d="M92 94 L124 126" stroke="#8a5a2b" stroke-width="16" stroke-linecap="round"/>';
 return '<svg class="tile-icon" viewBox="0 0 140 140" aria-hidden="true">'+inner+'</svg>';
}
function chestSvg(){
 return '<svg class="chest-art" viewBox="0 0 320 240" role="img" aria-label="treasure chest">'
 +'<g class="chest-glow"><circle cx="160" cy="104" r="86" fill="#ffe9a8" opacity=".65"/></g>'
 +'<g class="chest-lid"><path d="M52 108 a108 72 0 0 1 216 0Z" fill="#b08968"/>'
 +'<path d="M52 108 a108 72 0 0 1 216 0" fill="none" stroke="#7f4f24" stroke-width="10"/>'
 +'<rect x="146" y="34" width="28" height="76" fill="#ffd60a"/></g>'
 +'<g class="chest-coins"><circle cx="104" cy="96" r="22" fill="#ffd60a" stroke="#fb8500" stroke-width="5"/>'
 +'<circle cx="160" cy="82" r="26" fill="#ffe169" stroke="#fb8500" stroke-width="5"/>'
 +'<circle cx="216" cy="96" r="22" fill="#ffd60a" stroke="#fb8500" stroke-width="5"/>'
 +'<text x="160" y="94" font-size="30" font-weight="bold" text-anchor="middle" fill="#b45000">★</text></g>'
 +'<rect x="44" y="108" width="232" height="104" rx="18" fill="#9c6644"/>'
 +'<rect x="44" y="108" width="232" height="26" fill="#7f4f24"/>'
 +'<rect x="146" y="108" width="28" height="104" fill="#ffd60a"/>'
 +'<rect x="138" y="128" width="44" height="52" rx="10" fill="#ffb703" stroke="#b45000" stroke-width="5"/>'
 +'<circle cx="160" cy="150" r="9" fill="#7f4f24"/><rect x="156" y="150" width="8" height="18" fill="#7f4f24"/>'
 +'</svg>';
}
