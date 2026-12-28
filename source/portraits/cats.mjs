import {
  WebGLRenderer, Scene, OrthographicCamera, Vector3, Matrix4, Box3, HemisphereLight,
  DirectionalLight, PCFShadowMap,
} from 'three'
import {makeCat} from '../../cats.mjs'

const renderer = new WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:true})
const size=320
renderer.setSize(size*3, size*3)
renderer.setClearColor(0,0)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=PCFShadowMap
const scene = new Scene()
const camera = new OrthographicCamera(-12,12,12,-12,1,160)
camera.position.set(-.22,Math.tan(7*Math.PI/180)*Math.hypot(.22,1),1).normalize().multiplyScalar(68)
camera.lookAt(0,0,0)
camera.updateMatrixWorld()
scene.add(new HemisphereLight(0xfffaf5,0xffeee6,1.35))
function sun(col,strength,x,y,z,shadows=false) {
  const light = new DirectionalLight(col,strength)
  light.position.set(x,y,z).normalize().multiplyScalar(36)
  if(shadows) {
    light.castShadow=true
    light.shadow.mapSize.set(1024,1024)
    Object.assign(light.shadow.camera,{left:-14,right:14,bottom:-14,top:14,near:1,far:80})
    light.shadow.normalBias=.018
    light.shadow.bias=-.0002
    light.shadow.radius=2
    light.shadow.intensity=.44
  }
  scene.add(light)
}
sun(0xfff1de,2.1, .61,.89,.92,true)
sun(0xe4efff,.87, -.9,.18,.63)
sun(0xffedce,.79, -.58,.65,-.85)
const out=document.createElement('canvas')
out.width=out.height=size
const context=out.getContext('2d',{willReadFrequently:true})
context.imageSmoothingEnabled=true
context.imageSmoothingQuality='high'

function portrait(index) {
  const cat=makeCat(index)
  const {ball}=cat
  ball.position.set(0,0,0)
  ball.rotation.y=0
  scene.add(ball)
  ball.updateMatrixWorld(true)
  const point=new Vector3(), view=new Matrix4(), bounds=new Box3()
  ball.traverseVisible(mesh=>{
    if(!mesh.isMesh)return
    view.multiplyMatrices(camera.matrixWorldInverse,mesh.matrixWorld)
    const p=mesh.geometry.attributes.position
    for(let i=0;i<p.count;i++)bounds.expandByPoint(point.fromBufferAttribute(p,i).applyMatrix4(view))
  })
  const {x,y}=bounds.getCenter(point)
  const extents=bounds.getSize(point)
  const span=Math.max(extents.x,extents.y)/.952
  camera.left=x-span*.5; camera.right=x+span*.5; camera.top=y+span*.5; camera.bottom=y-span*.5
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  context.clearRect(0,0,size,size)
  context.drawImage(renderer.domElement,0,0,size,size)
  const data=out.toDataURL('image/webp',.98)
  const rgba=context.getImageData(0,0,size,size).data
  let left=size, top=size, right=0, bottom=0
  for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(rgba[(x+y*size)*4+3]>16) {
    left=Math.min(x,left);top=Math.min(y,top);right=Math.max(x,right);bottom=Math.max(y,bottom)
  }
  if(Math.max(right-left+1,bottom-top+1)/size<.88||Math.min(left,top,size-1-right,size-1-bottom)<3)
    throw Error(cat.m.name+' out of frame '+[left,top,right,bottom])
  ball.removeFromParent()
  ball.traverse(o=>o.geometry?.dispose())
  cat.root.traverse(o=>o.geometry?.dispose())
  return {id:cat.m.id,name:cat.m.name,data,bounds:[left,top,right,bottom]}
}

window.render=()=>[0,1,2,3,4,5].map(portrait)
