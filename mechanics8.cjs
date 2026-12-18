// node mechanics8.cjs [path/to/index.html] [optional V7 index.html]
// Uses the shipped script, including its own save/load, tick, hit and UI handlers.
// Fixtures set resources and place actors directly to isolate a single interaction.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const html = fs.readFileSync(process.argv[2] || __dirname + '/assets/index.html', 'utf8')
const source = html.split('<script>')[1].split('</script>')[0]
const boot = new Function('document', 'window', 'requestAnimationFrame', 'localStorage',
  source + '\nreturn (' + bridge.toString() + ')()')

function bridge() {
  return {
    get b() { return B }, get state() { return page }, get data() { return d },
    get hero() { return Z }, get enemy() { return E },
    begin(n, mode) {
      level = n
      trial = mode
      deck = mode === 2 ? [0, 2, 3, 4, 5, 7] : [0, 1, 2, 6, 7, 9]
      d.gold = 10
      start()
    },
    place(i, l, r) {
      // Allow isolated unit fixtures to equip an arbitrary card.
      const prev = deck
      if (!deck.includes(i)) deck = [...deck.slice(0, 5), i]
      sel = i; plant(l, r)
      deck = prev
    },
    focus(l, r) { sel = -3; gridAction(l, r) },
    charm(j) { buttons = []; choose(); buttons[j].fn() },
    start, tick, fire, land, spawn, squad8, bite8, help8, speed8, power8,
    climate8, intel8, moveUnit, swapCard, rally, pulse, bossTick, bossScale,
    draw, hold, checkpoint
  }
}

const noop = () => {}
function load(moon) {
  const ctx = new Proxy({
    createLinearGradient: () => ctx, createRadialGradient: () => ctx,
    measureText: s => ({width: s.length * 9})
  }, {get: (o, k) => o[k] ?? noop})
  const events = {}
  const doc = {
    querySelector: () => ({getContext: () => ctx}),
    addEventListener: (type, fn) => { events[type] = fn }
  }
  const store = {moon}
  const g = boot(doc, {addEventListener: noop}, noop, store)
  g.saveData = () => store.moon
  g.hide = () => { doc.hidden = true; events.visibilitychange() }
  g.foe = (...args) => { g.spawn(...args); return g.b.foes.at(-1) }
  g.put = (i, l, r) => {
    const wasRunning = g.b.go
    g.b.go = false
    g.place(i, l, r)
    g.b.go = wasRunning
    const unit = g.b.units.find(u => u.l === l && u.r === r)
    assert.equal(unit?.i, i, 'invalid fixture placement')
    return unit
  }
  return g
}

function game(stage = 2, mode = 0) {
  const g = load()
  g.begin(stage, mode)
  assert.equal(g.data.gold, 0)
  assert.equal(g.b.version, 8)
  g.b.go = true
  g.b.sun = 5000
  // A distant sentinel stops the match finishing when the last test enemy dies.
  g.b.queue = [{w: 2, i: 0, l: 0, at: 140}]
  return g
}

function restore(g, page = 'play') {
  const moon = g.saveData()
  const next = load(moon)
  next.start()
  assert.equal(next.state, page)
  assert.equal(next.data.gold, JSON.parse(moon).gold)
  assert.deepEqual(next.b, JSON.parse(moon).ticket)
  return next
}

const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-7, x + ' != ' + y)
function hit(g, e, i, power = 10, origin = e.y) {
  const before = e.hp
  g.land(e, {i, power, origin})
  return before - e.hp
}
function advance(g, frames) {
  for (let f = 0; f < frames; f++) {
    assert.equal(g.state, 'play')
    g.tick(.05)
  }
}
let count = 0, failed = 0
function test(label, run) {
  try {
    run()
    if (process.env.VERBOSE) console.log('PASS', label)
  } catch (err) {
    failed++
    console.error('FAIL', label, err.stack)
  }
  count++
}

