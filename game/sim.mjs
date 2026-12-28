import {cats} from '../data.mjs'
import {catSpace} from './cat-space.mjs'
import {bed,boxes,chair,sofa,cup,stops,yarn} from './layout.mjs'
import {makeNav} from './nav.mjs'
import {active,complete,keepsakes,keepsakesFor,newDay,recommend,stations} from './day.mjs'
import {approach,createCat,dist,ease,heading,makeMover,mix,nav,steer,turn} from './movement.mjs'

const {PI,abs,sin,cos,min,max,exp}=Math
const bedSide={x:-3.24,z:-2.19,y:.621,yaw:1.55}
const perch=[{x:4.19,y:.50,z:3.1},{x:5.03,y:1.055,z:2.79},{x:4.42,y:1.645,z:1.98}]
const tableCat={x:-2.55,y:.52,z:2.34}
const chairCat={x:.06,y:.9305,z:-3.34}
const sofaCat={x:-4.54,y:.52,z:2.585}
const bedCat={x:-3.374,y:.63,z:-1.55}
const bowlStop={x:4.86,z:.96}
const fallenCup={x:-2.19,y:.12,z:3.51,rx:PI*.5,ry:.2}
const tosses=[[2.93,2.38],[.01,1.22],[2.67,.88],[.21,2.48],[3.07,1.33],[1.33,2.64]]
const seated=action=>['type','sit'].includes(action)
const pos=(p)=>({x:p.x,y:p.y||0,z:p.z,yaw:p.yaw||0})
const snap=(p,to)=>{p.x=to.x;p.y=to.y||0;p.z=to.z;p.yaw=to.yaw??p.yaw}
const blend=(p,a,b,t)=>{p.x=mix(a.x,b.x,t);p.y=mix(a.y||0,b.y||0,t);p.z=mix(a.z,b.z,t)}
function *over(seconds,fn){
  let t=0
  while(t<seconds){
    const dt=yield
    t+=dt
    fn?.(min(1,t/seconds),dt)
  }
}

