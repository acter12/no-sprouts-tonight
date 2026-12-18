const assert=require('assert'),localStorage={moon:JSON.stringify({gold:20,n:4,done:[],open:7,medals:{1:2,2:3},sound:true})},window={},requestAnimationFrame=()=>{},document={addEventListener(){},querySelector:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){}})})})}
eval(require('fs').readFileSync('assets/index.html','utf8').split('<script>')[1].split('</script>')[0]+`
assert.equal(town.dust,13)
enterStage(1);draw(1000);assert.equal(page,'story');buttons[0].fn()
assert.equal(page,'deck');assert.equal(d.gold,20)
enterStage(1);assert.equal(page,'deck')
deck=[0,1,2,3,4,5];start();sel=0;plant(0,3);B.go=true;B.queue=[];tick(.05)
assert.equal(town.xp[0],3);assert.equal(town.dust,14)
specialize(0,1);assert.equal(training()[0].hp,117);assert.equal(town.dust,11)
start();assert.equal(B.stats[0].hp,117)
specialize(0,2);assert.equal(town.dust,11);assert.equal(training()[0].cost,55);assert.equal(B.stats[0].cost,60)
hold();start();assert.equal(d.gold,0)
assert.equal(JSON.parse(localStorage.moon).town.path[0],2)
for(let n=1;n<=24;n++){
 d.medals[n]=3;let done=false;storyReplay(n,()=>done=true)
 for(let k=0;!done&&k<25;k++){draw((n*50+k)*5000);buttons.at(-1).fn()}
 assert(done)}
console.log('migration, economy, progression, 24 story replays OK')
`)
