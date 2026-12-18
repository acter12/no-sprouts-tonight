// [scene title, left cast, right cast, prop, alternating lines]
// Actors 0–11 are the watch, 12–23 are the orchard gang.
// A prefixed ! marks a gesture, ? a startled reaction.
const storyBook=[
 null,
 ['月亮欠费了',0,12,'bill',
  '我才打了个盹，街灯怎么全灭了？',
  '!收月光费！一扇窗交一颗脑袋！',
  '?我家有两扇窗，可我……',
  '那就先欠着。小的们，从中间冲！',
  '!等一下！欠条上这颗小芽，是我画的。谁偷了我的印章？'],
 ['跑腿的规矩',3,13,'bill',
  '你跑这么快，后面的收据都着火了。',
  '!两条边街，一趟送完！葵老板说不能停！',
  '降降温。只有欠条，没有收据的生意，得停。'],
 ['硬壳软饭',4,14,'bill',
  '你这身铁皮，敲起来有点耳熟。',
  '!祖传盔甲，刀枪不入！',
  '!把我家店里的高压锅还来。锅底还刻着我的名呢！'],
 ['一瓣两吃',8,15,'bill',
  '刚才队里还只有一个蒜头。',
  '!你打倒我一个，就有两个来收费！',
  '排好队，别插队。我的闪电能一直传到队尾。'],
 ['空中的账本',7,16,'bill',
  '谁在天上撒纸片？',
  '!葵老板的账单！全镇一户都不能少！',
  '你把老板的钥匙也撒下来了。正好，试试我的磁铁。'],
 ['屋顶上的花',0,23,'lamp',
  '放下街灯。还有，我的小芽印章呢？',
  '!我买了月亮。灯归我，月光归我，连你的影子也归我！',
  '那你倒是把我的影子带走呀。',
  '?……别踩我脚！来人，从二路挤过去！'],
 ['林子里的回声',9,17,'lamp',
  '灯芯往那边飘。嘘，听见了吗？',
  '!砰！砰！此路封闭，开炮通知！',
  '收到。回你一张封条，尺寸正好堵住炮口。'],
 ['大口袋',10,18,'lamp',
  '你是不是吞了一盏会发光的灯？',
  '连灯带杆。还差一份饭后水果。',
  '!我来。嚼之前记得闭上眼。'],
 ['雾里的摇篮曲',5,19,'lamp',
  '前排怎么都在说梦话？',
  '嘘。小蘑菇，撑把伞，脑袋放在枕头边……',
  '!起床量体温！还有，把枕头边的脑袋戴好！'],
 ['扎手的证人',9,20,'lamp',
  '交出灯罩。我看见玻璃扎进你手里了。',
  '伤口自己会长好，我有一百条命！',
  '!先贴张符。现在可以乖乖拔刺了吗？'],
 ['兜圈子',11,21,'lamp',
  '我在第一条路等你。',
  '笨蛋，我在第四条路！等我往右一拐……',
  '?欢迎回来。你绕了一圈，正好走到我面前。'],
 ['两张脸',1,23,'lamp',
  '你昨晚在南瓜街，今天怎么比我们先到？',
  '老板当然有老板的捷径。',
  '?可昨晚挨了一锅的是左脸，你怎么捂着右脸？',
  '!少盯着我看！去第四条路，把灯全搬上船！'],
 ['港口有火',3,22,'mirror',
  '海里怎么有两个月亮？',
  '!船上那面大镜子照的。让开，别碰我的货！',
  '一着急就冒火。你这货舱里可全是木头啊。'],
 ['罐头船',4,14,'mirror',
  '上次是锅，这次又穿了什么？',
  '船壳。整船的铁皮都在我们身上！',
  '?你们拆了船壳，那谁去告诉船长？'],
 ['防空演习',7,16,'mirror',
  '大镜子上有我朋友的小芽印记。谁盖的章？',
  '去问开炮的！我只管扔传单！',
  '!行，我管把你拽下来。纸符去问开炮的。'],
 ['困意传染',5,19,'mirror',
  '港口停电了，你们还在加班？',
  '葵老板说，只要镜子运到城里，就给我们放假……',
  '?你先别睡！哪座城？'],
 ['过桥费',0,21,'mirror',
  '这座桥通往月蚀城，对吗？',
  '问路一颗脑袋，过桥两颗。中间那两条路还要加急费！',
  '!那我走水路。月潮来了，抓稳你的叶子！'],
 ['镜子里的王冠',11,23,'mirror',
  '镜子能把一盏灯照成两盏，也能照出两个你。',
  '!胡说！我这个才是真的！',
  '我还没问真假呢。',
  '?……把镜子推走！三路给我开道！'],
 ['四扇窗',1,15,'seal',
  '城门锁上了。锁孔长得像一颗小芽。',
  '刚刚有两个老板经过。一个说开门，一个说关门。',
  '那你们听谁的？',
  '!一人听一个，每次分成两瓣就好办啦！'],
 ['铁皮档案馆',4,17,'bill',
  '找到原件了！这张欠条背面还有字。',
  '!不准翻面！这是城里最重要的机密！',
  '?「本人豆丁，借南瓜街小卖部……半块年糕」？'],
 ['那半块年糕',0,22,'bill',
  '这确实是我盖的章。可是正面「出让月亮」是谁写的？',
  '葵老板说，纸不能浪费，反面也要用。',
  '!那行。请看我把两面一起撕了。'],
 ['逆风的传单',7,16,'seal',
  '把小芽印章还给我，我帮你把最后一趟传单发完。',
  '当真？你要发什么？',
  '!今晚月光免费。还有，过去收的脑袋一律退回！'],
 ['关灯之前',2,0,'seal',
  '门开了。你看，两边的王座上都坐着葵老板。',
  '?可我的腿开始抖了。',
  '那就站在我后面。我的米粒也在抖，正好抖到一起。',
  '!好。等这一波过去，请你吃年糕。'],
 ['两位独一无二',0,23,'double',
  '到底哪位买了月亮？',
  '!左边归我！',
  '?怎么右边那位也这么说？',
  '……我俩照镜子长大的，左右偶尔弄混。',
  '!那就两边一起守。今晚，谁也别想带走月亮！']
]
const storyEnd={
 6:['灯芯指路',0,1,'lamp',
   '他逃了。街灯抢回来一盏，可怎么点不亮？',
   '灯罩被拆走了。看，灯芯在往迷雾林那边歪。',
   '是风吹的吧？',
   '!我转了三圈。现在我晕了，灯芯还指着那边。'],
 12:['第二个倒影',1,11,'mirror',
   '灯罩装好了。可我明明只点了一盏灯，水面上怎么有两个倒影？',
   '港口那艘船在发光。甲板上有面镜子，大得能照下半座城。',
   '?等等，倒影里有朵花在冲我做鬼脸。'],
 18:['借来的月光',11,0,'seal',
   '镜框里藏着你的印章。那两朵葵用它在城里卖月亮。',
   '我只用它盖过一次章。是在小卖部……',
   '!想起来了？',
   '想起来了。我还欠着半块年糕。'],
 24:['今晚不打烊',0,12,'dawn',
   '四条街的灯都亮了。你这次来收什么？',
   '送东西。老板们在挨家挨户还脑袋，托我把这包年糕捎给你。',
   '?我只欠半块，怎么送来这么多？',
   '那两个家伙都说自己才是真老板。谁也不肯少赔一块。',
   '!那就把桌子搬到街上吧。给每人留个座，花盆也算。']
}
let storyState
function storyStart(n,ending,onDone){
 const clip=ending?storyEnd[n]:storyBook[n]
 if(!clip){onDone();return}
 storyState={n,ending,clip,onDone,line:0,cut:t,start:t,full:false}
 page='story'
}
function storyReplay(n,onDone){
 storyStart(n,false,()=>d.medals[n]&&storyEnd[n]?storyStart(n,true,onDone):onDone())
}
function storyDraw(){
 const s=storyState,[title,a,b,prop,...lines]=s.clip,side=s.line%2,id=side?b:a,
       dt=Math.max(0,t-s.cut),elapsed=Math.max(0,t-s.start),
       raw=lines[s.line],line=raw.replace(/^[!?]/,''),accent=id<12?mint:pink,
       total=lines.length,visible=s.full?line.length:Math.floor(dt*24),
       last=s.line===total-1,shake=raw[0]==='!'?Math.max(0,1-dt*3):0,
       enter=Math.pow(1-Math.min(1,elapsed*1.5),3)
 const jump=j=>{s.line=j;s.full=false;s.cut=t;if(!j)s.start=t}
 const finish=()=>{if(s!==storyState)return;storyState=null;s.onDone()}
 g.save()
 // Camera follows each speaking turn, then drifts gently.
 const pan=(side?1:-1)*(1-2*Math.exp(-dt*6))*(s.line?1:0)
 const zoom=1.08+.035*enter+.012*Math.cos(elapsed)
 g.translate(210+10*pan+4*shake*Math.sin(t*65),420+6*Math.cos(elapsed*.8))
 g.scale(zoom,zoom);g.translate(-210,-420)
 scenery(s.n)
 g.restore()
 box(0,0,420,840,0,'#100b2433')
 // Prop insert.
 local(210,220+5*Math.cos(2*t)-110*enter,1,Math.sin(t*1.7)*.08,()=>{
  dot(0,0,69,'#ffe38b18');dot(0,0,54,'#ffe38b1c')
  if(prop==='bill'){
   box(-36,-45,72,90,7,white,ink)
   for(let j=0;j<4;j++)box(-23,-30+12*j,j===3?26:46,4,2,'#99616b')
   dot(11,24,14,'#e25248');txt('欠',11,24,16,white)
  }else if(prop==='lamp'){
   box(-16,-51,32,25,13,ink);box(-32,-31,64,63,17,'#f09043',ink)
   box(-15,-31,30,63,13,gold);box(-26,-38,52,12,6,ink);box(-26,26,52,12,6,ink)
   dot(0,0,11,white)
  }else if(prop==='seal'){
   box(-25,-43,50,46,12,'#cb5349',ink);box(-40,-14,80,57,9,gold,ink)
   box(-3,9,6,23,3,ink);dot(-8,6,9,'#60a76a',ink);dot(8,3,10,mint,ink)
  }else{
   dot(0,0,48,prop==='dawn'?gold:'#d7b7ff',ink)
   dot(0,0,41,prop==='dawn'?white:'#6962a8')
   if(prop==='mirror'){dot(-11,-5,18,gold);dot(13,5,15,white)}
   if(prop==='double')drawPlant(11,0,5,.71,'idle',0)
  }
 })
 for(let j=0;j<26;j++){
  let v=(j*87+t*24)%480
  dot((j*113+10*Math.sin(t+j))%420,560-v,1+Math.sin(v/30),j%2?white:gold)
 }
 for(let j of [1-side,side]){
  const who=j?b:a,active=j===side,dir=j?-1:1,
        shock=active&&raw[0]==='?',p=Math.min(1,dt/.68),
        speak=active&&p<1&&raw[0]==='!',
        hop=active?Math.sin(p*Math.PI)*(shock?46:speak?26:13):0,
        x=(j?314:106)-dir*enter*142+dir*8*Math.sin(p*Math.PI),
        y=active?431:402
  g.save()
  if(!active)g.globalAlpha=.85
  local(x,y-hop,active?1.89+.08*Math.sin(p*Math.PI):1.45,dir*(active?.065:-.04),()=>{
   ;(who<12?drawZombie:drawPlant)(who%12,0,0,1,speak?'attack':shock?'hurt':'idle',p,1)
  })
  g.restore()
  if(active&&(speak||shock))local(x+dir*68,y-hop-94,1.2-p*.2,.14*dir,()=>{
   dot(0,0,15,accent,ink);txt(shock?'?':'!',0,0,23,ink)})
 }
 box(0,0,420,72,0,'#120e28da')
 txt('第 '+s.n+' 关   /   '+(s.ending?'尾声':'序幕'),96,39,17,white)
 btn(14,'跳过',finish,panel,307,98,40)
 box(101,88,218,43,20,'#120e28dd');txt(title,210,110,21,gold)
 box(14,539,392,205,24,'#19142ff5',ink)
 box(side?253:31,518,136,43,19,accent,ink)
 txt((id<12?Z:E)[id%12][0],side?321:99,540,20,ink)
 let rest=line,index=0
 for(let row=0;rest;row++){
  let len=17
  if(rest.length>len&&'。，？！、……」'.includes(rest[len]))len--
  if(rest.length>len&&rest.length<21)len=12
  const part=rest.slice(0,len)
  const shown=part.slice(0,Math.max(0,visible-index));txt(shown,210-10*(part.length-shown.length),601+row*34,20)
  rest=rest.slice(len);index+=len
 }
 for(let j=0;j<total;j++)dot(210+15*(j-(total-1)/2),717,4,j===s.line?accent:panel)
 const next=()=>visible<line.length?s.full=true:last?finish():jump(s.line+1)
 tap(0,72,420,678,next)
 btn(760,s.line?'上一句':'重播',()=>jump(Math.max(0,s.line-1)),panel,18,122,52)
 btn(760,visible<line.length?'显示全文':last?'继续':'下一句  ›',next,accent,150,252,52)
}
