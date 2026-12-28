import * as T from 'three'
import {Shape} from '../../geometry.mjs'
import {decorate} from './decor.mjs'

const shaded=new T.MeshLambertMaterial({vertexColors:true})
const bright=new T.MeshBasicMaterial({vertexColors:true})
const p=new T.Vector3(),euler=new T.Euler()
// Batch all matte surfaces in a room, with the few moving objects in separate groups.
export function kit(group,parts,decorated=true){
  const blocks=new Map(), blurs=[]
  const api={
    box(x,y,z,w,h,d,c,opts={}){
      const mode=opts.lit?'lit':opts.shadow===false?'thin':'opaque'
      if(!blocks.has(mode))blocks.set(mode,new Shape())
      const s=blocks.get(mode), begin=s.points.length
      s.block(0,0,0,w,h,d,c)
      const rotate=opts.ry||opts.rx||opts.rz
      if(rotate)euler.set(opts.rx||0,opts.ry||0,opts.rz||0,'YXZ')
      for(let j=begin;j<s.points.length;j+=3){
        if(rotate){
          p.fromArray(s.points,j).applyEuler(euler).toArray(s.points,j)
          p.fromArray(s.normals,j).applyEuler(euler).toArray(s.normals,j)
        }
        const low=s.points[j+1]<0&&s.normals[j+1]<.5
        const shade=opts.lit?1:low?Math.max(.79,1-h*.29):1
        for(let l=j;l<j+3;l++)s.shades[l]*=shade
        s.points[j]+=x;s.points[j+1]+=y;s.points[j+2]+=z
      }
    },
    soft(x,z,w,d,a=.24,y=.008){blurs.push([x,z,w,d,a,y])},
    part(id,x,y,z,build){
      const child=new T.Group()
      child.name=id
      child.position.set(x,y,z)
      group.add(child)
      parts[id]=child
      const k=kit(child,parts)
      build(k)
      k.finish()
      return child
    },
    finish(){
      for(const [mode,b] of blocks){
        const mesh=b.build(group,mode,mode==='lit'?bright:shaded)
        mesh.castShadow=mode==='opaque'
        mesh.receiveShadow=mode!=='lit'
        delete mesh.userData.hex
      }
      if(blurs.length)group.add(shadows(blurs))
      blocks.clear()
      return group
    }
  }
  if(decorated)decorate(api)
  return api
}

function shadows(blurs){
  const g=new T.BufferGeometry(),pts=[],uv=[],alpha=[],indices=[]
  for(const [x,z,w,d,a,y] of blurs){
    const i=pts.length/3
    for(const [u,v] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
      pts.push(x+u*w*.5,y,z+v*d*.5)
      uv.push(u,v);alpha.push(a)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('alpha',new T.Float32BufferAttribute(alpha,1))
  g.setIndex(indices)
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`attribute float alpha;
      varying vec3 q;
      void main(){ q=vec3(uv,alpha);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec3 q;
      void main(){float v=max(0.,1.-dot(q.xy,q.xy));gl_FragColor=vec4(.19,.10,.14,q.z*v*v*v);}`
  })
  const mesh=new T.Mesh(g,mat)
  mesh.renderOrder=2
  return mesh
}
export function blob(w,d,a=.38){
  return shadows([[0,0,w,d,a,0],[0,0,w*.5,d*.63,a*.56,.001]])
}
export function rng(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
