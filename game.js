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
  ],'Shadow')
]

function board(name,hero,dragon,home,spans,kind){
  const lake=new Set()
  for(const [y,l,r] of spans)
    for(let x=l;x<=r;x++)lake.add(y*N+x)
  function neighbors(p){
    return [p+1,p+N,p-1,p-N].filter(q=>q>=0&&q<N*N&&Math.abs(q%N-p%N)<=1&&!lake.has(q))
  }
  function routes(start,blocked){
    const prev=new Map([[start,null]]),queue=[start]
    for(const p of queue)for(const q of neighbors(p)){
      if(!prev.has(q)&&!blocked.has(q)){prev.set(q,p);queue.push(q)}
    }
    return prev
  }
  return {kind,name,hero,dragon,home,lake,neighbors,routes}
}
const pickupNames=['Hourglass','Lightning','Crystal']
function placeItems(level,random){
  if(!level.kind)return []
  const {hero,dragon,home,routes}=level
  const reachable=routes(hero,new Set([dragon,home]))
  reachable.delete(hero)
  const tiles=[...reachable.keys()]
  // Draw without replacement so no two pickups share a tile.
  return pickupNames.map(()=>{
    const index=Math.floor(random()*tiles.length)
    return tiles.splice(index,1)[0]
  })
}
function create(index=0,random=Math.random){
  const level=levels[index]
  const items=placeItems(level,random)
  const pickups=new Map(items.map((p,i)=>[p,pickupNames[i]]))
  return {...level,index,items,pickups,walls:new Set([level.hero]),reinforced:new Set(),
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
    if(item==='Crystal')s.shield=6
  }
  if(s.shield&&!s.reinforced.has(q)){
    s.reinforced.add(q)
    s.shield--
  }
}

function distance(a,b){
  return Math.abs(a%N-b%N)+Math.abs(Math.floor(a/N)-Math.floor(b/N))
}
function dragonTurn(s,paths){
  const {neighbors,dragon,home}=s
  s.turns++
  if(s.kind==='Fire'&&s.turns%10===0){
    const burn=[...s.walls].filter(p=>!s.reinforced.has(p)&&p!==s.hero)
      .sort((a,b)=>distance(a,dragon)-distance(b,dragon))[0]
    if(burn!==undefined){
      s.walls.delete(burn)
      s.burn=burn
      s.event='Wall burned'
      paths=s.routes(home,s.walls)
    }
  }
  if(s.blink&&(!paths.has(dragon)||s.turns>=10)){
    // Jump to the closest castle-side tile at least three steps away.
    const landing=[...paths.keys()].filter(p=>p!==dragon&&p!==home&&!neighbors(p).some(q=>s.reinforced.has(q))&&distance(p,dragon)>=3&&distance(p,dragon)%2===1)
      .sort((a,b)=>distance(a,dragon)-distance(b,dragon))[0]
    if(landing!==undefined){
      s.dragon=landing
      s.blink=false
      s.event='Teleported'
      return paths
    }
  }
  if(paths.has(dragon))s.dragon=paths.get(dragon)
  else {
    const options=neighbors(dragon).filter(p=>!s.walls.has(p))
    const score=p=>neighbors(p).filter(x=>!s.walls.has(x)).length*3-(p===s.last?7:0)
    s.dragon=options.sort((a,b)=>score(b)-score(a))[0]??dragon
    s.last=dragon
  }
  if(s.kind==='Ice'&&s.turns%6===0){
    s.ice=new Set(neighbors(s.dragon).filter(p=>p!==s.hero&&p!==home&&!s.reinforced.has(p)))
    s.thaw=2
    s.event='Frost cast'
  }
  return paths
}

function step(s,q){
  const {neighbors,home}=s
  if(s.outcome||q===s.dragon||q===home||(!s.haste&&s.ice.has(q))||!neighbors(s.hero).includes(q))return false
  s.hero=q;s.walls.add(q);s.moves++;s.event='';s.burn=null
  if(s.haste)s.ice.delete(q)
  if(s.thaw&&!--s.thaw)s.ice.clear()
  collect(s,q)
  let paths=s.routes(home,s.walls)
  if(s.haste)s.haste--
  else if(s.freeze)s.freeze--
  else paths=dragonTurn(s,paths)
  s.blocked=!paths.has(s.dragon)
  if(s.dragon===home)s.outcome='lost'
  else if(neighbors(s.dragon).every(p=>s.walls.has(p)))s.outcome='won'
  // Never let temporary frost strand the knight.
  if(s.ice.size&&!neighbors(q).some(p=>p!==home&&p!==s.dragon&&!s.ice.has(p))){
    s.ice.clear();s.thaw=0
  }
  return true
}


// Each pair gives the three-star and two-star move limits.
const targets=[[40,65],[55,80],[25,45],[35,55],[55,85],[30,50]]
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
if(typeof module!=='undefined') module.exports={create,step,levels,stars,targets,record,unlocked}
