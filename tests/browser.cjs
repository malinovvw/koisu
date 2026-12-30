const {chromium}=require('playwright-core'),axe=require('axe-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const errors=[]
 for (const width of [1440,320,375,430,768,900,1024,1920]){
 const p=await b.newPage({viewport:{width,height:900},reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']})
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('response',r=>{if(!r.ok())errors.push(r.url())})
 await p.goto(process.env.BASE||require('url').pathToFileURL(require('path').resolve('docs/index.html')).href)
 await p.evaluate(()=>document.fonts.ready)
 await p.screenshot({path:'work/'+width+'.png',fullPage:true})
 const check=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width)
 const audit=async()=>{
 await p.evaluate(axe.source)
 const issues=await p.evaluate(async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes[0].target,v.nodes[0].failureSummary]))
 if(issues.length)errors.push([width,issues])
 }
 await check()
 if([320,1440].includes(width))await audit()
 await p.click('[data-move="1"]')
 assert.equal(await p.textContent('[data-slide]:visible a').then(x=>x.trim()),'Хинкал')
 await p.click('[data-slide]:visible a')
 assert.equal(await p.locator('.dish:visible').count(),5)
 if(width<900){await p.click('.nav-toggle');await p.click('nav a[href="#contacts"]');assert(p.url().endsWith('#contacts'))}
 await p.click('.actions .cta')
 for(const [k,n] of Object.entries({kurze:3,chudu:7,hinkal:5,all:15})){
 await p.click('[data-filter='+k+']')
 await check()
 assert.equal(await p.locator('.dish:visible').count(),n)
 await p.locator('.dish:visible button').first().click()
 if(k==='kurze'&&[320,1440].includes(width))await audit()
 await p.keyboard.press('ArrowLeft')
 assert.equal(await p.textContent('#dishName'),await p.locator('.dish:visible button span').last().textContent())
 await p.keyboard.press('Escape')
 }
 await p.click('[data-copy]')
 await p.waitForSelector('.success',{timeout:2500})
 assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),require('../content.json').venue.address)
 assert.equal(await p.getByRole('link',{name:'Наш Telegram-канал'}).getAttribute('href'),require('../content.json').venue.telegram)
 console.log(width,'passed')
 await p.close()
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()

