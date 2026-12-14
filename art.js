const $=id=>document.getElementById(id), map=$('map'),ctx=map.getContext('2d')
let c=ctx
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function sprite(rows,colors,x,y,k=1){
 rows.split('/').forEach((line,j)=>[...line].forEach((ch,i)=>{
 if(colors[ch])rect(x+i*k,y+j*k,k,k,colors[ch])
 }))
}
const palette={o:'#15182a',r:'#d73541',d:'#872341',a:'#ff7151',y:'#ffda68',w:'#fff5d2',s:'#afbdd4',g:'#63739c',b:'#3074db',l:'#6eeaff',n:'#324379',p:'#e45992',v:'#933a72',t:'#ffbc87'}
const dragonColors={
 Fire:{r:'#f14b16',d:'#ab221c',a:'#ffb529'},
 Ice:{r:'#3cb5ed',d:'#3157ae',a:'#b3ffff'},
 Shadow:{r:'#9651ed',d:'#482384',a:'#db9ffa',y:'#ff83cc'}
}
function dragon(x,y,kind){
sprite('....oo..........o..o/....oro........oyooyo/...oaro...oo..oyryryo/..oarro..oro.orrrrrroo/..orrrooorrrooraaaaaroo/.orrrdroorrroorrroworro/.orrooddorrroodrroooorro/.oro..odorrroodrrrrraaao/.oo...oddrroooytddrrrrro/o...o..odrrooyyytoooowo/o..oro.oddroyyyytoro.oo/oo.oro.odrroyyytoorro/.oorrroodrrotyytodoo/..odrrrrrddrroddro/...ooodddodrroorro/......oooowwwoowwo',{...palette,...dragonColors[kind]},x-24,y-19,2)
}
function knight(x,y){
sprite('.......oooo/.....oblllbo/....obbbboobo/...obboooo.o/...onooswwso/....oswwwwsgo/....owwssssso....o/....osgoooogo...owo/....osgololog...owo/....oggoooogo...oso/...obogsssggo...oso/..obbbbooooboo..oso/..oboolllloogo.oyyyo/.obolybbblossoo.oro/.obolbyyblognno..o/.onolbbyblonyo/.onoobbboggggo/.oo..oloonooggo/....oggo..ogggo/....oooo..ooooo',palette,x-21,y-24,2)
}
function castle(x,y){
sprite('...........o/..........oyo/.........oyyyo/........oytytyo/........oytttyo/..o......opypo......o/.opo....opwwppo....opo/.oro...ovpppppvo...oro/oraro..ooooooooo..oraro/orrrro.oswwwwsgo.orrrro/oooooo.ossggssgo.oooooo/oswsgo.ossnnssgo.oswsgo/osnsgo.oosssosoo.osnsgo/osssgoosooooooosogssggo/ogggggsssssssssssgggggo/.osssssooooooossssssgo/.osssgooyyyyyogssgssgo/.osgsgoornnnroogssgsgo/.osssgoornnnroogssssgo/ogggggoornnnroogggggggo/ooooooooooooooooooooooo',palette,x-23,y-27,2)
}
function star(x,y,col){rect(x-2,y,5,1,col);rect(x,y-3,1,7,col);rect(x-1,y-1,3,3,col)}
function icon(id,draw){c=document.querySelector(id).getContext('2d');draw();c=ctx}
icon('#crest',()=>sprite('..yy......yy......yy/..ywy....ywwy....ywy/..yyyyyyyyyyyyyyyyyy/..ydyyyyyyyyyyyyyyry/..yyyyyyyyyyyyyyyyyy/..................../.yyyyyyyyyyyyyyyyyyyy/.ywwyyyyyyyyyyyyyyyyy/.yynnnnnnnnnnnnnnnnyy/.yynbbbbbbllbbbbbbnyy/.yynbbbbbbllbbbbbbnyy/.yynbbbbbllllbbbbbnyy/.yynbbblllwwlllbbbnyy/.yynbbbbbllllbbbbbnyy/..ynbbbbbbllbbbbbbny/..yynbbbbbllbbbbbnyy/...yynbbbbbbbbbbnyy/....yynnnnnnnnnnyy/.....yyyyyyyyyyyy/.......yyyyyyyy/.........yyyy',palette,0,1))
for(let [id,fn] of [['#block canvas',castle],['#trap canvas',dragon]])icon(id,()=>{c.scale(.65,.65);fn(24,28)})
icon('#spell',()=>{star(10,13,'#57f9fa');star(17,6,'#eaffff');star(17,19,'#28b4d2')})
const X=p=>30+p%15*30,Y=p=>30+Math.floor(p/15)*30
const ground=document.createElement('canvas')
function paintGround({lake,index}){
  ground.width=ground.height=480;c=ground.getContext('2d')
  let seed=462+index*127
  function rnd(n){seed=seed*16807%2147483647;return Math.floor(n*seed/2147483647)}
  rect(0,0,480,480,'#102e2b')
  for(let p=0;p<225;p++){
   let x=X(p)-15,y=Y(p)-15
   rect(x,y,30,30,'#28543d')
   rect(x+1,y+1,29,29,['#38764e','#39794e','#34734d','#35764f'][rnd(4)])
   for(let i=0;i<26;i++)rect(x+2+rnd(25),y+2+rnd(27),2+rnd(3),1+rnd(2),['#427f50','#306a49','#458653'][rnd(3)])
   for(let i=0;i<3;i++){
   let a=x+4+rnd(21),b=y+5+rnd(22)
   rect(a,b,5,2,'#276146');rect(a,b-2,1,3,'#66a553');rect(a+2,b-3,2,4,'#599748')
   if(!rnd(6))rect(a+2,b-4,2,2,['#ffe797','#ffaf98','#e5fbd5'][rnd(3)])
   }
  }
  for(let p of lake){
   const x=X(p)-15,y=Y(p)-15
   rect(x,y,30,30,'#156183')
   for(let i=0;i<24;i++)rect(x+rnd(24),y+rnd(29),3+rnd(4),2,['#125979','#1b7191','#1f7895'][rnd(3)])
   for(let [d,a,r] of [[-15,0,0],[1,30,1],[15,30,2],[-1,0,3]])if(!lake.has(p+d)){
   c.save();c.translate(x+15,y+15);c.rotate(r*Math.PI/2)
   for(let j=-15;j<15;j+=3){
   let h=rnd(4)
   for(let [i,col] of ['#56c7c1','#2196a6','#123d4b','#745339','#b28a52','#80ad50','#458040'].entries())rect(j,-15,3,h+9-i*1.35,col)
   }
   c.restore()
   }
  }
  const lilies=index===0?[96,113,128,112,109,99,126]:[...lake].filter((_,i)=>i%7===3)
  for(let p of lilies){
   let x=X(p),y=Y(p)
   for(let i=0;i<3;i++){
   let a=x+rnd(14)-7,b=y+rnd(12)-6
   rect(a-4,b-1,8,5,'#114c60');rect(a-4,b-2,8,4,'#56a956');rect(a-2,b-3,4,2,'#9cd567')
   if(i===1){rect(a-2,b-4,5,3,'#ff95ab');rect(a,b-5,2,3,'#ffecb5')}
   }
  }
  function pine(x,y){
   sprite('......o/.....oho/....ohhgo/...ohhgggo/..ohhgggddo/...oggdgdo/..ohgggggdo/.ohhggggdddo/ohgggddgddddo/..oddggdddo/.ohggggdgddo/ohgggddgddddo/oodddddddddoo/..ooooooooo',{o:'#0b2929',d:'#103e35',g:rnd(2)?'#1d5940':'#20503a',h:'#3d7644'},x-13,y-14,2)
  }
  for(let j=0;j<=480;j+=17){pine(rnd(6),j);pine(477+rnd(5),j)}
  for(let j=0;j<=480;j+=17){pine(j,rnd(6));pine(j,477+rnd(4))}
  c=ctx
}
const treasures={
 Hourglass:'oooooooooo/oyyyyyyyyo/.ow....wo./.oyyyyyyo./..oyyyyo../...oyyo.../...owwo.../..ow..wo../.ow.yy.wo./.oyyyyyyo./oyyyyyyyyo/oooooooooo',
 Lightning:'.....ooooo/....oyyyo./...oyyyo../..oyyyo.../.oyyyyyyyo/oyyyyyyyo./ooooyyyo../...oyyo.../..oyyo..../.oyyo...../.oyo....../.oo.......',
 Crystal:'....oo..../...owpo.../..owppvo../.owpppvvo./owppppvvvo/owppppvvvo/.oppppvvo./.oppppvvo./..oppvvo../...opvo.../....oo....'
}
function treasure(name,x,y){
 rect(x-12,y-12,24,24,'#10162acf')
 sprite(treasures[name],{...palette,p:'#ff97e5',v:'#c045bd'},x-10,y-12,2)
}
for(const name of Object.keys(treasures))icon('#'+name+' canvas',()=>treasure(name,12,12))
function draw(s,t,hover){
 const {home,lake,neighbors}=s
 c.drawImage(ground,0,0)
 for(const p of s.walls){
 const x=X(p),y=Y(p)
 rect(x-14,y-14,29,29,'#1283a6aa')
 for(let d of [1,15])if(s.walls.has(p+d)&&neighbors(p).includes(p+d)){
 for(let [w,col] of [[14,'#0b5ca9'],[8,'#00cedd'],[4,'#acffff']])
 rect(x-w/2,y-w/2,d===1?30+w:w,d===15?30+w:w,col)
 }
 star(x,y,'#edffff')
 }
 if(s.burn!=null){
   rect(X(s.burn)-13,Y(s.burn)-13,27,27,'#ff511e99')
   star(X(s.burn),Y(s.burn),'#ffdc62')
 }
 for(const p of s.reinforced){
   const x=X(p),y=Y(p)
   rect(x-14,y-14,29,29,'#b73eda9f')
   star(x,y,'#ffc4ff')
 }
 for(const p of s.ice){
   const x=X(p),y=Y(p)
   rect(x-14,y-14,29,29,'#97d9ffdc')
   rect(x-10,y-9,18,2,'#d3f6ff')
   star(x,y,'white')
 }
 for(const [p,name] of s.pickups)treasure(name,X(p),Y(p)+Math.round(Math.sin(t/250)*2))
 for(let p of lake)rect(X(p)-9+Math.round(4*Math.sin(t/900+p)),Y(p)+10,6,1,'#67d8df')
 if(hover!=null&&!lake.has(hover))rect(X(hover)-14,Y(hover)-14,29,29,'#fff7bd44')
 function unit(p,fn,color){
 let x=X(p),y=Y(p)
 const glow=c.createRadialGradient(x,y,4,x,y,36)
 glow.addColorStop(0,color);glow.addColorStop(1,'transparent')
 rect(x-36,y-36,72,72,glow)
 rect(x-18,y+9,36,6,'#0b2737aa')
 fn(x,y)
 }
 unit(home,castle,'#ffcb54')
 unit(s.dragon,(x,y)=>dragon(x,y+Math.round(Math.sin(t/300)*2),s.freeze?'Ice':s.kind),dragonColors[s.kind]?.a||'#ff7856')
 unit(s.hero,knight,'#4eeaff')
 const x=X(s.hero),y=Y(s.hero)-30+Math.round(Math.sin(t/250)*2)
 if(y>8)for(let i=0;i<4;i++)rect(x-7+i*2,y+i*2,14-i*4,2,'#fff1a1')
}
