// Offline fixture with synthetic cards, virtual disk, and no shell launches.
// Microsoft Playwright (Apache-2.0) https://github.com/microsoft/playwright, see SOURCES.md.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {body}=require('../build/source-graph.cjs')
const read=file=>fs.readFileSync(file,'utf8')
function fixture(){
 let html
 const localFs={readFileSync:read,writeFileSync:(_,s)=>{html=s}}
 vm.runInNewContext(read('src/tests/layout-qa.cjs'),{require:name=>{assert.equal(name,'node:fs');return localFs}})
 return html
}
;(async()=>{
 const browser=await chromium.launch()
 try{
  const page=await browser.newPage({viewport:{width:980,height:680}})
  page.setDefaultTimeout(2500)
  const errors=[]
  page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
  await page.route('**/*',route=>{errors.push('unexpected network');return route.abort()})
  await page.setContent(fixture())
  // Exercise edited modules against the existing runtime, without rebuilding it.
  const modules=['origin.js','authors.js','categories.js','local-files.js','shelf.js']
  await page.addScriptTag({content:'(()=>{\n'+modules.map(body).join('\n')+'\nwindow.localShelf=shelfUI})()'})
  await page.addStyleTag({content:read('src/styles/local-files.css')+'\n'+read('src/styles/finishing.css')})
  await page.evaluate(()=>{
   flow.close();xsSetLanguage('zh')
   const files=new Map(),calls=[]
   let seq=0
   if(!crypto.randomUUID)crypto.randomUUID=()=>String(++seq).padStart(36,'0')
   Object.assign(xsElectron,{webUtils:{getPathForFile:f=>'/fiction/private/'+f.name},shell:{openPath:async path=>{calls.push(path);return ''}}})
   Object.assign(xsNodePath,{sep:'/',isAbsolute:s=>s.startsWith('/'),extname:s=>s.slice(s.lastIndexOf('.')),basename:s=>s.split('/').pop(),parse:s=>({name:s.split('/').pop().split('.')[0]})})
   Object.assign(xsFiles,{realpath:async s=>s,lstat:async()=>({isFile:()=>true})})
   const app={loadLocalStorage:k=>files.get(k),saveLocalStorage:(k,v)=>v?files.set(k,v):files.delete(k)}
   const v={...testView,app}
   const work=v.data.works[0]
   work.items=[{id:'p1',title:'雪停以前',author:'小满',platform:'AO3',url:'https://archiveofourown.org/works/123456',category:'小说',serial:'连载中',summary:'一场雪',review:''}]
   const show=()=>{
    const root=document.createElement('main')
    root.style.height='100vh';document.body.replaceChildren(root)
    v.ui=window.localShelf(root,v.data,()=>'',async s=>{window.saved=s},{view:v,isSource:sourceLink,add(){},original(){}})
    v.ui.navigate(work.id)
   }
   window.fx={show,calls,files,v}
   show()
  })
  const q=s=>page.locator(s)
  const click=s=>q(s).click()
  const focused=()=>page.evaluate(()=>document.activeElement?.classList.contains('xs-file-pick'))
  await click('.cv-fan')
  assert.equal(await q('.cv-footer .xs-file-link').count(),1,'A web-only card should offer a local link action')
  assert.equal(await q('.cv-footer .xs-file-open').count(),0)
  assert.equal(await q('.cv-footer a.cv-link').count(),1)
  await click('.cv-footer .xs-file-link')
  assert(await focused(),'Direct linking should focus the file chooser')
  assert(await q('.xs-file-host').evaluate(e=>!!e.previousElementSibling.querySelector('input[aria-label="原帖链接"]')))
  await q('.xs-file-field input[type=file]').setInputFiles({name:'一场雪.epub',mimeType:'application/epub+zip',buffer:Buffer.from('fixture')})
  const pathPresent=()=>page.evaluate(()=>document.body.textContent.includes('/fiction/private/'))
  assert(!await pathPresent())
  await click('.xs-file-path-toggle')
  assert(await pathPresent())
  await click('.xs-file-path-toggle')
  assert(!await pathPresent())
  await click('.xf-edit .cv-done')
  assert.equal(await q('.cv-footer a.cv-link').count(),1)
  await click('.xs-file-open')
  assert.deepEqual(await page.evaluate(()=>fx.calls),['/fiction/private/一场雪.epub'])
  assert(!await page.evaluate(()=>window.saved.includes('/fiction/')||JSON.stringify(fx.v.data).includes('/fiction/')))
  await page.keyboard.press('Escape')
  assert.match(await q('.cv-fan .pf-kind').innerText(),/连载中/)
  await click('.cv-fan .xs-file-jump')
  assert.equal(await page.evaluate(()=>fx.calls.length),2)
  const id=process.argv[2]||'one'
  await page.setViewportSize({width:540,height:590})
  await page.evaluate(()=>{
    const work=fx.v.data.works[0],linked=work.items[0]
    work.items=[...Array.from({length:35},(_,i)=>({id:'s'+i,title:'长冬 '+(i+1),summary:'雪中来信',author:'冬青',platform:'AO3',category:'小说',review:'',url:''})),linked]
    fx.show()
    xsFiles.lstat=async()=>{throw Error('moved')}
  })
  const card=q('.cv-fan:has(.xs-file-jump)')
  await card.scrollIntoViewIfNeeded()
  await page.waitForTimeout(380)
  await click('.cv-fan .xs-file-jump')
  await page.waitForTimeout(380)
  const details=await page.evaluate(()=>{
    const visible=s=>{const el=document.querySelector(s),box=el?.getBoundingClientRect();return !!box&&box.height>0&&box.top>=0&&box.bottom<=innerHeight+1}
    return {notice:visible('.cv-note'),noticeY:document.querySelector('.cv-note')?.getBoundingClientRect().y,
       inline:visible('.cv-story .xs-file-issue'),action:visible('.cv-note .bm-reconnect'),focus:document.activeElement?.className,retry:visible('.cv-story .xs-file-open'),origin:visible('.cv-story .cv-link'),heading:document.querySelector('.cv-story h2')?.textContent,
       noPath:!document.body.innerText.includes('/fiction/private'),calls:fx.calls.length}
  })
  await page.mouse.move(2,2)
  await page.screenshot({path:'.build/missing-'+id+'.png',animations:'disabled'})
  if(details.action){
    await click('.cv-note .bm-reconnect')
    details.editFocus=await focused()
    details.sameCard=(await q('.xf-edit input').first().inputValue())==='雪停以前'
    details.pathHidden=!await pathPresent()
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(200)
    details.unmodified=await page.evaluate(()=>fx.calls.length===2&&fx.files.size===1&&fx.v.data.works[0].items.at(-1).title==='雪停以前')
    details.dismissed=await q('.cv-note .bm-reconnect').isHidden()
    await page.evaluate(()=>{window.fx.wait=()=>{};xsFiles.lstat=()=>new Promise(resolve=>{window.fx.wait=resolve})})
    await click('.cv-fan .xs-file-jump')
    if(await q('.cv-find input').isHidden())await click('.bm-refine')
    await q('.cv-find input').fill('雪中来信')
    await page.evaluate(()=>fx.wait({isFile:()=>false}))
    await page.waitForTimeout(100)
    details.staleHidden=await q('.bm-reconnect').isHidden()&&await q('.cv-fan').count()===35
   }
  details.errors=errors
  console.log(JSON.stringify(details))
  fs.writeFileSync('.build/missing-'+id+'.json',JSON.stringify(details,null,2))
  assert(details.notice&&details.action&&details.sameCard&&details.pathHidden&&details.noPath&&details.unmodified&&details.staleHidden&&details.dismissed&&details.editFocus&&details.calls===2&&!errors.length)
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
