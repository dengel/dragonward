const N=15
const levels=[
  board('Emerald Lake',196,16,208,[
    [5,6,8],[6,5,9],[7,4,10],[8,5,10],[9,6,8]
  ]),
  board('Twin Lakes',196,18,208,[
    [1,6,8],[2,5,9],[3,5,10],[4,4,9],[5,5,9],[6,6,8],
    [9,6,8],[10,5,9],[11,4,9],[12,5,10],[13,6,8]
  ]),
  board('River Keep',202,16,117,[
    [0,4,5],[1,4,5],[2,3,5],[3,4,5],[4,4,5],
    [6,4,5],[7,4,6],[8,4,5],[9,3,5],[10,4,5],
    [12,4,5],[13,4,6],[14,4,5],
    [0,9,10],[1,9,11],[2,9,10],
    [4,9,10],[5,8,10],[6,9,10],[7,9,11],[8,9,10],
    [11,9,10],[12,8,10],[13,9,10],[14,9,10]
  ]),
  board('Ember Pass',196,16,208,[
    [2,6,8],[3,5,8],[4,5,7],[5,6,7],[6,6,7],
    [8,8,9],[9,7,10],[10,7,10],[11,8,9],
    [8,2,3],[9,2,4],[10,3,4]
  ],'Fire'),
  board('Frostmere',196,18,193,[
    [2,8,10],[3,7,11],[4,8,10],[5,9,10],
    [5,2,4],[6,1,5],[7,2,5],[8,3,4],
    [8,9,12],[9,8,11],[10,9,10],[11,9,10],[12,9,10]
  ],'Ice'),
  board('Nightfall',196,32,163,[
    [1,6,7],[2,5,8],[3,6,7],
    [5,3,4],[6,2,4],[7,3,4],[8,3,4],[9,2,4],
    [5,10,12],[6,9,11],[7,10,11],
    [9,7,8],[10,6,9],[11,7,8],[12,7,8]
  ],'Shadow'),
  board('The Molten Crossing',196,16,208,[
    [0,7,7],[1,6,7],[2,7,7],[4,7,8],[5,7,7],
    [7,7,7],[8,6,7],[10,7,7],[11,7,8],[12,7,7],[14,7,7]
  ],'Lava',{bridges:[52,202],flood:[97,142],loot:['Obsidian']}),
  board('The Whispering Woods',196,18,208,[
    [1,8,10],[2,9,10],[3,4,5],[4,3,5],[5,3,4],
    [5,9,11],[6,10,11],[7,6,7],[8,5,7],[9,6,7],
    [10,2,3],[10,10,12],[11,10,11]
  ],'Ghost',{loot:['Lantern']}),
  board('The Twin Peaks',172,16,202,[
    [3,4,5],[3,9,10],[4,3,5],[4,9,11],[5,4,5],[5,9,10],
    [7,6,8],[8,5,9],[9,6,8],[10,2,3],[10,11,12]
  ],'Twins',{twin:28,loot:['Mirror']}),
  board("The Dragon King's Last Stand",400,22,418,[
    [2,8,10],[3,7,11],[4,8,10],[5,8,9],
    [6,3,4],[7,2,5],[8,3,5],[9,4,5],
    [6,15,17],[7,14,18],[8,15,17],
    [9,9,11],[10,8,12],[11,9,11],
    [12,14,16],[13,13,16],[14,14,15],
    [13,4,7],[14,3,8],[15,5,7]
  ],'King',{size:21,towers:[[362,'Fire'],[370,'Ice'],[333,'Shadow']],loot:['Crystal']})
]

