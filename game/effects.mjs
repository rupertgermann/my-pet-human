import * as T from 'three'

// One nearest-filtered strip for all the little drawings. Dots are transparent.
const palette={
  h:0x8c3743,r:0xef515d,p:0xff8590,w:0xfff9db,
  o:0xd6812e,g:0xffce52,l:0xffeb95,b:0x594981,v:0xc2aaff,
  t:0x226377,m:0x45cebf,c:0xb6fff2,a:0x66c6f3,
  s:0xaa5733,f:0xffedc1,d:0xedb677
}
const drawings={
  heart:'..hhh...hhh.. .hppph.hppph. hprrrphprrrrh hpwwrrrrrrrrh hpwrrrrrrrrrh hprrrrrrrrrrh .hrrrrrrrrrh. ..hrrrrrrrh.. ...hrrrrrh... ....hrrrh.... .....hrh..... ......h......',
  mini:'.pp.rr. pwprrrr prrrrrr .rrrrr. ..rrr.. ...r...',
  star:'....o.... ....g.... ...ogo... ..ogwgo.. oggwwwggo ..ogwgo.. ...ogo... ....g.... ....o....',
  zzz:'bbbbbbbbb bvvvvvvvb bwwwwvvvb bbbbbvvbb ...bvvbb. ..bvvbb.. .bvvbbbbb bvvvvvvvb bvvvvvvvb bbbbbbbbb',
  note:'......tttt ...tttmmmt ...tmmmcmt ...tmmttmt ...tmtt.mt ...tmt..mt ...tmt.ttt .tttmttmmt tcmmmtmmmt tmmmmtmtt. tmmmttt... .ttt......',
  drop:'..c.. ..a.. .caa. .caa. cwcca cwaaa caaaa .aaa.',
  crumb:'.llld. lfllld lllldd ggggos ggggos .ooos.',
  puff:'..www.. .wwwww. wwwwwwf wwwwwff .wffff. ..fff..',
  ring:'.....llllll..... ...llwwwwwwll... ..lw........wl.. .lw..........wl. .l............l. lw............wl lw............wl .......ww....... .......ww....... lw............wl lw............wl .l............l. .lw..........wl. ..lw........wl.. ...llwwwwwwll... .....llllll.....',
  dust:'www www www'
}
const tile=16,keys=Object.keys(drawings)
function atlas(){
  const width=keys.length*tile, data=new Uint8Array(width*tile*4)
  keys.forEach((key,i)=>{
    const rows=drawings[key].split(' ')
    const left=i*tile+Math.floor((tile-rows[0].length)/2)
    const top=tile-1-Math.floor((tile-rows.length)/2)
    rows.forEach((row,y)=>[...row].forEach((letter,x)=>{
      if(letter==='.')return
      const color=palette[letter]
      data.set([color>>16,color>>8&255,color&255,255],((top-y)*width+left+x)*4)
    }))
  })
  const map=new T.DataTexture(data,width,tile)
  map.colorSpace=T.SRGBColorSpace
  map.needsUpdate=true
  return map
}

