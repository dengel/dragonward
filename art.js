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
 Lava:{r:'#e84a20',d:'#77302d',a:'#ffda59'},
 Ghost:{r:'#54bbad',d:'#265871',a:'#c7fff2'},
 King:{r:'#b7413c',d:'#702040',a:'#ffdf65'},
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
let width=15
const X=p=>30+p%width*30,Y=p=>30+Math.floor(p/width)*30
const ground=document.createElement('canvas')
function paintGround({tiles,index,size,kind}){
  width=size
  const side=(size+1)*30
  map.width=map.height=side
  ground.width=ground.height=side;c=ground.getContext('2d')
  let seed=462+index*127
  function rnd(n){seed=seed*16807%2147483647;return Math.floor(n*seed/2147483647)}
  rect(0,0,side,side,'#102e2b')
  for(let p=0;p<size*size;p++){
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
  if(kind==='Ghost')rect(0,0,side,side,'#11254388')
  if(kind==='Lava')rect(0,0,side,side,'#7c201c80')
  if(kind==='King')rect(0,0,side,side,'#27204b60')
  const tint={Fire:'#b0502866',Ice:'#9bddff66',Shadow:'#30225588',Twins:'#496e9138'}
  if(tint[kind])rect(0,0,side,side,tint[kind])
  const {lake,river,bridge,forest,mountain}=tiles
  const water=new Set([...lake,...river,...bridge])
  for(let p of water){
   const x=X(p)-15,y=Y(p)-15
   rect(x,y,30,30,river.has(p)||bridge.has(p)?'#197d9b':'#156183')
   for(let i=0;i<24;i++)rect(x+rnd(24),y+rnd(29),3+rnd(4),2,['#125979','#1b7191','#1f7895'][rnd(3)])
   for(let [d,a,r] of [[-size,0,0],[1,30,1],[size,30,2],[-1,0,3]])if(!water.has(p+d)){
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
  // A dark forest floor and overlapping crowns distinguish solid woods from grass.
  const foliage={
    Fire:['#572423','#9d4224','#db6b25','#ffb83c'],
    Lava:['#421e2e','#813030','#c94a2b','#ed822b'],
    Ice:['#163f57','#265e71','#68b5c1','#e5f8f7'],
    Ghost:['#102439','#124653','#247170','#5ca788'],
    Shadow:['#211d3a','#39315f','#65518a','#a88cc5']
  }
  for(const p of forest){
    const x=X(p),y=Y(p)
    const [o,d,g,h]=foliage[kind]||['#112e2b','#0f4937','#287346','#73ae50']
    rect(x-15,y-15,30,30,o)
    const tree='...o.../..oho../..hgg../.ohgdo./.hggdd./..hgd../.hggdd./ohggddo/hggdddd/oddddgo/...t...'
    for(const [dx,dy] of [[-14,-14],[0,-14],[-7,-7]]){
      sprite(tree,{o,d,g,h,t:'#bb8951'},x+dx,y+dy,2)
    }
  }
  const volcanic=kind==='Fire'||kind==='Lava'
  for(const p of mountain){
    const x=X(p),y=Y(p)
    const rock=volcanic?
      {o:'#362131',d:'#552c36',g:'#84423d',h:'#cb6e4c',s:'#f79b4b',w:'#ffe085'}:
      {o:'#202838',d:'#344356',g:'#526880',h:'#8197ad',s:'#b4d6ec',w:'#fff9df'}
    rect(x-15,y-15,30,30,rock.o)
    const peak='.......w......./......wws....../.....wwwss...../.....wwsss...../....wwhwsgs..../...wwhhsggss.../...whhgggdgs.../..shhhggdgggs../..hhghggddggg../.hhgghggdddggg./.hggghggdddgdd./hgggdgggddddggg/gggddggdddodddd/dgdddgddooddddo'
    c.save()
    c.translate(x,y)
    if(rnd(2))c.scale(-1,1)
    sprite(peak,rock,-15,-14,2)
    c.restore()
  }
  if(kind!=='Lava')for(const p of bridge){
    const x=X(p)-15,y=Y(p)-15
    rect(x,y+3,30,25,'#492b2a')
    for(let i=0;i<5;i++){
      rect(x+i*6,y+5,5,19,i%2?'#bb7842':'#d99b58')
      rect(x+i*6,y+5,2,19,'#ecb86c')
    }
    for(const dy of [3,23]){
      rect(x,y+dy,30,3,'#70432e')
      for(const dx of [1,24]){
        rect(x+dx,y+dy-2,5,6,'#482831')
        rect(x+dx+1,y+dy-1,3,3,'#ffce80')
      }
    }
  }
  for(let j=0;j<=side;j+=17){pine(rnd(6),j);pine(side-3+rnd(5),j)}
  for(let j=0;j<=side;j+=17){pine(j,rnd(6));pine(j,side-3+rnd(4))}
  c=ctx
}
const treasures={
 Obsidian:'....oo..../...ogno.../..oglono../.oglloono./ognnooonno/ognooooono/.ogoooono./..ogonno../...ogno.../....oo....',
 Lantern:'...oooo.../..oy..yo../.oooooooo./.oyyyyyyo./..owyywo../..oywwyo../..oywwyo../..owyywo../.oyyyyyyo./.oooooooo.',
 Mirror:'..oooooo../.obllllbo./.olwwllbo./.ollllwbo./.olllwwbo./.obllllbo./..oooooo../....oo..../...obbo.../..oooooo..',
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
 const {home,tiles,obstacles,neighbors}=s
 c.drawImage(ground,0,0)
 if(s.kind==='Lava'){
   for(const p of [...tiles.lava,...s.flood.filter(p=>obstacles.has(p))]){
     const x=X(p),y=Y(p)
     rect(x-15,y-15,30,30,'#b12e21')
     for(let i=0;i<6;i++){
       rect(x-15,y-15+i*5,30,4,'#ec5122')
       rect(x-10+5*Math.sin(t/420+p+i*8),y-14+i*5,11,2,'#ffbd43')
     }
   }
   for(const p of s.flood)if(!obstacles.has(p)){
     rect(X(p)-14,Y(p)-14,29,29,'#672d26')
     for(let i=-10;i<=10;i+=5)rect(X(p)+i,Y(p)-9,2,18,'#ff8b35')
   }
   for(const p of s.bridges)for(let i=-1;i<=1;i++){
     rect(X(p)-15,Y(p)+i*9-4,30,9,'#353546')
     rect(X(p)-14,Y(p)+i*9-4,28,7,'#a2a1a3')
   }
 }
 if(s.kind==='Ghost'&&!s.light){
   for(let i=0;i<24;i++)rect(20+(i*173+t/75)%360,25+i*18,82,12,'#b4e0eb22')
   for(const p of s.footprints){
     rect(X(p)-6,Y(p)-5,4,6,'#afffdf')
     rect(X(p)+2,Y(p),4,6,'#afffdf')
   }
 }
 for(const p of s.walls){
 const x=X(p),y=Y(p)
 rect(x-14,y-14,29,29,'#1283a6aa')
 for(let d of [1,s.size])if(s.walls.has(p+d)&&neighbors(p).includes(p+d)){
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
 for(const p of tiles.lake)rect(X(p)-9+Math.round(4*Math.sin(t/900+p)),Y(p)+10,6,1,'#67d8df')
 for(const p of tiles.river){
   for(let j=0;j<3;j++){
     const y=Y(p)-10+Math.floor((t/90+p*11+j*7)%21)
     const x=X(p)-9+j*7
     rect(x,y,5,1,'#83e1e7')
     rect(x+1,y+1,3,1,'#a6fbef')
   }
 }
 if(hover!=null&&!obstacles.has(hover))rect(X(hover)-14,Y(hover)-14,29,29,'#fff7bd44')
 if(touch.active)touch.paint()
 function unit(p,fn,color){
 let x=X(p),y=Y(p)
 const glow=c.createRadialGradient(x,y,4,x,y,36)
 glow.addColorStop(0,color);glow.addColorStop(1,'transparent')
 rect(x-36,y-36,72,72,glow)
 rect(x-18,y+9,36,6,'#0b2737aa')
 fn(x,y)
 }
 for(const [p,form] of s.towers){
   const x=X(p),y=Y(p),lit=s.lit.has(form)
   sprite('osoosooso/ogggggggo/.ossssgo./.osaaago./.osaaago./.ossssgo./.ossssgo./osssssggo/ooooooooo',{...palette,a:lit?'#83ffc5':dragonColors[form].r},x-14,y-14,3)
   star(x,y-17,lit?'#afffcd':dragonColors[form].a)
 }
 if(s.echo!=null&&s.echo!==s.hero){
   c.globalAlpha=.55
   unit(s.echo,knight,'#d0edff')
   c.globalAlpha=1
 }
 unit(home,castle,'#ffcb54')
 if(!hiddenGhost(s))unit(s.dragon,(x,y)=>{
   dragon(x,y+Math.round(Math.sin(t/300)*2),s.freeze?'Ice':s.form)
   if(s.kind==='King')sprite('y..y..y/yy.y.yy/yyyyyyy/yrybypy',palette,x+2,y-27,2)
 },dragonColors[s.form]?.a||'#ff7856')
 if(s.twin!=null)unit(s.twin,(x,y)=>dragon(x,y,'Shadow'),'#c78bef')
 unit(s.hero,knight,'#4eeaff')
 const x=X(s.hero),y=Y(s.hero)-30+Math.round(Math.sin(t/250)*2)
 if(y>8)for(let i=0;i<4;i++)rect(x-7+i*2,y+i*2,14-i*4,2,'#fff1a1')
}
