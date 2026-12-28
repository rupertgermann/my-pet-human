// The mattress, quilt and pillow centres are shared with the sleeping pose.
const bedX = -4.05, bedZ = -2.46
const walnut = '#965436', oak = '#CA8050', honey = '#E1A369', dark = '#633B33'
const blue = '#347984', teal = '#4B9D9E', sea = '#65B5AD', navy = '#315F70'
const flax = '#FFE4A6', gold = '#F8BE5E', ivory = '#FFF0D5'

function bedFrame(k) {
  const box = (x,y,z,...args) => k.box(bedX+x,y,bedZ+z,...args)
  k.soft(bedX,bedZ,3.37,4.14,.42,.019)
  for(const s of [-1,1]) {
    for(const z of [-1.297,1.313]) {
      box(s*.917,.128,z,.178,.256,.165,dark)
      box(s*.917,.141,z,.185,.054,.172,oak)
      k.soft(bedX+s*.917,bedZ+z,.54,.52,.33,.02)
    }
    box(s*.978,.657,-1.498,.159,1.314,.164,walnut)
    box(s*.978,1.288,-1.498,.193,.094,.194,honey)
    box(s*.978,1.225,-1.498,.166,.043,.169,dark)
  }
  box(0,.287,0,2.086,.199,2.927,walnut)
  box(0,.362,0,2.12,.071,2.97,oak)
  box(0,.397,0,2.09,.027,2.944,honey)
  box(0,.873,-1.505,1.962,.826,.094,dark)
  for(let i=0;i<5;i++) {
    const y=.552+i*.147
    box(0,y,-1.463,1.808,.136,.111,i%2?oak:'#BE7146')
    box(0,y+.056,-1.4,1.793,.017,.024,i%2?'#E19A5E':'#D88B52')
    box(i%2?.42:-.57,y-.022,-1.402,.27,.014,.019,'#AA633E')
  }
  box(0,1.257,-1.492,1.894,.086,.164,honey)
  box(0,.478,0,1.974,.15,2.782,'#EBCBA0')
  box(0,.562,0,1.991,.076,2.802,ivory)
  for (const [x,w] of [[-.335,1.076],[.58,.65]]) {
    box(x,.619,-.918,w,.059,.565,'#EDCBA3')
    box(x,.652,-.918,w-.075,.047,.51,'#FFEDCC')
    box(x,.677,-.918,w-.141,.029,.432,'#FFFAE7')
    for (const side of [-1,1]) {
      box(x+side*(w*.5-.127),.695,-.918,.026,.008,.394,'#D6C196')
      box(x+side*(w*.5-.082),.693,-.918,.02,.006,.355,'#EFD7A6')
    }
  }
}

function quilt(k) {
  const box = (x,y,z,...args) => k.box(bedX+x,y,bedZ+z,...args)
  box(0,.594,.447,2.049,.041,1.987,blue)
  // Large patches stay legible in the wide camera. Each stitch is relief geometry.
  for(let i=0;i<4;i++)for(let j=0;j<4;j++) {
    const x=(i-1.5)*.417, z=-.129+j*.379
    const light=(i+j)%2===0
    box(x,.616,z,.409,.008,.371,light?teal:'#429294')
    stitch(box,x,.62,z,light)
  }
  for(const sign of [-1,1]) {
    box(sign*.914,.615,.371,.146,.008,1.584,navy)
    box(sign*.883,.621,.389,.019,.008,1.534,gold)
    for(let i=0;i<12;i++)box(sign*.942,.621,-.295+i*.125,.023,.007,.063,flax)
    for(let i=0;i<9;i++){
      const z=-.376+i*.213
      const length=[.237,.266,.281,.298,.25,.268,.286,.306,.27][i]
      const x=sign*1.022
      box(x,.606-length/2,z,.074,length,.213,i%2?blue:'#408D91')
      box(x,.631-length,z,.078,.052,.203,navy)
      box(x,.638-length,z,.088,.015,.163,flax)
    }
  }
  // Folded binding at the head and a deeper hanging border at the foot.
  box(0,.617,-.449,2.053,.019,.178,sea)
  for(const z of [-.501,-.406]) box(0,.628,z,2.042,.007,.021,flax)
  box(0,.615,1.302,2.021,.009,.275,navy)
  box(0,.622,1.209,2.023,.008,.029,sea)
  box(0,.622,1.373,2.023,.008,.022,gold)
  for(let i=0;i<25;i++){
    box((i-12)*.079,.622,1.288+[0,-.038,0,.038][i%4],.078,.009,.032,i%2?gold:flax)
  }
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.2, length=[.25,.285,.277,.267,.233,.251,.26,.278,.287,.253][i]
    box(x,.614-length/2,1.442,.2,length,.071,i%2?teal:'#439393')
    box(x,.641-length,1.442,.199,.056,.079,navy)
    box(x,.64-length,1.442,.165,.016,.088,flax)
    for (const s of [-1,1]) box(x+s*.045,.597-length,1.446,.033,.036,.034,'#E7CC93')
  }
}

