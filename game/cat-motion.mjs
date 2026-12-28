import { Bone, DynamicDrawUsage, Float32BufferAttribute, Group, MathUtils, Quaternion, Skeleton, SkinnedMesh, Uint16BufferAttribute, Vector3 } from 'three'
import { makeCat } from '../cats.mjs'
import { Shape } from '../geometry.mjs'

const scale = .026
const { sin, cos, exp, PI, atan2, hypot, max, min } = Math
const { smoothstep, clamp, lerp, damp } = MathUtils
const pulse = (x, at, width) => exp(-(((x - at) / width) ** 2))
const windowed = (x, a, b, c, d) => smoothstep(x, a, b) * (1 - smoothstep(x, c, d))

// The studio models have a solid voxel leg. Bend that same surface at
// the elbow and bind the lowest two rows to the paw for a seamless ankle.
function rigLeg(leg, index) {
  const home = leg.position.clone()
  const fore = index % 2 === 0
  const side = Math.sign(home.x)
  const half = (home.y - 1.24) / 2
  const limb = leg.getObjectByName('Lauf')
  limb.updateMatrix()
  const geometry = limb.geometry.applyMatrix4(limb.matrix)
  const pos = geometry.attributes.position
  const joints = new Uint16Array(pos.count * 4)
  const weights = new Float32Array(pos.count * 4)
  for (let i = 0; i < pos.count; i++) {
    const w = smoothstep(-pos.getY(i), half - 1.35, half + 1.35)
    const ankle = 1 - smoothstep(home.y + pos.getY(i), 1.5, 3.25)
    joints[i * 4 + 1] = 1
    joints[i * 4 + 2] = 2
    weights[i * 4] = 1 - w
    weights[i * 4 + 1] = w * (1 - ankle)
    weights[i * 4 + 2] = w * ankle
  }
  geometry.setAttribute('skinIndex', new Uint16BufferAttribute(joints, 4))
  geometry.setAttribute('skinWeight', new Float32BufferAttribute(weights, 4))
  const upper = new Bone(), lower = new Bone(), paw = new Bone()
  lower.position.y = -half
  paw.position.y = -home.y
  const mesh = new SkinnedMesh(geometry, limb.material)
  mesh.name = limb.name
  mesh.castShadow = mesh.receiveShadow = true
  mesh.frustumCulled = false
  mesh.add(upper, lower, paw)
  mesh.bind(new Skeleton([upper, lower, paw]))
  leg.remove(limb)
  for (const piece of [...leg.children]) {
    piece.position.y += home.y
    paw.add(piece)
  }
  leg.add(mesh)

  function place(shoulderY, shoulderZ, pawY, pawZ, curl, flex) {
    leg.position.set(home.x, shoulderY, home.z + shoulderZ)
    paw.position.set(0, pawY - shoulderY, pawZ - shoulderZ)
    paw.rotation.x = curl
    const down = shoulderY - pawY - 1.24 * cos(curl)
    const forward = pawZ - shoulderZ + 1.24 * sin(curl)
    const length = max(.01, hypot(forward, down))
    // Foreleg elbows point back, hind knees forward. Use the same mid-joint
    // for both bones, even during the short follow-through of a paw swipe.
    const angle = -atan2(forward, down)
    const freeAngle = max(0, 1.04 + .36 * smoothstep(pawY, 0, 1.35) - Math.abs(angle))
    const bend = (fore ? -1 : 1) * min(half * .74, flex, .5 * length * Math.tan(freeAngle))
    const offset = atan2(2 * bend, length)
    upper.rotation.x = angle - offset
    lower.rotation.x = angle + offset
    lower.position.set(0, -.5 * down + bend * forward / length, .5 * forward + bend * down / length)
    upper.scale.y = lower.scale.y = hypot(length * .5, bend) / half
  }
  return { fore, side, home, place, level:0, skeleton: mesh.skeleton }
}

