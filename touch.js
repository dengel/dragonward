// Touch mode submits individual moves to the same engine as desktop play.
function touchControls(){
 const auto=matchMedia('(pointer: coarse), (max-width: 820px) and (any-pointer: coarse)')
 const sheet=$('sheet'),mode=$('mode'),hand=$('hand')
 const desktopLabel=map.getAttribute('aria-label')
 let active=false,gesture=null,padPointer=null,drawing=false,walking=false
 let path=[],message='',restore=[]
 function refresh(){
   if(!active||!state)return
   $('stage').textContent=(state.index+1)+' · '+state.name
   $('steps').textContent=state.moves+(state.moves===1?' move':' moves')
   $('stars').textContent=rating(state.index,bests[state.index])
   $('go').disabled=!walking&&(!path.length||drawing)
   $('go').textContent=walking?'Stop':path.length?'Go · '+path.length:'Go'
   $('drawPath').setAttribute('aria-pressed',String(drawing))
   $('drawPath').querySelector('span').textContent=drawing?'Cancel':'Draw'
   const effect=state.kind?$('effects').textContent:''
   let hint=state.blocked?'Path sealed · Trap the dragon':effect||'Swipe to step or tap to preview'
   if(state.blocked&&effect)hint='Sealed · '+effect
   if(message)hint=message
   if(path.length)hint='Tap the destination again or press Go'
   if(drawing)hint=path.length?'Release to walk '+path.length+' steps':'Drag from the knight to draw a path'
   if(walking)hint='Walking · Tap anywhere to stop'
   if(state.outcome)hint=$('status').textContent
   if($('readout').textContent!==hint)$('readout').textContent=hint
 }
 function cancel(){
   gesture=padPointer=null
   walking=drawing=false
   path=[]
   message=''
   refresh()
 }
 function paint(){
   if(!path.length)return
   const points=[state.hero,...path]
   c.save()
   c.lineJoin='round'
   c.lineCap='round'
   c.beginPath()
   for(const p of points)c.lineTo(X(p),Y(p))
   for(const [color,w] of [['#332436',10],['#ffdf83',5]]){
     c.strokeStyle=color
     c.lineWidth=w
     c.stroke()
   }
   for(const p of path)rect(X(p)-4,Y(p)-4,8,8,'#fff8d2')
   const last=path.at(-1)
   c.strokeStyle='#fff5ab'
   c.lineWidth=3
   c.strokeRect(X(last)-12,Y(last)-12,24,24)
   c.restore()
 }
 function paintNow(){
   refresh()
   draw(state,performance.now(),null)
 }
 function blocked(){
   return new Set([state.home,state.dragon,state.twin,...(state.haste?[]:state.ice)])
 }
 function follow(){
   if(!path.length||state.outcome)return
   drawing=false
   walking=true
   function next(){
     // Never recalculate a confirmed route, even when the board changes.
     const p=path.shift()
     if(!move(p)){
       stop()
       message='Route blocked · Choose another step'
     }else if(path.length&&!state.outcome){
       timer=setTimeout(next,240)
     }else walking=false
     paintNow()
   }
   next()
 }
 function preview(p){
   if(p!=null&&p===path.at(-1))return follow()
   path=[]
   message=''
   const obstacles=blocked()
   if(p!=null&&p!==state.hero){
     if(!state.obstacles.has(p)&&!obstacles.has(p)){
       const route=state.routes(p,obstacles)
       for(let q=route.get(state.hero);q!=null;q=route.get(q))path.push(q)
     }
     if(!path.length)message='That tile is blocked'
   }
   paintNow()
 }
 function append(p){
   if(p===null)return
   const tail=path.at(-1)??state.hero
   if(p===tail)return
   if(path.length&&p===(path.at(-2)??state.hero))path.pop()
   else if(state.neighbors(tail).includes(p)&&!blocked().has(p))path.push(p)
 }
 function trace(e){
   // Sample the line between events so quick strokes cannot skip squares.
   const {x,y}=gesture
   const dx=e.clientX-x,dy=e.clientY-y
   const count=Math.ceil(Math.hypot(dx,dy)*(state.size+1)*3/map.getBoundingClientRect().width)
   for(let i=1;i<=count;i++)append(tile({clientX:x+dx*i/count,clientY:y+dy*i/count}))
   gesture.x=e.clientX
   gesture.y=e.clientY
   paintNow()
 }
 map.addEventListener('pointerdown',e=>{
   if(!active||state.outcome||!e.isPrimary||e.button!==0)return
   e.preventDefault()
   if(held||padPointer!=null)stop()
   map.setPointerCapture(e.pointerId)
   gesture={id:e.pointerId,x:e.clientX,y:e.clientY}
   if(drawing){
     const start=tile(e)
     if(start!==state.hero&&!state.neighbors(state.hero).includes(start)){
       gesture=null
       return
     }
     append(start)
   }
 })
 map.addEventListener('pointermove',e=>{
   if(drawing&&gesture?.id===e.pointerId)trace(e)
 })
 map.addEventListener('pointerup',e=>{
   if(gesture?.id!==e.pointerId)return
   const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
   const p=tile(e)
   if(drawing)trace(e)
   gesture=null
   if(drawing){
     if(p===null){stop();paintNow()}
     else if(path.length&&p===path.at(-1))follow()
     else{path=[];paintNow()}
   }else if(Math.max(Math.abs(dx),Math.abs(dy))>=14){
     stop()
     const delta=Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*state.size
     if(!move(state.hero+delta)){message='That step is blocked';paintNow()}
   }else preview(p)
 })
 function abortGesture(e){
   if(gesture?.id===e.pointerId){stop();paintNow()}
 }
 map.addEventListener('pointercancel',abortGesture)
 map.addEventListener('lostpointercapture',abortGesture)
 map.addEventListener('contextmenu',e=>{if(active)e.preventDefault()})
 // Consume the interrupting board tap instead of starting another route.
 document.addEventListener('pointerdown',e=>{
   if(!walking)return
   stop()
   paintNow()
   if(e.target===map||e.target===$('go')){
     e.preventDefault()
     e.stopPropagation()
   }
 },true)
 $('drawPath').onclick=()=>{
   const enable=!drawing
   stop()
   drawing=enable
   paintNow()
 }
 $('go').onclick=()=>{if(walking)stop();else follow()}
 for(const button of $('pad').querySelectorAll('button')){
   function press(){
     return move(state.hero+directions(state.size)[button.dataset.key])
   }
   button.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0||state.outcome)return
     e.preventDefault()
     stop()
     button.setPointerCapture(e.pointerId)
     padPointer=e.pointerId
     function repeat(delay){
       if(press()&&!state.outcome)timer=setTimeout(()=>repeat(155),delay)
     }
     repeat(340)
   }
   button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
     if(e.pointerId===padPointer)stop()
   }
   button.oncontextmenu=e=>e.preventDefault()
   button.onclick=e=>{if(!e.detail){stop();press()}}
 }
 function close(){
   if(sheet.open)sheet.close()
   for(const putBack of restore)putBack()
   restore=[]
 }
 function open(title,ids=[]){
   stop()
   $('sheetTitle').textContent=title
   $('settings').hidden=title!=='Controls'
   $('instructions').hidden=title!=='How to play'
   // Reuse the live campaign buttons, scores and pickup states.
   for(const id of ids){
     const node=$(id),place=document.createComment(id)
     node.replaceWith(place)
     $('sheetContent').append(node)
     restore.push(()=>place.replaceWith(node))
   }
   sheet.showModal()
   sheet.scrollTop=0
 }
 $('layout').onclick=()=>open('Controls')
 $('campaignTab').onclick=()=>open('Campaign',['campaignMap','best','targets'])
 $('helpTab').onclick=()=>open('How to play',['challenge','block','trap'])
 $('lootTab').onclick=()=>open('Power-ups',state.kind?['loot']:['earlyLoot'])
 $('closeSheet').onclick=close
 sheet.oncancel=e=>{e.preventDefault();close()}
 sheet.onclick=e=>{if(e.target===sheet)close()}
 function label(button,text){
   button.title=text
   button.setAttribute('aria-label',text)
 }
 function showPad(show){
   $('pad').hidden=!show
   $('showPad').setAttribute('aria-expanded',String(show))
   label($('showPad'),show?'Hide D-pad':'Show D-pad')
   $('hands').classList.toggle('collapsed',!show)
 }
 $('showPad').onclick=()=>{
   showPad($('pad').hidden)
   savePrefs()
 }
 // Keep the compact layout even if native fullscreen is unavailable.
 function focusBoard(on){
   document.body.classList.toggle('boardOnly',on)
   $('expand').setAttribute('aria-pressed',String(on))
   label($('expand'),on?'Exit fullscreen':'Enter fullscreen')
 }
 function exitBoard(){
   focusBoard(false)
   if(document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{})
 }
 $('expand').onclick=async()=>{
   if(document.body.classList.contains('boardOnly'))return exitBoard()
   focusBoard(true)
   if(document.fullscreenEnabled){
     try{await document.documentElement.requestFullscreen()}catch{/* use compact layout */}
   }
 }
 document.addEventListener('fullscreenchange',()=>{
   if(!document.fullscreenElement)focusBoard(false)
 })
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&document.body.classList.contains('boardOnly'))exitBoard()
 })
 function apply(){
   const next=mode.value==='touch'||(mode.value==='auto'&&auto.matches)
   if(next!==active){
     if(state)stop()
     if(!next)exitBoard()
     active=next
     hover=null
     document.body.classList.toggle('touch',active)
     map.setAttribute('aria-label',active?'Game board. Swipe to step or tap twice to walk.':desktopLabel)
   }
   $('hands').classList.toggle('left',hand.value==='left')
   refresh()
 }
 try{
   const prefs=JSON.parse(localStorage.getItem('dragonward-controls'))
   if(['auto','desktop','touch'].includes(prefs?.mode))mode.value=prefs.mode
   if(prefs?.hand==='left')hand.value='left'
   showPad(prefs?.pad!==false)
 }catch{}
 function savePrefs(){
   try{localStorage.setItem('dragonward-controls',JSON.stringify({mode:mode.value,hand:hand.value,pad:!$('pad').hidden}))}catch{}
 }
 mode.onchange=hand.onchange=()=>{
   savePrefs()
   apply()
 }
 auto.addEventListener('change',()=>{if(mode.value==='auto'){close();apply()}})
 window.addEventListener('resize',()=>{if(active&&gesture)stop()})
 apply()
 return {get active(){return active},refresh,cancel,paint,close}
}
