// Incoming hits live on their targets so pausing or closing the app preserves flight time.
function launch(u,e,m){
 const i=u.i,delay=i===10?.12:[6,7,8,9].includes(i)?.16:.24
 if(trained(i)){
 if(i===0&&u.shots%5===0)m+=30/16
 if(i===8)m*=1.15
 if(i===10)m*=1.25
 if(i===11&&e.hp<=.35*e.max)m*=1.35
 }
 if(!e.incoming)e.incoming=[]
 e.incoming.push({i,at:B.time+delay,power:Z[i][3]*m*(has(1)?1.22:1),from:u.l,origin:u.y})
 fx.push({x:X(u.l),y:u.y,end:X(e.l),ey:Math.max(150,e.y),b:colors[i],kind:i,ttl:.36,delay})
}
function land(e,h){
 let i=h.i,damage=h.power*power8(e,h)*(level%6?1:bossScale(e,h)),tag='',heavy=i===4||i===6||i===10
 if(e.fly&&(i===9&&(h.origin==null||A(h.origin-e.y)<=49)||i===8&&e.ice>0)){
   e.fly=false;e.lift=i===9;tag='坠落';damage*=i===8?1.6:1
 }
 if(e.fly&&i!==7)damage*=i===8?.44:.12
 if(i===7&&e.i!==4)damage*=.75
 if(i===3)e.ice=trained(3)?3.4:2.4
 if(i===6&&trained(6))e.y=Math.max(94,e.y-12)
 if(i===4&&e.armor){e.armor=false;tag='破甲'}
 if(i===8&&e.lift&&e.ice>0)e.lift=false
 if(i===7&&(e.fly||e.lift)){e.fly=false;e.lift=false;if(trained(7))e.stun=B.time+2;damage*=3;tag='击落'}
 if(i===9&&!e.fly){if(e.seal<=0&&[5,8].includes(e.i))tag='封印';e.seal=trained(9)?4:2}
 if(e.armor&&i!==6)damage*=.18
 if(heavy&&e.ice>0){damage*=1.55;e.ice=0;tag='碎冰'}
 if(i===8&&e.seal>0){damage*=1.45;tag='符雷'}
 B.tally[i][0]+=Math.min(e.hp,damage)
 if(tag==='碎冰'||tag==='符雷')B.links=(B.links||0)+1
 e.hp-=damage;e.hit=.2
 const x=X(e.l),y=Math.max(150,e.y)
 if(tag||heavy||e.hp<=0){
   fx.push({burst:true,x,y,b:tag?gold:colors[i],ttl:.31})
   if(tag||e.hp>0)fx.push({label:tag?tag+' '+Math.round(damage):'−'+Math.round(damage),x,y:y<190?y+65:y-28,b:tag?gold:white,ttl:.48})
   B.kick=Math.max(B.kick||0,tag?.16:heavy?.10:.04)
 }
 if(B.time>=(B.soundAt||0)||tag&&B.time>=(B.accentAt||0)){
   beep(tag?804:heavy?803:i===8||i===7?802:801)
   B.soundAt=B.time+.095;if(tag)B.accentAt=B.time+.115
 }
}
function resolveHits(e){
 if(!e.incoming||!e.incoming.length)return
 e.incoming=e.incoming.filter(h=>{
 if(h.at>B.time+1e-6)return true
 if(e.hp>0)land(e,h)
 return false})
}
function rally(l){
 if(!B.go)return say('开战后点这里，为整路加速')
 if(B.time<(B.rallyReady||0))return say('号令还有 '+Math.ceil(B.rallyReady-B.time)+' 秒')
 if(!B.units.some(u=>u.l===l))return say('先在这一路种下尸宝')
 B.orders=(B.orders||0)+1;B.flag=l;B.rallyEnd=B.time+5;B.rallyReady=B.time+17
 for(let u of B.units)if(u.l===l){u.sleep=0;flash(X(l),u.y,'加速',mint)}
 beep(805);checkpoint()
}
function rallied(l){return B.flag===l&&B.time<B.rallyEnd}
function laneLabel(l,q){
 const x=X(l),boost=rallied(l),ready=B.go&&B.time>=(B.rallyReady||0)
 box(x-48,65,96,62,12,boost?'#176a5e':q&&q.at-B.time<3?'#73364a':'#372846')
 if(boost)box(x-48,134,96,420,13,'#7cffc92c',mint)
 txt(q?E[q.i][0]+' '+Math.ceil(q.at-B.time)+'s':B.foes.some(e=>e.l===l)?'交战中':'清场',x,82,14,q?white:dim)
 txt(boost?'加速 '+Math.ceil(B.rallyEnd-B.time)+'s':ready?'号令 ↑':B.go?'冷却 '+Math.ceil(B.rallyReady-B.time)+'s':'↓ 第 '+(l+1)+' 路',x,109,14,boost?white:ready?mint:gold)
 tap(x-48,65,96,62,()=>rally(l))
}
function feedbackBurst(f){
 let a=1-f.ttl/.31
 g.globalAlpha=1-a
 local(f.x,f.y,1,a*.36,()=>{
 for(let j=0;j<9;j++)local(0,0,1,j*2*Math.PI/9,()=>{
 let r=10+a*(31+j%3*7)
 g.beginPath();g.moveTo(-4,r);g.lineTo(0,r+17*(1-a));g.lineTo(4,r);paint(j%2?white:f.b)})
 if(a<.4)dot(0,0,20*(1-a),'#fffce8bc')})
}
let trial=0
function battleQueue(){
 let a=schedule()
 if(level===1){
   a=a.map(q=>({...q,at:q.at*19/29}))
   for(let i=0;i<2;i++)a.push({l:1,i:0,w:2,at:39+i*.9})
 }
 if(trial===1)for(let q of a)q.l=3-q.l
 return a.sort((a,b)=>a.at-b.at)
}
const rules=['常规','逆流','断粮','铁人']
const terms=['原版阵线','左右反转，敌人移速 +22%','禁用灯笼，自然产量升到每秒 9','敌人生命 +25%，只剩一颗心']
d.records=d.records||{}
function challenge(){
 box(14,78,392,681,23,ink)
 txt('第 '+level+' 关  ·  夜巡挑战',210,127,25)
 txt('每项首次守住 +2 星砂  ·  每局 10 金币',210,171,16,gold)
 rules.forEach((name,i)=>{
 let y=207+119*i,best=d.records[level+'-'+i]
 box(29,y,362,104,15,i===trial?'#236259':panel)
 txt(name,91,y+30,22)
 txt(i===0?'★'.repeat(d.medals[level]):best?'纪录  '+best+' 分':'未挑战',295,y+30,15,gold)
 txt(terms[i],210,y+72,17)
 tap(29,y,362,104,()=>{trial=i;page='deck'
 if(i===2)deck=deck.filter(id=>id!==1)})})
 txt('每心 1000 分，每击退 +10，每秒 −5',210,712,15,dim)
}
function recordRun(){
 const key=level+'-'+B.trial
 if(!B.trial||!won)return 0
 let prior=d.records[key]||0
 B.score=B.life*1000+B.kills*10-Math.floor(B.time*5)
 d.records[key]=Math.max(B.score,prior)
 return prior?0:2
}
const gifts=['每五发追加 30 伤害','每次多产 3 月光','挨打反伤 10 点','冰冻延长 1 秒','爆炸范围扩大 25%','每次额外治疗 14','重拳击退 12 像素','击落时眩晕 2 秒','穿透伤害提高 15%','封印持续 4 秒','自爆伤害提高 25%','残血斩杀伤害 +35%']
town.gifts=town.gifts||Array(12).fill(false)
function gift(i){
 if(town.gifts[i])return say(gifts[i])
 if(mastery(i)<3)return say('需要 Lv.4  ·  胜利 +3 熟练度，失败 +1')
 if(town.dust<7)return say('还需 '+(7-town.dust)+' 星砂')
 town.gifts[i]=true;town.dust-=7;save();beep(990)
}
function trained(i){return B.stats[i]&&B.stats[i].gift}
function report(){
 box(13,18,394,798,25,'#1a1435f5')
 txt('第 '+level+' 关  ·  守夜战报',210,65,25,gold)
 txt('用时 '+Math.round(B.time)+' 秒     击退 '+B.kills+'     号令 '+(B.orders||0)+' 次',210,111,17)
 txt('每路漏怪',210,159,16,dim)
 for(let l=0;l<4;l++){
 let n=B.breach[l]
 box(28+l*92,184,86,49,13,n?'#7e354c':panel)
 txt((l+1)+' 路  '+n,71+l*92,209,15,n?gold:mint)}
 txt('有效伤害',183,270,15,dim);txt('承受伤害',342,270,15,dim)
 let biggest=Math.max(1,...B.tally.map(a=>a[0]))
 let members=[...new Set([...deck,...Object.keys(B.joined).map(Number)])]
members.forEach((i,j)=>{
 let y=312+j*(members.length>6?43:56),[out,taken,aid]=B.tally[i]
 portrait(i,52,y,members.length>6?.36:.45);txt(Z[i][0],104,y,16)
 box(138,y-15,150,30,9,panel)
 if(out)box(138,y-15,150*out/biggest,30,9,'#2d8076')
 txt(i===1?'产光 '+aid:i===5?'治疗 '+Math.round(aid):Math.round(out),212,y,15)
 txt(Math.round(taken),342,y,16,pink)})
 txt('守军战损 '+B.facts.lost+'   ·   连携 '+(B.links||0)+'   ·   月光剩余 '+Math.floor(B.sun),210,625,16,gold)
 txt(evidence8(),210,667,16,mint)
 txt(B.leak?'最后突破  ·  '+(B.leak.l+1)+'路 '+E[B.leak.i][0]:'城门没有漏怪',210,706,16,white)
 btn(740,'回到结算',()=>page='end',panel)}
