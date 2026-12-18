const fs = require('fs')
if(process.argv.includes('--report')){
  const {execFileSync}=require('node:child_process')
  const digest=()=>require('node:crypto').createHash('sha256').update(fs.readFileSync(__dirname+'/assets/index.html')).digest('hex')
  const hash=digest()
  function play(options={}){
    return execFileSync(process.execPath,[__filename],{encoding:'utf8',env:{...process.env,NIGHT:'0',PERIOD:'1',TRIES:'1',LAST:'24',TRACE:'0',FIRST:'',OLD:'',...options}})
  }
  console.log('近战换防独立盲测  V8')
  console.log('assets/index.html  SHA-256',hash)
  console.log('复测命令  node vanguard-final8.cjs --report')
  console.log('常规战每组10题，英汉交替一次答对。从空档逐组学习，不给金币、装备或等级。')
  console.log('只看公开敌情、地形和场上状态。每次决策间隔固定，战前布置与波间选护符不计游戏时间。')
  console.log('优先用拳仔和饭团挡路，按敌方类型调整。铁甲掩护炮手时主动近身，地道口留人。')
  console.log('原打法在纸符仅能近身击落飞兵后止步第6关。改用磁球换防后卡过第23关。后排没有空位时撤回灯笼，有空位时及时补磁球。')
  console.log('\n一、常规战全流程')
  console.log(play())
  console.log('二、其他操作节奏各独立重开一次，首败即止')
  for(let PERIOD of ['0.8','0.9','1.1','1.2']){
    const log=play({PERIOD}).trim().split('\n')
    const partial=log.filter(l=>/^\d+\t/.test(l)&&+l.split('\t')[4]<3)
    console.log(PERIOD+' 秒',log.at(-1),log.at(-1).startsWith('败退')?'':'全通')
    if(partial.length)console.log(partial.join('\n'))
  }
  console.log('\n三、夜巡  1 逆流  2 断粮  3 铁人')
  console.log('夜巡按关单独设满养成，路线 1 生命，路线 2 轻装。断粮牌组移除灯笼。铁人起始一命。')
  for(let PATHWAY of ['1','2'])for(let NIGHT of ['1','2','3'])console.log(play({NIGHT,PATHWAY}))
  if(hash!==digest())throw new Error('assets/index.html changed while testing. Repeat the test.')
  process.exitCode=0
  return
}
const codeFile = fs.readFileSync(__dirname+'/assets/index.html','utf8').split('<script>')[1].split('</script>')[0]
let capture=null
const stub = new Proxy(function(){return stub},{get(_x,k){
  if(k==='fillText')return (s,x)=>{if(capture&&x===244)capture.push(String(s))}
  if(k==='measureText')return s=>({width:String(s).length*12})
  if(k==='globalAlpha')return 1; if(k==='hidden')return false
  if(k==='AudioContext'||k==='webkitAudioContext')return undefined
  return stub
}})
const localStorage = {getItem(){return null},setItem(){}}
const document=stub,window=stub,requestAnimationFrame=()=>{},addEventListener=()=>{}
function run(){
 let lessons=0
 function unlock(){
    lessons++
    study()
    for(let i=0;i<10;i++){answer(idx)}
 }
 function openStage(n){
   enterStage(n)
   if(page==='story'){buttons=[];storyDraw();buttons[0].fn()}
 }
 const trace=+process.env.TRACE||0
 const night=+process.env.NIGHT||0
 const attempts=+process.env.TRIES||1
 const period=Math.max(.8,Math.min(1.2,+process.env.PERIOD||1))
 const hasIntel=typeof intel8==='function' && !process.env.OLD
 const lines=[0,1,2,3]
 const name=i=>Z[i][0]
 const foe=i=>E[i][0]
 const y=r=>176+r*85
 const grid=(l,r)=>B.units.find(u=>u.l===l&&u.r===r)
 const unit=(l,i)=>B.units.find(u=>u.l===l&&u.i===i)
 const cost=i=>Z[i][1]
 const ready=i=>deck.includes(i)&&B.cool[i]<=0&&B.sun>=cost(i)
 let logs,stats,encounter,tries,sky,prepared,close,crowd,tunnels
 const log=(...s)=>logs.push([B.time.toFixed(1),B.wave+1,B.life,Math.floor(B.sun),...s].join(' '))
 const hostile=l=>B.foes.filter(e=>e.l===l)
 const open=(l,r)=>!grid(l,r)&&!hostile(l).some(e=>Math.abs(e.y-y(r))<33)
 function place(i,l,r){
   if(!ready(i))return false
   const u=grid(l,r)
   if(u?(u.i!==i||u.rank>=3):!open(l,r))return false
   let before=B.sun
   sel=i;plant(l,r)
   if(B.sun<before){log(u?'升':'种',name(i),l+1,r+1);stats.b++;return true}
   return false
 }
 function reclaim(u){
   if(!u)return false
   sel=-1;plant(u.l,u.r)
   if(!grid(u.l,u.r)){log('撤',name(u.i),u.l+1,u.r+1);return true}
   return false
 }
 function relocate(u,l,r){
   if(!u||B.moveReady>B.time||!open(l,r))return false
   let before=B.moveReady
   let s=[u.l+1,u.r+1]
   moveUnit(u.l,u.r,l,r)
   if(B.moveReady!==before){log('移',name(u.i),...s,'→',l+1,r+1);stats.m++;return true}
   return false
 }
 function cry(l){
   if(B.rallyReady>B.time)return false
   let before=B.rallyReady
   rally(l)
   if(B.rallyReady!==before){log('号',l+1);stats.r++;return true}
   return false
 }
 function tide(){
   if(B.pulse>0)return false
   pulse()
   if(B.pulse>0){log('潮');stats.p++;return true}
   return false
 }
 function report(){
   return lines.map(l=>{
     let next=hostile(l).sort((a,b)=>b.y-a.y)
     let fort=[0,1,2,3,4].map(r=>{let u=grid(l,r);return u?Z[u.i][6]+u.rank+'/'+Math.round(u.hp):'·'}).join('')
     return fort+' '+next.map(e=>foe(e.i)+'@'+Math.round(e.y)+'/'+Math.round(e.hp)).join(',')}).join(' | ')
 }
 function chooseDeck(){
   let types=roster(),s=new Set([1,6,2,9])
   if(types.includes(7)||close)s.add(5)
   if(types.includes(4))s.add(7)
   if(types.some(i=>[3,6,11].includes(i)))s.add(10)
   s.add(3);s.add(10)
   if(night===2){s.delete(1);s.add(4);s.add(8)}
   return Array.from(s).slice(0,6)
 }
 function boon(){
   capture=[];buttons=[];choose()
   const cards=capture;if(cards.length!==6)throw Error('未读全护符')
   capture=null
   let descriptions=[cards[1],cards[3],cards[5]]
   let scores=descriptions.map(d=>/攻击伤害/.test(d)?10:/攻击速度/.test(d)?9:/月光/.test(d)?6:/生命/.test(d)?5:3)
   let select=scores.indexOf(Math.max(...scores))
   log('选',select,JSON.stringify(cards))
   buttons[select].fn()
   if(hasIntel)encounter=intel8(B.wave)
 }
 // Read only the same public first-wave preview that the player gets.
 function prepare(){
   place(1,0,4)
   if(!hasIntel||tries===1||close)place(1,3,4)
   if(!hasIntel)return
   const touched=new Set()
   for(let {l,i} of encounter){
     if(touched.has(l))continue
     touched.add(l)
     if(sky&&i===4)place(7,l,3)
     else if(close)place(6,l,tunnels.has(l)?1:0)
     else if([4,5,8].includes(i)){
       if(i!==4||!place(7,l,3))place(9,l,3)
     }else place(6,l,2)
     if(touched.size===2)break
   }
 }
 function rest(){
   if(!hasIntel||B.sun<100)return
   for(let {l,i} of encounter){
     if(i===4&&!unit(l,7)&&place(7,l,3))return
     if([5,8].includes(i)&&!unit(l,9)&&place(9,l,3))return
     if(!unit(l,6)&&place(6,l,2))return
   }
   for(let l of lines){
     let p=unit(l,6)
     if(p&&p.rank<2&&place(6,l,p.r))return
   }
 }
 function respond(){
   let F=B.foes
   if(!F.length)return rest()
   let attacks=lines.map(l=>{
    let f=hostile(l).sort((a,b)=>b.y-a.y)
    if(!f.length)return null
    let front=f[0],bulk=f.reduce((a,b)=>a+b.hp,0)
    let urgent=f.some(e=>[4,5,8].includes(e.i)),heavy=f.some(e=>[6,10,11].includes(e.i))
    let wind=prepared&&B.field&&B.field.key==='W'&&B.field.lanes.includes(l)
    let priority=(wind?60:0)+front.y+f.length*32+bulk*.08+(urgent?80:0)+(heavy?50:0)
    return {f,l,front,bulk,urgent,heavy,priority}
   }).filter(Boolean).sort((a,b)=>b.priority-a.priority)
   // Now that paper seals only ground airborne foes at contact, share magnets between lanes.
   if(sky){
     for(let {l,f,front} of attacks){
      if(!f.some(e=>e.i===4)||unit(l,7))continue
      let r=[3,4].find(r=>open(l,r)&&y(r)>front.y+32)
      if(r==null&&reclaim(unit(l,1)))return
      let flier=f.find(e=>e.i===4)
      if(r==null&&unit(l,9)&&flier.y>230&&place(9,l,unit(l,9).r))return
      if(r==null)r=[2,1].find(r=>open(l,r)&&y(r)>flier.y+32)
      if(r==null)continue
      if(place(7,l,r)||relocate(B.units.find(u=>u.i===7&&!hostile(u.l).some(e=>e.i===4)),l,r))return
     }
   }
   // Keep the melee screen intact against heavily armoured foes.
   if(crowd){
    if(F.some(e=>e.y>383)&&tide())return
    for(let {l,f,front,bulk} of attacks){
      let p=unit(l,6)
      if(p&&front.y>185&&bulk>300&&cry(l))return

      if(!p&&!f.every(e=>e.i===4)){
        let r=[2,3,4].find(r=>open(l,r)&&y(r)>front.y+32)
        if(r!=null&&(place(6,l,r)||relocate(B.units.find(u=>u.i===6&&!hostile(u.l).length),l,r)))return
      }
    }
    if(lines.some(l=>!unit(l,6))&&B.sun<100)return
    for(let {l,f,front,bulk} of attacks){
      let p=unit(l,6)
      if(!p)continue
      if(!unit(l,2)&&p.r>0&&y(p.r-1)>front.y+32&&place(2,l,p.r-1))return
      if(p.rank<2&&place(6,l,p.r))return
      if(!unit(l,7)&&place(7,l,3))return
      if(p.rank<3&&place(6,l,p.r))return
    }
    return
   }
   // Attack artillery at close range before their armour screen builds up. Avoid standing ahead of tunnel exits.
   if(close){
    for(let {l,f,front,bulk} of attacks){
     let p=unit(l,6)
     if(p&&front.y>y(p.r)-145&&bulk>225&&cry(l))return
     if(!p){
      if(ready(10)&&front.y<143&&bulk>290&&F.filter(e=>Math.abs(e.l-l)<=1&&e.y<180).length>=3&&place(10,l,0))return
      let r=[0,1,2,3,4].find(r=>(r>0||!tunnels.has(l))&&open(l,r)&&y(r)>front.y+32)
      if(r!=null&&(place(6,l,r)||relocate(B.units.find(u=>u.i===6&&!hostile(u.l).length),l,r)))return
     }
    }
    for(let {l,f,front,bulk} of attacks){
     let p=unit(l,6)
     if(p&&p.hp<145&&place(6,l,p.r))return
     if(p&&p.r===0&&B.sun>=75&&!B.units.some(u=>u.i===5&&Math.abs(u.l-l)<=1)){
       if(place(5,l<2?1:2,1))return
     }
    }
    for(let {l,bulk} of attacks){
      let p=unit(l,6)
      if(p&&p.rank<2&&bulk>280&&place(6,l,p.r))return
      if(p&&(!tunnels.size||lines.every(l=>unit(l,6)))&&place(9,l,3))return
    }
    if(F.some(e=>e.y>420)&&tide())return
    return
   }
   const crowded=attacks.filter(a=>a.front.y>185&&a.f.length>1)
   if((F.length>=6||crowded.length>=2||F.some(e=>e.y>425))&&tide())return
   for(let {l,f,front,bulk,urgent,heavy} of attacks){
    if(urgent&&!unit(l,9)&&(!unit(l,7)||(prepared&&f.some(e=>e.i===5||e.i===8)))){
      let card=deck.includes(7)&&f.some(e=>e.i===4)?7:9
      let r=[3,4,2,1].find(r=>open(l,r)&&y(r)>front.y+32)
      if(r!=null&&(place(card,l,r)||relocate(B.units.find(u=>u.i===card&&!hostile(u.l).length),l,r)))return
    }
    if(!unit(l,6)&&!f.every(e=>e.i===4)){
      let r=[2,3,4,1].find(r=>open(l,r)&&y(r)>front.y+32)
      if(r!=null&&(place(6,l,r)||relocate(B.units.find(u=>u.i===6&&!hostile(u.l).length),l,r)))return
    }
    let punch=unit(l,6),shield=unit(l,2)
    if((bulk>260||front.y>295)&&unit(l,6)&&front.y>175&&cry(l))return
    if((bulk>350||front.y>340)&&ready(10)){
      let gap=[0,1,2,3,4].find(r=>open(l,r)&&y(r)>front.y+32&&y(r)<front.y+142)
      if(gap!=null&&place(10,l,gap))return
    }
    if(punch&&!shield&&(heavy||bulk>190||punch.hp<120)&&punch.r>=1&&y(punch.r-1)>front.y+32&&place(2,l,punch.r-1))return
   }
   if(sky&&B.sun>=90){
     for(let {l,i} of encounter){
       if(i!==4||unit(l,7))continue
       if(place(7,l,3)||place(7,l,4))return
     }
   }
   if(lines.some(l=>!unit(l,6))&&B.sun<140)return
   for(let {l,f,front,bulk,urgent,heavy} of attacks){
    let punch=unit(l,6),shield=unit(l,2)
    if(!punch)continue
    if(f.some(e=>e.i===7)&&deck.includes(5)&&!B.units.some(u=>u.i===5&&Math.abs(u.l-l)<=1)){
     if(place(5,l<2?1:2,3)||place(5,l,3))return
    }
    if(punch.hp<105&&place(6,l,punch.r))return
    if(shield&&shield.hp<160&&place(2,l,shield.r))return
    if(punch.rank<2&&place(6,l,punch.r))return
    if(!shield&&punch.r>0&&y(punch.r-1)>front.y+32&&place(2,l,punch.r-1))return
    if(sky&&!unit(l,9)&&!unit(l,7)&&(place(7,l,3)||place(9,l,3)))return
    if(!sky&&!unit(l,9)&&!unit(l,3)&&(place(3,l,3)||place(9,l,3)))return
    if(punch.rank<3&&place(6,l,punch.r))return
   }
 }
 function battle(n){
   if(night){
     d.gold=10;d.ticket=null;d.open=24;d.medals[n]=3
     town.xp.fill(48);town.gifts.fill(true);town.path.fill(+process.env.PATHWAY||2)
   }
   openStage(n)
   if(night)trial=night
   if(page!=='deck')throw new Error('cannot enter stage '+n+' '+page+' gold '+d.gold)
   encounter=hasIntel?intel8(0):[]
   prepared=hasIntel&&(!process.env.FIRST||tries>1)
   sky=prepared&&roster().includes(4)
   close=prepared&&roster().includes(5)&&roster().includes(2)
   crowd=sky&&roster().some(i=>[2,6,10,11].includes(i))
   tunnels=new Set(prepared?[0,1,2].map(w=>climate8(w)).filter(c=>c&&c.key==='T').flatMap(c=>c.lanes):[])
   deck=chooseDeck()
   logs=[];stats={m:0,b:0,r:0,p:0}
   const rosterName=roster().map(foe).join('')
   start()
   if(page!=='play')throw new Error('Cannot start '+page+', gold '+d.gold)
   if(hasIntel&&n===trace)console.log(climate8(0),climate8(1),climate8(2))
   log('开局',rosterName,deck.map(name).join(''))
   prepare()
   B.go=true
   let life=B.life
   let step=0,next=1
   while(step<10000){
    if(page==='choose'){boon();next=step+Math.round(period/.05)}
    if(page!=='play')break
    if(step>=next){
      if(n===trace)log(report())
      respond()
      next=step+Math.round(period/.05)
    }
    tick(.05);fx=[];step++
    if(B.life<life)log('失守',report())
    life=B.life
   }
   let row=[n,tries,page==='finish'&&B.life>0?'胜':'负',B.wave+1,B.life,B.time.toFixed(1),Math.floor(B.sun),stats.m,stats.b,stats.r,stats.p,rosterName,deck.map(name).join('')]
   console.log(row.join('\t'))
   if(n===trace)console.log(logs.join('\n'))
   if(B.life<=0&&n!==trace&&!night)console.log(logs.filter(s=>s.includes('失守')).join('\n'))
   return page==='finish'&&B.life>0
 }
 console.log('情报',hasIntel?'公开预告':'仅种类','操作间隔',period,'秒','夜巡',night,night?'养成路线 '+(+process.env.PATHWAY||2):'空存档')
 console.log('关卡\t尝试\t结果\t波次\t余命\t用时秒\t月光\t换防\t布阵升星\t号令\t月潮\t敌方阵容\t选牌')
 if(night){
   let failed=[],damaged=[]
   tries=1
   for(let n=1;n<=(+process.env.LAST||24);n++){
     if(!battle(n))failed.push(n)
     else if(B.life<(night===3?1:3))damaged.push(n)
   }
   console.log('夜巡',night,'失败',failed.join(',')||'无','残血通关',damaged.join(',')||'无')
   return
 }
 for(let n=1;n<=(+process.env.LAST||24);n++){
   unlock()
   for(tries=1;tries<=attempts;tries++){
    if(tries>1&&d.gold<10)unlock()
    if(battle(n))break
    if(tries===attempts){console.log('败退',n,'学习组数',lessons);return}
   }
 }
 console.log('学习组数',lessons)
}
eval(codeFile + '\n;('+run.toString()+')()')
