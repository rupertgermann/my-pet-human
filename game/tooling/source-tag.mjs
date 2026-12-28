import {createHash} from 'node:crypto'
import {globSync,readFileSync} from 'node:fs'
import {sep} from 'node:path'

// Use the same input paths in a checkout and in the unpacked source ZIP.
// Generated HTML, screenshots and publishing metadata never enter this hash.
const paths=[
  'package.json','package-lock.json','LICENSE.md','THIRD_PARTY_NOTICES.md',
  'game/view.html','game/style.css','game/share.jpg',
  ...globSync([
    '*.mjs','game/**/*.mjs','game/audio/*.mp3','game/portraits/*.webp',
    'docs/licensing/*.{md,txt}','source/**/*.{flac,mjs,py}'
  ]).map(path=>path.replaceAll(sep,'/'))
]
const hash=createHash('sha256')
for(const path of paths.sort()){
  const data=readFileSync(path)
  hash.update(path+'\0'+data.length+'\0').update(data)
}
export const sourceTag='web-'+hash.digest('hex').slice(0,24)
if(import.meta.main)console.log(sourceTag)
