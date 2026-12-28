// Offline synthetic host. Playwright Core (Microsoft, Apache-2.0) https://github.com/microsoft/playwright
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright-core')
require('./layout-qa.cjs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
 try{
  const p=await b.newPage({viewport:{width:1080,height:940}})
  const failures=[]
  p.on('pageerror',e=>failures.push(e.message))
  await p.route('**/*',r=>{failures.push(r.request().url());return r.abort()})
  await p.setContent(fs.readFileSync('layout-qa.html','utf8').replace('Notice:class{}','Notice:class{constructor(message){window.lastCoverNotice=message}}').replace('img-src data:;','img-src data: blob:;'))
  const results=await p.evaluate(async()=>{
   flow.close();xsAllowed=true;xsDecision=true
   if(!crypto.randomUUID)crypto.randomUUID=()=>String(Math.random())
   const results=[]
   const pixel=Uint8Array.from(atob('R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs='),x=>x.charCodeAt(0))
   xsCoverPhoto=async()=>({bytes:pixel,ext:'gif'})
   for(const code of Object.keys(xsLanguageNames)){
    xsSetLanguage(code)
    const messages=[],errors=[]
    const check=(ok,what)=>{if(!ok)errors.push(what)}
    const view={...testView,app:{},loc:{privatePics:'covers'},data:{version:1,works:[]},async storePicture(){return 'demo.gif'}}
    xsCoverPrefs.set(view.app,{maze:false,also:false,token:''})
    for(const n of [1,2]){
     view.data.works.push({id:String(n),medium:'影视',title:'Night '+n,items:[],review:''})
     const dialog=new XSCoverBatch(view);dialog.open()
     const root=dialog.contentEl,run=root.querySelector('.sm-bar button')
     root.querySelector('[data-check=shortmew-batch]').click()
     let progress=''
     const find=async(name,q,wrap)=>{
      progress=wrap.querySelector('.sm-note').textContent
      check(name==='短喵','source id')
      return {rows:Array.from({length:n},(_,i)=>({source:name,title:q,url:'https://example.org/'+i}))}
     }
     xsCoverFetch=find
     await run.onclick()
     const note=root.querySelector('.sc-row .sm-note').textContent
     const status=root.querySelector('.sm-bar .sm-note').textContent
     const brand=code.startsWith('zh')?'短喵':'ShortMew'
     const tooltip=root.querySelector('.sm-cover')?.title||''
     check(tooltip.endsWith(brand)&&progress.includes(brand),'source name')
     check(root.querySelectorAll('.sm-cover').length===n*n,'tiles')
     check(note.includes(String(n))&&status.includes(String(n)),'counts')
     if(code==='en'||code==='en-GB'){
      check(note.startsWith(n===1?'1 match ·':'2 matches ·'),'matches')
      check(status.startsWith(n===1?'Checked 1 work.':'Checked 2 works.'),'works')
     }
     messages.push(progress,note,status,tooltip,root.innerText)
     if(n===1){
      for(const mode of ['partial','offline']){
       xsCoverFetch=async()=>{if(mode==='offline')throw Error('offline');return {rows:[],partial:true}}
       await run.onclick()
       const err=root.querySelector('.sc-row .sm-note').textContent
       check(err.includes(brand),'error source')
       messages.push(err)
      }
     }
     xsCoverFetch=find
     await run.onclick()
     for(const item of root.querySelectorAll('.sc-item'))item.querySelector('.sm-cover').click()
     window.lastCoverNotice=''
     await root.querySelector('.xs-actions .mod-cta').onclick()
     check(window.lastCoverNotice.includes(String(n)),'saved')
     if(code==='en'||code==='en-GB')check(window.lastCoverNotice===(n===1?'Added 1 cover':'Added 2 covers'),'covers')
     messages.push(window.lastCoverNotice)
     if(!dialog.closed)dialog.close()
    }
    const form=new OriginalForm(view,null);form.open()
    const root=form.contentEl
    const medium=root.querySelector('[data-field=medium]')
    medium.value='影视';medium.dispatchEvent(new Event('change',{bubbles:true}))
    root.querySelector('[data-check=shortmew-single]').click()
    root.querySelector('[data-field=original]').value='Northbound'
    xsCoverFetch=async(name,q)=>({rows:[{source:name,title:q,url:'https://example.org/demo'}],more:true})
    await root.querySelector('.sm-bar button').onclick()
    const box=root.querySelector('.sm-box')
    messages.push(box.innerText)
    check(box.querySelector('.sc-link').textContent.includes(code.startsWith('zh')?'短喵':'ShortMew'),'link')
    box.querySelector('.sm-cover').click()
    const picked=box.querySelector('.sc-row .sm-note').textContent
    check(picked.includes(code.startsWith('zh')?'短喵':'ShortMew')&&!picked.includes('{source}'),'selection')
    messages.push(picked)
    form.close()
    const all=messages.join('\n')
    check(!/\b1 (matches|works|covers)\b/.test(all),'plural')
    if(!code.startsWith('zh'))check(!all.includes('短喵'),'untranslated source')
    if(!['zh','zh-TW','ja'].includes(code))check(!/[\u4e00-\u9fff]/u.test(all),'Chinese UI')
    results.push({code,errors,sample:messages.slice(0,3)})
   }
   return results
  })
  const failed=results.filter(r=>r.errors.length)
  console.log('Locales:',results.length,'failed:',failed.length,'English:',results.find(r=>r.code==='en'))
  if(failed.length)console.log(failed.slice(0,3))
  assert.equal(failed.length,0)
  assert.deepEqual(failures,[])
 }finally{await b.close()}
})()
