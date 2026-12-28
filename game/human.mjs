import {Vector3, MathUtils} from 'three'
import {Shape, Voxels, joint} from '../geometry.mjs'

const {sin, cos, PI, abs, sqrt, atan2, acos, hypot, min, max} = Math
const {clamp, lerp, smoothstep} = MathUtils
const down = new Vector3(0,-1,0)
const skin='#F2AE78', lightSkin='#F8B984', blush='#E78265', ink='#332435'
const milk='#FFF3D5'
const mustard={gold:'#F3A831',sun:'#FFBD43',ochre:'#D17B29',rib:'#E49227',
  denim:'#3B4966',seam:'#525B76',dark:'#2B344C'}
const rose={gold:'#DE626D',sun:'#F47C7C',ochre:'#AC405A',rib:'#C14B60',
  denim:'#494772',seam:'#666291',dark:'#322E53'}

function shortHair(volume){
  const fringe=[8,8,7,5,4,4,5,6,6,5,4,3,2,2,3,4,7,8]
  const hair=['#482935','#592E30','#693933','#753F32','#864B34','#9A583B']
  for(let x=-9;x<9;x++) for(let z=-8;z<8;z++) for(let y=0;y<20;y++){
    const sx=8.5-abs(x+.5), depth=7.5-abs(z+.5)
    const strand=fringe[x+9]
    const lock=y>=19-strand && z>=5
    const brown=lock || z<=-5&&y>=2 || y>=14 || sx<=1&&y>=7+(z>=4?1:0) ||
      sx<=2&&z<-1&&y>=4 || z<=-4&&y>=6
    if(!brown){
      if(z>6 || sx<1 || sx+depth<2 || sx+y<3 || depth+y<2 || z<-6) continue
      volume.set(x,y,z, y<2?'#E89A6D':(x*5+y*3+z*2)%7===0?'#F6B17C':skin)
    }else{
      if(y===19&&!(x>=-4&&x<=1&&z>=0&&z<=4)) continue
      if(y===18&&(x<-6||x>4||z<-3||z>5))continue
      if(y===17&&(sx<1||depth<1))continue
      if(sx+depth<2 || depth+y<3 || sx+y<3)continue
      if(z===7&&(!lock||x===3||x===4))continue
      const step=(x*3+z*11+19)%9
      const hue=clamp((y>13?3:y>9?2:1)+(step>5?1:0)+(y===18||y===19?1:0)-(z<0?1:0),0,5)
      volume.set(x,y,z,hair[hue])
    }
  }
}

const chestnut=['#3E2030','#512333','#652B36','#7D3436','#934039','#AD523D','#C86B49']

function longHair(volume){
  // The part sits to the left of the crown. Each step at the hairline
  // continues around the temple into a lock of its own.
  const fringe=[4,5,8,11,13,14,15,16,16,15,14,13,13,12,12,11,9,7,5,3]
  const ends=[-1,-3,-5,-4,-3,-4,-5,-5,-3,-3,-4,-5,-6,-5,-5,-4,-3,-2,-1,-1]
  for(let x=-10;x<10;x++)for(let y=-6;y<=20;y++)for(let z=-10;z<=8;z++){
    const ax=abs(x+.5),depth=abs(z+.5)
    if(y>=0&&y<=15&&z>=-6&&z<=6&&ax<min(8,5.5+y)&&ax+depth<14){
      volume.set(x,y,z,y===0?'#E8976B':y<3?'#EDA474':skin)
    }
    if(y<ends[x+10])continue
    const wave=sin(y*.57+x*.13), part=x+3
    const side=ax>=(y<1?8:7)+(wave>.42?1:0)
    const rear=z<=-5+(y>9?1:0)-(y<1?1:0)
    const sweep=y>=fringe[x+10]&&z>=5
    if(!rear&&!side&&!sweep&&y<14)continue
    if(y< -1&&z>=3&&x<0&&ax>7)continue
    if(z>=6&&!sweep&&(!side||y<0||ax<8))continue
    if(z>=7&&!sweep)continue
    if(z===8&&(!sweep||abs(part)<1||ax>=8||y>fringe[x+10]+3))continue
    if(z===-10&&(y>14||wave<-.25||ax>6))continue
    if(ax>9&&((wave<0&&y<13)||y>15||z>5||z< -6))continue
    const trim=max(0,y-16)
    if(ax>10-trim||depth>10-trim||ax+depth>16-trim*2)continue
    if(y===20&&(x< -6||x>4||z< -3||z>3||abs(part)<1))continue
    if(y===19&&(x< -7||x>6||z< -5||z>5))continue
    if(y<1&&ax+depth>14)continue
    let stripe
    if(sweep)stripe=fringe[x+10]+abs(part)+y*2
    else if(ax>7&&z>-6)stripe=z+Math.round(wave*1.35)
    else stripe=x+Math.round(sin(y*.48+z*.14)*1.3)
    const strand=(stripe+60)%5
    let c=y<2?1:y<10?2:y<16?3:4
    if(strand===0||strand===1)c++
    if(strand===3||y<14&&rear&&ax<6)c--
    if((y===12||y===13)&&strand<=1)c++
    if(sweep)c=clamp(3+(strand<=1?1:0)+(y===fringe[x+10]+2?1:0)+(y>=16?1:0),2,6)
    if(y>=17&&abs(part)<1)c-=2
    volume.set(x,y,z,chestnut[clamp(c,0,6)])
  }
}

