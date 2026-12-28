import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync as get,writeFileSync as put} from 'node:fs'
import {basename} from 'node:path'
import {icon} from '../icons.mjs'
import {sourceTag} from './source-tag.mjs'

const web=process.argv[2]==='--web'
if(web)mkdirSync('dist/assets',{recursive:true})
function emit(name,data){
  put('dist/'+name,data)
  const version=createHash('sha256').update(data).digest('hex').slice(0,12)
  return name+'?v='+version
}
function asset(path,type){
  const data=get(path)
  return web?emit('assets/'+basename(path),data):'data:'+type+';base64,'+data.toString('base64')
}
const portrait=id=>asset('game/portraits/'+id+'.webp','image/webp')
const images=Array.from('ABCDEF',portrait)
const people=Object.fromEntries(['woman','man'].map(id=>[id,portrait(id)]))
const clips=Object.fromEntries(['cup','meow1','meow2','meow3','music','paws','paw','purr','trill','water'].map(name=>
  [name,asset('game/audio/'+name+'.mp3','audio/mpeg')]))
const js=await build({entryPoints:['game/main.mjs'],bundle:true,format:'iife',write:false,legalComments:'none',minify:true,target:['safari16','chrome110','firefox115']})
const fonts=[['Round','@fontsource-variable/nunito','nunito-latin-wght-normal','200 1000'],['Pixel','@fontsource/silkscreen','silkscreen-latin-400-normal','400']]
const css=fonts.map(([family,pkg,file,w])=>{
  const url=asset('node_modules/'+pkg+'/files/'+file+'.woff2','font/woff2')
  return '@font-face{font-family:'+family+';font-weight:'+w+';font-display:swap;src:url("'+url+'") format("woff2")}'
}).join('\n')+'\n'+get('game/style.css','utf8')
const version=JSON.parse(get('package.json','utf8')).version
const libraryNotices=['three',...fonts.map(f=>f[1]),'esbuild'].map(pkg=>pkg+'\n'+get('node_modules/'+pkg+(pkg==='esbuild'?'/LICENSE.md':'/LICENSE'),'utf8')).join('\n\n')
const legal={
  version,sourceTag,en:get('docs/licensing/LICENSE.en.md','utf8'),de:get('docs/licensing/LICENSE.de.md','utf8'),
  adoption:get('LICENSE.md','utf8'),libraries:libraryNotices
}
const script='window.assets='+JSON.stringify({images,people,clips})+';\n'+js.outputFiles[0].text
const favicon=icon('paw',64)
let html=get('game/view.html','utf8')
  .replace('data:,',()=>web?emit('paw.svg',favicon):'data:image/svg+xml,'+encodeURIComponent(favicon))
  .replace('<!--STYLES-->',()=>web?'<link rel="stylesheet" href="'+emit('game.css',css)+'">':'<style>'+css+'</style>')
  .replace('<!--GAME-->',()=>web?'<script src="'+emit('game.js',script)+'"></script>':'<script>'+script.replaceAll('</script','<\\/script')+'</script>')
  .replace('<!--LEGAL-->',()=>JSON.stringify(legal).replaceAll('<','\\u003c'))
if(web){
  const preview=emit('share.jpg',get('game/share.jpg'))
  const url=process.env.SITE_URL?new URL(preview,process.env.SITE_URL).href:preview
  html=html.replace('</head>',()=>'<meta property="og:image" content="'+url+'">\n'+
    '<meta property="og:image:alt" content="Loki stands on a teal quilt beside his sleeping human in My Pet Human.">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'+
    '<meta name="twitter:card" content="summary_large_image">\n</head>')
}
const file=web?'dist/index.html':process.argv[2]||'game/test/My-Pet-Human.html'
put(file,html)
console.log(file,Math.round(Buffer.byteLength(html)/1024)+' KiB')
