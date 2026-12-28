import * as T from 'three'
import {kit,rng} from './kit.mjs'
import {buildZone as bedroom} from './bedroom.mjs'
import {buildZone as kitchen} from './kitchen.mjs'
import {buildZone as office} from './office.mjs'
import {buildZone as lounge} from './lounge.mjs'
import {buildZone as playarea} from './playarea.mjs'

const ink='#683F34',pine='#D49760',chalk='#FFF0D3',clay='#B76643',blue='#6B969C'
const matte={shadow:false}
function floor(k){
  k.box(-.07,-.32,-.07,11.94,.39,8.94,'#754638')
  k.box(-.07,-.505,-.07,11.8,.147,8.8,'#53364A')
  k.box(-.07,-.107,-.07,11.88,.153,8.88,'#9D5E40')
  k.box(-.07,-.168,4.417,11.94,.067,.041,'#FFCA7D')
  k.box(5.916,-.168,-.07,.041,.067,8.94,'#EFB173')
  const random=rng(54)
  const woods=['#DA9A62','#E4AD76','#E9AE70','#DF9E65','#EBAE74','#E5A76C','#E7AB71']
  const rows=26,size=8.6/rows
  for(let i=0;i<rows;i++){
    const z=-4.3+(i+.5)*size
    let x=-5.8
    for(let j=0;x<5.799;j++){
      const remaining=5.8-x
      let length=(j===0?[.8,1.52,2.4,1.78,.5][i%5]:1.94+random()*.72)
      if(remaining-length<.46)length=remaining
      const tint=woods[Math.floor(random()*woods.length)]
      k.box(x+length/2,-.038,z,length-.012,.076,size-.011,tint,matte)
      for(let m=0;m<2;m++){
        const grain=length*(.075+.28*random())
        if(random()>.15)k.box(x+grain/2+.033+random()*(length-grain-.066),.0008,z+random()*.236-.118,grain,.0015,.019+random()*.015,m?'#EDB57D':'#D99D68',matte)
      }
      x+=length
    }
  }
  k.box(0,-.071,4.375,11.9,.158,.15,'#C77B4C')
  k.box(5.875,-.071,0,.15,.158,8.6,'#CA7C4C')
  k.box(.03,-.034,4.331,11.77,.093,.038,'#ECAC72')
  k.box(5.832,-.034,0,.038,.093,8.57,'#E9A76B')
}

function walls(k){
  // u runs along the wall, v is the displacement into the room.
  for(const left of [false,true]){
    const b=(u,y,v,w,h,d,c,o)=>left?k.box(-5.8+v,y,u,d,h,w,c,o):k.box(u,y,-4.3+v,w,h,d,c,o)
    const length=left?8.6:11.6, end=length/2
    const windows=left?[[-2.2,2.18,1.18,2.89],[1.96,3.14,1.37,2.89]]:[[2.79,2.43,1.28,2.87]]
    const fill=(a,m,lo,hi)=>b((a+m)/2,(lo+hi)/2,-.103,m-a,hi-lo,.206,left?'#FFECCF':'#FFEDD6')
    let cursor=-end
    for(const [center,width,bottom,top] of windows){
      const a=center-width/2, z=center+width/2
      fill(cursor,a,0,3.35);fill(a,z,0,bottom);fill(a,z,top,3.35);cursor=z
      const mid=(top+bottom)/2
      for(const s of [-1,1]){
        b(center+s*width/2,mid,.007,.102,top-bottom+.15,.30,'#A76542')
        b(center+s*(width/2-.063),mid,.002,.058,top-bottom,.16,'#FFF1C7')
        b(center,mid+s*(top-bottom)/2,.007,width+.19,.096,.292,'#A76542')
      }
      b(center,mid,-.037,.056,top-bottom,.115,'#FFE9BF')
      b(center,top-.49,-.037,width,.056,.117,'#FFEFCC')
      b(center,bottom+.033,.019,width,.073,.192,'#FFE2AC')
      b(center,bottom,.075,width+.245,.109,.391,'#CF8756')
      b(center,bottom-.091,.042,width+.064,.115,.149,'#A65A37')
      // Scalloped linen curtains, open far enough for the landscape to show.
      const fabric=left?'#F0AB54':'#6AB0A5'
      b(center,top+.155,.123,width+.53,.047,.05,ink)
      for(const s of [-1,1]){
        b(center+s*(width/2+.253),top+.155,.132,.076,.085,.08,pine)
        for(let l=0;l<4;l++){
          const len=left?top-bottom+.06+.032*(l%2):.46+.04*(l%2)
          const u=center+s*(width/2+.068-.086*l)
          b(u,top+.11-len*.5,.135+.058*(l%2),.099,len,.109,l%2?fabric:left?'#F8BF72':'#89C3AE')
          b(u,top+.18-len,.141+.058*(l%2),.102,.045,.116,'#FFF2BE')
        }
      }
      if(!left){
        for(let i=0;i<12;i++){
          b(center+(i-5.5)*.177,top+.028,.123,.179,.235,.082,i%2?'#82B9A6':'#BDD8B1')
          b(center+(i-5.5)*.177,top-.095,.123,.141,.06,.081,i%2?'#82B9A6':'#BDD8B1')
        }
        k.plant(center+.69,bottom+.056,-4.16,.52,'#E1864A','flower')
      }else if(center>0){
        k.plant(-5.64,bottom+.056,center+.95,.64,'#397879','fern')
        k.plant(-5.64,bottom+.056,center-.95,.53,'#CB714E','flower')
      }
    }
    fill(cursor,end,0,3.35)
    for(let i=0;i<Math.round(length/.35);i++){
      const n=Math.round(length/.35),w=length/n
      b(-end+w*(i+.5),.418,.018,w-.005,.79,.052,i%3?'#B98259':'#C0895D')
    }
    b(0,.847,.049,length,.083,.101,pine)
    b(0,.097,.063,length,.149,.113,ink)
    b(0,3.318,-.055,length+.1,.131,.36,'#AA6240')
    b(0,3.39,-.06,length+.16,.047,.354,'#D58C53')
    b(0,3.193,.065,length-.014,.115,.097,'#D99156')
    for(const u of [-end+.038,end-.037])b(u,1.69,-.023,.18,3.38,.354,'#A46243')
  }
  k.box(-5.887,1.655,-4.383,.244,3.337,.241,'#A56244')
  k.box(-1.78,1.67,-4.256,.12,3.28,.116,'#D28F57')
  k.box(1.386,1.67,-4.256,.12,3.28,.116,'#D28F57')
  k.print(-5.797,2.19,-.373,.86,1.04,'leaf',Math.PI/2)
  k.part('wallClock',-1.742,2.63,-4.148,p=>{
    p.box(0,0,0,.52,.52,.109,'#875338')
    p.box(0,0,.052,.439,.439,.05,'#FFF2CE')
    for(const s of [-1,1]) {
      p.box(0,s*.175,.084,.027,.039,.017,'#9F5745')
      p.box(s*.175,0,.084,.039,.027,.017,'#9F5745')
    }
    p.part('minute',0,0,.104,a=>a.box(0,.070,0,.023,.174,.017,'#253B4A'))
    p.part('hour',0,0,.12,a=>a.box(0,.042,0,.037,.119,.022,'#B54D38'))
  })
  // Garland behind the bed.
  for(let i=0;i<31;i++){
    const f=i/30,x=-5.63+3.68*f,y=3.141-.229*Math.sin(Math.PI*f)
    k.box(x,y,-4.175,.129,.017,.024,'#7D5638',matte)
    if(i%3===1){
      k.box(x,y-.037,-4.17,.046,.069,.056,ink)
      k.box(x,y-.10,-4.165,.079,.094,.084,'#FFDF77',{lit:true})
      k.box(x,y-.10,-4.121,.044,.055,.013,'#FFF8C9',{lit:true})
    }
  }
}

