// Bloomemento 1.0.1 offline interaction probe. Synthetic titles only.
// Microsoft Playwright Core (Apache-2.0) https://github.com/microsoft/playwright
const fs=require('node:fs'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const {body}=require('../build/source-graph.cjs'),state=process.argv[2]||'trial'
const pre=fs.readFileSync('layout-qa.html','utf8').split('const testView=')[0]
fs.writeFileSync('.build/spine.html',pre+`
${body('shelf.js')}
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
 const log=()=>fs.writeFileSync('.build/spine-'+state+'.json',JSON.stringify(r,null,2))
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
 await p.goto(pathToFileURL('.build/spine.html').href);await wait()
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
   const titles=['长夏的最后一封信','纸上月色','火车开往下一个夏天','风吹过海岸与旷野','月台以北','车站尽头的咖啡馆']
   const base=latest.works[0], media=['小说','漫画','动画','游戏','影视','广播剧']
   latest.works=media.map((medium,i)=>({...base,medium,rating:i%2?9:null,title:titles[i],id:'o'+i,items:base.items.map((row,j)=>({...row,id:'c'+i+j,seriesId:j<=i%3?'one-s':''}))}))
   window.reloadData()
 })
 const checks=r.checks={}
 const find=async term=>{await q('.cv-toptools input').fill(term);await wait(140)}
 await click('.cv-switch:has-text("竖排")')
 const labels=async()=>await p.locator('.cv-spine .cv-edge>span:last-child').allTextContents()
 const old=await labels()
 await find('车站四季')
 r.labels=await labels();r.stats=await q('.cv-stats').innerText()
 await shot('spine-'+state)
 checks.fractions=r.labels.join(',')==='1/3,2/3,3/3,1/3,2/3,3/3'
 checks.total=r.stats.includes('12 件')
 checks.names=await p.locator('.cv-spine').evaluateAll(nodes=>nodes.every((n,i)=>n.title.includes('匹配 '+(i%3+1)+' / 共 3 件')&&n.getAttribute('aria-label').includes('匹配 '+(i%3+1))))
 await click('.cv-library .cv-remove')
 checks.removing=(await labels()).join(',')===old.join(',')
 await click('.cv-library .cv-remove')
 await click('.cv-switch:has-text("陈列")')
 checks.ticket=(await q('.cv-amount').innerText()).includes('匹配 1 / 共 3 件')
 await click('.cv-switch:has-text("竖排")')
 checks.modes=(await labels()).join(',')===r.labels.join(',')
 await click('.cv-spine')
 checks.visible=await p.locator('.cv-fan').count()===1
 await click('.cv-return')
 await find('')
 checks.returned=(await labels()).join(',')===old.join(',')&&old.includes('4.5 ★')
 await p.setViewportSize({width:480,height:630})
 await act(()=>{
   const w=latest.works[0],card=w.items[0]
   w.items=Array.from({length:1234},(_,i)=>({...card,id:'long'+i,seriesId:i<1031?'one-s':''}))
   window.reloadData()
 })
 await find('车站四季')
 r.big=await q('.cv-spine .cv-edge>span:last-child').evaluate(el=>({title:el.closest('button').title,text:el.innerText,width:el.offsetWidth,overflow:el.scrollWidth>el.clientWidth+1||el.getBoundingClientRect().right>el.parentNode.getBoundingClientRect().right+1}))
 checks.large=!r.big.overflow&&r.big.text.includes('1031')&&r.big.title.includes('1234')
 if(r.errors.length||r.network.length||!Object.values(checks).every(Boolean))process.exitCode=1
 }catch(e){r.errors.push(String(e.message).slice(0,270));await p.screenshot({path:'.build/spine-error.png'});process.exitCode=1}
 finally{log();console.log(JSON.stringify(r));await b.close()}
})()