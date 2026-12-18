// Vocabulary IDs are local to each edition. Retain partial credit from the
// earlier bank without treating its IDs as attempts at unrelated new words.
const wordCount=words.length/2,bankId='postgrad-1200-v1'
if(d.bank!==bankId){
 d.bank=bankId
 d.done=Array.from({length:Math.min(9,d.done.length)},(_,j)=>-j-1)
 d.batch=null;d.errors={};d.cursor=0;d.due={}
 save()
}
const back=()=>page='home'
function shuffled(a){
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(R()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function study(){
 if(!d.batch||d.batch.n!==d.n){
  // Mix verbs, nouns and modifiers in the question queue. Choices are drawn
  // from a separate ten-word block of the same part of speech.
  const due=Object.keys(d.due).map(Number).filter(i=>d.due[i]<=d.n)
   .sort((a,b)=>d.due[a]-d.due[b]||d.errors[b]-d.errors[a])
  const ids=due.slice(0,Math.min(2,10-d.done.length))
  while(ids.length<10-d.done.length){
   let at=d.cursor++%wordCount,i=(at%3)*400+Math.floor(at/3)
   if(!ids.includes(i)&&!d.done.includes(i))ids.push(i)
  }
  d.batch={n:d.n,ids:shuffled(ids),seen:{},turn:Math.floor(R()*2)}
 }
 const b=d.batch
 idx=b.ids[0]
 if(!b.opts){
  b.rev=b.seen[idx]===undefined?!!(b.turn++%2):!b.seen[idx]
  const group=10*Math.floor(idx/10)
  const others=shuffled(Array.from({length:10},(_,j)=>group+j).filter(i=>i!==idx))
  b.opts=shuffled([idx,...others.slice(0,5)])
 }
 opts=b.opts
 page=b.rev?'reverse':'quiz'
 save()
}
let reviewUntil=0
function answer(i){
 if(!['quiz','reverse'].includes(page)||!opts.includes(i))return
 const b=d.batch
 if(i!==idx){
  d.errors[idx]=(d.errors[idx]||0)+1
  d.due[idx]=d.n+2
  b.seen[idx]=b.rev
  b.ids.push(b.ids.shift())
  wrong=i;b.opts=null;page='correction';reviewUntil=t+2.2
  save();beep(160);return
 }
 if(d.due[idx]<=d.n&&b.seen[idx]===undefined){
  if(--d.errors[idx]>0)d.due[idx]=d.n+4
  else {delete d.due[idx];delete d.errors[idx]}
 }
 b.ids.shift();b.opts=null;d.done.push(idx)
 if(d.done.length===10){
  d.gold+=10;town.dust+=2;d.n++;d.done=[];d.batch=null
  page='prize';beep(990);save()
 }else {beep(640);study()}
}
function lesson(){
 const corrected=page==='correction',rev=d.batch.rev
 hud()
 box(16,99,388,203,22,'#19142df4')
 txt('考研英语    /    '+(rev?'中译英':'英译中'),210,137,18,dim)
 label8(words[2*idx+Number(rev)],210,204,39,white,352)
 if(corrected)label8(words[2*idx+Number(!rev)],210,264,22,mint,345)
 else txt(idx<400?'动词':idx<800?'名词':idx<1150?'形容词':'副词',210,263,17,mint)
 for(let i=0;i<10;i++)box(23+38*i,319,32,6,3,d.done.length>i?mint:i===d.done.length?gold:panel)
 opts.forEach((id,j)=>{
  let y=346+63*j,c=corrected?(id===idx?mint:id===wrong?pink:panel):panel
  box(20,y+4,380,54,15,ink);box(20,y,380,54,15,c)
  dot(50,y+27,15,'#16112c87')
  txt('ABCDEF'[j],50,y+27,15,white)
  label8(words[2*id+Number(!rev)],220,y+27,21,c===panel?white:ink,296)
  if(!corrected)tap(20,y,380,54,()=>answer(id))
 })
 if(corrected){
  const remain=Math.max(0,reviewUntil-t)
  box(24,732,372*remain/2.2,4,2,mint)
  if(remain===0)study()
  else if(remain<1.94)tap(20,346,380,378,study)
 }
 btn(760,'返回营地',back,panel,25,152,49)
 txt('10 词   +10 金币',294,784,17,gold)
}
