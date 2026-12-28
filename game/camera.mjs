import {clamp} from 'three/src/math/MathUtils.js'
import {bed,cup,yarn} from './layout.mjs'
const {cos,sin,PI,min,max,abs}=Math
const rad=PI/180
export function titleRoom(){
  return {
    c:{x:-3.40,y:.63,ground:.623,z:-1.44,yaw:.05,action:'idle',phase:0},
    h:{...bed,action:'sleep'},cover:1,monitor:false,ball:{...yarn,spin:0},mug:{...cup,rx:0,ry:0},ring:0,door:0,tap:false,time:0
  }
}
export function introFrame(size,time,coverWidth,top){
  const {width:w,ratio,height:h}=size,portrait=ratio<=1
  const room=portrait?top/h:1
  const height=portrait?max(1.65/max(.33,room-.035),1.72/ratio):max(1.79,1.32/(ratio*(1-coverWidth/w)))
  return {x:-3.47,y:.934,z:-1.50,az:25.5+1.5*sin(time*.27),el:17.2+.65*cos(time*.33),
    height,u:portrait?.48:clamp(.5+.47*coverWidth/w,.654,.81),v:portrait?room*.61+.04:.593}
}
export function worldFrame(g,size,zoom,overview){
  const {c,h,focus,busy,r,chasing}=g
  const {width:w,height:t,ratio:a}=size
  const phone=w<760&&a<1.14,short=t<576
  if(overview){
    const height=max(12.32,15.95/a)
    return {x:.0,y:1.55,z:0,height,az:21,el:35,v:phone?.49:.511}
  }
  const az=22,el=busy?(busy==='wake'||busy==='sleep'?26:30):36.5
  const right=p=>p.x*cos(az*rad)-p.z*sin(az*rad)
  const up=(p,offset)=>(p.y+offset)*cos(el*rad)-(p.x*sin(az*rad)+p.z*cos(az*rad))*sin(el*rad)
  const hybrid=focus==='both'||focus==='human'
  const first=focus==='human'?h:c
  const catCenter=c.grounded?.45:.40-min(.67,c.y-c.ground)*.50
  let x=right(first),y=up(first,first===c?catCenter:.87)
  let height=max(5.58,4.96/a)/zoom
  if(hybrid){
    const rest=['sleep','sit','type'].includes(h.action)
    const head=rest?h.action==='sleep'?.53:1.2:2.1
    const base=rest?.76:.10
    const half=up(h,(head-base)/2)
    const anchor=(focus==='human'?.1:.45)
    x=right(h)*(1-anchor)+right(c)*anchor
    y=half*(1-anchor)+up(c,.42)*anchor
    const wide=abs(right(h)-right(first))
    const tall=abs(half-up(first,first===c?.43:.88))
    height=max(3.95/min(1.18,zoom),(wide+2.01)/(.85*a),(tall+2.5)/.78)*max(1,.95/zoom)
  }else if(focus==='play'||chasing){
    x=right({x:1.4,z:1.4})
    y=up({x:1.44,y:.62,z:1.4},.11)
    height=max(4.96,5.25/a)
    if(!busy&&(abs(right(c)-x)>height*a*.36||abs(up(c,.43)-y)>height*.31)){
      x=right(c);y=up(c,.42);height=max(5.36,5/a)
    }
  }else if(focus==='cat'){
    height=max(3.44/min(zoom,1.2),3.35/a)
    y+=.11
  }else{
    const dx=max(0,7.24-.45*height*a)
    x=clamp(clamp(x,-dx,dx),x-height*a*.25,x+height*a*.25)
    y=clamp(clamp(y,-3.95+.40*height,5.82-.36*height),y-height*.19,y+height*(phone?.095:.15))
  }
  if(!busy&&!r.done.includes('wake')&&c.x< -2.15&&c.z> -2.5&&c.z<1.6){
    const near=clamp((c.z+2.5)/1.8,0,1)*clamp((1.6-c.z)/1.7,0,1)
    y+=near*(phone?.15:.61)
  }
  // Recover a world target from film-plane coordinates so the camera clamp
  // is independent of the yaw of the apartment.
  return {x:x*cos(az*rad),y:y/cos(el*rad),z:-x*sin(az*rad),
    height,az,el,v:phone?.472:short?.50:.52}
}
