function actor(u,evil,x,y,k){
 let a='idle',p=0,age=B.time-(u.act==null?-10:u.act)
 if(u.sleep>0)a='sleep'
 else if(age<.48){a='attack';p=age/.48}
 else if(u.hit>0){a='hurt';p=1-u.hit/.2}
 g.save();g.translate(x,y+26);g.scale(1,.24);dot(0,0,30,'#100c2855');g.restore()
 ;(evil?drawPlant:drawZombie)(u.i,x,y,k,a,p,u.rank||1)
}
function ring(x,y,r,b,w){g.beginPath();g.arc(x,y,r,0,7);g.strokeStyle=b;g.lineWidth=w;g.stroke()}
function effects(dt){
fx=fx.filter(f=>(f.ttl-=dt)>0)
for(let f of fx){
 let {x,y,b}=f
 g.save()
 if(f.label){
 let yy=y-48*(.48-f.ttl)
 g.globalAlpha=Math.min(1,6*f.ttl)
 g.font='900 16px sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=5;g.strokeStyle=ink;g.lineJoin='round';g.strokeText(f.label,x,yy);txt(f.label,x,yy,16,b)
 }else if(f.burst)feedbackBurst(f);else if(f.dead){
 let p=1-f.ttl/.88;if(!f.evil&&f.i===10){if(p<.23){drawZombie(10,x,y,f.k,'attack',p*2.16,1);g.restore();continue}p=(p-.23)/.77}
 g.globalAlpha=Math.min(1,f.ttl*4)
 ;(f.evil?drawPlant:drawZombie)(f.i,x,y,f.k,'death',p,f.rank||1)
 for(let j=0;j<7;j++)dot(x+Math.sin(j*9)*p*65,y-92*p+100*p*p+Math.cos(j*9)*p*49,4*(1-p),j%2?gold:mint)
 }else if(f.s){g.globalAlpha=Math.min(1,f.ttl*6);txt(f.s,x+1,y-50+f.ttl*60,17,ink);txt(f.s,x,y-52+f.ttl*60,17,b)}
 else if(f.pulse){let r=550*f.ttl;for(let j=0;j<5;j++){g.globalAlpha=.45-j*.08;box(0,r+j*12,420,9,4,mint)}}
 else if(f.heal){g.globalAlpha=f.ttl;ring(x,y,110*(1-f.ttl),mint,4)}
 else{
 let p=1-f.ttl/.36,i=f.kind,h=Math.min(1,p*.36/(f.delay||.22)),dx=f.end-x,dy=f.ey-y
 g.globalAlpha=Math.min(1,f.ttl*7)
 if((i===8||i===7||i===9)&&p>.23){
 for(let w of [6,2]){g.strokeStyle=w===6?b:white;g.lineWidth=w;g.beginPath();g.moveTo(x,y)
 for(let j=1;j<=8;j++)g.lineTo(x+dx*j/8+(j===8?0:Math.sin(j*5+t*67)*7),y+dy*j/8);g.stroke()}}
 else if(h<1){
 for(let j=4;j>=0;j--){let a=Math.max(0,h-j*.045);dot(x+dx*a,y+dy*a-(i===4?Math.sin(a*Math.PI)*38:0),8-j*1.4,j===0?white:b)}
 if(i===11)gem(x+dx*h,y+dy*h,.66)
 }
 if(h===1||i===10||i===6){
 let s=(i===4||i===10)?55:22
 ring(f.end,f.ey,s*p,b,4)
 for(let j=0;j<6;j++)dot(f.end+s*p*Math.cos(j),f.ey+s*p*Math.sin(j),3,b)}
 }
 g.restore()
}}
let bookEnemy=false,bookId=0,motion=0,began=0
function gallery(){
 let i=bookId,a=(bookEnemy?E:Z)[i],b=bookEnemy?pink:mint
 btn(25,'尸宝',()=>bookEnemy=false,bookEnemy?panel:mint,20,116,48)
 btn(25,'恶霸',()=>bookEnemy=true,bookEnemy?pink:panel,151,116,48)
 btn(25,'返回',back,panel,282,118,48)
 box(16,98,388,445,30,ink)
 txt(a[0],210,139,30,b)
 let p=(t-began)%1.85
 for(let j=0;j<3;j++)ring(210,282,91+j*11,b+'25',2)
 ;(bookEnemy?drawPlant:drawZombie)(i,210,285,1.95,['idle','attack','death'][motion],motion===2?Math.min(1,p/1.1):Math.min(1,p/.7),1)
 txt(a[bookEnemy?4:5],210,419,18,b)
 txt(bookEnemy?'生命 '+a[1]+'     移速 '+a[2]+'     攻击 '+a[3]:'月光 '+a[1]+'     生命 '+a[2]+'     攻击 '+a[3],210,451,16)
 ;['待机','出招','退场'].forEach((s,j)=>btn(479,s,()=>{motion=j;began=t},j===motion?b:panel,34+j*121,110,43))
 for(let j=0;j<12;j++){
 let x=14+j%4*99,y=563+Math.floor(j/4)*86
 box(x,y,94,79,13,j===i?panel:ink,j===i?b:null)
 ;(bookEnemy?drawPlant:drawZombie)(j,x+47,y+31,.48,'idle',0,1)
 txt((bookEnemy?E:Z)[j][0],x+47,y+66,14)
 tap(x,y,94,79,()=>{bookId=j;began=t})}}
const perks=[['金蟾钱袋','立即补给 110 月光'],['月牙弹匣','全队攻击伤害增加 22%'],['急救铃','全队回满生命，恢复 1 颗心'],['霜花沙漏','月潮立即就绪，冷却缩短 8 秒'],['回收手套','撤回九成，冷却减半，升星返 8'],['猎手勋章','每击退一只恶霸，多得 7 月光']]
function choose(){
txt('第 '+(B.wave+1)+' 波将至',210,61,28)
txt('战斗暂停  ·  选护符继续',210,102,16,gold)
txt('下波  ·  '+waveHint(B.wave),210,140,16,mint)
txt(climateLabel(B.wave),210,176,15,white)
let ids=B.wave===1?[0,1,4]:[2,3,5]
ids.forEach((id,j)=>{
 let y=210+j*161
 box(22,y,376,138,24,ink,panel);gem(75,y+68,1.35);txt(perks[id][0],244,y+43,22,gold);txt(perks[id][1],244,y+88,15)
 tap(22,y,376,138,()=>{B.relics.push(id)
 if(id===0)B.sun+=110
 if(id===2){B.life=Math.min(B.trial===3?1:3,B.life+1);for(let u of B.units)u.hp=u.max}
 if(id===3)B.pulse=0
 B.choice=false;page='play';checkpoint()})})
btn(722,B.swapped===B.wave?'已换卡':'免费换卡',()=>{if(B.swapped!==B.wave){benchIn=benchOut=-1;page='bench'}},B.swapped===B.wave?panel:gold,12,125,54)
btn(722,'重整阵线',openFormation8,mint,148,125,54)
btn(722,'查看情报',showBrief,panel,284,124,54)}
function has(id){return B.relics.includes(id)}
