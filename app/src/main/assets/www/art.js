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
 var legs=o.pose==="sit"
  ?'<path d="M'+(x-12*s)+' '+(y-34*s)+' q'+(-34*s)+' '+(6*s)+' '+(-52*s)+' '+(26*s)+'" stroke="'+pants+'" stroke-width="'+(17*s)+'" fill="none" stroke-linecap="round"/>'
   +'<path d="M'+(x+14*s)+' '+(y-34*s)+' q'+(36*s)+' '+(6*s)+' '+(54*s)+' '+(26*s)+'" stroke="'+pants+'" stroke-width="'+(17*s)+'" fill="none" stroke-linecap="round"/>'
  :o.pose==="run"
  ?'<path d="M'+(x-12*s)+' '+(y-52*s)+' q'+(-30*s)+' '+(18*s)+' '+(-44*s)+' '+(8*s)+'" stroke="'+pants+'" stroke-width="'+(17*s)+'" fill="none" stroke-linecap="round"/>'
   +'<path d="M'+(x+14*s)+' '+(y-52*s)+' q'+(28*s)+' '+(22*s)+' '+(46*s)+' '+(30*s)+'" stroke="'+pants+'" stroke-width="'+(17*s)+'" fill="none" stroke-linecap="round"/>'
  :'<path d="M'+(x-14*s)+' '+(y-52*s)+' l'+(-6*s)+' '+(44*s)+'" stroke="'+pants+'" stroke-width="'+(17*s)+'" stroke-linecap="round"/>'
   +'<path d="M'+(x+14*s)+' '+(y-52*s)+' l'+(8*s)+' '+(44*s)+'" stroke="'+pants+'" stroke-width="'+(17*s)+'" stroke-linecap="round"/>'
   +'<ellipse cx="'+(x-22*s)+'" cy="'+(y-4*s)+'" rx="'+(15*s)+'" ry="'+(7*s)+'" fill="#343a40"/>'
   +'<ellipse cx="'+(x+24*s)+'" cy="'+(y-4*s)+'" rx="'+(15*s)+'" ry="'+(7*s)+'" fill="#343a40"/>';
 var face=o.face==="sleep"
  ?'<path d="M'+(x-18*s)+' '+(y-138*s)+' q'+(6*s)+' '+(5*s)+' '+(12*s)+' 0 M'+(x+6*s)+' '+(y-138*s)+' q'+(6*s)+' '+(5*s)+' '+(12*s)+' 0" stroke="#28303c" stroke-width="'+(4*s)+'" fill="none" stroke-linecap="round"/>'
   +'<ellipse cx="'+x+'" cy="'+(y-120*s)+'" rx="'+(6*s)+'" ry="'+(7*s)+'" fill="#b45000"/>'
  :o.face==="sad"||o.face==="mad"
  ?'<circle cx="'+(x-12*s)+'" cy="'+(y-136*s)+'" r="'+(4.5*s)+'" fill="#28303c"/>'
   +'<circle cx="'+(x+12*s)+'" cy="'+(y-136*s)+'" r="'+(4.5*s)+'" fill="#28303c"/>'
   +(o.face==="mad"
     ?'<path d="M'+(x-20*s)+' '+(y-152*s)+' l'+(16*s)+' '+(7*s)+' M'+(x+20*s)+' '+(y-152*s)+' l'+(-16*s)+' '+(7*s)+'" stroke="#28303c" stroke-width="'+(5*s)+'" stroke-linecap="round"/>'
     :'<path d="M'+(x-20*s)+' '+(y-146*s)+' q'+(8*s)+' '+(-7*s)+' '+(16*s)+' '+(-3*s)+' M'+(x+4*s)+' '+(y-149*s)+' q'+(8*s)+' '+(-4*s)+' '+(16*s)+' '+(3*s)+'" stroke="#28303c" stroke-width="'+(4*s)+'" fill="none" stroke-linecap="round"/>')
   +'<path d="M'+(x-11*s)+' '+(y-114*s)+' Q'+x+' '+(y-126*s)+' '+(x+11*s)+' '+(y-114*s)+'" fill="none" stroke="#b45000" stroke-width="'+(4.5*s)+'" stroke-linecap="round"/>'
  :'<circle cx="'+(x-12*s)+'" cy="'+(y-138*s)+'" r="'+(4.5*s)+'" fill="#28303c"/>'
   +'<circle cx="'+(x+12*s)+'" cy="'+(y-138*s)+'" r="'+(4.5*s)+'" fill="#28303c"/>'
   +'<path d="M'+(x-11*s)+' '+(y-124*s)+' Q'+x+' '+(y-112*s)+' '+(x+11*s)+' '+(y-124*s)+'" fill="none" stroke="#b45000" stroke-width="'+(4.5*s)+'" stroke-linecap="round"/>';
 return '<g class="scene-hero">'
  +legs
  +armL+armR
  +'<path d="M'+(x-30*s)+' '+(y-112*s)+' q'+(30*s)+' '+(-14*s)+' '+(60*s)+' 0 l'+(6*s)+' '+(58*s)+' q'+(-36*s)+' '+(12*s)+' '+(-72*s)+' 0Z" fill="'+shirt+'" stroke="rgba(0,0,0,.18)" stroke-width="3"/>'
  +'<circle cx="'+x+'" cy="'+(y-140*s)+'" r="'+(34*s)+'" fill="'+skin+'"/>'+hairTop
  +face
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

 case "wind":return '<g fill="none" stroke="#7cc7e8" stroke-width="'+(8*s)+'" stroke-linecap="round">'
  +'<path d="M'+(x-90*s)+' '+(y-70*s)+' q'+(70*s)+' '+(-26*s)+' '+(130*s)+' '+(-6*s)+' q'+(34*s)+' '+(12*s)+' '+(16*s)+' '+(34*s)+' q'+(-14*s)+' '+(18*s)+' '+(-38*s)+' '+(8*s)+'"/>'
  +'<path d="M'+(x-80*s)+' '+(y-16*s)+' q'+(80*s)+' '+(-20*s)+' '+(150*s)+' '+(2*s)+'"/>'
  +'<path d="M'+(x-60*s)+' '+(y+34*s)+' q'+(60*s)+' '+(-16*s)+' '+(110*s)+' '+(0*s)+'"/></g>'
  +'<ellipse cx="'+(x+30*s)+'" cy="'+(y-96*s)+'" rx="'+(15*s)+'" ry="'+(8*s)+'" fill="#57cc6a" transform="rotate(30 '+(x+30*s)+' '+(y-96*s)+')"/>'
  +'<ellipse cx="'+(x-40*s)+'" cy="'+(y+6*s)+'" rx="'+(13*s)+'" ry="'+(7*s)+'" fill="#ffd166" transform="rotate(-24 '+(x-40*s)+' '+(y+6*s)+')"/>';
 case "sea":return '<path d="M'+(x-150*s)+' '+y+' q'+(38*s)+' '+(-26*s)+' '+(75*s)+' 0 q'+(38*s)+' '+(26*s)+' '+(75*s)+' 0 q'+(38*s)+' '+(-26*s)+' '+(75*s)+' 0 q'+(38*s)+' '+(26*s)+' '+(75*s)+' 0 v'+(70*s)+' h'+(-300*s)+'Z" fill="#2196c9" opacity=".88"/>'
  +'<path d="M'+(x-110*s)+' '+(y+26*s)+' q'+(30*s)+' '+(-18*s)+' '+(60*s)+' 0 q'+(30*s)+' '+(18*s)+' '+(60*s)+' 0" fill="none" stroke="#bdeaff" stroke-width="'+(7*s)+'" stroke-linecap="round"/>';
 case "river":return '<path d="M'+(x-170*s)+' '+y+' q'+(55*s)+' '+(-22*s)+' '+(110*s)+' 0 q'+(55*s)+' '+(22*s)+' '+(110*s)+' 0 q'+(55*s)+' '+(-22*s)+' '+(110*s)+' 0 v'+(64*s)+' h'+(-330*s)+'Z" fill="#4cc9f0" opacity=".9"/>'
  +'<path d="M'+(x-120*s)+' '+(y+24*s)+' q'+(36*s)+' '+(-16*s)+' '+(72*s)+' 0 q'+(36*s)+' '+(16*s)+' '+(72*s)+' 0" fill="none" stroke="#e3f7ff" stroke-width="'+(7*s)+'" stroke-linecap="round"/>';
 case "ice":return '<path d="M'+(x-160*s)+' '+y+' L'+(x+150*s)+' '+(y-34*s)+' L'+(x+170*s)+' '+(y+34*s)+' L'+(x-140*s)+' '+(y+40*s)+'Z" fill="#dff4ff"/>'
  +'<path d="M'+(x-110*s)+' '+(y+8*s)+' q'+(90*s)+' '+(-30*s)+' '+(190*s)+' '+(-24*s)+'" fill="none" stroke="#a9d6ff" stroke-width="'+(7*s)+'" stroke-linecap="round"/>'
  +'<path d="M'+(x-70*s)+' '+(y+26*s)+' q'+(80*s)+' '+(-22*s)+' '+(160*s)+' '+(-18*s)+'" fill="none" stroke="#ffffff" stroke-width="'+(6*s)+'" stroke-linecap="round"/>';
 case "soil":return '<path d="M'+(x-130*s)+' '+(y+30*s)+' q'+(20*s)+' '+(-58*s)+' '+(130*s)+' '+(-58*s)+' q'+(110*s)+' 0 '+(130*s)+' '+(58*s)+'Z" fill="#7f4f24"/>'
  +'<circle cx="'+(x-56*s)+'" cy="'+(y+2*s)+'" r="'+(9*s)+'" fill="#5b3a29"/>'
  +'<circle cx="'+(x+62*s)+'" cy="'+(y+8*s)+'" r="'+(7*s)+'" fill="#5b3a29"/>'
  +'<circle cx="'+(x+18*s)+'" cy="'+(y-14*s)+'" r="'+(6*s)+'" fill="#9c6644"/>';
 case "emptybox":return '<path d="M'+(x-70*s)+' '+(y-70*s)+' L'+(x-104*s)+' '+(y-108*s)+' L'+(x-30*s)+' '+(y-108*s)+' L'+x+' '+(y-70*s)+'Z" fill="#c98a4b"/>'
  +'<path d="M'+(x+70*s)+' '+(y-70*s)+' L'+(x+104*s)+' '+(y-108*s)+' L'+(x+30*s)+' '+(y-108*s)+' L'+x+' '+(y-70*s)+'Z" fill="#c98a4b"/>'
  +'<rect x="'+(x-70*s)+'" y="'+(y-70*s)+'" width="'+(140*s)+'" height="'+(70*s)+'" rx="'+(8*s)+'" fill="#d9a05b"/>'
  +'<ellipse cx="'+x+'" cy="'+(y-70*s)+'" rx="'+(70*s)+'" ry="'+(16*s)+'" fill="#6f4518"/>'
  +'<ellipse cx="'+x+'" cy="'+(y-72*s)+'" rx="'+(52*s)+'" ry="'+(11*s)+'" fill="#4a2c10"/>';
 case "busstop":return '<path d="M'+x+' '+y+' v'+(-130*s)+'" stroke="#495057" stroke-width="'+(10*s)+'" stroke-linecap="round"/>'
  +'<rect x="'+(x-42*s)+'" y="'+(y-176*s)+'" width="'+(84*s)+'" height="'+(52*s)+'" rx="'+(12*s)+'" fill="#e63946"/>'
  +'<text x="'+x+'" y="'+(y-140*s)+'" font-size="'+(30*s)+'" font-weight="bold" text-anchor="middle" fill="#fff">BUS</text>';
 case "sign":return propArt("busstop",x,y,s);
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
/* v3.0 explicit scene for EVERY offline page (78), audited page by page
   against its sentence: who is there, which objects, and the spatial
   relation / action / negation the sentence teaches (in, on, not,
   no rain). No keyword guessing: [kind,x,y,scale] items draw in order,
   so a container drawn after its contents reads as "in", and an object
   drawn on a seat/branch reads as "on". h = hero kind (theme kid by
   default), face/pose/sky/ground per page. Each element is wrapped in
   <g data-el="kind"> so tests can assert the story, not shape counts. */
