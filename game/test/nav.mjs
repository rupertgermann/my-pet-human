import {test} from 'node:test'
import assert from 'node:assert/strict'
import {makeNav} from '../nav.mjs'
import {boxes,start,stops} from '../layout.mjs'

const p=(x,z)=>({x,z})
const close=(a,b)=>assert(Math.hypot(a.x-b.x,a.z-b.z)<1e-6,
  `expected ${JSON.stringify(b)}, received ${JSON.stringify(a)}`)

test('the human can travel between every pair of stations and the cat can reach each from spawn',()=>{
  const nav=makeNav(boxes)
  for(const from of [start,...Object.values(stops)]) for(const to of Object.values(stops)){
    const radius=from===start?.19:.24
    assert(nav.free(from,radius))
    let current=from
    for(const step of nav.path(from,to,radius)){
      let delta=Math.hypot(step.x-current.x,step.z-current.z)
      while(delta>1e-7){
        const scale=Math.min(1,.07/delta)
        const next=nav.move(current,(step.x-current.x)*scale,(step.z-current.z)*scale,radius)
        assert(nav.free(next,radius))
        const remaining=Math.hypot(step.x-next.x,step.z-next.z)
        assert(remaining<delta-1e-8,'blocked route')
        current=next
        delta=remaining
      }
    }
    close(current,to)
  }
})

test('wall sweeps prevent tunnelling, slide and permit jumping above a surface',()=>{
  const nav=makeNav([{x:0,z:0,w:1,d:2,h:.7},{x:0,z:0,w:.5,d:.5,h:1.04}])
  close(nav.move(p(-2,-.4),4,1,.2),p(-.7,.6))
  close(nav.move(p(-2,.6),4,0,.2,.7),p(2,.6))
  close(nav.move(p(-2,0),4,0,.2,.7),p(-.45,0))
  assert.equal(nav.floor(p(0,0),.07,.75),.7)
  assert.equal(nav.floor(p(0,0)),1.04)
  assert.equal(nav.floor(p(0,0),.07,.5),0)
})

test('blocked targets, slight overlap and unreachable free spaces use the nearest reachable point',()=>{
  const nav=makeNav([{x:0,z:0,w:1,d:12,h:1}])
  close(nav.path(p(-2,0),p(1,1),.2).at(-1),p(-.7,1))
  close(nav.path(p(-2,0),p(0,0),.2).at(-1),p(-.7,0))
  close(nav.move(p(-.69,0),-.1,0,.2),p(-.8,0))
  close(nav.move(p(-4,0),-8,20,.2),p(-5.6,4.1))
})