function makeHead(body,woman){
  const head=joint(body,'Kopf',0,.49,.005)
  head.rotation.order='YXZ'
  const volume=new Voxels()
  if(woman)longHair(volume)
  else shortHair(volume)
  const main=volume.build(head,'Haare und Gesicht')
  main.scale.setScalar(.0275)
  const sculpt=new Shape()
  for(const s of [-1,1]){
    if(!woman){
      sculpt.block(s*.23,.188,.014,.071,.104,.096,skin)
      sculpt.block(s*.244,.194,.062,.032,.054,.014,blush)
    }
    sculpt.block(s*.151,.144,.195,.079,.031,.009,woman?'#E7786A':'#EB876B')
    if(woman){
      sculpt.block(s*.112,.139,.195,.027,.02,.009,'#EC8966')
      sculpt.block(s*.087,.157,.196,.009,.009,.009,'#B95F4A')
      sculpt.block(s*.065,.147,.196,.009,.009,.009,'#B95F4A')
    }
    sculpt.block(s*.132,.151,.201,.012,.012,.008,'#FFB484')
    sculpt.block(s*.163,.151,.201,.012,.012,.008,'#FFB484')
  }
  sculpt.block(0,.162,.204,woman?.035:.043,.039,.037,'#EE996A')
  sculpt.block(0,.177,.212,woman?.032:.04,.016,.027,lightSkin)
  sculpt.build(head,'Ohren und Nase')
  const eyes=joint(head,'Augen',0,.21,.195)
  const lids=new Shape(),brows=new Shape(),closed=new Shape()
  for(const s of [-1,1]){
    const x=s*.104
    lids.block(x,0,0,.057,.075,.016,ink)
    lids.block(x,-.027,.007,.051,.019,.012,woman?'#32625B':'#754435')
    lids.block(x-.009,.016,.013,.022,.023,.011,'#FFF8E0')
    if(woman){
      lids.block(x+s*.006,.035,.005,.076,.013,.017,ink)
      lids.block(x+s*.042,.043,.005,.015,.013,.016,ink)
      closed.block(x,0,0,.067,.014,.014,ink)
      closed.block(x+s*.037,.009,0,.018,.015,.014,ink)
      closed.block(x-s*.033,.005,0,.011,.014,.014,ink)
      brows.block(x-s*.01,0,0,.06,.014,.015,chestnut[1])
      brows.block(x+s*.027,-.006,0,.021,.014,.015,chestnut[1])
      brows.block(x+s*.042,-.011,0,.013,.011,.015,chestnut[1])
    }else{
      brows.block(x,0,0,.084,.019,.015,'#583136')
      brows.block(x+s*.039,-.01,0,.02,.018,.013,'#583136')
    }
  }
  lids.build(eyes,'Blick')
  const eyelashes=woman?closed.build(head,'Wimpern'):null
  if(eyelashes)eyelashes.position.set(0,.207,.196)
  const brow=brows.build(head,'Augenbrauen')
  const lips=new Shape()
  const lipColor=woman?'#A6414C':'#743F39'
  lips.block(0,0,0,.075,.014,.012,lipColor)
  for(const s of [-1,1]) lips.block(s*.041,.009,-.001,.014,.022,.011,lipColor)
  if(woman)lips.block(0,-.009,0,.046,.009,.011,'#DB6B65')
  const mouth=lips.build(head,'Mund')
  mouth.position.set(0,.096,.197)
  const yawn=new Shape().block(0,0,0,.057,.055,.013,'#733F40')
    .block(0,-.015,.007,.034,.014,.009,'#ED8A71').build(head,'Gähnen')
  yawn.position.set(0,.101,.197)
  return {head,eyes,eyelashes,brow,mouth,yawn}
}

