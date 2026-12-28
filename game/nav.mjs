const EPS = 1e-8
const clamp = (n, extent) => Math.max(-extent, Math.min(n, extent))
const distance = (a,b) => Math.hypot(a.x-b.x, a.z-b.z)

// The same clearance is used by the click routes and the sliding controller.
// Touching a face is allowed, crossing its interior is not.
export function makeNav(boxes) {
  const profiles = new Map()
  function profile(radius) {
    if (!profiles.has(radius)) {
      const walls = boxes.map(({x,z,w,d,h}) => ({
        left:x-w/2-radius, right:x+w/2+radius,
        back:z-d/2-radius, front:z+d/2+radius, h
      }))
      profiles.set(radius, {walls, limitX:5.8-radius, limitZ:4.3-radius})
    }
    return profiles.get(radius)
  }

  function floor({x,z}, radius=.07, ceiling=Infinity) {
    let y = 0
    for (const b of boxes) {
      if (b.h > y && b.h <= ceiling && Math.abs(x-b.x) <= b.w/2+radius+EPS
          && Math.abs(z-b.z) <= b.d/2+radius+EPS) y = b.h
    }
    return y
  }

  function free({x,z}, radius=.19, feet=0) {
    const {walls,limitX,limitZ} = profile(radius)
    if (Math.abs(x)>limitX+EPS || Math.abs(z)>limitZ+EPS) return false
    for (const b of walls) {
      if (b.h>feet+.02 && x>b.left+EPS && x<b.right-EPS
          && z>b.back+EPS && z<b.front-EPS) return false
    }
    return true
  }

  // Swept slab test, with the time and normal of the first blocking surface.
  function hit(a,b,walls,feet) {
    const dx=b.x-a.x, dz=b.z-a.z
    let time=1, blockX
    for (const box of walls) {
      if (box.h<=feet+.02) continue
      if (Math.max(a.x,b.x)<=box.left+EPS || Math.min(a.x,b.x)>=box.right-EPS ||
          Math.max(a.z,b.z)<=box.back+EPS || Math.min(a.z,b.z)>=box.front-EPS) continue
      const tx=dx ? ((dx>0?box.left:box.right)-a.x)/dx : -Infinity
      const tz=dz ? ((dz>0?box.back:box.front)-a.z)/dz : -Infinity
      const entry=Math.max(tx,tz)
      if (entry>=time) continue
      const leaveX=dx ? ((dx>0?box.right:box.left)-a.x)/dx : Infinity
      const leaveZ=dz ? ((dz>0?box.front:box.back)-a.z)/dz : Infinity
      if (entry+EPS>=Math.min(leaveX,leaveZ)) continue
      time=Math.max(0,entry)
      blockX=tx>tz
    }
    return time===1 ? null : {time,blockX}
  }

  // For a blocked tap, the nearest reachable point is on an edge, at a
  // corner, or at the intersection of two overlapping furniture footprints.
  function nearest(p,radius,feet,route) {
    const {walls,limitX,limitZ}=profile(radius)
    const goal={x:clamp(p.x,limitX), z:clamp(p.z,limitZ)}
    if (free(goal,radius,feet)) {
      const direct=route(goal)
      if (direct) return direct
    }
    const xs=[goal.x,-limitX,limitX], zs=[goal.z,-limitZ,limitZ]
    for (const b of walls) if (b.h>feet+.02) {
      xs.push(b.left,b.right)
      zs.push(b.front,b.back)
    }
    let best=null, nearestSq=Infinity
    for (const x of xs) for (const z of zs) {
      const ds=(x-p.x)**2+(z-p.z)**2
      if (ds>nearestSq+EPS || !free({x,z},radius,feet)) continue
      const candidate=route({x,z})
      if (candidate && (ds<nearestSq-EPS || candidate.cost<best.cost)) {
        best=candidate
        nearestSq=ds
      }
    }
    return best
  }

  function recover(p,radius,feet) {
    return free(p,radius,feet) ? p : nearest(p,radius,feet,point=>({point,cost:0}))?.point
  }

  function move(pos,dx,dz,radius=.19,feet=0) {
    const a=recover(pos,radius,feet)
    if (!a) return {x:pos.x,z:pos.z}
    const {walls,limitX,limitZ}=profile(radius)
    const b={x:clamp(a.x+dx,limitX),z:clamp(a.z+dz,limitZ)}
    const h=hit(a,b,walls,feet)
    if (!h) return b
    const contact={x:a.x+(b.x-a.x)*h.time,z:a.z+(b.z-a.z)*h.time}
    if (h.blockX) b.x=contact.x
    else b.z=contact.z
    const slide=hit(contact,b,walls,feet)
    if (!slide) return b
    return {x:contact.x+(b.x-contact.x)*slide.time,z:contact.z+(b.z-contact.z)*slide.time}
  }

  function path(from,to,radius=.19,feet=0) {
    const start=recover(from,radius,feet)
    if (!start) return []
    const {walls}=profile(radius)
    const clear=(a,b)=>!hit(a,b,walls,feet)
    const prefix=distance(start,from)>EPS ? [{x:start.x,z:start.z}] : []
    if (free(to,radius,feet) && clear(start,to)) {
      if (distance(start,to)>EPS) prefix.push({x:to.x,z:to.z})
      return prefix
    }

    // Only exposed corners can turn the shortest path around furniture.
    const corners=[start]
    for (const b of walls) if (b.h>feet+.02) {
      for (const x of [b.left,b.right]) for (const z of [b.back,b.front]) {
        if (free({x,z},radius,feet)) corners.push({x,z})
      }
    }
    const cost=corners.map(()=>Infinity), prev=[], visited=[]
    cost[0]=0
    while (true) {
      let i=-1, least=Infinity
      for (let j=0;j<corners.length;j++) if (!visited[j] && cost[j]<least) {
        i=j
        least=cost[j]
      }
      if (i<0) break
      visited[i]=true
      for (let j=0;j<corners.length;j++) {
        if (visited[j]) continue
        const score=least+distance(corners[i],corners[j])
        if (score+EPS<cost[j] && clear(corners[i],corners[j])) {
          cost[j]=score
          prev[j]=i
        }
      }
    }
    const result=nearest(to,radius,feet,point=>{
      let via=-1, total=Infinity
      for (let j=0;j<corners.length;j++) {
        const score=cost[j]+distance(corners[j],point)
        if (score+EPS<total && clear(corners[j],point)) {
          total=score
          via=j
        }
      }
      return via<0 ? null : {point,via,cost:total}
    })
    if (!result) return prefix
    const route=[]
    for (let i=result.via;i>0;i=prev[i]) route.push(corners[i])
    route.reverse()
    if (distance(result.point,corners[result.via])>EPS) route.push(result.point)
    return prefix.concat(route)
  }
  return {path,move,free,floor}
}
