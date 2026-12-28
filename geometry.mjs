import {BufferGeometry,Float32BufferAttribute,Mesh,MeshLambertMaterial,Group,Color,Vector3} from 'three'

// All dimensions are in coat pixels. The cat faces +Z and walks on Y=0.
const directions = [
  [[1,0,0],[0,1,0],[0,0,1]], [[-1,0,0],[0,0,1],[0,1,0]],
  [[0,1,0],[0,0,1],[1,0,0]], [[0,-1,0],[1,0,0],[0,0,1]],
  [[0,0,1],[1,0,0],[0,1,0]], [[0,0,-1],[0,1,0],[1,0,0]]
]
const signs = [[-1,-1],[1,-1],[1,1],[-1,1]]
const colors = new Map()
const vertexMat = new MeshLambertMaterial({vertexColors:true})
const colorOf = hex => {
  if(!colors.has(hex)) colors.set(hex,new Color(hex))
  return colors.get(hex)
}
export function joint(parent,name,x=0,y=0,z=0) {
  const part = new Group()
  part.name=name
  part.position.set(x,y,z)
  parent?.add(part)
  return part
}
export class Shape {
  points=[]; normals=[]; shades=[]; faces=[]; hex=[]
  face(center,size,side,c,ao=null) {
    const [normal,u,v]=directions[side], at=this.points.length/3, rgb=colorOf(c)
    for (let i=0;i<4;i++) {
      let [s,t]=signs[i], f=ao?.[i]??1
      for(let j=0;j<3;j++) this.points.push(center[j]+size[j]*0.5*(normal[j]+u[j]*s+v[j]*t))
      this.normals.push(...normal)
      this.shades.push(rgb.r*f,rgb.g*f,rgb.b*f)
    }
    if(ao && ao[0]+ao[2]>ao[1]+ao[3]) this.faces.push(at,at+1,at+3,at+1,at+2,at+3)
    else this.faces.push(at,at+1,at+2,at,at+2,at+3)
    this.hex.push(c)
  }
  block(x,y,z,w,h,d,c) {
    for(let side=0;side<6;side++) this.face([x,y,z],[w,h,d],side,Array.isArray(c)?c[side]:c)
    return this
  }
  build(parent,name,material=vertexMat) {
    let g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(this.points,3))
    g.setAttribute('normal',new Float32BufferAttribute(this.normals,3))
    g.setAttribute('color',new Float32BufferAttribute(this.shades,3))
    g.setIndex(this.faces)
    const mesh=new Mesh(g,material)
    mesh.userData.hex=this.hex
    mesh.castShadow=mesh.receiveShadow=true
    mesh.name=name
    parent.add(mesh)
    return mesh
  }
}

const cellKey=(x,y,z)=> x*65536+y*256+z
export class Voxels {
  cells=new Map()
  set(x,y,z,c) {this.cells.set(cellKey(x,y,z),{x,y,z,c})}
  has(x,y,z) {return this.cells.has(cellKey(x,y,z))}
  box(x,y,z,w,h,d,c) {
    for(let a=x;a<x+w;a++) for(let b=y;b<y+h;b++) for(let k=z;k<z+d;k++)
      this.set(a,b,k,typeof c==='function'?c(a,b,k):c)
    return this
  }
  build(parent,name,offset=[0,0,0]) {
    const shape=new Shape()
    for (const {x,y,z,c} of this.cells.values()) {
      for(let side=0;side<6;side++) {
        const [n,u,v]=directions[side], a=x+n[0], b=y+n[1], k=z+n[2]
        if(this.has(a,b,k))continue
        const occupied=(s,t)=>this.has(a+s*u[0]+t*v[0],b+s*u[1]+t*v[1],k+s*u[2]+t*v[2])
        const ao=signs.map(([s,t])=>{
          const p=+occupied(s,0), q=+occupied(0,t)
          return [1,.84,.68,.51][p&&q?3:p+q+Number(occupied(s,t))]
        })
        shape.face([x+.5+offset[0],y+.5+offset[1],z+.5+offset[2]],[1,1,1],side,c,ao)
      }
    }
    const mesh=shape.build(parent,name)
    mesh.userData.voxelCount=this.cells.size
    return mesh
  }
}

// A neutral, renderer-independent snapshot of the exact posed mesh.
export function snapshot(root) {
  root.updateMatrixWorld(true)
  const parts=[], p=new Vector3()
  root.traverseVisible(o=>{
    if(!o.isMesh)return
    const vertices=[],faces=[],pos=o.geometry.attributes.position
    for(let i=0;i<pos.count;i++) {
      p.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
      vertices.push(p.toArray().map(n=>Number(n.toFixed(5))))
      if(i%4===0)faces.push([i,i+1,i+2,i+3])
    }
    parts.push({name:o.name,vertices,faces,colors:o.userData.hex})
  })
  return {parts}
}
