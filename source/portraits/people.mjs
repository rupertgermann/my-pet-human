import {
  WebGLRenderer, Scene, OrthographicCamera, Vector3, Matrix4, Box3, HemisphereLight,
  DirectionalLight, PCFShadowMap,
} from 'three'
import {makeHuman} from '../../game/human.mjs'
const size=320, oversample=3
const renderer=new WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
renderer.setSize(size*oversample,size*oversample)
renderer.setClearColor(0,0)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=PCFShadowMap
const scene=new Scene()
const camera=new OrthographicCamera(-1,1,1,-1,.1,10)
scene.add(new HemisphereLight(0xfffaf7,0xffeee6,1.43))
const centre=new Vector3(0,1.55,0)
function sun(col,strength,x,y,z,shadows=false) {
  const light=new DirectionalLight(col,strength)
  light.position.set(x,y,z).normalize().multiplyScalar(3).add(centre)
  light.target.position.copy(centre)
  if(shadows) {
    light.castShadow=true
    light.shadow.mapSize.set(1024,1024)
    Object.assign(light.shadow.camera,{left:-.65,right:.65,bottom:-.65,top:.65,near:.1,far:6})
    light.shadow.normalBias=.001
    light.shadow.bias=-.00015
    light.shadow.radius=2
    light.shadow.intensity=.42
  }
  scene.add(light,light.target)
}
sun(0xfff4e3,1.92,-.65,.83,.95,true)
sun(0xe4efff,.87, .83,.17,.63)
sun(0xffedce,.73, .58,.65,-.85)
const out=document.createElement('canvas')
out.width=out.height=size
const context=out.getContext('2d',{willReadFrequently:true})
context.imageSmoothingEnabled=true
context.imageSmoothingQuality='high'

function makePreview(id,az,el,look) {
  const rig=makeHuman(id)
  const {root,head}=rig
  rig.update({action:'idle',time:id==='man'?.87:4.08,look,smile:true})
  scene.add(root)
  root.updateMatrixWorld(true)
  camera.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(3).add(centre)
  camera.lookAt(centre)
  camera.updateMatrixWorld()
  const point=new Vector3(),view=new Matrix4(),bounds=new Box3()
  head.traverseVisible(mesh=>{
    if(!mesh.isMesh)return
    view.multiplyMatrices(camera.matrixWorldInverse,mesh.matrixWorld)
    const p=mesh.geometry.attributes.position
    for(let i=0;i<p.count;i++)bounds.expandByPoint(point.fromBufferAttribute(p,i).applyMatrix4(view))
  })
  const bottom=new Vector3(0,1.167,.135).applyMatrix4(camera.matrixWorldInverse).y
  const pad=8
  const span=(bounds.max.y-bottom)/(1-2*pad/size)
  const x=bounds.getCenter(point).x*.45
  camera.left=x-span*.5; camera.right=x+span*.5
  camera.top=bounds.max.y+span*pad/size;camera.bottom=camera.top-span
  camera.updateProjectionMatrix()
  renderer.clear()
  renderer.setScissorTest(true)
  renderer.setScissor(0,pad*oversample,size*oversample,(size-pad)*oversample)
  renderer.render(scene,camera)
  renderer.setScissorTest(false)
  context.clearRect(0,0,size,size)
  context.drawImage(renderer.domElement,0,0,size,size)
  const data=out.toDataURL('image/webp',.98)
  const rgba=context.getImageData(0,0,size,size).data
  let left=size,top=size,right=0,bottomPixel=0
  for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(rgba[(x+y*size)*4+3]>16) {
    left=Math.min(x,left);top=Math.min(y,top);right=Math.max(x,right);bottomPixel=Math.max(y,bottomPixel)
  }
  if(Math.max(right-left+1,bottomPixel-top+1)/size<.88||Math.min(left,top,size-1-right,size-1-bottomPixel)<3)
    throw Error(id+' out of frame '+[left,top,right,bottomPixel])
  root.removeFromParent()
  root.traverse(o=>o.geometry?.dispose())
  return {id,data,bounds:[left,top,right,bottomPixel],span}
}

window.render=()=>['woman','man'].map(id=>makePreview(id,.245,.087,.07))