test('饭团只加速紧挨在后方的同路火力，移位后立刻失效', () => {
  const g = game()
  g.put(2, 1, 1)
  const row = [g.put(6, 1, 2), g.put(0, 1, 3), g.put(0, 0, 2), g.put(0, 1, 0)]
  row.forEach(u => { u.cd = 2 })
  g.tick(.05)
  row.forEach((u, n) => close(u.cd, 2 - .05 * (n ? 1 : 1.35)))
  assert.ok(g.moveUnit(1, 1, 0, 1))
  assert.equal(g.help8(row[0]), false)
  assert.equal(g.help8(row[2]), true)
  assert.equal(g.moveUnit(0, 1, 1, 1), false)
})

test('隔盾出拳有距离限制，后退一排不再出手', () => {
  const g = game()
  const front = g.put(6, 0, 2), rear = g.put(6, 0, 3)
  g.put(2, 0, 1)
  const e = g.foe(2, 0, 215)
  g.fire(rear)
  assert.equal(e.incoming?.length || 0, 0)
  g.fire(front)
  assert.equal(e.incoming.length, 1)
  advance(g, 4)
  close(e.max - e.hp, g.hero[6][3])
})

test('护甲只掩护同路身后地面目标，破甲弹立即解除掩护', () => {
  const g = game()
  const tank = g.foe(2, 0, 300), rear = g.foe(0, 0, 200)
  close(hit(g, tank, 0), 1.8)
  close(hit(g, rear, 0), 3.5)
  close(hit(g, rear, 6), 10)
  close(hit(g, g.foe(0, 1, 200), 0), 10)
  close(hit(g, g.foe(0, 0, 320), 0), 10)
  close(hit(g, g.foe(0, 0, 150), 0), 10)
  close(hit(g, g.foe(4, 0, 200), 0), 1.2)
  close(hit(g, tank, 4), 10)
  assert.equal(tank.armor, false)
  close(hit(g, rear, 0), 10)
})

test('治疗光环限邻路近距离，封印或进入加时即停止', () => {
  const g = game()
  const healer = g.foe(8, 1, 250)
  const cases = [healer, g.foe(0, 2, 140), g.foe(0, 2, 100), g.foe(0, 3, 250)]
  cases.forEach(e => { e.hp -= 30; g.squad8(e, 1) })
  assert.deepEqual(cases.map(e => Math.round(e.max - e.hp)), [17, 20, 30, 30])
  close(g.b.facts.heal, 23)
  hit(g, healer, 9)
  g.squad8(cases[1], 1)
  healer.seal = 0
  g.b.time = 106
  g.squad8(cases[1], 1)
  close(g.b.facts.heal, 23)
})

test('竹炮只溅射左右同排，纸符封印后不再溅射', () => {
  const g = game()
  const targets = [g.put(2, 1, 2), g.put(2, 0, 2), g.put(2, 2, 2), g.put(2, 2, 3)]
  const e = g.foe(5, 1, 185)
  g.tick(.05)
  const n = g.enemy[5][3]
  const splash = Math.ceil(.66 * n)
  assert.deepEqual(targets.map(u => u.max - u.hp), [n, splash, splash, 0])
  hit(g, e, 9)
  g.bite8(e, targets[0], n)
  assert.equal(g.b.facts.splash, 2)
  close(targets[1].max - targets[1].hp, splash)
})

test('催眠呈十字形，护士净化周围九格', () => {
  const g = game()
  const v = g.put(2, 1, 2), side = g.put(6, 2, 2), diag = g.put(0, 2, 3)
  const nurse = g.put(5, 1, 3), e = g.foe(7, 1, 309)
  e.skill = 0
  g.bite8(e, v, 10)
  assert.deepEqual([v, side, diag, nurse].map(u => u.sleep), [4, 4, 0, 4])
  g.rally(1)
  assert.equal(nurse.sleep, 0)
  assert.equal(side.sleep, 4)
  g.fire(nurse)
  assert.equal(side.sleep, 0)
  close(v.hp, v.max)
})

test('同帧治疗不能复活已引爆的西瓜，结果与部署顺序无关', () => {
  for (const first of [5, 10]) {
    const g = game()
    for (const i of [first, 15 - first]) g.put(i, 1, i === 5 ? 3 : 2)
    const e = g.foe(6, 1, 295)
    g.tick(.05)
    assert.equal(e.incoming.length, 1)
    assert.equal(g.b.units.some(u => u.i === 10), false)
  }
})

