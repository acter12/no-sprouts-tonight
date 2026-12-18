let mover=null,benchOut=-1,benchIn=-1,briefBack='deck'
function moveUnit(l,r,toL,toR){
 if(!B||(!B.choice&&B.time<(B.moveReady||0))||toL<0||toL>3||toR<0||toR>4||l===toL&&r===toR)return false
 let u=B.units.find(v=>v.l===l&&v.r===r),other=B.units.find(v=>v.l===toL&&v.r===toR)
 if(!u)return false
 if(B.foes.some(e=>!e.fly&&e.l===toL&&A(e.y-(176+85*toR))<30)){say('目标格有敌人');return false}
 function put(v,col,row){v.l=col;v.r=row;v.y=176+85*row;flash(X(col),v.y,'换位',mint)}
 if(other&&B.foes.some(e=>!e.fly&&e.l===l&&A(e.y-u.y)<30)){say('原格有恶霸，不能交换');return false}
 put(u,toL,toR);if(other)put(other,l,r)
 if(B.go&&!B.choice){B.moveReady=B.time+6;B.moves=(B.moves||0)+1}
 beep(805);checkpoint();return true
}
function selectMove(){
 if(sel===-2){sel=deck[0];mover=null;return}
 if(B.moveReady>B.time)return say('调位冷却中')
 sel=-2;mover=null
}
function gridAction(l,r){
 if(sel===-3)return target8(l,r)
 if(sel!==-2)return plant(l,r)
 if(!mover||!B.units.includes(mover)){
 mover=B.units.find(v=>v.l===l&&v.r===r)
 if(!mover)say('先选中要移动的尸宝')
 return}
 if(mover.l===l&&mover.r===r){mover=null;return}
 if(moveUnit(mover.l,mover.r,l,r)){mover=null;sel=B.choice?-2:deck[0]}
}
function swapCard(oldId,newId){
 if(!B.choice||B.swapped===B.wave||!deck.includes(oldId)||!Z[newId]||deck.includes(newId)||B.trial===2&&newId===1)return false
 deck=deck.map(i=>i===oldId?newId:i);B.deck=deck.slice();B.swapped=B.wave
 sel=newId;mover=null;checkpoint();return true
}
function bench(){
 box(12,24,396,780,24,'#1a1537f5')
 txt('换一位援军',210,65,27,gold)
 txt('已种下的尸宝保留，换出的卡暂时不能升星',210,107,15,dim)
 txt('下一波  ·  '+waveHint(B.wave),210,147,16,mint)
 txt('①  选出一张手牌',210,196,17)
 function row(ids,y,on,chooseId){
 ids.forEach((i,j)=>{
 let x=24+j%3*126,top=y+Math.floor(j/3)*79
 let locked=B.trial===2&&i===1
 box(x,top,118,71,15,locked?ink:i===on?mint:panel)
 portrait(i,x+30,top+38,.48)
 txt(Z[i][0],x+80,top+24,16,i===on?ink:white)
 txt(locked?'禁用':B.stats[i].cost,x+80,top+48,15,i===on?ink:gold)
 tap(x,top,118,71,()=>{if(!locked)chooseId(i)})})}
 row(deck,220,benchOut,i=>benchOut=i)
 txt('②  选择援军',210,405,17)
 row(Z.map((_,i)=>i).filter(i=>!deck.includes(i)),434,benchIn,i=>benchIn=i)
 txt(benchIn<0?'每次波间可免费换一张卡':Z[benchIn][5],210,628,17,mint)
 btn(690,'取消',()=>page='choose',panel,28,120)
 btn(690,'确认换卡',()=>{if(swapCard(benchOut,benchIn)){page='choose';beep(990)}else say('分别选一张手牌和援军')},gold,162,229)
}
