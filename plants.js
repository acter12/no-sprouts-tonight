// Orchard gang. Parts are drawn in local coordinates with the ground at +40.
function drawPlant(i,x,y,k,action='idle',p=0){
 const N=ink,W='#fff6d0',Y='#ffcc42',G='#94df50',D='#188968',R='#ff4c46',P='#fa77b5',
 S=Math.sin,C=Math.cos,T=t+i*.83+x*.002,thrust=action==='attack'?moonKey(p):0,A=Math.max(0,thrust),
 follow=action==='attack'?moonKey((p-.085)/.915):0,
 H=action==='hurt'?S(Math.PI*p):0,F=action==='death'?p:0,
 step=S(T*(i===1?21:8)),both=[-1,1],tau=2*Math.PI
 function oval(x,y,w,h,b,s=N,r=0){
  g.beginPath();g.ellipse(x,y,w,h,r,0,tau);paint(b,s)
 }
 function path(b,...pts){
  g.beginPath();g.moveTo(pts[0],pts[1])
  for(let j=2;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1])
  g.closePath();paint(b,N)
 }
 function line(b,w,...pts){
  g.beginPath();g.moveTo(pts[0],pts[1])
  for(let j=2;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1])
  g.lineWidth=w;g.strokeStyle=b;g.stroke()
 }
 function mirror(fn){for(let s of both){g.save();g.scale(s,1);fn(s);g.restore()}}
 function skin(x,y,w,h,b,light){
  oval(x,y,w,h,b)
  oval(x-2,y-h*.16,w*.89,h*.77,light,null)
  oval(x-w*.54,y-h*.59,w*.18,h*.081,'#ffffff90',null,-.5)
 }
 function eyes(y=0,z=1,style=0){
  local(0,y,z,0,()=>mirror(s=>{
   if(F>.26||H>.6){line(N,4,7,-5,17,5);line(N,4,7,5,17,-5);return}
   const blink=Math.max(0,(C(T*2.1)-.995)*200)
   if(style!==1&&!(style===2&&s===1))g.scale(1,1-.92*blink)
   if(style===1){
    path(N,1,-5,24,-8,21,5,17,10,7,9,3,4)
    line('#b8e7ff',3,13,-2,9,3)
   }else if(style===2&&s===1){
    dot(12,0,11,N);line('#655278',3,6,0,14,-5);line(N,4,13,0,25,-13)
   }else{
    oval(12,0,10,8,style===3?'#ffcf42':W,N,-.19)
    oval(9+S(T*2)*s,1+2*A,style===3?2:4,6,style===3?'#cb153a':N,null)
    if(style===2)line(R,3,16,-11,12,-4)
   }
   line(N,6,2,-2-(s<0?style:0),21,-10-(s>0?style:0))
  }))
 }
 function teeth(y,w,h,fang=false){
  local(0,y+follow*2,1,(fang?0:-.09)+.04*S(T*5)-.07*follow,()=>{
   box(-w,-h,w*2,h*2,Math.min(h,7),N)
   if(h>7)oval(0,h*.54,w*.57,h*.32,'#ff6479',null)
   for(let j=-1;j<=1;j++)if(fang){
    let x=j*w*.6
    g.beginPath();g.moveTo(x-w*.25,-h+2);g.lineTo(x+w*.25,-h+2);g.lineTo(x,h*.44);paint(W)
   }else box(j*w*.54-w*.23,-h+2,w*.45,Math.min(8,2*h-4),2,j===1?Y:W)
  })
 }
 function glove(x,y,z,b){
  moonLimb(21,10,x,y,10,-1,line,b,12,()=>local(0,0,z,-.12+.24*follow,()=>{box(-11,-14,22,27,9,b,N);line(N,2,-4,4,-4,11);line(N,2,3,4,3,11);line(W,3,-6,-7,0,-9)}))
 }
 function leaf(x,y,a,b=G,z=1){
  local(x,y,z,a+.1*S(T*5+y*.05)+.22*follow,()=>{path(b,0,0,-9,-11,-7,-22,0,-29,9,-17,8,-8);line(D,2,0,-4,0,-16)})
 }
 function ring(n,phase,fn){for(let j=0;j<n;j++)local(0,0,1,phase+j*tau/n,()=>fn(j))}
 const debris=[R,'#ff762f','#bcd4dc',W,'#e2fbff',G,P,'#c897ff','#71df85',D,'#ff3481',Y][i]
 local(x,y,k,0,()=>{
  g.lineJoin=g.lineCap='round'
  oval(0,40,28-16*F,6,'#10091d55',null)
  if(F){
   g.save();g.globalAlpha*=1-F
   ring(7,i*2+F, j=>{let dy=-12-F*(32+11*(j%3))
    if(i===2||i===10)path(debris,-4,dy,0,dy-12,4,dy)
    else if(i===3||i===11||i===4)oval(0,dy,4,9,debris)
    else dot(0,dy,3+j%4,debris,N)})
   g.restore()
  }
  g.globalAlpha*=Math.min(1,(1-F)*3)
  const drop=[32,8,20,-19,32,22,19,26,10,0,-20,16][i]*F*F,
  turn=[0,5.8,-3.6,0,2,1.6,-.6,0,-1.4,-6,4.6,.42][i]*F,
  down=[9,7,13,8,0,-9,9,0,-4,4,5,11][i]*A
  g.translate(4*H*S(22*p)+(i===9?A*10:0),drop+down-5*H+(i===4?S(T*5)*4:-Math.abs(step)*2))
  g.rotate(turn+S(T*4)*.037+(i===1?A*.35:0))
  let shrink=1-F*[0,.8,.65,.8,.65,.28,.77,.14,.5,.97,.9,.47][i]
  g.scale(shrink*(1+H*.11+(i===0?F*.5:0)),shrink*(1-H*.19-([0,7].includes(i)?F*.92:0)))
  // Root motion drives the hips. Grounded characters roll over their
  // planted foot while the opposite knee flexes for the next stride.
  if(![4,6,9].includes(i))mirror(s=>{
   const boot=i===1,swing=s*step,up=Math.max(0,swing)*7,
    kick=boot?(s>0?A*13:-A*12):0
   moonLimb(10,boot?12:21,14+5*swing,(boot?43:37)-up+kick,boot?17:9,-1,line,boot?'#ef4930':D,boot?10:9,()=>{
    g.rotate(.13+.31*swing-.48*kick/18)
    if(boot){box(-9,-8,25,14,6,'#ff752e',N);line(Y,3,0,-3,7,-3)}
    else oval(0,0,12,6,D,N,.12)
   })
  })
  // Tilt the upper body around the root socket. Animate the neck
  // independently; the jaw, hat and crown inherit both rotations.
  if(i===6){
   mirror(()=>leaf(3,29,1.14+S(T*6)*.12,G,1.32))
   moonLimb(0,27,5*S(T*4),-9,21,1,line,D,18,()=>{})
  }
  local(0,21,1,.06*step-.11*thrust+.23*F,()=>{
  g.translate(0,-21+2*S(T*4)+thrust*2)
  local(0,9,1,.055*S(T*5-.7)+.09*follow-H*.14,()=>{
  g.translate(0,-9)
  switch(i){
   case 0: // Tomato street boxer
    skin(0,0,33,32,'#bb2844',R)
    mirror(()=>leaf(0,-24,1.26,G,.86));leaf(0,-24,-.27,G,.74)
    eyes(-4,1,1);teeth(14,15,6+5*A)
    mirror(s=>glove(31-A*8,14+((s>0)?A*25:-A*12)+s*step*3,.84+(s>0?A*.61:0),'#bf274b'))
    break
   case 1: // Pepper sprinter
    path('#ff4a23',-13,-25,-31,-45,-27,-20,-37,-21,-26,1,-14,13,16,19,24,-7)
    skin(3,-4,25,26,'#c32a32','#ff6823')
    line(N,10,7,-26,18,-39,27,-39);line(G,5,7,-26,18,-39,27,-39)
    eyes(-7,.95,3);teeth(10,11,6+A*5,true)
    break
   case 2: // Riveted durian
    ring(11,F*3,j=>local(0,-A*7-F*27,1,0,()=>path(j%2?'#86a9b6':'#dde7c7',-10,-23,0,-44,10,-23)))
    skin(0,0,34,32,'#48617b','#95b4b4')
    box(-29,-9,58,26,10,N);eyes(3,.92,3)
    path('#bfd4d3',-8,-28,0,-38,8,-28,5,-6,0,6,-5,-6)
    mirror(()=>{dot(24,-15,4,Y,N);line(N,3,7,21,6,27);line(N,3,14,20,13,24)})
    break
   case 3: // Garlic split
    mirror(()=>local(F*30,0,1,F*.88,()=>{
     skin(15,3,18,26,'#bf92bf','#fbe2d4')
     path(W,0,-11,-3,-40,10,-48,9,-31,18,-18)
    }))
    skin(0,3,20,28,'#e3b1ce',W)
    box(-29,-20,58,12,6,'#bd344a',N)
    eyes(-1,.94,2);teeth(16,12,6+A*6)
    mirror(()=>glove(29-10*A,18+A*10,.73,W))
    break
   case 4: // Dandelion pilot
    mirror(()=>{local(20,-4,1,.44+S(T*18)*.45+F*2,()=>{
     line(N,5,0,0,10,-25)
     local(10,-23,1,S(T*18-.9)*.25,()=>{for(let j=-1;j<=1;j++)oval(7*j,-6,6,12,'#e4fbff',N,j*.4)})
    });path(Y,6,14,13,39+14*A,19,15)})
    ring(8,S(T)*.12,j=>dot(0,-21-12*F,11,j%2?'#c0e3f5':W,N))
    skin(0,0,23,23,'#c97720',Y)
    eyes(-3,.88,1);path('#ff8429',-9,9,9,9,0,21+A*10)
    break
   case 5: // Bamboo artillery
    mirror(()=>{box(18,-20,17,50,8,D,N);leaf(22,-16,.76,G,.78)})
    box(-22,-38,44,72,12,D,N);box(-17,-30,27,55,10,'#78ce49')
    box(-25,-33,50,11,4,G,N);eyes(-9,.86,2)
    local(0,16+14*thrust+F*20,1+.2*A,F*2+.24*follow+.08*S(T*4),()=>{
     box(-17,-8,34,21,6,D,N);oval(0,10,22,14,G);oval(0,10,13,8,A>.6?Y:N)
    })
    break
   case 6: // Snap jaws

    skin(0,-8,33,32,'#9a205c','#f83d75')
    mirror(()=>{dot(20,-26,5,W);dot(29,-16,3,W)})
    eyes(-15,1,3)
    local(0,4+4*follow,1,.08*follow,()=>{let h=13+6*S(T*4)**2-8*A
     box(-34,-h-4,68,2*h+8,12,'#ff9eab',N)
     teeth(0,30,h,true);mirror(()=>path(W,12,h,18,h-11,23,h))
    })
    break
   case 7: // Hypnotist
    skin(0,10,24,25,'#845aae','#deb1fc')
    local(0,-15-25*F,1+.18*A,F*3+.15*follow+.055*S(T*4-.8),()=>{
     path('#aa4ce0',-38,7,-34,-11,-19,-25,0,-31,22,-24,36,-8,40,7,18,12,-18,12)
     dot(-19,-9,6,W);dot(15,-12,8,P);dot(0,-21,4,W)
     oval(0,5,39,8,'#733693')
    })
    eyes(7,.9,3);teeth(22,11,5)
    if(A)mirror(()=>dot(29+A*7,9+21*A,7*A,'#dfa1ff',N))
    break
   case 8: // Cactus outlaw
    mirror(s=>{let h=14+s*7-26*A
     moonLimb(12,15,33,h-16,16,1,line,D,18,()=>{g.rotate(.22*follow);path(W,-5,-4,1,-16,5,-4)})})
    skin(0,-4,23,37,'#157661','#5bc65b')
    mirror(()=>line(D,3,9,-31,12,-17));eyes(-4,.91,2)
    path('#e84449',-20,8,0,13,20,8,12,25,0,34,-17,24)
    line(W,3,-7,20,6,20);line(W,3,0,14,0,26)
    break
   case 9: // Vine bandit
    mirror(s=>local(12,9,1,-.25+s*.3*step,()=>{
     let h=27+24*A
     moonLimb(0,0,10+5*S(T*4),h,22,-1,line,G,12,()=>{
      g.rotate(.27*S(T*5-1)+.6*follow)
      path('#defbe6',-6,0,-1,-11,7,0,1,10)
     })
    }))
    leaf(5,-17,.87+F*3,G,1.24);leaf(3,-18,-.35,D)
    skin(0,-3,30,25,'#21526a','#279676')
    box(-26,-13,52,21,10,N);eyes(-3,.92,3)
    line(W,3,-9,12,3,16,12,10)
    break
   case 10: // Dragon fruit
    mirror(()=>{for(let j=0;j<3;j++)leaf(15,j*14-18,.38+j*.35,G,.95+A*.31)})
    skin(0,0,27,34,'#b91f61','#ff4487')
    leaf(0,-24,.25,G,.89)
    oval(0,4,21,22,W);eyes(-2,1,3);teeth(14,15,8+5*A,true)
    if(A>.2)path('#ff792b',-10,22,-3,29,0,24,9,23,5,35,0,35+24*A)
    break
   case 11: { // Four royal forms
    const stage=level%6===0?level:6,shade=stage===12?'#ca86ff':stage===18?'#72eaff':stage===24?(x<210?'#ff7261':'#ba9eff'):Y,
    rim=stage===12?'#863fe0':stage===18?'#3b7bc6':stage===24?'#572760':'#f58027'
    ring(12,T*.34+F*2,j=>local(0,-F*37,1,0,()=>oval(0,-32,10,16+A*7,j%2?shade:rim)))
    skin(0,0,32,32,'#342341',stage===6?'#913839':rim)
    if(stage===24)mirror(()=>path(shade,13,-18,41,-42,32,-8,24,4))
    if(stage===12)mirror(()=>{oval(24,-22,10,19,'#bea8ff',N,.6);dot(26,-23,5,W,N)})
    local(0,-25-F*40,1,F*2+.23*follow+.04*S(T*4-.8),()=>{
     path(shade,-19,4,-24,-20,-10,-11,0,-27,10,-11,24,-20,19,4)
     dot(0,-7,5,R,N)
    })
    eyes(-3,1.1,3);teeth(15,18,8+7*A,true)
    mirror(()=>glove(31,17+18*A,.94+.36*A,shade))
    if(stage===18){line(N,9,0,16,0,38);line(shade,5,0,16,0,38);line(N,8,-16,28,0,39,16,28);line(W,4,-16,28,0,39,16,28);dot(0,15,5,shade,N)}
    if(stage===12){dot(0,-32,9,W,N);dot(4,-35,7,rim)}
    break}
  }
  })
  })
 })
}