test('24 关每一波情报与实际队列一致，逆流同时镜像天气和敌人', () => {
  for (let stage = 1; stage <= 24; stage++) {
    const direct = load(), reverse = load()
    direct.begin(stage, 0)
    reverse.begin(stage, 1)
    const b = direct.b
    for (const w of [0, 1, 2]) {
      const info = direct.intel8(w)
      const wave = b.queue.filter(e => e.w === w)
      assert.ok(info.length > 0)
      assert.deepEqual(info, wave.map(({l, i, at}) => ({l, i, at: +(at - b.period * w).toFixed(2)})))
      assert.deepEqual(reverse.intel8(w), info.map(e => ({...e, l: 3 - e.l})))
      const field = direct.climate8(w), mirror = reverse.climate8(w)
      assert.equal(field.key, mirror.key)
      assert.deepEqual(mirror.lanes, field.lanes.map(l => 3 - l).sort())
    }
  }
})

test('顺风和辣椒腿近邻加速可叠加，隔路与阵亡同伴不触发', () => {
  const g = game()
  g.b.field = {key: 'W', lanes: [1]}
  const e = g.foe(1, 1, 185)
  const other = g.foe(1, 2, 185)
  close(g.speed8(e), 1.45)
  close(g.speed8(other), 1)
  const friend = g.foe(0, 1, 230)
  g.tick(.05)
  close(e.y - 185, g.enemy[1][2] * .05 * 1.45 * 1.42)
  friend.hp = 0
  close(g.speed8(e), 1.45)
})

test('月辉、身前饭团与号令叠加，号令限本路且受冷却限制', () => {
  const g = game()
  g.b.field = {key: 'G', lanes: [1]}
  const u = g.put(0, 1, 3), other = g.put(0, 0, 3)
  g.put(2, 1, 2)
  u.cd = other.cd = 3
  g.rally(1)
  g.rally(0)
  g.tick(.05)
  close(u.cd, 3 - .05 * 1.3 * 1.35 * 1.85)
  close(other.cd, 2.95)
  assert.equal(g.b.orders, 1)
  g.b.time = 6
  u.cd = 2
  g.tick(.05)
  close(u.cd, 2 - .05 * 1.3 * 1.35)
})

test('浓雾只减免雾路超过两格的攻击，判距使用出手位置', () => {
  const g = game()
  g.b.field = {key: 'F', lanes: [1]}
  const e = g.foe(0, 1, 150)
  close(hit(g, e, 0, 10, 320), 10)
  close(hit(g, e, 0, 10, 321), 3)
  close(hit(g, g.foe(0, 0, 150), 0, 10, 321), 10)
  const u = g.put(0, 1, 4)
  g.fire(u)
  g.moveUnit(1, 4, 1, 1)
  const hp = e.hp
  advance(g, 5)
  close(hp - e.hp, g.hero[0][3] * .30)
})

test('地道只前移入场地面兵，飞兵、首领与分裂物位置不变', () => {
  const g = game()
  g.b.field = {key: 'T', lanes: [2]}
  close(g.foe(0, 2).y, 239)
  close(g.foe(0, 1).y, 94)
  close(g.foe(4, 2).y, 94)
  close(g.foe(11, 2).y, 94)
  close(g.foe(0, 2, 94, true).y, 94)
  close(g.foe(0, 2, 300).y, 300)
})

test('藤蔓贼选择守军较弱的邻路，封印时不能换路', () => {
  const g = game()
  g.put(6, 0, 3)
  const e = g.foe(9, 1, 220)
  g.squad8(e, .05)
  assert.equal(e.turn, 2)
  hit(g, e, 9)
  e.y = 300
  g.squad8(e, .05)
  assert.equal(e.l, 1)
  e.seal = 0
  g.squad8(e, .05)
  g.squad8(e, .05)
  assert.equal(e.l, 2)
  assert.equal(g.b.facts.theft, 1)
})

