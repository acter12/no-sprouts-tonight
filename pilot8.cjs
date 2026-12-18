// 模拟一位从零存档开玩的玩家。所有指令通过触屏，读题、选牌和部署只用画面信息。
// node pilot8.cjs run=24 从空存档开始，只打到首次连续失守为止。
// PILOT_TRACE=1 逐步记录调位和部署，PILOT_NO_TRAIN=1 不去训练所，不重试。
// node pilot8.cjs next 看波次 show 返回 battle 可逐步验证界面。
'use strict'
const fs=require('node:fs')
const vm=require('node:vm')
const html=fs.readFileSync(__dirname+'/assets/index.html','utf8')
const script = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).join('\n')
const noop=()=>{}
let time=0, refresh, labels=[]
const gradient={addColorStop:noop}
const painter = new Proxy({
  fillText(s,x,y){ labels.push({s:String(s), x,y, color:this.fillStyle}) },
  measureText(s){return {width:[...String(s)].length*(parseFloat(this.font?.split(' ')[1])||16)*.9}},
  createLinearGradient:()=>gradient,
  createRadialGradient:()=>gradient
},{ get:(target,k)=>target[k]??noop })
const canvas={getContext:()=>painter,getBoundingClientRect:()=>({left:0,top:0,width:420,height:840})}
const env={
  console,document:{querySelector:()=>canvas,addEventListener:noop},localStorage:{},
  requestAnimationFrame(f){refresh=f},performance:{now:()=>time},setTimeout:noop,clearTimeout:noop,
  Audio:class {play(){return Promise.resolve()}pause(){}},addEventListener:noop,
}
env.window=env
const context=vm.createContext(vm.constants?.DONT_CONTEXTIFY||env)
Object.assign(context,env)
// 只读取当前页、触摸范围、公开手册、预告和场上可见角色。没有提供战斗指令，所有动作都要点界面。
const exposed=vm.runInContext(script+`\n;({
  page:()=>page,
  buttons:()=>buttons.map(({x,y,w,h})=>({x,y,w,h})),
  intel:w=>['deck','choose','bench'].includes(page)&&typeof intel8==='function'?{wave:intel8(w).map(({i,l,at})=>({i,l,at})),climate:climate8(w)}:null,
  book:()=>({cards:Z.map(z=>[z[0],z[5]]),monsters:E.map(e=>[e[0],e[4]])}),
  names:()=>({cards:Z.map(z=>z[0]),monsters:E.map(e=>e[0])}),
  view:()=>({
    deck:[...deck],
    foes:B?.foes.map(({i,l,y,hp,max,fly,armor,ice,seal})=>({i,l,y,hp,max,fly,armor,ice,seal})),
    units:B?.units.map(({i,l,r,hp,max,rank,sleep})=>({i,l,r,hp,max,rank,sleep})),
    sun:B&&Math.floor(B.sun), wave:B?.wave,life:B?.life
  })
})`,context,{filename:'assets/index.html'})
const {cards,monsters}=exposed.names()
const view=()=>exposed.view()
const page=()=>exposed.page()
const verbose=process.env.PILOT_TRACE
let learnt=0
function note(...a){if(verbose)console.log(time/1000,...a)}

function wait(s=.05){for(let i=0;i<Math.ceil(s*20);i++){time+=50;labels=[];refresh(time)}}
function hit(x,y){
  if(!exposed.buttons().some(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h))throw Error('未点中按钮 '+x+','+y)
  canvas.onpointerdown({clientX:x,clientY:y});wait()
}
function find(m){return labels.find(l=>m instanceof RegExp?m.test(l.s):l.s.includes(String(m)))}
function click(m){const p=find(m);if(!p){show();throw Error('未找到按钮 '+m)}hit(p.x,p.y)}
function show(){
  console.log('['+exposed.page()+'] '+time/1000+'s')
  console.log(labels.filter(l=>l.x>0&&l.s!=='＋').map(l=>l.x+','+l.y+' '+l.s).join(' | '))
}
// Test answers come from the public word list, never from a hidden UI hint.
const lookup=new Map(['verbs','nouns','adjectives'].flatMap(part=>
  fs.readFileSync(__dirname+'/words-'+part+'.tsv','utf8').trim().split('\n').flatMap(line=>{
    const [en,zh]=line.split('\t')
    return [[en,zh],[zh,en]]
  })))
