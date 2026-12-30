import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {build} from '../build.mjs'
const files=build(),html=readFileSync('docs/index.html','utf8')
test('Публичные ресурсы и ссылки',()=>{
 for(const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
 if(url.startsWith('#'))assert(html.includes('id="'+url.slice(1)+'"'))
 else if(url.startsWith('tel:'))assert.equal(url,'tel:+79850562606')
 else if(url==='https://www.openstreetmap.org/copyright')continue
 else if(url.startsWith('https://t.me/'))assert.equal(url,'https://t.me/+unrRk1VZTu8yNWFi')
 else if(url.startsWith('https:'))assert.match(url,/^https:\/\/yandex\.ru\/maps\/(org\/koisu\/158493188577\/(menu\/|reviews\/)?|\?rtext=~55.568335%2C37.488859&amp;rtt=auto)$/)
 else assert(files.has(url.split('?')[0]),url)
 }
 assert(!/terra|mari|teppa|куприна|106854319655/i.test(html))
 assert(!files.has('content.json'))
})
test('Каждому блюду соответствует одна карточка',()=>{
 const dishes=JSON.parse(readFileSync('content.json')).menu.dishes
 assert.equal(dishes.length,15)
 for(const d of dishes)assert.equal(html.split('id="detail-'+d.id+'"').length,2)
})
