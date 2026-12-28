// Synthetic host based on layout-qa.cjs. Microsoft Playwright Core (Apache-2.0) https://github.com/microsoft/playwright
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright-core')
require('./layout-qa.cjs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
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
    const settings=document.createElement('div')
    xsNetworkNotes(settings);xsCredits(settings)
    checks.networkNotes=settings.querySelectorAll('.xs-net-details p').length===4&&settings.querySelector('.xs-net-details').textContent.includes('短喵')
    checks.settingsCredits=settings.querySelectorAll('.xs-credit-links a').length===4&&settings.textContent.includes('感谢短喵')

    xsCoverFetch=async(name,q)=>{calls.push(name);return {rows:[],more:false}}
    const app=testView.app||{},view={...testView,app,loc:{privatePics:'covers'},data:{version:1,works:[{id:'one',medium:'影视',title:'月台',englishTitle:'Night',items:[],review:''}]},async applyData(v,after){this.data=v;after?.()}}
    const btn=(m,s)=>[...m.contentEl.querySelectorAll('button')].find(x=>x.textContent.trim()===s)
    xsCoverPrefs.set(app,{mew:true,maze:true,also:true,token:'synthetic'})
    const batch=new XSCoverBatch(view);batch.open()
    await btn(batch,'开始搜索').onclick()
    const mew=batch.contentEl.querySelector('[data-check=shortmew-batch]')
    checks.batch=!calls.includes('短喵')&&calls.includes('TVmaze')&&calls.includes('TMDB')&&mew?.checked===false
    mew.click();calls.length=0
    await btn(batch,'开始搜索').onclick()
    checks.optIn=calls.filter(x=>x==='短喵').length===2
    const second=new XSCoverBatch(view);second.open()
    checks.perDialog=!second.contentEl.querySelector('[data-check=shortmew-batch]').checked
    second.close()
    batch.close();calls.length=0
    const fetchOld=xsCoverFetch,photoOld=xsCoverPhoto
    const originals=['已存','回收站','重名','同名缺图','网络中断','唯一','稍后手填','小说','旧日','改名'].map((title,i)=>({
      id:String(i),title,medium:i===7?'小说':'影视',aliases:['不要发给短喵'],items:[],review:'保留'
    }))
    originals[0].cover='old.jpg'
    originals[8].englishTitle='One Day'
    const data={version:1,works:originals,removed:[{parent:null,ids:['1']}]}
    const store=[],fake={...view,data,async storePicture(id,photo){store.push(id);return 'test.webp'}}
    const captured=[]
    xsCoverFetch=async(name,q,wrap,signal,token)=>{
      captured.push([name,q,token])
      if(q==='网络中断')throw Error('offline')
      const card=n=>({title:q,source:name,url:'https://www.shortmew.cn/dramas/'+n})
      if(q==='旧日'||q==='One Day')return {rows:[{...card(4),title:'旧日',english:'One Day II'}]}
      return {rows:name==='短喵'?(q==='重名'?[card(1),card(2)]:[card(3)]):[],more:q==='同名缺图'}
    }
    xsCoverPhoto=async()=>({bytes:new Uint8Array([0]),ext:'webp'})
    xsCoverPrefs.set(app,{maze:false,also:true,token:''})
    const fill=new XSCoverBatch(fake);fill.open()
    fill.contentEl.querySelector('[data-check=shortmew-batch]').click()
    await btn(fill,'开始搜索').onclick()
    checks.onlyMissing=captured.filter(([n])=>n==='短喵').map(c=>c[1]).join(',')==='重名,同名缺图,网络中断,唯一,稍后手填,旧日,One Day,改名'
    checks.noToken=captured.every(([,q,t])=>q!=='不要发给短喵'&&!t)
    checks.book=captured.some(([n,q])=>q==='小说'&&n==='Bangumi')
    btn(fill,'选中唯一同名图').click()
    checks.uniqueOnly=fill.contentEl.querySelectorAll('[aria-pressed=true]').length===3&&store.length===0
    originals[6].cover='manual.jpg'
    originals[9].englishTitle='Changed'
    await fill.contentEl.querySelector('.xs-actions .mod-cta').onclick()
    checks.save=store.length===1&&fake.data.works.map(w=>w.cover||'-').join(',')==='old.jpg,-,-,-,-,test.webp,manual.jpg,-,-,-'&&fake.data.works.every(w=>w.review==='保留')
    const stop=new XSCoverBatch(fake);stop.open()
    stop.contentEl.querySelector('[data-check=shortmew-batch]').click()
    let queries=0,aborted=false
    xsCoverFetch=async(n,q,wrap,signal)=>{
      queries++
      return new Promise(resolve=>signal.addEventListener('abort',()=>{aborted=true;resolve({rows:[]})},{once:true}))
    }
    const running=btn(stop,'开始搜索').onclick()
    btn(stop,'停止搜索').click()
    await running
    checks.stop=queries===1&&aborted&&!!btn(stop,'重新搜索')
    stop.close();xsCoverFetch=fetchOld;xsCoverPhoto=photoOld;xsCoverPrefs.delete(app)
    const edit=new OriginalForm(view,null,view.data.works[0]);edit.open()
    const title=edit.contentEl.querySelector('[data-field=original]')
    title.value='月台以北';title.dispatchEvent(new Event('input',{bubbles:true}))
    await wait(1280)
    checks.auto=!calls.includes('短喵')&&calls.includes('TVmaze');calls.length=0
    const single=edit.contentEl.querySelector('[data-check=shortmew-single]')
    checks.startOff=!!single&&!single.checked
    checks.credits=['www.shortmew.cn','www.tvmaze.com','www.themoviedb.org','bgm.tv'].every(host=>[...edit.contentEl.querySelectorAll('.xs-credit a')].some(a=>a.hostname===host))
    single.click();await wait(60)
    checks.fromFilled=calls.includes('短喵');calls.length=0
    const capture=[]
    xsCoverFetch=async(name,q,wrap,signal,token,start)=>{capture.push([name,q,token,start]);return {rows:[],more:name==='短喵'&&!start}}
    title.value='非自愿';title.dispatchEvent(new Event('input',{bubbles:true}))
    title.value='非自愿心动';title.dispatchEvent(new Event('input',{bubbles:true}))
    await wait(1250)
    checks.onTyping=capture.some(([name,q,t])=>name==='短喵'&&q==='非自愿心动'&&!t)&&!capture.some(([,q])=>q==='非自愿')
    capture.length=0
    const pages=[...edit.contentEl.querySelectorAll('.sc-row .sc-options button')]
    checks.labels=pages.length===2&&new Set(pages.map(b=>b.textContent)).size===2
    pages[0].click();pages[1].click();await wait(50)
    checks.next=capture.length===1&&capture[0][0]==='短喵'&&capture[0][3]===6
    checks.otherPage=pages[1].isConnected&&!pages[1].disabled
    capture.length=0
    await xsCoverFind({medium:'影视',title:'#向北',englishTitle:'Northbound'},{includeMew:true},null,new AbortController().signal,()=>{},()=>{},'',{key:'Northbound',start:6})
    checks.filteredTitle=capture.length===1&&capture[0][1]==='Northbound'
    xsCoverFetch=fetchOld
    single.click()
    btn(edit,'搜索封面').click();await wait(50)
    checks.other=calls.includes('TVmaze')&&!calls.includes('短喵')
    calls.length=0
    await xsCoverFind({medium:'影视',title:'#月台',englishTitle:'Night'},{includeMew:true},null,new AbortController().signal,()=>{},()=>{},'',{key:'#月台',start:6})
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
