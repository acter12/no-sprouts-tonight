// Each wave changes routes, never the victory conditions. Lane indices in the
// encounter file are human-readable, while combat uses 0…3 from left to right.
const climates8=[
 ['','',''],['','','W14'],['','G23','W14'],['','W23','G14'],['W14','G23','W23'],['W23','W14','F14'],
 ['','F14','F23'],['W23','G14','W14'],['','F14','F23'],['W14','F23','W23'],['W14','G13','W23'],['F14','W23','F14'],
 ['','T14','W23'],['G23','T34','F12'],['W23','F14','T23'],['F14','G23','T14'],['T14','W23','T23'],['W34','T12','G34'],
 ['T14','W23','F14'],['F23','T14','F14'],['W23','F14','T23'],['G23','W14','W23'],['T13','F23','W14'],['G14','T23','F14']
]
const climateBook={
 W:['顺风','恶霸移动加快 45%','#ffad75'],
 F:['浓雾','射程超过两格的攻击减伤 70%','#adbaff'],
 T:['地道','地面部队从第二排现身','#ff8d9a'],
 G:['月辉','守军行动速度提升 30%',mint]
}
function climate8(w){
 const str=climates8[level-1][w]
 if(!str)return {key:'',lanes:[],name:'晴夜',text:'道路畅通',tint:dim}
 const [name,text,tint]=climateBook[str[0]]
 const lanes=[...str.slice(1)].map(n=>trial===1?4-Number(n):Number(n)-1).sort()
 return {key:str[0],name,text,tint,lanes}
}
function climateLabel(w,short=false){
 let a=climate8(w)
 return (a.key?a.lanes.map(l=>l+1).join('、')+'路':'')+a.name+(short?'':'  ·  '+a.text)
}
function ground8(l){return B.field?.lanes.includes(l)?B.field.key:''}
function intel8(w){
 return battleQueue().filter(q=>q.w===w).map(({i,l,at})=>({i,l,at:+(at-w*(level===1?19:29)).toFixed(2)}))
}
function help8(u){
 return u.r>0&&u.i!==1&&u.i!==2&&B.units.some(a=>a.hp>0&&a.i===2&&a.l===u.l&&a.r===u.r-1)
}
function armor8(e){
 return !e.fly&&B.foes.find(v=>v.hp>0&&v!==e&&v.armor&&v.l===e.l&&v.y>=e.y&&v.y-e.y<138)
}
function healer8(e){
 return B.foes.find(v=>v.i===8&&v.hp>0&&v.seal<=0&&A(v.l-e.l)<=1&&A(v.y-e.y)<126)
}
function friends8(e){return B.foes.some(v=>v!==e&&v.hp>0&&v.l===e.l&&A(v.y-e.y)<110)}
function power8(e,h){
 let m=1
 if(ground8(e.l)==='F'&&h.origin!=null&&A(h.origin-e.y)>170){
  m*=.30
  if(!e.haze||B.time>=e.haze){e.haze=B.time+2;flash(X(e.l),Math.max(174,e.y),'雾隐',climateBook.F[2])}
 }
 if(armor8(e)&&![4,6,10].includes(h.i))m*=.35
 return m
}
function squad8(e,dt){
 if(B.time<105&&e.hp<e.max){
  const ally=healer8(e)
  if(ally){
    let amount=Math.min(e.max-e.hp,dt*(ally===e?13:10))
    e.hp+=amount;B.facts.heal+=amount
    if(!e.petal||e.petal<B.time){e.petal=B.time+1.2;flash(X(e.l),Math.max(174,e.y),'✚',mint)}
  }
 }
 if(e.i===9&&!e.changed&&e.y>216&&e.seal<=0){
  if(e.turn==null){
    let weight=l=>B.units.filter(u=>u.l===l&&u.hp>0&&u.y>=e.y).reduce((n,u)=>n+u.hp*.1+Z[u.i][3]*u.rank,0)
    let candidates=[e.l-1,e.l+1].filter(l=>l>=0&&l<4)
    e.turn=candidates.sort((a,b)=>weight(a)-weight(b))[0]
  }
  if(e.y>292){e.l=e.turn;e.changed=true;B.facts.theft++}
 }
}
function speed8(e){
 const wind=ground8(e.l)==='W'?1.45:1
 const rush=e.i===1&&friends8(e)?1.42:1
 return wind*rush
}
function hit8(e,target,n){
 B.tally[target.i][1]+=Math.min(target.hp,n);target.hp-=n;target.hit=.2
 flash(X(target.l),target.y,'−'+n,pink)
 if(target.hp<=0){
   B.facts.lost++
   if(e.i===6){e.hp=Math.min(e.max,e.hp+e.max*.32);flash(X(e.l),e.y,'吞噬',mint)}
   fx.push({dead:true,i:target.i,x:X(target.l),y:target.y,k:.68,ttl:.88})
   flash(X(target.l),target.y-25,'掉脑袋啦',pink);beep(115)
 }
}
function bite8(e,v,n){
 hit8(e,v,n)
 if(e.i===5&&e.seal<=0){
   for(let a of B.units)if(a!==v&&a.hp>0&&a.r===v.r&&A(a.l-v.l)===1){
     hit8(e,a,Math.ceil(n*.66));B.facts.splash++
   }
 }
 if(e.i===7&&e.seal<=0&&e.skill<=0){
   for(let a of B.units)if(a.hp>0&&A(a.r-v.r)+A(a.l-v.l)<=1){
     a.sleep=Math.max(a.sleep,4);B.facts.sleep++
   }
   e.skill=6
 }
}
function canStop(e){
 return B.units.some(u=>u.l===e.l&&u.y>=e.y&&(!e.fly||[7,9].includes(u.i)||u.i===8&&e.ice>0))
}
function target8(l,r,screenY){
 let y=screenY??176+85*r,list=B.foes.filter(e=>e.l===l&&e.hp>0&&A(Math.max(e.y,150)-y)<49)
 let v=list.sort((a,b)=>A(a.y-y)-A(b.y-y))[0]
 if(!v&&screenY!=null)return say('点选画面上的恶霸')
 B.aim=v&&v.id!==B.aim?v.id:null
 sel=deck[0];mover=null;checkpoint()
}
function evidence8(){
 const a=B.facts
 return [a.sleep&&'昏睡 '+a.sleep+' 次',a.splash&&'炮火溅射 '+a.splash+' 次',a.heal>1&&'敌方回血 '+Math.round(a.heal),a.theft&&'换路 '+a.theft+' 次'].filter(Boolean).slice(0,2).join('  ·  ')||'守军倒下 '+a.lost+' 次'
}