test('集火优先于最近敌人，仍受攻击范围限制，目标死亡自动取消', () => {
  const g = game()
  const u = g.put(0, 0, 4), other = g.put(0, 1, 4), global = g.put(11, 2, 4)
  const closeEnemy = g.foe(0, 0, 340), far = g.foe(0, 0, 176), own = g.foe(0, 1, 315)
  g.focus(0, 0)
  assert.equal(g.b.aim, far.id)
  g.fire(u)
  g.fire(global)
  g.fire(other)
  assert.equal(far.incoming.length, 2)
  assert.equal(closeEnemy.incoming?.length || 0, 0)
  assert.equal(own.incoming.length, 1)
  g.focus(0, 0)
  assert.equal(g.b.aim, null)
  g.focus(0, 0)
  far.hp = 0
  g.tick(.05)
  assert.equal(g.b.aim, null)
})

test('磁球优先打飞兵，集火可覆盖优先级', () => {
  const g = game()
  const magnet = g.put(7, 1, 4)
  const ground = g.foe(0, 1, 345), air = g.foe(4, 1, 155)
  g.fire(magnet)
  assert.equal(air.incoming.length, 1)
  g.focus(1, 2)
  g.fire(magnet)
  assert.equal(ground.incoming.length, 1)
  assert.equal(air.incoming.length, 1)
})

test('纸符使飞兵暂落，封印结束复飞，冰雷或磁球可永久击落', () => {
  for (const method of ['temporary', 'magnet', 'ice']) {
    const g = game()
    const e = g.foe(4, 1, 170)
    hit(g, e, 9)
    assert.equal(e.fly, false)
    assert.ok(e.lift)
    if (method === 'magnet') close(hit(g, e, 7), 30)
    if (method === 'ice') {
      hit(g, e, 3)
      hit(g, e, 8)
    }
    advance(g, 45)
    assert.equal(e.fly, method === 'temporary')
    assert.ok(!e.lift)
  }
})

test('月潮只击退地面目标，飞兵受冻后能被雷尾击落', () => {
  const g = game()
  const ground = g.foe(0, 1, 320), air = g.foe(4, 1, 320)
  g.pulse()
  g.pulse()
  close(ground.y, 222)
  close(air.y, 320)
  assert.ok(air.ice > 0)
  close(hit(g, air, 8), 16)
  assert.equal(air.fly, false)
  assert.ok(!air.lift)
})

test('火龙果半血后狂暴，冻结可阻止冲刺，重击消耗冰冻', () => {
  const g = game()
  const e = g.foe(10, 2, 140)
  e.hp = e.max * .4
  g.tick(.05)
  close(e.y - 140, g.enemy[10][2] * .05 * 2)
  const y = e.y
  hit(g, e, 3)
  g.tick(.05)
  close(e.y - y, g.enemy[10][2] * .05 * .42)
  close(hit(g, e, 6), 15.5)
  assert.equal(e.ice, 0)
})

function expire(g) {
  assert.ok(g.b.king.cast > g.b.time)
  g.b.time = g.b.king.cast
  g.bossTick(.05)
}
test('冲锋王无干预可越阵，冰冻或重拳可打断并开启破绽', () => {
  for (const interrupt of [null, 3, 6]) {
    const g = game(6)
    const e = g.foe(11, 0, 180)
    g.bossTick(.05)
    if (interrupt === null) {
      expire(g)
      assert.ok(e.y > 280)
    } else {
      hit(g, e, interrupt)
      g.bossTick(.05)
      close(e.y, 180)
      assert.ok(e.stun > g.b.time)
      close(hit(g, e, 0), 14.5)
    }
  }
})

test('梦境王按价值锁格，调位腾空可打断，原位留下则回血并催眠', () => {
  for (const move of [false, true]) {
    const g = game(12)
    g.put(2, 0, 1)
    const expensive = g.put(11, 2, 4), e = g.foe(11, 1, 150)
    e.hp /= 2
    g.bossTick(.05)
    assert.deepEqual([g.b.king.l, g.b.king.r], [2, 4])
    if (move) assert.ok(g.moveUnit(2, 4, 2, 3))
    expire(g)
    assert.equal(expensive.sleep, move ? 0 : 10)
    close(e.hp, e.max * (move ? .5 : .74))
  }
})

