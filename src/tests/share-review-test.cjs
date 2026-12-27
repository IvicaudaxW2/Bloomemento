// Isolated Chromium host. Microsoft Playwright (Apache-2.0) https://github.com/microsoft/playwright
// In-memory fixture mirrors layout-qa.cjs. No vault, network, OS clipboard or operating system image writes.
const fs=require('node:fs'),ts=require('typescript'),{chromium}=require('playwright-core')
const read=name=>fs.readFileSync(name,'utf8'),mode=process.argv[2]||'trial',before=mode==='before'
const build=read('src/build/build-desktop.cjs')
const modules=key=>[...build.split('const '+key+'=[')[1].split(']')[0].matchAll(/'([^']+)'/g)].map(m=>m[1])
const raw=require('../build/source-graph.cjs').join(['imports.js','legacy.js',...modules('sources')])
const script=ts.transpileModule(raw,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText
const sheet=['legacy.css',...modules('styles')].map(file=>read('src/styles/'+file)).join('\n')
const shell=read('src/tests/layout-qa.cjs').split('const head='+String.fromCharCode(96))[1].split('const testView=')[0].replace(/^[$][{]code\.replaceAll.+$/m,()=>script.replaceAll('</script','<\\/script')).replace('$'+'{styles}',()=>sheet)
const fixture=String.raw`
const fake={id:'a',title:'月台以北',items:[
 {id:'w1',origin:'extra',category:'小说',author:'小满',title:'写在车票背面',url:'https://archiveofourown.org/works/1111',summary:'雨夜借伞，末班车正好进站。',review:'把这一段读了两遍。',rating:10},
 {id:'w2',origin:'fan',category:'视频',author:'山川',title:'一封旧信',url:'https://www.bilibili.com/video/BV1ab411c7YY',cover:'test.jpg',rating:9},
 {id:'w3',platform:'老福特',category:'图片',author:'拾一',title:'七月，长夏公园',rating:0}
]}
window.writes=[];window.errors=[];window.copied=''
Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}})
xsSaveAlbum=async(_view,pages)=>{window.writes=pages.map(x=>[x.canvas.width,x.canvas.height,x.url.length]);return 'Pictures / Test'}
xsCover=async(_,file)=>{
 if(!file)return null
 if(file==='missing')throw Error('missing fixture')
 const c=document.createElement('canvas');c.width=800;c.height=480
 const g=c.getContext('2d');g.fillStyle='#cee2d8';g.fillRect(0,0,800,480)
 for(let i=0;i<10;i++){g.fillStyle=i%2?'#385453':'#4a7567';g.fillRect(i*95,120+i*17,16,480)}
 const im=new Image();im.src=c.toDataURL();await im.decode();return im
}
window.launch=(lang='zh',annual=false,config='')=>{
 window.instance?.close()
 xsSetLanguage(lang)
 const work=structuredClone(fake)
 if(config==='missing')work.cover='missing'
 if(config==='long'){
   work.title='长夏公园那些没有说完的话与那一封来自遥远海岸的信'.repeat(2)
   work.items=Array.from({length:11},(_,n)=>({...work.items[n%3],id:'i'+n,title:'A Long Farewell '.repeat(5)+n}))
 }
 if(config==='photo')work.cover='test.jpg'
 if(config==='notes'){work.review='每次路过站台，都想起这场雨。';work.englishTitle='North of the Station';work.leads=['林木','方知']}
 const view=window.view={data:{version:1,works:[work]},app:{},ui:{ready:async()=>{},reveal(){}},applyData:async value=>{if(window.broken)throw Error('fixture');view.data=value}}
 window.instance=new XSAlbum(view,annual?null:work)
 window.instance.open()
}
</script></body></html>`
;(async()=>{
 const b=await chromium.launch()
 const p=await b.newPage({viewport:{width:1080,height:875},reducedMotion:'reduce'})
 const r={mock:'isolated Chromium, all data and image samples fictional',mode,network:[],errors:[],checks:{},sizes:[]}
 p.setDefaultTimeout(3300)
 p.on('pageerror',err=>r.errors.push(err.message))
 await p.route('**/*',route=>{r.network.push(route.request().url());return route.abort()})
 const q=s=>p.locator(s),post=q('[data-field=post]'),tags=q('[data-field=tags]'),ticks=q('.xp-list input'),save=q('.xs-actions .mod-cta')
 const check=(name,ok)=>r.checks[name]=!!ok
 const shot=async n=>q('.xp-share').screenshot({path:'.build/share-'+n+'-'+mode+'.png'})
 const ready=async()=>p.waitForFunction(()=>document.querySelector('.xp-share .mod-cta')?.disabled===false)
 const open=async(...args)=>{await p.evaluate(args=>launch(...args),args);await ready()}
 try{
  await p.setContent(shell+fixture)
  await open()
  const remember=q('.xp-share button').filter({hasText:/记住|已记|保存话题|保存本作|已保存话题/}).first()
  await shot('desk')
  check('links-off',!(await post.inputValue()).includes('https://'))
  check('no-crop-if-no-art',!await q('.xp-crop').isVisible()&&!await q('.xp-stage .xf-help').isVisible())
  check('no-false-drag-label',!(await q('.xp-preview').getAttribute('aria-label')).includes('拖动'))
  check('compact-topic',await remember.evaluate(el=>Math.abs(el.getBoundingClientRect().bottom-document.querySelector('[data-field=tags]').getBoundingClientRect().bottom)<5))
  const draft=(await post.inputValue())+'\n手写的推荐，不想重写'
  await post.fill(draft)
  await ticks.last().uncheck();await ready()
  check('omit-work',!(await post.inputValue()).includes('七月，长夏公园'))
  await shot('draft')
  await ticks.last().check();await ready()
  check('draft-return',await post.inputValue()===draft)
  await tags.fill('月台以北、借伞、借伞')
  const undo=q('.xp-restore button')
  if(await undo.isVisible())await undo.click()
  check('undo-options',await post.inputValue()===draft&&await tags.inputValue()==='月台以北')
  await tags.fill('月台以北、借伞、借伞')
  await remember.click()
  check('tags-persist',await p.evaluate(()=>view.data.works[0].shareTags==='月台以北、借伞'))
  check('saved-state',await remember.evaluate(el=>el.textContent.includes('已')))
  await tags.fill('新话题')
  check('unsaved-state',await remember.evaluate(el=>!el.textContent.includes('已')&&!el.disabled))
  await p.evaluate(()=>window.broken=true);await remember.click()
  check('failed-save',await p.evaluate(()=>view.data.works[0].shareTags==='月台以北、借伞')&&!await remember.isDisabled())
  await p.evaluate(()=>window.broken=false)
  const links=q('.xp-album .xf-tick input').last()
  await links.check();check('opt-in-links',(await post.inputValue()).includes('https://'))
  const privateDraft=(await post.inputValue())+'\n手写的分享稿'
  await post.fill(privateDraft)
  await links.uncheck();check('opt-out-links',!(await post.inputValue()).includes('https://'))
  check('disclose-links',await undo.isVisible()&&(await undo.textContent()).includes('含原帖链接'))
  if(await undo.isVisible())await undo.click()
  check('restore-links',await links.isChecked()&&await post.inputValue()===privateDraft)
  await links.uncheck();check('links-off-again',!(await post.inputValue()).includes('https://'))
  await q('.xs-actions button').filter({hasText:'复制正文'}).click()
  check('copy',await p.evaluate(()=>window.copied===document.querySelector('[data-field=post]').value))
  await q('.xp-nav button').last().click();await q('.xp-nav button').last().click()
  check('photo-crop',await q('.xp-crop').isVisible()&&await q('.xp-crop input').isEnabled())
  await q('.xp-crop input').fill('2')
  await shot('photo')
  await q('.xp-nav button').first().click()
  check('no-crop-back',!await q('.xp-crop').isVisible())
  await q('.xp-nav button').last().click()
  check('crop-preserved',await q('.xp-crop input').inputValue()==='2')
  await q('.xp-crop button').click()
  check('crop-reset',await q('.xp-crop input').inputValue()==='1')
  await save.click()
  check('image-output',await p.evaluate(()=>writes.length===4&&writes.every(x=>x[0]===1080&&x[1]===1440&&x[2]>5000)))
  for(const tick of await ticks.all())await tick.uncheck()
  check('no-selection',await save.isDisabled()&&!await q('.xp-crop').isVisible()&&await post.inputValue()===''&&await q('.xs-actions button').filter({hasText:'复制正文'}).isDisabled())
  await open('zh',false,'missing')
  check('load-error',!await q('.xp-crop').isVisible()&&(await q('.xp-check').textContent()).includes('无法加载'))
  await open('zh',false,'notes');await shot('notes')
  await open('zh',true)
  check('annual',await ticks.count()===1&&!await q('.xp-crop').isVisible()&&await q('[data-field=year]').isVisible()&&!await remember.count())
  const year=q('[data-field=year]'),yr=await year.inputValue()
  await post.fill('冬日的月台');await year.selectOption({index:1});await ready()
  if(await undo.isVisible())await undo.click()
  check('restore-year',await year.inputValue()===yr&&(await post.inputValue())==='冬日的月台')
  await open('zh',true,'photo')
  check('annual-crop',await q('.xp-crop input').isEnabled()&&await q('.xp-crop').isVisible())
  await open('zh',false,'long')
  check('limit',await q('.xp-list input:checked').count()===10&&await ticks.count()===11)
  await ticks.last().click();check('reject-eleventh',!await ticks.last().isChecked())
  for(const [width,height,lang,config] of [[1080,875,'zh',''],[840,680,'en','photo'],[680,710,'zh-TW',''],[580,690,'en','long'],[390,760,'zh','photo'],[360,720,'en',''],[320,660,'ja',''],[960,780,'ar','long']]){
   await p.setViewportSize({width,height});await open(lang,false,config)
   const result=await p.evaluate(()=>{
    const root=document.querySelector('.xp-share .modal-content'),foot=root.querySelector('.xs-actions'),buttons=Array.from(foot.querySelectorAll('button:not([hidden])'))
    return {extra:root.scrollWidth-root.clientWidth,footBottom:Math.ceil(foot.getBoundingClientRect().bottom-innerHeight),shortest:Math.min(...buttons.map(x=>x.offsetHeight)),cut:buttons.some(x=>x.scrollWidth>x.clientWidth+1),stage:Math.round(root.querySelector('.xp-preview').getBoundingClientRect().width)}
   })
   r.sizes.push({width,lang,...result})
   if([1080,840,390].includes(width))await shot('width'+width)
  }
  r.undoPositions=[]
  for(const [width,height] of [[1080,875],[840,680],[680,710],[390,760],[320,640]]){
   await p.setViewportSize({width,height});await open('zh')
   const pos=()=>ticks.first().evaluate(el=>el.getBoundingClientRect().top)
   const initial=await pos()
   await post.fill('我的手写稿')
   const afterFocus=await pos()
   await ticks.last().evaluate(el=>el.addEventListener('pointerdown',()=>{window.clickY=el.getBoundingClientRect().top},{once:true}))
   await ticks.last().uncheck();await ready()
   const start=await p.evaluate(()=>window.clickY)
   const end=await ticks.last().evaluate(el=>el.getBoundingClientRect().top)
   const range=await p.evaluate(()=>{
    const rect=document.querySelector('.xp-restore button')?.getBoundingClientRect(),foot=document.querySelector('.xs-actions').getBoundingClientRect()
    return {top:rect?.top,bottom:rect?.bottom,footer:foot.top,hit:rect&&document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)?.tagName}
   })
   r.undoPositions.push({width,initial,afterFocus,start,end,...range})
   if(width===390)await shot('undo-small')
  }
  check('restore-visible',r.undoPositions.every(e=>e.top>0&&e.bottom<e.footer&&e.hit==='BUTTON'))
  check('no-selection-jump',r.undoPositions.every(e=>Math.abs(e.end-e.start)<2))
  check('layout',r.sizes.every(x=>x.extra<=1&&x.footBottom<=0&&x.shortest>=32&&!x.cut))
 }catch(err){r.errors.push(err.stack.slice(0,500))}
 finally{
  console.log(JSON.stringify(r));fs.writeFileSync('.build/share-'+mode+'.json',JSON.stringify(r,null,2))
  await b.close()
  if(r.errors.length||r.network.length||!before&&Object.values(r.checks).includes(false))process.exitCode=1
 }
})()