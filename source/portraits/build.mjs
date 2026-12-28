import {strict as assert} from 'node:assert'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import {chromium} from 'playwright'

const output=process.argv[2]
if(!output)throw Error('Usage: node source/portraits/build.mjs NEW_OUTPUT_FOLDER')
mkdirSync(output)
const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM_EXECUTABLE,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']
})
try{
  for(const [file,ids] of [['cats.mjs',[...'ABCDEF']],['people.mjs',['woman','man']]]){
    const entry=fileURLToPath(new URL(file,import.meta.url))
    const bundle=await build({entryPoints:[entry],bundle:true,format:'iife',write:false})
    const page=await browser.newPage()
    page.on('pageerror',err=>console.error(err.message))
    await page.addScriptTag({content:bundle.outputFiles[0].text})
    const portraits=await page.evaluate(()=>window.render())
    assert.deepEqual(portraits.map(p=>p.id),ids)
    for(const {id,data} of portraits){
      assert.match(data,/^data:image\/webp;base64,/)
      const bytes=Buffer.from(data.split(',')[1],'base64')
      const path=join(output,id+'.webp')
      writeFileSync(path,bytes,{flag:'wx'})
      console.log(path,bytes.length,'bytes')
    }
    await page.close()
  }
}finally{await browser.close()}