test('铁锚王只封同路远处守军，近战可打断', () => {
  for (const cancel of [false, true]) {
    const g = game(18)
    const back = g.put(0, 1, 4), side = g.put(0, 2, 4), front = g.put(6, 1, 2)
    const e = g.foe(11, 1, 221)
    g.bossTick(.05)
    if (cancel) hit(g, e, 6)
    expire(g)
    assert.deepEqual([back.sleep, side.sleep, front.sleep], [cancel ? 0 : 6, 0, 0])
    assert.equal(e.y > 221, !cancel)
  }
})

test('双王只打一侧不能打断，两侧均受压则一起眩晕', () => {
  for (const split of [true, false]) {
    const g = game(24)
    const left = g.foe(11, 0, 190), right = g.foe(11, 3, 190)
    g.bossTick(.05)
    hit(g, left, 0, 80)
    hit(g, split ? right : left, 0, 80)
    expire(g)
    for (const e of [left, right]) {
      assert.equal(e.stun > g.b.time, split)
      assert.equal(e.y > 190, !split)
    }
  }
})

test('首领破门直接判负，普通敌人仅损失一颗心', () => {
  for (const id of [0, 11]) {
    const g = game(6)
    g.foe(id, 2, 569.95)
    g.tick(.05)
    assert.equal(g.b.life, id === 11 ? 0 : 2)
    assert.equal(g.state, id === 11 ? 'finish' : 'play')
    assert.equal(g.b.breach[2], 1)
    if (id === 11) assert.equal(g.data.ticket, null)
  }
})

test('后台自动暂停，读档保留集火与飞行中的弹道，不重复收费或伤害', () => {
  const g = game()
  const u = g.put(0, 2, 4)
  const e = g.foe(0, 2, 261)
  g.focus(2, 1)
  g.fire(u)
  advance(g, 2)
  g.hide()
  assert.equal(g.state, 'pause')
  const saved = g.saveData()
  g.draw(50)
  g.draw(4000)
  close(g.b.time, .1)
  assert.equal(g.saveData(), saved)
  const h = restore(g)
  assert.equal(h.b.aim, e.id)
  advance(h, 2)
  close(h.b.foes[0].hp, e.max)
  advance(h, 3)
  close(h.b.foes[0].hp, e.max - g.hero[0][3])
  assert.equal(h.b.foes[0].incoming.length, 0)
})

test('波间暂停不消耗时间，换卡与天气跨读档保留，护符只结算一次', () => {
  const g = game(13)
  g.put(0, 1, 4)
  g.b.time = g.b.period - .01
  const at = g.b.time
  g.tick(.05)
  assert.equal(g.state, 'choose')
  close(g.b.time, at)
  assert.deepEqual(g.b.field, g.climate8(1))
  assert.ok(g.swapCard(0, 3))
  const h = restore(g, 'choose')
  assert.equal(h.swapCard(3, 4), false)
  assert.equal(h.b.units[0].i, 0)
  const sun = h.b.sun
  h.charm(0)
  const k = restore(h)
  assert.deepEqual(k.b.relics, [0])
  close(k.b.sun - sun, 110)
  k.tick(.05)
  assert.equal(k.state, 'play')
})

test('双王蓄力进度可跨进程恢复，单侧已累积的伤害不会丢失', () => {
  const g = game(24)
  const left = g.foe(11, 0, 220)
  g.foe(11, 3, 220)
  g.bossTick(.05)
  hit(g, left, 0, 80)
  g.hold()
  const h = restore(g)
  hit(h, h.b.foes[1], 0, 80)
  h.bossTick(.05)
  assert.ok(h.b.king.open > h.b.time)
})

