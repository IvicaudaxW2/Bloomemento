// Synthetic host based on layout-qa.cjs. Microsoft Playwright Core (Apache-2.0) https://github.com/microsoft/playwright
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright-core')
require('./layout-qa.cjs')
;(async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage({viewport:{width:980,height:850}})
  const external=[],errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',r=>{external.push(r.request().url());return r.abort()})
  await p.setContent(fs.readFileSync('layout-qa.html','utf8'))
  const results=await p.evaluate(async()=>{
    flow.close();xsAllowed=true;xsDecision=true;xsSetLanguage('zh')
    if(!crypto.randomUUID)crypto.randomUUID=()=>String(Math.random())
    const wait=n=>new Promise(r=>setTimeout(r,n))
    const checks={},calls=[]
    xsCoverFetch=async(name,q)=>{calls.push(name);return {rows:[],more:false}}
    const app=testView.app||{},view={...testView,app,loc:{privatePics:'covers'},data:{version:1,works:[{id:'one',medium:'影视',title:'月台',englishTitle:'Night',items:[],review:''}]},async applyData(v,after){this.data=v;after?.()}}
    const btn=(m,s)=>[...m.contentEl.querySelectorAll('button')].find(x=>x.textContent.trim()===s)
    xsCoverPrefs.set(app,{mew:true,maze:true,also:true,token:'synthetic'})
    const batch=new XSCoverBatch(view);batch.open()
    await btn(batch,'开始搜索').onclick()
    checks.batch=!calls.includes('短喵')&&calls.includes('TVmaze')&&calls.includes('TMDB')&&!batch.contentEl.textContent.includes('短喵')
    batch.close();calls.length=0
    const edit=new OriginalForm(view,null,view.data.works[0]);edit.open()
    const title=edit.contentEl.querySelector('[data-field=original]')
    title.value='月台以北';title.dispatchEvent(new Event('input',{bubbles:true}))
    await wait(1280)
    checks.auto=!calls.includes('短喵')&&calls.includes('TVmaze');calls.length=0
    const m=btn(edit,'手动搜短喵')
    if(m){m.click();await wait(60)}
    checks.manual=calls.join(',')==='短喵';calls.length=0
    btn(edit,'搜索封面').click();await wait(50)
    checks.other=calls.includes('TVmaze')&&!calls.includes('短喵')
    calls.length=0
    await xsCoverFind({medium:'影视',title:'#月台',englishTitle:'Night'},{manualMew:true},null,new AbortController().signal,()=>{},()=>{})
    checks.oneTitle=!calls.length
    edit.close()
    const hosts=['demo-123.cos.ap-demo.myqcloud.com','demo.oss-cn-hangzhou.aliyuncs.com','raw.githubusercontent.com','i.imgur.com','demo.upaiyun.com','demo.qiniucdn.com','pub-abc.r2.dev']
    const accepts=h=>{try{return xsCloud({cosHost:h,picPort:36677}).host===h}catch{return false}}
    checks.domains=hosts.every(accepts)
    checks.exact=hosts.every(h=>!cosURL('https://'+h+'/sample.png','other.upaiyun.com'))
    checks.noPrivate=['localhost','127.0.0.1','x.invalid','i.imgur.com.attacker.test','i.imgur.com/foo','i.imgur.com:443','http://i.imgur.com'].every(h=>!accepts(h))
    checks.cos=!!cosURL('http://'+hosts[0]+'/old.webp')&&!cosURL('https://i.imgur.com/p.png?token=demo')
    checks.https=!cosURL('http://i.imgur.com/p.png')
    let modal=new CloudPanel(view);modal.open()
    const f=k=>modal.contentEl.querySelector('[data-field='+k+']')
    const host=f('cosHost'),toggle=modal.contentEl.querySelectorAll('input[type=checkbox]')[1]
    toggle.click();host.value=hosts[1];host.dispatchEvent(new Event('input'))
    const save=btn(modal,'保存设置')
    await save.onclick()
    const consent=modal.contentEl.querySelector('[data-check=confirm-target]')
    checks.noImplicit=!!consent&&!view.approvedCloud&&!view.data.useCos
    if(consent){
      consent.click();host.value=hosts[3];host.dispatchEvent(new Event('input'))
      checks.changed=!consent.checked
      consent.click();await save.onclick()
      checks.approved=!!view.data.useCos&&view.approvedCloud?.host===hosts[3]
      checks.noAutoImport=!!cosURL('https://demo.upaiyun.com/1.jpg')&&!xsCanReadCloud('https://demo.upaiyun.com/1.jpg')
      checks.confirmedRead=xsCanReadCloud('https://i.imgur.com/1.jpg')
      modal=new CloudPanel(view);modal.open()
      const boxes=modal.contentEl.querySelectorAll('input[type=checkbox]')
      boxes[1].click();boxes[2].click()
      await btn(modal,'保存设置').onclick()
      checks.revoke=!xsCanReadCloud('https://i.imgur.com/1.jpg')&&!view.approvedCloud
    }else modal.close()
    const target='i.imgur.com',url='https://'+target+'/old.png'
    const cloud={data:{works:[{cover:'local-1.png',items:[]}],useCos:true,cosHost:target,picPort:36677,waitingCos:{'local-1.png':url}},approvedCloud:{host:target,port:36677}}
    let sent=0
    savedImage=async()=>({bytes:[]});checkPic=async()=>{throw Error('offline')};cloudPicture=async()=>{sent++;return 'https://i.imgur.com/new.png'}
    const first=await copyCovers(cloud,()=>{},()=>false)
    checks.noRepeat=first.errors===1&&sent===0&&first.data.works[0].cover==='local-1.png'
    const repeat=await copyCovers(cloud,()=>{},()=>false,true)
    checks.retry=repeat.n===1&&sent===1&&repeat.data.works[0].cover.endsWith('/new.png')&&!repeat.data.waitingCos['local-1.png']
    cloud.approvedCloud.port=36678
    const saved=await withCover({...cloud,storePicture:async()=>'local-2.jpg'},'two',{},cloud.data)
    checks.fallback=sent===1&&saved==='local-2.jpg'
    return checks
  })
  console.log(results)
  assert.deepEqual(errors,[]);assert.deepEqual(external,[])
  assert(Object.values(results).every(Boolean)&&results.approved,'cover workflow failed')
 }finally{await b.close()}
})().catch(err=>{console.error(err.message);process.exitCode=1})
