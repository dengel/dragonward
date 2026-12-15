const saveKey='dragonward-v2'
const bests=levels.map(()=>0)
let resume=0
try{
 const save=JSON.parse(localStorage.getItem(saveKey))
 if(save){
   levels.forEach((_,i)=>{
     const score=save.bests?.[i]
     if(unlocked(i,bests)&&Number.isSafeInteger(score)&&score>0)bests[i]=score
   })
   if(Number.isInteger(save.level)&&levels[save.level]&&unlocked(save.level,bests))resume=save.level
 }
}catch{$('saveWarning').hidden=false}
function saveProgress(level){
 try{localStorage.setItem(saveKey,JSON.stringify({bests,level}))}
 catch{$('saveWarning').hidden=false}
}
function rating(i,moves){
 const n=stars(i,moves)
 return '★'.repeat(n)+'☆'.repeat(3-n)
}
function campaign(){
 $('route').replaceChildren()
 let total=0
 levels.forEach(({name},i)=>{
   const button=document.createElement('button')
   const locked=!unlocked(i,bests)
   total+=stars(i,bests[i])
   button.disabled=locked
   button.setAttribute('aria-current',String(i===state.index))
   button.title=locked?'Win '+levels[i-1].name+' to unlock':bests[i]?'Best: '+bests[i]+' moves':'Play '+name
   button.innerHTML='<b>'+(locked?'&#128274;':i+1)+'</b>'+name+'<span>'+(locked?'LOCKED':rating(i,bests[i]))+'</span>'
   button.onclick=()=>{if(touch.active)touch.close();if(i!==state.index){startLevel(i);map.scrollIntoView({block:'nearest'})}}
   $('route').append(button)
 })
 $('total').textContent=total+' / '+levels.length*3+' ★'
 const i=state.index
 $('best').textContent=rating(i,bests[i])+'  ·  '+(bests[i]?'Best in '+bests[i]+' moves':'No wins yet')
 $('targets').textContent='3★ ≤ '+targets[i][0]+' moves   ·   2★ ≤ '+targets[i][1]
}
const abilities={
 Lava:'Lava rises and falls every 5 steps. Orange crossings flood and erase walls. Stone bridges stay open.',
 Ghost:'The dragon vanishes for 3 of every 8 turns. Follow the glowing footprints.',
 Twins:'Both dragons move each turn. Trap one, then corner the other before either reaches the castle.',
 King:'Fire burns walls, ice freezes tiles and shadow can teleport. Step on each colored tower to disable its matching power.',
 Fire:'Burns the nearest exposed wall every 10 turns. Crystal walls resist fire.',
 Ice:'Freezes nearby tiles for 2 moves every 6 turns. Crystal walls resist ice.',
 Shadow:'Teleports once when blocked or on turn 10. Crystal walls repel landings nearby.'
}
function effects(){
 const s=state
 if(!s.kind)return
 const lines=[]
 if(s.event)lines.push(s.event)
 if(s.freeze)lines.push('Frozen ×'+s.freeze)
 if(s.haste)lines.push('Swift ×'+s.haste)
 if(!s.freeze&&!s.haste&&!s.outcome&&(s.moves-s.turns)%2){
   lines.push(s.pickups.has(s.items[0])?'Collect the hourglass to sync steps':'Collect lightning to sync steps')
 }
 if(s.shield)lines.push((s.kind==='Lava'?'Obsidian':'Crystal')+' ×'+s.shield)
 if(s.kind==='Lava')lines.push((s.high?'Lava falls in ':'Lava rises in ')+(5-s.moves%5))
 if(s.kind==='Ghost')lines.push(s.light?'Lantern ×'+s.light:hiddenGhost(s)?'Visible in '+(8-s.turns%8):'Vanishes in '+(5-s.turns%8))
 if(s.kind==='Twins'){
   const count=[s.dragon,s.twin].filter(d=>trapped(s,d)).length
   lines.push(count+' / 2 trapped')
   if(s.mirror)lines.push('Mirror ×'+s.mirror)
 }
 if(s.kind==='King'){
   lines.push(s.form+(s.lit.has(s.form)?' disabled':' active'),s.lit.size+' / 3 towers')
   const next=['Ice','Shadow','Fire'][Math.floor(Math.max(0,s.turns-1)/10)%3]
   lines.push(next+' in '+(11-((s.turns-1)%10+1)))
 }
 if(s.thaw)lines.push('Thaw in '+s.thaw)
 if(s.kind==='Fire')lines.push('Fire in '+(10-s.turns%10))
 if(s.kind==='Ice')lines.push('Ice in '+(6-s.turns%6))
 if(s.kind==='Shadow')lines.push(s.blink?'Jump in ≤ '+Math.max(1,10-s.turns):'Jump spent')
 $('effects').textContent=lines.join(' · ')
 for(const name of Object.keys(treasures)){
   const i=s.names.indexOf(name)
   $(name).hidden=i<0
   $(name).classList.toggle('spent',!s.pickups.has(s.items[i]))
 }
}
let state,hover,audio,enabled=true,timer,held
function note(frequency){
 if(!enabled||!window.AudioContext)return
 audio??=new AudioContext()
 const osc=audio.createOscillator(),gain=audio.createGain()
 osc.frequency.value=frequency
 osc.connect(gain).connect(audio.destination)
 gain.gain.setValueAtTime(.05,audio.currentTime)
 gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.2)
 osc.start();osc.stop(audio.currentTime+.21)
}
function stop(){clearTimeout(timer);held=null;touch.cancel()}
function update(){
 const won=state.outcome==='won'
 effects()
 $('moves').textContent=state.moves
 $('status').textContent=won?'Victory':state.outcome?'Defeat':state.blocked?'Path sealed':'Your move'
 $('block').classList.toggle('done',state.blocked)
 $('trap').classList.toggle('done',won)
 $('end').hidden=!state.outcome
 if(state.outcome){
 stop()
 const last=state.index===levels.length-1
 if(won){
   record(bests,state)
   campaign()
   saveProgress(last?state.index:state.index+1)
 }
 $('result').textContent=won?(bests.every(Boolean)?'Kingdom saved!':'Princess saved!'):'Castle breached!'
 $('again').textContent=!won?'Try again':last?'Back to Level 1':'Next level →'
 $('reason').textContent=won?rating(state.index,state.moves)+' · '+state.moves+' moves\n'+(last?'Final dragon defeated!':'Up next · '+levels[state.index+1].name):'The dragon reached the princess.'
 note(won?880:120)
 }
 touch.refresh()
 draw(state,performance.now(),hover)
}
function startLevel(index){
 stop()
 hover=null
 state=create(index)
 $('chapter').textContent='Level '+(index+1)+' / '+levels.length
 $('level').textContent=state.name
 document.body.classList.toggle('advanced',!!state.kind)
 $('challenge').hidden=$('loot').hidden=!state.kind
 $('goal').textContent=state.kind==='Twins'?'Trap both dragons':'Trap the dragon'
 $('enemy').textContent=({King:'Dragon King',Twins:'Twin Dragons'})[state.kind]||state.kind+' Dragon'
 $('ability').textContent=abilities[state.kind]||''
 $('help').textContent=state.kind?'Use arrows, WASD or click to move. Step on items to activate them. Restart to shuffle their locations.':'Move with the keys or click a tile. The dragon takes one step for each of yours.'
 $('terrainHelp').hidden=index===0
 if(index>0){
   const labels={lake:'lakes',mountain:'mountains',river:'rivers',forest:'forests',lava:'lava'}
   const names=Object.keys(labels).filter(key=>state.tiles[key].size).map(key=>labels[key])
   const landscape=names.slice(0,-1).join(', ')+' and '+names.at(-1)
   const tip=landscape[0].toUpperCase()+landscape.slice(1)+' block both sides.'+
     (state.bridges.length?' Cross a bridge to leave a wall on it.':'')
   $('terrainHelp').textContent=tip
   $('help').textContent+=' '+tip
 }
 icon('#trap canvas',()=>{
   c.resetTransform()
   c.clearRect(0,0,32,32)
   c.scale(.65,.65)
   dragon(24,28,state.kind)
   c.resetTransform()
 })
 campaign()
 saveProgress(index)
 paintGround(state)
 update()
}
function restart(){startLevel(state.index)}
function move(p){
 if(!step(state,p))return false
 if(!state.outcome)note(320+state.moves%4*40)
 update();return true
}
function directions(n){return {arrowleft:-1,a:-1,arrowright:1,d:1,arrowup:-n,w:-n,arrowdown:n,s:n}}
window.onkeydown=e=>{
 const key=e.key.toLowerCase(),keys=directions(state.size)
 if($('sheet').open||e.metaKey||e.ctrlKey||e.altKey)return
 if(key==='r')return restart()
 if(!Object.hasOwn(keys,key))return
 e.preventDefault()
 if(e.repeat)return
 stop();held=key
 function walk(delay){
 if(move(state.hero+keys[key])&&!state.outcome)timer=setTimeout(()=>walk(160),delay)
 }
 walk(280)
}
window.onkeyup=e=>{if(e.key.toLowerCase()===held)stop()}
window.onblur=stop
function tile(e){
 const n=state.size,b=map.getBoundingClientRect(),a=Math.floor((e.clientX-b.left)*(n+1)/b.width-.5),d=Math.floor((e.clientY-b.top)*(n+1)/b.height-.5)
 return Math.min(a,d)>=0&&Math.max(a,d)<n?a+d*n:null
}
map.onpointermove=e=>{if(!touch.active)hover=tile(e)}
map.onpointerleave=()=>hover=null
map.onclick=e=>{
 if(touch.active)return
 stop()
 const {obstacles,home,routes}=state
 const target=tile(e)
 if(target===null||obstacles.has(target)||(!state.haste&&state.ice.has(target)))return
 function walk(){
 if(obstacles.has(target)||target===state.twin||target===state.dragon||(!state.haste&&state.ice.has(target)))return
 const q=routes(target,new Set([home,state.dragon,state.twin,...(state.haste?[]:state.ice)])).get(state.hero)
 if(q!=null&&move(q)&&!state.outcome&&q!==target)timer=setTimeout(walk,160)
 }
 if(target!==home&&target!==state.dragon)walk()
}
$('reset').onclick=restart
$('again').onclick=()=>{
 if(state.outcome==='won')startLevel((state.index+1)%levels.length)
 else restart()
}
$('sound').onclick=()=>{$('sound').setAttribute('aria-pressed',enabled=!enabled);note(550)}
const touch=touchControls()
startLevel(resume)
setInterval(()=>draw(state,performance.now(),hover),80)
