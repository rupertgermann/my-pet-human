import {cats} from './data.mjs'
import {skin} from './fur.mjs'
import {Shape,Voxels,joint} from './geometry.mjs'
const rad=Math.PI/180
const sides=[-1,1]
const {min,max,abs,round,floor}=Math

// All three axes now use two cells per original unit. Rig pivots and silhouette sizes stay in world units.
const grid=(dimensions)=>dimensions.slice(0,3).map(n=>n*2)
const sample=i=>(i+.5)*.5-.5
const half=(cells,part,name,x=0,y=0,z=0)=>{
  const mesh=cells.build(part,name)
  mesh.scale.setScalar(.5)
  mesh.position.set(x,y,z)
  return mesh
}
function torso(r) {
  const {m,fur,spine,shape}=r
  const [W,H,D]=grid(m.body),[w,h,d,bottom]=m.body
  const body=new Voxels()
  const color=(x,y,z)=>fur.body(sample(x-W/2),sample(y),sample(z))
  for(let z=0;z<D;z++) {
    const t=(z+.5)/D
    const belly=shape===5 ? round(1.7*Math.max(0,1-((t-.495)/.37)**2)) : 0
    const lower=round([1,0,0,1,2,0][shape]*max(0,1-((t-.433)/.25)**2))
    const waist=shape===4&&t>.29&&t<.57?1:0
    for(let y=lower-belly;y<H;y++) for(let x=0;x<W;x++){
      const side=min(x,W-1-x)-(y<H-2?waist:0), end=min(z,D-1-z)
      const low=y-lower+belly, top=H-1-y
      const bevel=shape===2?4:shape===5?4:shape===1?3:2
      if(side<0||side+min(low,top)<bevel||side+end<bevel-1)continue
      if(top+end<1||low+end<2||side+low+end<bevel+1)continue
      if(shape===5&&low===0&&side<5)continue
      body.set(x,y,z,color(x,y,z))
    }
  }
  if(shape===2) {
    // Momo's ruff has short outer locks and two longer centre layers.
    for(const s of sides)for(let y=0;y<18;y++)for(let z=22;z<35;z++) {
      const locks=[0,0,1,2,2,3,4,4,3,2,3,4,3,2,2,1,0,0]
      const layers=locks[y]-max(0,26-z,z-31)
      for(let j=0;j<layers;j++){
        const x=s>0?W+j:-j-1
        body.set(x,y,z,color(x,y,min(D-1,z+4)))
      }
    }
    for(let x=2;x<W-2;x++)for(let z=28;z<39;z++){
      const edge=abs(x-W/2+.5)
      const start=floor(edge*.64)+abs(z-34)*.6+(edge>3&&edge<5?-1:0)
      for(let y=floor(start)-5;y<15;y++)body.set(x,y,z,color(x,y,D-1))
    }
  }
  r.body=half(body,spine,'Körper',-w/2,bottom,-d/2)
  const neck=new Voxels(), width=round(w*1.52)
  for(let x=0;x<width;x++)for(let y=0;y<9;y++)for(let z=0;z<10;z++){
    const edge=min(x,width-1-x),end=min(z,9-z)
    if(edge+end<2)continue
    neck.set(x,y,z,z<6?fur.face(sample(x-width/2),2+sample(y),-m.head[2]):color(x+1,H-3,D-1))
  }
  half(neck,spine,'Hals',-width/4,bottom+h-2.95,d/2-4.1)
}

