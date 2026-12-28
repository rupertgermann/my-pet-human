const ginger=['#F69841','#F19139','#F89E45','#F18F39','#FCA046']
const tangerine=['#C85A23','#CA5624','#D26429','#D9702D']
const cream=['#FFF1D6','#FFF4DF','#FFF4DE','#FFECCF','#FDE8C6']
const pale=['#FFFAEC','#FFF7E9','#FCF2E2','#F5EBDD','#FFFAED']
const coal=['#272B3D','#282C3D','#262A39','#2D3142','#303447']
const ash=['#454550','#43424F','#414350','#4B4955']
const honey=['#EF903A','#ED8532','#F4973F','#E88335']
const latte=['#EFCCA1','#ECC99F','#F3D0A7','#F1CDA2']
const cocoa=['#59413E','#513936','#553C3C','#513935']
const mocha=['#785348','#845F50','#82594B','#775045']
const point=['#382831','#362531','#392A30','#3C2A30','#39282F']
const ivory=['#F8E2BF','#F9E4C1','#F8DFB9','#F4DAB5']
const salt=(x,y,z)=> {
  let h=(Math.imul(Math.round(2*x)+509,73856093)^Math.imul(Math.round(2*y)+507,19349663)^Math.imul(Math.round(2*z)+499,83492791))|0
  h=Math.imul(h^(h>>>16),0x45d9f3b)
  return (h^(h>>>16))>>>0
}
const pick=(p,x,y,z)=>p[salt(x,y,z)%p.length]
const abs=Math.abs
const ellipse=(x,y,w,h)=>x*x/w/w+y*y/h/h<1
// Blue coats have no white markings. Their silver tips catch the light along the brow and back.
const blues=[
 ['#48566D','#506078','#596981','#63738B','#687B94','#6E8098','#7588A0','#7C8FA6','#8697AD','#92A2B6','#A2B1C2','#AEBDC9'],
 ['#576278','#5F6C83','#66738B','#718099','#78889F','#7F90A8','#8798AE','#8D9DB1','#97A6BA','#A1B0C2','#ACBBCA','#BDCAD4']
]
function blueCoat(k,x,y,z,shade) {
  const H=salt(x,y,z), pct=H%100
  const glint=pct<3?2:pct<18?1:pct>84?-1:0
  return blues[k-4][Math.min(11,Math.max(0,Math.floor(shade+glint)))]
}
export const markings=[
  {iris:['#28523F','#53B579','#A6E480'],nose:['#B65C4C','#F68A7D'], brow:'#823817', inside:['#B64F32','#EE8661','#FFA180'], cheek:cream,tips:'#FFEFCD', whisker:'#845637',paw:cream,ears:ginger},
  {iris:['#A9581F','#FFB622','#FFE780'],nose:['#9E5262','#FC8A99'],brow:'#161723',inside:['#9E546A','#DD8191','#F39D9F'],cheek:pale,tips:'#FFF8EE',whisker:'#A99893',paw:pale,ears:coal},
  {iris:['#1A625F','#36B9A8','#89E6BD'],nose:['#A65349','#F58978'],brow:'#4D312B',inside:['#B55352','#EF897E','#FFAA95'],cheek:pale,tips:'#FFFBF4',whisker:'#97796B',paw:pale,ears:ash},
  {iris:['#233C7C','#338DF3','#80DEFA'],nose:['#251820','#AE6467'],brow:'#281B24',inside:['#884F56','#C67878','#E59A87'],cheek:cocoa,tips:'#FBECD5',whisker:'#C8A795',paw:point,ears:point},
  {iris:['#0B5D47','#36BD68','#B4EF72'],nose:['#252936','#424356'],inside:['#805668','#BA7E91','#E4A1AA'],cheek:blues[0].slice(8,11),whisker:'#E2E9ED',ears:blues[0].slice(1,5)},
  {iris:['#0F614D','#36C684','#A0F096'],nose:['#303041','#524D63'],inside:['#895968','#C58795','#F2B2B7'],cheek:blues[1].slice(8,11),whisker:'#F5F2ED',ears:blues[1].slice(1,5)}
]
export function skin(k,m) {
  const [w,h,d]=m.head,[bw,bh,bd]=m.body, mark=markings[k]
  function face(x,y,z) {
    // x is centred, y starts at the chin, z=0 is the front plane.
    const u=(x+.5)*2/w, v=(y+.5)/h, a=abs(u), f=(z+.5)/d+1, l=abs(x+.5)
    if(k>=4) {
      let shade=4.2+1.6*v-.9*(1-f)
      if(v<.29 && f>.57) shade+=1.3
      if(v<.21 && a<.67 && f>.7) shade+=1.5
      if(f>.87 && a<.22 && v<.55) shade+=1.45
      const eyeBand=.672+(a-.54)*.17
      if(f>.9&&a>.27&&a<.83&&Math.abs(v-eyeBand)<.036)shade+=1.9
      if(f>.82&&v>.34&&v<.43&&a>.33&&a<.7)shade-=.9
      if(v>.94&&a<.68)shade+=.7
      return blueCoat(k,x,y,z,shade)
    }
    let p
    if(k===0) {
      p=v<.4?['#FFB757','#FFAF52','#FFA94B']:ginger
      if(f>=.75 && (v<.22 || v<.415-a*.32 && a<.55 || a<.14&&v<.5))p=cream
      if(f>=.85&&((l<1.04&&v>.715+.125*l)||(l>=1.62&&l<2.96&&v>.76+Math.abs(l-2.27)*.178)))p=tangerine
      if(v>.93&&(l<1.05||l>=1.8&&l<3)&&f>.28)p=tangerine
      if(a>.72 && ( (Math.abs(v-(.31-(f-.66)*.125))<.054&&f>.45&&f<.96) || (Math.abs(v-(.56-(f-.6)*.18))<.059&&f>.29&&f<.86)) )p=tangerine
      if(f<.25&&v>.6&&a<.2)p=tangerine
      if(f<.5&&v<.19&&a>.64)p=cream
      if(f>.9&&v>.61&&v<.718&&a>.35&&a<.79)p=['#FFD47C','#FFCC63']
    } else if(k===1) {
      p=coal
      if(v<.18+.08*(f>.65) || f>.7&&a<(.455-v*.56+(u>0?.025:0))&&v<.71 || f>.82&&v<.33&&a<.53)p=pale
      if(v>.59&&v<.70&&a>.37&&a<.66&&f>.99-1/d)p=['#525465','#4C4D60']
      if(f>.4&&f<.69&&a>.85&&v>.32&&v<.44)p=['#393E50']
    } else if(k===2) {
      p=pale
      if((u<.08&&ellipse((u+.69),v-.79,.72,.56)&&f>.26) || (u<-.25&&v>.49&&f>.07))p=honey
      if((u>.06&&ellipse(u-.74,v-.89,.63,.625)&&f>.08)||(u>.35&&v>.38&&f<.69))p=ash
      if(u>.3&&a>.75&&v<.41&&f>.47&&f<.91)p=honey
      if(f<.41&&v>.62&&u<.41&&u>-.28)p=ash
      if(v>.75&&u<-.30&&u>-.51&&f>=.52)p=tangerine
      if(u<-.58&&v>.29&&v<.41&&f>.48&&f<.9)p=tangerine
      if(f<.15&&v<.4&&u<-.26)p=pale
      if(u>0&&u<.17&&v>.915&&f>.8)p=honey
    } else {
      p=ivory
      let r=Math.sqrt((a/.915)**2+((v-.375)/.55)**2)+Math.max(0,.91-f)*2.1
      if(r<1.15)p=latte
      if(r<.975)p=mocha
      if(r<.83)p=cocoa
      if(r<.58||f>.85&&a<.74&&v>.35&&v<.59)p=point
      if(f>.82&&v<.18&&a<.42)p=mocha
      if(a>.8&&f<.74&&v>.48)p=latte
      if(v>.915&&a>.7)p=mocha
    }
    return pick(p,x,y,z)
  }
  function body(x,y,z) {
    const u=(x+.5)/bw*2, a=abs(u), v=(y+.5)/bh, t=(z+.5)/bd, n=(z+.5)/bd*17
    if(k>=4) {
      const top=.54-2.5*Math.abs(t-.45)
      let shade=4.0+1.3*v+top
      if(v>.86)shade+=1
      if(v<.23||t>.84&&v<.56)shade+=1.48
      if(t<.12&&v<.76)shade-=.6
      return blueCoat(k,x,y,z,shade)
    }
    let p
    if(k===0) {
      p=ginger
      if(v<.26||t>.76&&v<.9-(1-t)*1.95-a*.42)p=cream
      if(v<.36&&v>.22&&t<.77)p=['#FFB750','#FFBE65']
      const tone=Math.cos((n+.23-.94*(1-v))*Math.PI*.52)
      if((tone<-.3+(1-v)*.87&&v>.42+.12*Math.sin(n+u*.36))||a<.21&&v>.84)p=tangerine
      if(a>.68&&tone<-.12&&v>.315&&v<.39&&n>6.9&&n<13.7)p=['#DE702D','#E77832']
    } else if(k===1) {
      p=coal
      if(v<.19&&t>.08 || t>.68&&v<(t-.59)*2.5-a*.38)p=pale
      if(a>.7&&v>.48&&v<.59&&t>.21&&t<.42)p=['#343849']
    } else if(k===2) {
      p=pale
      if(ellipse(t-.16,v-.8,.29,.55) || t<.24&&a<.8&&v>.4)p=ash
      if(ellipse(t-.5,v-.99,.24,.8)&&u>-.49||u<-.31&&t>.2&&t<.59&&v>.59)p=honey
      if(ellipse(t-.73,v-.77,.19,.38)&&u>-.15)p=ash
      if(ellipse(t-.65,v-.53,.245,.37)&&u<-.35)p=ash
      if(ellipse(t-.14,v-.3,.14,.23)&&u>.36)p=honey
      if(t>.85&&v<.7)p=pale
    } else {
      p=ivory
      if((v>.69&&t<.8)||(v>.39&&t<.225))p=latte
      if(t<.135&&v>.55&&a<.75)p=mocha
      if(v<.18||t>.85&&v<.5)p=cream
    }
    return pick(p,x,y,z)
  }
  function limb(side,front,y,tall,x,z) {
    const f=y/tall
    if(k>=4) {
      const shade=y<1.77 ? 3.2+z*.27 : 2.98+f*1.54+(front?.28:0)
      return blueCoat(k,x,y,z,shade)
    }
    let p
    if(k===0) {
      p=ginger
      if((f>.49&&f<.605&&!front)||(f>.69&&f<.8))p=tangerine
      if(y<2.1||y<3.1&&(side>0&&front||side<0&&!front))p=cream
    } else if(k===1) p=y<2.1||front&&side===-1&&y<3.1?pale:coal
    else if(k===2) {
      p=front?(side>0?ash:honey):(side>0?honey:ash)
      if(y<(front?(side>0?4:5):3))p=pale
    } else {
      p=f<.34?point:f<.625?cocoa:f<.825?mocha:latte
      if(y<2.65)p=point
    }
    return pick(p,x,y,z)
  }
  function tail(i,y,x,z) {
    const t=(i+(y+.5)/3)/m.tail.length
    if(k>=4)return blueCoat(k,x+i,y,z,4.35-.8*t-(t>.85?.75:0)+z*.16)
    let p
    if(k===0)p=t>.86?cream:t<.13||t>.27&&t<.41||t>.56&&t<.7?tangerine:ginger
    if(k===1)p=t>.78?pale:coal
    if(k===2)p=t>.785?pale:t>.5?ash:t>.24?honey:ash
    if(k===3)p=t>.4?point:t>.14?cocoa:mocha
    return pick(p,x+i,y,z)
  }
  function ear(side,x,y,z) {
    if(k>=4)return blueCoat(k,x,y,z,2.1+y*.26-z*.14)
    const p=k===2?(side>0?ash:honey):mark.ears
    return pick(p,x,y,z)
  }
  return {face,body,limb,tail,ear,...mark,white:(x,y,z)=>pick(mark.cheek,x,y,z)}
}