function SC(h,items,extra){var o={h:h||"kid",items:items||[]};
 if(extra)for(var k in extra)o[k]=extra[k];return o;}
var BOOK_SCENES=[
[/*0 Mia kite*/
 SC("kid",[["kite",448,318,1.15]],{pose:"hold"}),
 SC("kid",[["wind",330,220,1.2],["kite",478,205,1.1]],{pose:"hold"}),
 SC("kid",[["kite",452,150,1.05],["cloud",330,110,0.9],["cloud",540,230,0.8]],{pose:"hold"}),
 SC("kid",[["kite",400,235,1.05],["bird",512,168,1.2],["heart",478,232,0.8]],{pose:"wave"}),
 SC("kid",[["rainbow",448,356,1.15],["kite",448,196,1.0]],{pose:"hold"}),
 SC("kid",[["kite",448,250,1.1],["sun",540,96,1.0],["heart",360,180,0.9]],{pose:"wave"})],
[/*1 Ben seed*/
 SC("none",[["soil",330,352,1.5],["seed",330,330,1.35]]),
 SC("none",[["soil",330,352,1.5],["seed",330,330,1.35],["rain",330,205,1.5]],{sky:"rain"}),
 SC("none",[["soil",300,352,1.5],["seed",300,330,1.35],["sun",500,110,1.25]],{sky:"sunny"}),
 SC("none",[["soil",320,356,1.5],["sprout",320,352,1.45],["sun",512,104,1.1]],{sky:"sunny"}),
 SC("none",[["sunflower",320,368,1.05],["sun",512,104,1.1],["flower",150,376,1.4],["flower",492,376,1.2]],{sky:"sunny"}),
 SC("none",[["sunflower",300,372,1.5],["bee",486,238,1.3],["heart",420,168,0.8]],{sky:"sunny"})],
[/*2 Pip penguin*/
 SC("penguin",[["snow",470,360,1.2]],{sky:"snow",ground:"#eaf6ff"}),
 SC("penguin",[["snow",300,366,1.5],["tree",520,368,1.0]],{sky:"snow",ground:"#eaf6ff"}),
 SC("penguin",[["fish",500,300,1.1],["sea",360,322,1.35]],{pose:"swim"}),
 SC("penguin",[["ice",360,356,1.35],["wind",250,190,1.0]],{sky:"snow",ground:"#eaf6ff"}),
 SC("penguin-family",[["heart",320,150,1.1]],{sky:"snow",ground:"#eaf6ff"}),
 SC("penguin",[["nap",470,240,1.3]],{sky:"night",face:"sleep",ground:"#cfe3f5"})],
[/*3 Sam bus*/
 SC("kid",[["bus",452,356,1.25]]),
 SC("kid",[["busstop",300,372,1.0],["bus",478,356,1.2],["notes",392,170,0.9]]),
 SC("kid",[["bus",462,356,1.25],["driver",548,268,0.62]],{pose:"wave"}),
 SC("none",[["shops",150,362,1.05],["tree",322,368,1.05],["bus",486,356,1.15],["driver",562,272,0.58]]),
 SC("none",[["river",340,368,1.5],["bridge",340,338,1.45],["bus",340,268,1.05],["driver",414,196,0.52]]),
 SC("kid",[["house",330,368,1.2],["bus",532,360,0.95]],{pose:"wave"})],
[/*4 Lily garden*/
 SC("kid",[["flower",360,374,2.0],["flower",452,374,1.7],["flower",532,374,1.9],["flower",286,378,1.3]]),
 SC("kid",[["flower",452,374,2.6],["butterfly",452,238,1.25]]),
 SC("kid",[["flower",380,374,1.9],["flower",540,374,1.6],["bee",452,250,1.3],["notes",540,170,0.9]]),
 SC("kid",[["water",392,300,1.15],["flower",520,376,1.9],["flower",596,378,1.3]],{pose:"hold"}),
 SC("kid",[["strawberry",420,340,1.25],["strawberry",512,356,1.0],["flower",580,378,1.2]]),
 SC("kid",[["strawberry",330,238,1.15],["heart",452,190,1.0],["flower",520,376,1.7]],{pose:"hold"})],
[/*5 Sam sat*/
 SC("kid",[["mat",300,382,1.5]],{pose:"sit",hx:300}),
 SC("kid2",[["mat",300,382,1.5]],{pose:"sit",hx:300}),
 SC("none",[["mat",320,384,1.5],["ant",320,372,1.5]]),
 SC("girl",[["mat",300,382,1.5]],{pose:"sit",hx:300}),
 SC("kid2",[["mat",300,382,1.5]],{pose:"sit",hx:300}),
 SC("kid",[["mat",300,384,1.5],["nap",486,250,1.3]],{pose:"sit",hx:300,face:"sleep",sky:"dusk"})],
[/*6 Tim taps*/
 SC("kid",[["heart",452,220,1.0]],{pose:"wave"}),
 SC("kid",[["tin",420,366,1.3],["notes",512,220,0.9]],{pose:"hold"}),
 SC("kid",[["pan",430,352,1.3],["notes",528,222,0.9]],{pose:"hold"}),
 SC("kid",[["mat",430,384,1.4]],{pose:"hold"}),
 SC("kid2",[["tin",420,366,1.3],["notes",512,220,0.9]],{pose:"hold"}),
 SC("kid",[["drum",448,366,1.35],["notes",330,190,1.0],["notes",548,180,0.85]],{pose:"hold"})],
[/*7 Tom duck*/
 SC("kid",[["duck",452,366,1.3]]),
 SC("none",[["duck",360,352,1.45],["mud",360,382,1.55]]),
 SC("none",[["wind",240,230,1.1],["duck",440,362,1.4]]),
 SC("kid",[["wind",420,230,1.1],["duck",540,372,1.0]],{pose:"run"}),
 SC("none",[["duck",360,318,1.25],["tub",360,380,1.5]]),
 SC("kid",[["mud",240,386,1.6],["duck",508,366,1.15]],{hx:240})],
[/*8 Ned bug*/
 SC("kid",[["bun",420,320,1.3]],{pose:"hold"}),
 SC("kid",[["cup",420,368,1.35]],{pose:"hold"}),
 SC("kid",[["bug",452,296,1.05],["cup",452,374,1.55]]),
 SC("kid",[["cup",452,374,1.4]],{face:"mad"}),
 SC("kid",[["wind",330,250,1.0],["bug",500,362,1.3]],{face:"mad"}),
 SC("none",[["mum",268,376,1.35],["kid",392,376,1.15],["heart",330,150,1.0]]) ],
[/*9 red sock*/
 SC("girl",[["sock",440,360,1.35]],{pose:"hold"}),
 SC("none",[["duck",300,366,1.4],["sock",452,330,1.2]]),
 SC("girl",[["sock",440,344,1.3]],{pose:"hold"}),
 SC("none",[["girl",190,374,1.2],["sock",340,330,1.25],["duck",508,366,1.3]]),
 SC("none",[["wind",250,240,1.1],["duck",452,362,1.4],["sock",560,300,1.0]]),
 SC("none",[["girl",180,374,1.2],["sock",292,344,1.05],["duck",470,366,1.25],["sock",576,316,0.95]]) ],
[/*10 snail rain*/
 SC("snail",[["rain",360,190,1.5]],{sky:"rain",hx:300}),
 SC("none",[["tree",420,380,1.5],["snail",420,268,1.05]]),
 SC("kid",[["bee",460,260,1.4]]),
 SC("none",[["tree",420,380,1.5],["bee",420,196,1.15]]),
 SC("snail",[["sun",500,104,1.3],["flower",520,376,1.5]],{sky:"sunny",hx:280}),
 SC("none",[["snail",260,374,1.3],["bee",470,280,1.3],["notes",370,180,1.0],["sun",556,92,0.95]],{sky:"sunny"})],
[/*11 Jack boat*/
 SC("kid",[["boat",462,352,1.3]]),
 SC("none",[["river",340,360,1.6],["boat",340,330,1.35],["kid",340,300,0.85]]),
 SC("none",[["river",340,366,1.6],["boat",270,332,1.2],["kid",270,302,0.8],["fish",500,292,1.25]]),
 SC("none",[["river",340,362,1.6],["boat",220,330,1.1],["duck",470,340,1.25]]),
 SC("none",[["river",340,366,1.6],["boat",340,332,1.3],["kid",340,300,0.85],["notes",512,190,1.0]]),
 SC("none",[["bed",340,378,1.5],["kid-head",252,318,1.0],["nap",520,220,1.2]],{sky:"night",ground:"#8e7cc3"})],
[/*12 queen ring*/
 SC("queen",[["ring",452,330,1.35]],{pose:"hold"}),
 SC("queen",[["emptybox",462,378,1.4]],{face:"sad"}),
 SC("queen",[["heart",470,230,0.9]],{face:"sad"}),
 SC("queen",[["chair",470,378,1.45],["cat",470,318,1.05]]),
 SC("queen",[["chair",470,378,1.45],["ring",470,300,0.95]],{pose:"wave"}),
 SC("none",[["queen",270,376,1.3],["cat",420,366,1.3],["heart",350,160,1.0]])]
];
function sceneEl(kind,x,y,s,theme,scene){
 var inner="";
 if(kind==="kid"||kind==="kid2"||kind==="girl"||kind==="queen"){
  var o={shirt:theme[4],hair:theme[5],girl:!!theme[6],
   pose:(scene&&scene.pose)||"down",face:scene&&scene.face};
  if(kind==="kid2"){o.shirt="#4361ee";o.girl=false;}
  if(kind==="girl"){o.girl=true;o.shirt="#ef5da8";}
  if(kind==="queen"){o.girl=true;o.shirt="#c026d3";}
  inner=kidArt(x,y,s,o);
  if(kind==="queen")inner+='<g data-el="crown">'+propArt("crown",x,y-168*s,0.72*s)+'</g>';
 }else if(kind==="mum"||kind==="dad"){
  inner=kidArt(x,y,s,{shirt:kind==="mum"?"#ef5da8":"#4361ee",
   hair:"#3a2a1a",girl:kind==="mum",pose:"hold"});
 }else if(kind==="driver"||kind==="kid-head"){
  inner='<circle cx="'+x+'" cy="'+y+'" r="'+(30*s)+'" fill="#ffd9b3"/>'
   +'<path d="M'+(x-30*s)+' '+(y-8*s)+' a'+(30*s)+' '+(30*s)+' 0 0 1 '+(60*s)+' 0 q'+(-14*s)+' '+(-14*s)+' '+(-30*s)+' '+(-6*s)+' q'+(-16*s)+' '+(-8*s)+' '+(-30*s)+' '+(6*s)+'Z" fill="#5b3a29"/>'
   +'<circle cx="'+(x-10*s)+'" cy="'+(y+2*s)+'" r="'+(4*s)+'" fill="#28303c"/>'
   +'<circle cx="'+(x+10*s)+'" cy="'+(y+2*s)+'" r="'+(4*s)+'" fill="#28303c"/>'
   +'<path d="M'+(x-9*s)+' '+(y+14*s)+' Q'+x+' '+(y+24*s)+' '+(x+9*s)+' '+(y+14*s)+'" fill="none" stroke="#b45000" stroke-width="'+(4*s)+'" stroke-linecap="round"/>';
 }else if(kind==="penguin")inner=penguinArt(x,y,s);
 else if(kind==="penguin-family")
  inner=penguinArt(x-118,y,1.35)+penguinArt(x+118,y,1.35)+penguinArt(x,y,0.92);
 else if(kind==="duck")inner=duckArt(x,y,s);
 else if(kind==="cat")inner=catArt(x,y,s);
 else if(kind==="bee")inner=beeArt(x,y,s);
 else if(kind==="snail")inner=snailArt(x,y,s);
 else if(kind==="bug")inner=bugArt(x,y,s);
 else if(kind==="bird")inner=birdArt(x,y,s);
 else if(kind==="fish")inner=fishArt(x,y,s);
 else if(kind==="tree")inner=treeArt(x,y,s,"#40916c");
 else if(kind==="flower")inner=flowerArt(x,y,s,"#ff8fab");
 else if(kind==="sun")inner=sunArt(x,y,44*s);
 else if(kind==="moon")inner=moonArt(x,y,40*s);
 else if(kind==="cloud")inner=cloud(x,y,s);
 else inner=propArt(kind,x,y,s);
 var heroCls=["seed","sprout","sunflower","bus","bed"].indexOf(kind)>=0
  ?' class="scene-hero"':"";
 return '<g data-el="'+kind+'"'+heroCls+'>'+inner+'</g>';
}
function bookScene(bookIdx,page){
 var theme=BOOK_THEMES[bookIdx%BOOK_THEMES.length];
 var scene=(BOOK_SCENES[bookIdx]&&BOOK_SCENES[bookIdx][page])||SC("kid",[]);
 var gid="sky"+bookIdx+"-"+page;
 var skyTop=theme[0],skyBot=theme[1],ground=scene.ground||theme[2];
 var skyDeco="";
 if(scene.sky==="night"){skyTop="#1d2a5e";skyBot="#4a4e8f";
  skyDeco=moonArt(548,84,40);
  for(var i=0;i<14;i++)skyDeco+='<circle cx="'+(30+artSeed(i*7+page)*580)
   +'" cy="'+(24+artSeed(i*13+bookIdx)*150)+'" r="'+(2+artSeed(i)*2.5)
   +'" fill="#fff8d6"/>';
 }else if(scene.sky==="rain"){skyTop="#8fb6d9";skyBot="#d7e6f2";
  skyDeco=cloud(150,70,1.0,"#c9d8e6")+cloud(470,56,0.9,"#c9d8e6");
 }else if(scene.sky==="snow"){skyTop="#bde6f5";skyBot="#ffffff";
  skyDeco=sunArt(84,82,36);
  for(var j=0;j<16;j++)skyDeco+='<circle cx="'+(24+artSeed(j*11+page)*592)
   +'" cy="'+(20+artSeed(j*17+bookIdx)*230)+'" r="'+(3+artSeed(j*3)*3.5)
   +'" fill="#ffffff" opacity=".95"/>';
 }else if(scene.sky==="dusk"){skyTop="#7c6bb0";skyBot="#ffd9a8";
  skyDeco=moonArt(548,84,36)+cloud(200,72,0.85,"#e8dff5");
 }else{
  skyDeco=sunArt(84,82,38)+cloud(210,70,0.9)+cloud(500,54,0.72);
 }
 var deco="";
 if(!scene.ground||scene.ground===theme[2]){
  for(var f=0;f<6;f++){
   var fx=36+artSeed(bookIdx*31+page*7+f)*568, fy=368+artSeed(f*13+page)*36;
   deco+=flowerArt(fx,fy,0.5+artSeed(f+page)*0.35,
    ["#ff8fab","#ffd166","#c77dff","#ffffff"][f%4]);
  }
 }
 var hero="";
 if(scene.h&&scene.h!=="none"){
  var hx=scene.hx||168;
  if(scene.h==="penguin-family")hx=320;
  hero=sceneEl(scene.h,hx,376,1.28,theme,scene);
 }
 var items=scene.items.map(function(it){
  return sceneEl(it[0],it[1],it[2],it[3]||1,theme,null);
 }).join("");
 return '<svg class="book-scene" viewBox="0 0 640 420" role="img" aria-label="story illustration">'
  +'<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1">'
  +'<stop offset="0" stop-color="'+skyTop+'"/><stop offset="1" stop-color="'+skyBot+'"/></linearGradient></defs>'
  +'<rect width="640" height="420" fill="url(#'+gid+')"/>'
  +skyDeco
  +'<path d="M0 318 Q150 262 320 306 T640 292 V420 H0Z" fill="'+ground+'" opacity=".72"/>'
  +'<path d="M0 356 Q180 316 360 348 T640 338 V420 H0Z" fill="'+ground+'"/>'
  +hero+items+deco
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