function paws(r) {
  const {m,shape,fur,root}=r
  const [w,h,d,base]=m.body
  for(const s of sides) for(const fore of [true,false]){
    const tall=base+h*(fore?.54:.64)
    const z=(fore?1:-1)*(d/2-(fore?2.45:2.94))+(fore?-s:s)*.4
    const x=s*(w/2-m.leg*.46+(shape===2?-.4:shape===5?-.25:.15))
    const leg=joint(root,(fore?'Vorderbein ':'Hinterbein ')+(s>0?'links':'rechts'),x,tall,z)
    const n=2*round(m.leg),height=2*Math.ceil(tall)
    const lower=new Voxels()
    const shade=(a,y,b)=>fur.limb(s,fore,sample(y),height/2,sample(a),sample(b))
    for(let y=2;y<height;y++) {
      const f=(y+.5)*tall/height, top=height-y-1
      const hip=fore ? 0 : min(1,max(0,(f-base*(shape===1?.7:.47))/(base*.33)))
      const bend=fore?0:f>2.05&&f<base*.76?1:0
      const bulge=round(2*hip)
      const back=-max(bulge,bend),front=n+round(hip*3)-bend
      const calf=fore&&f<base*.57&&y>4&&n>6?1:0
      for(let i=calf;i<n+bulge-calf;i++)for(let j=back;j<front;j++){
        let a=i-(s<0?bulge:0)
        const edge=min(i-calf,n+bulge-calf-i-1)
        const side=min(j-back,front-1-j)
        if(edge+side<(hip>.5?2:1)||top+edge<1||top+side<2)continue
        lower.set(a,y,j,shade(a,y,j))
      }
    }
    const limb=lower.build(leg,'Lauf')
    limb.scale.set(m.leg/n,tall/height,m.leg/n)
    limb.position.set(-m.leg/2,-tall,-m.leg/2)
    const p=m.paw, depth=p+(fore?.55:.85), high=shape===1?1.98:1.85
    const foot=new Voxels(), nx=round(p*2),nz=round(depth*2)
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)for(let y=0;y<4;y++) {
      const edge=min(i,nx-i-1), end=nz-j-1
      if(edge+min(j,end)<1||end+3-y<1||y===3&&edge===0)continue
      foot.set(i,y,j,shade(i,y,j))
    }
    const boot=foot.build(leg,'Pfote')
    boot.scale.set(p/nx,high/4,depth/nz)
    boot.position.set(-p*.5,-tall,-m.leg*.5-.073)
    const toes=new Shape()
    for(let j=-1;j<2;j++) {
      toes.block(j*p*.261,.47,depth-m.leg*.5-.1+(j===0?.12:.035),p*.238,.94,.33,shade(j,1,nz))
    }
    toes.build(leg,'Zehen').position.y=-tall
    r.legs.push(leg)
  }
}
function skull(r) {
  const {m,shape,head,fur}=r
  const [W,H,D]=grid(m.head)
  const vox=new Voxels()
  const paint=(x,y,z)=>fur.face(sample(x),sample(y),sample(z))
  const jaw=[[3,1,1],[5,3,2,1,1],[5,3,1,1],[7,5,4,3,2,1],[7,5,3,2,1,1],[5,3,2,1]][shape]
  const brow=[[2,1],[4,2,1],[3,2,1],[2,1],[3,2,1],[4,2,1]][shape]
  const bevel=[1,3,2,2,2,2][shape]
  for(let x=-W/2;x<W/2;x++)for(let y=0;y<H;y++)for(let z=-D;z<0;z++) {
    const sx=W/2-abs(x+.5)-.5, back=z+D, top=H-y-1, front=-z-1
    const trim=(jaw[y]??0)+(brow[top]??0)
    if(sx<trim||sx+back<bevel+1||back+min(top,y)<bevel)continue
    if(sx+front<bevel||y+front<1||top+front<1||sx+front+top<bevel+2)continue
    if((shape===4||shape===3)&&sx+front+y<6)continue
    vox.set(x,y,z,paint(x,y,z))
  }
  if(shape===2||shape===5)for(const s of sides){
    const layers=shape===2?[0,1,2,3,4,4,3,2,2,3,4,3,2,1]:[0,0,0,0,1,1,1,1,1,0]
    for(let z=-D+3;z<-1;z++)for(let y=0;y<layers.length;y++){
      const cheek=layers[y]-max(0,z+4,-13-z)
      if(cheek<=0)continue
      for(let j=-(jaw[y]??0);j<cheek;j++) {
        const x=s>0?W/2+j:-W/2-1-j
        vox.set(x,y,z,paint(x,y,z))
      }
    }
    if(shape===2)for(let j=0;j<6;j++)for(let z=-14;z<-2;z++){
      const start=-[2,3,4,4,3,2][j]+max(0,-11-z,z+6)
      const x=s>0?j:-(j+1)
      for(let y=start;y<2;y++)vox.set(x,y,z,paint(x,0,z))
    }
  }
  half(vox,head,'Kopf')
}
function ears(r) {
  const {m,shape,head,fur}=r
  const [w,h,d]=m.head
  const width=[8,10,10,10,10,10][shape]
  const rows=m.ear*2
  for(const s of sides){
    const ear=joint(head,'Ohr',s*(w*.5-width*.25-[.21,.56,.23,.26,.4,.48][shape]),h-.74,-d*.26)
    const vox=new Voxels()
    for(let y=0;y<rows;y++){
      const f=y/(rows-1)
      const count=width-round((width-(shape===1?4:2))*Math.max(0,(f-.16)/.84))
      const outside=width/2+((shape===3||shape===4)&&y>=4?1:0)-(shape===1&&y>5?1:0)
      const depth=f<.38?6:f<.71?5:4
      for(let j=0;j<count;j++){
        const x=s*(outside-j-.5)-.5
        const border=min(j,count-1-j)
        const inside=border>0&&y>=1&&y<rows-1&&!(border===1&&y<3)
        const start=inside?1:0
        for(let z=start;z<depth;z++){
          if((z===depth-1&&border===0&&depth>4)||(y===0&&z===5))continue
          let c=fur.ear(s,sample(j),sample(y),sample(z))
          if(z===1&&inside) {
            c=fur.inside[(y<3||j===1)?0:(y>=rows*.6||j===count-2)?2:1]
          }
          vox.set(x,y,-1-z,c)
        }
      }
    }
    if(shape===2) {
      for(let y=0;y<2;y++)for(let z=-3;z<=-1;z++)vox.set(s*4.5-.5,rows+y,z,fur.ear(s,2,0,1))
    }
    half(vox,ear,'Ohrmuschel')
    ear.rotation.z=-s*[.036,.075,.09,.13,.09,.102][shape]
    ear.rotation.y=s*.105
    r.ears.push(ear)
  }
}
function eyes(r) {
  const {m,shape,coat,head,fur}=r
  const [ex,ey,ew,eh]=m.eyes
  const ink='#181826', pupil='#101120', glint='#FFFEF6'
  const outline=shape===4||shape===3?[3,1,1,0,0,0,0,0,0,1,1,3]:[2,1,0,0,0,0,0,0,0,0,1,2]
  for(const s of sides) {
    const eye=joint(head,'Auge',s*ex,ey,.025)
    const iris=coat===2&&s<0?['#985831','#E8A537','#FFDC70']:fur.iris
    const lens=new Voxels()
    for(let i=0;i<12;i++)for(let y=0;y<12;y++) {
      const edge=min(i,11-i), inset=outline[y]
      if(edge<inset)continue
      const rim=edge===inset||y===0||y>=10&&edge<outline[11]+1||y===11
      const width=[3,3.8,3,2.4,2.65,3.35][shape]-(y<3?1.1:0)
      const inPupil=abs(i-5.5+s*.24)<=width&&y>1&&y<11
      let c=rim?ink:inPupil?pupil:iris[y<=3?2:y<8?1:0]
      if(i>=2&&i<=4&&y>=7&&y<=9)c=glint
      if(i===8&&y===3)c='#EDFFFD'
      lens.set(i,y,0,c)
    }
    const pixels=lens.build(eye,'Iris',[-6,-6,0])
    pixels.scale.set(ew/12,eh/12,.115)
    eye.rotation.z=s*[.027,.01,.024,.072,.077,.022][shape]
    r.eyes.push(eye)
  }
}
function features(r) {
  const {m,shape,coat,head,fur}=r
  const [w]=m.head
  const [,ey,,eh]=m.eyes
  const noseY=ey-eh*.5-.29
  const mw=[5.7,6.65,6.5,5.75,5.68,6.2][shape]
  const mh=shape===1?2.78:2.55
  const mouth=coat===3?'#261C23':coat>=4?'#303041':'#643D38'
  const dep=m.muzzle
  const muzzle=new Voxels(), details=new Shape()
  for(let x=-6;x<6;x++)for(let y=0;y<5;y++)for(let z=0;z<3;z++){
    const edge=5.5-abs(x+.5)
    if((y===4||y===0)&&edge<1||z===2&&edge<1)continue
    muzzle.set(x,y,z,fur.white(sample(x),sample(y),sample(z)))
  }
  const cheeks=muzzle.build(head,'Schnauze')
  cheeks.scale.set(mw/12,mh/5,(dep+.05)/3)
  cheeks.position.set(0,noseY-mh+.16,-.05)
  for(const s of sides){
    const long=w*(shape===2?.449:.392), thick=shape===1?.129:.102
    for(let j=0;j<3;j++) {
      const length=long*[.92,1,.86][j]
      const line=new Shape().block(s*length*.5,0,0,length,thick,thick,fur.whisker).build(head,'Schnurrhaar')
      line.position.set(s*(j===1?2.11:2.02),noseY-.73-.365*j,dep+.04)
      line.rotation.y=s*.10
      line.rotation.z=s*[.181,.026,-.175][j]
    }
    const dot=coat===3?'#AB8271':coat>=4?'#62728B':'#C28D75'
    details.block(s*1.41,noseY-.76,dep+.02,.185,.185,.085,dot)
    details.block(s*1.84,noseY-1.11,dep+.02,.17,.17,.085,dot)
    details.block(s*1.46,noseY-1.4,dep+.02,.147,.147,.085,dot)
    details.block(s*.27,noseY-1.34,dep+.07,.48,.153,.12,mouth)
    details.block(s*.72,noseY-1.43,dep+.081,.52,.153,.117,mouth)
    details.block(s*.987,noseY-1.28,dep+.063,.17,.37,.11,mouth)
  }
  const nw=shape===1?1.68:1.55
  details.block(0,noseY-.176,dep+.05,nw,.62,.56,fur.nose[0])
  details.block(0,noseY-.066,dep+.177,nw,.426,.392,fur.nose[1])
  details.block(0,noseY-.505,dep+.081,nw*.59,.37,.433,fur.nose[0])
  details.block(0,noseY-1.0,dep+.04,.181,.722,.137,mouth)
  details.build(head,'Nase')
  eyes(r)
}
function tail(r){
  const {root,m,shape,fur}=r
  const [,h,d,b]=m.body
  let parent=root,prev=0,dist=0
  for(let i=0;i<m.tail.length;i++) {
    const [angle,len,wide]=m.tail[i]
    const link=i===0?joint(parent,'Schwanzansatz',0,b+h-1.8,-d/2+.95):joint(parent,'Schwanz '+i,0,dist,0)
    link.rotation.x=(prev-angle)*rad
    link.rotation.z=i===0?[-.15,-.24,-.085,-.16,-.13,-.17][shape]:0
    const next=m.tail[i+1]?.[0]??angle
    const n=2*round(wide), part=new Voxels()
    const tip=i===m.tail.length-1
    for(let x=0;x<n;x++)for(let z=0;z<n;z++)for(let y=0;y<6;y++){
      const ax=min(x,n-1-x),az=min(z,n-1-z)
      if(ax+az<(n>=10?2:1)||tip&&y===5&&min(ax,az)===0)continue
      part.set(x,y,z,fur.tail(i,sample(y),sample(x),sample(z)))
    }
    const segment=part.build(link,'Schwanzfell',[-n/2,0,-n/2])
    // The bisector planes meet without gaps even at the tightest curl.
    const geom=segment.geometry,pos=geom.attributes.position
    const foot=i?Math.tan((prev-angle)*rad*.5):0
    const top=Math.tan((next-angle)*rad*.5)
    for(let v=0;v<pos.count;v++){
      const t=pos.getY(v)/6, z=pos.getZ(v)*wide/n
      const a=z*foot-.069, b=len+z*top+.069
      pos.setXYZ(v,pos.getX(v)*wide/n,a*(1-t)+b*t,z)
    }
    geom.computeVertexNormals()
    r.tail.push(link)
    parent=link
    dist=len
    prev=angle
  }
}
export function makeCat(shape,coat=shape){
  const m=cats[shape], root=joint(null,m.name), fur=skin(coat,m)
  const spine=joint(root,'Rücken')
  const [,h,d,b,z]=m.head
  const ball=joint(spine,'Kopfgelenk',0,b+h*.46,z-d*.62)
  const head=joint(ball,'Gesicht',0,-h*.46,d*.62)
  const r={m,shape,coat,fur,root,spine,ball,head,legs:[],tail:[],ears:[],eyes:[]}
  torso(r);paws(r);skull(r);ears(r);features(r);tail(r)
  pose(r,0,0)
  return r
}
export function pose(r,t,amount=1) {
  const a=t+r.shape*2.08, sin=Math.sin
  r.ball.rotation.order='YXZ'
  r.ball.rotation.y=(12+amount*3.1*sin(a*1.13))*rad
  r.ball.rotation.x=(-2.5+amount*1.65*sin(a*1.47))*rad
  r.ball.rotation.z=([1.5,-4.5,1.6,-1.5,1.8,-3.3][r.shape]+amount*1.25*sin(a*1.15))*rad
  r.spine.position.y=amount*.095*sin(a*2)
  const cycle=(a+1.6)%4.65
  const blink=Math.exp(-((cycle-.22)**2)/.004)
  for(const eye of r.eyes)eye.scale.y=1-amount*.948*blink
  r.ears.forEach((ear,i)=>ear.rotation.x=-.075+amount*.23*Math.pow(Math.max(0,Math.cos(a*1.45+i*1.57)),30))
  r.tail[0].rotation.y=amount*.19*sin(a*.99)
  for(let i=1;i<r.tail.length;i++)r.tail[i].rotation.z=amount*(.026+i*.004)*sin(a*1.75-i*.45)
}