function braid(body){
  // The lower braid rests on the sweater when the head turns.
  const plait=new Voxels()
  const locks=[[15,35,3],[16,34,6],[16,33,9],[15,31,11],[13,29,13],[14,27,13],[12,25,14],[13,23,14]]
  for(const [i,[x,y,z]] of locks.entries()){
    const r=i<4?4:3, hue=i%2?3:2
    plait.box(x-r,y-2,z-r,r*2,5,r*2,(a,b,c)=>chestnut[clamp(hue+(b>=y?1:0)+(c===z+r-1&&a===x?1:0)-(a<x-1?1:0),0,6)])
    if(i>2)plait.box(x-2,y-1,z+r,4,3,1,chestnut[hue+1])
  }
  plait.box(9,19,10,7,3,8,'#2A9987')
    .box(9,20,10,7,2,8,'#61D3AC')
    .box(10,21,17,5,1,1,'#A7EBC4')
    .box(15,20,15,3,3,3,'#44B89C')
    .box(16,21,17,2,2,1,'#94E5BC')
    .box(10,16,11,5,3,6,chestnut[3])
    .box(11,14,12,5,4,5,chestnut[2])
    .box(12,13,13,3,3,4,chestnut[2])
    .box(11,16,17,2,2,1,chestnut[4])
  const mesh=plait.build(body,'Seitenzopf',[-16,-35,-3])
  mesh.scale.setScalar(.01475)
  return mesh
}

function pullover(body,{gold,sun,ochre,rib},woman){
  const shirt=new Shape()
  shirt.block(0,.178,0,woman?.387:.399,.35,.291,gold)
  shirt.block(0,.387,0,woman?.373:.385,.134,.274,sun)
  shirt.block(0,.311,.002,woman?.395:.421,.139,.296,gold)
  shirt.block(0,.011,0,.409,.084,.297,rib)
  shirt.block(0,.029,0,.415,.012,.303,sun)
  shirt.block(0,.447,0,.169,.166,.156,'#DF9060')
  // Folded hood and the rolled neckline remain visible from behind.
  shirt.block(0,.367,-.157,.341,.13,.099,ochre)
  shirt.block(0,.328,-.173,.26,.115,.076,gold)
  shirt.block(0,.431,-.145,.393,.065,.123,sun)
  shirt.block(0,.446,.016,.314,.065,.252,ochre)
  shirt.block(0,.467,.026,.29,.042,.256,gold)
  shirt.block(0,.114,.149,.27,.11,.025,rib)
  shirt.block(0,.129,.153,.245,.086,.027,gold)
  for(const s of [-1,1]){
    shirt.block(s*.063,.373,.158,.014,.148,.019,milk)
    shirt.block(s*.063,.299,.159,.02,.03,.02,woman?'#6ECAB1':'#955239')
    shirt.block(s*.134,.117,.163,.012,.055,.011,woman?ochre:'#CE7228')
  }
  if(woman){
    const patch=['x.....x','xx...xx','xxxxxxx','x.x.x.x','xxxxxxx','.xxxxx.']
    for(let i=0;i<patch.length;i++)for(let j=0;j<7;j++){
      if(patch[i][j]==='x')shirt.block(-.126+(j-3)*.014,.353-i*.014,.157,.014,.014,.016,milk)
    }
    shirt.block(-.126,.297,.166,.012,.009,.006,'#E59789')
    shirt.block(0,.046,0,.412,.012,.301,'#FEA38B')
  }else{
    shirt.block(.122,.301,.157,.052,.034,.018,milk)
    shirt.block(.122,.315,.157,.031,.019,.02,milk)
    for(const j of [-1,0,1])shirt.block(.122+j*.028,.346-.012*abs(j),.158,.02,.02,.018,milk)
  }
  shirt.build(body,'Kapuzenpulli')
}

