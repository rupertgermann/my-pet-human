import {globSync} from 'node:fs'
import {execFileSync} from 'node:child_process'

for(const file of globSync(['*.mjs','game/**/*.mjs','source/**/*.mjs'])){
  execFileSync(process.execPath,['--check',file],{stdio:'inherit'})
}
