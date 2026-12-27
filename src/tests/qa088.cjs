// Synthetic desktop view regression. Microsoft Playwright Core (Apache-2.0) https://github.com/microsoft/playwright
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright-core')
require('./layout-qa.cjs')
;(async()=>{
 const b=await chromium.launch()
 try{
  const errors=[],requests=[]
  for(const lang of ['zh','en']){
   const p=await b.newPage({viewport:{width:480,height:800}})
   p.on('pageerror',e=>errors.push(e.message))
   await p.route('**/*',r=>{requests.push(r.request().url());return r.abort()})
   await p.setContent(fs.readFileSync('layout-qa.html','utf8'))
   const tests=await p.evaluate(async lang=>{
    flow.close();xsSetLanguage(lang)
    if(!crypto.randomUUID)crypto.randomUUID=()=>String(Math.random())
    const root=document.createElement('div')
    document.body.replaceChildren(root)
    root.setText=t=>root.textContent=t
    const base={version:1,works:[{id:'one',title:'Spring',review:'before',rating:7,items:[{id:'two',title:'Leaf',rating:9,review:'old'}]}]}
    let raw=JSON.stringify(base),fail=true,noLocal=false
    const store={},checks=[]
    const check=(v,name)=>{if(!v)throw Error(name);checks.push(name)}
    const adapter={exists:async()=>true,read:async()=>raw,write:async(f,s)=>{await new Promise(r=>setTimeout(r,150));if(fail)throw Error('readonly');raw=s}}
    const app={vault:{configDir:'.obsidian',adapter},loadLocalStorage:k=>store[k],saveLocalStorage:(k,v)=>{if(noLocal)throw Error('unavailable');store[k]=v}}
    const plugin={manifest:{id:'xinshangshenghua'},app,xsConfig:{folder:'Library',automatic:false},xsReadyToWrite:true}
    const open=async()=>{const v=new CardView({},plugin);v.app=app;v.contentEl=root;await v.onOpen();return v}
    const banner=()=>root.querySelector('.cv-app > .xs-save-warning')
    const edit=(s,sel='.cv-input')=>{const el=root.querySelector(sel);el.value=s;el.dispatchEvent(new Event('input'))}
    let v=await open()
    v.ui.navigate('one');edit('draft one')
    root.querySelector('.cv-return').click();await v.ui.flush()
    check(!banner().hidden&&banner().querySelector('textarea').value.includes('draft one'),'failed edit stays visible at home')
    check(banner().scrollWidth<=banner().clientWidth+1,'narrow notice fits')
    await v.onClose()
    v=await open()
    check(!banner().hidden&&banner().querySelector('textarea').value.includes('draft one')&&v.data.works[0].review==='before','reopen keeps both versions')
    const clear=banner().querySelector('.xs-draft-controls button:last-child');clear.click();clear.click()
    check(banner().hidden,'explicit discard')
    v.ui.navigate('one')
    root.querySelector('.pf-card').click()
    edit('fan draft','dialog .cv-input')
    await v.ui.flush()
    check(!root.querySelector('dialog .xs-save-warning').hidden&&banner().querySelector('textarea').value.includes('fan draft'),'fan draft shown inside card and homepage')
    fail=false;await v.ui.ready()
    check(banner().hidden&&JSON.parse(raw).works[0].items[0].review==='fan draft','retry writes and clears warning')
    await v.onClose();v=await open()
    check(banner().hidden,'successful edit not kept as a draft')
    v.ui.navigate('one');const next=JSON.parse(raw);next.works[0].rating=8;raw=JSON.stringify(next)
    edit('draft two');await v.ui.flush()
    check(JSON.parse(raw).works[0].rating===8,'no overwrite on conflict')
    await banner().querySelector('.xs-draft-controls button:last-child').onclick()
    check(v.data.works[0].rating===8&&banner().querySelector('textarea').value.includes('draft two'),'reload latest while retaining draft')
    v.ui.navigate('one');noLocal=true;fail=true;edit('copy by hand');await v.ui.flush()
    check(banner().querySelector('textarea').value.includes('copy by hand')&&/手动|复制|Copy/.test(banner().innerText),'manual copy if application storage is unavailable')
    await v.onClose()
    return checks
   },lang)
   console.log(lang,tests.length,tests.join(' | '));await p.close()
  }
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