const thighLength=.362, shinLength=.434, heel=.104
function makeLeg(pelvis,s,{denim,seam,dark},woman){
  const thigh=joint(pelvis,'Oberschenkel',s*.105,0,0)
  const shin=joint(thigh,'Knie',0,-thighLength,0)
  const foot=joint(shin,'Fuß',0,-shinLength,0)
  new Shape().block(0,-.156,0,.189,.432,.228,denim)
    .block(s*.093,-.159,.022,.009,.355,.013,seam)
    .block(0,-.052,-.116,.13,.125,.014,'#475671')
    .block(0,-.007,-.124,.126,.012,.009,'#66718A').build(thigh,'Jeans')
  new Shape().block(0,-.157,.005,.173,.387,.199,denim)
    .block(0,-.116,-.094,.157,.024,.016,dark)
    .block(s*.084,-.151,.022,.008,.316,.012,seam)
    .block(0,-.335,.003,.18,.065,.206,seam)
    .block(0,-.401,.003,.137,.121,.145,milk)
    .block(0,-.387,.003,.142,.02,.149,woman?'#DC7470':'#D08155').build(shin,'Hosenbein')
  new Shape().block(0,-.081,.036,.189,.046,.314,dark)
    .block(0,-.046,.044,.18,.049,.297,woman?'#A74354':'#236569')
    .block(0,-.011,.092,.183,.076,.2,woman?'#DA6370':'#369493')
    .block(0,.024,.082,.166,.021,.149,woman?'#EE827D':'#57AC9E')
    .block(0,.001,.012,.185,.049,.04,woman?'#FFE5C8':'#83CAC1').build(foot,'Hausschuh')
  return {thigh,shin,foot,s}
}

const armLength=.267, forearmLength=.28
function makeArm(body,s,{gold,sun,rib}){
  const shoulder=joint(body,'Schulter',s*.246,.39,0)
  const elbow=joint(body,'Ellenbogen')
  const hand=joint(body,'Hand')
  new Shape().block(0,-.103,0,.151,.327,.187,gold)
    .block(0,.043,0,.133,.067,.16,sun)
    .block(0,-.214,0,.156,.036,.19,rib).build(shoulder,'Oberarm')
  new Shape().block(0,-.094,0,.147,.241,.168,gold)
    .block(0,-.207,0,.14,.063,.151,rib)
    .block(0,-.19,0,.145,.018,.159,sun).build(elbow,'Ärmel')
  new Shape().block(0,0,0,.124,.133,.125,skin)
    .block(-s*.065,.012,.032,.038,.074,.073,lightSkin)
    .block(0,-.056,.004,.094,.035,.114,'#E89B69').build(hand,'Finger')
  return {shoulder,elbow,hand,s}
}

const direction=new Vector3(), pole=new Vector3(), bone=new Vector3()
// Two-link reach keeps the held item attached even as the torso leans.
function reach({s,shoulder,elbow,hand},x,y,z){
  direction.set(s*x,y,z).sub(shoulder.position)
  const length=clamp(direction.length(),.04,armLength+forearmLength-.001)
  direction.normalize()
  const projection=(armLength**2-forearmLength**2+length**2)/(2*length)
  pole.set(s*.39,-1,-.28)
  pole.addScaledVector(direction,-pole.dot(direction)).normalize()
  elbow.position.copy(shoulder.position).addScaledVector(direction,projection)
    .addScaledVector(pole,sqrt(max(0,armLength**2-projection**2)))
  hand.position.copy(shoulder.position).addScaledVector(direction,length)
  shoulder.quaternion.setFromUnitVectors(down,bone.subVectors(elbow.position,shoulder.position).normalize())
  elbow.quaternion.setFromUnitVectors(down,bone.subVectors(hand.position,elbow.position).normalize())
}

