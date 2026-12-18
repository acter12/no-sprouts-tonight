// All timers are simulation timestamps. No entity references are serialized.
function bossHint(n){
 return ({6:'落日葵王 · 蓄力冲锋',12:'梦境葵王 · 吸梦回血',18:'铁锚葵王 · 抑制远射',24:'月蚀双王 · 联手突进'})[n]||''
}
function bossSpawn(e){
 if(e.i!==11||level%6)return
 e.hp*=level===6?1.2:level===12?1.45:level===18?1.35:1.12
 e.max=e.hp
 if(!B.king)B.king={next:B.time,cast:0,index:0,last:B.pulse}
}
function kingCall(k,msg){
 k.msg=msg;k.until=B.time+2
}
function kingMark(e,label,col){
 fx.push({label,x:X(e.l),y:Math.max(212,e.y),b:col,ttl:.48})
 fx.push({burst:true,x:X(e.l),y:Math.max(160,e.y),b:col,ttl:.31})
}
function bossScale(e,h){
 let k=B.king
 if(!k||e.i!==11||B.time>=105)return 1
 if(k.cast){
  k.beats=k.beats||{}
  if(level===18&&(h.i===6||h.i===10))k.crack=true
  if(level===6&&(h.i===6||h.i===10))k.crack=true
  if(level===24){k.beats[e.l]=(k.beats[e.l]||0)+h.power
    if((k.beats[0]||0)>=75&&(k.beats[3]||0)>=75||B.foes.filter(v=>v.i===11&&v.hp>0).length===1&&k.beats[e.l]>=150)k.crack=true}
 }
 if(k.open>B.time)return 1.45
 if(level===24&&k.cast)return e.l===k.l?.38:.12
 if(level===18)return k.cast?.22:.52
 if(level===12)return k.cast?.17:.68
 return k.cast?.24:1
}
function bossTick(dt){
 if(level%6||!B.king)return
 let k=B.king,chiefs=B.foes.filter(e=>e.i===11&&e.hp>0)
 if(!chiefs.length||B.time>=105){B.king=null;return}
 let pulseNow=B.pulse>k.last+.1
 k.last=B.pulse
 if(!k.cast&&B.time>=k.next){
   let e=chiefs[k.index%chiefs.length]
   k.l=e.l;k.r=-1;k.crack=false;k.beats={};k.index++
   k.cast=B.time+(level===24?5.8:5)
   if(level===12){
     let u=B.units.slice().sort((a,b)=>Z[b.i][1]*b.rank-Z[a.i][1]*a.rank)[0]
     if(u){k.l=u.l;k.r=u.r}
   }
   beep(160)
 }
 if(!k.cast)return
 const e=level===12?chiefs[0]:chiefs.find(v=>v.l===k.l)
 let canceled=!e||(
  level===6?e.ice>0||k.crack:
  level===12?e.seal>0:
  level===18?k.crack:
  k.crack)
 if(!canceled&&B.time<k.cast)return
 if(level===12&&!B.units.some(v=>v.l===k.l&&v.r===k.r))canceled=true
 if(canceled){
   k.open=B.time+5
   for(let v of chiefs){
     v.stun=B.time+2
     kingMark(v,'破绽',mint)
   }
   kingCall(k,'打断成功！5 秒内伤害 +45%')
   beep(804)
 }else{
   e.act=B.time
   B.kick=.16;beep(803)
   if(level===6){
     e.y=Math.min(548,e.y+113)
     kingMark(e,'突进',pink)
     kingCall(k,'冲锋越过前排')
   }else if(level===12){
     let target=B.units.find(u=>u.l===k.l&&u.r===k.r)
     target.sleep=10
     e.hp=Math.min(e.max,e.hp+e.max*.24)
     kingCall(k,'吸梦回血，目标昏睡')
     flash(X(k.l),target.y,'睡眠',pink)
   }else if(level===18){
     for(let u of B.units)if(u.l===k.l&&u.y-e.y>145)u.sleep=6
     e.y=Math.min(545,e.y+62)
     kingCall(k,'锚链封锁后排')
     kingMark(e,'抛锚',pink)
   }else{
     for(let v of chiefs){
       v.y=Math.min(548,v.y+95)
       v.hp=Math.min(v.max,v.hp+v.max*.18)
       for(let u of B.units)if(u.l===v.l)u.sleep=6
       kingMark(v,'合击',pink)
     }
     kingCall(k,'月蚀！王所在路昏睡 6 秒')
   }
 }
 k.cast=0
 k.next=B.time+(level===24?7:level===18?6:8)
}
function bossAlert(){
 if(level%6||!B)return ''
 let k=B.king
 if(!k)return B.go&&B.time>=51&&B.time<58?bossHint(level):''
 if(!k.cast)return B.time<k.until?k.msg:k.open>B.time?'首领破绽 · 伤害 +45%':''
 let n=k.l+1
 let s=level===6?n+'路 · 冲锋蓄力':
 level===12?'梦境锁定':
 level===18?n+'路 · 锚盾展开':
 '双王合击 · '+n+'路领攻'
 return s+' '+Math.ceil(k.cast-B.time)+'秒'
}
function bossDraw(){
 if(!B||!B.king||level%6)return
 let k=B.king,x=X(k.l)
 g.save()
 if(k.cast){
  const targeted=level===12,col=targeted?pink:gold
  const y=targeted?k.r*85+176:337
  let h=targeted?79:400
  g.globalAlpha=.64+.2*Math.cos(10*t)
  box(x-46,y-h/2,92,h,12,col+'21',col)
  g.globalAlpha=1
  if(targeted){
   ring(x,y,26+Math.sin(t*7)*6,col,3)
   for(let j of [-1,1]){box(x+j*29-7,y,14,3,1,col);box(x,y+j*29-7,3,14,1,col)}
  }else for(let i=0;i<4;i++){
   let yy=145+(i*92+90*t)%368
   for(let j of [-1,1])local(x+34*j,yy,1,0,()=>{
    for(let side of [-1,1])local(0,0,1,.76*side,()=>box(-1,-11,3,12,1,col))
   })
  }
 }
 for(let e of B.foes)if(e.i===11&&e.hp>0){
   let y=Math.max(173,e.y),x=X(e.l),lit=k.cast&&(level===12||e.l===k.l)
   ring(x,y,37,lit?gold:k.open>B.time?mint:'#b191ee',2)
   bar(x,y-40,e.hp/e.max,pink)
   box(x-39,y+28,78,18,8,ink)
   txt(k.open>B.time?'破绽':lit?Math.ceil(k.cast-B.time)+' 秒':level===24&&k.cast?'暗盾':'葵王',x,y+37,13,lit?gold:white)
 }
 g.restore()
}
