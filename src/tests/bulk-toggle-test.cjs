// Offline fixture with synthetic cards, virtual storage, and no shell launches.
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
  await page.addScriptTag({content:'(()=>{\n'+body('import-ui.js')+'\nwindow.reassignProbe=xsReassign;window.ImportProbe=LikeFlow})()'})
  await page.addStyleTag({content:read('src/styles/finishing.css')})
  const mode=process.argv[2]||'manual'
  await page.evaluate(()=>{
    flow.close();xsSetLanguage('zh')
    if(!crypto.randomUUID)crypto.randomUUID=()=>String(++window.seed).padStart(36,'0')
    window.seed=20
    const view={...testView,app:{},loc:{demo:false},data:{version:1,works:[{id:'one',title:'晚风',items:[],review:''},{id:'two',title:'余雪',items:[],review:''}]},applyData:async value=>view.data=value}
    const m=window.mix=new window.ImportProbe(view);m.open();m.stage('review');m.summary='离线测试'
    m.rows=['纸船','海边小屋','夏季列车'].map((title,i)=>({id:'s'+i,title,author:'@Example',work:'one',category:'小说',serial:'',selected:true,reason:'匹配《晚风》',url:'https://x.com/Example/status/12345678901234567'+(20+i)}))
    m.render()
  })
  const box=page.locator('.xf-row input[type=checkbox]'),all=page.locator('.xf-bulk button').first(),save=page.locator('.xf-foot .mod-cta')
  const state=async()=>[await all.innerText(),await page.locator('.xf-row input:checked').count(),await save.innerText(),await save.isDisabled()]
  const result={start:await state()}
  await box.nth(1).uncheck()
  result.partial=await state()
  await page.mouse.move(8,5);await page.waitForTimeout(330)
  await page.screenshot({path:'.build/bulk-'+mode+'.png',animations:'disabled'})
  await all.click();result.reselect=await state()
  await all.click();result.none=await state()
  await all.click();await box.nth(1).uncheck()
  const row=page.locator('.xf-row').nth(1)
  await row.locator('.bm-import-dest select').first().selectOption('two')
  await row.locator('.xs-status select').first().selectOption('视频')
  result.afterEdit=await state()
  await save.click()
  await page.waitForTimeout(230)
  result.saved=await page.evaluate(()=>mix.view.data.works.map(w=>w.items.map(p=>p.title)))
  result.left=await page.evaluate(()=>mix.rows.map(r=>[r.title,r.work,r.category,r.selected]))
  result.reassigned=await page.evaluate(()=>{
    const raw=['31','32','33','34'].map(n=>({url:'https://x.com/Example/status/12345678901234567'+n,title:'冬日信件 '+n}))
    const rows=deriveRows(raw,mix.view.data).rows
    rows[0].touched=true;rows[0].selected=false
    rows[1].touched=true;rows[1].selected=true
    rows[2].selected=false;rows[2].category='小说'
    rows[3].selected=false;rows[3].category=''
    reassignProbe(rows,raw,mix.view.data,'two',new Set(rows.map(r=>r.id)))
    const changed=rows.map(r=>[r.work,r.selected])
    mix.rows=[{...rows[2],work:'',category:'小说',title:'夕阳',selected:false,manual:false,touched:false}]
    mix.render()
    return changed
  })
  await page.locator('.bm-import-dest select').first().selectOption('one')
  result.untouched=await state()
  await all.click()
  await page.locator('.xs-status select').first().selectOption('视频')
  result.afterNone=await state()
  result.errors=errors
  console.log(JSON.stringify(result))
  fs.writeFileSync('.build/bulk-'+mode+'.json',JSON.stringify(result,null,2))
  assert.equal(result.partial[0],'全选')
  assert.equal(result.partial[1],2)
  assert.equal(result.reselect[0],'取消全选')
  assert.equal(result.reselect[1],3)
  assert(result.none[3])
  assert.equal(result.afterEdit[1],2)
  assert.deepEqual(result.saved,[['纸船','夏季列车'],[]])
  assert.deepEqual(result.left,[['海边小屋','two','视频',false]])
  assert.deepEqual(result.reassigned,[['two',false],['two',true],['two',true],['two',false]])
  assert.equal(result.untouched[0],'取消全选')
  assert.equal(result.untouched[1],1)
  assert.deepEqual(result.afterNone,['全选',0,'存入所选 0 篇',true])
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
