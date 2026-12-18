// node manual8.cjs
// 从空存档起步。只经缩放后的 Canvas 触屏入口驱动游戏，状态快照仅用于断言。
// 重启时丢弃整个 JS 上下文，只保留游戏自己写入的 localStorage。
'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const html = fs.readFileSync(__dirname+'/assets/index.html','utf8')
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).join('\n')
const noop=()=>{}
const box={left:13,top:29,width:630,height:1260}
const gradient=()=>({addColorStop:noop})
function boot(storage={}){
  let callback,ms=0,labels=[]
  const ctx=new Proxy({
    fillText(s,x,y){labels.push({s:String(s),x,y})},
    createLinearGradient:gradient, createRadialGradient:gradient,
    measureText(s){return {width:[...String(s)].length*(parseFloat(this.font?.split(' ')[1])||16)}}
  },{get:(o,k)=>o[k]??noop})
  const canvas={getContext:()=>ctx,getBoundingClientRect:()=>box}
  const env={
    console,document:{querySelector:()=>canvas,addEventListener:noop},localStorage:storage,
    requestAnimationFrame(f){callback=f},performance:{now:()=>ms},setTimeout:noop,clearTimeout:noop,
    Audio:class {play(){return Promise.resolve()}pause(){}},addEventListener:noop
  }
  env.window=env
  const read=vm.runInNewContext(scripts+`\n;(()=>JSON.stringify({
    page,deck,trial,sel,gold:d.gold,pending:d.pending??null,paid:Boolean(d.ticket),
    cards:Z.map(z=>z[0]),battle:B||null,won
  }))`,env,{filename:'assets/index.html'})
  const state=()=>JSON.parse(read())
  function render(count=1){
    for(let i=0;i<count;i++){ms+=50;labels=[];callback(ms)}
  }
  function tap(x,y){
    canvas.onpointerdown({clientX:box.left+x*box.width/420,clientY:box.top+y*box.height/840})
    render()
  }
  function find(m){return labels.find(p=>typeof m==='string'?m===p.s:m.test(p.s))}
  function click(m){
    const p=find(m)
    assert.ok(p,'未找到 '+m+'，当前 '+state().page+'，'+labels.map(l=>l.s).join(' · '))
    tap(p.x,p.y)
  }
  function until(test,seconds){
    for(let n=0;n<seconds*20;n++){if(test(state()))return;render()}
    assert.ok(test(state()),'等待超时，当前 '+state().page+'，战斗时间 '+state().battle?.time)
  }
  render()
  return {state,tap,click,find,render,until,storage,textAt:y=>labels.find(l=>l.x===210&&l.y===y)?.s}
}
let ui=boot()
const state=()=>ui.state()
const battle=()=>state().battle
const page=p=>assert.equal(state().page,p)
const click=m=>ui.click(m)
const cell=(lane,row)=>ui.tap(60+lane*100,176+row*85)
const card=i=>ui.tap(60+100*(i%4),354+104*Math.floor(i/4))
const hand=()=>state().deck.map(i=>state().cards[i])
const at=(l,r)=>battle().units.find(u=>u.l===l&&u.r===r)?.i
const testPassed=label=>console.log('PASS',label)
function restart(){
  ui=boot(ui.storage)
  page('home')
  click(/^继续上局/)
  assert.equal(state().gold,0,'续局不应再次扣费')
}
const lookup=new Map(['verbs','nouns','adjectives'].flatMap(part=>
  fs.readFileSync(__dirname+'/words-'+part+'.tsv','utf8').trim().split('\n').flatMap(line=>{
    const [en,zh]=line.split('\t')
    return [[en,zh],[zh,en]]
  })))
