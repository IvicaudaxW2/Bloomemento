// Synthetic loading, offline and language checks. Microsoft Playwright (Apache-2.0), see SOURCES.md.
const fs=require('node:fs'),{chromium}=require('playwright-core')
require('./layout-qa.cjs')
;(async()=>{
 const b=await chromium.launch()
 try{
 const errors=[],external=[]
 const markup=fs.readFileSync('layout-qa.html','utf8')
 const locales=Object.keys(require('node:vm').runInNewContext(['locale-data.js','locale.js','languages.js','pages.js'].map(f=>require('../build/source-graph.cjs').body(f)).join('\n')+'\n;xsLanguageNames'))
 if(locales.length!==54)throw Error('wrong locale count '+locales.length)
 for(const lang of locales)for(const width of [1150,480]){
 const p=await b.newPage({viewport:{width,height:800},colorScheme:width===480?'dark':'light'})
 await p.route('**/*',r=>{external.push(r.request().url());return r.abort()})
 p.on('pageerror',e=>errors.push(e.message))
 await p.setContent(markup)
 await p.evaluate(({lang,width})=>{
   flow.close()
   if(!crypto.randomUUID)crypto.randomUUID=()=>String(Math.random())
   if(width===480)document.body.classList.add('theme-dark')
   const store={}
   const plugin={manifest:{id:'xinshangshenghua'},app:{loadLocalStorage:k=>store[k],saveLocalStorage:(k,v)=>store[k]=v,workspace:{getLeavesOfType:()=>[]},vault:{configDir:'.obsidian',adapter:{getBasePath:()=>'/Demo',exists:async()=>false}}},register:cb=>window.stopPlugin=cb}
   window.qa={store,plugin,check:(v,m)=>{if(!v)throw Error(m)}}
   ob.getLanguage=()=>lang
   xsBoot(plugin)
   qa.check(!xsAllowed&&xsDecision===null&&xsLang===lang,'initial state')
   if(xsCoreLocales[lang])qa.check(xsCoreLocales[lang].split('|').length===xsCoreLabels.length+1&&xsPageLabels[lang].split('|').length===xsPageKeys.length&&[...xsCoreLabels,...xsPageKeys].every(s=>xsStrings[lang][s]?.trim()),'missing translation '+lang)
   qa.a=xsAccess()
   qa.check(qa.a===xsAccess(),'duplicate prompt')
 },{lang,width})
 const fits=async name=>{
   const overflow=await p.evaluate(()=>Array.from(document.querySelectorAll('.modal-content,.xs-storage,body')).filter(e=>e.scrollWidth>e.clientWidth+3).map(e=>[e.className,e.scrollWidth,e.clientWidth]))
   if(overflow.length)errors.push([name,lang,width,overflow])
 }
 await fits('consent')
 if(width>600&&lang==='zh')await p.screenshot({path:'preview-access.png'})
 await p.evaluate(async lang=>{
   const {check,store,plugin}=qa
   xsPrompt.contentEl.querySelector('button').click()
   check(!await qa.a&&!xsAllowed&&xsDecision===false&&store[xsPrefsKey].network===false,'offline')
   check(!await xsAccess()&&!xsPrompt,'remember denial')
   let blocked=false
   try{await xsCoverGet('https://api.tvmaze.com/search/shows?q=demo',new AbortController().signal)}catch(e){blocked=e.message==='offline'}
   check(blocked,'cover guard')
   const grant=xsAccess(true)
   xsPrompt.contentEl.querySelector('button.mod-cta').click()
   check(await grant&&xsAllowed&&store[xsPrefsKey].network===true,'consent')
   let n=0
   xsGuardConnection({once(){},destroy(){n++}})
   xsDecisionSet(false)
   check(!xsAllowed&&n===1,'revoke')
   xsSetLanguage(lang);xsRemember();stopPlugin();xsBoot(plugin)
   check(xsLang===lang&&xsDecision===false,'restore')
   const root=document.createElement('main')
   root.style='max-width:660px;margin:36px auto;padding:24px;color:#23483e;background:#fff;border-radius:16px'
   document.body.append(root)
   ob.PluginSettingTab=class{constructor(){this.containerEl=root}}
   plugin.addSettingTab=t=>t.display()
   xsSettings(plugin,()=>{})
   await root.querySelector('img').decode()
   check(root.textContent.includes('/Demo/.obsidian/plugins/xinshangshenghua/data.json')&&root.textContent.includes('/covers')&&root.querySelector('img').naturalWidth>0,'paths/credits')
   const loc=locations(plugin),folder={name:'封面',path:'demo/封面',children:[{name:'a.jpg'}]},file={name:'a.jpg',parent:folder},old={works:[{cover:'a.jpg',items:[]}]}
   xsLegacyCovers(loc,{getFiles:()=>[file]},old);check(locatePhoto(loc,'a.jpg')==='demo/封面/a.jpg','legacy cover')
   const conflict=locations(plugin);xsLegacyCovers(conflict,{getFiles:()=>[file,{...file,parent:{...folder,path:'other/封面'}}]},old);check(!conflict.legacyFolder,'ambiguous')
   qa.root=root
 },lang)
 await fits('settings')
 if(width>600&&['en','zh'].includes(lang))await p.screenshot({path:'preview-'+lang+'.png',fullPage:true})
 await p.evaluate(()=>{
   qa.root.remove()
   qa.modal=new LikeFlow(testView);qa.modal.open()
   const arrow=qa.modal.contentEl.querySelector('.xin-arrow')
   const rtl=['ar','fa','he','ur'].includes(xsLang)
   qa.check((new DOMMatrix(getComputedStyle(arrow).transform).a<0)===rtl,'import direction '+xsLang)
 })
 await fits('imports')
 if(width>600&&['en','zh','ja','ko','fr','ar'].includes(lang))await p.screenshot({path:'import-'+lang+'.png'})
 await p.evaluate(()=>{
   qa.modal.close()
   const root=document.createElement('div')
   document.body.append(root)
   const card={id:'c',title:'视频',author:'删除',category:'视频',platform:'X',url:'https://x.com/demo/status/123',review:'保存',rating:8}
   const w={id:'demo',title:'删除',review:'视频',rating:9,items:[card]}
   const ui=shelfUI(root,{version:1,works:[w]},()=>'',async()=>{}, {})
   ui.reveal(w)
   qa.check(root.innerText.includes('视频')&&root.innerText.includes('删除')&&card.author==='删除'&&card.category==='视频','user strings')
   qa.check(root.innerText.includes(xt('管理')),'management')
   ui.close()
   const modal=new CardAdd({...testView,data:{version:1,works:[w]}},w);modal.open()
   const field=id=>modal.contentEl.querySelector('[data-field='+id+']')
   qa.check(field('kind').options[0].textContent===xt('视频')&&field('kind').options[0].value==='视频'&&field('work').selectedOptions[0].textContent==='删除','stable values')
   modal.close()
   const original=new OriginalForm({...testView,data:{version:1,works:[w]}},null,w);original.open()
   qa.check(original.contentEl.innerText.includes(xt('英文名')),'original form')
   original.close()
   stopPlugin()
   xsBoot({...qa.plugin,app:{...qa.plugin.app,loadLocalStorage:()=>null}})
   qa.check(!xsAllowed&&xsDecision===null,'isolation')
 })
 await p.close()
 }
 if(errors.length||external.length)throw Error(JSON.stringify({errors,external}))
 console.log('PASS 54 locales x 2 widths · consent, offline, storage, credits, import, literal titles, no requests')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