// The studio tail has diagonal end faces. Keep each join on the bisector of
// the moving links, including when a bushy tail straightens in a sprint.
function fitTail(links, specs) {
  const normal = new Vector3(), inverse = new Quaternion()
  const overlap = .069
  const parts = links.map((link, i) => {
    const length = specs[i][1]
    const pos = link.getObjectByName('Schwanzfell').geometry.attributes.position
    pos.setUsage(DynamicDrawUsage)
    const base = i ? Math.tan(link.rotation.x * .5) : 0
    const tip = links[i+1] ? -Math.tan(links[i+1].rotation.x * .5) : 0
    const fractions = new Float32Array(pos.count)
    for (let j = 0; j < pos.count; j++) {
      const start = pos.getZ(j) * base - overlap
      fractions[j] = (pos.getY(j) - start) / (length + overlap + pos.getZ(j) * tip - start)
    }
    return { length, pos, fractions }
  })
  return () => {
    for (let i = 0; i < parts.length; i++) {
      const { length, pos, fractions } = parts[i]
      normal.set(0, 1, 0)
      if (i) normal.applyQuaternion(inverse.copy(links[i].quaternion).invert())
      const bx = -normal.x / (1 + normal.y), bz = -normal.z / (1 + normal.y)
      normal.set(0, 1, 0)
      if (links[i+1]) normal.applyQuaternion(links[i+1].quaternion)
      const tx = -normal.x / (1 + normal.y), tz = -normal.z / (1 + normal.y)
      for (let j = 0; j < pos.count; j++) {
        const x = pos.getX(j), z = pos.getZ(j)
        pos.setY(j, lerp(bx*x + bz*z - overlap, length + tx*x + tz*z + overlap, fractions[j]))
      }
      pos.needsUpdate = true
    }
  }
}

