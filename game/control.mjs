export function controls(canvas,send,canPlay){
  const down=new Set(),pad=document.getElementById('touchpad'),stick=document.getElementById('joystick')
  let pointer=null,dx=0,dz=0
  const bindings={KeyM:'meow',KeyE:'action',KeyF:'pet',KeyH:'help',KeyP:'pause',Tab:'map',Space:'jump',KeyB:'album',
    Equal:'zoomin',Minus:'zoomout',NumpadAdd:'zoomin',NumpadSubtract:'zoomout',Digit0:'zoomreset',KeyZ:'map'}
  const directional=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']
  function end(){
    if(pointer)pointer.knob.style.transform=''
    pointer=null;dx=dz=0;pad.hidden=true
  }
  function clear(){down.clear();end()}
  function read(angle){
    const held=(a,b)=>+!!(down.has(a)||down.has(b))
    const x=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+dx
    const z=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')+dz
    const ca=Math.cos(angle),sa=Math.sin(angle)
    return [ca*x+sa*z,-sa*x+ca*z,held('ShiftLeft','ShiftRight')]
  }
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
    if(e.code==='Escape'){
      if(!e.repeat)send('escape')
      e.preventDefault();return
    }
    if(!canPlay()||e.target.matches('input,textarea'))return
    const op=e.key==='+'?'zoomin':e.key==='-'?'zoomout':bindings[e.code]
    if(op){
      if(e.code==='Space'&&document.activeElement?.matches('button:focus-visible'))return
      e.preventDefault();if(!e.repeat)send(op)
    }
    if(directional.includes(e.code)){
      e.preventDefault();if(!e.repeat){down.add(e.code);send('moving')}
    }
  })
  window.addEventListener('keyup',e=>down.delete(e.code))
  window.addEventListener('blur',clear)
  window.addEventListener('resize',end)
  function steer(e){
    if(!pointer||e.pointerId!==pointer.id||!canPlay())return
    const x=e.clientX-pointer.x,z=e.clientY-pointer.y
    const len=Math.hypot(x,z)
    if(len<8){
      dx=dz=0;pointer.knob.style.transform=''
      return
    }
    if(!pointer.dragged){
      pointer.dragged=true;send('moving')
      if(!pointer.fixed){
        pad.style.left=pointer.x+'px';pad.style.top=pointer.y+'px'
        pad.hidden=false
      }
    }
    const power=Math.min(1,(len-8)/(pointer.radius-8))
    dx=x/len*power;dz=z/len*power
    pointer.knob.style.transform='translate('+dx*pointer.radius+'px,'+dz*pointer.radius+'px)'
  }
  // Only the finger that began steering may end it. The other thumb can
  // press and release actions without disturbing this pointer's capture.
  for(const area of [stick,canvas]){
    const fixed=area===stick
    area.addEventListener('pointerdown',e=>{
      if(e.button!==0||pointer||fixed&&!canPlay())return
      const rect=fixed&&stick.getBoundingClientRect()
      area.setPointerCapture(e.pointerId)
      pointer={id:e.pointerId,fixed,dragged:false,knob:(fixed?stick:pad).firstElementChild,
        x:fixed?rect.x+rect.width/2:e.clientX,y:fixed?rect.y+rect.height/2:e.clientY,
        radius:fixed?rect.width*.28:33}
      e.preventDefault()
      if(fixed)steer(e)
    })
    area.addEventListener('pointermove',steer)
    for(const type of ['pointerup','pointercancel','lostpointercapture']){
      area.addEventListener(type,e=>{
        if(e.pointerId!==pointer?.id)return
        const tap=type==='pointerup'&&!fixed&&!pointer.dragged
        end()
        if(tap)send('tapWorld',{x:e.clientX,y:e.clientY})
      })
    }
  }
  canvas.addEventListener('wheel',e=>{
    if(!canPlay()||e.ctrlKey||!e.deltaY)return
    e.preventDefault()
    send('zoom',Math.exp(-Math.max(-110,Math.min(110,e.deltaY))*.002))
  },{passive:false})
  return {read,clear}
}
