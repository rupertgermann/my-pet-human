import * as T from 'three'
import {makeHouse} from './art/house.mjs'
import {gardenView,morningLight} from './art/light.mjs'
import {blob} from './art/kit.mjs'
import {makeHuman} from './human.mjs'
import {makePlayer} from './cat-motion.mjs'
import {boxes} from './layout.mjs'

const {sin,cos,min,max}=Math
const {damp,smoothstep}=T.MathUtils
const rad=Math.PI/180
const color=c=>new T.Color(c)

function lightRoom(scene){
  const sky=new T.HemisphereLight('#fff8f1','#ffe0e4',1.73)
  const sun=new T.DirectionalLight('#fff1d2',2.03)
  sun.position.set(6,10,5.9)
  sun.castShadow=true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-7.9,right:7.9,bottom:-7.5,top:7.5,near:1,far:30})
  sun.shadow.normalBias=.009
  sun.shadow.bias=-.00015
  sun.shadow.radius=2
  const rim=new T.DirectionalLight('#ffdfae',.78)
  rim.position.set(-5.4,2.1,-3.6)
  const lamps=[[-5.28,1.51,-3.26],[1.84,2.35,-3.09],[-2.2,2.34,2.07],[.72,1.63,-3.53],[4.4,2.3,1.1]]
    .map(([x,y,z])=>{const l=new T.PointLight('#ffb864',0,4.7,1.68);l.position.set(x,y,z);return l})
  scene.add(sky,sun,rim,...lamps)
  const honey=color('#ffdfba'),peach=color('#ffb783'),day=color('#fff2dc'),twilight=color('#b4c8ff')
  const blue=color('#f3f8ff'),pink=color('#ffdad4'),plum=color('#c3b0eb')
  function update(hour){
    const dusk=smoothstep(hour,15.5,19.5),night=smoothstep(hour,18.3,21.5)
    const dawn=1-smoothstep(hour,6,9)
    sun.color.copy(day).lerp(honey,dawn*.56).lerp(peach,dusk).lerp(twilight,night)
    sky.color.copy(blue).lerp(pink,dawn*.27+dusk*.47).lerp(twilight,night)
    sky.groundColor.copy(pink).lerp(plum,night)
    sky.intensity=1.6-.61*night-.13*dusk
    sun.intensity=1.79-.19*dusk-.87*night
    rim.intensity=.63+.28*dusk-.72*night
    rim.color.copy(honey).lerp(twilight,night)
    lamps.forEach((lamp,i)=>lamp.intensity=(i===0?.37:0)+(i===0?2.45:1.75)*(dusk*.25+night))
  }
  return {update,sun}
}

function tapTargets(){
  const v=new T.Vector3(),caster=new T.Raycaster(),flat=new T.Plane(new T.Vector3(0,1,0),0)
  const solids=boxes.map(({id,x,z,w,d,h})=>({id,region:new T.Box3(
    new T.Vector3(x-w/2,0,z-d/2),new T.Vector3(x+w/2,h,z+d/2))}))
  return (camera,u,vv)=>{
    caster.setFromCamera({x:u*2-1,y:1-vv*2},camera)
    const ray=caster.ray
    if(!ray.intersectPlane(flat,v))return
    let best=ray.origin.distanceToSquared(v)
    const hit={id:'floor',x:v.x,y:0,z:v.z}
    for(const {id,region} of solids){
      if(!ray.intersectBox(region,v))continue
      const dist=ray.origin.distanceToSquared(v)
      if(dist<best){best=dist;Object.assign(hit,{id,x:v.x,y:v.y,z:v.z})}
    }
    return hit
  }
}

