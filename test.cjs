// Run from the repository root, after python3 assemble.py.
const assert=require("node:assert/strict")
const path=require("node:path")
const {execFileSync}=require("node:child_process")
const run=(file,args=[])=>execFileSync(process.execPath,[path.join(__dirname,file+".cjs"),...args],{
  encoding:"utf8",cwd:__dirname,maxBuffer:4*1024*1024
})
for(const test of ["check-words","integration","mechanics","mechanics8","manual8"]){
  process.stdout.write(run(test))
}
for(const [file,re] of [
  ['vanguard-final8',/^\d+\t\d+\t胜\t\d+\t(\d+)/gm],
  ['scout-final8',/^\d+\s+\d+\s+win\s+\d+\s+(\d+)/gm],
  ['arc-live8',/^胜 \d+秒 余命 (\d+)/gm]
]){
  const output=run(file)
  const wins=Array.from(output.matchAll(re),m=>Number(m[1]))
  assert.equal(wins.length,24,file+' did not complete 24 stages')
  console.log(file,wins.length+'/24',wins.reduce((n,i)=>n+i,0)+'/72')
}