function snacks(hand){
  const toast=new Shape().block(0,0,0,.163,.161,.053,'#A45127')
    .block(0,.071,0,.181,.067,.056,'#BE6C2F')
    .block(0,.004,.023,.137,.14,.025,'#FFD373')
    .block(0,.074,.023,.156,.035,.026,'#FFDC88')
    .block(.008,.025,.037,.065,.053,.015,'#FFF1A3').build(hand,'Butterbrot')
  const glass=new Shape().block(0,.013,0,.13,.166,.13,'#6ECBDE')
    .block(0,.099,0,.126,.03,.128,'#BAE5ED')
    .block(0,.113,0,.141,.02,.141,'#DDFAF7')
    .block(0,.125,0,.111,.008,.111,'#6DCADB')
    .block(-.041,.032,.067,.019,.123,.01,'#CEFBF8')
    .block(.064,.037,.044,.009,.115,.015,'#B3FFFF')
    .block(0,-.063,0,.137,.029,.137,'#BCDFE0').build(hand,'Wasserglas')
  toast.position.set(.071,.077,.003)
  glass.position.set(.083,.029,.015)
  return {toast,glass}
}

export function makeHuman(gender='man'){
  const woman=gender==='woman', outfit=woman?rose:mustard
  const root=joint(null,'Alex')
  const pelvis=joint(root,'Hüfte'),body=joint(pelvis,'Rücken')
  new Shape().block(0,.004,0,.388,.166,.244,outfit.dark).build(pelvis,'Bund')
  pullover(body,outfit,woman)
  const plait=woman?braid(body):null
  const {head,eyes,eyelashes,brow,mouth,yawn}=makeHead(body,woman)
  const legs=[-1,1].map(s=>makeLeg(pelvis,s,outfit,woman))
  const arms=[-1,1].map(s=>makeArm(body,s,outfit))
  const {toast,glass}=snacks(arms[0].hand)
  let stride=0, previous

  function pose({time=0,speed=0,look=0,smile=false,stir=0},action,phase,gait){
    const typing=action==='type', sitting=action==='sit'||typing, asleep=action==='sleep', walking=action==='walk'
    const p=clamp(phase,0,1)
    const lift=smoothstep(p,.04,.34)*(1-smoothstep(p,.7,.98))
    const bite=action==='eat'?lift:0, sip=action==='drink'?lift:0
    const stretch=action==='stretch'?lift:0, sleepy=action==='yawn'?lift:0
    const pet=action==='pet'?lift:0
    const rouse=asleep?smoothstep(stir,.2,1):0
    const sway=sin(time*2.35)
    const pace=walking ? clamp(speed*.9,0,1) : 0
    const flex=.058*pace+.019*pace*cos(2*gait)+pet*.224
    pelvis.position.set(pace*.022*sin(gait),asleep?.152:sitting?.102:.899-flex,asleep?-.067:typing?.206:-.133*pet)
    pelvis.rotation.x=asleep?-PI/2:0
    body.position.y=sway*(asleep?.006:.003)
    body.rotation.set(asleep?.148+.008*sway:typing?.29:pet*.84+.035*pace-.087*stretch,
      pace*.083*cos(gait),asleep?-.05:.021*sway-.085*stretch)
    head.rotation.set(asleep?.005:typing?-.17:sitting?.092:pet*(-.23)+.019*sway-.12*sleepy-.18*sip+.064*bite,
      asleep?.174-.28*sin(rouse*PI):clamp(look,-1.05,1.05)*(.83-.76*(bite+sip))+.027*sin(time*.8),
      asleep?.041:.039*sin(time*1.25)+.075*pet+(woman?-.037:0))
    const blink=asleep?1-.84*rouse:max(sleepy,stretch*.77,Math.exp(-((time%4.5-3.89)**2)/.005))
    eyes.scale.y=1-.86*blink
    if(eyelashes){
      eyelashes.visible=blink>.77
      eyes.visible=!eyelashes.visible
      // Bring the braid in front of the shoulder as the forearms rise to type.
      plait.position.set(typing?.167:.236,typing?.507:.51625,typing?.101:.04425)
      plait.rotation.set(-pet*.27,typing?-.52:0,.085*pace*sin(gait))
    }
    brow.position.set(0,.283+.011*lift-.014*blink,.199)
    yawn.visible=sleepy>.24||(bite>.8&&sin(phase*PI*11)>.06)
    mouth.visible=!yawn.visible
    mouth.scale.set(smile||pet?1.26:1,asleep?(woman?.75:.39):smile||pet?1.5:.85,1)
    yawn.scale.y=sleepy>.24?sleepy:.52
    toast.visible=action==='eat'
    glass.visible=action==='drink'

    for(const {thigh,shin,foot,s} of legs){
      if(asleep||sitting){
        thigh.rotation.x=asleep?.012:-1.415
        shin.rotation.x=asleep?.033:1.415
        foot.rotation.set(asleep?-.30:0,s*(asleep?.28:.06),0)
        continue
      }
      const step=(gait+(s<0?PI:0))%(2*PI)
      const footZ=.28*pace*(step<PI?1-2*step/PI:-cos(step-PI))+.133*pet
      const drop=pelvis.position.y-heel-.108*pace*max(0,-sin(step))
      const length=hypot(drop,footZ)
      const knee=acos(clamp((length**2-thighLength**2-shinLength**2)/(2*thighLength*shinLength),-1,1))
      const hip=atan2(-footZ,drop)-atan2(shinLength*sin(knee),thighLength+shinLength*cos(knee))
      thigh.rotation.x=hip
      shin.rotation.x=knee
      foot.rotation.set(-hip-knee,s*.054,0)
    }

    for(const arm of arms){
      const s=arm.s, active=s===-1
      let x=.273,y=-.15,z=.057
      if(asleep){ x=active?(woman?.215:.12):.296;y=active?.14:-.138;z=active?.231:.032 }
      else if(walking){ z=.065+s*.198*pace*cos(gait);y+=.044*pace }
      else if(action==='sit'){x=.135;y=.081;z=.26}
      else if(typing){x=woman?.164:.128;y=.565+.018*sin(time*17+s);z=.503}
      else if(action==='stretch'){x+=.09*lift;y+=.99*lift;z+=.29*sin(PI*lift)}
      else if(action==='yawn'){
        x=lerp(x,active?.075:.421,lift)
        y+=lift*(active?.724:.87);z+=lift*(active?.214:.029)+.21*sin(PI*lift)
      }else if(active&&(action==='eat'||action==='drink')){
        x=.211-.118*lift
        y=.19+lift*((action==='eat'?.217:.29)+.016*sin(p*PI*11))
        z=.31+.119*sin(PI*lift)-.048*lift
      }else if(active&&action==='toss'){
        const release=smoothstep(p,.24,.52)
        const wind=smoothstep(p,.015,.29)*(1-release)
        x=.278-.183*lift;y+=.40*wind+.545*lift*release;z+=-.39*wind+.383*lift*release
      }else if(action==='pet'){
        x=lerp(x,active?.144:.233,pet)
        y=lerp(y,active?.385+.075*sin(p*PI*6):.04,pet)
        z=lerp(z,active?.514:.35,pet)
      }else if(!active&&action==='wave'){
        x+=lift*(.204+.137*sin(6*PI*p)); y+=lift*.969;z+=.19*sin(PI*lift)+.135*lift
      }
      reach(arm,x,y,z)
      if(active)arm.hand.rotation.x=-sip*.67+bite*.036
    }
  }

  function update(state={}){
    const {action='idle',phase=0,dt=0,speed=0,from,blend=1}=state
    if(action==='walk')stride+=max(0,speed)*min(.08,dt)*PI*2/1.12
    else stride=0
    if(!from||blend>=1)return pose(state,action,phase,stride)
    pose(state,from,0,0)
    if(blend<=0)return
    previous??=[pelvis,body,head,eyes,brow,mouth,yawn,toast,glass,...(woman?[eyelashes,plait]:[]),
      ...legs.flatMap(({thigh,shin,foot})=>[thigh,shin,foot]),...arms.map(arm=>arm.hand)
    ].map(node=>({node,position:node.position.clone(),rotation:node.quaternion.clone(),scale:node.scale.clone()}))
    for(const entry of previous){
      const {node,position,rotation,scale}=entry
      position.copy(node.position)
      rotation.copy(node.quaternion)
      scale.copy(node.scale)
      entry.visible=node.visible
    }
    pose(state,action,phase,stride)
    for(const {node,position,rotation,scale,visible} of previous){
      node.position.lerp(position,1-blend)
      node.quaternion.slerp(rotation,1-blend)
      node.scale.lerp(scale,1-blend)
      if(blend<.5)node.visible=visible
    }
    // Interpolate the wrists and solve the elbows again so sleeves stay connected.
    for(const arm of arms){
      const {x,y,z}=arm.hand.position
      reach(arm,arm.s*x,y,z)
    }
  }
  update()
  return {root,head,update}
}
