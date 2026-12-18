// Run node scout-final8.cjs from MoonRun.
// DEBUG=1 displays the second-by-second decisions. STAGES limits run length.
// Each process starts without a save. The simulator only interacts with visible
// controls and battlefield information. No wave queue or stored tactics.
// FIRST=1 uses the original strategy before adapting to armor and airborne rushes.
// BUILD=/path/to/index.html selects a snapshot instead of assets/index.html.
// Decisions in active play run at 1 Hz. Preparation and charm selection are paused.
// The table prints the finishing deck. Columns after it show peak enemy position,
// life changes (time and deepest enemy still present), and the actual card swaps.

const fs=require("fs")
const localStorage={},requestAnimationFrame=()=>{}
let textItems=[]
const noop=()=>{},ctx=new Proxy({createLinearGradient:()=>ctx,createRadialGradient:()=>ctx,fillText:(s,x,y)=>textItems.push([x,y,s]),measureText:str=>({width:str.length*8})},{get:(o,k)=>o[k]??noop})
const canvas=new Proxy({getContext:()=>ctx},{get:(o,k)=>o[k]??noop}),document={querySelector:()=>canvas,addEventListener:noop},window={addEventListener:noop},navigator={}

function run(){
  const learn=()=>{
    study()
    for(let n=0;n<10;n++){
      answer(idx)
    }
  }

  const enter=n=>{enterStage(n); if(page==='story'){buttons=[];storyDraw();buttons[0].fn()}}
  const log=(...items)=>{if(process.env.DEBUG) console.log(...items)}
  const lanes=[0,1,2,3]
  const cell=(l,r)=>B.units.find(u=>u.l===l&&u.r===r)
  const place=(i,l,r)=>{
    if(!deck.includes(i)||B.sun<B.stats[i].cost||B.cool[i]>0||r<0||r>4)return false
    const u=cell(l,r);if(u&&(u.i!==i||u.rank>=3))return false
    if(!u&&B.foes.some(f=>f.l===l&&Math.abs(f.y-(176+r*85))<35))return false
    sel=i;const prev=B.sun;plant(l,r)
    if(prev===B.sun){log('rejected placement',i,l,r);return true}
    log(Math.round(B.time),'place',Z[i][0],l,r,'sun',Math.round(B.sun));return true
  }

  const weight=f=>f.i===11?2:f.i===1||f.i===6?1.5:1
  let doctrine=0
  const modern=typeof intel8==='function'
  const adapt=modern&&!process.env.FIRST
  let siege=false
  let outlook=[], waveTypes=[], exchange=[], climate
  const forecast=w=>{
    if(!modern)return
    // Read only the wave revealed by this screen. No live query after it starts.
    climate=climate8(w)
    log("weather",w,JSON.stringify(climate))
    outlook=intel8(w).map(({i,l})=>({i,l}))
    waveTypes=[...new Set(outlook.map(f=>f.i))]
    log('intel',outlook.map(f=>E[f.i][0]+f.l).join(' '))
  }

  const flex=types=>{
    const count=i=>outlook.filter(f=>f.i===i).length
    const value=i=>types.includes(i)?count(i)+1:0
    const weights=[
      [7,value(4)*2.2],[4,value(2)*1.6],[10,value(6)*1.4],
      [8,value(3)*1.1],[5,value(7)*1.2],[3,value(10)+value(1)*.5],
      [0,value(0)*.45+value(9)*.4+.1]
    ]
    return weights.sort((a,b)=>b[1]-a[1])[0][0]
  }

  const exchangeReserve=()=>{
    if(!modern)return
    forecast(B.wave)
    const next=flex(waveTypes),old=deck[5]
    if(deck.includes(next)||B.units.some(u=>u.i===old))return
    swapCard(old,next)
    if(deck.includes(next))exchange.push(Z[old][0]+'→'+Z[next][0])
  }

  // Primary deck favors a flexible global attacker. Try control then splash on
  // a loss. Against fortified groups, spend that slot on a close-range burst.
  const select=types=>{
    const extra=modern?flex(types):types.includes(4)?7:types.includes(6)?10:types.includes(2)?4:types.includes(3)?8:types.includes(7)?5:0
    siege=adapt&&types.includes(2)&&(climate.key==='F'||types.includes(8)||types.includes(5))
    if(siege)return [1,10,2,9,6,types.includes(4)?7:4]
    return [1,doctrine===1?3:doctrine===2&&extra!==4?4:11,2,9,6,extra]
  }

  const transfer=(id,l,r)=>{
    if(B.moveReady>B.time||cell(l,r)||B.foes.some(f=>f.l===l&&Math.abs(f.y-(176+r*85))<35))return false
    const u=B.units.filter(u=>u.i===id&&u.l!==l&&!B.foes.some(f=>f.l===u.l)).sort((a,b)=>b.rank-a.rank)[0]
    if(!u)return false
    const prev=u.l
    moveUnit(u.l,u.r,l,r)
    if(u.l!==prev)log(Math.round(B.time),'Move',Z[id][0],prev+'->'+l)
    else log('rejected move',id,l,r)
    return true
  }

  // Estimate the total effective damage at likely points of contact.
  const burst=()=>{
    if(!deck.includes(10)||B.cool[10]>0||B.sun<B.stats[10].cost)return false
    const targets=[]
    for(const f of B.foes){
      if(f.i===4)continue
      const r=Math.max(0,Math.ceil((f.y+35-176)/85))
      if(r>4||cell(f.l,r))continue
      const y=176+r*85
      const score=B.foes.filter(g=>Math.abs(g.l-f.l)<=1&&Math.abs(g.y-y)<120&&g.i!==4).reduce((n,g)=>n+Math.min(g.hp,170)*(g.i===2?.3:1),0)
      if(score>240||f.y>330)targets.push({l:f.l,r,score})
    }
    return targets.sort((a,b)=>b.score-a.score).some(a=>place(10,a.l,a.r))
  }

  const action=types=>{
    const top=[...B.foes].sort((a,b)=>b.y-a.y)[0]
    const order=lanes.map(l=>{
      const foes=B.foes.filter(f=>f.l===l).sort((a,b)=>b.y-a.y),units=B.units.filter(u=>u.l===l)
      const total=(i)=>units.reduce((p,u)=>p+(u.i===i?u.rank:0),0), threat=foes.reduce((p,f)=>p+weight(f)*f.hp*(f.y/200)**1.65,0)
      const score=threat/(1+total(0)+total(9)+total(4)*1.5+total(7)+total(6)*2+total(2)*.4)
      return {l,foes,units,total,threat,score}
    }).sort((a,b)=>b.score-a.score)
    const qty=i=>B.units.reduce((p,u)=>p+(u.i===i?u.rank:0),0)
    const wizard=()=>order.some(({l})=>place(11,l,4))||order.some(({l})=>place(11,l,3))
    // Spread lamps across the back row in mixed air/armor encounters.
    // Separate lamps fund both a dedicated ground line and anti-air units.
    const lamp=()=>{
      const slots=[1,2,3,0]
      if(siege&&deck.includes(7))slots.sort((a,b)=>(cell(a,4)?.rank||0)-(cell(b,4)?.rank||0))
      return slots.some(l=>place(1,l,4))
    }
    // One action per in-game second. Fall through only when a choice is unavailable.
    if(B.pulse<=0&&top&&(top.y>435||top.y>290&&B.foes.length>=5)){pulse();log(Math.round(B.time),'Pulse');return true}
    if(adapt&&deck.includes(7)&&outlook.filter(f=>f.i===4).length>=outlook.length*.33){
      // Give windy lanes their own anti-air coverage. Keep behind late blockers.
      const flyers=l=>outlook.filter(f=>f.l===l&&f.i===4).length
      const urgency=({l,foes})=>foes.filter(f=>f.i===4).length*10+flyers(l)*(climate.key==='W'&&climate.lanes.includes(l)?2:1)
      const air=order.slice().sort((a,b)=>urgency(b)-urgency(a))
      if(!qty(1)&&lamp())return true
      for(const {l,total,foes} of air){
        if(!urgency({l,foes})||total(7))continue
        if([3,4,2].some(r=>place(7,l,r)))return true
        if(!B.go||!qty(7))return false
      }
      for(const {l,foes,total} of order){
        if(!foes.length||total(7)||total(9))continue
        if([3,4,2].some(r=>place(9,l,r)))return true
      }
    }
    if(qty(1)<2&&lamp())return true
    if(siege){
      // Paper only grounds a flyer at contact. Reserve enough for a magnet
      // when an uncovered flyer approaches, then reinforce the melee line.
      if(deck.includes(7)){
        if(!B.go)return qty(1)<4&&lamp()
        for(const {l,foes,total} of order){
          if(foes.some(f=>f.i===4)&&!total(7)){
            if(place(7,l,3)||transfer(7,l,3))return true
            if(foes.some(f=>f.i===4&&f.y>240))return false
          }
        }
        if(burst())return true
        for(const {l,foes,total} of order){
          if(foes.some(f=>f.i!==4&&f.y>135)&&!total(6)&&place(6,l,2))return true
        }
        if(qty(1)<6&&lamp())return true
        for(const {l,foes,total} of order){
          if(!foes.length)continue
          if(total(6)&&!total(2)&&place(2,l,1))return true
          if(total(6)<2&&place(6,l,2))return true
        }
        return false
      }
      if(!B.go)return qty(1)<4&&lamp()
      if(types.includes(4)){
        for(const {foes,l,total} of order){
          if(!foes.some(f=>f.i===4)||total(9)||total(7))continue
          if(place(7,l,3)||place(9,l,3))return true
        }
      }
      if(burst())return true
      const rush=order.find(({foes,total})=>foes.length&&foes[0].y>140&&!total(6))
      if(rush&&(transfer(6,rush.l,2)||place(6,rush.l,2)))return true
      if(qty(1)<6&&lamp())return true
      for(const {l,total,foes} of order){
        if(!foes.length)continue
        if(!total(4)&&!total(9)&&place(4,l,3))return true
        if(total(6)&&!total(2)&&place(2,l,1))return true
        if(total(6)<2&&place(6,l,2))return true
      }
    }
    if(!types.includes(4)&&!qty(11)&&wizard())return true
    if(doctrine&&!siege){
      for(const {l,foes,total} of order){
        if(!foes.length||total(9)||total(3)||total(4))continue
        for(const id of [3,4,9]) if(transfer(id,l,3)||place(id,l,3))return true
      }
    }
    if(types.includes(4)){
      if(!B.go)return false
      for(const {l,foes,total} of order){
        if(total(7)||total(9)||!foes.some(f=>f.i===4))continue
        if(transfer(7,l,3)||transfer(9,l,3)||place(7,l,3)||place(9,l,3))return true
      }
      for(const {l,foes,total} of order){
        if(!foes.length||total(7)||total(9))continue
        if(transfer(9,l,3)||place(9,l,3)||place(7,l,3))return true
      }
    }
    if(deck.includes(10)&&!siege){
      for(const {l,foes} of order){
        if(foes.some(f=>f.i===6&&f.y<136&&f.hp>=150)&&place(10,l,0))return true
      }
    }
    if(modern&&deck.includes(5)){
      for(const {l,foes} of order){
        if(!foes.some(f=>f.i===7))continue
        if(B.units.some(u=>u.i===5&&Math.abs(u.l-l)<2))continue
        if(place(5,l<2?1:2,2)||place(5,l,2))return true
      }
    }
    const danger=order.find(({foes})=>foes.some(f=>f.y>310||f.i===11))
    if(danger&&B.go&&!(B.rallyReady>B.time)){rally(danger.l);log(Math.round(B.time),'rally',danger.l);return true}
    if(!danger&&qty(1)<4&&lamp())return true
    for(const {l,foes,total} of order){
      if(!foes.length)continue
      const front=foes[0],jam=Math.min(4,Math.max(1,Math.ceil((front.y+36-176)/85)))
      if(front.y>275&&front.i!==4&&!total(2)&&place(2,l,jam))return true
      if(foes.some(f=>[4,5,8].includes(f.i))&&!total(9)&&place(9,l,3))return true
      if(foes.some(f=>f.i===2)&&!total(4)&&place(4,l,3))return true
      if(modern&&foes.some(f=>f.i===10||f.i===1)&&!total(3)&&place(3,l,3))return true
      if(modern&&foes.some(f=>f.i===0||f.i===9)&&!total(0)&&!total(9)&&place(0,l,3))return true
      if(foes.some(f=>f.i===3)&&!total(8)&&place(8,l,3))return true
      if(front.y>155&&front.i!==4&&!total(6)&&(transfer(6,l,2)||place(6,l,2)))return true
    }
    if(!danger&&qty(1)<6&&lamp())return true
    if(types.includes(4)&&order.some(({l,total})=>!total(7)&&!total(9)&&place(9,l,3)))return true
    if(qty(11)<3&&wizard())return true
    for(const {l,foes,total} of order){
      if(!foes.length)continue
      if(total(6)&&!total(2)&&place(2,l,1))return true
      if(total(6)<2&&place(6,l,2))return true
      if(total(9)<2&&place(9,l,3))return true
    }
    if(qty(11)<5&&wizard())return true
    if(modern&&B.sun>95){
      // Spend idle reserves on the least protected lanes from this wave's briefing.
      const traffic=l=>outlook.filter(f=>f.l===l).length
      for(const {l,total} of order.sort((a,b)=>traffic(b.l)-traffic(a.l))){
        if(!traffic(l))continue
        if(total(6)<2&&place(6,l,2))return true
        if(total(2)<1&&place(2,l,1))return true
        for(const i of [7,4,9,8,3,0])if(total(i)<2&&place(i,l,3))return true
      }
    }
  }

  const chooseBoost=()=>{
    textItems=[];buttons=[];choose()
    const scores=buttons.slice(0,3).map(({y,h},j)=>{
      const desc=textItems.filter(a=>a[1]>y&&a[1]<y+h).map(a=>a[2]).join(' ')
      const score=/伤害增加/.test(desc)?7:/射速|攻速|更快/.test(desc)?6:/110/.test(desc)?5:/冷却减半/.test(desc)?4:/生命/.test(desc)?3:2
      return {j,score,desc}
    }).sort((a,b)=>b.score-a.score)
    log('boost',scores)
    buttons[scores[0].j].fn()
  }

  // Spend only resources from the lessons and battles in this process.
  const fight=(n,trial)=>{
    if(d.gold<10)learn()
    if(d.gold<10||n>d.open)throw Error('关卡或门票不可用')
    page='camp'
    const browse=()=>{buttons=[];textItems=[];camp()}
    for(const i of [1,9,6,2,11,7,4,0,8,5,3,10]){
      if(d.town.xp[i]<3||d.town.dust<3)continue
      browse();buttons[3+i].fn();browse()
      if(!d.town.path[i])buttons[1].fn()
      else if(!d.town.gifts[i]&&d.town.xp[i]>=18)buttons[2].fn()
    }
    enter(n)
    forecast(0)
    exchange=[]
    const types=modern?waveTypes:roster()
    // Prefer splash against sleep-heavy ground groups, unless fliers
    // or enraged rushers make mobile fire support a better first choice.
    const splash=adapt&&types.includes(7)&&!types.includes(4)&&!types.includes(10)
    doctrine=(trial-1+(splash?2:0))%3
    deck=select(types)
    start()
    log('start',n,page,types,deck,B.sun,d.gold)
    for(let a=0;a<4;a++)action(types)
    B.go=true
    let lives=B.life, maxDepth=0
    const hits=[]
    for(let j=0;j<10000;j++){
      if(page==='choose'){exchangeReserve();chooseBoost()}
      if(page!=='play')break
      if(j%20===0){
        if(j%100===0)log(Math.round(B.time),'foes',B.foes.map(f=>[E[f.i][0],f.l,Math.round(f.y),Math.round(f.hp)].join('-')).join(' '),'sun',Math.round(B.sun))
        action(modern?waveTypes:types)
      }
      for(const f of B.foes)maxDepth=Math.max(maxDepth,f.y)
      tick(.05);fx=[]
      if(B.life!==lives){
        const depth=Math.round(Math.max(0,...B.foes.map(f=>f.y)))
        hits.push(Math.round(B.time)+'s@'+depth+'px')
        log('HP',B.time,lives,'->',B.life,depth);lives=B.life
      }
    }
    if(page==='play')throw Error('战斗超时')
    console.log([
      n,trial,won?'win':'loss',Math.round(B.time),B.life,Math.round(B.sun),d.n,d.town.dust,
      deck.map(i=>Z[i][0]).join('/'),Math.round(maxDepth),hits.join(',')||'-',exchange.join(',')||'-'
    ].join('  '))
    return won
  }

  if(process.env.DEBUG){console.log(E.map(a=>a.slice(0,5)));console.log(Z.map(a=>a.slice(0,6)))}
  console.log('关 次 结果 秒 心 月光 学习组 星砂 阵容 最高推进(px) 心数变化时刻及最前敌人 换卡')
  for(let n=1;n<=Number(process.env.STAGES||24);n++){
    let trials=0
    while(!fight(n,++trials))if(trials>=3)return
  }
}

const build=process.env.BUILD || __dirname+'/assets/index.html'
const script=fs.readFileSync(build,'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]
eval(script+'\n;('+run.toString()+')()')