function stitch(box,x,y,z,light) {
  if(light) {
    box(x,y+.001,z,.04,.008,.16,flax)
    box(x,y+.002,z,.159,.009,.04,flax)
    for(const s of [-1,1]) box(x+.047*s,y+.001,z,.038,.007,.084,flax)
  } else {
    for(const s of [-1,1]) {
      box(x+s*.046,y+.002,z,.032,.008,.039,gold)
      box(x,y+.002,z+s*.047,.039,.008,.031,gold)
    }
  }
}

function duvet(k) {
  // The foot stays put as the cover is folded back. Each row gives the top
  // of the fabric from the middle outwards, including the raised toes.
  const foot=-1.29, base=.62
  const edges=[.263,.328,.405,.457,.514,.571,.623]
  const rows=[
    [-2.54,  .988,.952,.905,.847,.784,.715,.651],
    [-2.39,  .947,.921,.887,.826,.763,.702,.655],
    [-2.15,  .928,.888,.838,.783,.735,.692,.649],
    [-1.905, .979,.925,.863,.792,.748,.685,.652],
    [-1.823,1.015,.954,.884,.803,.743,.688,.655],
    [-1.598, .968,.906,.846,.783,.729,.672,.646],
    [-1.552, .898,.845,.793,.731,.686,.651],
    [-1.496, .824,.776,.726,.681,.652],
    [-1.441, .748,.707,.675,.655],
    [-1.378, .689,.671,.650],
    [-1.337, .650,.645]
  ]
  k.part('duvet',-4.2,base,foot,p=>{
    for(const [i,[start,...profile]] of rows.entries()) {
      const end=rows[i+1]?.[0]??foot, depth=end-start, z=(start+end)/2-foot
      for(const [j,top] of profile.entries()){
        const inner=edges[j-1]??0, w=edges[j]-inner, h=top-base
        const hem=j===profile.length-1
        const color=i===0?sea:hem||i===8?navy:(i+j)%2?teal:'#429294'
        for(const s of [-1,1]){
          const x=s*(inner+w/2)
          p.box(x,h/2-.005,z,w,h+.01,depth,color)
          if(i===0) {
            for(const dz of [-.045,.047]) p.box(x,h+.002,z+dz,w,.008,.018,flax)
          } else if(i===8) {
            p.box(x,h+.002,z,w,.007,.018,gold)
          } else if(hem) {
            p.box(x,h+.002,z,.017,.007,depth*.72,gold)
          } else if(j===0 && depth>.2) {
            const light=(i%2===0)===(s>0)
            p.box(x,h+.003,z,w-.008,.007,depth-.008,light?teal:'#429294')
            stitch(p.box,x,h+.006,z,light)
          }
        }
      }
      if(i>=5 && i<=7) {
        const h=profile[0]-base
        for(const x of [-.173,0,.173]) for(const dx of i===6?[-.041,.041]:[0]) {
          const color=x===0?gold:flax
          p.box(x+dx,h+.002,z+.005,.035,.007,.034,color)
          p.box(x+dx,h-.015,end-foot,.035,.032,.006,color)
        }
      }
    }
  })
}

function nightstand(k,x,z,w,d) {
  k.soft(x,z,w*1.58,d*1.48,.36,.021)
  for(const side of [-1,1])for(const end of [-1,1]) {
    k.box(x+side*(w/2-.101),.082,z+end*(d/2-.115),.082,.164,.099,dark)
  }
  k.box(x,.332,z,w-.071,.407,d-.062,walnut)
  k.box(x,.172,z,w-.061,.044,d-.042,oak)
  k.box(x,.53,z,w-.054,.055,d-.021,dark)
  k.box(x,.571,z,w,.058,d,honey)
  for(const y of [.271,.43]) {
    k.box(x,y,z+d/2-.026,w-.128,.145,.05,oak)
    k.box(x,y,z+d/2+.011,.107,.041,.039,dark)
    k.box(x,y+.008,z+d/2+.03,.091,.028,.018,'#D5A058')
  }
}

