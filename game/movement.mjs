import {makeNav} from './nav.mjs'
import {boxes,start} from './layout.mjs'
const {abs,min,max,hypot,sin,cos,atan2,PI}=Math
export const nav=makeNav(boxes)
export const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const heading=(a,b)=>atan2(b.x-a.x,b.z-a.z)
export const mix=(a,b,p)=>a+(b-a)*p
export const ease=p=>p*p*(3-2*p)
export const turn=(a,b)=>atan2(sin(b-a),cos(b-a))
export function steer(body,yaw,dt,k=15){
  const delta=turn(body.yaw,yaw)*(1-Math.exp(-k*dt))
  body.yaw+=delta
  body.turn=delta/max(.001,dt)
}
export function approach(body,dest,speed,dt){
  const d=dist(body,dest)
  if(d<1e-6)return true
  const p=min(1,speed*dt/d)
  steer(body,heading(body,dest),dt)
  body.x=mix(body.x,dest.x,p)
  body.z=mix(body.z,dest.z,p)
  body.speed=speed
  return p>=1
}
export function createCat(){
  return {...start,y:0,yaw:.67,ground:0,turn:0,vy:0,grounded:true,speed:0,action:'idle',phase:0}
}

// Click routes travel on the floor. A cat on a raised surface first gets
// a landing point with enough clearance for the whole body.
export function makeMover(c,space,feedback){
  let route=[],jump=null,buffer=0,velX=0,velZ=0,trigger=null,queued=null
  let destination=null,stuck=0
  if(c.grounded&&c.action!=='box'){
    if(c.y>.03)c.y=c.ground=space.support(c,c.y+.63)
    space.move(0,0,false)
  }
  function reset(){
    route=[];trigger=null;queued=null;destination=null;stuck=0;buffer=0;velX=velZ=0;c.speed=0
  }
  function bounce(){
    reset()
    if(c.action==='box'){
      hop({x:c.x,y:0,z:2.39},.47,.72)
      return
    }
    buffer=.14
  }
  function hop(to,duration,apex=.58,endYaw){
    const from={x:c.x,y:c.y,z:c.z,yaw:c.yaw}
    const face=dist(c,to)>.05?heading(c,to):c.yaw
    const box=c.action==='box'||(abs(to.x+.94)<.03&&abs(to.z-3.477)<.03)
    if(!box)to={...to,y:max(to.y,space.support(to,to.y+.12,endYaw??face))}
    // Travel earlier on the way down and later on the way up. This clears
    // the front lip of the tall scratching post as well as the table edge.
    const delta=from.y-to.y
    jump={to,duration:duration+max(0,abs(delta)-.7)*.14,
      apex:max(apex,abs(delta)*.5+.22),elapsed:0,from,face,endYaw,box}
    c.action='idle';c.phase=0;c.speed=0
    c.grounded=false;velX=velZ=0
    feedback('jump')
  }
  function land(y,strong=true){
    c.y=y;c.ground=y;c.vy=0;c.grounded=true
    if(strong)feedback('land')
  }
  function plot(to,id){
    reset()
    if(jump||!c.grounded){queued={to,id};return}
    const hidden=c.action==='box'
    route=space.path(c,to,id)
    destination=to;trigger=id
    if(c.y>.14||hidden){
      let point=hidden?{x:-.94,z:2.39}:route[0]
      if(!point)point=space.path(c,start)[0]
      if(!point){reset();return}
      if(dist(c,point)>1.65){
        const t=1.48/dist(c,point),middle={x:mix(c.x,point.x,t),z:mix(c.z,point.z,t)}
        if(nav.free(middle,.46))point=middle
      }
      route=space.path(point,to,id)
      hop({...point,y:0},.36+min(dist(c,point),1.9)*.088,hidden?.77:.38)
    }
  }
  function updateHop(dt){
    const j=jump
    const p=min(1,(j.elapsed+=dt)/j.duration)
    const {from,to,face,apex,endYaw,box}=j
    const f=ease(p+min(.20,max(-.20,(from.y-to.y)*.19))*4*p*(1-p))
    c.x=mix(from.x,to.x,f);c.z=mix(from.z,to.z,f)
    steer(c,endYaw!==undefined&&p>.50?endYaw:face,dt,23)
    const y=mix(from.y,to.y,p)+4*apex*p*(1-p)
    const below=space.support(c,max(from.y,to.y)+.16,c.yaw,box)
    c.y=max(below,y)
    c.vy=(to.y-from.y+4*apex*(1-2*p))/j.duration
    c.ground=space.support(c,c.y+.002,c.yaw,box)
    if(p===1){
      jump=null
      if(endYaw!==undefined)c.yaw=endYaw
      land(box?to.y:max(to.y,space.support(c,to.y+.12)))
    }
  }
  function lift(v){
    c.vy=v;c.grounded=false;c.action='idle'
    feedback('jump')
    buffer=0
  }
  function settle(dt){
    c.ground=space.ground()
    if(c.grounded&&c.ground>c.y)c.y=c.ground
    if(c.ground<c.y-.003)c.grounded=false
    if(!c.grounded){
      c.vy-=17.4*dt
      const top=c.vy>0?space.ceiling():Infinity
      c.y+=dt*c.vy
      if(c.y>top){c.y=top;c.vy=0}
      if(c.vy<0&&c.y<=c.ground)land(c.ground,c.vy< -1.6)
    }
  }
  function followRoute(dt){
    const target=route[0],distance=dist(c,target)
    const speed=min(4.32,max(1.48,distance*6))
    const dx=target.x-c.x,dz=target.z-c.z,scale=min(1,speed*dt/max(.0001,distance))
    if(distance>.001)steer(c,heading(c,target),dt)
    space.move(dx*scale,dz*scale,false)
    settle(dt)
    const remaining=dist(c,target)
    c.speed=max(0,(distance-remaining)/dt)
    stuck=distance-remaining<.001?stuck+dt:0
    if(remaining<.006||(stuck>.09&&remaining<.32)){
      route.shift();stuck=0
      if(!route.length)c.speed=0
    }else if(stuck>.23){
      route=space.path(c,destination,trigger);stuck=0
    }
  }
  function update(dt,x=0,z=0,fast=false){
    c.turn=0
    if(jump){updateHop(dt);return}
    if(queued&&c.grounded){const {to,id}=queued;plot(to,id);return}
    const axes=hypot(x,z)
    if(axes>0){
      route=[];trigger=null;queued=null
      if(c.action==='box'){bounce();return}
    }
    if(c.grounded&&buffer>0)lift(6.20)
    buffer=max(0,buffer-dt)
    if(route.length){followRoute(dt);return}
    if(trigger&&c.grounded){
      const id=trigger;trigger=null
      if(dist(c,destination)<1.02)return id
    }
    if(c.action==='box')return
    const follow=1-Math.exp(-dt*(c.grounded?21:10))
    const speed=(fast?5.08:3.26)/max(1,axes)
    velX=mix(velX,x*speed,follow);velZ=mix(velZ,z*speed,follow)
    if(axes)steer(c,atan2(x,z),dt,17)
    if(hypot(velX,velZ)<.008)velX=velZ=0
    const ox=c.x,oz=c.z
    const obstacle=space.move(velX*dt,velZ*dt,axes>0)
    c.speed=hypot(c.x-ox,c.z-oz)/dt
    if(obstacle>c.y){
      // A folded cover has several risers inside one stride.
      const ahead={x:c.x+.46*sin(c.yaw),z:c.z+.46*cos(c.yaw)}
      const top=max(obstacle,space.support(ahead,c.y+.61))
      lift(Math.sqrt(2*17.4*(top-c.y+.095)))
    }
    settle(dt)
  }
  return {reset,bounce,plot,hop,update,get target(){return trigger||queued?.id},
    get jumping(){return !!jump},get moving(){return !!route.length||!!queued}}
}