function learn(){
  if(!['quiz','reverse'].includes(page()))click(/考研 10 词|继续学词|学词赚门票|再学一组/)
  let n=0
  while(['quiz','reverse'].includes(page())&&n<10){
    const prompt=labels.find(l=>l.x===210&&l.y===204).s
    const opt=labels.find(l=>l.s===lookup.get(prompt)&&l.y>345&&l.y<720)
    if(!opt)throw Error('缺少选项 '+prompt)
    hit(opt.x,opt.y)
    n++
  }
  if(!find('十词通关')){show();throw Error('学词进度异常')}
  learnt+=n
  console.log('答对 '+n+' 词，'+find('十词通关').s+'，'+find('余额').s)
}
function select(names){
  const ids=names.map(n=>cards.indexOf(n))
  const toggle=i=>hit(60+100*(i%4),354+104*Math.floor(i/4))
  for(const i of view().deck)if(!ids.includes(i))toggle(i)
  for(const i of ids)if(!view().deck.includes(i))toggle(i)
  console.log(find(/^第 .*关/).s, '选牌', view().deck.map(i=>cards[i]).join(' '))
  click(/^出战/)
  if(page()!=='play')show()
}
const cell=(l,r)=>hit(60+100*l,176+85*r)
function deploy(name,l,r){
  const i=cards.indexOf(name)
  const {sun,deck}=view()
  const j=deck.indexOf(i)
  if(j===-1||page()!=='play')return false
  const price=Number(labels.find(t=>t.y===698&&t.x===37+69*j)?.s)
  if(!Number.isFinite(price)||price>sun)return false
  hit(37+69*j,670)
  if(page()==='play')cell(l,r)
  note(name,l+1,r+1,'月光',sun,'→',view().sun)
  return true
}
function charm(){
  const choices=['全队攻击','猎手','110 月光','月潮','立即','冷却','回满']
  if(view().life<=1)choices.unshift('回满')
  const best=choices.map(c=>find(c)).find(Boolean)
  note('护符',best?.s||'第一张')
  if(best)hit(best.x,best.y)
  else hit(180,250)
}
const lanes=[0,1,2,3]
let intel=[]
const counters={
  '铁榴莲':'锅锅','辣椒腿':'雪糕','蒜头兵':'雷尾','飞蒲公':'磁球',
  '竹炮手':'纸符','食人花':'西瓜','毒蘑菇':'护士','仙人掌':'纸符',
  '藤蔓贼':'星巫','火龙果':'雪糕','霸王葵':'豆丁'
}
let melee=false,healRush=false
function deckFor(roster){
  melee=roster.includes('食人花')&&roster.includes('竹炮手')&&!roster.includes('飞蒲公')&&!roster.includes('铁榴莲')
  healRush=roster.includes('仙人掌')&&roster.includes('毒蘑菇')&&roster.includes('火龙果')
  if(healRush)return ['灯笼','饭团','纸符','雪糕','雷尾','西瓜']
  // 公开情报中写明锚盾抗远射，根据这条信息带上拳仔。
  if(intel.some(w=>w.hint?.includes('锚盾')))return ['灯笼','豆丁','饭团','磁球','西瓜','拳仔']
  if(melee)return ['灯笼','拳仔','饭团','纸符','雷尾','西瓜']
  return [...new Set(['灯笼','豆丁','饭团',...roster.map(n=>counters[n]),'雪糕','锅锅','雷尾','纸符'])].filter(Boolean).slice(0,6)
}
function upcoming(){
  const list=[]
  for(const l of lanes){
    const label=labels.find(t=>t.x===60+l*100&&t.y===82)?.s||''
    const m=label.match(/^(.*?) (\d+)s$/)
    if(m)list.push({name:m[1],l,at:Number(m[2])})
  }
  return list.sort((a,b)=>a.at-b.at)
}
// 按距离、人数、未覆盖的能力和当前守军星级判断优先顺序。
function laneInfo(l){
  const {units,foes,deck}=view()
  const squad=units.filter(u=>u.l===l).map(u=>({...u,name:cards[u.i]}))
  const enemies=foes.filter(e=>e.l===l).sort((a,b)=>b.y-a.y).map(e=>({...e,name:monsters[e.i]}))
  const arrivals=upcoming().filter(e=>e.l===l)
  const shooters=squad.filter(u=>!['灯笼','护士','饭团','西瓜'].includes(u.name))
  const power=shooters.reduce((n,u)=>n+u.rank,0)
  let want=[...enemies,...arrivals.filter(e=>e.at<12)].map(e=>counters[e.name]).find(n=>n&&deck.includes(cards.indexOf(n))&&!squad.some(u=>u.name===n))
  if(deck.includes(cards.indexOf('磁球'))&&!squad.some(u=>u.name==='磁球')&&(
    enemies.some(e=>e.name==='飞蒲公')||arrivals.some(e=>e.name==='飞蒲公')||intel[view().wave].wave.some(e=>e.l===l&&monsters[e.i]==='飞蒲公')))want='磁球'
  if(deck.includes(cards.indexOf('磁球'))&&deck.includes(cards.indexOf('纸符'))&&!squad.some(u=>u.name==='纸符')
    &&[...enemies,...arrivals].some(e=>e.name==='竹炮手')&&!enemies.some(e=>e.name==='飞蒲公'))want='纸符'
  if(deck.includes(cards.indexOf('锅锅'))&&!squad.some(u=>u.name==='锅锅')&&enemies.some(e=>e.armor))want='锅锅'
  if(want==='星巫'&&!deck.includes(cards.indexOf('磁球')))want=deck.includes(cards.indexOf('纸符'))?'纸符':'豆丁'
  const y=enemies[0]?.y||0
  const free=rs=>rs.find(r=>!squad.some(u=>u.r===r)&&176+r*85>y+37)
  const priority=(melee&&power&&!squad.some(u=>u.name==='饭团')&&y>135&&y<300?4:0)+(enemies.length?Math.min(y/40,10)+enemies.length:2-(arrivals[0]?.at??60)/10)+(want?3:0)-power*3
  return {l,squad,enemies,arrivals,shooters,power,want,y,free,priority}
}
function reinforce(lane){
  const {l,squad,enemies,power,want,y,free,shooters}=lane
  const shielded=squad.some(u=>u.name==='饭团'&&176+u.r*85>=y)
  if(healRush){
    const ranged=squad.find(u=>u.name==='纸符')
    const lightning=squad.find(u=>u.name==='雷尾')
    const block=squad.find(u=>u.name==='饭团')
    if(!ranged&&free([3,4,2])!=null)return deploy('纸符',l,free([3,4,2]))
    if(!block&&free([2,1])!=null)return deploy('饭团',l,free([2,1]))
    if(!lightning&&free([4])!=null)return deploy('雷尾',l,4)
    if(ranged&&ranged.rank<3)return deploy('纸符',l,ranged.r)
    if(lightning&&lightning.rank<3)return deploy('雷尾',l,lightning.r)
    if(block&&block.rank<3)return deploy('饭团',l,block.r)
    return false
  }
  if(view().deck.includes(cards.indexOf('纸符'))&&view().deck.includes(cards.indexOf('雷尾'))&&!melee&&intel.some(d=>d.wave.some(e=>monsters[e.i]==='仙人掌'))){
    const marked=lane.enemies.some(e=>e.name==='仙人掌')
    const first=lane.arrivals[0]?.name||lane.enemies[0]?.name
    const aim=marked?'纸符':first==='蒜头兵'?'雷尾':'纸符'
    if(!power){
      const r=free([3,4,2])
      if(r!=null)return deploy(aim,l,r)
    }
    if(power&&!shielded&&y>145&&free([2])!=null)return deploy('饭团',l,2)
    if(power&&shooters[0].rank<3)return deploy(shooters[0].name,l,shooters[0].r)
  }
  if(melee){
    const boxer=squad.find(u=>u.name==='拳仔')
    const paper=squad.find(u=>u.name==='纸符')
    const block=squad.find(u=>u.name==='饭团')
    const opening=intel[0].wave.filter(e=>e.l===l)
    const needPaper=monsters[opening[0]?.i]==='竹炮手'
    const main=needPaper?paper:boxer
    if(!main){
      const row=free([3,4,2])
      if(row!=null)return deploy(needPaper?'纸符':'拳仔',l,row)
    }
    if(needPaper&&!block&&paper?.r>0&&free([paper.r-1])!=null)return deploy('饭团',l,paper.r-1)
    if(needPaper&&paper?.rank<2)return deploy('纸符',l,paper.r)
    if(boxer&&!paper&&opening.some(e=>monsters[e.i]==='竹炮手')){
      const r=free([4,3])
      if(r!=null)return deploy('纸符',l,r)
    }
    if(boxer&&!block&&boxer.r>0&&free([boxer.r-1])!=null)return deploy('饭团',l,boxer.r-1)
    if(needPaper&&!boxer&&free([4])!=null&&paper?.rank>=2)return deploy('雷尾',l,4)
    if(!needPaper&&boxer?.rank<2)return deploy('拳仔',l,boxer.r)
    if(paper?.rank<3)return deploy('纸符',l,paper.r)
    if(block&&block.rank<3)return deploy('饭团',l,block.r)
    return false
  }
  if(want==='西瓜'&&enemies.some(e=>e.name==='食人花')){
    const r=free([0,1,2,3,4])
    if(r!=null)return deploy('西瓜',l,r)
  }
  if(want==='锅锅'&&enemies.some(e=>e.armor)){
    const r=free([3,4,2,1])
    if(r!=null)return deploy(want,l,r)
  }
  const pair=view().deck.includes(cards.indexOf('纸符'))&&view().deck.includes(cards.indexOf('磁球'))
  if(pair&&want&&['磁球','纸符'].includes(want)){
    const laneLamp=squad.find(u=>u.name==='灯笼')
    const r=free([3,4])
    if(r!=null)return deploy(want,l,r)
    if(laneLamp&&view().wave>0&&view().sun>55){
      click(/^撤回$/);if(page()==='play')cell(l,laneLamp.r)
      return true
    }
  }
  if(power&&!shielded&&y>=215){
    const r=free([2,1,3,0])
    if(r!=null&&r<Math.min(...shooters.map(u=>u.r)))return deploy('饭团',l,r)
  }
  const name=want&&want!=='西瓜'&&want!=='护士'?want:'豆丁'
  const r=free([3,4,2])
  if(r!=null)return deploy(name,l,r)
  const u=shooters.filter(u=>u.rank<3).sort((a,b)=>a.rank-b.rank)[0]
  if(u)return deploy(u.name,l,u.r)
  return false
}
function move(u,l,r){
  if(!u||!find(/^调位$/))return false
  note('调位',cards[u.i],u.l+1,u.r+1,'→',l+1,r+1)
  click(/^调位$/)
  if(page()==='play')cell(u.l,u.r)
  if(page()==='play')cell(l,r)
  return true
}
function react(){
  const actions=lanes.map(laneInfo).sort((a,b)=>b.priority-a.priority)
  const banner=labels.find(l=>l.y===580)?.s||''
  if(verbose&&(!react.lastT||time-react.lastT>=4200||view().life!==react.life)){
    note('阵地',view().wave+1,view().life,view().sun,actions.map(a=>a.l+1+'路 '+a.squad.map(u=>u.name[0]+u.rank).join('')+' ← '+a.enemies.map(e=>e.name[0]+Math.round(e.y)).join('')).join(' | '))
    react.lastT=time;react.life=view().life
  }
  if(verbose&&banner!==react.last){note('提示',banner);react.last=banner}
  if(find(/^月潮\s*$/)&&actions.some(a=>a.y>350)){note('月潮');click(/^月潮\s*$/);return}
  // 仅剩远射兵时，近战守军够不到它，调一张空闲的纸符过来。
  if(melee&&view().wave===2&&view().foes.length===1&&find(/^调位$/)){
    const last=actions.find(a=>a.enemies[0]?.name==='竹炮手'&&a.shooters.every(u=>u.name==='拳仔'))
    const donor=actions.flatMap(a=>a.shooters).find(u=>u.name==='纸符')
    if(last&&donor){
      const r=last.squad.find(u=>u.name==='灯笼')?.r??last.shooters[0]?.r??3
      if(move(donor,last.l,r))return
    }
  }
  const boss=actions.find(a=>a.enemies.some(e=>e.name==='霸王葵'))
  if(boss&&view().deck.includes(cards.indexOf('拳仔'))&&!melee){
    const boxer=boss.squad.find(u=>u.name==='拳仔')
    const shield=boss.squad.find(u=>u.name==='饭团')
    const lamp=boss.squad.find(u=>u.name==='灯笼')
    if(!boxer){
      const r=boss.free([2,3,4])
      if(r!=null&&deploy('拳仔',boss.l,r))return
      if(r==null&&lamp){click(/^撤回$/);if(page()==='play')cell(lamp.l,lamp.r);return}
    }else{
      if(!shield&&boxer.r>0&&boss.free([boxer.r-1])!=null&&deploy('饭团',boss.l,boxer.r-1))return
      if(boxer.rank<3&&deploy('拳仔',boss.l,boxer.r))return
    }
  }
  if(find(/^调位$/)){
    const needy=actions.find(a=>a.enemies.some(e=>e.fly&&e.y>=220)&&!a.squad.some(u=>u.name==='磁球'))
    const donor=actions.find(a=>!a.enemies.some(e=>e.fly)&&!a.arrivals.some(e=>e.name==='飞蒲公'&&e.at<4)&&a.squad.some(u=>u.name==='磁球'))
    if(needy&&donor){
      const r=needy.free([3,4,2])
      if(r!=null&&move(donor.squad.find(u=>u.name==='磁球'),needy.l,r))return
    }
  }
  if((melee||healRush)&&view().sun>=55){
    const swarm=actions.find(a=>a.enemies.length>=3&&a.y>135&&a.y<340&&a.enemies[2].y>a.y-115)
    if(swarm){
      const target=[0,1,2,3].find(r=>176+r*85>swarm.y+34)
      const open=[swarm,...actions.filter(a=>Math.abs(a.l-swarm.l)===1)]
      const site=open.find(a=>target!=null&&a.free([target])!=null&&a.y>=95&&176+target*85-a.y<110)
      if(site&&deploy('西瓜',site.l,target))return
    }
  }
  const danger=melee&&actions.find(a=>a.y>210&&a.enemies.length>=2&&a.power)||actions.find(a=>a.power&&(a.y>260||a.enemies.length>=3))
  if(danger){
    const btn=labels.find(t=>t.x===60+100*danger.l&&t.y===109&&t.s.includes('号令'))
    if(btn){note('号令',danger.l+1);hit(btn.x,btn.y);return}
  }
  const active=actions.filter(a=>a.enemies.length||a.arrivals.length)
  if(active.length)reinforce(active[0])
}
function battle(){
  intel=[0,1,2].map(exposed.intel).filter(Boolean)
  const roster=monsters.filter((n,i)=>intel.some(data=>data.wave.some(e=>e.i===i)))
  if(find('看波次')){
    click('看波次')
    for(let w=0;w<3;w++){
      hit(83+127*w,115)
      intel[w].hint=labels.find(l=>l.y===662)?.s
      note('情报',w+1,intel[w].hint)
    }
    click('返回')
  }
  if(intel.length)console.log('环境',intel.map(d=>d.climate.name+':'+d.climate.text).join(' / '))
  console.log('敌情',roster.join(' '))
  if(verbose)for(const data of intel)note('波次',data.climate.lanes.join(''),data.wave.map(e=>(e.l+1)+monsters[e.i][0]).join(' '))
  select(deckFor(roster))
  if(page()!=='play')return
  const q=upcoming()
  note('预告',q)
  const air=[...new Set(intel[0].wave.filter(e=>monsters[e.i]==='飞蒲公'&&e.at<=9).map(e=>e.l))]
  const iron=air.length&&q.find(e=>e.name==='铁榴莲'&&e.at<=4)
  if(iron)deploy('锅锅',iron.l,3)
  else for(const l of air)deploy('磁球',l,3)
  const pair=roster.includes('飞蒲公')&&roster.includes('竹炮手')
  const tunnels=intel.flatMap(d=>d.climate.name==='地道'?d.climate.lanes:[])
  const lampLanes=healRush?lanes.filter(l=>!tunnels.includes(l)).slice(0,2):pair?[0,3]:[1,2]
  for(const l of lampLanes)deploy('灯笼',l,4)
  for(const entry of q)if(!air.includes(entry.l))reinforce(laneInfo(entry.l))
  if(process.env.PILOT_FAST&&find(/^1×/))click(/^1×/)
  click('放出')
  for(let n=0;n<400;n++){
    if(page()==='choose'){charm();continue}
    if(page()==='finish')wait(2)
    if(page()!=='play')break
    react()
    wait(.55)
  }
  console.log('心',view().life,'剩余阵容',view().units.map(u=>cards[u.i]+(u.rank>1?'×'+u.rank:'')).join(' '))
}
function next(){
  learn()
  click('去选关')
  click(/^(出战|首领)$/)
  if(page()==='story')click('跳过')
  if(page()!=='deck'){show();throw Error('尚未到达选牌')}
}
function train(){
  click('返回营地')
  click('训练所')
  const before=find(/^星砂/).s
  for(const name of ['灯笼','饭团','豆丁','纸符','磁球','拳仔','西瓜','雷尾','雪糕','锅锅']){
    const card=labels.find(t=>t.s.startsWith(name)&&t.y>450&&t.y<720)
    if(!card||/1级/.test(card.s))continue
    const cost=find(/^星砂/).s
    hit(card.x,card.y)
    click(name==='饭团'?'坚守':'轻装')
    if(find(/花.*星砂觉醒/))hit(210,420)
    note('训练',card.s,cost,'→',find(/^星砂/).s,labels.find(t=>t.y===420)?.s)
  }
  console.log('训练所',before,'→',find(/^星砂/).s)
  click('回营地')
}
function campaign(n){
  const start=learnt
  let passed=0,stars=0
  for(let step=0;step<n;step++){
    next()
    battle()
    if(page()==='story')click('跳过')
    if(page()==='end'&&view().life<=0&&!process.env.PILOT_NO_TRAIN){
      console.log('失守，使用已得星砂训练后重试',find(/击退/).s,labels.find(t=>t.y===489).s)
      train()
      next()
      battle()
      if(page()==='story')click('跳过')
    }
    if(page()!=='end'||view().life<=0)break
    const medal=find(/★/)?.s||''
    console.log(find(/击退/).s,medal)
    passed++
    stars+=[...medal].filter(s=>s==='★').length
    if(view().life<3&&step+1<n&&!process.env.PILOT_NO_TRAIN)train()
  }
  console.log('合计',passed+'/'+n+'关',stars+'/'+(3*n)+'星',learnt-start+'词',(learnt-start)+'次选择')
}
function run(args){
  wait()
  for(let cmd of args){
    if(cmd==='learn')learn()
    else if(cmd==='next')next()
    else if(cmd==='intel')console.dir([0,1,2].map(exposed.intel),{depth:4})
    else if(cmd==='book')console.log(exposed.book())
    else if(cmd.startsWith('run='))campaign(+cmd.slice(4))
    else if(cmd==='battle')battle()
    else if(cmd==='view')console.log(view())
    else if(cmd==='show')show()
    else if(cmd==='list')console.log(exposed.buttons())
    else if(cmd.startsWith('wait='))wait(+cmd.slice(5))
    else if(/^\d+,\d+$/.test(cmd))hit(...cmd.split(',').map(Number))
    else click(cmd)
  }
  show()
}
run(process.argv.slice(2))
