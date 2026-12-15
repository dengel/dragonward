const test=require('node:test')
const assert=require('node:assert/strict')
const {create,step,levels}=require('./game')

const {neighbors,home}=levels[0]
function play(sequence,index=0){
  const s=create(index)
  const {neighbors,obstacles}=s
  for(const key of sequence){
    const old=s.dragon
    assert.ok(step(s,s.hero+({w:-15,a:-1,s:15,d:1})[key]))
    assert.ok(neighbors(old).includes(s.dragon)||s.outcome==='won')
    assert.ok(s.walls.has(s.hero))
    assert.ok(!s.walls.has(s.dragon))
    assert.ok(!obstacles.has(s.dragon))
  }
  return s
}

test('sealing the castle and trapping the dragon wins',()=>{
  const seal='dddddddddddsddwwaa'
  const sealed=play(seal)
  assert.ok(sealed.blocked)
  assert.equal(sealed.outcome,'')
  const s=play(seal+'aawawdddddawdwawassaa')
  assert.equal(s.outcome,'won')
  assert.ok(neighbors(s.dragon).every(q=>s.walls.has(q)))
  assert.equal(step(s,neighbors(s.hero)[0]),false)
})
test('revisiting spell tiles lets the dragon reach an unguarded castle',()=>{
  const s=play('da'.repeat(12))
  assert.equal(s.outcome,'lost')
  assert.equal(s.dragon,home)
  assert.equal(s.moves,24)
})
test('edges, obstacles and invalid moves',()=>{
  const s=create()
  assert.equal(step(s,s.hero+2),false)
  assert.equal(s.moves,0)
  assert.ok(!neighbors(14).includes(15))
  assert.ok(!neighbors(108).includes(109))
})
for(const [index,solution] of [
  [1,'dddddddddddsddwwaawdadawassa'],
  [2,'wwwdwawwwwwwddaawwwsd']
]){
  test(levels[index].name+' can be won and lost',()=>{
    const s=play(solution,index)
    assert.equal(s.outcome,'won')
    assert.ok(s.blocked)
    assert.ok(s.neighbors(s.dragon).every(q=>s.walls.has(q)))
    const retry=create(index)
    assert.equal(retry.walls.size,1)
    for(let i=0;i<50&&!retry.outcome;i++){
      assert.ok(step(retry,retry.hero+(i%2?-1:1)))
    }
    assert.equal(retry.outcome,'lost')
  })
}

const {stars,record,unlocked,targets}=require('./game')
function follow(s,sequence){
  for(const k of sequence){
    assert.ok(step(s,s.hero+({w:-15,a:-1,s:15,d:1})[k]))
    assert.ok(!s.walls.has(s.dragon)&&!s.obstacles.has(s.dragon))
  }
  return s
}

// Replay the original pickup layouts for the scripted ability checks.
function originalLayout(i){
  const positions=[[198,201,205],[181,185,187],[197,200,204]][i-3]
  const s=create(i)
  s.items=positions
  s.pickups=new Map(positions.map((p,j)=>[p,['Hourglass','Lightning','Crystal'][j]]))
  return s
}

test('campaign unlocks, best scores and three-star challenge routes',()=>{
  const bests=[0,0,0,0,0,0]
  assert.ok(unlocked(2,bests))
  assert.ok(!unlocked(3,bests))
  record(bests,follow(create(2),'wwwdwawwwwwwddaawwwsd'))
  const solutions=[
    'dddddddddddsddwwaaaaaasaadawwwds',
    'wdddddddddddsddwwaaaasddwawawswasas',
    'dddddddddddwwwsddwwaawsasassd'
  ]
  for(const [n,seq] of solutions.entries()){
    const i=n+3
    assert.ok(unlocked(i,bests))
    const s=follow(originalLayout(i),seq)
    assert.equal(s.outcome,'won')
    assert.equal(s.pickups.size,0)
    assert.equal(stars(i,s.moves),3)
    record(bests,s)
    record(bests,{...s,moves:s.moves+10})
    record(bests,{...s,moves:1,outcome:'lost'})
    assert.equal(bests[i],s.moves)
    assert.equal(stars(i,targets[i][0]+1),2)
    assert.equal(stars(i,targets[i][1]+1),1)
    assert.equal(stars(i,0),0)
  }
})

test('pickups are single-use and restart restores them',()=>{
  const s=follow(originalLayout(3),'d')
  const before=s.dragon
  follow(s,'ddd')
  assert.equal(s.freeze,0)
  assert.equal(s.dragon,before)
  follow(s,'ddd')
  assert.equal(s.haste,0)
  assert.equal(s.dragon,before)
  follow(s,'ddddsdd')
  assert.equal(s.reinforced.size,6)
  assert.equal(s.pickups.size,0)
  assert.equal(create(3).pickups.size,3)
})