function answerBatch(){
  for(let n=0;n<10;n++){
    assert.ok(['quiz','reverse'].includes(state().page))
    const prompt=ui.textAt(204)
    assert.ok(lookup.has(prompt))
    click(lookup.get(prompt))
  }
  page('prize')
  assert.equal(state().gold,10)
}
function studyFromDraft(){
  page('home')
  click(/^选择关卡/)
  page('map');click('出战')
  if(state().page==='story')click('跳过')
  page('deck')
  assert.deepEqual(hand(),[])
  click(/^已选\s*0/)
  page('deck')
  assert.equal(state().pending,null)
  assert.equal(state().paid,false)
  assert.equal(state().gold,0)
  assert.ok(ui.find(/选满六|选满 6/),'选牌不足时应有反馈')
  testPassed('空手牌不能学词出战或扣票')
  // 打乱牌序，验证返场时恢复的确实是这一手。
  const chosen=[0,1,3,2,7,4]
  chosen.forEach(card)
  assert.deepEqual(state().deck,chosen)
  click('学词赚门票')
  assert.deepEqual(state().pending?.deck,chosen)
  answerBatch()
  click(/^返回第/)
  page('deck')
  assert.deepEqual(state().deck,chosen)
  assert.equal(state().pending,null)
  assert.equal(state().paid,false)
  assert.equal(state().gold,10)
  click('清空')
  click(/^已选\s*0/)
  page('deck')
  assert.equal(state().gold,10)
  assert.equal(state().paid,false)
  chosen.forEach(card)
  card(11)
  assert.deepEqual(state().deck,chosen,'第七张不能挤掉任何已选牌')
  testPassed('已有入场金币时仍须选满六人，第七张不会替换已选牌')
  click(/^出战/)
  page('play')
  assert.equal(state().gold,0)
  assert.equal(state().paid,true)
  assert.deepEqual(battle().deck,chosen)
  testPassed('10 词混合测试，返场牌序保留，手动出战扣 10 金币')
}
function focusTest(){
  click('豆丁');cell(1,3);cell(2,3)
  click('灯笼');cell(1,4);cell(2,4)
  assert.equal(battle().units.length,4)
  click('放出恶霸')
  ui.until(s=>s.battle.foes.length>0,3)
  click('集火')
  assert.ok(ui.find(/集火暂停/))
  const stopped=battle()
  ui.render(60)
  assert.deepEqual(battle(),stopped,'选集火目标时战斗仍在运行')
  cell(3,4)
  assert.equal(state().sel,-3,'点空地不应退出集火')
  ui.tap(37,670)
  ui.tap(247,758)
  assert.deepEqual(battle(),stopped,'集火暂停期间不应种植或施放月潮')
  click('取消')
  assert.equal(battle().aim??null,null)
  assert.ok(battle().time>stopped.time)
  testPassed('集火暂停冻结时间、资源、敌人和攻击，点空格后仍可取消')
  click('集火')
  const enemy=battle().foes[0]
  // 首只敌人实际纵坐标小于 150，触摸按画面上截断后的坐标定位。
  const targetY=Math.max(150,enemy.y)
  ui.tap(60+enemy.l*100,targetY)
  assert.equal(battle().aim,enemy.id)
  assert.notEqual(state().sel,-3)
  assert.ok(ui.find('解除'))
  click('解除')
  assert.equal(battle().aim,null)
  click('集火');ui.tap(60+enemy.l*100,targetY)
  assert.equal(battle().aim,enemy.id)
  ui.until(s=>!s.battle.foes.some(e=>e.id===enemy.id),12)
  assert.equal(battle().aim,null)
  testPassed('触摸敌人确实锁定，能手动解除，目标死亡后自动解除')
}
function prepareIntermission(){
  for(const l of [0,3]){
    ui.until(s=>s.battle.sun>=60&&!s.battle.cool[0],11)
    click('豆丁');cell(l,3)
    assert.equal(at(l,3),0)
  }
  // 让真实战斗调位冷却跨越波界，以便发现重整时错误覆盖或消耗冷却的情况。
  ui.until(s=>s.battle.time>=17,15)
  click('调位');cell(1,4);cell(0,4)
  assert.equal(at(0,4),1)
  assert.ok(battle().moveReady>battle().time)
  ui.until(s=>s.page==='choose',4)
  assert.equal(battle().wave,1)
  assert.ok(battle().choice)
  assert.ok(battle().moveReady>battle().time)
}
function formationTest(){
  const baseline=battle()
  const compare=()=>{
    const now=battle()
    assert.equal(now.time,baseline.time)
    assert.equal(now.sun,baseline.sun)
    assert.equal(now.moveReady,baseline.moveReady)
    assert.equal(now.moves,baseline.moves)
    assert.deepEqual(now.cool,baseline.cool)
    assert.deepEqual(now.foes,baseline.foes)
    assert.deepEqual(now.units.map(({l,r,y,...u})=>u),baseline.units.map(({l,r,y,...u})=>u))
    assert.equal(state().gold,0)
  }
  click('重整阵线');page('formation')
  restart();page('formation')
  assert.deepEqual(battle().units,baseline.units)
  compare()
  click('查看波次');page('brief')
  click('返回');page('formation')
  compare()
  testPassed('初入重整立即重启和查看波次返回均保留重整状态')
  cell(0,4);cell(0,3)
  assert.equal(at(0,4),0)
  assert.equal(at(0,3),1)
  cell(0,3);cell(3,4)
  assert.equal(at(3,4),1)
  assert.equal(at(0,3),undefined)
  ui.render(160)
  compare()
  testPassed('波间多次移动和交换免费，原有调位冷却和战场均冻结')
  const edited=battle().units
  restart();page('formation')
  assert.deepEqual(battle().units,edited)
  compare()
  click('撤销本次')
  page('formation')
  assert.deepEqual(battle().units,baseline.units)
  compare()
  restart();page('formation')
  assert.deepEqual(battle().units,baseline.units)
  compare()
  testPassed('游戏进程重启保留已改布局，撤销整批调位回到波间初始阵型')
  cell(0,4);cell(1,4)
  assert.equal(at(1,4),1)
  const committed=battle().units
  click('完成重整');page('choose')
  compare()
  assert.deepEqual(battle().units,committed)
  assert.equal(battle().beforeMove,undefined)
  restart();page('choose')
  assert.deepEqual(battle().units,committed)
  compare()
  click(/全队攻击伤害/)
  page('play')
  assert.equal(battle().choice,false)
  assert.equal(battle().wave,1)
  assert.ok(battle().time>baseline.time)
  assert.equal(battle().relics.length,1)
  assert.equal(at(1,4),1)
  testPassed('重整提交后重启回到护符选择，选护符开始下一波')
}
function noSupplyTest(){
  ui.until(s=>s.page==='choose',25)
  click(/猎手勋章/)
  ui.until(s=>s.page==='end',65)
  assert.equal(state().won,true,'实战应能解锁首关夜巡')
  assert.equal(state().paid,false)
  click('返回关卡')
  page('map');ui.tap(46,205)
  page('deck')
  const handBefore=hand()
  assert.ok(handBefore.includes('灯笼'))
  click(/^夜巡/);page('challenge');click('断粮')
  page('deck')
  const expected=handBefore.filter(n=>n!=='灯笼')
  assert.deepEqual(hand(),expected,'断粮应只移除灯笼，禁用自动补牌')
  card(1)
  assert.deepEqual(hand(),expected,'不能重新加入灯笼')
  ui.tap(264,760);page('deck')
  assert.equal(state().pending,null)
  assert.equal(state().paid,false)
  card(6)
  assert.deepEqual(hand(),[...expected,'拳仔'])
  click('学词赚门票')
  answerBatch();click(/^返回第/)
  page('deck')
  assert.equal(state().trial,2)
  assert.deepEqual(hand(),[...expected,'拳仔'])
  click(/^断粮出战/)
  page('play')
  assert.equal(battle().trial,2)
  assert.ok(!battle().deck.includes(1))
  assert.equal(state().gold,0)
  testPassed('通关解锁断粮，移除灯笼不补牌，玩家补满后学词返场挑战')
  click('豆丁');cell(1,3);cell(2,3);cell(0,3)
  click('放出恶霸')
  ui.until(s=>s.battle.sun>=60,5)
  cell(3,3)
  ui.until(s=>s.page==='choose',22)
  const supply=battle().sun
  click('免费换卡');page('bench')
  click('豆丁');click('灯笼');click('确认换卡')
  page('bench')
  assert.ok(!hand().includes('灯笼'))
  click('纸符');click('确认换卡');page('choose')
  assert.equal(battle().sun,supply)
  assert.equal(hand()[0],'纸符')
  assert.ok(!hand().includes('豆丁'))
  assert.equal(at(1,3),0)
  click(/全队攻击伤害/)
  page('play')
  assert.equal(state().sel,9)
  cell(1,3)
  assert.equal(battle().units.find(u=>u.l===1&&u.r===3).rank,1,'移出手牌的豆丁不可升星')
  cell(1,4)
  assert.equal(at(1,4),9,'换牌后应部署纸符，而非已被移出的豆丁')
  testPassed('断粮援军栏无法补回灯笼，换出的守军保留且不能升星，换入者可以部署')
}
studyFromDraft()
focusTest()
prepareIntermission()
formationTest()
noSupplyTest()
