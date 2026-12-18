// Enemy intelligence describes the field. No deck, counter list or target tile
// is attached to a wave. Preview and spawning read the same schedule.
let guideBack8='deck',shownWave=0,guideTab8=0,guideId8=0,enemyPeek=-1
const roles8=['群攻','跟跑','掩护','分裂','飞行','横爆','吞噬','群眠','群疗','换路','狂暴','首领']
const roleText8=[
 '地面近战。接触第一位守军时停步。',
 '同路前后约一格内有同伴就会加速。',
 '护甲还在时，身后同路的友军抵抗远射。',
 '两个分身继承倒下的位置，分身各值 3 月光。',
 '飞行时越过守军，月潮只短暂减速。',
 '射程约两格，炮弹溅射目标左右相邻格。',
 '吞下守军后立即回复约三分之一生命。',
 '孢子让目标和上下左右的守军昏睡 4 秒。',
 '邻路也能获得治疗，多个治疗范围不叠加。',
 '选邻路时会比较两边的守军血量和攻击。',
 '低于半血时攻速不变，伤害和移速翻倍。',
 '每隔一段时间向邻路增援。冲进城门即败。']
const chiefInfo8={
 6:['落日冲锋','蓄力后越过前排，受冻或吃到近身重击会失衡。'],
 12:['吸梦','盯上价值最高的守军，以睡梦补充生命。'],
 18:['铁锚','锚盾抵挡远射，受近身重击会裂开。'],
 24:['月蚀合击','两翼同时受压会失衡。合击能回血并催眠。']
}
function waveHint(w){
 const list=intel8(w),ids=[...new Set(list.map(a=>a.i))]
 return list.length+' 只  ·  '+ids.slice(0,3).map(i=>E[i][0]).join(' ')+(ids.length>3?' 等':'')
}
function liveHint(){return bossAlert()}
function showBrief(){briefBack=page;shownWave=page==='deck'?0:B.wave;page='brief'}
function label8(value,x,y,z,color=white,max=360){
 g.font='900 '+z+'px sans-serif'
 let w=g.measureText?.(value)?.width
 txt(value,x,y,w>max?Math.floor(z*max/w):z,color)
}
function draft8(){
 const types=roster(),many=types.length>3,cols=many?3:types.length
 box(12,66,396,185,20,'#19142df7')
 types.forEach((i,j)=>{
  let w=384/cols,x=18+(j%cols)*w,y=many?73+Math.floor(j/cols)*65:73
  let b=enemyPeek===i?'#75435d':'#332743'
  const h=many?61:127
  box(x+2,y,w-5,h,12,b)
  let cx=x+w/2
  if(many){
    villain(i,cx-30,y+31,.48)
    txt(E[i][0],cx+25,y+20,15,white)
    txt(roles8[i],cx+25,y+43,14,pink)
  }else{
    villain(i,cx,y+42,.74)
    txt(E[i][0],cx,y+87,17,white)
    txt(roles8[i],cx,y+111,14,pink)
  }
  tap(x,y,w-3,h,()=>enemyPeek=enemyPeek===i?-1:i)
 })
 if(many&&types.length<6){
   let x=18+128*(types.length-3),w=128*(6-types.length)
   box(x+2,138,w-5,61,12,'#332743')
   txt('共 '+battleQueue().length+' 只',x+w/2,157,16,gold)
   txt('三波进攻',x+w/2,180,14,dim)
 }
 if(types.includes(enemyPeek))label8(E[enemyPeek][0]+' · '+E[enemyPeek][4],210,225,16,pink)
 else{
  for(let w=0;w<3;w++){
   const a=climate8(w)
   txt((w+1)+'波  '+a.name,82+w*128,226,15,a.tint)
  }
  tap(16,205,388,41,showBrief)
 }
}
function briefing(){
 const w=shownWave,arr=intel8(w),c=climate8(w)
 box(11,18,398,800,24,'#19132ef7')
 txt('第 '+level+' 关   ·   '+names[level-1],210,56,24)
 for(let j=0;j<3;j++){
  const total=intel8(j).length
  let x=23+j*127,on=w===j
  box(x,94,120,61,14,on?mint:panel)
  txt('第 '+(j+1)+' 波',x+60,114,17,on?ink:white)
  txt(total+' 只',x+60,137,14,on?ink:dim)
  tap(x,94,120,61,()=>shownWave=j)
 }
 label8(climateLabel(w),210,188,17,c.tint)
 txt('横向按进场先后排列  ·  数字为本波第几秒',210,224,15,dim)
 for(let l=0;l<4;l++){
  const q=arr.filter(a=>a.l===l),y=249+l*95,w=Math.min(70,310/Math.max(1,q.length)),affected=c.lanes.includes(l)
  box(23,y,374,87,13,'#302748')
  box(23,y,60,87,13,affected?c.tint:panel)
  txt('路 '+(l+1),53,y+30,16,affected?ink:white)
  txt(affected?c.name:q.length+'只',53,y+57,14,affected?ink:dim)
  if(!q.length)txt('—',240,y+42,17,dim)
  q.forEach(({i,at},j)=>{
   let x=88+(j+.5)*w
   villain(i,x,y+27,Math.min(.47,w/105))
   label8(E[i][0],x,y+52,13,white,w-1)
   txt((+at.toFixed(1))+'s',x,y+72,12,gold)
  })
 }
 label8(level%6===0&&w===2?bossHint(level):'第 '+(w+1)+' 波    /    '+arr.length+' 只',210,662,16,mint)
 txt('仅统计原始进场部队，分裂和召唤另计',210,697,14,dim)
 btn(734,'手册',()=>{guideBack8='brief';guideTab8=1;guideId8=roster()[0];page='guide'},panel,26,125,54)
 btn(734,briefBack==='play'?'继续战斗':'返回',()=>page=briefBack,mint,162,231,54)
}
function guide(){
 box(10,18,400,799,24,'#19132ef7')
 ;['守军','恶霸','规则'].forEach((name,j)=>btn(42,name,()=>{guideTab8=j;guideId8=j===1?roster()[0]:0},guideTab8===j?mint:panel,23+j*127,118,49))
 if(guideTab8===2){
  let info=[
   ['守城','守军朝上攻击。恶霸过线扣心，首领破门即败。','击退恶霸获得 9 月光，分身 3。145 秒内清场。'],
   ['布阵','点卡后点空格部署。叠同种卡升星，最高三星。','开战前撤回全额返还，开战后返还一半。'],
   ['调位与换牌','调位可移动或交换。战中冷却 6 秒。','波间可免费重整阵线，也能换一张手牌。'],
   ['集火','点集火再点敌人，射程内的守军会优先瞄准。','目标死亡后自动解除。无额外伤害。'],
   ['号令与月潮','号令唤醒整路，行动加快 85%，持续 5 秒。','月潮击退地面部队并减速。对飞兵只减速。'],
   ['地形','每波的特殊路段对该路所有在场单位生效。','地道只改变地面部队起点，首领除外。']
  ]
  info.forEach(([k,a,b],j)=>{
    let y=116+j*99
    box(22,y,376,91,14,panel)
    txt(k,210,y+19,17,gold)
    label8(a,210,y+46,15,white,360);label8(b,210,y+69,15,dim,360)
  })
 }else{
  const evil=guideTab8===1,table=evil?E:Z,i=guideId8,z=table[i]
  const k=evil?pink:mint
  ;(evil?villain:portrait)(i,90,187,1.1)
  txt(z[0],264,150,25,k)
  txt(evil?'生命 '+z[1]+'    攻击 '+z[3]:'生命 '+z[2]+'    月光 '+training()[i].cost,265,192,16)
  txt(evil?'移速 '+z[2]+'  ·  '+roles8[i]:'攻击 '+z[3]+'   间隔 '+z[4]+'s',265,226,15,dim)
  label8(z[evil?4:5],210,278,17,k)
  const peek=evil?(i===11&&chiefInfo8[level]?chiefInfo8[level][1]:roleText8[i]):[
    '只攻击同路目标，优先攻击接近城门的恶霸。',
    '多盏灯的收益递减。升星能增加产量。',
    '护住身后一格的战友，增益以薄荷色环显示。',
    '冰冻减速。重击能碎冰，造成额外伤害。',
    '能炸掉护甲，爆炸会溅射相邻路。',
    '每次治疗 32 生命，并唤醒周围队友。',
    '攻击距离约一格半，对空中目标无法出拳。',
    '对空造成三倍伤害，对其他地面目标减伤 25%。',
    '穿透整路，对封印目标额外造成 45% 伤害。',
    '封印持续 2 秒。飞兵只在贴身时会被压下。',
    '近身后引爆，爆炸会波及邻路。',
    '无视分路，优先瞄准离城门最近的目标。'
  ][i]
  label8(peek,210,314,15,dim)
  table.forEach((z,j)=>{
   const x=20+96*(j%4),y=356+120*Math.floor(j/4)
   box(x,y,91,110,15,j===i?'#594169':panel,j===i?k:null)
   ;(evil?villain:portrait)(j,x+45,y+46,.68)
   txt(z[0],x+45,y+88,16,evil&&roster().includes(j)?gold:white)
   tap(x,y,91,110,()=>guideId8=j)
  })
 }
 btn(737,'返回',()=>page=guideBack8,mint,32,356,51)
}
// Paint the cause where it happens, without marking a solution or a target tile.
function fieldPaint8(){
 let a=B.field
 if(!a?.key)return
 g.save()
 for(let l of a.lanes){
  let x=X(l),col=a.tint
  box(x-47,136,94,421,13,col+'12')
  for(let d of [-1,1])box(x+45*d-1,147,2,398,1,col+'98')
  if(a.key==='W'){
   for(let j=0;j<6;j++){
     let y=141+((t*77+j*72)%389)
     for(let s of [-1,1])local(x+33*(j%2?1:-1),y,1,.77*s,()=>box(-1,-9,3,14,1,col+'bb'))
   }
  }else if(a.key==='F'){
   for(let j=0;j<8;j++){
     let y=158+51*j,b=15*Math.sin(t*.9+j*4)
     box(x-33+b,y,66,13,6,col+'46');box(x-25-b,y+9,50,8,4,col+'44')
   }
  }else if(a.key==='T'){
   local(x,240,1,0,()=>{
    g.scale(1,.4);dot(0,0,42,'#211630',col);ring(0,0,33,col+'88',4)
   })
   for(let j=0;j<5;j++)dot(x-31+15*j,237-8*Math.sin(t*2+j),2,col)
  }else for(let j=0;j<11;j++)dot(x+33*Math.sin(j*7),540-((j*86+t*38)%385),2.2,col)
 }
 g.restore()
}
function signal8(e,x,y){
 let tag='',col=gold
 if(sel===-3)ring(x,y,33,'#ffda6977',2)
 if(e.id===B.aim){
  ring(x,y,34+2*Math.sin(t*7),pink,3)
  for(let j=0;j<4;j++)local(x,y,1,j*Math.PI/2,()=>box(-2,-41,4,14,2,white))
 }
 if(e.i===9&&e.turn!=null&&!e.changed&&e.seal<=0)tag=e.turn>e.l?'→':'←'
 else if(e.i===1&&friends8(e))tag='疾'
 else if(armor8(e))tag='护'
 else if(e.i===10&&e.hp<e.max/2&&e.ice<=0){tag='怒';col=pink}
 else if(healer8(e)&&e.hp<e.max){tag='✚';col=mint}
 if(tag){dot(x-28,y+16,11,ink);txt(tag,x-28,y+16,15,col)}
}
// Repositioning is a planning action between waves. No attacks or timers run,
// and the normal cooldown resumes exactly where it stopped.
function resetFormation8(){
 const snapshot=B.beforeMove
 if(snapshot)for(let j=0;j<B.units.length;j++){
   let u=B.units[j],p=snapshot[j]
   u.l=p[0];u.r=p[1];u.y=176+85*u.r
 }
 delete B.beforeMove;mover=null;fx=[];checkpoint()
}
function openFormation8(){
 if(!B.choice)return
 B.beforeMove=B.units.map(u=>[u.l,u.r])
 mover=null;sel=-2;page='formation';fx=[];checkpoint()
}
function reform8(){
 board(0)
 buttons=[]
 box(0,0,420,132,0,ink)
 txt('第 '+(B.wave+1)+' 波  ·  重整阵线',210,32,22,gold)
 label8(climateLabel(B.wave),210,70,16,B.field.tint)
 const upcoming=intel8(B.wave)
 for(let l=0;l<4;l++){
   let first=upcoming.find(a=>a.l===l)
   let tone=ground8(l)?B.field.tint:dim
   box(X(l)-46,91,92,36,10,panel)
   txt(first?E[first.i][0]+' '+Math.round(first.at)+'s':'—',X(l),109,14,tone)
   for(let r=0;r<5;r++)tap(X(l)-48,135+85*r,96,82,()=>gridAction(l,r))
 }
 box(0,559,420,281,0,ink)
 txt(mover?'再点目标格，或交换两名守军':'先点一名守军，再点目标格',210,594,19,mint)
 txt('波间暂停  ·  不消耗月光或调位冷却',210,634,15,dim)
 txt('恶霸占据的格子不能移入',210,663,15,dim)
 btn(692,'撤销本次',()=>{resetFormation8();openFormation8()},panel,19,139,51)
 btn(692,'完成重整',()=>{
   delete B.beforeMove;sel=deck[0];mover=null;page='choose';checkpoint()
 },gold,167,234,51)
 btn(760,'查看波次',showBrief,panel,70,280,45)
}
