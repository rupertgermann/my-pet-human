import {test} from 'node:test'
import assert from 'node:assert/strict'
import {makeGame} from '../sim.mjs'
import {original,newDay} from '../day.mjs'

const dt=1/72
function walk(game,n,x=0,z=0,fast=false){
  for(let i=0;i<n;i++)game.update(dt,x,z,fast)
}
function finish(game,id){
  game.use(id)
  for(let i=0;i<18/dt;i++){
    game.update(dt)
    if(!game.world.busy&&!game.world.onWay&&game.world.c.grounded)break
  }
  assert.ok(game.world.r.done.includes(id),'could not reach '+id)
}

test('all six cats can cross a sleeper, reload on the quilt, and wake either human',()=>{
  for(const gender of ['man','woman'])for(let cat=0;cat<6;cat++){
    const profile={...original(),cat,gender}
    const game=makeGame(profile)
    walk(game,13,-1,0)
    walk(game,12)
    game.jump()
    walk(game,39,0,-1)
    walk(game,9)
    const {c}=game.world
    assert(c.grounded&&c.y>.93&&c.y<1.04,'standing on the quilt')
    game.checkpoint()
    const restored=makeGame(structuredClone(profile))
    assert.equal(restored.world.c.y,c.y)
    walk(restored,8,0,-1)
    walk(restored,9)
    assert(restored.world.c.y>.91,'standing on the chest')
    walk(restored,20,0,-1)
    walk(restored,38)
    assert(restored.world.c.y>1.10,'standing on the head')
    finish(restored,'wake')
    assert.equal(restored.world.cover,0)
    assert(restored.world.c.y<.7,'standing on the empty mattress')
  }
})

test('pacing wakes the sleeper sooner than kneading, with one saved wake and no meow',()=>{
  for(const gender of ['man','woman'])for(let cat=0;cat<6;cat++){
    const profile={...original(),cat,gender}
    const game=makeGame(profile)
    walk(game,13,-1,0)
    walk(game,12)
    game.jump()
    walk(game,39,0,-1)
    walk(game,9)
    assert.equal(game.world.busy,null,'a single landing is not enough')
    game.checkpoint()
    const paced=makeGame(structuredClone(profile))
    for(let i=0;i<2/dt&&!paced.world.busy;i++)paced.update(dt,0,i%36<18?-1:1)
    assert.equal(paced.world.busy,'wake')
    walk(game,2/dt)
    assert.equal(game.world.h.action,'sleep')
    assert.equal(game.world.c.action,'purr')
    walk(game,7/dt)
    const {round,album}=profile
    assert.deepEqual(round.done,['wake'])
    assert.deepEqual(album,['wake'])
    assert.equal(round.meows,0)
    assert.equal(round.savedHuman.action,'idle')
    assert.equal(game.world.cover,0)
    assert.equal(makeGame(profile).goal(),'food')
  }
})

test('a brief visit followed by a nap on the empty side leaves the human asleep',()=>{
  const savedCat={x:-4.2,y:.947,z:-2.09,yaw:Math.PI/2}
  const game=makeGame({...original(),cat:5,round:{...newDay(1),savedCat}})
  walk(game,115)
  assert.equal(game.world.c.action,'purr')
  walk(game,19,1,0)
  walk(game,10/dt)
  assert.equal(game.world.c.y,.623)
  assert.equal(game.world.c.action,'idle')
  assert.equal(game.world.h.action,'sleep')
  assert.equal(game.world.h.stir,0)
  assert.equal(game.goal(),'wake')
})

test('the nose clears furniture and an awake person even when sprinting',()=>{
  const game=makeGame(original())
  const {c,h}=game.world
  walk(game,65,0,-1,true)
  assert(c.z>-.54&&c.z<-.47,'stops before the foot of the bed')
  finish(game,'wake')
  Object.assign(c,{x:h.x,y:0,ground:0,z:h.z+1.6,yaw:Math.PI})
  walk(game,45,0,-1,true)
  assert(c.z-h.z>.58,'cannot run through a standing human')
  Object.assign(c,{x:4.9,z:-1.6,y:0,ground:0,yaw:Math.PI})
  game.jump()
  walk(game,90,0,-1,true)
  assert(c.z>-2.46&&c.z<-2.30,'the fridge blocks a sprint jump')
})

test('the widest cat can leave the narrow gaps by the nightstand and sofa',()=>{
  for(const [x,z,id] of [[-2.519,-3.986,'water'],[-5.349,3.934,'tower']]){
    const round={...newDay(1),done:['wake'],savedCat:{x,y:0,z,yaw:0}}
    finish(makeGame({...original(),cat:2,round}),id)
  }
})

test('a chosen destination takes priority over an incidental yarn catch',()=>{
  const game=makeGame(original())
  finish(game,'wake')
  game.use('play')
  for(let i=0;i<18/dt&&!game.world.chasing;i++)game.update(dt)
  assert(game.world.chasing)
  finish(game,'tower')
  assert.equal(game.world.r.catches,0)
  assert.equal(game.world.c.y,1.645)
})
