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
  await page.addStyleTag({content:read('src/styles/local-files.css')})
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
  await page.setViewportSize({width:540,height:590})
  const clipped=await page.evaluate(()=>{
   const card=document.querySelector('.cv-fan'),container=card.parentElement
   const probe=card.cloneNode(true),list=[]
   container.classList.add('xd-deck')
   probe.dataset.layer='center'
   probe.style.width='290px'
   probe.querySelector('.pf-sheet').classList.remove('pf-empty')
   probe.querySelector('.pf-title').textContent='下雪那天我借你的围巾忘了还，你还记得吗？'
   container.append(probe)
   const mark=document.createElement('span')
   mark.className='bm-origin';mark.textContent='Official extra'
   probe.querySelector('.pf-base').insertBefore(mark,probe.querySelector('.xs-file-jump'))
   probe.querySelector('.pf-kind').textContent='Novel · In progress'
   probe.querySelector('.pf-value').textContent='4.5 stars'
   probe.querySelector('.xs-file-jump').textContent='Open file ↗'
   for(const skin of ['ao','bili','tw','red','lof','other']){
    probe.dataset.skin=skin
    const r=probe.getBoundingClientRect(),b=probe.querySelector('.xs-file-jump').getBoundingClientRect()
    if(b.right>r.right+1||b.bottom>r.bottom+1)list.push(skin)
   }
   probe.remove();container.classList.remove('xd-deck')
   return list
  })
  assert.deepEqual(clipped,[],'Narrow stacked covers should keep the local action visible')
  await click('.cv-fan')
  await page.evaluate(()=>{xsFiles.lstat=async()=>{throw Error('moved')}})
  await click('.xs-file-open')
  assert(await q('.cv-footer .xs-file-link').isVisible())
  await click('.cv-footer .xs-file-link')
  assert(await focused())
  assert(!await pathPresent())
  await page.evaluate(()=>{fx.files.clear();fx.show()})
  assert.equal(await q('.cv-fan .xs-file-jump').count(),0)
  await click('.cv-fan')
  assert.equal(await q('.cv-footer .xs-file-open').count(),0)
  assert.match(await q('.cv-footer .xs-file-link').innerText(),/重新关联/)
  await click('.cv-footer .xs-file-link')
  assert(await focused())
  assert(!await q('.xs-file-path-toggle').isVisible())
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await click('.cv-fan .xs-file-relink')
  assert(await focused())
  assert.equal(await page.evaluate(()=>fx.calls.length),2)
  assert.deepEqual(errors,[])
  console.log('PASS web-only link action, focus, path reveal, local-only storage, serial, open and reconnect')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
