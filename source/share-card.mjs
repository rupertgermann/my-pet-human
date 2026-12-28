import {webkit} from 'playwright'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

// Frame the title room for a social preview, without the character selection.
const out='test-results/share-card/'
mkdirSync(out,{recursive:true})
const source=readFileSync('My-Pet-Human.html','utf8')
const camera=/return\{x:-3\.47,y:\.934,z:-1\.5,az:[^{}]*\}/
assert(camera.test(source))
const scratch=out+'preview.html'
const browser=await webkit.launch()
try {
  for(const [width,height,file] of [[1200,630,'share.jpg'],[1280,640,'social-preview.jpg'],[630,500,'itch-cover.jpg']]){
    const itch=file==='itch-cover.jpg'
    const framing=itch?'az:15,el:12,height:1.52,u:0.645,v:0.684':'az:18,el:13.6,height:1.342,u:.773,v:.65'
    writeFileSync(scratch,source.replace(camera,'return {x:-3.47,y:.934,z:-1.5,'+framing+'}'))
    const page=await browser.newPage({viewport:{width,height},offline:true})
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    await page.addInitScript(()=>{
      localStorage.setItem('my-pet-human.r1',JSON.stringify({version:1,lang:'en',name:'Alex',cat:5,gender:'woman',sound:false,album:[]}))
      const q=new Map()
      let id=0
      window.requestAnimationFrame=f=>{q.set(++id,f);return id}
      window.cancelAnimationFrame=i=>q.delete(i)
      window.tick=n=>{
        let now=performance.now()
        while(n-->0){
          const todo=[...q.values()]
          q.clear()
          now+=1000/60
          for(const f of todo)f(now)
        }
      }
    })
    await page.goto(pathToFileURL(resolve(scratch)).href)
    await page.addStyleTag({content:itch?`
      #choose,#utility,#cat-comment,#license,#tagline{display:none!important}
      #intro{padding:0;align-items:flex-start;justify-content:center}
      #cover{width:534px;margin-top:14px}
      #brand{filter:drop-shadow(0 6px 0 #57282166);margin:0;width:100%}
      #shade{transition:none;background:linear-gradient(180deg,rgba(49,16,24,.55),rgba(53,21,24,.2) 17%,transparent 35%),linear-gradient(transparent 85%,#471d2211)}
    `:`
      #choose,#utility,#cat-comment,#license{display:none!important}
      #intro{padding:0 0 0 56px}
      #cover{width:524px;transform:translateY(-13px)}
      #brand{filter:drop-shadow(0 6px 0 #57282166)}
      #tagline{font-size:28px;letter-spacing:-.6px;line-height:1.23;font-weight:950;margin:13px 0 0 0;text-shadow:0 3px 0 #512929,0 1px 9px #47252880;white-space:nowrap}
      #shade{transition:none;background:linear-gradient(90deg,rgba(49,16,24,.67),rgba(53,21,24,.49) 36%,transparent 62%),linear-gradient(transparent 85%,#471d2211)}
    `})
    await page.evaluate(async()=>{
      await document.fonts.ready
      window.dispatchEvent(new Event('resize'))
      window.tick(133)
    })
    assert.deepEqual(errors,[])
    const image=await page.screenshot({type:'jpeg',quality:itch?96:92})
    assert(image.length<1000000)
    writeFileSync(out+file,image)
    console.log(out+file,image.length)
    await page.close()
  }
} finally {await browser.close()}