// The entire effect layer uses one draw call. Only the tap ring lies flat on the floor.
function stamps(scene){
  const n=192
  const meshData=new T.InstancedBufferGeometry()
  const plane=new T.PlaneGeometry()
  meshData.index=plane.index
  for(const key of ['position','uv'])meshData.setAttribute(key,plane.attributes[key])
  const attr=width=>new T.InstancedBufferAttribute(new Float32Array(n*width),width).setUsage(T.DynamicDrawUsage)
  const origin=attr(3),stamp=attr(4)
  meshData.setAttribute('origin',origin)
  meshData.setAttribute('stamp',stamp)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,
    uniforms:{sheet:{value:atlas()}},
    vertexShader:`
      attribute vec3 origin;
      attribute vec4 stamp;
      varying vec3 sampleAt;
      void main(){
        vec4 p=modelViewMatrix*vec4(origin,1.);
        vec2 shift=position.xy*stamp.x;
        if(stamp.w>0.) p.xyz+=mat3(modelViewMatrix)*vec3(shift.x,0.,-shift.y);
        else p.xy+=shift;
        gl_Position=projectionMatrix*p;
        sampleAt=vec3((uv.x+stamp.y)/${keys.length}.0,uv.y,stamp.z);
      }`,
    fragmentShader:`
      uniform sampler2D sheet;
      varying vec3 sampleAt;
      void main(){
        gl_FragColor=texture2D(sheet,sampleAt.xy);
        gl_FragColor.a*=sampleAt.z;
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(meshData,material)
  mesh.name='Kleine Momente'
  mesh.frustumCulled=false
  mesh.renderOrder=4
  meshData.instanceCount=0
  scene.add(mesh)
  function draw(key,x,y,z,size,alpha=1){
    const i=meshData.instanceCount
    if(i===n||alpha<=0||size<=0)return
    origin.setXYZ(i,x,y,z)
    stamp.setXYZW(i,size,keys.indexOf(key),alpha,key==='ring'?1:0)
    meshData.instanceCount++
  }
  function reset(){
    meshData.instanceCount=0
    origin.needsUpdate=stamp.needsUpdate=true
  }
  return {draw,reset}
}

const duration={heart:1.55,star:1.02,zzz:2.55,note:1.43,splash:.46,crumbs:.47,land:.32}
const {sin,cos,min,max,PI}=Math
function fade(p){return min(1,(1-p)*4,p*10)}
export function makeEffects(scene){
  const {draw,reset}=stamps(scene)
  const active=[]
  let marker=null
  function tap(x,y,z){marker={x,y,z,age:0}}
  function burst(kind,x,y,z,amount=1){
    if(!duration[kind])return
    if(active.length>=24)active.shift()
    active.push({kind,x,y,z,amount,age:0})
  }
  function clear(){marker=null;active.length=0;reset()}

  function flutter(key,x,y,z,p,size,side,lift){
    if(p<0||p>=1)return
    const scale=1-.78*Math.exp(-10*p)*cos(15*p)
    draw(key,x+side*p+.038*sin(6*p),y+p*lift,z,size*scale,fade(p))
  }
  function update(dt,time){
    reset()
    if(marker){
      const p=(marker.age+=dt)/.58
      if(p<1)draw('ring',marker.x,marker.y+.028,marker.z,.29+.39*p*(2-p),min(1,2*(1-p)))
      else marker=null
    }
    for(let i=active.length-1;i>=0;i--){
      const e=active[i],{kind,x,y,z,amount:a}=e
      const p=(e.age+=dt)/duration[kind]
      if(p>=1){active.splice(i,1);continue}
      if(kind==='heart'){
        flutter('heart',x,y,z,p*1.14,.47*a,-.03,.72*a)
        flutter('mini',x-.32*a,y+.02,z,p*1.3-.16,.39*a,-.05,.72*a)
        flutter('mini',x+.255*a,y,z,p*1.4-.4,.31*a,.12*a,.6*a)
        flutter('star',x+.185*a,y+.175*a,z+.03,p*2.15-.27,.24*a,.113*a,.38*a)
      }else if(kind==='note'||kind==='zzz'){
        for(let j=0;j<3;j++)
          flutter(kind,x+(j===1?-.10:.085)*a,y,z,p*1.68-.34*j,(.36+j*.053)*a,(j===1?-.18:.19)*a,(.94-.017*j)*a)
      }else if(kind==='star'){
        for(let j=0;j<5;j++){
          const a=j*2*PI/5
          flutter('star',x+.11*sin(a),y+.08*cos(a),z,p*1.4-.1*j,.38-.035*j,.29*sin(a),.31+.3*cos(a))
        }
      }else{
        const land=kind==='land', water=kind==='splash'
        for(let j=0;j<7;j++){
          const a=j*2*PI/7, d=(land?.13:.018)+p*((land?.28:.17)+.094*sin(j*4))
          const h=land?.018+.15*p:(water?.41:.20)*p*(2.5+.7*sin(j))-p*p*(water?1.31:.87)
          draw(land?'puff':water?'drop':'crumb',x+d*sin(a),y+h,z+d*cos(a),
            (land?.25:water?.168:.142)*(1-.66*p),min(land?.68:1,(1-p)*3))
        }
      }
    }
    for(let i=0;i<15;i++){
      const t=time*.52+i*12.39, a=i*57.17, west=i<10
      const x=(west?-4.41:2.83)+.85*cos(a)+.11*sin(t)
      const z=(west?i<5?-2.17:1.94:-2.77)+.71*sin(a)+.14*cos(t)
      draw('dust',x,1.67+.55*sin(a)+.22*sin(t),z,.105,.48*max(0,sin(1.43*t+a)))
    }
  }
  return {update,burst,tap,clear}
}