test('fire opens a sealed route unless crystal walls protect it',()=>{
  for(const crystal of [true,false]){
    const s=originalLayout(3)
    s.turns=9
    s.walls=new Set([s.hero,...s.neighbors(s.home)])
    s.reinforced=crystal?new Set(s.walls):new Set([s.hero])
    assert.ok(!s.routes(s.home,s.walls).has(s.dragon))
    follow(s,'w')
    assert.equal(s.blocked,crystal)
    assert.equal(s.event,crystal?'':'Wall burned')
  }
})

test('ice prevents movement for two steps and lightning can break it',()=>{
  const s=follow(originalLayout(4),'dadada')
  assert.ok(s.ice.size)
  assert.equal(s.thaw,2)
  follow(s,'da')
  assert.equal(s.ice.size,0)
  s.ice.add(s.hero+1)
  s.thaw=2
  assert.equal(step(s,s.hero+1),false)
  s.haste=2
  follow(s,'d')
  assert.ok(!s.ice.has(s.hero))
})

test('shadow jumps exactly once and never lands on a wall or obstacle',()=>{
  const s=originalLayout(5)
  let jumps=0
  for(const key of 'dddddddddddwwwsddwwaawsasassd'){
    follow(s,key)
    if(s.event==='Teleported')jumps++
  }
  assert.equal(jumps,1)
  assert.equal(s.blink,false)
})

test('each challenge shuffles three distinct reachable pickups',()=>{
  let seed=22
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<3;i++)assert.equal(create(i).pickups.size,0)
  for(let i=3;i<6;i++){
    const layouts=new Set()
    for(let run=0;run<100;run++){
      const s=create(i,random)
      const reachable=s.routes(s.hero,new Set([s.home,s.dragon]))
      assert.deepEqual([...s.pickups.values()],['Hourglass','Lightning','Crystal'])
      for(const p of s.pickups.keys()){
        assert.notEqual(p,s.hero)
        assert.ok(reachable.has(p))
      }
      layouts.add(s.items.join(','))
    }
    assert.ok(layouts.size>90)
  }
})

test('sample shuffled boards can be won without relying on the old pickups',()=>{
  const routes=[
    'dddddddddddsddwwaaawsswa',
    'ddddddddddwdsddwwaaaaaaaaddsd',
    'ddddddddddwwwwdddssaaadwwdwwwaaasdsd'
  ]
  for(const [i,seq] of routes.entries()){
    let seed=22,wins=0
    for(let run=0;run<10;run++){
      const s=create(i+3,()=> (seed=seed*16807%2147483647)/2147483647)
      if(s.items.some(p=>p===s.hero))assert.fail('Pickup on starting tile')
      for(const k of seq){
        if(!step(s,s.hero+({a:-1,d:1,w:-15,s:15})[k]))break
      }
      if(s.outcome==='won')wins++
    }
    assert.ok(wins>=5)
  }
})

const {hiddenGhost}=require('./game')
function march(s,seq){
  for(const k of seq){
    assert.ok(step(s,s.hero+({w:-s.size,s:s.size,a:-1,d:1})[k]),s.name+' move '+(s.moves+1))
    for(const d of [s.dragon,s.twin].filter(p=>p!=null)){
      assert.ok(!s.obstacles.has(d)&&!s.walls.has(d))
    }
    assert.notEqual(s.dragon,s.twin)
  }
  return s
}
test('Nightfall unlocks four more three-star routes for a total of 30 stars',()=>{
  const bests=[39,50,21,30,52,27]
  const wins=[
    'dddddddddddsddwwaaaadddwwd',
    'dddddddddddsddwwaaasaaaaaaawdaddwddds',
    'sassddwwaaaaadddddddddwddssaaaas',
    'ddddwwdddddddddddddwwsssssddwwaaawdddawwd'
  ]
  for(const [n,seq] of wins.entries()){
    const i=n+6
    assert.ok(unlocked(i,bests))
    const s=march(create(i,()=>.33),seq)
    assert.equal(s.outcome,'won')
    if(i===9)assert.equal(s.lit.size,3)
    record(bests,s)
  }
  assert.equal(bests.reduce((sum,m,i)=>sum+stars(i,m),0),30)
})
test('lava consumes ordinary walls, preserves obsidian and leaves permanent bridges',()=>{
  const s=create(6)
  s.pickups=new Map([[197,'Obsidian']])
  march(s,'d')
  assert.ok(s.reinforced.has(197))
  s.walls.add(97);s.walls.add(142);s.reinforced.add(142)
  march(s,'adad')
  assert.ok(s.obstacles.has(97)&&!s.walls.has(97)&&s.walls.has(142))
  assert.ok(s.bridges.every(p=>!s.obstacles.has(p)))
  assert.ok(!create(6).obstacles.has(97))
  march(s,'adada')
  assert.ok(!s.obstacles.has(97)&&!s.obstacles.has(142))
})
test('ghost leaves tracks, vanishes for three turns and is revealed by lantern',()=>{
  const s=create(7)
  s.pickups.clear()
  march(s,'dadad')
  assert.equal(s.footprints.length,3)
  for(const k of 'ada'){
    assert.ok(hiddenGhost(s))
    march(s,k)
  }
  assert.ok(!hiddenGhost(s))
  s.pickups.set(197,'Lantern')
  march(s,'dadad')
  assert.ok(!hiddenGhost(s)&&s.light>0)
})
test('twins pursue the castle independently and mirror walls last after the echo fades',()=>{
  const s=create(8)
  s.pickups=new Map([[171,'Mirror']])
  march(s,'a')
  assert.ok(s.dragon!==16&&s.twin!==28)
  march(s,'a')
  assert.equal(s.echo,174)
  march(s,'dadda')
  assert.equal(s.echo,null)
  assert.ok(s.walls.has(174))
  s.twin=203
  march(s,'d')
  assert.equal(s.outcome,'lost')
})
test('king cycles through three powers, or loses them to lit towers',()=>{
  for(const disabled of [false,true]){
    const s=create(9,()=>.33)
    s.hero=18
    s.walls=new Set([s.hero])
    if(disabled)s.lit=new Set(['Fire','Ice','Shadow'])
    assert.equal(s.size,21)
    assert.equal(s.neighbors(20).includes(21),false)
    march(s,'da'.repeat(5))
    assert.equal(s.form,'Fire')
    assert.equal(s.burn!=null,!disabled)
    march(s,'da')
    assert.equal(s.form,'Ice')
    assert.equal(s.ice.size>0,!disabled)
    march(s,'da'.repeat(4)+'d')
    assert.equal(s.form,'Shadow')
    assert.equal(s.event==='Teleported',!disabled)
    march(s,'ad'.repeat(5))
    assert.equal(s.form,'Fire')
  }
})

