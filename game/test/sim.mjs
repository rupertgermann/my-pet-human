import {test} from 'node:test'
import assert from 'node:assert/strict'
import {makeGame} from '../sim.mjs'
import {original} from '../day.mjs'

const dt=1/60

function advance(game,finished,context){
  for(let i=0;i<25/dt;i++){
    game.update(dt)
    if(finished(game.world))return
  }
  assert.fail('Timed out during '+context)
}

function act(game,id){
  const action=id||game.near()||game.goal()
  assert.ok(game.allowed(action),'Unavailable action '+action)
  game.use(id)
  advance(game,w=>!w.onWay&&!w.busy&&w.c.grounded,action)
}

test('each daily wish can be fulfilled, with permanent rewards and no duplicate stickers',()=>{
  const profile=original(),wishes=new Set(),breakfasts=new Set()
  for(let day=1;day<=6;day++){
    profile.day=day
    profile.round=null
    const game=makeGame(profile)
    const {r}=game.world
    wishes.add(r.wish)
    act(game,'wake')
    breakfasts.add(game.goal())
    // Alternate explicit goal taps with the keyboard's nearby-action default.
    for(let i=0;i<16&&!r.finished;i++)act(game,day%2?game.goal():undefined)
    assert.equal(r.finished,true)
    assert.ok(r.done.includes(r.wish))
    assert.equal(r.earned,3)
    assert.equal(profile.hearts,day*3)
    assert.equal(new Set(profile.album).size,profile.album.length)
  }
  assert.equal(wishes.size,6)
  assert.deepEqual(breakfasts,new Set(['food','water']))
})

test('reloading a paused game of yarn keeps the next throw and awards one sticker after three catches',()=>{
  const profile=original()
  const game=makeGame(profile)
  for(const id of ['wake','play','catch'])act(game,id)
  const ball={...game.world.ball}
  game.use('catch')
  advance(game,w=>w.r.catches===2,'second throw')
  game.checkpoint()
  const saved=JSON.parse(JSON.stringify(profile))
  const restored=makeGame(saved)
  assert.deepEqual(restored.world.ball,ball)
  assert.equal(restored.goal(),'catch')
  const {r}=restored.world
  assert.equal(r.catches,1)
  act(restored,'catch')
  assert.ok(!r.done.includes('play'))
  act(restored,'catch')
  assert.equal(r.catches,3)
  assert.ok(r.done.includes('play'))
  assert.equal(saved.album.filter(id=>id==='play').length,1)
  assert.equal(restored.world.chasing,false)
  assert.ok(['food','water'].includes(restored.goal()))
})

test('a jump cancels a tap route, the cat can leave the cardboard box and jump down from the top perch',()=>{
  const game=makeGame(original())
  const {c,r}=game.world
  game.use('tower')
  for(let i=0;i<12;i++)game.update(dt)
  game.jump()
  advance(game,w=>!w.c.grounded,'takeoff')
  advance(game,w=>w.c.grounded,'landing')
  assert.ok(!game.world.onWay)
  assert.ok(!r.done.includes('tower'))
  act(game,'box')
  assert.equal(c.action,'box')
  game.meow()
  assert.equal(c.action,'box')
  game.jump()
  advance(game,w=>w.c.grounded,'leaving the box')
  assert.equal(c.y,0)
  assert.notEqual(c.action,'box')
  act(game,'tower')
  assert.ok(c.y>1.5)
  game.jump()
  for(let i=0;i<75;i++)game.update(dt,-1,0)
  assert.equal(c.y,0)
  assert.equal(c.grounded,true)
  act(game,'wake')
  assert.equal(game.world.h.action,'idle')
})

test('a detour to the coffee table persists, with wake-up still available',()=>{
  const profile=original()
  const game=makeGame(profile)
  act(game,'cup')
  const restored=makeGame(JSON.parse(JSON.stringify(profile)))
  assert.ok(restored.world.mug.y<.2)
  assert.ok(!restored.allowed('cup'))
  assert.equal(restored.goal(),'wake')
  act(restored,'wake')
  assert.equal(restored.world.cover,0)
})

test('taking the human off the computer for a cuddle counts as a break',()=>{
  const profile=original(),game=makeGame(profile)
  for(const id of ['wake','food','water'])act(game,id)
  assert.equal(game.world.h.action,'type')
  act(game,'sofa')
  assert.equal(game.world.r.shift,false)
  assert.equal(game.world.monitor,false)
  assert.notEqual(game.goal(),'desk')
  assert.equal(game.world.h.action,'sit')
  const resumed=makeGame(profile)
  assert.equal(resumed.world.h.action,'sit')
  for(const id of ['play','catch','catch','catch','sleep'])act(resumed,id)
  assert.equal(resumed.world.r.earned,3)
  assert.ok(!profile.album.includes('desk'))
})

test('the completed drink survives closing the page on the walk back to the desk',()=>{
  const profile=original(),game=makeGame(profile)
  act(game,'wake');act(game,'food');game.use('water')
  advance(game,w=>w.busy==='shift'&&w.h.action==='walk','walk to the desk')
  game.checkpoint()
  const restored=makeGame(profile)
  assert.ok(restored.world.r.done.includes('water'))
  advance(restored,w=>!w.busy,'sitting back down')
  assert.ok(restored.world.r.shift)
  assert.equal(restored.world.h.action,'type')
  assert.equal(restored.goal(),'desk')
})
