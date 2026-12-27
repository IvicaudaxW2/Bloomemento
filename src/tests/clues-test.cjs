// Bloomemento 1.0.1 offline interaction probe. Synthetic titles only.
// Microsoft Playwright Core (Apache-2.0) https://github.com/microsoft/playwright
const fs=require('node:fs'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const {body}=require('../build/source-graph.cjs'),mode=process.argv[2]||'trial'
const pre=fs.readFileSync('layout-qa.html','utf8').split('const testView=')[0]
fs.writeFileSync('.build/clues.html',pre+`
;(()=>{
${['authors.js','categories.js','shelf.js'].map(body).join('\n')}
window.currentShelf=shelfUI
})()
shelfUI=window.currentShelf
xsSetLanguage('zh')
const content=document.createElement('main')
content.style.height='100vh'
document.body.append(content)
const view=window.demo=Object.create(CardView.prototype)
Object.assign(view,{contentEl:content,app:{},plugin:{xsLook:'petal'},data:{version:1,works:[]},persist:async text=>{window.latest=JSON.parse(text)},sourceFor:()=>'',leaf:{setViewState:async opts=>view.ui.navigate(opts.state.workId)}})
view.showCards()
window.reloadData=()=>{view.ui.close();view.data=structuredClone(window.latest);view.showCards()}
</script></body></html>`)
;(async()=>{
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:1100,height:800},reducedMotion:'reduce'})
 const r={host:'1.0.1 / mocked Obsidian UI / local in-memory / synthetic data',network:[],errors:[]}
 const log=()=>fs.writeFileSync('.build/clues-'+mode+'.json',JSON.stringify(r,null,2))
 try{
 p.setDefaultTimeout(2700)
 p.on('pageerror',e=>r.errors.push(e.message))
 await p.route(/^https?:/,route=>{r.network.push('blocked');route.abort()})
 const q=s=>p.locator(s).first(),wait=async(ms=220)=>p.waitForTimeout(ms)
 const shot=async n=>{await p.mouse.move(3,3);await wait(300);await p.screenshot({path:'.build/'+n+'.png',animations:'disabled'})}
 const click=async s=>{await q(s).click();await wait()}
 const add=()=>click('.cv-toptools button:has-text("添加作品")')
 const card=async(title,note,url='')=>{if(url)await q('[data-field=link]').fill(url);await q('[data-field=title]').fill(title);await q('[data-field=summary]').fill(note);await wait()}
 const submit=async()=>{await click('.modal .mod-cta');if(await p.locator('.modal').count()&&!(await p.locator('.pf-add').count()))throw Error(await q('.modal .xs-actions').innerText())}
 await p.goto(pathToFileURL('.build/clues.html').href);await wait()
 await p.addStyleTag({content:fs.readFileSync('src/styles/finishing.css','utf8')})
 const act=async fn=>{await p.evaluate(fn);await wait()}
 await act(()=>{
   const work=(id,title,items)=>({id,title,items,cover:'',rating:null,leads:[],review:'',addedAt:'2026-01-08T10:00:00Z'})
   const post=(id,title,author,platform,url,summary)=>({id,title,url,author,platform,review:'',summary,category:'小说',rating:8,cover:'',addedAt:'2026-02-01T10:00:00Z'})
   window.latest={works:[work('one','月台以北',[
      post('a','写在车票背面','@小满','X','https://x.com/Example/status/1234567890123456789','雨夜借伞'),
      post('b','四月来信','@小满','X','https://x.com/Example/status/1234567890123456790','雨天'),
      post('c','长夏番外','白露','AO3','https://archiveofourown.org/works/3000','错过一站')
    ]),work('two','长夏公园',[post('d','夜风','小满','AO3','https://archiveofourown.org/works/3001','他们去了北海道')])]}
   window.reloadData()
 })

 await act(()=>{
   latest.works[0].series=[{id:'one-s',name:'车站四季'}]
   latest.works[0].items[0].seriesId='one-s'
   latest.works[0].items[1].seriesId='one-s'
   latest.works[1].series=[{id:'one-s',name:'庭院'}]
   latest.works[1].items[0].seriesId='one-s'
   window.reloadData()
 })

 await act(()=>{
   latest.works[0].items[0].summary='雨夜，他们在站台借了一把伞'
   latest.works[0].items[0].review='我最喜欢末班车进站的镜头'
   latest.works[0].items[1].summary='四月 雨天'
   latest.works[0].items[2].origin='extra'
   window.reloadData()
 })
 const checks=r.checks={}
 const find=async term=>{await q('.cv-toptools input').fill(term);await wait(140);return p.locator('.cv-movie').count()}
 checks.disconnected=await find('四月 末班车')===0
 checks.unrelated=await find('小满 错过')===0
 checks.series=await find('四季 车票')===1
 checks.author=await find('@小满 末班车')===1
 checks.origin=await find('官方番外 错过')===1
 checks.literal=await find('"四月 雨天"')===1
 checks.pair=await find('@小满 "四月 雨天"')===1
 checks.quoted=await find('"雨夜 末班车"')===0
 checks.phrase=await find('雨夜 末班车')===1
 await shot('clues-'+mode)
 if(checks.phrase){
   await click('.cv-movie')
   checks.one=await p.locator('.cv-fan').count()===1&&await q('.cv-fan .pf-title').innerText()==='写在车票背面'
   await click('.cv-return')
 }
 await find('')
 await click('.cv-library button:has-text("创作者")')
 await q('.xc-tools input').fill('末班车 雨夜')
 await wait()
 checks.creator=await p.locator('.xc-group .xc-item').count()===1
 if(!Object.values(checks).every(Boolean)||r.errors.length||r.network.length)process.exitCode=1
 }catch(e){r.errors.push(String(e.message).slice(0,270));await p.screenshot({path:'.build/clues-error.png'});process.exitCode=1}
 finally{log();console.log(JSON.stringify(r));await b.close()}
})()