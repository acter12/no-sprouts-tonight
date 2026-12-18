const panorama=typeof Image==='function'?new Image():null
if(panorama)panorama.src='worlds.png'
function scenery(n){
 let ch=Math.max(0,Math.min(3,Math.floor((n-1)/6)))
 if(!panorama||!panorama.width){night();return}
 let w=panorama.width/4,sw=w-6
 g.drawImage(panorama,w*ch+3,panorama.height*.03,sw,panorama.height*.78,0,0,420,840)
 let haze=g.createLinearGradient(0,0,0,840)
 haze.addColorStop(0,'#140f3333');haze.addColorStop(.53,'#160c2610');haze.addColorStop(1,'#100d2add')
 box(0,0,420,840,0,haze)
 for(let j=0;j<22;j++){
 let x=21+(j*127)%380+13*Math.sin(t*.6+j),y=824-(t*(11+j%7)+j*153)%797
 g.save();g.globalAlpha=.55+.38*Math.sin(t*2+j)
 dot(x,y,1+j%3*.5,[gold,mint,pink,'#ff9f62'][ch]);g.restore()}
}
function stars(){return Object.values(d.medals).reduce((a,b)=>a+b,0)}
if(!d.town){
 d.town={dust:2*d.n+stars(),xp:Array(12).fill(0),path:Array(12).fill(0),seen:{},outros:{}}
 save()
}
const town=d.town
let trainee=0
function mastery(i){return [3,9,18,30,48].filter(n=>town.xp[i]>=n).length}
function settle(){
 let gain=won?3:1,delta=B.trial?recordRun():won?Math.max(0,B.life-(d.medals[level]||0)):0
 let party=B.joined||{}
 for(let id of Object.keys(party))town.xp[id]=Math.min(48,town.xp[id]+gain)
 town.dust+=delta
 B.report='星砂 +'+delta+'   ·   '+Object.keys(party).length+' 位参战尸宝熟练度 +'+gain
}
function specialize(i,path){
 if(!mastery(i))return say('参战胜利 1 次或失利 3 次后解锁')
 if(!town.path[i]){
 if(town.dust<3)return say('还需 '+(3-town.dust)+' 星砂，学词或摘星获取')
 town.dust-=3}
 town.path[i]=path;save();beep(990)
}
function camp(){
 box(14,19,392,79,22,'#161125ea')
 txt('守夜训练所',110,58,25);txt('星砂  '+town.dust,323,58,20,gold)
 let i=trainee,m=mastery(i),z=Z[i],route=town.path[i]
 box(16,114,388,174,25,'#191532eb')
 drawZombie(i,99,206,1.35,'idle',0,m>=4?3:1)
 txt(z[0]+'   Lv.'+(1+m),276,151,23,mint)
 let next=[3,9,18,30,48][m]
 txt('熟练度  '+town.xp[i]+(next?' / '+next:'   MAX'),276,192,16)
 box(181,211,190,9,5,panel);box(181,211,190*(next?town.xp[i]/next:1),9,5,gold)
 txt('基础生命 +'+m*3+'%',275,251,16,dim)
 box(16,298,388,151,20,ink)
 txt(route?'专精可免费切换，下局生效':'Lv.2 可用 3 星砂解锁专精',210,321,16,gold)
 ;['坚守  ·  生命 +20%','轻装  ·  费用 −5'].forEach((s,j)=>btn(344,s,()=>specialize(i,j+1),route===j+1?mint:panel,25+188*j,182,46))
 box(25,400,370,40,12,town.gifts[i]?'#286054':panel)
 txt((town.gifts[i]?'已觉醒':m<3?'Lv.4 觉醒':'花 7 星砂觉醒')+'  ·  '+gifts[i],210,420,15,gold)
 tap(25,400,370,40,()=>gift(i))
 for(let j=0;j<12;j++){
 let x=16+j%4*98,y=462+Math.floor(j/4)*84
 box(x,y,94,79,14,i===j?panel:'#201731ee',i===j?mint:null)
 drawZombie(j,x+46,y+32,.48,'idle',0,1)
 txt(Z[j][0]+'  '+(mastery(j)+1)+'级',x+47,y+66,14,town.path[j]?gold:white)
 tap(x,y,94,79,()=>trainee=j)}
 box(16,717,388,34,13,ink);txt('学完一组 +2 星砂，每颗新关卡星 +1 星砂',210,734,15)
 btn(763,'回营地',back,panel,17,133,53)
 btn(763,'学词赚星砂',study,gold,161,241,53)
}
function training(){return Z.map((z,i)=>({gift:town.gifts[i],hp:Math.round(z[2]*(1+.03*mastery(i)+(town.path[i]===1?.2:0))),cost:z[1]-(town.path[i]===2?5:0)}))}
function enterStage(n){
 trial=0;level=n;focus=0;enemyPeek=-1
 if(town.seen[n])page='deck'
 else storyStart(n,false,()=>{town.seen[n]=true;save();page='deck'})
}
function resultScene(){
 if(won&&!B.trial&&level%6===0&&!town.outros[level])storyStart(level,true,()=>{town.outros[level]=true;save();page='end'})
 else page='end'
}
function audioOptions(){
 box(21,180,378,466,27,ink)
 txt('声音与反馈',210,241,28)
 ;[['music','原创配乐'],['effects','战斗音效']].forEach(([key,name],j)=>{
 let on=d.sound&&d[key]!==false
 btn(306+91*j,name+'     '+(on?'开':'关'),()=>{
 if(!d.sound){d.music=d.effects=false;d.sound=true}
 d[key]=!on;save();musicUnlock()
 },on?mint:panel)})
 btn(477,d.shake===false?'震屏   关':'震屏   开',()=>{d.shake=d.shake===false;save()},d.shake===false?panel:mint)
 btn(557,'返回营地',back,gold)}