function outdoors(k){
  const rnd=rng(41)
  const tree=(x,y,z,h)=>{
    const stem=h*.124
    const k0=rnd()
    k.box(x,y+h*.38,z,stem,h*.76,stem,'#886452',matte)
    const shades=k0>.72?['#6D9170','#8FB76C','#B7D574']:k0>.3?['#468474','#6EAE82','#9CC675']:['#7B9356','#B1B961','#E2D071']
    for(let i=0;i<10;i++){
      const a=i/10*Math.PI*2
      const size=h*(.24+.16*rnd())
      k.box(x+Math.sin(a)*h*.18,y+h*(.68+.13*rnd()),z+Math.cos(a)*h*.18,size,size*.94,size,shades[i%2],matte)
    }
    k.box(x+.024,y+h*.94,z-.07,h*.344,h*.255,h*.328,shades[2],matte)
  }
  k.box(-.5,-1.03,-9.6,30,.6,10.36,'#9FC57F',matte)
  k.box(-11,-1.029,.13,10,.6,9.33,'#ABD184',matte)
  for(let i=0;i<15;i++)tree(-10.7+1.4*i,-.88,-8.2-rnd()*1.7,2.7+rnd()*3.05)
  for(let i=0;i<8;i++)tree(-9.45-rnd(),-.9,-5+i*1.35,2.24+rnd()*3.4)
  for(let i=0;i<148;i++){
    const west=i%2===0, x=west?-6.65-rnd()*2.2:rnd()*11.7-5.81, z=west?rnd()*8.61-4.3:-5.2-rnd()*2.4
    k.box(x,-.64,z,.18,.234,.18,rnd()>.25?'#7BA865':'#C7D876',matte)
    if(i%6===0)k.box(x,-.487,z,.118,.145,.12,i%3?'#F0AC55':'#F9DB92',matte)
  }
  for(const west of [true,false]){
    for(let i=0;i<(west?25:32);i++){
      const u=i*.369-(west?4.7:5.82)
      k.box(west?-6.52:u,-.172,west?u:-5.16,west?.057:.209,1.1,west?.209:.057,'#F9DDA9',matte)
    }
    k.box(west?-6.55:.1,.153,west?-.16:-5.184,west?.075:12, .09,west?9:.076,'#FFE8C9',matte)
  }
}
export function makeHouse(scene){
  const parts={},group=new T.Group()
  scene.add(group)
  const k=kit(group,parts)
  floor(k);walls(k)
  for(const buildZone of [bedroom,office,kitchen,lounge,playarea])buildZone(k)
  k.finish()
  const outside=new T.Group()
  const garden=kit(outside,parts,false)
  outdoors(garden);garden.finish()
  scene.add(outside)
  return {parts,group,outside}
}
