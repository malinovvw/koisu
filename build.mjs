import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {escapeContent,page} from './src/components.mjs'
export const publicDir=new URL('./docs/',import.meta.url)
export const policy="default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'"
export function build(){
 const data=JSON.parse(readFileSync(new URL('content.json',import.meta.url)))
 if(!/^\+7[\d -]+$/.test(data.venue.phone)||![data.venue.map,data.venue.route].every(u=>u.startsWith('https://yandex.ru/maps/'))) throw Error('Проверьте контакты')
 const ids=new Set()
 for(const d of data.menu.dishes){
 if(!/^[a-z]+\d+$/.test(d.id)||ids.has(d.id)||!Object.hasOwn(data.menu.categories,d.type)||!Number.isInteger(d.price)||d.price<=0)throw Error('Проверьте меню')
 ids.add(d.id)
 }
 const stylesheetVersion = createHash('sha256')
   .update(readFileSync(new URL('style.css',publicDir))).digest('hex').slice(0,12)
 writeFileSync(new URL('index.html',publicDir),page(escapeContent(data),policy,stylesheetVersion))
 return new Set(readdirSync(publicDir,{recursive:true}).map(s=>s.replaceAll('\\','/')).filter(s=>/\.(html|css|js|webp|svg|woff2|txt|png)$/.test(s)))
}
if(process.argv[1]?.endsWith('build.mjs'))build()
