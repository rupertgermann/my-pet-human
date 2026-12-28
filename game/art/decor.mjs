// Each symbol is one colour. Consecutive horizontal pixels share a single box.
const prints = {
  moon: {
    palette: ['#30375F','#FFF1B0','#6877A0','#45496F','#202F4C','#FEC362'],
    rows: [
      '..................',
      '....1......11.....',
      '..........11....1.',
      '.......1..11......',
      '..1.......111..1..',
      '...........1111...',
      '........2.........',
      '...22..2222...22..',
      '..222222222222222.',
      '333322233332223333',
      '333333333333444433',
      '444443344444444444',
      '444444444544455444',
      '444444444444444444'
    ]
  },
  hills: {
    palette:['#A6D8CF','#FFF6D6','#EEA33C','#638D86','#2D646B','#87A862','#F0C982'],
    rows:[
      '..................',
      '...11.......222...',
      '..11111....22222..',
      '...........22222..',
      '......3.....222...',
      '.....313..........',
      '....31133..3......',
      '..33333333313...44',
      '433333333333344444',
      '444433333344444444',
      '555544444444445555',
      '555555556665555555',
      '555555566555555555',
      '555555566655555555'
    ]
  },
  sun: {
    palette:['#FFC790','#E96B4E','#FFE9BA','#6C9DA2','#3D788A','#214D66'],
    rows:[
      '..................',
      '.......1111.......',
      '.....11111111.....',
      '....1111111111....',
      '....1111111111....',
      '..222111111111....',
      '2222222111111.....',
      '333333222222333333',
      '443333332233333444',
      '444444222233444444',
      '554444442244444455',
      '555554444444555555'
    ]
  },
  cat: {
    palette:['#E8AF53','#47373E','#FFF1CA','#DC684A','#332936','#F3B1A2'],
    rows:[
      '..............',
      '..1........1..',
      '..11......11..',
      '..1511111151..',
      '..1111111111..',
      '.111111111111.',
      '.112411114211.',
      '.114412214411.',
      '.111225522111.',
      '..1222222221..',
      '...11122111...',
      '...33333333...',
      '...11222211...',
      '..1112222111..'
    ]
  },
  fish: {
    palette:['#5FA5AD','#D85D43','#FF9850','#FFF2CB','#293B50','#ABD9C8'],
    rows:[
      '................',
      '....5...........',
      '..5....11.......',
      '.....122211...1.',
      '...122232221.21.',
      '..2234323222221.',
      '..2222232221221.',
      '...12223211..11.',
      '.....1111.....1.',
      '.55...11....55..',
      '.....55.........'
    ]
  },
  leaf: {
    palette:['#F6DDB6','#2F7163','#6BA267','#9DC47C','#B46B43'],
    rows:[
      '..............',
      '.......22.....',
      '......22222...',
      '.....2222332..',
      '..11.2223.22..',
      '.11111332.22..',
      '.112113222.2..',
      '..112133222...',
      '..111131.22...',
      '...11.31......',
      '....11.1......',
      '.....1.1......',
      '......41......',
      '......44......'
    ]
  }
}

function frame(k,x,y,z,w,h,theme='hills',ry=0){
  const art=prints[theme]||prints.hills
  const sin=Math.sin(ry), cos=Math.cos(ry)
  const block=(u,v,t,a,b,d,c)=>k.box(x+cos*u+sin*t,y+v,z-sin*u+cos*t,a,b,d,c,{ry,shadow:false})
  const m=Math.min(w,h)
  block(0,0,.0175,w,h,.034,'#663D33')
  block(0,0,.034,w-.018*m,h-.018*m,.016,'#AA6339')
  block(0,0,.043,w-.086*m,h-.086*m,.007,'#F9E6C6')
  const rows=art.rows.length, cols=art.rows[0].length
  const cw=w-.175*m, ch=h-.175*m
  block(0,0,.047,cw,ch,.007,art.palette[0])
  const dx=cw/cols, dy=ch/rows
  for(const [j,row] of art.rows.entries()){
    for(let i=0;i<row.length;){
      const start=i, ink=row[i]
      while(row[i]===ink)i++
      if(ink!=='.')block((start+i-cols)*dx/2,(rows*.5-j-.5)*dy,.0525,(i-start)*dx,dy,.005,art.palette[ink])
    }
  }
}

