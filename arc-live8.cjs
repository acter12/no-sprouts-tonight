// Run from the candidate directory containing assets/index.html with node arc-live8.cjs [number of stages] [--verbose].
// All saves are in memory. This replays the final strategy on a clean profile.
// Paper talismans handle ground abilities. Use a magnet or ice plus lightning for air defense.
const fs=require("node:fs"),vm=require("node:vm");
const source=fs.readFileSync("assets/index.html","utf8").match(/<script\b[^>]*>([\s\S]*?)<\/script>/i)?.[1];
const words8=[];
function log(...v){const line=v.map(e=>typeof e==='object'?JSON.stringify(e):String(e)).join(" ");console.log(line)}
const noop=()=>{};
const stub=new Proxy({},{get:(o,k)=>o[k]??noop});
const context=new Proxy({fillText:(text,x,y)=>words8.push([String(text),Math.round(x),Math.round(y)]),measureText:t=>({width:String(t).length*10}),createLinearGradient:()=>stub,createRadialGradient:()=>stub},{get:(o,k)=>o[k]??noop});
const canvas=new Proxy({style:{},width:390,height:844,getContext:()=>context,getBoundingClientRect:()=>({x:0,y:0,left:0,top:0,width:390,height:844})},{get:(o,k)=>o[k]??noop});
let db={};const env={console,log,words8,document:{getElementById:()=>canvas,querySelector:()=>canvas,createElement:()=>canvas,addEventListener:noop,body:canvas,documentElement:canvas},localStorage:{getItem:k=>db[k]||null,setItem:(k,val)=>db[k]=val},Image:class {},navigator:{},requestAnimationFrame:noop,addEventListener:noop,setTimeout:noop,clearTimeout:noop,innerWidth:390,innerHeight:844,devicePixelRatio:1,performance:{now:()=>Date.now()}};
env.window=env;env.opt={n:Number(process.argv[2])||24,verbose:process.argv.includes("--verbose"),current:1};vm.createContext(env);
function exec(s){return vm.runInContext(s,env,{timeout:30000})}
function main(){
const lanes=[0,1,2,3],name=i=>Z[i][6],cm=(l,r)=>''+(l+1)+(r+1);
const total=a=>a.reduce((s,t)=>s+t,0), order=(arr,score)=>arr.slice().sort((a,b)=>score(b)-score(a));
const ui=fn=>{words8.length=0;buttons=[];fn(0);return words8.map(t=>t[0])}
function ready(n){
    study()
    for(let k=0;k<10;k++){answer(idx)}
    enterStage(n)
    if(page==='story'){ui(storyDraw);buttons[0].fn()}
}
function play(n){
    if(page!=='deck') throw Error('unexpected page '+page)
    const enemies=roster(), reports=[0,1,2].map(w=>({wave:intel8(w),weather:climate8(w)}))
    log('关',n,ui(prep)[0],reports.map(t=>t.weather.name),enemies.map(i=>E[i][0]))
    if(opt.verbose)log(reports.map(t=>[t.wave.map(e=>E[e.i][0].slice(0,1)+(e.l+1)+'@'+Math.round(e.at)),t.weather.text]))
    const air=enemies.includes(4), armored=enemies.includes(2), mixed=air&&armored
    const fog=reports.some(w=>w.weather.name==="浓雾")
    const tunnel=reports[0].weather.name==="地道"
    const siege=enemies.includes(5)&&fog
    const bites=enemies.some(i=>[6,7,8,9,10].includes(i))
    const swarm=armored&&air&&bites
    const sustain=(armored||siege)&&enemies.includes(8)&&!air
    const heavy=armored&&siege||sustain
    const wild=bites&&!air&&!armored&&!siege
    const wingRush=air&&bites&&!armored
    deck=[1,wingRush||heavy||swarm?9:11,8,swarm?7:3,wild?9:wingRush?10:4,swarm?10:air?7:bites?10:2]
    log("选牌",deck.map(i=>Z[i][0]))
    start()
    const badges=[],actions=[],checks=[]
    const unit=(l,r)=>B.units.find(u=>u.l===l&&u.r===r)
    const rank=(i,l)=>total(B.units.filter(u=>u.i===i&&(l===undefined||u.l===l)).map(u=>u.rank))
    const boardText=()=>[0,1,2,3,4].map(r=>lanes.map(l=>{const u=unit(l,r);return u?name(u.i)+u.rank:'..'}).join('')).join('/')
    const threats=()=>order(B.foes,f=>f.y).map(f=>E[f.i][0].slice(0,1)+(f.l+1)+'@'+Math.round(f.y)+'*'+Math.round(f.hp)).join(' ')
    const snapshot=()=>[Math.round(B.time),B.wave+1,B.life,Math.floor(B.sun),boardText(),threats()]
    let last=-1
    const record=s=>{
        if(B.time>0&&B.time-last<.8)throw Error("action interval too short")
        last=B.time
        actions.push(Math.round(B.time)+s)
    }
    function put(i,l,r){
        if(!deck.includes(i)||B.sun<Z[i][1]||B.cool[i]>.001)return false
        let u=unit(l,r)
        if(u&&(u.i!==i||u.rank>=3))return false
        let prev=B.sun
        sel=i;plant(l,r)
        if(B.sun===prev)return false
        record(name(i)+cm(l,r))
        return true
    }
    const density=w=>lanes.map(l=>total(reports[w].wave.filter(e=>e.l===l).map(e=>E[e.i][1])))
    const low=order(lanes,l=>-density(0)[l])[0],ranked=order(lanes,l=>density(0)[l]);
    // The opening uses only the three reports available on the card selection page.
    const sky=reports[0].wave.filter(e=>e.i===4)
    const wings=[...new Set(sky.map(e=>e.l))]
    const tin=reports[0].wave.filter(e=>e.i===2)
    if((tunnel||wild&&fog)&&!air&&!armored){
        put(11,low,4)
    }else if(siege&&!air&&!armored){
        const clustered=order([1,2],l=>total(reports[0].wave.filter(e=>Math.abs(e.l-l)<=1&&e.at<10).map(e=>E[e.i][1])))[0]
        put(4,clustered,4)
    }else if(bites&&!air&&!armored){
        for(let l of ranked.slice(0,fog?1:2))put(8,l,fog?3:4)
    }else if(armored&&tin.some(e=>e.at<7)){
        put(4,tin[0].l,swarm?3:4)
        if(!swarm&&air&&wings.length)put(7,wings[0],4)
    }else if(air&&sky.some(e=>e.at<8)){
        for(let l of wings.slice(0,wingRush?1:2))put(7,l,3)
    }else put(11,low,4)
    for(let l of ranked)if(l!==low&&B.sun>=40)put(1,l,4)
    if(air&&(swarm||wingRush||wings.length===1)&&B.sun>=40)put(1,low,4)
    B.go=true
    let focus=-20, waveTime=0
    function act(){
        const cur=B.wave, foes=B.foes, now=B.time
        const upcoming=reports[cur].wave.filter(e=>e.at>now-waveTime&&e.at<now-waveTime+6)
        const laneScore=lanes.map(l=>total(foes.filter(f=>f.l===l).map(f=>f.hp*(.5+f.y/230)))+total(upcoming.filter(e=>e.l===l).map(e=>E[e.i][1]*.38))+density(cur)[l]*.04)
        const risk=l=>laneScore[l]/(1+.8*rank(3,l)+1.1*rank(8,l)+.7*rank(4,l))
        let danger=order(lanes,risk)
        let striker=order(B.units.filter(u=>u.i===11),u=>u.rank)[0]
        const flying=order(lanes.filter(l=>foes.some(f=>f.i===4&&f.l===l)||upcoming.some(e=>e.i===4&&e.l===l)),risk)
        let front=order(foes,f=>f.y)[0]
        if(B.pulse<=0&&front&&(front.y>334||foes.length>=5||(foes.length>=3&&front.y>(swarm?168:183)))){pulse();record('潮');return}
        if((!B.rallyReady||B.rallyReady<=now)&&foes.length>0){
            let choice=order(lanes,l=>rank(11,l)*3+Math.min(16,laneScore[l]/65)*(rank(3,l)+rank(8,l)+rank(4,l)+rank(7,l)))[0]
            if(striker||foes.length>=2){rally(choice);record('号'+(choice+1));return}
        }
        const spread=l=>[3,2,4,1].filter(r=>!unit(l,r))
        if(swarm&&cur===2){
            let bosses=order(foes.filter(f=>f.i===11),f=>f.y)
            for(let f of bosses){
                let l=f.l
                const r=[2,3,4].find(r=>!unit(l,r)&&(176+85*r)>f.y-30)
                if(r&&!rank(2,l)&&put(2,l,r))return
            }
            for(let f of bosses){
                let shield=B.units.find(u=>u.i===2&&u.l===f.l)
                if(shield&&shield.rank<3&&f.y>250&&put(2,f.l,shield.r))return
            }
        }
        if(bites&&deck.includes(10)&&(!swarm||cur>0||front?.y>280)){
            const bombs=foes.filter(f=>f.y>=115&&f.y<530)
            const targets=order(bombs,f=>total(bombs.filter(t=>Math.abs(t.l-f.l)<=1&&Math.abs(f.y-t.y)<90).map(t=>Math.min(170,t.hp)))+f.y*.35)
            if(targets.length){
                let big=targets[0],hits=bombs.filter(t=>Math.abs(t.l-big.l)<=1&&Math.abs(big.y-t.y)<90)
                if(hits.length>=3||(hits.length>1&&big.y>235)||big.y>(tunnel?285:365)){
                    if(put(10,big.l,Math.min(4,Math.max(0,Math.round((big.y-150)/85)))))return
                }
            }
        }
        if(swarm){
            let home=l=>[3,2,4,1].find(r=>!unit(l,r))
            if(cur===0&&rank(4)===1&&(!B.moveReady||B.moveReady<=now)){
                let p=B.units.find(u=>u.i===4)
                if((p.l===0||p.l===3)&&!foes.some(f=>f.l===p.l&&f.i===2)){
                    let l=p.l===0?1:2
                    if(!unit(l,3)){moveUnit(p.l,p.r,l,3);record('移爆'+cm(l,3));return}
                }
            }
            for(let l of flying){
                if(!rank(7,l)&&home(l)!==undefined&&put(7,l,((l===1||l===2)&&!unit(l,2))?2:home(l)))return
            }
            for(let l of order([1,2],l=>laneScore[l])){
                if(!rank(4,l)&&home(l)!==undefined){
                    if(put(4,l,home(l)))return
                    if(B.sun<110)return
                }
            }
            for(let l of danger){
                if(!rank(7,l)&&home(l)!==undefined&&put(7,l,home(l)))return
            }
            for(let l of danger){
                if(rank(4,l)===1){
                    let u=B.units.find(u=>u.i===4&&u.l===l)
                    if(put(4,l,u.r))return
                }
                if(cur===2&&foes.some(f=>f.i===11&&f.l===l)&&!rank(9,l)&&home(l)!==undefined&&put(9,l,home(l)))return
            }
            if(cur===2){
                for(let l of danger){
                    let active=B.units.find(u=>u.i===7&&u.l===l)
                    if(active&&active.rank<3&&rank(2,l)&&put(7,l,active.r))return
                }
                return
            }
            if(rank(4)<4||B.sun<110)return
        }
        if(sustain||wingRush||wild||heavy&&rank(4)>=2){
            for(let l of danger){
                let f=foes.find(g=>g.l===l&&[3,5,6,7,8,9,10,11].includes(g.i))
                if(f&&!rank(9,l)&&spread(l).length&&f.y<(siege?303:405)&&put(9,l,spread(l)[0]))return
            }
        }
        if(air){
            let safeMag=B.units.find(u=>u.i===7&&!flying.includes(u.l))
            if(safeMag&&(!B.moveReady||B.moveReady<=now)){
                for(let l of flying)if(!rank(7,l)&&spread(l).length){
                    let r=spread(l)[0];moveUnit(safeMag.l,safeMag.r,l,r)
                    if(unit(l,r)?.i===7){record('移磁'+cm(l,r));return}
                }
            }
        }
        if(mixed&&!swarm){
            let tin=order(foes.filter(f=>f.i===2),f=>f.y)
            if(tin.length>0&&rank(1)>=1&&cur===0){
                let victim=tin.find(f=>!rank(4,f.l)&&f.y>130)
                if(victim&&spread(victim.l).length){
                    if(put(4,victim.l,spread(victim.l)[0]))return
                    if(victim.y>170)return
                }
            }
            if(cur===0&&rank(1)>=2){
                for(let l of danger){
                    if(laneScore[l]>50&&!rank(7,l)&&!rank(4,l)&&!rank(3,l)&&spread(l).length){
                        if(put(7,l,spread(l)[0]))return
                        if(!B.cool[7])return
                    }
                }
            }
        }
        if(air&&!swarm){
            if(armored&&rank(1)<1&&!B.wave)for(let l of ranked)if(!unit(l,4)&&put(1,l,4))return
            for(let l of flying){
                if(!rank(7,l)&&!(rank(8,l)&&rank(3,l))&&spread(l).length){
                    if(put(7,l,spread(l)[0]))return
                    if(foes.some(f=>f.i===4&&f.l===l&&f.y>140)&&B.sun<90)return
                }
            }
        }
        if(cur===0&&rank(1)<(armored?2:3)&&(!front||front.y<280)){
            for(let l of danger.slice().reverse())if(!unit(l,4)&&put(1,l,4))return
        }
        if(front&&front.y>310&&front.y<410&&front.i!==4&&!rank(2,front.l)&&put(2,front.l,Math.ceil((front.y-160)/85)))return
        const armor=order(foes.filter(f=>f.i===2||f.i===5),f=>f.y)
        if(swarm&&rank(4)<(cur===0?3:5)){
            let q=danger.find(l=>!rank(4,l)&&spread(l).length)
            if(q!==undefined){if(put(4,q,spread(q)[0]))return;if(B.sun<110)return}
        }
        if((siege||sustain)&&!wingRush&&rank(4)<(heavy&&cur?4:2)){
            let empty=order(danger,l=>rank(4,l)?-1:laneScore[l]+.6*(laneScore[l-1]||0)+.6*(laneScore[l+1]||0))[0]
            if(put(4,empty,spread(empty)[0]??3))return
            if(B.sun<110)return
        }
        if(armor.length>0&&(!bites||armored)){
            for(let a of armor){
                let l=a.l
                if(!rank(4,l)&&!rank(4,l-1)&&!rank(4,l+1)&&spread(l).length){
                    if(put(4,l,spread(l)[0]))return
                    if(a.y>200)return
                }
            }
        }
        if(!mixed&&!siege&&(!bites||fog)&&cur===0&&rank(1)<4&&(!front||front.y<280)&&!unit(low,3)&&put(1,low,3))return
        const l=danger[0]
        if(!striker&&(!bites||rank(8)>=3)&&put(11,low,4))return
        if(!swarm&&!wingRush&&air&&front&&front.y>250&&front.y<360&&front.i!==4&&!rank(3,front.l)&&put(3,front.l,spread(front.l)[0]??2))return
        if(front&&front.i!==2&&front.y>260&&front.hp>75&&now-focus>5){target8(front.l,Math.max(0,Math.round((front.y-176)/85)));focus=now;record('集'+(1+front.l));return}
        const need=l=>!rank(3,l)&&!rank(8,l)
        if(need(l)&&bites&&laneScore[l]>65){if(put(8,l,spread(l)[0]??2))return;if(B.sun<115)return}
        if(need(l)&&put(3,l,spread(l)[0]??2)) return
        if(!rank(8,l)&&put(8,l,spread(l)[0]??2))return
        if(!rank(3,l)&&put(3,l,spread(l)[0]??2))return
        if(striker&&striker.rank<3&&rank(8)>0&&rank(3)>1&&put(11,striker.l,striker.r))return
        for(let v of danger){
            if(need(v)&&put(3,v,spread(v)[0]??2))return
            if(!rank(8,v)&&B.sun>=115&&put(8,v,spread(v)[0]??2))return
        }
        if(B.sun>=115){
            for(let v of danger)for(let i of [8,3,4]){
                let old=B.units.find(u=>u.i===i&&u.l===v)
                if(old&&put(i,v,old.r))return
            }
        }
    }
    // Finish the same one-second interval after a paused charm choice.
    for(let t=0;t<250&&page==='play';t++){
        let life=B.life
        if(t!==0)act()
        let steps=0
        for(;steps<20&&page==='play';steps++){tick(.05);fx=[]}
        if(t%5===0||life!==B.life||page!=='play')checks.push(snapshot())
        if(page==='choose'){
            waveTime=B.time
            if(swarm&&B.wave===2){
                swapCard(9,2)
                log("波间换牌",deck.map(i=>Z[i][0]))
            }
            let list=ui(choose)
            const options=[0,1,2].map(i=>list[4+i*2])
            const priority=(air||heavy)&&!swarm&&bites&&B.wave===2?['霜花沙漏','猎手勋章']:mixed&&!swarm?['金蟾钱袋','月牙弹匣','霜花沙漏','猎手勋章']:['月牙弹匣','金蟾钱袋','猎手勋章','霜花沙漏']
            let pick=order([0,1,2],i=>priority.includes(options[i])?10-priority.indexOf(options[i]):0)[0]
            if(opt.verbose)log('护符',list.slice(4,10))
            badges.push(options[pick])
            buttons[pick].fn()
            for(;steps<20&&page==='play';steps++){tick(.05);fx=[]}
        }
    }
    if(page!=='finish')throw Error('unexpected '+page)
    let win=B.life>0
    if(!win||opt.verbose){for(let c of checks)log(...c);log(ui(dialog))}
    log("操作",...actions)
    log(win?'胜':'败',Math.round(B.time)+'秒','余命',B.life,badges,boardText())
    return win
}
for(;opt.current<=opt.n;){
    ready(opt.current)
    if(!play(opt.current))throw Error("stopped on stage "+opt.current)
    opt.current++

}
}
exec(source)
exec("("+main.toString()+")()")
