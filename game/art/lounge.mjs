// Fabric details are built in the same grid as the upholstery, so they read even from above.
function cushion(k, x, z, yaw, fabric, face, motif, ink) {
  const lean = .26, cos = Math.cos, sin = Math.sin
  const patch = (a,b,c,w,h,d,color) => {
    const forward = a*cos(lean)-b*sin(lean)
    k.box(x+forward*cos(yaw)+c*sin(yaw), .752+a*sin(lean)+b*cos(lean),
      z-forward*sin(yaw)+c*cos(yaw), w,h,d,color,{ry:yaw,rz:lean})
  }
  patch(0,0,0,.175,.42,.49,fabric)
  patch(0,0,0,.164,.49,.42,fabric)
  patch(.055,0,0,.129,.406,.408,face)
  const stitch = (y,z,w,h,color) => patch(.125,y,z,.014,h,w,color)
  for(const s of [-1,1]) {
    stitch(.175,s*.14,.053,.025,motif)
    stitch(-.175,s*.14,.053,.025,motif)
  }
  if(yaw < -.3) {
    // A stitched little sleeping cat on the window-side pillow.
    stitch(.004,0,.231,.14,motif)
    for(const s of [-1,1]) {
      stitch(.095,s*.084,.061,.052,motif)
      patch(.137,.011,s*.063,.016,.018,.048,ink)
    }
    patch(.137,-.017,0,.016,.025,.029,ink)
  } else {
    for(let i=-3;i<=3;i++) {
      const w = 7-2*Math.abs(i)
      stitch(i*.039,0,.039*w,.039,motif)
    }
    patch(.137,0,0,.015,.075,.075,ink)
  }
}

function couch(k) {
  const b = (...args) => k.box(...args)
  k.soft(-4.945,1.94,2.38,4.23,.43,.021)
  for(const x of [-5.47,-4.47])for(const z of [.445,3.435]) {
    b(x,.092,z,.136,.15,.136,'#754338')
    k.soft(x,z,.43,.38,.38,.022)
  }
  b(-4.96,.156,1.94,1.25,.069,3.224,'#813E32')
  b(-4.96,.261,1.94,1.337,.182,3.31,'#BC5142')
  b(-4.96,.344,1.94,1.359,.034,3.341,'#A84137')
  b(-5.527,.697,1.94,.229,.825,3.23,'#BE5140')
  b(-5.513,1.121,1.94,.224,.058,3.174,'#EE8362')
  for(const [i,z] of [.99,1.94,2.89].entries()) {
    // Seat cushions, overhanging welt and three upholstered back pads.
    b(-4.883,.432,z,1.142,.149,.938,'#D95C48')
    b(-4.884,.502,z,1.08,.036,.906,i===1?'#F18361':'#F38A67')
    b(-4.306,.467,z,.038,.049,.89,'#F67F5A')
    b(-4.281,.453,z,.011,.014,.85,'#FCA078')
    b(-5.337,.784,z,.233,.627,.931,'#D85B46')
    b(-5.344,1.099,z,.211,.065,.885,'#ED7A55')
    b(-5.237,.816,z,.118,.537,.878,'#EB714F')
    b(-5.184,1.074,z,.048,.03,.807,'#FA9067')
    for (const s of [-1,1]) {
      b(-5.174,.827,z+s*.234,.024,.055,.067,'#C45648')
      b(-5.16,.83,z+s*.234,.012,.033,.039,'#D9644D')
    }
  }
  for(const z of [.383,3.497]) {
    b(-4.96,.541,z,1.347,.391,.256,'#D55A43')
    b(-4.96,.737,z,1.313,.086,.233,'#ED7753')
    b(-4.296,.529,z,.042,.343,.193,'#E2654A')
    b(-4.96,.7,z,1.348,.023,.255,'#F58C66')
  }
  cushion(k,-4.968,.811,-.44,'#DDA040','#F8C756','#FFF2D6','#624340')
  cushion(k,-4.988,3.036,-.16,'#275665','#398487','#FEE6AC','#D7884E')

  // Folded blanket wraps across the near arm and waterfalls over the end.
  b(-4.872,.797,3.49,.62,.045,.36,'#2E6C72')
  b(-4.872,.535,3.65,.62,.565,.056,'#327E83')
  b(-4.872,.672,3.333,.62,.268,.044,'#37777C')
  b(-4.872,.537,3.246,.62,.032,.17,'#519998')
  for(const [x,w] of [[-5.119,.061],[-4.993,.028],[-4.707,.064]]) {
    b(x,.537,3.683,w,.524,.014,'#428D8C')
    b(x,.823,3.5,w,.012,.322,'#559E9B')
  }
  for(const [y,h] of [[.301,.018],[.345,.034],[.502,.014]])
    b(-4.872,y,3.693,.618,h,.013,'#FFD794')
  for(let i=0;i<7;i++){
    const x=-5.127+i*.085
    b(x,.427,3.695,.03,.076,.013,'#FBE6B3')
    b(x,.429,3.696,.066,.028,.018,'#FBE6B3')
    b(x,.235-(i%2)*.012,3.659,.045,.067+(i%2)*.017,.041,'#FFD794')
  }
}

