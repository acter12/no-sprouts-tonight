// Check every built-in question, both directions, review, and V7 migration.
const assert=require("node:assert/strict")
const fs=require("node:fs")
const vm=require("node:vm")
const files=["verbs","nouns","adjectives"]
const rows=files.flatMap(part=>{
  const table=fs.readFileSync(__dirname+"/words-"+part+".tsv","utf8").trim().split("\n").map(r=>r.split("\t"))
  assert.equal(table.length,400)
  for(const row of table){
    assert.equal(row.length,2)
    assert.match(row[0],/^[a-z]+$/)
    assert.match(row[1],/^[\p{Script=Han}、]{2,9}$/u)
  }
  return table
})
assert.equal(new Set(rows.map(v=>v[0])).size,1200)
assert.equal(new Set(rows.map(v=>v[1])).size,1200)
const source=fs.readFileSync(__dirname+"/assets/index.html","utf8").split("<script>")[1].split("</script>")[0]
const noop=()=>{}
function boot(store={}){
  const labels=[],ctx=new Proxy({
    fillText:s=>labels.push(String(s)),measureText:s=>({width:s.length*22})
  },{get:(obj,key)=>obj[key]??noop})
  const env=vm.createContext({document:{querySelector:()=>({getContext:()=>ctx}),addEventListener:noop},localStorage:store,window:{},requestAnimationFrame:noop})
  return vm.runInContext(source+'\n;({study,answer,d,get i(){return idx},get opts(){return opts},get rev(){return page==="reverse"},get page(){return page},get words(){return words},lesson})',env)
}
const store={}
let g=boot(store)
assert.deepEqual(Array.from(g.words),rows.flat())
const used=new Set()
for(let n=0;n<120;n++){
  g.study()
  let reversed=0
  for(let j=0;j<10;j++){
    assert.ok(!used.has(g.i))
    used.add(g.i)
    assert.equal(new Set(g.opts).size,6)
    assert.ok(g.opts.includes(g.i))
    for(const v of g.opts) assert.equal(Math.floor(v/10),Math.floor(g.i/10))
    if(g.rev)reversed++
    if(j===4&&n===0){
      const before=[g.i,g.rev,...g.opts]
      g=boot(store);g.study()
      assert.deepEqual([g.i,g.rev,...g.opts],before)
    }
    g.lesson()
    assert.equal(g.d.gold,10*n)
    g.answer(g.i)
  }
  assert.equal(reversed,5)
  assert.equal(g.d.gold,(n+1)*10)
  assert.equal(g.page,'prize')
  g.answer(g.i)
  assert.equal(g.d.gold,(n+1)*10)
}
assert.equal(used.size,1200)
g.study();assert.ok(g.i>=0&&g.i<1200)
const legacy={moon:JSON.stringify({n:9,gold:40,done:[64,66,67],batch:{n:9,ids:[64,66,67]},errors:{67:2},open:8,medals:{1:3}})}
g=boot(legacy)
g.study()
assert.equal(g.d.done.length,3)
assert.equal(g.d.batch.ids.length,7)
assert.equal(g.d.open,8)
assert.equal(g.d.gold,40)
const missed=g.i,rev=g.rev
g.answer(g.opts.find(i=>i!==g.i))
assert.equal(g.page,'correction')
assert.equal(g.d.done.length,3)
g=boot(legacy);g.study()
for(let i=0;i<6;i++){
  assert.notEqual(g.i,missed)
  g.answer(g.i)
}
assert.equal(g.d.gold,40)
assert.equal(g.i,missed)
assert.notEqual(g.rev,rev)
g.answer(g.i)
assert.equal(g.d.gold,50)
g.study()
for(let i=0;i<10;i++){
  assert.notEqual(g.i,missed)
  g.answer(g.i)
}
g.study()
assert.ok(g.d.batch.ids.includes(missed))
for(let i=0;i<10;i++)g.answer(g.i)
assert.equal(g.d.errors[missed],undefined)
console.log('1200 unique words, 120 mixed rounds, six choices, retries, review and migration passed')
