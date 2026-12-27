// Offline Chromium fixture using Microsoft Playwright Core (Apache-2.0), see SOURCES.md.
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright-core')
require('./layout-qa.cjs')
;(async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage({viewport:{width:1080,height:850},reducedMotion:'reduce'})
  const errors=[]
  p.setDefaultTimeout(3500)
  p.on('pageerror',err=>{errors.push(err.message);console.log(err.message)})
  await p.route('**/*',r=>{errors.push('unexpected network');return r.abort()})
  await p.setContent(fs.readFileSync('layout-qa.html','utf8'))
  await p.evaluate(()=>{
   flow.close();xsSetLanguage('zh')
   const prefs=new Map()
   Object.defineProperty(window,'localStorage',{value:{getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)}})
   if(!crypto.randomUUID)crypto.randomUUID=()=>String(Math.random())
   const root=document.createElement('main')
   root.style.height='100vh';document.body.replaceChildren(root)
   const data={version:1,works:['小说','漫画','动画','游戏','广播剧','影视','其他',undefined].map((medium,i)=>({id:'m'+i,title:i+'从山的那一边经过的末班车'.repeat(3),medium,review:'重读第七章',rating:9,items:[{id:'p'+i,platform:'AO3',title:'一封信',category:'小说',author:'檐下',rating:8,review:'雨声'}]}))}
   const v={app:{},data,async applyData(next){Object.assign(data,next);init()}}
   function init(){
    v.ui?.close()
    v.ui=shelfUI(root,data,()=>'',async json=>{window.snap=JSON.parse(json);collectionCheck(snap)},{view:v,original:w=>new OriginalForm(v,null,w).open()})
   }
   window.fx=v;init()
  })
  const types=['book','comic','cel','game','tape','film','file','file']
  assert.deepEqual(await p.evaluate(()=>{
   const app=document.querySelector('.cv-app'),title=app.querySelector('.bm-info h2')
   document.body.classList.add('theme-dark')
   document.body.style.setProperty('--text-normal','#dadada')
   app.dataset.xsLook='petal'
   const first=getComputedStyle(title).color
   app.dataset.xsLook='host'
   const second=getComputedStyle(title).color
   document.body.classList.remove('theme-dark')
   document.body.style.removeProperty('--text-normal')
   return [first,second]
  }),['rgb(37, 63, 64)','rgb(218, 218, 218)'])
  const filter=p.locator('.bm-medium')
  assert.equal(await filter.locator('option').count(),9)
  for(const [value,title] of [['?','未指定'],['其他','其他'],['广播剧','广播剧'],['影视','影视']]){
   await filter.selectOption(value)
   assert.equal(await p.locator('.cv-movie').count(),1)
   assert.ok((await p.locator('.cv-movie').getAttribute('aria-label')).includes(title))
  }
  await p.locator('.cv-library .xp-order').selectOption({index:1})
  await p.locator('.cv-switch').last().click()
  assert.equal(await p.locator('.cv-spine').count(),1)
  await p.locator('.cv-spine').click()
  await p.locator('.cv-return').click()
  assert.equal(await filter.inputValue(),'影视')
  await p.locator('.cv-bar input[type=search]').fill('NoMatch')
  await p.locator('.bm-reset').click()
  assert.equal(await filter.inputValue(),'')
  assert.equal(await p.locator('.cv-spine').count(),8)
  await p.locator('.cv-library .xp-order').selectOption({index:0})
  for(const [layout,selector] of ['.cv-movie','.cv-spine'].entries()){
   await p.locator('.cv-switch').nth(layout).click()
   assert.deepEqual(await p.locator(selector).evaluateAll(els=>els.map(e=>e.dataset.medium)),types)
   if(!layout)assert.equal(await p.locator('.cv-paper').count(),1)
   for(const [i,t] of types.entries()){
    await p.locator(selector).nth(i).click()
    const box=p.locator('.cv-box')
    assert.equal(await box.getAttribute('data-medium'),t==='cel'?'tv':t)
    assert.equal(await box.locator('.cv-dvd').count(),Number(t==='film'))
    if(t!=='film')assert.equal(await box.locator('.bm-'+(t==='cel'?'tv':t)+' .cv-missing').count(),1)
    if(t==='tape')assert.ok(await box.evaluate(el=>{
     const range=document.createRange()
     range.selectNodeContents(el.querySelector('.cv-missing'))
     const text=range.getBoundingClientRect()
     return text.height>0&&text.bottom<el.querySelector('.bm-window').getBoundingClientRect().top
    }))
    assert.equal(await box.locator('textarea').inputValue(),'重读第七章')
    assert.match(await box.locator('.cv-number').innerText(),/4.5/)
    assert.equal(await p.locator('.cv-fans .cv-fan').count(),1)
    await p.locator('.cv-return').click()
   }
  }
  await p.locator('.cv-spine').nth(3).click()
  const device=p.locator('.bm-device')
  assert.deepEqual(await device.locator('option').allTextContents(),['掌机','电脑','手柄'])
  for(const name of ['controller','computer','game','controller']){
   await device.selectOption(name)
   assert.equal(await p.locator('.cv-box').getAttribute('data-medium'),name)
   assert.equal(await p.locator('.cv-box textarea').inputValue(),'重读第七章')
   assert.match(await p.locator('.cv-box .cv-number').innerText(),/4.5/)
  }
  await p.evaluate(()=>fx.ui.ready())
  assert.equal(await p.evaluate(()=>snap.works[3].openAs),'controller')
  await p.locator('.cv-return').click()
  await p.locator('.cv-spine').nth(3).click()
  assert.equal(await device.inputValue(),'controller')
  await p.locator('.cv-return').click()
  await p.locator('.cv-spine').nth(2).click()
  assert.equal(await device.inputValue(),'tv')
  await device.selectOption('cel')
  assert.equal(await p.locator('.bm-exhibit .bm-cel').count(),1)
  await device.selectOption('tv')
  await p.locator('.cv-return').click()
  await p.locator('.cv-spine').first().click()
  await p.locator('.xc-adjust').first().click()
  const select=p.locator('[data-field=medium]')
  assert.equal(await select.inputValue(),'小说')
  await select.selectOption('游戏')
  await p.getByRole('button',{name:'保存',exact:true}).last().click()
  await p.waitForSelector('.cv-box .bm-game')
  assert.deepEqual(await p.evaluate(()=>{const w=fx.data.works[0];return [w.medium,w.rating,w.review,w.items[0].id,w.items[0].review]}),['游戏',9,'重读第七章','p0','雨声'])
  await p.locator('.cv-return').click()
  assert.equal(await p.locator('.cv-spine').first().getAttribute('data-medium'),'game')
  await p.locator('.cv-switch').first().click()
  assert.equal(await p.locator('.cv-movie').first().getAttribute('data-medium'),'game')
  for(const width of [360,565,920]){
   await p.setViewportSize({width,height:730})
   for(const i of [1,2,3,4,5,6]){
    await p.evaluate(i=>fx.ui.navigate('m'+i),i)
    const result=await p.locator('.cv-box').evaluate(el=>{
     const r=el.getBoundingClientRect(),a=el.querySelector('.cv-inlay').getBoundingClientRect()
     const star=el.querySelector('.cv-stars').getBoundingClientRect()
     return r.left>=0&&r.right<=innerWidth+1&&star.right<=a.right+1&&star.height>0
    })
    assert.ok(result,width+' '+i)
   }
  }
  assert.deepEqual(errors,[])
  console.log('PASS type filter, sort, search, reset, navigation, 8 media × 2 layouts, missing cover, edit and back, retained review, rating and fanwork, narrow and long texts, offline')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})