export function makeGame(profile,send=()=>{}){
  const r=profile.round?structuredClone(profile.round):newDay(profile.day),has=id=>r.done.includes(id)
  const asleep=()=>!has('wake')||r.finished
  const shouldWork=()=>!r.finished&&has('water')&&has('food')&&!has('shift')&&!world.chasing
  const c=createCat()
  const h={...bed,action:'sleep',phase:0,look:0,smile:false,speed:0,stir:0}
  const ball={...yarn,y:.194,spin:0}
  const mug={...cup,rx:0,ry:0}
  if(r.savedCat){
    snap(c,r.savedCat);c.ground=c.y
    if(r.savedCat.inBox)c.action='box'
  }
  if(!asleep()){
    if(r.savedHuman){snap(h,r.savedHuman);h.action=r.savedHuman.action||'idle'}
    else if(r.shift){snap(h,chair);h.action='type'}
    else{snap(h,stops.bed);h.action='idle'}
  }
  if(r.savedBall)Object.assign(ball,r.savedBall)
  if(has('cup'))Object.assign(mug,fallenCup)
  const world={
    r,c,h,ball,mug,time:0,clock:r.clock,cover:asleep()?1:0,ring:0,door:0,tap:false,
    monitor:r.shift,busy:null,locked:false,
    chasing:!!r.chasing,zoom:false,focus:null,onWay:null,speech:null,message:null
  }
  let sequence=null,gesture=null,idleTime=0,lastMeow=-8,zzz=-1,rest=0
  let roaming=[],roamIndex=0,guide=null
  const burst=(kind,at,offset=0)=>send('burst',{kind,x:at.x,y:(at.y||0)+offset,z:at.z})
  const sound=name=>send('sound',name)
  // Read the language when drawing so a speech bubble can switch mid-sentence.
  function say([en,de=en],who='human',lifetime=2.7){
    world.speech={get text(){return profile.lang==='de'?de:en},who,until:world.time+lifetime}
  }
  function note([en,de=en],icon='paw',duration=2.45){
    world.message={get text(){return profile.lang==='de'?de:en},icon,until:world.time+duration}
  }
  const name=()=>cats[profile.cat].name
  const space=catSpace(world,profile)
  const mover=makeMover(c,space,feedback=>{
    if(feedback==='land'){sound('paw');burst('land',c,.04)}
    if(feedback==='jump'){r.jumps++;gesture=null}
  })
  function checkpoint(){
    if(!world.busy||r.finished)snapshot()
  }
  function snapshot(){
    if(c.grounded)r.savedCat={...pos(c),inBox:c.action==='box'}
    if(!['walk','eat','yawn','wave','toss','pet','drink','stretch'].includes(h.action))
      r.savedHuman={...pos(h),action:h.action}
    r.savedBall={...ball}
    r.chasing=world.chasing
    profile.round=structuredClone(r)
    send('save')
  }
  function credit(id){
    const first=complete(r,id)
    if(keepsakes[id]&&!profile.album.includes(id)){
      profile.album.push(id);r.bonus.push(id)
      note([keepsakesFor('en')[id][1],keepsakesFor('de')[id][1]],keepsakes[id][0])
    }
    if(id==='sleep')profile.hearts+=r.earned
    send('credit',{id,first})
  }
  function actCat(action,duration,noise){
    gesture={action,duration,elapsed:0}
    c.action=action;c.phase=0
    if(noise)sound(noise)
    if(noise==='meow'){r.meows++;lastMeow=world.time;burst('note',c,.63)}
  }
  function humanPath(to){
    // Leave room for a resting cat instead of pushing it along the floor.
    if(c.y>.32||dist(c,h)<.67||dist(c,to)<.73)return nav.path(h,to,.24)
    const cat={x:c.x+.09*sin(c.yaw),z:c.z+.09*cos(c.yaw),w:.86,d:.86,h:.55}
    const path=makeNav([...boxes,cat]).path(h,to,.24)
    return path.length&&dist(path.at(-1),to)<.01?path:nav.path(h,to,.24)
  }
  function meow(){
    if(r.finished||world.time-lastMeow<.54||world.locked)return
    if(!world.busy&&!has('wake')&&dist(c,stations.wake.at)<1.9){use('wake');return 'wake'}
    const inBox=c.action==='box'
    actCat(inBox?'box':'meow',.74,'meow')
    if(inBox)gesture.returnTo='box'
    if(!world.busy&&!asleep()&&!world.chasing){
      idleTime=0;roaming=[]
      if(h.action==='walk')h.action='idle'
      if(h.action==='idle')h.speed=0
      const answers=profile.cat===5?[
        ['Hey, fluffball!','Na, du kleine Flauschkugel!'],
        ['I hear you, Loki.','Ich hab dich gehört, Loki.'],
        ['Glad you’re here.','Schön, dass du da bist.']
      ]:[
        ['Yes, '+name()+'?','Ja, '+name()+'?'],
        ['I’m coming, I’m coming.','Ich komm ja schon.'],
        ['You’re right. As usual.','Du hast recht. Wie immer.'],
        ['Meow to you too!','Miau zurück!']
      ]
      if(dist(h,c)>3&&h.action==='idle'){
        const toward=heading(c,h)
        roaming=humanPath({x:c.x+.79*sin(toward),z:c.z+.79*cos(toward)})
      }
      say(h.action==='type'?['Just one more email …','Nur noch eine Mail …']:answers[(r.meows-1)%answers.length])
    }
  }
  function *hop(point,yaw,duration=.46,height=.56){
    world.locked=true
    gesture=null
    mover.reset()
    mover.hop(point,duration,height,yaw)
    while(mover.jumping)yield
  }
  function freeze(){
    mover.reset();world.locked=true;gesture=null;c.action='idle';c.phase=0
  }
  function unfreeze(){world.locked=false}
  function *pose(action,duration,func){
    h.action=action;h.speed=0;h.phase=0;h.look=0
    yield* over(duration,(p,dt)=>{h.phase=p;func?.(p,dt)})
    h.action='idle';h.phase=0
  }
  function *transition(target,action,duration,fn){
    const a=pos(h),b=pos(target)
    h.from=h.action;h.action=action;h.speed=0;h.phase=0;h.look=0;h.blend=0
    yield* over(duration,p=>{
      h.blend=ease(p)
      blend(h,a,b,h.blend)
      h.yaw=a.yaw+turn(a.yaw,b.yaw)*h.blend
      fn?.(h.blend)
    })
    h.from=undefined;h.blend=1
  }
  function *stand(){
    if(seated(h.action)){
      if(h.action==='type'&&r.shift&&world.busy!=='desk'){
        credit('break')
        world.monitor=false
        note(['Screen break','Bildschirmpause'],'energy')
      }
      const at=dist(h,chair)<1?stops.desk:stops.sofa
      yield* transition({...at,yaw:heading(at,c)},'idle',.46)
    }
  }
  function *face(yaw,secs=.24){
    const initial=h.yaw
    yield* over(secs,p=>{h.yaw=initial+turn(initial,yaw)*ease(p);h.look*=.7})
  }
  function *walk(to,yaw,speed=2.12){
    yield* stand()
    h.look=0
    const path=humanPath(to)
    h.action='walk'
    for(const point of path){
      while(!approach(h,point,speed,yield)){}
    }
    h.speed=0;h.action='idle'
    if(yaw!==undefined)yield* face(yaw)
  }
  function *call(to,yaw){
    actCat('meow',.78,'meow')
    yield* over(.22)
    if(['food','water','play'].includes(world.busy))unfreeze()
    if(dist(h,c)>1.65&&!seated(h.action))yield* face(heading(h,c))
    yield* walk(to,yaw)
  }
  function *work(){
    world.busy='shift';world.focus='human';world.zoom=false
    say(['I’ll just check my email.','Ich schau nur kurz nach meinen Mails.'])
    yield* walk(stops.desk,1.71)
    yield* transition(chair,'type',.54)
    world.monitor=true
    credit('shift')
    yield* over(.75)
    say(['Oh. Is it that late?','Oh. Schon so spät?'])
  }
  function *wake(contact){
    world.focus='both'
    if(contact){
      const face=contact==='human-head'||contact==='human-hair'
      say(face?[name()+' … that’s my nose.',name()+' … das ist meine Nase.']:
        profile.cat===5?['Loki … how much does fluff weigh?','Loki … wie viel wiegt Flausch?']:
        ['Okay, '+name()+', I’m up!','Ja, '+name()+', ich bin ja wach!'],'human',3.3)
      yield* over(.42)
      yield* hop(bedCat,-2.43,.48,.39)
    }else{
      yield* hop(bedCat,-2.43)
      actCat('meow',.78,'meow')
      yield* over(.75,p=>{world.ring=sin(p*39)*.15*(1-p)})
      world.ring=0
      say([
        ['Five more minutes …','Fünf Minuten noch …'],
        ['You beat the alarm again.','Du bist früher als der Wecker.'],
        ['What time is it?','Wie spät ist es?']
      ][(r.day-1)%3])
    }
    yield* transition(bedSide,'sit',.72,p=>{world.cover=1-p})
    h.stir=0
    yield* over(.24)
    yield* transition({...stops.bed,yaw:-.89},'idle',.52)
    unfreeze()
    yield* pose('yawn',1.22)
    say(['Morning, '+name()+'!','Guten Morgen, '+name()+'!'])
    burst('heart',h,1.95)
    credit('wake')
  }
  function *food(){
    world.focus='both'
    yield* call({x:4.46,z:-1.37},2.91)
    yield* over(.41,p=>{world.door=1.37*ease(p)})
    yield* walk(stops.breakfast,2.78,1.49)
    yield* over(.29)
    yield* face(-.41,.36)
    let crumb=false
    yield* pose('eat',2.08,p=>{
      if(!crumb&&p>.42){crumb=true;burst('crumbs',{x:h.x-.37,y:1.49,z:h.z+.19})}
    })
    say(has('food')?['Room for one more slice.','Einen Toast krieg ich noch rein.']:
      ['I forgot to eat! Thanks.','Hab ich glatt vergessen. Danke!'])
    burst('heart',h,1.92)
    yield* walk({x:4.48,z:-1.42},-.91,1.61)
    yield* over(.4,p=>{world.door=1.37*(1-ease(p))})
    credit('food')
  }
  function *water(){
    world.focus='both'
    yield* call(stops.water,PI)
    world.tap=true
    burst('splash',{x:2.12,y:.87,z:-3.58})
    yield* over(.53)
    world.tap=false
    yield* face(-.39,.37)
    let played=false
    yield* pose('drink',1.85,p=>{if(!played&&p>.28){played=true;sound('water')}})
    credit('water')
    say(['Ahhh. I needed that.','Ahhh. Das war nötig.'])
    burst('star',h,1.85)
  }
  function *desk(){
    world.focus='both'
    if(h.action!=='type'){
      yield* walk(stops.desk)
      yield* transition(chair,'type',.43)
    }
    yield* hop(chairCat,-.26,.55,.59)
    say(['Let me just finish this …','Nur noch diese eine …'])
    actCat('paw',.56,'paw')
    yield* over(.26)
    world.monitor=false
    burst('star',{x:-.12,y:1.35,z:-3.42})
    yield* over(.5)
    actCat('meow',.78,'trill')
    yield* stand()
    yield* face(.13)
    say(['Okay, you win. Break time.','Okay, Pause. Du hast gewonnen.'])
    unfreeze()
    yield* pose('stretch',1.57)
    credit('desk')
    burst('heart',h,1.94)
  }
  function *cuddle(){
    world.focus='both'
    yield* call(stops.sofa,-1.50)
    yield* transition(sofa,'sit',.5)
    yield* hop(sofaCat,-2.81,.44,.49)
    actCat('purr',2.1,'purr')
    h.smile=true
    say(['Let’s stay just like this.','So bleiben wir jetzt.'])
    burst('heart',c,.68)
    yield* over(1.11)
    burst('heart',h,1.12)
    yield* over(1.04)
    credit('sofa')
  }
  function *pet(){
    world.focus='both'
    yield* stand()
    const yaw=heading(h,c)
    yield* face(yaw)
    actCat('purr',1.9,'purr')
    say(profile.cat===5?['So much fluff!','So viel Flausch!']:
      ['Behind the ears?','Na komm, hinter den Ohren?'])
    burst('heart',c,.62)
    yield* pose('pet',1.92)
    credit('pet')
    burst('heart',h,1.89)
  }
  function *fish(){
    world.focus='both'
    yield* call(bowlStop,3.52)
    say(['Of course. Cat eats first.','Natürlich. Erst mal die Katze.'])
    yield* pose('pet',1.16)
    c.yaw=1.98
    actCat('crouch',1.04)
    burst('crumbs',{x:4.73,y:.16,z:.12})
    yield* over(.89)
    actCat('meow',.66,'trill')
    burst('heart',c,.63)
    credit('fish')
  }
  function *throwBall(){
    world.focus='play'
    const target=tosses[((r.day-1)*3+r.catches)%tosses.length]
    const from={...ball},top={x:h.x-.10,y:1.29,z:h.z+.42}
    const end={x:target[0],y:.195,z:target[1]}
    const middle={x:mix(top.x,end.x,.73),y:.193,z:mix(top.z,end.z,.73)}
    yield* pose('toss',1.35,p=>{
      if(p<.47){
        const t=p/.47
        blend(ball,from,top,ease(t))
        ball.y+=.21*sin(t*PI)
      }else{
        const t=(p-.47)/.53
        blend(ball,top,middle,t)
        ball.y+=.59*4*t*(1-t)
      }
      ball.spin+=.11
    })
    sound('paw')
    yield* over(.35,p=>{
      blend(ball,middle,end,p);ball.y+=.20*sin(p*PI);ball.spin+=.13
    })
    world.chasing=true
    burst('star',ball,.18)
  }
  function *play(){
    world.focus='both'
    yield* call(stops.play,.02)
    say(['Catch, '+name()+'!','Fang, '+name()+'!'])
    r.catches=0
    yield* throwBall()
  }
  function *caught(){
    world.chasing=false;world.focus='play'
    c.yaw=heading(c,ball)
    actCat('paw',.5,'trill')
    yield* over(.25)
    r.catches++
    burst('star',ball,.15)
    note([r.catches+' of 3 caught',r.catches+' von 3 gefangen'],'play',1.35)
    yield* over(.28)
    if(r.catches<3){
      yield* throwBall()
    }else{
      say(['Nice catch!','Gut gefangen!'])
      burst('heart',c,.72)
      yield* pose('wave',1)
      credit('play')
    }
  }
  function *tipCup(){
    world.focus='cat'
    yield* hop(tableCat,.22,.46,.47)
    actCat('paw',.53)
    yield* over(.20)
    const edge={x:-2.36,y:.529,z:3.08}
    yield* over(.17,p=>{blend(mug,cup,edge,p);mug.rx=.38*p})
    const ground={x:-2.25,y:.12,z:3.37}
    yield* over(.32,p=>{
      blend(mug,edge,ground,p)
      mug.y=mix(edge.y,ground.y,p*p);mug.rx=.38+1.40*p
    })
    sound('cup');burst('star',mug,.045)
    yield* over(.58,p=>{
      blend(mug,ground,fallenCup,p)
      mug.y+=.11*abs(sin(p*PI*2))*(1-p)
      mug.rx=PI*.5+.21*(1-p)*cos(3*PI*p);mug.ry=.20*p
    })
    if(!asleep())say(['I liked it up there.','Die stand doch da ganz gut.'])
    else say(['Gravity still works.','Schwerkraft funktioniert.'],'cat')
    credit('cup')
  }
  function *hide(){
    world.focus='cat'
    yield* hop({x:-.94,y:.048,z:3.477},.39,.52,.78)
    c.action='box'
    say(profile.cat===5?['I am no fat i am fluffy']:['What cat?','Welche Katze?'],'cat')
    sound('trill')
    yield* over(.64)
    credit('box')
  }
  function *climb(){
    world.focus='cat'
    for(const [i,p] of perch.entries()){
      yield* hop(p,i===2?.12:undefined,.44,.45)
      yield* over(.095)
    }
    actCat('meow',.7,'trill')
    burst('star',c,.65)
    say(['Everything I see is mine.','Von hier oben sieht alles nach mir aus.'],'cat')
    credit('tower')
  }
  function *sleep(){
    world.focus='both'
    yield* call(stops.bed,-1.67)
    yield* hop(bedCat,.16)
    yield* transition(bedSide,'sit',.53)
    say(['Good night, '+name()+'.','Gute Nacht, '+name()+'.'])
    actCat('purr',2.36,'purr')
    yield* over(.53)
    yield* transition(bed,'sleep',.83,p=>{world.cover=p})
    credit('sleep')
    burst('heart',{x:-4.26,y:1.08,z:-3.12})
    yield* over(1.42)
    checkpoint()
    send('end')
  }
  const actions={wake,food,water,desk,sofa:cuddle,play,catch:caught,cup:tipCup,box:hide,tower:climb,fish,pet,sleep}

  function goal(){return world.chasing?'catch':recommend(r)}
  function locate(id){
    if(id==='catch'||id==='play'){
      const d=max(.001,dist(c,ball))
      const p=1-.60/d
      const at=id==='catch'?{x:mix(c.x,ball.x,p),z:mix(c.z,ball.z,p)}:stations.play.at
      return {...stations[id],x:ball.x,y:.63,z:ball.z,at,face:heading(at,ball)}
    }
    if(id==='pet'){
      const ref=seated(h.action)?(h.action==='type'?stops.desk:stops.sofa):h
      const yaw=heading(ref,c)
      let best
      for(const delta of [0,.54,-.54,1.08,-1.08,1.57,-1.57,2.4,-2.4,PI]){
        const v={x:ref.x+.56*sin(yaw+delta),z:ref.z+.56*cos(yaw+delta)}
        if(nav.free(v)){best=v;break}
      }
      return {...stations.pet,x:h.x,y:h.y+(seated(h.action)?1.34:2.18),z:h.z,at:best||ref,face:heading(best||c,ref)}
    }
    return stations[id]
  }
  function allowed(id){
    if(id==='catch')return world.chasing
    return !!stations[id]&&active(r,id)
  }
  function near(){
    const next=goal()
    if(world.chasing)return 'catch'
    if(!has('wake')&&dist(c,stations.wake.at)<1.9)return 'wake'
    let best=null,dd=1.01
    for(const id of Object.keys(stations)){
      if(!allowed(id)||id==='catch')continue
      const pin=locate(id)
      if(id==='box'&&c.action==='box'||id==='tower'&&c.y>1.5)continue
      if(has(id)&&id!==next)continue
      const d=min(dist(c,pin.at)+.17,dist(c,pin))/pin.range-(id===next?.21:0)
      if(d<dd){best=id;dd=d}
    }
    return best
  }
  function *perform(id,contact){
    const pin=locate(id)
    world.busy=id;world.focus='cat';world.speech=null
    if(id!=='catch'&&world.chasing){
      world.chasing=false
      if(r.catches<3)r.catches=0
    }
    if(h.action==='walk'){h.speed=0;h.action='idle'}
    h.smile=r.mood>59
    freeze()
    if(!contact){
      h.stir=0
      const yaw=c.yaw
      yield* over(.14,p=>{c.yaw=yaw+turn(yaw,pin.face)*ease(p)})
    }
    yield* actions[id](contact)
    unfreeze()
    if(shouldWork()){
      snapshot()
      yield* over(.55)
      yield* work()
    }
    h.smile=r.mood>54
    world.busy=null;world.focus=null;world.zoom=false
    idleTime=0
    checkpoint()
  }
  function begin(id,contact){
    if(world.busy||!allowed(id))return
    guide=null;roaming=[]
    sequence=perform(id,contact)
    sequence.next()
  }
  function tread(dt,landing){
    const contact=space.sleeperContact()
    if(c.action==='purr'&&(!contact||c.speed>.18)){
      gesture=null;c.action='idle';c.phase=0
    }
    if(!contact){
      // Short hops keep the sleeper restless. Step away and they settle.
      h.stir=max(0,h.stir-dt*(c.grounded?.48:.045))
      return
    }
    const before=h.stir
    h.stir=min(1,before+dt*(.24+.23*min(5,c.speed))+(landing?.21:0))
    if(h.stir>=1){begin('wake',contact);return}
    if(before<.34&&h.stir>=.34)say(['Mmm …'],'human',1.45)
    if(h.stir>=.34&&!gesture&&c.speed<.18)actCat('purr',(1-h.stir)/.24,'purr')
  }
  function use(id=near()||goal()){
    if(r.finished)return
    if(id==='play'&&world.chasing)id='catch'
    if(!allowed(id)){
      if(!has('wake')){note(['Wake '+profile.name+' first.','Weck erst '+profile.name+'.'],'alarm');return}
      if(id==='sleep'){note(['Too early for bed.','Es ist noch zu früh fürs Bett.'],'day');return}
      if(id==='desk'){note(['Nobody’s at the computer.','Gerade sitzt niemand am Rechner.'],'desk');return}
      return
    }
    if(world.busy){
      if(id!==world.busy)note(['Just a moment.','Gleich geht’s weiter.'],'paw',1.22)
      return
    }
    if(id==='box'&&c.action==='box'){jump();return}
    const spot=locate(id)
    idleTime=0
    if(h.action==='walk'){h.action='idle';h.speed=0}
    roaming=[]
    guide=id
    if(id==='catch'&&dist(c,ball)<.68&&c.grounded){begin(id);return}
    if(id==='tower'&&dist(c,perch[2])<.52&&c.y>1.5){
      guide=null; say(['All mine.','Alles meins.'],'cat');return
    }
    mover.plot(spot.at,id)
    if(dist(c,spot.at)>.5)send('tap',{...spot.at,y:0})
  }
  function gotoPoint(x,z){
    if(world.locked||r.finished)return
    guide=null
    const to={x,z}
    mover.plot(to)
    send('tap',{x,y:0,z})
  }
  function jump(){
    if(world.locked||r.finished)return
    guide=null
    mover.bounce()
  }
  function idle(dt){
    if(asleep()||world.chasing||guide||mover.moving)return
    idleTime+=dt
    if(h.action==='idle'||h.action==='walk'){
      if(!roaming.length&&idleTime>10.5){
        const places=[stops.window,stops.stretch,stops.center,stops.play]
        const to=places[(roamIndex++ +r.day-1)%places.length]
        roaming=humanPath(to)
        idleTime=0
      }
      if(roaming.length){
        h.action='walk';h.look=0
        if(approach(h,roaming[0],1.29,dt))roaming.shift()
        if(!roaming.length){h.speed=0;h.action='idle'}
      }else if(dist(h,c)<3.15)steer(h,heading(h,c),dt,3)
    }
    rest+=dt
    if(rest>22){
      rest=0
      r.mood=max(30,r.mood-(r.shift?3:1))
      if(h.action==='type')r.energy=max(24,r.energy-2)
      if(!world.speech&&dist(h,c)<5.4){
        const hint={
          food:['What happened to breakfast?','Wo ist eigentlich mein Frühstück?'],
          water:['I could use a glass of water.','Ich könnte ein Glas Wasser vertragen.'],
          desk:['How long have I been sitting here?','Seit wann sitze ich hier schon?'],
          play:['Where’s your red ball?','Wo ist dein roter Ball?'],
          sofa:['Couch? Couch.','Sofa? Sofa.'],
          pet:['Want a cuddle?','Kommst du kuscheln?'],
          fish:['Have you eaten yet?','Hast du eigentlich schon gefressen?'],
          sleep:['I can barely keep my eyes open.','Jetzt fallen mir die Augen zu.']
        }
        if(hint[goal()])say(hint[goal()])
      }
    }
  }
  function update(dt,x=0,z=0,fast=false){
    world.time+=dt
    space.refresh()
    if(world.time>=world.message?.until)world.message=null
    if(world.time>=world.speech?.until)world.speech=null
    if(gesture){
      gesture.elapsed+=dt
      c.phase=min(1,gesture.elapsed/gesture.duration)
      if(c.phase>=1){c.action=gesture.returnTo||'idle';c.phase=0;gesture=null}
    }
    if(world.cover>.7&&h.stir<.34&&world.busy!=='wake'&&world.time>=zzz){
      burst('zzz',{x:-4.41,y:1.04,z:-3.24});zzz=world.time+2.55
    }
    if(world.busy&&!world.locked&&(x||z||mover.moving))world.focus=null
    if(!world.locked||mover.jumping){
      const falling=!c.grounded&&c.vy< -1.6
      const id=mover.update(dt,world.locked?0:x,world.locked?0:z,fast)
      if(x||z)guide=null
      if(id&&!world.busy)begin(id)
      if(!world.busy&&!r.finished&&!has('wake'))tread(dt,falling)
      if(world.chasing&&(!guide||guide==='catch')&&!world.busy&&dist(c,ball)<.67&&c.y<.34&&c.grounded)begin('catch')
    }
    if(sequence){
      if(sequence.next(dt).done)sequence=null
    }else if(!r.finished)idle(dt)
    world.onWay=mover.target
    const look=heading(h,c)
    h.look=(!['idle','sit'].includes(h.action)||dist(h,c)>.01&&abs(turn(h.yaw,look))>2.42)?0:turn(h.yaw,look)
    world.clock=mix(world.clock,r.clock,1-exp(-dt*2.7))
    if(abs(world.clock-r.clock)<.25)world.clock=r.clock
  }
  // A save just after breakfast is a stable point between care and work.
  if(shouldWork()){
    sequence=(function*(){
      yield* work()
      world.busy=world.focus=null
      checkpoint()
    })()
    sequence.next()
  }
  return {world,goal,near,locate,allowed,use,meow,gotoPoint,jump,update,checkpoint,pawOffset:space.pawOffset}
}
