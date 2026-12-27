// Local synthetic regression. Microsoft Playwright (Apache-2.0) https://github.com/microsoft/playwright
// Obsidian API https://github.com/obsidianmd/obsidian-api • No accounts, external requests or vault writes.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright-core')
require('./layout-qa.cjs')
;(async()=>{
 const b=await chromium.launch()
 try{
  const c=await b.newContext({offline:true,viewport:{width:850,height:620}})
  const p=await c.newPage(),errors=[]
  const markup=fs.readFileSync('layout-qa.html','utf8')
  await c.route('**/*',r=>{
   const url=r.request().url()
   if(url==='https://x.com/demo/likes')return r.fulfill({contentType:'text/html',body:'<main style="height:380px;overflow:auto"></main>'})
   if(url==='https://fixture.invalid/')return r.fulfill({contentType:'text/html',body:markup})
   errors.push(url);return r.abort()
  })
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto('https://fixture.invalid/#dom')
  assert.deepEqual(errors,[])
  assert.match(await p.locator('pre').innerText({timeout:2200}),/20 篇 \+ 20 条章节链接 → 20 篇/)
  console.log('PASS Bilibili, Xiaohongshu, LOFTER, AO3 incl. 20 works')
  const g=await c.newPage()
  await g.goto('https://x.com/demo/likes')
  await g.evaluate(()=>{
   const pane=document.querySelector('main')
   window.more=(from,count)=>{for(let i=from;i<from+count;i++){
    const a=document.createElement('article')
    a.style.height='135px'
    a.innerHTML='<a href="https://x.com/testing/status/'+(10000+i)+'">view</a><div data-testid="tweetText">#MoonField '+i+'</div><button data-testid="unlike">Liked</button>'
    pane.append(a)
   }}
   more(0,12)
  })
  const scroll=()=>g.locator('main').evaluate(el=>el.scrollTop)
  await p.exposeFunction('playGuest',s=>g.evaluate(s))
  const run=async manual=>p.evaluate(async manual=>{
   const cache=window.cache??=new Map()
   let rounds=0
   const message=await xsScrollRun({getURL:()=>'https://x.com/demo/likes',executeJavaScript:s=>window.playGuest(s)},cache,200,()=>rounds<1,()=>{},async()=>rounds++,manual)
   return {size:cache.size,message}
  },manual)
  const a=await run(true),r=await run(true)
  assert(a.size>0&&a.size<12&&a.size===r.size,JSON.stringify([a,r]));assert.equal(await scroll(),0)
  await g.locator('main').evaluate(el=>el.scrollTop=370)
  const next=await run(true);assert(next.size>a.size);assert.equal(await scroll(),370)
  const auto=await run(false)
  assert.equal(auto.size,12);assert(await scroll()>370)
  await g.evaluate(()=>more(10,6))
  const extra=await run(false);assert.equal(extra.size,16)
  await g.evaluate(()=>document.body.insertAdjacentHTML('afterbegin','<button>Retry</button>'))
  const prev=await scroll(),stop=await run(false)
  assert.equal(await scroll(),prev);assert.match(stop.message,/重试/)
  console.log('PASS X manual, nested auto scroll, deduplication, appended records, retry stops',a.size,next.size,auto.size,extra.size)
  await p.goto('https://fixture.invalid/')
  const status=await p.evaluate(async()=>{
    flow.close();xsAllowed=false;xsSetLanguage('zh')
    const root=document.createElement('div');document.body.append(root)
    const p={manifest:{id:'xinshangshenghua'},app:{workspace:{getLeavesOfType:()=>[]},vault:{configDir:'.obsidian',adapter:{getBasePath:()=>'/Demo',exists:async()=>false}}},addSettingTab:t=>window.tab=t}
    ob.PluginSettingTab=class{constructor(){this.containerEl=root}}
    xsSettings(p,()=>{});tab.display()
    const oldUI=root.textContent.includes('备份与恢复')&&root.textContent.includes('PicGo')
    const definitions=tab.getSettingDefinitions?.()||[]
    const names=definitions.map(x=>x.name)
    root.replaceChildren()
    const cleanup=definitions.map(x=>{
     const row=element(root,'section','setting-item'),control=element(row,'div','setting-item-control')
     return x.render({settingEl:row,controlEl:control})
    })
    const modern=!!root.querySelector('select')&&!!root.querySelector('.xs-backups')&&root.textContent.includes('PicGo')&&root.textContent.includes('账号安全')
    const press=async text=>{
     const action=[...root.querySelectorAll('button')].find(x=>x.textContent.trim()===text)
     if(!action)throw Error('Missing button '+text)
     await action.onclick()
    }
    const checks=[]
    xsOwner=p;p.app.saveLocalStorage=()=>{}
    xsCheckLocation=async()=>{}
    xsWithShelf=async(_,fn)=>fn()
    xsMoveShelf=async(plugin,folder)=>{plugin.xsConfig={folder};return locations(plugin).index}
    await Promise.resolve();const field=root.querySelector('.xs-storage-folder')
    field.value='TestFolder'
    await press('迁移目录');await press('确认迁移')
    if(!root.textContent.includes('TestFolder/collection.json'))checks.push('storage')
    const box=root.querySelector('.xs-storage-folder')
    xsDecisionSet(true)
    if(![...root.querySelectorAll('button')].some(b=>b.textContent==='关闭联网')||root.querySelector('.xs-storage-folder')!==box)checks.push('network')
    const language=root.querySelector('select')
    language.value='en';language.onchange()
    if(!root.textContent.includes('Export collection'))checks.push('language')
    xsSetLanguage('zh')
    const other=element(document.body,'iframe').contentDocument
    const pane=element(other.body,'div','workspace-leaf-content')
    pane.dataset.type='file-explorer'
    const folder=element(pane,'div','nav-folder')
    element(folder,'div','nav-folder-title').dataset.path='demo'
    const workspace={getLeavesOfType:()=>[{view:{containerEl:pane}}]}
    setFolderVisibility(true,'demo',workspace)
    if(!folder.classList.contains('xs-legacy-folder'))checks.push('explorer')
    setFolderVisibility(false)
    if(folder.classList.contains('xs-legacy-folder'))checks.push('unhide')
    if(checks.length)throw Error('Cross-window checks '+checks.join(','))
    cleanup.forEach(f=>f())
    if(!modern||p.xsRefreshAccess||root.querySelector('.xf-preferences'))throw Error('Settings definitions failed')
    if(typeof xsOpenBackup!=='function')return {oldUI,names,backup:false}
    xsOpenBackup(p)
    const backup=!!document.querySelector('.modal .xs-backups')
    const iframe=document.createElement('iframe');document.body.append(iframe)
    const target=iframe.contentDocument.body
    const node=element(target,'button')
    return {oldUI,names,backup,owner:node instanceof iframe.contentWindow.HTMLButtonElement}
  })
  assert(status.oldUI&&status.names.some(n=>n.includes('备份'))&&status.backup&&status.owner,JSON.stringify(status))
  assert.deepEqual(errors,[])
  await p.setViewportSize({width:850,height:920})
  await p.locator('.modal').last().screenshot({path:'.build/backup-dialog.png'})
  console.log('PASS native and legacy settings, migration path, network status, language, explorer visibility, backup modal, popout, offline')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,600));process.exitCode=1})