function board(name,hero,dragon,home,spans,kind,options={}){
  const size=options.size||N
  const lake=new Set()
  for(const [y,l,r] of spans)
    for(let x=l;x<=r;x++)lake.add(y*size+x)
  return {kind,name,hero,dragon,home,lake,size,...options,...grid(size,lake)}
}
function grid(size,lake){
  function neighbors(p){
    return [p+1,p+size,p-1,p-size].filter(q=>q>=0&&q<size*size&&Math.abs(q%size-p%size)<=1&&!lake.has(q))
  }
  function routes(start,blocked){
    const prev=new Map([[start,null]]),queue=[start]
    for(const p of queue)for(const q of neighbors(p)){
      if(!prev.has(q)&&!blocked.has(q)){prev.set(q,p);queue.push(q)}
    }
    return prev
  }
  return {neighbors,routes}
}
const pickupNames=['Hourglass','Lightning','Crystal']
function placeItems(level,names,random){
  if(!names.length)return []
  const {hero,dragon,home,routes}=level
  const reachable=routes(hero,new Set([dragon,home,level.twin]))
  reachable.delete(hero)
  for(const p of [...level.flood,...level.bridges,...level.towers.keys()])reachable.delete(p)
  const tiles=[...reachable.keys()]
  // Draw without replacement so no two pickups share a tile.
  return names.map(()=>{
    const index=Math.floor(random()*tiles.length)
    return tiles.splice(index,1)[0]
  })
}
function create(index=0,random=Math.random){
  const base=levels[index]
  const lake=new Set(base.lake)
  const level={bridges:[],flood:[],...base,lake,...grid(base.size,lake),towers:new Map(base.towers)}
  const names=level.loot||(level.kind?pickupNames:[])
  const items=placeItems(level,names,random)
  const pickups=new Map(items.map((p,i)=>[p,names[i]]))
  return {...level,index,items,pickups,names,lit:new Set(),footprints:[],light:0,mirror:0,
    high:false,form:level.kind==='King'?'Fire':level.kind,walls:new Set([level.hero]),reinforced:new Set(),
    ice:new Set(),thaw:0,freeze:0,haste:0,shield:0,blink:level.kind==='Shadow',
    moves:0,turns:0,blocked:false,outcome:'',event:''}
}

function collect(s,q){
  const item=s.pickups.get(q)
  if(item){
    s.pickups.delete(q)
    s.event=item
    if(item==='Hourglass')s.freeze+=3
    if(item==='Lightning')s.haste+=3
    if(item==='Crystal'||item==='Obsidian')s.shield=6
    if(item==='Lantern')s.light=10
    if(item==='Mirror')s.mirror=5
  }
  if(s.shield&&!s.reinforced.has(q)){
    s.reinforced.add(q)
    s.shield--
  }
}

function distance(a,b,N){
  return Math.abs(a%N-b%N)+Math.abs(Math.floor(a/N)-Math.floor(b/N))
}
function advance(s,dragon,paths,last,other){
  if(paths.has(dragon))return paths.get(dragon)
  const open=p=>s.neighbors(p).filter(x=>!s.walls.has(x)&&x!==other)
  const score=p=>open(p).length*3-(p===last?7:0)
  return open(dragon).sort((a,b)=>score(b)-score(a))[0]??dragon
}
function hiddenGhost(s){
  return s.kind==='Ghost'&&!s.light&&!s.outcome&&s.turns%8>=5
}
function terrain(s){
  if(s.kind!=='Lava')return
  s.high=s.moves%10>=5
  for(const p of s.flood){
    // An occupied stepping stone stays safe until its occupant leaves.
    if(s.high&&p!==s.hero&&p!==s.dragon){
      s.lake.add(p)
      if(!s.reinforced.has(p))s.walls.delete(p)
    }else s.lake.delete(p)
  }
}
function dragonTurn(s,paths){
  const {neighbors,dragon,home}=s
  s.turns++
  if(s.kind==='Twins'){
    const first=s.routes(home,new Set([...s.walls,s.twin]))
    s.dragon=advance(s,dragon,first,s.last,s.twin)
    s.last=dragon
    if(s.dragon===home)return paths
    const second=s.routes(home,new Set([...s.walls,s.dragon]))
    const old=s.twin
    s.twin=advance(s,old,second,s.twinLast,s.dragon)
    s.twinLast=old
    return paths
  }
  if(s.kind==='Ghost'){
    s.footprints.push(dragon)
    if(s.footprints.length>3)s.footprints.shift()
  }
  if(s.kind==='King'){
    const next=['Fire','Ice','Shadow'][Math.floor((s.turns-1)/10)%3]
    if(s.form!==next)s.blink=next==='Shadow'
    s.form=next
  }
  const active=s.lit.has(s.form)?null:s.form
  if(active==='Fire'&&s.turns%10===0){
    const burn=[...s.walls].filter(p=>!s.reinforced.has(p)&&p!==s.hero)
      .sort((a,b)=>distance(a,dragon,s.size)-distance(b,dragon,s.size))[0]
    if(burn!==undefined){
      s.walls.delete(burn)
      s.burn=burn
      s.event='Wall burned'
      paths=s.routes(home,s.walls)
    }
  }
  if(active==='Shadow'&&s.blink&&(!paths.has(dragon)||s.turns>=10)){
    // Jump to the closest castle-side tile at least three steps away.
    const landing=[...paths.keys()].filter(p=>p!==dragon&&p!==home&&!neighbors(p).some(q=>s.reinforced.has(q))&&distance(p,dragon,s.size)>=3&&distance(p,dragon,s.size)%2===1)
      .sort((a,b)=>distance(a,dragon,s.size)-distance(b,dragon,s.size))[0]
    if(landing!==undefined){
      s.dragon=landing
      s.blink=false
      s.event='Teleported'
      return paths
    }
  }
  s.dragon=advance(s,dragon,paths,s.last)
  if(!paths.has(dragon))s.last=dragon
  if(active==='Ice'&&s.turns%6===0){
    s.ice=new Set(neighbors(s.dragon).filter(p=>p!==s.hero&&p!==home&&!s.reinforced.has(p)))
    s.thaw=2
    s.event='Frost cast'
  }
  return paths
}