export function makePlayer(index, coat = index) {
  const cat = makeCat(index, coat)
  const root = new Group()
  root.name = cat.m.name
  root.add(cat.root)
  cat.root.scale.setScalar(scale)
  const { spine, ball: head, tail, ears, eyes, m } = cat
  spine.add(tail[0])
  const legs = cat.legs.map(rigLeg)
  const tailRest = tail.map(link => link.rotation.clone())
  const updateTail = fitTail(tail, m.tail)
  tail[0].rotation.order = 'YXZ'
  const headRest = head.position.clone()
  const pivot = new Vector3(0, m.body[3] + m.body[1] * .58, 0)
  const centre = new Vector3()
  const mouth = new Shape()
    .block(0, 0, 0, .92, .81, .10, '#382134')
    .block(0, -.22, .06, .65, .31, .06, '#F08088')
    .build(cat.head, 'Miau')
  mouth.position.set(0, m.eyes[1] - m.eyes[3] * .5 - 1.93, m.muzzle + .145)

  let stridePhase = 0, moving = 0, steer = 0, boxed = 0, crouched = 0
  let flight = 0, lastFall = 0, impact = 0, landingAge = 1
  const seed = index * 1.793

  function update({time = 0, dt = 0, speed = 0, vy = 0, grounded = true, action = 'idle', phase = 0, turn = 0, pawOffset} = {}) {
    dt = clamp(dt, 0, .1)
    speed = clamp(speed, 0, 5.3)
    const t = time + seed
    const trot = smoothstep(speed, .75, 2.25)
    const run = smoothstep(speed, 2.65, 4.7)
    moving = damp(moving, smoothstep(speed, .02, .44), 18, dt)
    steer = damp(steer, clamp(turn * .21, -1, 1), 9, dt)
    boxed = damp(boxed, +(action === 'box'), 15, dt)
    crouched = damp(crouched, +(action === 'crouch'), 19, dt)
    if (!grounded) {
      flight = min(1, flight + dt * 13)
      lastFall = max(lastFall, -vy)
    } else {
      if (flight > 0) {
        landingAge = 0
        impact = clamp(lastFall / 5.6, .28, 1)
      }
      flight = lastFall = 0
      landingAge += dt
    }
    const land = impact * windowed(landingAge, 0, .056, .064, .24)
    const settle = impact * (1 - smoothstep(landingAge, 0, .16))
    const lift = smoothstep(vy, -1.5, 5)
    const tuck = pulse(vy, 0, 3.2)
    const meow = action === 'meow' ? windowed(phase, 0, .24, .52, .98) : 0
    const paw = action === 'paw' ? windowed(phase, 0, .24, .53, 1) : 0
    const swat = paw * windowed(phase, .2, .42, .48, .8)
    const purr = action === 'purr' ? windowed(phase, 0, .2, .76, 1) : 0
    const rub = purr * sin(phase * 2 * PI)
    const low = max(crouched, boxed, land, purr * .74)
    const power = moving * (1 - flight) * (1 - settle) * (1 - boxed) * (1 - crouched * .55)
    const stride = .345 + speed * .182
    if (grounded) stridePhase = (stridePhase + dt * speed / stride) % 1
    const cycle = 2 * PI * stridePhase
    const roll = sin(cycle) * power
    const bob = lerp(-cos(2 * cycle), sin(cycle - .75), run) * power
    const breath = sin(t * 3.12)
    // Tilt the spine slightly across the four paws on soft, uneven surfaces.
    let slope=0,lean=0,level=0
    for(const leg of legs){
      const offset=pawOffset?pawOffset(leg.home.x*scale,leg.home.z*scale+.015)/scale:0
      leg.level=grounded?damp(leg.level,offset,33,dt):0
      slope+=leg.level*(leg.fore?-.024:.024)
      lean+=leg.level*leg.side*.033
      level+=leg.level*.135
    }
    const drop = low * min(3.35, m.body[3] * .48)
    const squash = level + (.12 * breath + (.26 + .56 * run) * bob) - drop + .28 * meow
    const pitch = slope + .025 * bob + .045 * land + .18 * settle - .18 * boxed + .055 * crouched + .08 * paw
      - flight * clamp(vy * .047, -.235, .29) + run * roll * .066
    spine.rotation.set(pitch, .034 * roll, lean -.027 * roll - .069 * steer - .068 * paw)
    centre.copy(pivot).applyQuaternion(spine.quaternion)
    spine.position.copy(pivot).sub(centre)
    spine.position.x += .19 * roll + .29 * paw + .36 * rub
    spine.position.y += squash
    spine.position.z += .5 * swat - .34 * land - .48 * boxed

    for (const { fore, side, home, place, level:foot } of legs) {
      const offset = (side > 0 ? lerp(.5, .088, run) : 0) + (fore ? 0 : .29 + .21 * trot)
      const u = (stridePhase + offset) % 1
      const contact = lerp(.615 - .161 * trot, .235, run)
      const swing = smoothstep(u, contact, 1)
      const wave = sin(PI * swing)
      // During contact this changes by exactly the distance walked, in model units.
      const strideZ = (contact * .5 - u + swing) * stride / scale * power
      const strideY = wave * (1.42 + .83 * trot + .83 * run) * power
      const swipe = fore && side < 0
      const knead = fore ? purr * max(0, side * sin(phase * PI * 6)) : 0
      const airZ = flight * (fore ? 5.9 - 2.3 * tuck : -5.3 + 4.8 * tuck)
        + settle * (fore ? 4.7 : -4.1)
      const airY = flight * (fore ? .45 + 3.95 * lift + 1.8 * tuck : 1.55 + 2.45 * tuck)
      const z = strideZ + airZ + (swipe ? 1.4 * paw + 8.6 * swat : 0)
        + (fore ? -.65 : 1.44) * boxed + .78 * knead
      const y = strideY + airY + (swipe ? 5.75 * paw - 1.65 * swat : 0) + 1.2 * knead
      const curl = clamp(.33 * wave * cos(swing * PI) * power + .23 * flight - .42 * swat * +swipe, -y * .18, y * .18)
      const shoulderY = home.y + squash - pitch * home.z + spine.rotation.z * home.x
      const shoulderZ = .255 * strideZ + .21 * airZ + (swipe ? 1.26 * swat : 0) - .35 * boxed
      const flex = .10 + .54 * power + .84 * strideY + 1.83 * low + 1.54 * flight + .62 * knead + (swipe ? 1.95 * (paw - swat) : 0)
      place(shoulderY, shoulderZ, y+foot, z, curl, flex)
    }

    head.position.copy(headRest)
    head.position.y += 1.35 * boxed - .12 * bob + .14 * rub
    head.rotation.set(-.04 - .46 * pitch + .023 * sin(t * 2.16) - .026 * bob - .33 * meow + .14 * paw + .1 * rub,
      .11 * sin(t * 1.13) * (1 - moving) + .27 * steer + .24 * rub - .09 * paw,
      .036 * sin(t * 1.72) + .024 * roll - .12 * meow - .19 * rub, 'YXZ')
    mouth.visible = meow > .09
    mouth.scale.y = max(.01, meow)
    const blink = pulse(t % 4.32, 1.08, .066)
    for (const eye of eyes) eye.scale.y = 1 - .947 * max(blink, purr * .86)
    for (let i = 0; i < 2; i++) {
      const flick = pulse((t + i * .12) % 3.75, .62, .073)
      ears[i].rotation.x = -.075 - .31 * run * power - .17 * flight + .26 * flick + .11 * meow
    }
    const stream = max(power * (.42 + .58 * run), flight * .94, settle * .91)
    for (let i = 0; i < tail.length; i++) {
      const q = tail[i].rotation, rest = tailRest[i]
      q.x = lerp(rest.x, i ? rest.x * .27 : -1.58, stream) + .022 * sin(2.4 * t - .6 * i)
      q.y = i ? .009 * sin(2 * t - i) : .195 * sin(1.47 * t) - .39 * steer
      q.z = rest.z + (.035 + .0045 * i) * sin(2.32 * t - .55 * i) + .022 * sin(cycle - i * .28) * power
    }
    updateTail()
  }

  update()
  return {root, head, update, dispose() {
    for (const leg of legs) leg.skeleton.dispose()
    root.traverse(o => o.geometry?.dispose())
    root.removeFromParent()
  }}
}