test('adjacent twins cannot escape through each other',()=>{
  const s=create(8)
  s.twin=s.dragon+1
  for(const d of [s.dragon,s.twin]){
    for(const p of s.neighbors(d))if(p!==s.dragon&&p!==s.twin)s.walls.add(p)
  }
  march(s,'a')
  assert.equal(s.outcome,'won')
})

test('new pickups avoid hazards and towers, and a fresh board resets all powers',()=>{
  for(let i=6;i<10;i++){
    for(let k=0;k<100;k++){
      const s=create(i,()=>k/100)
      assert.equal(s.pickups.size,1)
      const [p]=s.items
      assert.ok(!s.obstacles.has(p)&&!s.towers.has(p))
      assert.ok(![s.dragon,s.hero,s.twin,s.home,...s.flood,...s.bridges].includes(p))
    }
  }
})

test('Emerald Lake keeps its original shoreline and starting positions',()=>{
  const s=create(0)
  assert.deepEqual([s.size,s.hero,s.dragon,s.home],[15,196,16,208])
  assert.deepEqual([...s.obstacles],[81,82,83,95,96,97,98,99,109,110,111,112,113,114,115,125,126,127,128,129,130,141,142,143])
  assert.deepEqual(s.tiles.lake,s.obstacles)
})

test('every terrain map has connected paths, safe starts and distinct terrain tiles',()=>{
  for(let i=1;i<levels.length;i++){
    const s=create(i)
    const natural=Object.entries(s.tiles).filter(([type,tiles])=>type!=='bridge'&&tiles.size)
    assert.equal(natural.length,i===9?3:2,s.name)
    const seen=new Set()
    for(const [type,tiles] of Object.entries(s.tiles))for(const p of tiles){
      assert.ok(p>=0&&p<s.size*s.size&&!seen.has(p),s.name+' tile '+p)
      seen.add(p)
      assert.equal(s.obstacles.has(p),type!=='bridge')
    }
    const fromKnight=s.routes(s.hero,new Set())
    const fromDragon=s.routes(s.dragon,new Set())
    assert.equal(fromKnight.size+s.obstacles.size,s.size*s.size)
    for(const p of [s.hero,s.dragon,s.home,...s.towers.keys(),...s.flood]){
      assert.ok(!seen.has(p),s.name+' start or feature '+p)
    }
    for(const p of s.bridges){
      assert.ok(fromKnight.has(p)&&fromDragon.has(p))
      assert.ok(!s.routes(s.hero,new Set([p])).has(p))
    }
  }
})

test('the knight can seal River Keep by warding the bridge crossings',()=>{
  const s=create(2)
  assert.ok(s.routes(s.home,s.walls).has(s.dragon))
  assert.ok(!s.routes(s.home,new Set(s.bridges)).has(s.dragon))
  march(s,'wwwdwawwwwwwdd')
  assert.ok(s.blocked)
  assert.ok(s.bridges.some(p=>s.walls.has(p)))
})
