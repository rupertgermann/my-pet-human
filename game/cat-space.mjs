import {boxes,details} from './layout.mjs'
import {humanBoxes} from './human-collision.mjs'
import {makeNav} from './nav.mjs'

const {abs,min,max,hypot,sin,cos}=Math
const clamp=(v,lo,hi)=>max(lo,min(hi,v))
// The origin is between the paws. Each muzzle has a different reach.
const heads=[[.24,.21],[.18,.25],[.205,.27],[.245,.21],[.245,.215],[.245,.225]]
const lowStep=.132
const furniture=[...boxes,...details]
const walkable=b=>b.h<=lowStep&&b.step
const floorObstacles=furniture.filter(b=>!walkable(b)&&(b.base||0)<.58&&
  (boxes.includes(b)||!boxes.some(p=>abs(b.x-p.x)+b.w*.5<=p.w*.5&&abs(b.z-p.z)+b.d*.5<=p.d*.5)))
const near=(b,x,z,r)=>abs(x-b.x)<b.w*.5+r&&abs(z-b.z)<b.d*.5+r

export function catSpace(world,profile){
  const {c,h,ball,mug}=world
  const human=[],solids=[...furniture]
  const ballBox={id:'yarn',w:.34,d:.34}
  const cupBox={id:'cup',w:.25,d:.23}
  const door=Array.from({length:6},()=>({id:'door',w:.21,d:.21,h:2.22,base:.81}))
  function refresh(){
    humanBoxes(h,world.cover,profile.gender,human)
    solids.length=furniture.length
    solids.push(...human)
    cupBox.x=mug.x+.026;cupBox.z=mug.z+.109*sin(mug.rx)
    cupBox.h=mug.y+(mug.rx>1?.115:.235)
    solids.push(cupBox)
    if(ball.y<.24){
      ballBox.x=ball.x;ballBox.z=ball.z;ballBox.h=ball.y+.18
      solids.push(ballBox)
    }
    if(world.door>.01){
      const s=sin(world.door),a=cos(world.door)
      for(const [i,b] of door.entries()){
        b.x=5.545-a*(.1+.2*i)+.035*s;b.z=-2.995+s*(.1+.2*i)+.035*a
        solids.push(b)
      }
    }
  }
  refresh()

  // Take a snapshot only when plotting a route. The person never becomes an
  // obstacle in their own pathfinder, and the next tap sees their current pose.
  function path(from,to,id){
    const walls=floorObstacles.slice()
    if(h.action!=='sleep')walls.push(...human)
    if(cupBox.h<.4)walls.push(cupBox)
    if(ball.y<.24&&id!=='catch')walls.push(ballBox)
    // The head points along a corridor. Its width limits whether a turn
    // fits, while the forward probe below controls how close we can stop.
    return makeNav(walls).path(from,to,.29)
  }

  // Front and rear support are narrower than the fur. The nose can overhang
  // an edge without keeping the whole cat suspended above the floor.
  function surface(at,ceiling,yaw,ignoreBox){
    const x=.157*sin(yaw),z=.157*cos(yaw)
    let top
    for(const b of solids){
      if(b.h>ceiling||b.h<=(top?.h??0)||(ignoreBox&&b.id==='box'))continue
      if(near(b,at.x+x,at.z+z,.09)||near(b,at.x-x,at.z-z,.09)||near(b,at.x,at.z,.08))top=b
    }
    return top
  }
  function support(at,ceiling=Infinity,yaw=c.yaw,ignoreBox=false){
    return surface(at,ceiling,yaw,ignoreBox)?.h??0
  }
  function sleeperContact(){
    if(!c.grounded||h.action!=='sleep')return
    const b=surface(c,c.y+.003,c.yaw,false)
    // The hem and loose sides drape onto the mattress, away from the legs.
    if(human.includes(b)&&b.id!=='human-quilt-hem'&&b.id!=='human-quilt-sides')return b.id
  }

  // The leg rig samples the four individual contact patches. Only follow
  // nearby surfaces: a paw over a ledge must not stretch down to the floor.
  function pawOffset(side,along){
    if(!c.grounded||c.action==='box')return 0
    const a=cos(c.yaw),s=sin(c.yaw)
    const x=c.x+side*a+along*s,z=c.z+along*a-side*s
    let y=0
    for(const b of solids){
      if(b.h>y&&b.h<=c.y+.065&&near(b,x,z,.042))y=b.h
    }
    return y<c.y-.13?0:max(-.065,y-c.y)
  }

  // Use three upright contact circles, swept in small increments. Resolve
  // along the contact normal, so diagonal motion slides round a corner.
  function move(dx,dz,allowStep){
    const [nose,radius]=heads[profile.cat]
    const s=sin(c.yaw),a=cos(c.yaw),width=profile.cat===1||profile.cat===2?.168:.15
    const steps=max(1,Math.ceil(hypot(dx,dz)/.064))
    let jumpTo=0,changed=false
    function circle(offset,r,bottom,top){
      const ox=offset*s,oz=offset*a
      let x=c.x+ox,z=c.z+oz
      x=clamp(x,-5.80+r,5.80-r);z=clamp(z,-4.30+r,4.30-r)
      for(const b of solids){
        if(b.h<=bottom+.002||b.base>=top||!near(b,x,z,r))continue
        const u=x-b.x,v=z-b.z
        const nx=u-clamp(u,-b.w/2,b.w/2),nz=v-clamp(v,-b.d/2,b.d/2)
        const d2=nx*nx+nz*nz
        if(d2>=r*r-1e-10)continue
        if(b.step&&c.grounded){
          if(b.h<=c.y+lowStep)continue
          if(allowStep&&b.h<=c.y+.62&&(nx*dx+nz*dz<0))jumpTo=max(jumpTo,b.h)
        }
        if(d2>1e-10){
          const push=r/Math.sqrt(d2)-1
          x+=nx*push;z+=nz*push
        }else{
          // A moving obstacle or a restored save may already overlap us.
          const mx=b.w/2+r-abs(u),mz=b.d/2+r-abs(v)
          if(mx<mz)x+=u<0?-mx:mx
          else z+=v<0?-mz:mz
        }
        changed=true
      }
      c.x=x-ox;c.z=z-oz
    }
    for(let i=0;i<steps;i++){
      c.x+=dx/steps;c.z+=dz/steps
      for(let j=0;j<4;j++){
        changed=false
        circle(-.09,width,c.y,c.y+.40)
        circle(.10,width,c.y,c.y+.43)
        circle(nose,radius,c.y+(profile.cat===1||profile.cat===2?.168:.205),c.y+.60)
        if(!changed)break
      }
    }
    return jumpTo
  }
  function ground(){
    let y=support(c,c.y+.003)
    if(c.grounded){
      const next=support(c,c.y+lowStep)
      if(next>y&&solids.some(b=>b.h===next&&b.step&&near(b,c.x,c.z,.21)))y=next
    }
    return y
  }
  // Limit an upward jump under a shelf or an open refrigerator door.
  function ceiling(){
    let limit=Infinity
    for(const b of solids){
      if(b.base>c.y+.56&&near(b,c.x,c.z,.19))limit=min(limit,b.base-.575)
    }
    return limit
  }
  return {refresh,path,move,ground,support,ceiling,pawOffset,sleeperContact}
}
