// Bloomemento 1.0.0 offline interaction probe. Synthetic titles only.
// Microsoft Playwright Core (Apache-2.0) https://github.com/microsoft/playwright
const fs=require('node:fs'),{chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
const {body}=require('../build/source-graph.cjs'),mode=process.argv[2]||'trial'
const pre=fs.readFileSync('layout-qa.html','utf8').split('const testView=')[0]
fs.writeFileSync('.build/ime.html',pre+`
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
 const r={host:'1.0.0 / mocked Obsidian UI / local in-memory / synthetic data',network:[],errors:[]}
 const log=()=>fs.writeFileSync('.build/ime-'+mode+'.json',JSON.stringify(r,null,2))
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
 await p.goto(pathToFileURL('.build/ime.html').href);await wait()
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


 const c=await p.context().newCDPSession(p)
 const preedit=async s=>{await c.send('Input.imeSetComposition',{text:s,selectionStart:s.length,selectionEnd:s.length});await wait(80)}
 const commit=async s=>{await c.send('Input.insertText',{text:s});await wait(120)}
 const home='.cv-toptools input',find='.cv-find input',marked='.cv-fan[aria-pressed=true]'
 const n=selector=>p.locator(selector).count()
 const checks=r.checks={}
 await q(home).focus()
 await preedit('yuyye')
 checks.home=await n('.cv-movie')===2
 await commit('雨夜')
 checks.homeCommit=await n('.cv-movie')===1
 await q(home).fill('')
 await click('.cv-movie')
 if(!await q(find).isVisible())await click('.bm-refine')
 await click('.cv-manager')
 await click('.cv-fan')
 checks.start=await n(marked)===1
 await q(find).focus()
 await preedit('xiao')
 await preedit('')
 checks.cancelled=await n(marked)===1&&await n('.cv-fan')===3&&await q(find).inputValue()===''
 await preedit('yuye')
 r.inProgress=await q(find).inputValue()
 checks.noFlicker=await n('.cv-fan')===3
 checks.keepSelection=await n(marked)===1
 await shot('ime-'+mode)
 await commit('雨夜')
 checks.selectedAfter=await n(marked)===1&&await n('.cv-fan')===1
 const esc=()=>q(find).evaluate(e=>e.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',isComposing:true,bubbles:true,cancelable:true})))
 checks.candidateEsc=await esc()&&await q('.cv-manager').getAttribute('aria-pressed')==='true'&&await q(find).inputValue()==='雨夜'
 if(await q('.cv-manager').getAttribute('aria-pressed')==='true'){
   await q(find).fill('四月')
   checks.hiddenSelectionPruned=await n(marked)===0&&await n('.cv-fan')===1
   await click('.cv-manager')
 }
 if(!await q(find).isVisible())await click('.bm-refine')
 await q(find).fill('')
 await esc()
 checks.stay=await n('.cv-collection')===1
 if(checks.stay){
   await q(find).fill('四月')
   await q(find).press('Escape')
   checks.realEsc=await n('.cv-fan')===3&&await q(find).inputValue()===''
   await click('.cv-return')
 }
 await click('.cv-library button:has-text("创作者")')
 const actor=q('.xc-tools input')
 await actor.focus();await preedit('xiaoman')
 checks.author=await n('.xc-item')===4
 await commit('小满')
 checks.authorCommit=await n('.xc-item')===3
 if(r.errors.length||r.network.length||!Object.values(checks).every(Boolean))process.exitCode=1
 }catch(e){r.errors.push(String(e.message).slice(0,270));await p.screenshot({path:'.build/clues-error.png'});process.exitCode=1}
 finally{log();console.log(JSON.stringify(r));await b.close()}
})()