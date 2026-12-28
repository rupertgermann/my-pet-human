import {makeView} from './scene.mjs'
import {makeEffects} from './effects.mjs'
import {makeGame} from './sim.mjs'
import {makeSound} from './sound.mjs'
import {makeUI} from './ui.mjs'
import {original} from './day.mjs'
import {introFrame,titleRoom,worldFrame} from './camera.mjs'
import {controls} from './control.mjs'

const $=id=>document.getElementById(id)
const storageKey='my-pet-human.r1'
const {min,max,abs}=Math
function restore(){
  try{
    const p=JSON.parse(localStorage.getItem(storageKey)??localStorage.getItem('stubenmensch.r1'))
    if(p?.version!==1||!Number.isInteger(p.cat)||p.cat<0||p.cat>5||!Array.isArray(p.album)||typeof p.name!=='string')return original()
    if(p.round&&(!Array.isArray(p.round.done)||!Number.isFinite(p.round.clock)))p.round=null
    return {...original(),...p,track:p.track==='music'?'music':'paws',lang:p.lang==='de'?'de':'en',gender:p.gender==='woman'?'woman':'man',name:p.name.trim().slice(0,16)||'Alex'}
  }catch{return original()}
}

function run(){
  const profile=restore()
  document.documentElement.lang=profile.lang
  if(profile.lang==='de')$('loading').querySelector('b').textContent='Die Katze streckt sich …'
  const view=makeView($('world'),profile.gender)
  const sound=makeSound(window.assets.clips)
  const effects=makeEffects(view.scene)
  const ui=makeUI(profile,send)
  let playing=false,game=null,overview=false,zoom=1,dirty=true,last=0,instant=true
  let layout={},intro=titleRoom(),speakUntil=-1,zzz=2,time=0
  const input=controls($('world'),send,()=>playing&&!ui.panel)
  const updateAudio=()=>sound.set({sound:profile.sound,music:profile.music,track:profile.track,paused:!!ui.panel||document.hidden})
  const save=()=>{
    try{localStorage.setItem(storageKey,JSON.stringify(profile));ui.saveStatus(true)}
    catch{ui.saveStatus(false)}
  }
  const cue=e=>{
    if(profile.sound&&e.target.closest?.('#audio'))return
    sound.unlock()
    updateAudio()
  }
  document.addEventListener('pointerdown',cue,{capture:true})
  document.addEventListener('keydown',cue,{capture:true})
  function refresh(){
    view.resize()
    if(!playing){
      const cover=$('cover').getBoundingClientRect()
      layout={width:cover.right,top:cover.top}
    }
    instant=true;dirty=true
  }
  window.addEventListener('resize',refresh)
  document.fonts.ready.then(refresh)
  function changeZoom(value,map=false){
    overview=map
    zoom=max(.68,min(1.70,value))
    ui.setZoom(overview,zoom)
  }
  function show(which){
    input.clear()
    if(which)ui.showPanel(which,game?.world)
    else ui.dismiss()
    updateAudio();last=0;dirty=true
  }
  function begin(){
    if(profile.round?.finished){
      profile.day++
      profile.round=null
    }
    show(null)
    playing=true
    game=makeGame(profile,event)
    effects.clear()
    ui.screen(true)
    changeZoom(1)
    ui.update(game,view,overview)
    game.checkpoint()
    updateAudio()
  }
  function title(){
    game?.checkpoint()
    playing=false;game=null
    show(null)
    effects.clear()
    ui.screen(false)
    intro=titleRoom();speakUntil=-1;zzz=time+1.51
    $('sky').style.removeProperty('--sunset');$('sky').style.removeProperty('--dark')
    refresh()
    updateAudio()
  }
  function event(type,p){
    if(type==='burst')effects.burst(p.kind,p.x,p.y,p.z)
    if(type==='tap')effects.tap(p.x,p.y,p.z)
    if(type==='sound')sound.play(p)
    if(type==='save')save()
    if(type==='end')show('end')
  }
  function sayMeow(){
    intro.c.action='meow';intro.c.phase=0
    speakUntil=time+3.1
    sound.play('meow')
    effects.burst('heart',-3.12,1.16,-1.30,.42)
  }
  function activate(id){
    if(game.world.busy)return
    input.clear()
    changeZoom(zoom)
    game.use(id)
  }
  function pick(p){
    if(!playing){sayMeow();return}
    const {c,h,ball,r}=game.world
    const point=(a,y)=>view.project(a.x,a.y+y,a.z)
    const close=(q,w,h=w)=>abs(p.x-q.x)<w&&abs(p.y-q.y)<h
    const scale=view.scale
    if(close(point(ball,.02),max(19,scale*.21))){activate('play');return}
    if(h.action!=='sleep'){
      const sit=['sit','type'].includes(h.action)
      if(close(point(h,sit?.55:.98),max(19,scale*.38),scale*(sit?.52:.94))){
        activate(r.shift?'desk':'pet');return
      }
    }
    if(close(point(c,.34),scale*.23,scale*.32)){game.meow();return}
    const hit=view.pick(p.x,p.y)
    if(!hit)return
    const object=hit.id
    const map={
      bed:r.done.includes('wake')?'sleep':'wake',pillow:'wake',headboard:'wake',clock:'wake',lamp:'wake',
      fridge:'food',kitchen:hit.x<3.12?'water':'food',screen:'desk',desk:'desk',chair:'desk',chairback:'desk',
      sofa:'sofa',backrest:'sofa',arm:'sofa',arm2:'sofa',table:'cup',box:'box',low:'tower',cubby:'tower',perch:'tower',bowls:'fish'
    }
    if(r.done.includes('wake'))map.pillow=map.headboard=map.lamp=map.clock='sleep'
    const id=map[object]
    if(id&&game.allowed(id)){activate(id);return}
    if(hit.x<-5.86||hit.x>5.86||hit.z<-4.38||hit.z>4.38){
      if(overview)changeZoom(zoom)
      return
    }
    if(overview)changeZoom(zoom)
    game.gotoPoint(hit.x,hit.z)
  }
  function send(type,value){
    if(type==='language'){
      if(profile.lang===value)return
      profile.lang=value
      ui.language()
      if(playing)ui.update(game,view,overview)
      if(ui.panel)show(ui.panel)
      if(!playing)refresh()
      dirty=true
      save()
      return
    }
    if(type==='track'){
      profile.track=profile.track==='paws'?'music':'paws'
      profile.music=true
      save();show('pause')
      return
    }
    if(type==='audio'||type==='music'){
      const k=type==='audio'?'sound':'music'
      profile[k]=!profile[k]
      updateAudio();ui.soundUI();save()
      if(ui.panel==='pause')show('pause')
      return
    }
    if(type==='human'){
      profile.gender=value
      view.selectHuman(value)
      ui.humanChoice()
      dirty=true
      save()
      if(!playing){speakUntil=-1;zzz=time+.37}
      return
    }
    if(type==='rename'){
      profile.name=value.trim().replace(/\s+/g,' ')||'Alex'
      ui.humanChoice()
      save()
      return
    }
    if(type==='choose'){
      profile.cat=value;view.select(value);ui.catChoice(value);save();dirty=true
      if(!playing)sayMeow()
      return
    }
    if(type==='start'||type==='tomorrow'){begin();return}
    if(type==='title'){title();return}
    if(type==='back'||type==='escape'){
      if(ui.panel){if(ui.panel!=='end')show(ui.previous||null)}
      else if(playing){game.checkpoint();show('pause')}
      else $('name').blur()
      return
    }
    if(type==='resume'){show(null);return}
    if(['pause','change','help','album','license'].includes(type)){
      game?.checkpoint()
      show(type);return
    }
    if(ui.panel)return
    if(type==='tapWorld'){pick(value);return}
    if(!playing)return
    const {r,busy}=game.world
    if(type==='map'){input.clear();changeZoom(zoom,!overview);return}
    if(type==='zoomin'||type==='zoomout'||type==='zoomreset'||type==='zoom'){
      if(type==='zoomout'&&zoom<.74){changeZoom(zoom,true);return}
      changeZoom(type==='zoomreset'?1:overview?zoom:zoom*(type==='zoomin'?1.22:type==='zoomout'?.815:value));return
    }
    if(type==='moving'){if(overview)changeZoom(zoom);return}
    if(type==='use')activate(value)
    if(type==='goal')activate(game.goal())
    if(type==='action'){if(busy)game.meow();else activate()}
    if(type==='jump')game.jump()
    if(type==='meow'&&game.meow()==='wake')input.clear()
    if(type==='pet')activate(r.done.includes('wake')?'pet':'wake')
    if(type==='need'){
      const target={food:'food',water:'water',mood:r.done.includes('play')?'pet':'play',energy:r.shift?'desk':'sofa'}[value]
      activate(r.done.includes('wake')?target:'wake')
    }
  }
  document.addEventListener('visibilitychange',()=>{
    input.clear()
    if(document.hidden)game?.checkpoint()
    last=0;dirty=true;updateAudio()
  })
  window.addEventListener('pagehide',()=>game?.checkpoint())
  $('world').addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    if(playing&&!ui.panel)show('pause')
  })
  $('world').addEventListener('webglcontextrestored',()=>{refresh();dirty=true})
  function frame(now){
    requestAnimationFrame(frame)
    if(document.hidden||(ui.panel&&!dirty))return
    const dt=last?min(.12,(now-last)/1000):1/60
    if(dt<.0004)return
    view.adapt(dt)
    last=now;time+=dt
    if(!playing){
      if(intro.c.action==='meow'){
        intro.c.phase+=dt/.82
        if(intro.c.phase>=1){intro.c.action='idle';intro.c.phase=0}
      }
      intro.time=time
      if(time>zzz){effects.burst('zzz',-4.76,.94,-3.23,.39);zzz=time+2.87}
      view.frame(introFrame(view.size,time,layout.width,layout.top),instant?0:dt)
      view.props(intro);view.actors(intro.c,intro.h,dt,time)
      ui.comment(view,time<speakUntil)
      effects.update(dt,time)
      view.draw(7.10)
    }else{
      const move=input.read(view.angle)
      const g=game.world
      if(!ui.panel){
        const steps=Math.ceil(dt*72)
        for(let i=0;i<steps;i++){
          game.update(dt/steps,...move)
          if(ui.panel)break
        }
      }
      view.frame(worldFrame(g,view.size,zoom,overview),instant?0:dt)
      view.props(g);view.actors(g.c,g.h,dt,g.time,game.pawOffset)
      effects.update(dt,g.time)
      view.draw(g.clock/60)
      ui.update(game,view,overview)
      const dusk=max(0,min(1,(g.clock/60-16)/3)),dark=max(0,min(1,(g.clock/60-18.5)/2.75))
      $('sky').style.setProperty('--sunset',dusk.toFixed(3));$('sky').style.setProperty('--dark',dark.toFixed(3))
    }
    instant=false;dirty=false
  }
  view.select(profile.cat)
  title()
  frame(performance.now())
  $('loading').hidden=true
}
try{run()}catch(error){
  console.error(error)
  $('loading').innerHTML=restore().lang==='de'?
    '<b>Die 3D-Ansicht konnte nicht starten.</b><p>Öffne diese Datei in einem aktuellen Browser mit aktiviertem WebGL 2.</p>':
    '<b>The 3D view could not start.</b><p>Open this file in a current browser with WebGL 2 enabled.</p>'
}