function lamp(k) {
  const x=-5.40,z=-3.435
  k.soft(x,z,.49,.5,.4,.603)
  k.box(x,.625,z,.286,.05,.255,navy)
  k.box(x,.679,z,.225,.083,.194,teal)
  k.box(x,.758,z,.165,.091,.145,sea)
  k.box(x,.857,z,.047,.13,.048,'#9D6844')
  k.box(x,.903,z,.386,.033,.352,'#C77B40')
  for(let i=0;i<4;i++) {
    const width=.381-.04*i
    k.box(x,.944+i*.069,z,width,.072,width-.035,['#FFCF71','#FFD985','#FFE39B','#FFE9BA'][i],{lit:true,shadow:false})
  }
  k.box(x,1.202,z,.255,.029,.225,'#D7924A')
  k.box(x,1.241,z,.058,.052,.057,'#9D6743')
  k.box(x+.124,.839,z+.082,.012,.124,.012,'#965936')
  k.box(x+.124,.777,z+.082,.037,.036,.037,gold)
}

function clock(k) {
  const x=-2.458,z=-3.326
  k.soft(x,z,.47,.29,.32,.604)
  k.part('alarm',x,.6,z,p=>{
    const red='#DC473A', coral='#F2634E', ink='#463841'
    for(const side of [-1,1]) {
      p.box(side*.112,.039,0,.045,.086,.102,ink,{rz:-side*.33})
      p.box(side*.116,.342,0,.032,.09,.04,ink,{rz:-side*.61})
      p.box(side*.139,.388,0,.144,.069,.14,red,{rz:-side*.48})
      p.box(side*.144,.417,0,.115,.042,.113,coral,{rz:-side*.48})
      p.box(side*.158,.44,0,.038,.03,.044,gold)
    }
    p.box(0,.399,0,.019,.091,.023,ink)
    p.box(0,.444,0,.082,.038,.038,gold)
    const widths=[.144,.226,.277,.321,.347,.35,.347,.321,.277,.226,.144]
    for(const [i,w] of widths.entries()){
      const y=.056+i*.03
      p.box(0,y,0,w,.03,.158,i>7?coral:red)
      if(i>0&&i<10) p.box(0,y,.09,w-.065,.03,.022,ivory)
    }
    for (const s of [-1,1]){
      p.box(.106*s,.206,.102,.018,.019,.015,ink)
      p.box(0,.206+.105*s,.102,.019,.019,.015,ink)
    }
    p.box(0,.252,.108,.017,.098,.014,ink)
    p.box(-.021,.177,.11,.021,.081,.013,ink,{rz:-.62})
    p.box(0,.206,.12,.038,.038,.014,coral)
  })
}

function slippers(k) {
  for(const sign of [-1,1]) {
    const x=-2.665+sign*.127, z=-1.29+sign*.054, ry=-.23+sign*.24
    const box=(y,offset,w,h,d,c)=>k.box(x+Math.sin(ry)*offset,y,z+Math.cos(ry)*offset,w,h,d,c,{ry})
    k.soft(x,z,.32,.53,.27,.019)
    box(.036,0,.157,.027,.323,'#994E37')
    box(.054,0,.148,.019,.306,'#F9DBA2')
    box(.074,-.07,.154,.052,.16,'#D7684C')
    box(.107,-.048,.134,.03,.107,'#E67C57')
    box(.111,.008,.165,.034,.039,'#FFF0D6')
  }
}

export function buildZone(k) {
  k.rug(-3.946,-1.799,3.137,2.75,'#EDBC82','#CC744D','#FFE5B1')
  bedFrame(k)
  quilt(k)
  duvet(k)
  nightstand(k,-5.38,-3.37,.64,.70)
  nightstand(k,-2.42,-3.44,.78,.72)
  lamp(k)
  clock(k)
  k.plant(-2.218,.6,-3.639,.393,'#E3A44A','cactus')
  k.print(-4.05,2.15,-4.297,1.62,1.03,'moon')
  slippers(k)
}
