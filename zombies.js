// Two-link IK in parent coordinates. Preserve link lengths until reaching the
// stretch limit, then distribute stretch across the arm and forearm. Draw the
// wrist relative to the elbow so props inherit all ancestor transforms.
function moonLimb(x,y,endX,endY,len,bend,line,fill,w,drawTip){
 const dx=endX-x,dy=endY-y,d=Math.hypot(dx,dy),l=Math.max(len,d*.5)
 const alpha=Math.atan2(dy,dx),beta=bend*Math.acos(Math.min(1,d/(2*l)))
 local(x,y,1,alpha+beta,()=>{
  line(ink,w,0,0,l,0);line(fill,w-4,0,0,l,0)
  local(l,0,1,-beta*2,()=>{
   line(ink,w-1,0,0,l,0);line(fill,w-5,0,0,l,0)
   local(l,0,1,beta-alpha,drawTip)
  })
 })
}
// Anticipation, snap, overshoot and settle. Offset individual bone key times
// instead of delaying the whole character when a hit changes the action.
function moonKey(p){
 if(p<=0||p>=1)return 0
 const knots=[[0,0],[.18,-.17],[.42,1],[.56,.87],[.84,-.045],[1,0]]
 for(let j=1;j<knots.length;j++)if(p<=knots[j][0]){
  let [x,y]=knots[j-1],[x2,y2]=knots[j],r=(p-x)/(x2-x)
  return y+(y2-y)*r*r*(3-2*r)
 }
}
// Paper-cut moon guardians. Local origin is the middle of the portrait.
function drawZombie(i,x,y,k=1,action='idle',p=0,rank=1){
 const D='#26203b',W='#fff7df',Y='#ffdc66',F='#ff6580',C='#77e4fa',J='#8eedbf',V='#aa80ff',
 suit=['#62ce92','#ef534d','#f9edc6','#6ddffb','#818fae','#ff91bc','#ff6d4d','#6677e3','#ffca44','#558ab8','#65d86e','#aa77fc'][i],
 skin=['#9bf3ca','#abe6bd','#a5e5cb','#acfbef','#8ae2c8','#c4f9dc','#7edbba','#8fe4e4','#aeebad','#93ddd2','#92e6a8','#9edee2'][i],
 sin=Math.sin,cos=Math.cos,pi=Math.PI,phase=t*(2.7+i%3*.4)+x*.023+i*4,
 idle=sin(phase),dead=action==='death',z=dead?p:0,sleep=action==='sleep',
 h=action==='hurt'?sin(pi*p):0,attack=action==='attack',a=attack?Math.max(0,moonKey(p)):0,wind=attack?moonKey(p):0,lag=attack?moonKey((p-.09)/.91):0,b=sin(pi*z),sides=[-1,1],
 oval=(u,v,w,r,c,o)=>{g.save();g.translate(u,v);g.scale(w/r,1);dot(0,0,r,c,o);g.restore()},
 line=(c,w,...q)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(q[0],q[1]);for(let j=2;j<q.length;j+=2)g.lineTo(q[j],q[j+1]);g.stroke()},
 poly=(c,o,...q)=>{g.beginPath();g.moveTo(q[0],q[1]);for(let j=2;j<q.length;j+=2)g.lineTo(q[j],q[j+1]);g.closePath();paint(c,o)},
 star=(u,v,r,c,n=4)=>{g.beginPath();for(let j=0;j<n*2;j++){let q=pi*j/n,f=j%2?r*.42:r;g.lineTo(u+sin(q)*f,v-cos(q)*f)}g.closePath();paint(c)},
 plus=(u,v,r,c)=>{box(u-r,v-r*.32,2*r,r*.64,1,c);box(u-r*.32,v-r,r*.64,2*r,1,c)},
 shine=(u,v,r)=>{oval(u-r*.25,v-r*.42,r*.39,r*.18,'#ffffffba')},
 orb=(u,v,r,c)=>{dot(u,v,r,c,D);shine(u,v,r)},
 spark=(u,v)=>poly(Y,D,u+1,v-13,u-9,v+2,u-1,v+2,u-3,v+13,u+10,v-3,u+2,v-3),
 charm=(u,v)=>{box(u-6,v-12,12,24,2,Y,D);line('#bb3b43',2,u-3,v-7,u+3,v-7,u,v-2,u+3,v+2,u-3,v+7)},
 flake=(u,v,r)=>{for(let j=0;j<3;j++)local(u,v,1,j*pi/3,()=>line(W,3,0,-r,0,r))};
 local(x,y,k,0,()=>{
 g.lineCap='round';g.lineJoin='round'
 oval(0,41,31,5,'#130b293d')
 if(rank>1)oval(0,39,32,4,rank===3?'#ffcf5590':'#b5fffb66')
 // Distinct exits: tumble, ascend, pancake, melt, spin, float, knockout, implode, jitter, seal, burst, vanish.
 let dx=[14*z,0,0,0,-20*z,7*b,22*z,0,sin(54*z)*8,0,0,0][i],
 dy=[22*z-20*b,-55*z,33*z,39*z,15*z-30*b,-40*z,25*z-30*b,0,8*z,9*z,0,-20*z][i],
 rot=[5*z,.3*b,0,.1*z,-7*z,.2*sin(z*10),1.55*z,-10*z,.27*sin(z*40),0,.45*b,8*z][i],
 sx=[1,1,1+.38*b,1+.19*b,1,1,1,1-z,1,1-z,1+.4*b,1-z][i],
 sy=[1,1,1-.95*z,1-.95*z,1,1,1,1-z,1,1,1+.4*b,1-z][i]
 if(z>0)g.globalAlpha*=Math.min(1,(1-z)*3)
 local(dx,dy+idle*1.7+h*5+a*[5,-6,4,-3,7,-4,0,-3,-5,-3,0,-8][i],1,rot+(sleep?.18:.035*idle)+h*.13+a*[.06,0,0,-.13,.16,-.08,-.17,0,.18,-.1,0,-.15][i],()=>{
 g.scale(Math.max(.01,sx)*(1+h*.1+a*(i===10?.33:.05)),Math.max(.01,sy)*(1-h*.12+a*(i===10?.33:-.04)))
 // Pelvis -> thigh -> shin -> shoe, with feet planted while the torso leans.
 for(let j of sides){
  const lift=(i===1||i===11?4:1)*(1+j*idle)+b*10
  moonLimb(j*9,24,j*(14+3*b),37-lift+2*j*wind,8,-j,line,suit,10,()=>{
   g.rotate(j*(.055+lift*.041));box(-10,-5,20,13,6,D);box(-7,-3,14,7,4,suit)
  })
 }
 // Spine carries arms and neck. Twist and crouch ahead of a strike.
 local(0,25,1,.033*sin(phase-.4)-.1*wind+.12*b,()=>{
 g.translate(0,-25+2*idle-4*wind)
 if(i===8)local(24,16,1,.15*idle+.46*a,()=>poly(Y,D,0,5,19,-4,11,-13,31,-31,26,-10,35,-4,0,16))
 if(i===6)for(let j of sides)poly(F,D,-20,-27,-47,-33+idle*3*j,-39,-23,-50,-14,-30,-16)
 if(i===11)poly('#593783',D,-19,2,-37,36,0,30,37,36,18,2)
 box(-23,0,46,36,14,suit,D)
 box(-18,25,36,8,4,'#36205f40')
 if(i===1){oval(0,19,24+4*a,19,'#f5633e',D);oval(0,19,14,17,Y);line('#cd452c',3,0,10,0,34);box(-11,32,22,6,3,Y,D)}
 else if(i===2){poly(W,D,-12,0,-38,24,-33,36,33,36,38,24,12,0);box(-13,19,26,17,3,'#25474a')}
 else if(i===10){oval(0,19,26,18,suit,D);for(let j of [-1,0,1])line('#157556',4,10*j,12,14*j,22,10*j,32)}
 else {poly(W,null,-15,9,0,27,16,9);dot(0,22,6,rank>1?Y:suit,D);dot(-1,20,2,W)}
 // Oversize stitched face, tiny fangs and asymmetric eye highlights.
 local(0,1+1.3*cos(phase-.6)-2*lag,1,.064*sin(phase-.64)+.11*lag+(sleep?.15:0)-.22*b,()=>{
 if(i===5||i===1)for(let j of sides)orb(j*30,-16,12,suit)
 if(i===3||i===8)for(let j of sides)local(20*j,-24,1,j*(.48+.1*sin(phase-1)-.26*lag),()=>{box(-8,-31,16,38,8,suit,D);box(-5,-27,10,14,5,i===8?D:W)})

 let width=[32,29,36,31,32,31,34,30,32,30,34,29][i]
 box(-width,-34,width*2,49,20,'#4aa399',D)
 box(2-width,-33,width*2-4,43,19,skin)
 if(h>0)box(2-width,-33,width*2-4,42,19,'rgba(255,115,120,'+h*.68+')')
 line('#448c88',2,-24,-16,-14,-19);line('#448c88',2,-21,-19,-19,-15)
 for(let j of sides){
 let u=j*[14,13,16,15,14,14,15,13,14,13,15,13][i],v=-6+(i===9?1:0)
 oval(j*(width-9),2,5.5,3.2,'#ff91a3')
 let blink=Math.max(0,(cos(phase*.63)-.994)/.006)
 if(!sleep&&!dead&&i!==2){u+=1.25*sin(.48*phase);v-=2*wind}
 g.save();g.translate(0,v);g.scale(1,1-.94*blink);g.translate(0,-v)
 if(dead||h>.5){line(D,3,u-4,v-4,u+4,v+4);line(D,3,u-4,v+4,u+4,v-4)}
 else if(sleep||blink>.84||i===2||i===5&&j===1||a>.65&&i===6){let smile=sleep||i===2?3:-4;line(D,3.5,u-5,v,u,v+smile,u+5,v)}
 else if(i===7){dot(u,v,9,D);dot(u,v,6,C);dot(u+1,v,3,D)}
 else if(i===11||i===8&&a>.4){dot(u,v,9,D);star(u,v,7,Y,i===11?5:4)}
 else {let r=[8,7,6,9,7,8,7,8,8,6,7,8][i];oval(u,v,r,r+(i===9?3:1),D);dot(u-2,v-3,2.9,W);dot(u+2,v+2,1.4,'#89b9ff')
 if(i===3)oval(u+4*j,v+9,2,4,C)
 if(i===4||i===9)line(D,2,u-5,v-9,u+5,v-9)}
  g.restore()
 }
 if(i===1||i===8||i===5||i===10){line(D,2.7,-6,3,-3,6,0,3,3,6,6,3);box(1,5,3,4,1,W)}
 else if(i===3){line(D,2.5,-6,6,-3,4,0,6,3,4,6,6)}
 else{box(-5,1,10,7+3*a,4,D);box(-4,2,4,4,1,W);if(i!==9)box(1,6,3,4,1,F)}
 // Signature silhouettes
 switch(i){
 case 0:
 box(-30,-40,60,19,10,'#38aa7b',D);box(-17,-47,34,14,6,J,D)
 local(0,-44,1,sin(phase-1)*.26+.45*lag,()=>{line(D,4,0,1,0,-12);oval(-7,-11,8,4,J,D);oval(6,-14,7,5,'#b9ff84',D)})
 orb(0,-30,7,Y);break
 case 1:
 box(-28,-41,56,20,9,'#bc334b',D);box(-33,-29,66,7,3,Y,D)
 orb(0,-44,9,Y);for(let j of sides)line(Y,4,j*26,-28,j*33,-13,j*33,-5+a*4)
 break
 case 2:
 poly(W,D,-36,-19,-22,-42,-7,-51,6,-51,21,-42,36,-19)
 orb(0,-34,9,F);line('#e2c68a',3,-20,-27,-18,-31);break
 case 3:
 box(-30,-38,60,18,8,'#547adc',D);box(-34,-29,68,10,5,C,D);flake(0,-30,11)
 break
 case 4:
 box(-32,-47,64,25,9,'#626888',D);box(-38,-29,76,9,4,'#adbcd2',D);box(-12,-54,24,8,4,F,D)
 line(W,4,-23,-39,-11,-39);for(let j of sides)dot(j*23,-32,2,Y);break
 case 5:
 poly(W,D,-20,-20,-29,-42,0,-50,29,-42,20,-20);plus(0,-34,10,F);break
 case 6:
 box(-35,-34,70,14,6,'#ff4b51',D);orb(0,-29,9,W);dot(0,-29,5,F)
 for(let j of sides)line(D,3,10*j,-14,19*j,-17);break
 case 7:
 for(let j of sides){box(j*32-7,-24,14,31,6,suit,D);box(j*33-5,-16,10,12,4,j>0?F:C)}
 local(0,-27,1,.16*sin(phase-.8)+.4*lag,()=>{line(D,13,-18,-20,-18,0,18,0,18,-20);line('#999cca',7,-18,-20,-18,0,18,0,18,-20)
 for(let j of sides)box(j*18-7,-28,14,15,3,j>0?F:C,D)})
 break
 case 8:box(-26,-36,52,15,7,'#543a65',D);spark(0,-32);break
 case 9:
 box(-27,-45,54,24,11,'#35466d',D);box(-34,-29,68,9,4,suit,D);orb(0,-47,6,F)
 local(0,-25,1,.13*sin(phase-1)-.72*lag,()=>charm(0,0));break
 case 10:
 box(-35,-43,70,24,13,suit,D);line('#16794b',4,-16,-39,-20,-26,0,-35,20,-26,16,-39)
 line(D,4,0,-44,5,-56,12,-52);star(14,-53,6+idle*2,Y);break
 case 11:
 local(0,-22,1,.09*sin(phase-1.2)+.15*lag,()=>{g.translate(0,22);poly('#7355c2',D,-28,-25,-7,-54,22,-56,10,-43,27,-24)
 box(-35,-28,70,10,5,V,D);star(-10,-34,10,Y,5);star(23,-53+idle*3,7,Y)});break
 }
 })
 for(let j of sides){
 let punch=attack&&i===6?Math.max(0,moonKey(p*2-(j>0?1:0))):0
 let u=j*(27+idle*1.4+([3,4,5,7,8,9,11].includes(i)?8*wind:0)+b*10+5*punch)
 let v=16+j*sin(phase-.48)*2-wind*[6,14,8,16,7,20,0,10,19,12,4,8][i]-punch*38+6*b
 moonLimb(j*17,16,u,v,8,j,line,suit,12,()=>{
  g.rotate(j*(.08*sin(phase-1)+.16*lag-.4*b))
  if(i===6){orb(0,0,13+6*punch,'#ff4945');box(-10,7,20,7,3,W,D)}
  else orb(0,0,8,skin)
  // Bind spell effects and weapons to the wrist.
  if(j>0)switch(i){
   case 0:local(0,-2,1,-.16+lag*.16,()=>{box(-8,-14,16,25,6,'#36b585',D);box(-10,-17+5*a,20,10,5,J,D);if(a)dot(0,-17-a*23,6,Y,D)});break
   case 3:flake(1,-3-9*a,10+7*a);break
   case 5:orb(0,0,11,W);plus(0,0,8,F);break
   case 11:local(0,0,1,.21+.05*lag,()=>{line(D,6,0,9,0,-27);star(0,-28,14+8*a,Y,5);star(0,-28,6,W)});break
  }
  if(j<0)switch(i){
   case 4:local(2,2,1,-.3-lag*.06,()=>{line(D,7,0,0,0,-20);oval(0,-26,10,8,'#c0cde9',D)});break
   case 8:if(a)spark(0,4-14*a);break
   case 9:local(0,-4-28*a,1,-.35+lag,()=>charm(0,0));break
  }
  if(i===7&&a)line(C,3,0,0,7*j,-13,-3*j,-18,6*j,-35)
 })
 }
 switch(i){
 case 1:if(a)star(26*a,19-72*p,13*a,Y);break
 case 2:if(a||h)star(0,25,13,W);break
 case 10:poly(F,D,-18,15,18,15,0,33);for(let j of [-1,0,1])dot(8*j,20,2,D);break
 }
 })
 })
 if(sleep)txt('Z',30,-38+idle*3,18,W)
 if(dead)for(let n=0;n<6;n++){
 let ang=n*pi/3+i,dist=12+48*z
 local(cos(ang)*dist,sin(ang)*dist+z*z*32-z*33,.35+b*.7,ang+z*4,()=>{
 switch(i){
 case 0:oval(0,0,7,4,J,D);break
 case 1:star(0,0,9,Y);break
 case 2:box(-3,-6,6,12,3,W);break
 case 3:flake(0,0,8);break
 case 4:poly('#b3bed9',D,-7,-4,5,-6,3,7);break
 case 5:plus(0,0,8,F);break
 case 6:line(Y,5,0,0,0,11);break
 case 7:box(-6,-5,12,10,3,n%2?F:C,D);break
 case 8:spark(0,0);break
 case 9:charm(0,0);break
 case 10:poly(F,D,-10,-8,10,-8,0,10);line(J,5,-10,-8,10,-8);break
 case 11:star(0,0,11,n%2?Y:V,5);break
 }
 })
 }
 })
}
