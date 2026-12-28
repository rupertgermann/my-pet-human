import {cats} from '../data.mjs'
import {icon} from './icons.mjs'
import {wordmark,title} from './wordmark.mjs'
import {panelHTML} from './panels.mjs'
import {hourText,meters,stations,wordsFor,wording} from './day.mjs'

const $=id=>document.getElementById(id)
const {min,max,round}=Math
const touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches
// Search outward in screen space, so pins track their furniture even as
// the moving human enters a crowded corner of the compact apartment map.
const offsets=[]
for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++)offsets.push([i*9,j*9])
offsets.sort(([x,y],[a,b])=>x*x+y*y-a*a-b*b)
function markerAt(anchor,keep,w,t,wide,main){
  const small=w<=760,short=t<576&&w>=t
  const side=small?(main?42:34):(main?49:38),margin=side/2+5
  const high=short?48:66,bottom=touch&&w<610&&w<t&&!wide?215:short?72:small&&!wide?151:87
  const maxRange=wide?Infinity:main?54:0
  for(const [dx,dy] of offsets){
    if(dx*dx+dy*dy>maxRange*maxRange)break
    const x=anchor.x+dx,y=anchor.y+dy
    if(x<margin||x>w-margin||y<high||y>t-bottom)continue
    if(y<high+94&&x<(small?w*.56:316))continue
    if(x>w-(small?56:82)-side/2&&y<(short?152:small?257:304)+side)continue
    if(touch&&!wide&&y>t-158&&(x<153||x>w-172))continue
    if(Math.abs(x-w*.5)<115&&y<(wide&&small?(short?128:210):108))continue
    if(keep.some(q=>Math.abs(q.x-x)<(q.side+side)*.5+5&&y+6>q.y-q.side&&y-side<q.y+6))continue
    return {x,y,side}
  }
}
const order=[4,5,0,1,2,3],tints=['#f5ab45','#47bed3','#6fc884','#f4d447']
const progress={
  wake:'Weckdienst',food:'Toast für zwei Beine',water:'Ein Glas Wasser',shift:'Ab an den Rechner',desk:'Pfoten auf die Tasten',
  sofa:'Kuschelzeit',play:'Bereit zum Fangen?',catch:'Gut gefangen!',pet:'Kraulen lassen',fish:'Zeit für einen Snack',
  cup:'Ganz vorsichtig …',box:'Ab in den Karton',tower:'Hoch hinaus',sleep:'Gute Nacht'
}
function label(node,text){if(node.textContent!==text)node.textContent=text}
function glyph(node,key,size=24){
  if(node.dataset.activeIcon===key)return
  node.dataset.activeIcon=key;node.innerHTML=icon(key,size)
}
function position(el,x,y){el.style.left=round(x)+'px';el.style.top=round(y)+'px'}
function under(el,name,fn){el.querySelectorAll(name).forEach(fn)}
const englishProgress={
  wake:'Wake-up duty',food:'Toast for your human',water:'A glass of water',shift:'Back to work',desk:'Paws on the keys',
  sofa:'Snuggle time',play:'Ready to catch?',catch:'Nice catch!',pet:'Ear scratches',fish:'Snack time',
  cup:'Just a little nudge …',box:'Into the box',tower:'Going up',sleep:'Sweet dreams'
}
function heading(id,r,t){
  if(id==='wake')return t('Sleeping','Schläft')
  if(id==='sleep')return t('Bedtime','Schlafenszeit')
  if(r.shift)return t('Working','Am Rechner')
  if(r.food<39)return t('Hungry','Hungrig')
  if(r.water<39)return t('Thirsty','Durstig')
  if(r.energy<38)return t('Tired','Müde')
  if(r.mood<44)return t('Bored','Gelangweilt')
  if(r.mood>84)return t('Happy','Glücklich')
  return t('Content','Zufrieden')
}
export function makeUI(profile,send){
  document.documentElement.classList.toggle('touch',touch)
  document.documentElement.classList.toggle('embedded',window.self!==window.top)
  const images=window.assets.images
  const t=(en,de)=>profile.lang==='de'?de:en
  let words=wordsFor(profile.lang)
  const pins={},metersUI={}
  let pane='',fromPane='',oldFocus=null,saved=true
  let chosen=profile.cat,playScreen=false,lastTime=-1,previousDay=0
  $('brand').innerHTML=wordmark()
  $('name').value=profile.name
  document.querySelectorAll('[data-icon]').forEach(n=>glyph(n,n.dataset.icon))
  const cast=()=>order.map(index=>'<button type="button" class="kitten" data-cat="'+index+'" aria-pressed="'+(index===chosen)+'" aria-label="'+cats[index].name+'">'+
    '<span class="portrait"><img draggable="false" alt="" src="'+images[index]+'"></span>'+
    '<span class="catname">'+cats[index].name+'</span><i>'+icon('check',20)+'</i></button>').join('')
  $('cast').innerHTML=cast()
  const people=()=>[['woman',t('Woman','Frau')],['man',t('Man','Mann')]].map(([value,title])=>
    '<button type="button" class="individual" data-human="'+value+'" aria-label="'+title+'" aria-pressed="'+(value===profile.gender)+'">'+
    '<img src="'+window.assets.people[value]+'" alt=""><span>'+title+'</span><i>'+icon('check',18)+'</i></button>').join('')
  const handleHuman=el=>el.onclick=()=>send('human',el.dataset.human)
  $('people').innerHTML=people()
  under($('people'),'[data-human]',handleHuman)
  $('person-button').onclick=()=>send('change')
  function humanChoice(){
    under(document,'[data-human]',el=>el.setAttribute('aria-pressed',el.dataset.human===profile.gender))
    $('person-image').src=window.assets.people[profile.gender]
    $('person-button').title=profile.name+' · '+t('Change human','Mensch wechseln')
    label($('person-name'),profile.name)
  }
  humanChoice()
  function catChoice(index){
    chosen=index
    under(document,'[data-cat]',el=>el.setAttribute('aria-pressed',el.dataset.cat==index))
    label($('breed'),t(['Ginger tabby','Tuxedo','Calico','Siamese','Russian Blue','Russian Blue'][index],index>=4?'Russisch Blau':index===3?'Siamkatze':cats[index].coat))
    $('avatar').src=images[index]
    $('change').title=cats[index].name+' · '+t('Change cat','Katze wechseln')
    if(pane==='change')label($('dialog').querySelector('.primary span'),t('Continue with ','Weiter mit ')+cats[index].name)
  }
  catChoice(chosen)
  const setCat=el=>el.onclick=()=>send('choose',+el.dataset.cat)
  under($('cast'),'[data-cat]',setCat)
  $('name').onchange=()=>{
    send('rename',$('name').value)
    $('name').value=profile.name
  }
  $('choose').onsubmit=e=>{
    e.preventDefault()
    const value=$('name').value.trim().replace(/\s+/g,' ')
    profile.name=value||'Alex';$('name').value=profile.name
    $('name').blur()
    send('start')
  }
  for(const name of ['audio','help','license','pause','album','map','zoomin','zoomout','change','goal']){
    $(name).onclick=e=>{e.currentTarget.blur();send(name)}
  }
  // A second finger can produce pointerdown/up without a click. Respond on
  // contact and ignore its compatibility click, keeping mouse and keyboard.
  for(const name of ['jump','meow','action']){
    const button=$(name)
    let direct=false
    button.onpointerdown=e=>{
      direct=e.pointerType==='touch'||e.pointerType==='pen'
      if(!direct||button.disabled)return
      e.preventDefault()
      button.setPointerCapture(e.pointerId)
      button.classList.add('pressed')
      send(name)
    }
    button.onlostpointercapture=()=>button.classList.remove('pressed')
    button.onclick=e=>{
      if(direct&&e.detail)return
      button.blur();send(name)
    }
  }
  function soundUI(){
    const a=$('audio')
    a.title=profile.sound?t('Mute sound','Ton ausschalten'):t('Unmute sound','Ton einschalten')
    a.setAttribute('aria-label',a.title)
    a.setAttribute('aria-pressed',profile.sound)
    glyph(a,profile.sound?'sound':'muted')
  }
  soundUI()
  for(const [i,key] of meters.entries()){
    const btn=document.createElement('button')
    btn.className='meter';btn.dataset.need=key
    btn.innerHTML=icon(key)+'<span class="track"><span style="--tint:'+tints[i]+'"></span></span>'
    btn.onclick=()=>send('need',key)
    $('needs').append(btn)
    metersUI[key]={btn,bar:btn.querySelector('.track>span'),value:-1}
    btn.addEventListener('animationend',()=>btn.classList.remove('up'))
  }
  for(const [id,pin] of Object.entries(stations)){
    const btn=document.createElement('button')
    btn.hidden=true;btn.className='pin';btn.dataset.id=id
    btn.setAttribute('aria-label',pin.title)
    btn.innerHTML='<i>'+icon(pin.icon)+'</i><em>'+pin.title+'</em>'
    btn.onclick=()=>{btn.blur();send('use',id)}
    $('markers').append(btn);pins[id]=btn
  }
  function playLabel(){
    const next=profile.day+1
    $('play').querySelector('span').textContent=!profile.round?t('Start game','Spiel starten'):profile.round.finished?
      t('Start day '+next,'Tag '+next+' starten'):t('Resume day '+profile.day,'Tag '+profile.day+' fortsetzen')
  }
  const bindLanguage=el=>el.onclick=()=>{
    el.blur()
    send('language',el.dataset.lang)
  }
  under($('utility'),'[data-lang]',bindLanguage)
  function language(){
    words=wordsFor(profile.lang)
    document.documentElement.lang=profile.lang
    document.title=title+' · '+t('A day on four paws','Ein Tag auf vier Pfoten')
    under($('utility'),'[data-lang]',el=>el.setAttribute('aria-pressed',el.dataset.lang===profile.lang))
    $('utility').querySelector('.languages').setAttribute('aria-label',t('Language','Sprache'))
    label($('license'),t('Source & license','Quellcode & Lizenz'))
    label($('tagline'),t('You’re the cat. The human is your pet.','Du bist die Katze. Du hältst dir einen Menschen.'))
    label($('choose').querySelector('h2'),t('Who are you?','Wer bist du?'))
    label($('human-name').firstElementChild,t('Your human','Dein Mensch'))
    label($('map-hint'),t('Where to?','Wohin soll’s gehen?'))
    label($('day'),t('Day ','Tag ')+profile.day)
    const descriptions={
      world:t('3D apartment. Tap the floor to walk or tap an object to use it.','Wohnung in 3D. Tippe auf den Boden zum Laufen oder auf einen Gegenstand für eine Aktion.'),
      joystick:t('Drag to walk','Zum Laufen ziehen'),
      cast:t('Choose a cat','Katze wählen'),name:t('Your human’s name','Name deines Menschen'),
      people:t('Your human','Dein Mensch'),hud:t('Game','Spiel'),change:t('Change cat','Katze wechseln'),
      'person-button':t('Change human','Mensch wechseln')
    }
    const tips={
      help:t('How to play','So spielst du'),pause:'Pause (Esc)',album:t('Paw Album','Pfotenalbum'),
      zoomin:t('Zoom in (+)','Näher ran (+)'),zoomout:t('Zoom out (−)','Weiter weg (−)'),
      meow:t('Meow (M)','Miauen (M)'),jump:t('Jump (Space)','Springen (Leertaste)')
    }
    for(const [id,value] of Object.entries({...descriptions,...tips}))$(id).setAttribute('aria-label',value)
    for(const [id,value] of Object.entries(tips))$(id).title=value
    for(const [k,p] of Object.entries(pins)){
      label(p.lastElementChild,words.stationTitles[k])
      p.setAttribute('aria-label',words.stationTitles[k])
    }
    under($('people'),'[data-human]',el=>{
      const text=el.dataset.human==='woman'?t('Woman','Frau'):t('Man','Mann')
      label(el.querySelector('span'),text);el.setAttribute('aria-label',text)
    })
    for(const key of meters)metersUI[key].value=-1
    lastTime=-1
    playLabel();humanChoice();catChoice(chosen);soundUI()
    mapTitle($('map').getAttribute('aria-pressed')==='true')
  }
  function mapTitle(overview){
    $('map').title=overview?t('Back to cat (Tab)','Zur Katze (Tab)'):t('Apartment overview (Tab)','Wohnung überblicken (Tab)')
    $('map').setAttribute('aria-label',$('map').title)
  }
  language()
  function screen(playing){
    playScreen=playing
    $('intro').hidden=playing
    $('hud').hidden=!playing
    $('pause').hidden=!playing
    $('cat-comment').hidden=true
    document.body.dataset.screen=playing?'game':'title'
    playLabel()
    label($('person-name'),profile.name)
    $('name').value=profile.name
    label($('day'),t('Day ','Tag ')+profile.day)
    for(const k of meters)metersUI[k].value=-1
    lastTime=-1
  }
  function setZoom(overview,zoom){
    $('dock').classList.toggle('overview',overview)
    $('map').setAttribute('aria-pressed',overview)
    mapTitle(overview)
    $('zoomin').disabled=!overview&&zoom>=1.68
    $('zoomout').disabled=overview
    $('map-hint').hidden=!overview
  }
  function bubble(el,text,point,size){
    if(!text){el.hidden=true;return}
    const maxW=min(size.width*.72,280)
    const w=min(maxW/2,18+text.length*4.6)
    if(point.x<0||point.x>size.width||point.y<25||point.y>size.height+50){el.hidden=true;return}
    const x=max(w+9,min(size.width-w-9,point.x))
    const y=max(playScreen?91:68,min(size.height-15,point.y))
    el.hidden=false
    label(el,text);position(el,x,y)
  }
  function comment(view,shown){
    const c=$('cat-comment')
    c.classList.add('cat')
    bubble(c,shown?words.catCopy[chosen]:null,view.project(-3.31,1.42,-1.23),view.size)
  }
  function update(game,view,overview){
    const {r,c,h,clock,locked,busy,speech,message,chasing,onWay}=game.world
    const id=game.goal(),station=game.locate(id)
    const {width:w,height:height}=view.size
    if(Math.floor(clock)!==lastTime||previousDay!==r.day){
      lastTime=Math.floor(clock);previousDay=r.day
      label($('time'),hourText(clock));label($('day'),t('Day ','Tag ')+r.day)
      glyph($('sky-icon'),clock>=1140?'moon':'day')
    }
    const waking=busy==='wake'&&(h.stir===1||h.action!=='sleep')
    label($('condition'),waking?t('Waking up','Wird wach'):heading(id,r,t))
    for(const k in metersUI){
      const o=metersUI[k],val=r[k]
      if(o.value===val)continue
      if(o.value>=0&&val-o.value>5)o.btn.classList.add('up')
      o.value=val;o.btn.classList.toggle('low',val<35)
      o.btn.title=words.meterText[k]+' · '+val+t('%',' %')
      o.btn.setAttribute('aria-label',o.btn.title)
      o.bar.style.width=val+'%'
    }
    const local=busy?null:game.near()
    const next=local||id
    const [title,subtitle]=wording(id,r,profile.name,profile.lang)
    const pending=busy||onWay
    const key=pending||id
    const current=key==='shift'?'desk':key
    let headline=title,hint=subtitle
    if(pending){
      headline=busy?t(englishProgress[busy],progress[busy]):wording(onWay,r,profile.name,profile.lang)[0]
      hint=busy?(busy==='shift'?profile.name+t(' is working',' arbeitet'):busy==='catch'?r.catches+t(' of 3 caught',' von 3 gefangen'):cats[profile.cat].name+' & '+profile.name):t('On the way','Unterwegs')
    }
    if(!busy&&!onWay&&id===r.wish&&!r.done.includes(id))hint=t('Today’s wish for ','Tageswunsch von ')+profile.name
    label($('goal-title'),headline);label($('goal-info'),hint)
    glyph($('goal-icon'),stations[current].icon,32)
    $('goal').setAttribute('aria-label',headline)
    $('goal').dataset.target=key
    $('goal').disabled=!!pending
    const actionText=busy?(locked?t('One sec …','Moment …'):t('Meow','Miauen')):words.stationTitles[next]
    label($('action').querySelector('span'),actionText)
    $('action').setAttribute('aria-label',actionText)
    $('action').disabled=locked
    $('jump').disabled=locked
    $('meow').disabled=locked
    const keep=[]
    // In the close view only mark things the player can use nearby.
    // The full apartment is also a clickable map of every activity.
    const all=[id,...Object.keys(pins).filter(k=>k!==id)]
    for(const k of all){
      const pin=pins[k],main=k===id
      const valid=game.allowed(k)&&!(chasing&&k==='play')&&!(k==='box'&&c.action==='box')
      let visible=valid&&!busy&&!onWay
      const s=k===id?station:game.locate(k)
      if(!overview&&!main){
        if(!r.done.includes('wake')||r.done.includes(k)||chasing)visible=false
        if(k!==local&&Math.hypot(s.at.x-c.x,s.at.z-c.z)>2.58)visible=false
        if(k==='pet'&&k!==local)visible=false
      }
      if(!overview&&speech&&k==='pet'&&!main)visible=false
      if(visible){
        const anchor=view.project(s.x,s.y,s.z)
        const point=markerAt(anchor,keep,w,height,overview,main)
        visible=!!point
        if(visible){
          keep.push(point)
          pin.classList.toggle('main',main)
          position(pin,point.x,point.y)
        }
      }
      if(pin.hidden===visible)pin.hidden=!visible
    }
    if(speech&&!overview){
      const own=speech.who==='cat',a=own?c:h
      const smile=own?.74:h.action==='sleep'?.61:['sit','type'].includes(h.action)?1.21:2.08
      const p=view.project(a.x,a.y+smile,a.z-(h.action==='sleep'&&!own?.69:0))
      if(!own&&h.action==='sleep'&&h.stir>0){
        const ears=view.project(c.x,c.y+.78,c.z)
        if(Math.abs(ears.x-p.x)<166)p.y=min(p.y,ears.y)
      }
      $('speech').classList.toggle('cat',own)
      bubble($('speech'),speech.text,p,view.size)
    }else $('speech').hidden=true
    $('notice').hidden=!message||overview
    if(message){
      glyph($('notice').querySelector('i'),message.icon)
      label($('notice').querySelector('b'),message.text)
    }
  }

  function dismiss(){
    pane='';fromPane=''
    $('modal').hidden=true
    for(const n of ['hud','intro','utility'])$(n).inert=false
    $('dialog').innerHTML=''
    if(oldFocus?.isConnected&&oldFocus!==document.body)oldFocus.focus({preventScroll:true})
    oldFocus=null
  }
  function showPanel(which,world){
    if(!pane)oldFocus=document.activeElement
    if(pane==='pause'||pane==='end')fromPane=pane
    if(which==='pause'||which==='end')fromPane=''
    pane=which
    const box=$('dialog')
    $('modal').hidden=false
    for(const n of ['hud','intro','utility'])$(n).inert=true
    box.className='paper '+which
    box.innerHTML=panelHTML(which,{profile,world,saved,cast,people})
    under(box,'[data-lang]',bindLanguage)
    under(box,'[data-do]',el=>el.onclick=()=>send(el.dataset.do))
    under(box,'[data-cat]',setCat)
    under(box,'[data-human]',handleHuman)
    if(which==='change'){
      const input=$('rename')
      input.value=profile.name
      input.onchange=()=>{send('rename',input.value);input.value=profile.name}
      input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();input.blur()}}
    }
    under(box,'[data-sticker]',el=>el.onclick=()=>label($('clue'),words.keepsakes[el.dataset.sticker][2]))
    box.scrollTop=0
    const focus=box.querySelector('.primary')||box.querySelector('button')
    focus.focus({preventScroll:true})
  }
  $('modal').addEventListener('click',e=>{if(e.target===$('modal'))send('back')})
  return {screen,language,showPanel,dismiss,update,catChoice,humanChoice,soundUI,comment,setZoom,get panel(){return pane},get previous(){return fromPane},saveStatus(ok){saved=ok}}
}