function book(k,x,y,z,w,d,yaw,cover) {
  const b=(dx,dy,dz,bw,bh,bd,color)=>k.box(
    x+dx*Math.cos(yaw)+dz*Math.sin(yaw),y+dy,z-dx*Math.sin(yaw)+dz*Math.cos(yaw),
    bw,bh,bd,color,{ry:yaw})
  b(0,.026,0,w-.017,.038,d-.014,'#FFE9BE')
  for(const h of [.006,.049])b(0,h,0,w,.012,d,cover)
  b(-w/2+.007,.026,0,.019,.036,d-.002,cover)
  b(0,.059,-d*.17,w*.57,.008,.019,'#FFDB91')
  b(0,.059,-d*.058,w*.32,.008,.014,'#FFDB91')
  b(.055,.014,d*.5+.016,.029,.009,.05,'#D65143')
}

function magazines(k) {
  const issues = [
    [-2.633,2.612,.462,.035,'#396874'],
    [-2.591,2.609,.448,-.084,'#D56149'],
    [-2.621,2.629,.424,.014,'#EBA844']
  ]
  for(const [i,[x,z,w,ry,cover]] of issues.entries()) {
    const y=.215+i*.034
    k.box(x,y+.013,z,w-.009,.026,.338,'#FFE9C9',{ry})
    k.box(x,y+.03,z,w,.008,.35,cover,{ry})
    k.box(x+.17*Math.sin(ry),y+.013,z+.17*Math.cos(ry),w,.026,.014,cover,{ry})
  }
}

function table(k) {
  const b=(...args)=>k.box(...args)
  k.soft(-2.59,2.44,1.95,1.59,.28,.021)
  for(const x of [-3.1,-2.08])for(const z of [2.082,2.798]) {
    k.soft(x,z,.356,.348,.43,.023)
    b(x,.227,z,.096,.426,.096,'#8E5037')
    b(x,.063,z,.102,.069,.102,'#6B4232')
  }
  b(-2.59,.189,2.44,1.093,.052,.757,'#AC633C')
  magazines(k)
  b(-2.59,.418,2.44,1.188,.056,.893,'#754133')
  b(-2.59,.469,2.44,1.30,.068,1,'#AC623D')
  for(let j=0;j<4;j++) {
    const z=2.065+j*.25
    b(-2.59,.506,z,1.296,.028,.245,['#DA9260','#DC9763','#D58B58','#D99059'][j])
    const x=-3.108+j*.235
    b(x,.523,z+.043,.16,.006,.014,'#CA7F50',{shadow:false})
    b(x+.181,.523,z+.071,.091,.006,.012,'#ECB079',{shadow:false})
  }
  k.soft(-2.972,2.244,.647,.59,.31,.527)
  book(k,-2.974,.52,2.241,.332,.402,.051,'#355E62')
  book(k,-2.969,.575,2.241,.291,.359,-.121,'#465078')
  // An empty coaster remains after the cat pushes the cup off the table.
  b(-2.45,.519,2.81,.246,.012,.243,'#754231')
  b(-2.45,.526,2.81,.207,.007,.209,'#BA7442')
  k.part('cup',-2.45,.52,2.81,p=>{
    const mug=(...args)=>p.box(...args)
    mug(0,.028,0,.177,.045,.169,'#D98729')
    mug(0,.119,0,.208,.165,.203,'#FFC632')
    for(const s of [-1,1]) {
      mug(0,.215,s*.097,.217,.04,.021,'#FFE17B')
      mug(s*.098,.215,0,.021,.04,.173,'#FFE17B')
    }
    mug(0,.208,0,.177,.024,.175,'#704034')
    mug(-.035,.223,-.036,.059,.006,.018,'#CE9060')
    // Handle with a real void and a tiny paw decal facing the player.
    for(const y of [.072,.183])mug(.138,y,0,.092,.032,.051,'#FFBB27')
    mug(.17,.126,0,.034,.113,.052,'#F6A41D')
    mug(0,.093,.105,.083,.045,.014,'#FFF5D0')
    mug(0,.117,.106,.044,.024,.014,'#FFF5D0')
    for(let i=-1;i<=1;i++)mug(i*.044,.157-.018*Math.abs(i),.106,.025,.029,.014,'#FFF5D0')
  })
}

function carpet(k) {
  const x=-3.69, z=2.116
  k.rug(x,z,3.78,3.68,'#A7C9B6','#357A7F','#FFE3A9')
  const stitch=(u,v,w,d,c)=>k.box(x+u,.016,z+v,w,.004,d,c,{shadow:false})
  // Loosely spaced lozenges with two shades of teal yarn and a warm centre.
  for (const i of [-1,0,1]) for (const j of [-1,0,1]) {
    const u=i*1.215, v=j*1.165
    for (let n=-3;n<=3;n++) {
      const step=3-Math.abs(n)
      stitch(u+n*.083,v+step*.083,.083,.083,'#81B3A6')
      if(step) stitch(u+n*.083,v-step*.083,.083,.083,'#8DBBAD')
    }
    stitch(u,v,.168,.056,'#F7D69A')
    for(const s of [-1,1]) stitch(u,v+s*.056,.056,.056,'#F6E5B7')
  }
  for (const i of [-1,1]) for (const j of [-1,1]) {
    // Paired knots in the field and little running stitches along the hem.
    for (const s of [-1,1]) {
      stitch(i*.608+s*.064,j*.582,.065,.061,'#88B6A8')
      stitch(i*.608,j*.582+s*.064,.061,.065,'#DAE0B8')
    }
    for (const n of [.46,.62,1.02,1.18,1.34]) {
      stitch(i*n,j*1.631,.091,.045,'#6DA69D')
      stitch(i*1.681,j*n,.045,.091,'#6DA69D')
    }
    stitch(i*1.563,j*1.513,.071,.071,'#F9CA83')
  }
}

export function buildZone(k) {
  carpet(k)
  couch(k)
  table(k)
}
