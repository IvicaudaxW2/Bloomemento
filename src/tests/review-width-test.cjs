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
    m.rows=['纸船与冬天的第一场雨','海边小屋','夏季列车'].map((title,i)=>({id:'s'+i,title,author:'@Example',work:'one',category:'小说',serial:'',selected:true,reason:'匹配《晚风》',url:'https://x.com/Example/status/12345678901234567'+(20+i)}))
    m.render()
  })

  const report={errors,widths:[],issues:[]}
  const sizes=[440,540,680,700,701,735,760,820,980,1360]
  for(const screen of sizes){
    await page.setViewportSize({width:screen,height:720})
    const narrowDialog=screen===1360
    await page.evaluate(v=>{mix.modalEl.style.width=v?'495px':''},narrowDialog)
    await page.waitForTimeout(190)
    const result=await page.evaluate(()=>{
      const row=document.querySelector('.xf-row')
      const get=s=>row.querySelector(s)
      const title=get('.xs-title-input input'),cs=getComputedStyle(title)
      const link=get('.xs-open-post'),area=get('.xf-main'),author=get('.xs-writer')
      const b=link.getBoundingClientRect(),a=area.getBoundingClientRect()
      const fields=[...row.querySelectorAll('input,select,a')]
      const width=e=>e.getBoundingClientRect().width
      const overlaps=fields.some((el,i)=>fields.slice(i+1).some(other=>{
        let r=el.getBoundingClientRect(),s=other.getBoundingClientRect()
        return Math.min(r.right,s.right)-Math.max(r.left,s.left)>1&&Math.min(r.bottom,s.bottom)-Math.max(r.top,s.top)>1
      }))
      return {viewport:innerWidth,dialog:Math.round(width(mix.modalEl)),inputBox:width(title),title:Math.max(0,Math.round(width(title)-parseFloat(cs.borderLeftWidth)-parseFloat(cs.borderRightWidth)-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight))),linkHidden:b.left<a.left-1||b.right>a.right+1||b.bottom>a.bottom+1,clipped:row.scrollWidth>row.clientWidth+1,overlaps,save:mix.save.offsetHeight>0,writerHeight:author.offsetHeight}
    })
    report.widths.push(result)
    if(result.title<112||result.linkHidden||result.clipped||result.overlaps||!result.save)report.issues.push(screen)
    if(screen===1360||screen===701||screen===540)await page.screenshot({path:'.build/review-width-'+screen+'-'+mode+'.png',animations:'disabled'})
  }
  await page.locator('.xs-title-input input').first().fill('借伞')
  await page.locator('.xf-row input[type=checkbox]').last().uncheck()
  await page.locator('.xf-row .xs-status select').first().selectOption('视频')
  report.usable=await page.evaluate(()=>mix.rows[0].title==='借伞'&&mix.rows[0].category==='视频'&&mix.rows[2].selected===false&&mix.save.textContent.includes('2'))
  fs.writeFileSync('.build/review-width-'+mode+'.json',JSON.stringify(report,null,2))
  console.log(report.issues,report.usable,report.widths.map(x=>[x.viewport,x.dialog,x.inputBox,x.title,x.linkHidden]))
  assert(!report.issues.length&&report.usable&&!errors.length)
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