export function makeView(canvas,gender='man'){
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,95)
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:true,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const {group,parts,outside}=makeHouse(scene)
  gardenView(outside)
  const lighting=lightRoom(scene)
  let person=makeHuman(gender)
  function selectHuman(value){
    if(gender===value)return
    const old=person.root
    gender=value
    person=makeHuman(value)
    scene.add(person.root)
    old.removeFromParent()
    old.traverse(part=>part.geometry?.dispose())
  }
  const catShadow=blob(.82,1.22,.39),personShadow=blob(1.2,.89,.34),ballShadow=blob(.63,.60,.36)
  const tap=tapTargets()
  const stream=new T.Mesh(new T.BoxGeometry(.035,.423,.035),new T.MeshBasicMaterial({color:'#95ecfa',transparent:true,opacity:.81}))
  stream.position.set(2.13,1.03,-3.605)
  stream.visible=false
  scene.add(person.root,catShadow,personShadow,ballShadow,stream)
  parts.stream=stream
  let cat,catIndex
  function select(index){
    if(index===catIndex)return
    catIndex=index
    cat?.dispose()
    cat=makePlayer(index)
    scene.add(cat.root)
  }
  select(4)
  const morning=morningLight(group,cat.root,person.root)
  const size={width:0,height:0,ratio:1}
  let quality=0,frames=0,slow=0
  function resize(){
    size.width=canvas.clientWidth;size.height=canvas.clientHeight
    size.ratio=size.width/size.height
    const dpr=window.devicePixelRatio||1,pixels=size.width*size.height
    const ratio=quality===0?min(max(1.66,dpr),2,Math.sqrt(4.4e6/pixels)):
      quality===1?min(1.13,dpr,Math.sqrt(1.2e6/pixels)):min(.85,Math.sqrt(.47e6/pixels))
    renderer.setPixelRatio(ratio)
    renderer.setSize(size.width,size.height,false)
  }
  resize()
  // Downsample on fast hardware. If several frames miss the budget,
  // reduce the 3D buffer independently of the full-resolution interface.
  function adapt(dt){
    if(quality===2||dt<=0)return
    frames++
    if(dt>.043)slow++
    if(frames>=16){
      if(slow>=10){
        quality++
        if(quality===1){
          lighting.sun.shadow.mapSize.set(1024,1024)
          renderer.shadowMap.type=T.BasicShadowMap
        }
        resize()
      }
      slow=frames=0
    }
  }
  const at=new T.Vector3(),p=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3()
  let cameraState=null
  function frame({x=0,y=0,z=0,height=8,az=23,el=36,u=.5,v=.5},dt=0){
    const target={x,y,z,height,az,el,u,v}
    if(!cameraState||!dt)cameraState=target
    else for(const key in target){
      const rate=key==='height'?4.5:key==='az'||key==='el'?5:7.9
      cameraState[key]=damp(cameraState[key],target[key],rate,dt)
    }
    const a=cameraState.az*rad,e=cameraState.el*rad,h=cameraState.height,w=h*size.ratio
    camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2
    right.set(cos(a),0,-sin(a))
    up.set(-sin(a)*sin(e),cos(e),-cos(a)*sin(e))
    at.set(cameraState.x,cameraState.y,cameraState.z)
      .addScaledVector(right,(.5-cameraState.u)*w).addScaledVector(up,(cameraState.v-.5)*h)
    camera.position.set(sin(a)*cos(e),sin(e),cos(a)*cos(e)).multiplyScalar(36).add(at)
    camera.lookAt(at)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function project(x,y,z){
    p.set(x,y,z).project(camera)
    return {x:(.5+p.x*.5)*size.width,y:(.5-p.y*.5)*size.height}
  }
  function actors(c,h,dt,time,pawOffset){
    cat.root.position.set(c.x,c.y,c.z)
    cat.root.rotation.y=c.yaw
    cat.update({...c,time,dt,pawOffset})
    person.root.position.set(h.x,h.y,h.z)
    person.root.rotation.y=h.yaw
    person.update({...h,dt,time})
    catShadow.position.set(c.x,(c.ground||0)+.023,c.z)
    catShadow.rotation.y=c.yaw
    catShadow.scale.setScalar(max(.46,1-(c.y-(c.ground||0))*.44))
    personShadow.visible=h.y<.10
    personShadow.position.set(h.x,.023,h.z)
    personShadow.rotation.y=h.yaw
    ballShadow.position.set(parts.yarn.position.x,.022,parts.yarn.position.z)
    ballShadow.scale.setScalar(max(.31,1-(parts.yarn.position.y-.19)*.4))
  }
  function props(world){
    const {cover,door,ring,mug,ball,tap,time,monitor}=world
    const blanket=parts.duvet
    blanket.visible=cover>.001
    blanket.scale.set(1,(.04+.96*cover)*(1+.014*sin(time*2.35)),.08+.92*cover)
    blanket.position.y=.575+.045*cover
    parts.alarm.rotation.z=ring
    parts.fridgeDoor.rotation.y=door
    parts.stream.visible=tap
    parts.wallpaper.visible=monitor
    parts.yarn.position.set(ball.x,ball.y,ball.z)
    parts.yarn.rotation.set(ball.spin,.17,ball.spin*.23)
    parts.cup.position.set(mug.x,mug.y,mug.z)
    parts.cup.rotation.set(mug.rx,mug.ry,0)
  }
  function draw(hour){
    parts.minute.rotation.z=-hour*Math.PI*2
    parts.hour.rotation.z=-hour*Math.PI/6
    lighting.update(hour)
    morning.value=(1-smoothstep(hour,15,19))*(1.17-.37*smoothstep(hour,9,13))
    renderer.render(scene,camera)
  }
  return {scene,parts,size,actors,props,frame,project,resize,select,selectHuman,draw,adapt,
    get angle(){return cameraState.az*rad},
    get scale(){return size.height/cameraState.height},
    pick:(x,y)=>tap(camera,x/size.width,y/size.height)}
}
