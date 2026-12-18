// "The midnight post" — swung toy orchestra. Scores use sixteenth-note slots,
// melody pitches in MIDI, chord voicings written out to preserve voice leading.
const moonMusic=(()=>{
  const hall=[
    [38,53,57,60,64],[43,53,59,62,64],[36,52,55,59,62],[41,52,57,60,64],
    [35,50,53,57,62],[40,50,56,59,65],[33,48,52,55,59],[33,49,52,55,58]]
  const street=[
    [33,52,57,60,64],[41,53,57,60,64],[38,53,57,60,62],[40,52,56,59,62],
    [33,52,57,60,64],[36,52,55,59,64],[35,50,53,57,62],[40,50,56,59,64]]
  const eclipse=[
    [38,53,57,62,65],[39,55,58,62,67],[38,53,57,62,65],[33,52,55,58,61],
    [34,53,58,62,65],[31,50,55,58,62],[33,52,57,62,64],[33,52,55,58,61]]
  const tunes={
    home:[
      '0:69 3:72 6:76 10:74 12:72','0:71 5:67 8:69 10:71 12:74',
      '0:76 6:79 8:76 11:74 14:71','0:72 5:69 8:67 12:64',
      '0:65 3:69 6:74 10:77 12:74','0:71 4:68 6:71 8:74 12:77',
      '0:76 5:72 8:71 11:69','2:67 4:64 8:61 12:64 14:67'],
    play:[
      '0:69 2:72 5:76 8:81 11:76 14:72','0:69 4:65 7:69 10:72 14:76',
      '0:77 3:76 6:74 9:69 12:72 14:69','0:68 3:71 6:74 10:76 14:68',
      '0:69 2:72 5:76 8:79 11:76 14:72','0:71 3:72 6:67 10:64 12:67',
      '0:65 2:69 4:71 7:74 10:77 13:74','0:76 4:71 6:68 9:64 12:68 14:71'],
    boss:[
      '0:62 3:65 6:69 8:74 11:69 14:65','0:63 3:67 6:70 8:75 11:74 14:70',
      '0:69 2:74 4:77 7:76 10:74 13:69','0:73 3:70 6:67 10:64 14:61',
      '0:62 4:65 6:70 8:74 12:77','0:79 3:77 6:74 8:70 11:67 14:65',
      '0:64 2:69 4:74 6:76 8:81 11:76 14:74','0:73 4:70 7:67 10:64 12:61 14:57'],
    win:['0:69 2:72 4:76 6:79 8:81 12:84','0:83 2:79 4:76 8:81'],
    lose:['0:69 3:68 6:64 10:62','0:60 6:59 8:57']
  }
  const tempos={home:94,play:122,boss:142,win:126,lose:84,story:78,study:72,choose:98}
  function arrange(name){
    const calm=['study','story','choose'].includes(name), song=calm?'home':name
    const boss=song==='boss', fight=song==='play'||boss, end=['win','lose'].includes(song)
    const chords=boss?eclipse:fight?street:hall, tick=15/tempos[name], notes=[]
    const bars=end?2:16, score=tunes[song]
    for(let bar=0;bar<bars;bar++){
      const second=bar>=8,j=bar%8
      let chord=chords[j]
      if(end)chord=name==='lose'?(bar?street[0]:street[3]):(bar?[33,52,57,61,64]:street[5])
      const [root,...v]=chord
      function add(step,tone,n,vol,len,pan=0){
        const swing=step%2===1?(boss?.04:.17):0
        notes.push([(16*bar+step+swing)*tick,tone,n,vol,len,pan])
      }
      const phrase=score[j].split(' ').map(cell=>cell.split(':').map(Number))
      if(name!=='study'||j%2===0)phrase.forEach(([s,n],i)=>{
        let length=((phrase[i+1]||[16])[0]-s)*tick
        if(name==='study'&&i%2===1)return
        const lead=boss?'reed':fight?'pluck':second||name==='story'?'flute':'bell'
        add(s,lead,n,calm?.072:.115,Math.min(1.3,length+.1),-.09)
        if((second&&i===0)||end)add(s,'bell',n+12,.04,.78,.33)
        if(boss||fight&&second)add(s,'bass',n-12,.055,length,-.25)
      })
      if(end){
        for(const n of v)add(0,'flute',n,.045,1.2)
        add(0,'bass',root,.13,1)
        if(song==='win')for(let i=0;i<4;i++)add(8+i,'bell',v[i]+12,.052,.83,.4)
        continue
      }
      add(0,'bass',root,.125,calm?1.25:.55)
      add(8,'bass',j===7?root:root+7,.097,.52)
      if(fight){add(6,'bass',root+12,.095,.22);add(14,'bass',chords[(j+1)%8][0]+(j%2?1:-1),.1,.25)}
      for(let k=0;k<4;k++){
        if(!fight||k%2===0)add(k*4+(second?2:0),'harp',v[second?3-k:k],calm?.062:.049,.68,.47)
        if(name==='story')add(0,'flute',v[k],.028,1.65,k%2?.48:-.48)
        if(!calm)for(const s of (fight?[2,7,10,14]:[4,11]))add(s,boss?'reed':'pluck',v[k],boss?.031:.039,.155,-.45)
      }
      if(calm)continue
      for(const s of (boss?[0,3,6,8,11,14]:fight?[0,6,8,14]:[0,8]))add(s,'kick',36,.155,.22)
      for(const s of [4,12])add(s,'rim',60,fight?.086:.053,.14,.17)
      for(let s=0;s<16;s+=fight?2:4)add(s,'hat',66,s%4?.042:.027,.066,.53)
      if(fight&&j%4===3)for(let s=13;s<16;s++)add(s,'rim',64-s,.053,.115,-.27)
    }
    return {notes:notes.sort((a,b)=>a[0]-b[0]),duration:bars*16*tick,loop:!end}
  }
  // Deterministic voices shared by the Android mixer and the offline sampler.
  const rate=24000
  function synth(kind,midi,duration){
    const hz=440*Math.pow(2,(midi-69)/12), sin=Math.sin, tau=2*Math.PI
    const arr=new Float32Array(Math.ceil(rate*duration))
    let prev=0,seed=1837
    for(let i=0;i<arr.length;i++){
      const t=i/rate,p=tau*hz*t,a=t/duration
      let v=0,attack=.004
      switch(kind){
        case 'harp':v=(sin(p)+.21*sin(2*p)+.13*sin(3.01*p))*Math.exp(-6*a);break
        case 'bell':v=(.84*sin(p)+.21*sin(2.004*p)+.12*sin(3.99*p)*Math.exp(-20*t))*Math.exp(-3.6*a);break
        case 'flute':v=(sin(p+.087*sin(31*t))+.12*sin(2*p))*Math.exp(-1.7*a);attack=.058;break
        case 'reed':v=(sin(p+.42*sin(2*p))+.28*sin(2*p)+.1*sin(5*p))*Math.exp(-2.6*a);attack=.012;break
        case 'pluck':v=sin(p+1.28*Math.exp(-35*t)*sin(p*2))*Math.exp(-4*a);break
        case 'bass':v=(sin(p)+.36*sin(2*p)+.13*sin(3*p))*Math.exp(-3*a);break
        case 'kick':v=sin(tau*(49*t+2.8*(1-Math.exp(-44*t))))*Math.exp(-5*a);break
        case 'fall':v=sin(p*(1-.33*a))*Math.exp(-3*a);break
        case 'rise':v=sin(p*(1+.75*a)+.4*sin(4*p))*Math.exp(-2*a);break
        default:{
          seed=(Math.imul(seed,1664525)+1013904223)>>>0
          const r=seed/2147483648-1
          v=(kind==='hat'?(r-prev)*.65:.85*r+.63*sin(.39*p))*Math.exp(-5*a)
          prev=r
        }
      }
      arr[i]=v*Math.min(1,t/attack,(duration-t)/.05)
    }
    return arr
  }
  const cache=new Map(),scores={}
  let ctx,main,bus,track='',cursor=0,epoch=0,hidden=false
  function sound(bus,at,kind,n,vol,len,pan){
    let key=kind+':'+n+':'+len.toFixed(3),buf=cache.get(key)
    if(!buf){
      const wave=synth(kind,n,len)
      buf=ctx.createBuffer(1,wave.length,rate)
      buf.getChannelData(0).set(wave)
      if(cache.size>330)cache.delete(cache.keys().next().value)
      cache.set(key,buf)
    }
    let src=ctx.createBufferSource(),amp=ctx.createGain()
    src.buffer=buf;src.connect(amp);amp.gain.value=vol
    if(pan&&ctx.createStereoPanner){
      const side=ctx.createStereoPanner();side.pan.value=pan;amp.connect(side);side.connect(bus)
    }else amp.connect(bus)
    src.start(at)
  }
  function unlock(){
    const Audio=window.AudioContext||window.webkitAudioContext
    if(!Audio||document.hidden)return
    hidden=false
    if(!ctx){
      try{
        ctx=new Audio()
        main=ctx.createGain();main.gain.value=d.sound?.86:0
        main.connect(ctx.destination)
      }catch(e){ctx=null;return}
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{})
  }
  function suspend(){
    hidden=true
    if(ctx){main.gain.value=0;ctx.suspend().catch(()=>{})}
  }
  function state(){
    if(!d.sound||d.music===false||['pause','guide','quit'].includes(page))return ''
    if(page==='end'||page==='finish')return won?'win':'lose'
    if(page==='play'&&B&&B.go)return level%6===0?'boss':'play'
    if(['quiz','reverse','correction'].includes(page))return 'study'
    if(page==='choose')return 'choose'
    if(page==='story'||page==='cutscene')return 'story'
    return 'home'
  }
  function update(){
    if(!ctx||hidden||document.hidden||ctx.state!=='running')return
    const next=state(),now=ctx.currentTime
    main.gain.value=d.sound?.86:0
    if(track!==next){
      if(bus){
        const old=bus
        old.gain.setTargetAtTime(0,now,.045)
        setTimeout(()=>old.disconnect(),350)
      }
      track=next;cursor=0;epoch=now+.035;bus=null
      if(track){
        bus=ctx.createGain();bus.gain.value=.78;bus.connect(main)
        scores[track]=scores[track]||arrange(track)
      }
    }
    if(!track)return
    const s=scores[track]
    if(s.loop&&now-epoch>s.duration){epoch=now;cursor=0}
    while(epoch<now+.16){
      if(cursor===s.notes.length){
        if(!s.loop)return
        epoch+=s.duration;cursor=0
      }
      const [off,...voice]=s.notes[cursor]
      if(epoch+off>now+.16)return
      if(epoch+off>now-.035)sound(bus,Math.max(now,epoch+off),...voice)
      cursor++
    }
  }
  function effect(f){
    if(!ctx||hidden||!d.sound||d.effects===false)return
    const time=ctx.currentTime
    function hit(type,n,amp,len,dt=0){sound(main,time+dt,type,n,amp,len,0)}
    if(f===806)hit('rim',51,.075,.13)
    if(f===801)hit("pluck",65,.058,.085)
    if(f===802){hit("hat",42,.08,.095);hit("bell",82,.065,.17)}
    if(f===803){hit("kick",36,.21,.19);hit("rim",48,.095,.1)}
    if(f===804){hit("kick",40,.21,.22);hit("bell",89,.14,.26);hit("hat",60,.13,.14)}
    if(f===805){hit("rise",64,.12,.24);hit("bell",79,.16,.27,.12)}
    if(f===990)[72,76,79,84].forEach((n,j)=>hit('bell',n,.15,.6,j*.085))
    else if(f===235){hit('rise',49,.14,.64);hit('bell',81,.11,.64,.14)}
    else if(f===640){hit('pluck',61,.15,.15);hit('bell',73,.11,.28,.055)}
    else if(f===420)hit('harp',77,.13,.14)
    else if(f<200){hit('fall',f===160?64:48,.13,.32);hit('rim',60,.07,.12)}
  }
  return {unlock,suspend,update,effect,arrange,synth,rate}
})()
function musicUnlock(){moonMusic.unlock()}
function musicUpdate(){moonMusic.update()}
function musicSuspend(){moonMusic.suspend()}
function beep(f){moonMusic.effect(f)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)musicSuspend();else musicUnlock()})
