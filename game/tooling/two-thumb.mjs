import {strict as assert} from 'node:assert'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const {BASE_URL,GAME='My-Pet-Human.html',SIZE='390x844',DESKTOP}=process.env
const url=BASE_URL||pathToFileURL(resolve(GAME)).href
const [width,height]=SIZE.split('x').map(Number)
const touch=DESKTOP!=='1'
const folder='test-results/two-thumb/'+(touch?'phone-':'desktop-')+SIZE
mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,offline:!BASE_URL})
const session=await page.context().newCDPSession(page)
const errors=[]
page.on('pageerror',error=>errors.push(error.message))
page.setDefaultTimeout(45000)

// Control the frame clock, leaving inputs, hit testing and game physics intact.
await page.addInitScript(()=>{
  let id=0,now
  const queue=new Map()
  window.requestAnimationFrame=fn=>{queue.set(++id,fn);return id}
  window.cancelAnimationFrame=key=>queue.delete(key)
  window.advance=([count,ms])=>{
    now??=performance.now()
    for(let i=0;i<count;i++){
      const tasks=[...queue.values()]
      queue.clear();now+=ms
      for(const draw of tasks)draw(now)
    }
  }
  window.touchLog=[]
  for(const name of ['pointerdown','pointerup','pointercancel','click']){
    document.addEventListener(name,e=>{
      const control=e.target.closest('button,#joystick,canvas')
      if(control)window.touchLog.push([name,control.id,e.pointerType,e.isPrimary])
    },true)
  }
})
const frames=(n,ms=100)=>page.evaluate(args=>window.advance(args),[n,ms])
const shot=name=>page.screenshot({path:folder+'/'+name+'.png'})
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('my-pet-human.r1')))
const goal=page.locator('#goal')
const event=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
const center=async(selector,id=2)=>{
  const box=await page.locator(selector).boundingBox()
  assert(box,'Missing '+selector)
  const x=Math.round(box.x+box.width/2),y=Math.round(box.y+box.height/2)
  assert(await page.locator(selector).evaluate((el,[x,y])=>el.contains(document.elementFromPoint(x,y)),[x,y]),'Unreachable '+selector)
  return {x,y,id}
}
const tap=async selector=>{
  const {x,y}=await center(selector)
  if(touch)await page.touchscreen.tap(x,y)
  else await page.mouse.click(x,y)
}
const checkpoint=async()=>{
  await tap('#pause')
  const profile=await saved()
  await tap('#dialog .close')
  await frames(1,17)
  return profile.round
}
async function steer(direction){
  const origin=await center('#joystick',1)
  const held={...origin,y:origin.y+direction*44}
  await event('touchStart',origin)
  await event('touchMove',held)
  await frames(1,70)
  return held
}

try{
  await page.goto(url)
  await page.evaluate(()=>document.fonts.ready)
  await frames(2)
  await tap('#audio');await tap('#cast [data-cat="5"]');await tap('#people [data-human=woman]');await tap('#play')
  await frames(5)
  assert.equal((await saved()).cat,5)
  assert.equal(await goal.getAttribute('data-target'),'wake')
  assert.equal(await page.locator('#joystick').isVisible(),touch,'Unexpected joystick visibility')
  if(touch){
    assert((await center('#joystick')).x<width/2)
    for(const selector of ['#jump','#meow','#action'])assert((await center(selector)).x>width/2,selector+' must be on the right')
    const up=await steer(-1)
    await shot('01-steering')
    const jump=await center('#jump')
    await event('touchStart',up,jump)
    await frames(1,70)
    // Release only the jump finger. The left thumb must still be steering.
    await event('touchEnd',jump)
    await frames(3,90)
    await shot('02-airborne')
    await frames(2,90)
    await event('touchEnd',up)
  }else{
    await page.keyboard.down('w');await frames(1,70)
    await page.keyboard.press('Space');await frames(1,70);await frames(5,90)
    await page.keyboard.up('w')
  }
  await frames(7)
  await shot('03-on-quilt')
  const landed=await checkpoint()
  console.log('Quilt landing',landed.savedCat,'jumps',landed.jumps)
  assert.equal(landed.jumps,1,'One press must cause exactly one jump')
  assert(landed.savedCat.y>.90&&landed.savedCat.z< -1.35&&landed.savedCat.z> -2.40,'Loki must land and stop on the quilt')
  assert.deepEqual(landed.done,[])

  if(touch){
    const down=await steer(1),action=await center('#action')
    await event('touchStart',down,action);await frames(1,70)
    await event('touchEnd',action);await event('touchEnd',down)
  }else await page.keyboard.press('e')
  await frames(2)
  assert(await goal.isDisabled(),'Interaction did not start while steering')
  await frames(54,110)
  assert.equal(await goal.getAttribute('data-target'),'food')
  assert(await goal.isEnabled())
  const awake=(await saved()).round
  assert.deepEqual(awake.done,['wake'])
  assert.equal(awake.meows,1,'The interaction must be a deliberate wake, not delayed automatic waking')
  await shot('04-breakfast')

  if(touch){
    const down=await steer(1),meow=await center('#meow')
    await event('touchStart',down,meow)
    await frames(1,80)
    // Reverse the release order and hold longer than the meow cooldown.
    await event('touchEnd',down)
    await frames(7);await event('touchEnd',meow)
    await frames(3)
    const after=await checkpoint()
    assert.equal(after.meows,awake.meows+1,'One meow per contact')
    const moved=after.savedCat.z-awake.savedCat.z
    assert(moved>.20&&moved<.85,'Joystick failed to move and stop independently of meow: '+moved)
    // A long primary press must not jump again on the synthesized click.
    const jump=await center('#jump')
    await event('touchStart',jump);await frames(9);await event('touchEnd',jump);await frames(9)
    const once=await checkpoint()
    assert.equal(once.jumps,after.jumps+1,'Releasing jump repeated the action')
    await steer(1);await event('touchCancel')
    // Chromium can acknowledge the CDP command before the page receives pointercancel.
    // Wait for delivery before advancing seven frames in one JavaScript task.
    await page.waitForFunction(()=>window.touchLog.some(([type,id])=>type==='pointercancel'&&id==='joystick'),
      null,{polling:10,timeout:3000})
    await frames(7)
    const stopped=await checkpoint()
    const travel=Math.hypot(stopped.savedCat.x-once.savedCat.x,stopped.savedCat.z-once.savedCat.z)
    assert(travel<.55,'A cancelled joystick kept moving: '+travel)
    const events=await page.evaluate(()=>window.touchLog)
    for(const id of ['jump','meow','action']){
      assert(events.some(([kind,key,device,primary])=>kind==='pointerdown'&&key===id&&device==='touch'&&!primary),'No second finger on '+id)
    }
  }
  assert.deepEqual(errors,[])
  console.log('PASS',touch?'two thumbs':'keyboard',SIZE)
}catch(error){
  console.error('Browser errors',errors,'events',await page.evaluate(()=>window.touchLog?.slice(-24)))
  await shot('failure').catch(()=>{})
  throw error
}finally{await browser.close()}
