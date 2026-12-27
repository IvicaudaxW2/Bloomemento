// Offline generated cases. Playwright Core (Microsoft, Apache-2.0) https://github.com/microsoft/playwright
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright-core')
require('./layout-qa.cjs')
;(async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage({viewport:{width:1180,height:910},reducedMotion:'reduce'}),errors=[]
  p.setDefaultTimeout(2200)
  p.on('pageerror',err=>{errors.push(err.message);console.log(err.message)})
  await p.route('**/*',r=>{errors.push('unexpected network');return r.abort()})
  await p.setContent(fs.readFileSync('layout-qa.html','utf8'))
  await p.evaluate(()=>{
   flow.close();xsSetLanguage('zh')
   if(!crypto.randomUUID)crypto.randomUUID=()=>String(Math.random())
   const root=document.createElement('main');root.style.height='100vh';document.body.replaceChildren(root)
   const pics={}
   const data={version:1,works:['小说','游戏','广播剧','漫画','动画','影视','其他'].map((medium,i)=>{
    const c=document.createElement('canvas'),x=c.getContext('2d')
    c.width=i===1?290:180;c.height=i===2?180:270
    x.fillStyle=i%2?'#7680cb':'#cf7643';x.fillRect(0,0,c.width,c.height)
    x.fillStyle='#fff';x.fillRect(0,0,20,20)
    const cover='test'+i+'.jpg';pics[cover]=c.toDataURL()
    return {id:'w'+i,title:medium+'测试',cover,medium,review:'点评',rating:7,items:[{id:'p'+i,title:'post',author:'test',review:'完整保留'}]}
   })}
   const v={app:{},data,sourceFor:n=>pics[n],async applyData(next){if(window.fail)throw Error('conflict');collectionCheck(next);v.data=structuredClone(next);init()}}
   function init(){v.ui?.close();v.ui=shelfUI(root,v.data,v.sourceFor,async t=>{if(window.fail)throw Error('conflict');collectionCheck(JSON.parse(t))},{view:v,original:w=>new OriginalForm(v,null,w).open()})}
   window.fx=v;window.draw=init;init()
  })
  const L=s=>p.locator(s),click=s=>L(s).click(),thumb=i=>L('.tu-thumb').nth(i).click()
  assert.equal(await L('.tu-trigger').count(),1)
  await p.waitForSelector('.bm-cel[data-orientation="portrait"]')
  const old=await p.evaluate(()=>structuredClone(fx.data))
  await click('.tu-trigger')
  assert.equal(await L('.tu-thumb').count(),7)
  for(let i=0;i<7;i++){
   await thumb(i)
   const obj=L('.tu-stage .bm-object')
   await p.waitForSelector('.tu-stage [data-sampled="yes"]')
   assert.equal(await L('.tu-ink').isVisible(),i<3)
   if(i<3)await L('#tu-color').fill('#244964')
   if(![1,2].includes(i)){
    await click('#tu-landscape');assert.equal(await obj.getAttribute('data-orientation'),'landscape')
    await click('#tu-portrait');assert.equal(await obj.getAttribute('data-orientation'),'portrait')
    assert(await obj.evaluate(a=>a.offsetHeight>a.offsetWidth),'actual portrait frame '+i)
   }
   if(![1,2].includes(i))await click('#tu-auto')
   await click('#tu-right')
   assert.equal(await L('.tu-stage .bm-picture img').evaluate(n=>n.style.rotate),'90deg')
   if(i===4)assert.equal(await obj.getAttribute('data-orientation'),'landscape')
   await click('#tu-left')
   for(const k of ['Home','End']){await L('#tu-size').press(k);await click('#tu-fill');await click('#tu-fit')}
   await L('#tu-zoom').fill('173')
   await L('.tu-stage').press('ArrowRight')
   if(i===4)await click('#tu-right')
  }
  await p.evaluate(()=>window.fail=true);await click('#tu-done')
  await p.waitForSelector('.tu-warning:not(:empty)')
  assert.deepEqual(await p.evaluate(()=>fx.data),old)
  await p.evaluate(()=>window.fail=false);await click('#tu-done')
  await p.waitForSelector('.bm-cel[data-orientation="landscape"]')
  const next=await p.evaluate(()=>fx.data)
  assert.equal(next.works[4].jacket.turn,1)
  assert.equal(next.works[0].jacket.color,'#244964')
  for(const w of next.works){assert.equal(w.jacket.zoom,173);delete w.jacket}
  assert.deepEqual(next,old)
  await p.evaluate(()=>draw());await click('.tu-trigger');await thumb(4)
  await p.waitForSelector('.tu-stage [data-sampled="yes"]')
  assert.equal(await L('#tu-zoom').inputValue(),'173')
  await click('#tu-reset');await click('.tu-cross')
  assert.equal(await p.evaluate(()=>fx.data.works[4].jacket.turn),1)
  await p.evaluate(()=>new OriginalForm(fx,null,fx.data.works[4]).open())
  await click('.xp-options .tu-edit');await p.waitForSelector('.tu-stage [data-sampled="yes"]');await click('#tu-reset');await click('#tu-done')
  await click('.xp-original .xs-actions .xs-plain')
  assert.equal(await p.evaluate(()=>fx.data.works[4].jacket.turn),1)
  for(const width of [390,760,1180]){
   await p.setViewportSize({width,height:820});await click('.tu-trigger')
   for(const s of ['.xs-tuner','.tu-right','.tu-actions','.tu-swatches'])assert(await L(s).evaluate(n=>n.scrollWidth<=n.clientWidth+1),s+' width '+width)
   await click('.tu-cross')
  }
  await p.evaluate(()=>new OriginalForm(fx,null,fx.data.works[4]).open())
  await click('.xp-options .tu-edit')
  await p.waitForSelector('.tu-stage [data-sampled="yes"]')
  await click('#tu-portrait');await click('#tu-left');await click('#tu-done')
  await click('.xp-original .xs-actions .mod-cta')
  await p.waitForSelector('.xs-tuner',{state:'detached'})
  assert.equal(await p.evaluate(()=>fx.data.works[4].jacket.orientation),'portrait')
  assert.equal(await p.evaluate(()=>fx.data.works[4].jacket.turn),0)
  await p.evaluate(()=>{const src=fx.sourceFor;fx.sourceFor=n=>n==='test4.jpg'?'data:image/png;base64,QQ==':src(n);draw()})
  await click('.tu-trigger');await thumb(4)
  await p.waitForFunction(()=>document.querySelector('.tu-guide').textContent.includes('未加载'))
  assert(await L('#tu-right').isDisabled())
  await thumb(0);await p.waitForSelector('.tu-stage [data-sampled="yes"]');await click('#tu-right');await click('#tu-done')
  assert.equal(await p.evaluate(()=>fx.data.works[4].jacket.turn),0)
  assert.equal(await p.evaluate(()=>fx.data.works[0].jacket.turn),1)
  assert.deepEqual(errors,[])
  console.log('PASS 7 media, auto/explicit layout, rotation, size, colour, cancel, storage failure/retry, reload, edit cancel, 3 widths, no network.')
 }finally{await b.close()}
})()