function trapped(s,d){
  return s.neighbors(d).every(p=>s.walls.has(p)||p===s.dragon||p===s.twin)
}
function step(s,q){
  const {neighbors,home}=s
  if(s.outcome||q===s.dragon||q===s.twin||q===home||(!s.haste&&s.ice.has(q))||!neighbors(s.hero).includes(q))return false
  if(s.light)s.light--
  s.echo=null
  if(s.mirror){
    const echo=q+s.size-1-2*(q%s.size)
    if(!s.lake.has(echo)&&![home,s.dragon,s.twin].includes(echo)){
      s.echo=echo
      s.walls.add(echo)
    }
    s.mirror--
  }
  if(s.towers.has(q))s.lit.add(s.towers.get(q))
  s.hero=q;s.walls.add(q);s.moves++;s.event='';s.burn=null
  if(s.haste)s.ice.delete(q)
  if(s.thaw&&!--s.thaw)s.ice.clear()
  collect(s,q)
  terrain(s)
  let paths=s.routes(home,s.walls)
  if(s.haste)s.haste--
  else if(s.freeze)s.freeze--
  else paths=dragonTurn(s,paths)
  if(s.high&&s.flood.some(p=>!s.lake.has(p)&&p!==s.hero&&p!==s.dragon)){
    terrain(s)
    paths=s.routes(home,s.walls)
  }
  const dragons=s.twin==null?[s.dragon]:[s.dragon,s.twin]
  s.blocked=dragons.every(p=>!paths.has(p))
  if(dragons.includes(home))s.outcome='lost'
  else if(dragons.every(d=>trapped(s,d)))s.outcome='won'
  // Never let temporary frost strand the knight.
  if(s.ice.size&&!neighbors(q).some(p=>p!==home&&p!==s.dragon&&!s.ice.has(p))){
    s.ice.clear();s.thaw=0
  }
  return true
}


// Each pair gives the three-star and two-star move limits.
const targets=[[40,65],[55,80],[25,45],[35,55],[55,85],[30,50],[50,80],[45,70],[95,140],[85,130]]
function stars(index,moves){
  if(!moves)return 0
  const [gold,silver]=targets[index]
  return moves<=gold?3:moves<=silver?2:1
}
function unlocked(index,bests){
  return index<3||!!bests[index-1]
}
function record(bests,s){
  if(s.outcome==='won')bests[s.index]=Math.min(bests[s.index]||Infinity,s.moves)
}
if(typeof module!=='undefined') module.exports={create,step,levels,stars,targets,record,unlocked,hiddenGhost}