test('战前撤回退全款，战后按比例退费，断粮和铁人规则持续生效', () => {
  const g = game()
  g.b.go = false
  const old = g.b.sun
  g.put(0, 1, 3)
  g.put(0, 1, 3)
  g.place(-1, 1, 3)
  close(g.b.sun, old)
  g.put(0, 1, 3)
  g.b.go = true
  g.place(-1, 1, 3)
  close(old - g.b.sun, g.b.stats[0].cost / 2)
  const ration = game(3, 2)
  const sun = ration.b.sun
  ration.place(1, 1, 4)
  assert.equal(ration.b.units.length, 0)
  ration.tick(.05)
  close(ration.b.sun - sun, 9 * .05)
  const iron = game(3, 3)
  assert.equal(iron.b.life, 1)
  close(iron.foe(0, 0).max, 1.25 * game(3).foe(0, 0).max)
  iron.b.wave = 1
  iron.b.time = 2 * iron.b.period - .01
  iron.tick(.05)
  iron.charm(0)
  assert.equal(iron.b.life, 1)
})

// Either serialize a real paid V7 session or use the same old field layout
// without requiring the previous build to be distributed with the game.
function legacySave() {
  if (process.argv[3]) {
    const js = fs.readFileSync(process.argv[3], 'utf8').split('<script>')[1].split('</script>')[0]
    const save = {}
    const doc = {querySelector: () => ({getContext: () => ({scale: noop})}), addEventListener: noop}
    new Function('document', 'window', 'requestAnimationFrame', 'localStorage', js + '\n' + `
      d.gold = 10; level = 13; trial = 1; deck = [0,1,2,6,7,9]; start()
      sel = 0; plant(1,4); plant(1,4)
      B.go = true; B.time = 32; B.wave = 1; B.life = 2
      B.queue = B.queue.filter(v => v.at > B.time)
      B.task = {done:false}; B.scene = {active:true}
      spawn(0,1,240); spawn(2,2,160); B.units[0].hp -= 7
      fire(B.units[0]); hold()
    `)(doc, {}, noop, save)
    return save.moon
  }
  const old = {
    level: 13, trial: 1, deck: [0,1,2,6,7,9], sun: 160, life: 2,
    time: 32, wave: 1, period: 29, go: true, pulse: 0, kills: 5,
    queue: [{i: 0, l: 1, at: 50, w: 1}, {i: 3, l: 3, at: 60, w: 2}],
    ops: true, task: {done: false}, scene: {active: true}, plan: 2, scars: 0,
    cool: Array(12).fill(0), relics: [1],
    units: [{i: 0, l: 1, r: 4, y: 516, hp: 183, max: 190, rank: 2, cd: 1, sleep: 0}],
    foes: [0, 2].map((i, l) => ({
      i, l: l + 1, y: l ? 160 : 240, hp: 100, max: 100, cd: 0,
      seal: 0, ice: 0, skill: 5, armor: !!l, fly: false, small: false
    }))
  }
  old.foes[0].incoming = [{at: 32.24, i: 0, power: 30}]
  return JSON.stringify({n: 13, done: [], best: 0, gold: 0, open: 13, medals: {}, ticket: old})
}

test('V7 已付费存档迁移保留队列、伤势、弹道和等级，移除旧机关，编号不冲突', () => {
  const save = legacySave()
  const before = JSON.parse(save).ticket
  const g = load(save)
  g.start()
  const b = g.b
  assert.equal(g.state, 'play')
  assert.equal(b.version, 8)
  assert.equal(g.data.gold, 0)
  for (const key of ['ops', 'task', 'scene', 'plan']) assert.ok(!(key in b))
  for (const key of ['level', 'trial', 'deck', 'life', 'time', 'sun', 'units', 'queue', 'relics']) {
    assert.deepEqual(b[key], before[key], key)
  }
  assert.deepEqual(b.field, g.climate8(1))
  assert.deepEqual(b.foes[0].incoming, before.foes[0].incoming)
  const hp = b.foes[0].hp
  const h = restore(g)
  h.foe(0, 3, 150)
  assert.equal(new Set(h.b.foes.map(e => e.id)).size, 3)
  advance(h, 6)
  assert.ok(h.b.foes[0].hp < hp)
  assert.ok(h.b.tally[0][0] > 0)
  assert.equal(h.state, 'play')
})

console.log('mechanics8: ' + (count - failed) + '/' + count + ' passed')
if (failed) process.exitCode = 1
