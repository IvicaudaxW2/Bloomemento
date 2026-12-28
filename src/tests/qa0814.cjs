// Local synthetic fixtures in the plugin’s simulated Obsidian host.
// Microsoft Playwright Core (Apache-2.0) https://github.com/microsoft/playwright
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright-core')
require('./layout-qa.cjs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
 try{
  const p=await b.newPage({viewport:{width:980,height:850},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  await p.route('**/*',r=>{errors.push('unexpected network');return r.abort()})
  await p.setContent(fs.readFileSync('layout-qa.html','utf8'))
  const checks=await p.evaluate(async()=>{
    flow.close();xsAllowed=true;xsDecision=true;xsSetLanguage('zh')
    if(!crypto.randomUUID)crypto.randomUUID=()=>String(Math.random())
    const pass={},calls=[]
    let resume,signal
    xsCoverFetch=async(name,q,wrap,s,secret,start,medium)=>{
      calls.push([name,q,secret,medium])
      if(q==='等等'){signal=s;await new Promise(r=>resume=r)}
      return {rows:[]}
    }
    const files=['旧','新'].map((basename,i)=>({basename,path:base+'/'+basename+'.md',stat:{mtime:i}}))
    const oldShelf=new Shelf({vault:{getMarkdownFiles:()=>files},metadataCache:{getFileCache:f=>({frontmatter:f===files[0]?{'二创作者':'旧署名'}:{'创作者':'新署名'}})}})
    oldShelf.open()
    const find=oldShelf.contentEl.querySelector('input')
    find.value='旧署名';find.oninput()
    pass.oldByline=oldShelf.contentEl.querySelectorAll('.xs-item').length===1&&oldShelf.contentEl.textContent.includes('旧署名')
    find.value='新署名';find.oninput()
    pass.newByline=oldShelf.contentEl.querySelectorAll('.xs-item').length===1&&oldShelf.contentEl.textContent.includes('新署名')
    oldShelf.close()
    try{await xsCoverPhoto({bytes:new Uint8Array(4194305)})}catch(err){pass.limit=err.message==='size'}
    const v={...testView,app:{},data:{version:1,works:[]}}
    xsCoverPrefs.set(v.app,{maze:true,also:true,token:'synthetic'})
    const m=new OriginalForm(v,null);m.open()
    const f=k=>m.contentEl.querySelector('[data-field='+k+']')
    const label=k=>f(k).parentElement.querySelector('span').textContent
    const change=k=>{f('medium').value=k;f('medium').dispatchEvent(new Event('change',{bubbles:true}))}
    const btn=t=>[...m.contentEl.querySelectorAll('button')].find(x=>x.textContent===t)
    const cases=[['影视','片名','编剧','原作作者 / 出品公司'],['小说','书名','作者','出版社 / 连载平台'],['漫画','漫画名','原作 / 脚本','作画'],['动画','动画名','原作 / 原案','动画制作公司'],['游戏','游戏名','开发商 / 制作团队','发行商'],['广播剧','剧名','原著作者','制作组 / 出品方'],['其他','原作名','原作创作者','所属团队 / 机构'],['','原作名','原作创作者','所属团队 / 机构']]
    f('original').value='标题';f('writer').value='旧值';f('edition').value='第七卷';f('aliases').value='不查询'
    for(const [k,name,who,what] of cases){
     change(k)
     pass['type '+k]=label('original')===name&&label('writer')===who&&label('credit')===what&&m.contentEl.querySelector('[data-check=shortmew-single]').closest('.sc-options').hidden===(k!=='影视')&&f('writer').value==='旧值'&&f('edition').value==='第七卷'
     if(xsBgmTypes.has(k))await btn('用 Bangumi 搜封面').onclick()
    }
    pass.onlyBgm=calls.length===5&&calls.every(([a,q,token])=>a==='Bangumi'&&q==='标题'&&!token)
    change('漫画');f('original').value='等等'
    const loading=btn('用 Bangumi 搜封面').onclick()
    change('影视');pass.aborted=signal.aborted;resume();await loading
    pass.stale=!m.contentEl.querySelector('.sc-row .sm-note').textContent
    m.close()
    const batch=new XSCoverBatch({...v,data:{works:[{id:'one',title:'一',medium:'动画',items:[]},{id:'two',title:'二',medium:'其他',items:[]}]}})
    batch.open()
    pass.batch=batch.contentEl.querySelector('.sc-explainer').textContent.includes('Bangumi')&&batch.contentEl.querySelectorAll('.sc-row').length===1&&batch.contentEl.textContent.includes('跳过')
    batch.close()
    const row={type:1,id:204,name:'test',platform:'漫画',images:{common:'https://lain.bgm.tv/pic/cover/c/aa/bb/204.jpg'}}
    const raw={data:[row,{...row,images:{common:'https://example.com/a.png'}}]}
    pass.images=xsBgmRows(raw,'小说').length===0&&xsBgmRows(raw,'漫画').length===1&&xsBgmRows({data:[{...row,type:3}]},'广播剧')[0].manualOnly
    const one=(id,addedAt,opts={})=>({id,title:id,addedAt,author:'作者甲',platform:'AO3',category:'小说',...opts})
    const a=one('a','2026-03-01T22:00:00',{rating:10,review:'点评'})
    const d={version:1,works:[{id:'one',title:'书',addedAt:'2026-03-01',medium:'小说',items:[a,one('b','2026-03-01'),one('c','2026-03-01',{author:'Anonymous'}),one('d','2025-12-31'),one('e','2026-02-31'),one('f',undefined),one('trash','2026-03-01')]},{id:'two',title:'画',medium:'漫画',items:[one('g','2026-03-01',{platform:'B站'})]},{id:'hidden',title:'已删除',items:[one('h','2026-03-01')]}],removed:[{parent:'one',ids:['trash']},{parent:null,ids:['hidden']}]}
    const before=JSON.stringify(d),r=xsYearData(d,2026)
    pass.dates=r.newTitles===1&&r.unknown===2&&r.rows.length===4&&r.days[0].n===4&&r.months[2].length===4&&xsYearData(d,2025).rows.length===1
    pass.creators=r.artists.length===2&&r.artists[0].n===2
    pass.review=r.works[0].n===3&&r.reviews.length===1&&r.stars.length===1
    window.annual=new XSYearbook({...v,data:d});annual.open()
    const root=annual.contentEl,year=root.querySelector('select')
    year.value='2026';year.dispatchEvent(new Event('change'))
    const tap=(q,i)=>root.querySelectorAll(q)[i].click()
    pass.single=root.querySelectorAll('.by-stem').length===2
    tap('.by-stem',1);pass.story=root.querySelector('.by-story').textContent.includes('《画》')
    tap('.by-modes .by-month-mode',0);pass.monthly=root.querySelectorAll('.by-stem').length===12
    tap('.by-bar .by-tab',3);pass.quote=root.querySelector('.by-quote').textContent==='点评'
    year.value='2025';year.dispatchEvent(new Event('change'))
    pass.changeYear=root.querySelector('h3').textContent.includes('1 件')&&before===JSON.stringify(d)
    return pass
  })
  for(const [key,val] of Object.entries(checks))assert.ok(val,key)
  for(const width of [360,565,1080]){
   await p.setViewportSize({width,height:700})
   for(let i=0;i<4;i++){
    await p.locator('.bm-year .by-bar .by-tab').nth(i).evaluate(b=>b.click())
    assert.ok(await p.locator('.bm-year .by-body').evaluate(el=>el.scrollWidth<=el.clientWidth+1),width+' chapter '+i)
   }
  }
  assert.deepEqual(errors,[])
  console.log('PASS',Object.keys(checks).length,'medium, cover and year checks, 4 chapters × 3 widths, no network')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})