function plant(k,x,y,z,size=1,pot='#BD674B',kind='broad'){
  const box=(u,v,t,w,h,d,c,opts)=>k.box(x+u*size,y+v*size,z+t*size,w*size,h*size,d*size,c,opts)
  const dark='#2D664E', middle='#519655', light='#91BE62', mint='#B3CE70'
  k.soft(x,z,.65*size,.60*size,.30,y+.003)
  box(0,.044,0,.305,.088,.305,pot)
  box(0,.18,0,.356,.208,.356,pot)
  box(0,.243,0,.369,.03,.369,'#FFE5B8')
  box(0,.312,0,.407,.071,.407,pot)
  box(0,.342,0,.343,.023,.343,'#623C2E')
  if(kind==='cactus'){
    box(0,.633,0,.161,.576,.145,'#3A9070')
    box(0,.898,0,.122,.114,.117,'#549C65')
    box(.025,.653,.075,.039,.505,.017,light)
    for(const s of [-1,1]){
      const v=.595+.061*s
      box(s*.138,v,0,.176,.088,.107,middle)
      box(s*.203,v+.082,0,.098,.2,.11,'#459570')
      box(s*.203,v+.184,0,.07,.026,.076,light)
    }
    box(-.037,.963,.01,.121,.046,.078,'#E5655C')
    box(-.036,.993,.01,.055,.024,.059,'#F8BF55')
    return
  }
  if(kind==='flower'){
    for(const [u,top,t,c] of [[-.17,.801,-.018,'#E96854'],[.047,.941,-.075,'#FFE5AA'],[.175,.747,.09,'#DB6257']]){
      box(u*.5,(top+.34)/2,t,.028,top-.33,.029,dark,{rz:-Math.atan2(u,top-.34)})
      box(u,top,t,.194,.073,.105,c)
      box(u,top,t,.094,.164,.099,c)
      box(u,top,t+.05,.073,.075,.055,'#E7A430')
    }
    box(.108,.52,.025,.18,.074,.15,middle,{rz:.47})
    box(-.109,.59,.056,.177,.066,.136,light,{rz:-.39})
    return
  }
  if(kind==='fern'){
    for(let i=0;i<7;i++){
      const a=i*2*Math.PI/7, height=.54+[.08,.22,0,.09,.13,.025,.17][i]
      const leaf=(radius,v,w,h,d,c)=>box(radius*Math.sin(a),v,radius*Math.cos(a),w,h,d,c,{ry:a})
      leaf(.073,(height+.35)/2,.083,height-.35,.136,dark)
      leaf(.149,height,.121,.075,.239,i%2?light:middle)
      leaf(.267,height-.036,.1,.115,.118,i%2?middle:light)
      leaf(.293,height-.11,.07,.117,.075,i%2?dark:middle)
    }
    box(0,.76,0,.082,.32,.073,middle)
    box(-.025,.93,.018,.141,.129,.072,light)
    return
  }
  box(0,.622,0,.062,.549,.058,dark)
  for(const [u,v,t,c] of [[-.202,.547,.042,middle],[.203,.603,.075,light],[-.039,.627,-.169,dark],[.029,.727,.178,middle],[-.147,.804,-.013,light],[.117,.895,-.021,mint]]){
    const a=Math.atan2(u,t), extent=Math.hypot(u,t)
    box(u*.53,v-.056,t*.53,.047,.054,extent+.037,dark,{ry:a,rx:-.52})
    box(u,v,t,.185,.104,.229,c,{ry:a,rx:-.34})
    box(u*1.29,v+.079,t*1.29,.113,.067,.117,c,{ry:a})
  }
}

function books(k,x,y,z,count=5,scale=1){
  const colors=['#346F77','#E09F43','#B9503D','#E6C892','#487E80','#4B5579','#BD624A','#82A67F']
  for(let i=0;i<count;i++){
    const u=x+(i-(count-1)/2)*.072*scale
    const h=[.246,.221,.261,.232,.264,.216,.239,.252][i%8]*scale
    const d=(.146+.008*(i%3))*scale
    const colour=colors[i%colors.length]
    k.box(u,y+h/2,z,.069*scale,h,d,colour)
    k.box(u,y+h-.005*scale,z-.006*scale,.049*scale,.017*scale,d-.036*scale,'#F2D8AF')
    for(const v of [.17,.75]){
      k.box(u,y+h*v,z+d/2,.055*scale,(v===.75&&i%2?.037:.012)*scale,.009*scale,v<.5?'#F0B369':'#FCE4B6')
    }
  }
}

function rug(k,x,z,width,depth,base,edge,accent){
  const sideways=depth>width
  const a=Math.max(width,depth), b=Math.min(width,depth)
  const unit=Math.min(.076,b/16)
  const patch=(u,v,w,d,c,level)=>{
    const y=.009+.001*level
    const args=sideways?[x+v,y,z+u,d,.004,w]:[x+u,y,z+v,w,.004,d]
    k.box(...args,c,{shadow:false})
  }
  const ends=Math.max(6,Math.round((b-.10)/.102))
  for(const sign of [-1,1])for(let i=0;i<ends;i++){
    const gap=b/ends
    patch(sign*(a/2+.24*unit),(i+.5-ends/2)*gap,(i%3?.87:1.13)*unit,gap*.56,i%4?accent:edge,0)
  }
  patch(0,0,a,b,edge,1)
  patch(0,0,a-1.11*unit,b-1.11*unit,base,2)
  patch(0,0,a-2.53*unit,b-2.53*unit,accent,3)
  patch(0,0,a-3.18*unit,b-3.18*unit,base,4)
  for(const i of [-1,1])for(const j of [-1,1]){
    for(let n=0;n<3;n++)patch(i*(a/2-(2.22+n)*unit),j*(b/2-(4.22-n)*unit),unit*.92,unit*.92,edge,5)
    patch(i*(a/2-2.43*unit),j*(b/2-2.43*unit),unit*.84,unit*.84,accent,5)
  }
  for(const sign of [-1,1])for(const n of [-1,0,1]){
    patch(n*unit*.86,sign*(b/2-unit*(2.25+(n===0?.85:0))),unit*.82,unit*.82,edge,5)
  }
}

export function decorate(k){
  k.print=(...args)=>frame(k,...args)
  k.plant=(...args)=>plant(k,...args)
  k.books=(...args)=>books(k,...args)
  k.rug=(...args)=>rug(k,...args)
}
