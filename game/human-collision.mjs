import {bed} from './layout.mjs'

// Local +Z centre, width, depth and top relative to the rig's current pivot.
// The same four volumes follow the head, spine, sleeves and legs through poses.
const parts=['human-head','human-chest','human-arms','human-legs']
const standing=[
  [.005,.49,.43,1.94], [0,.41,.35,1.36], [.01,.66,.22,1.34], [.035,.41,.35,.92]
]
const walking=[
  [.035,.49,.43,1.89], [0,.41,.35,1.31], [.03,.66,.30,1.29], [.035,.42,.55,.88]
]
const sitting=[
  [.03,.50,.45,1.14], [0,.42,.35,.60], [.07,.69,.32,.54], [.22,.42,.47,.23]
]
const typing=[
  [.39,.50,.46,1.12], [.29,.42,.41,.61], [.50,.63,.54,.56], [.43,.42,.54,.23]
]
const sleeping=[
  [-.806,.47,.497,.496], [-.303,.446,.56,.37], [-.293,.755,.535,.311], [.36,.422,.83,.27]
]
const profile=action=>action==='sleep'?sleeping:action==='type'?typing:
  action==='sit'?sitting:action==='walk'?walking:standing
const mix=(a,b,t)=>a+(b-a)*t

// Nested terraces approximate the quilt's hem, folds, binding and raised toes
// in art/bedroom.mjs. Its foot remains fixed when the sleeper sits up.
const quilt=[
  ['human-quilt-hem',  -2.54,-1.34,1.15,.710],
  ['human-quilt-sides',-2.54,-1.45,.985,.787],
  ['human-quilt-fold', -2.54,-1.51,.817,.870],
  ['human-quilt',      -2.54,-1.56,.613,.947],
  ['human-quilt-seam', -2.54,-2.39,.559,.995],
  ['human-quilt-toes', -1.91,-1.60,.554,1.007]
]

function put(out,i,id,x,z,w,d,h,step){
  const b=out[i]??(out[i]={})
  b.id=id;b.x=x;b.z=z;b.w=w;b.d=d;b.h=h;b.step=step
}

// The caller may retain out between frames. As in layout.mjs, h is the world
// surface height at the paws, not a height measured up from the mattress.
export function humanBoxes(h,cover=h.action==='sleep'?1:0,gender='man',out=[]){
  const {x,y=0,z,yaw=0,action,from,phase=0}=h
  const t=from?Math.max(0,Math.min(1,h.blend??1)):1
  const a=profile(from),b=profile(action),woman=gender==='woman'
  const lying=mix(+(a===sleeping),+(b===sleeping),t)
  const desk=mix(+(a===typing),+(b===typing),t)
  const bend=action==='pet'?Math.max(0,Math.min(1,(phase-.04)/.30,(.98-phase)/.28)):0
  const s=Math.sin(yaw),c=Math.cos(yaw),ac=Math.abs(c),as=Math.abs(s)
  let count=0
  function body(id,dx,dz,w,d,top){
    put(out,count++,id,x+c*dx+s*dz,z+c*dz-s*dx,ac*w+as*d,as*w+ac*d,y+top,lying>.8)
  }
  for(let i=0;i<parts.length;i++){
    const u=a[i],v=b[i]
    let dz=mix(u[0],v[0],t),w=mix(u[1],v[1],t),d=mix(u[2],v[2],t),top=mix(u[3],v[3],t)
    if(i===0){
      // The head swings in an arc about the hips. Keep room below the chin
      // when bending over a cat to pet it.
      const arc=.68*lying*(1-lying)
      dz+=.105*bend-arc
      top+=arc-.41*bend
      if(woman){
        w+=.045;d+=.05+.034*lying
        dz-=.012*lying
        top+=mix(.033,.012,lying)
      }
    }else if(bend){
      top-=.24*bend
      d+=.095*bend
    }
    body(parts[i],i===0?.025*lying:0,dz,w,d,top)
  }
  if(lying>.8){
    body('human-hair',woman?-.009:.006,woman?-.927:-.958,woman?.423:.41,woman?.245:.21,woman?.563:.551)
    body('human-hand',woman?-.20:-.11,-.18,.18,.172,.475)
    if(woman)body('human-braid',.234,-.395,.14,.337,.465)
    if(cover<.995)body('human-feet',0,.755,.47,.21,.359)
  }
  if(desk>.8)body('human-hands',0,.841,woman?.457:.398,.174,.588)
  if(cover>.001){
    const length=.08+.92*cover,depth=.04+.96*cover,base=.575+.045*cover
    for(const [id,start,end,width,height] of quilt){
      const top=base+(height-.62)*depth
      if(top<=.623)continue
      put(out,count++,id,bed.x,-1.29+((start+end)/2+1.29)*length,width,(end-start)*length,top,true)
    }
  }
  out.length=count
  return out
}
