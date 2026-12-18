const assert=require('assert'),localStorage={},window={},requestAnimationFrame=()=>{},document={addEventListener(){},querySelector:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})})})}
eval(require('fs').readFileSync('assets/index.html','utf8').split('<script>')[1].split('</script>')[0]+`
d.gold=100;deck=[0,1,2,3,4,5];start();sel=0;plant(0,3);B.go=true
spawn(0,0,190)
let z=B.units[0],enemy=B.foes[0],hp=enemy.hp
fire(z);assert.equal(enemy.hp,hp);B.time=.25;resolveHits(enemy);assert.equal(enemy.hp,hp-16)
rally(0);assert(rallied(0));rally(1);assert(!rallied(1));hold();start();assert(rallied(0))
land(enemy,{power:1,i:3});land(enemy,{power:5,i:4});assert.equal(B.links,1)
land(enemy,{power:1,i:9});land(enemy,{power:5,i:8});assert.equal(B.links,2)
town.xp.fill(18);town.dust=84;for(let i=0;i<12;i++){gift(i);gift(i);assert(town.gifts[i])}
assert.equal(town.dust,0);assert(!trained(1))
d.ticket=null;trial=3;start();assert(trained(1));assert.equal(B.life,1);B.go=true;B.queue=[];tick(.05)
assert.equal(town.dust,2);assert.equal(d.records['1-3'],1000)
start();B.go=true;B.queue=[];tick(.05);assert.equal(town.dust,2)
trial=2;deck=[0,2,3,4,5,6];start();sel=1;plant(0,0);assert.equal(B.units.length,0)
d.errors={239:2};d.due={239:23};d.n=24;study();assert(d.batch.ids.includes(239));assert.equal(new Set(d.batch.ids).size,10)
console.log('V5 timed hits, lane command, combos, gifts, trial rules, review queue OK')
`)
