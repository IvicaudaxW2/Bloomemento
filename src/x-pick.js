import { choices, optBox, workChoices, xsSessionLabel } from './import-ui.js'
import { Notice, button, element, field } from './legacy.js'
import { likeKinds, likesURL, statusURL, xsFresh } from './likes-flow.js'
import { xt } from './locale.js'
import { xsAllowed, xsNetAction, xsTrackGuest } from './preferences.js'
import { xsErase, xsEraseText, xsTempPartition } from './privacy.js'
import { xsOnLikes, xsScrollRun } from './x-scroll.js'
// Electron 团队，Session 与 Webview Tag，独立实现的临时浏览面板。
// https://www.electronjs.org/docs/latest/api/session
// https://www.electronjs.org/docs/latest/api/webview-tag
// https://www.electronjs.org/docs/latest/tutorial/security
// X Corp. https://help.x.com/en/rules-and-policies/x-automation
// 手选仅读取地址，自动模式另需明确确认。导航事件用于离站关闭，不保证请求在发送前被阻止。
function xsInsideX(raw){
 try{
   const u=new URL(raw)
   return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&['x.com','www.x.com'].includes(u.hostname)
 }catch{return false}
}
function xsPickStart(flow,mode=false){
 const watch=mode==='watch',scroll=mode===true||watch
 if(flow.busy||flow.reading||flow.closed)return
 if(!xsAllowed)return xsNetAction(()=>xsPickStart(flow,mode))
 flow.clear()
 const {source,notice,view}=flow
 flow.stage(watch?'watch':scroll?'scroll':'manual')
 if(!scroll)flow.auto.checked=false
 const bar=element(source,'div','xf-top')
 const status=element(bar,'span','xf-side',xt('仅本次浏览'))
 const leave=flow.nav.back
 const begin=button(bar,xt('打开 X 喜欢页'),launch,'mod-cta')
 const exit=button(bar,xt('关闭并清理登录'),()=>stop(xt('已结束浏览。')),'xs-plain')
 exit.hidden=true
 const home=button(bar,xt('回到喜欢页'),async()=>{
   if(!box||!alive()||running)return
   try{await box.loadURL(likesURL(flow.link)||'https://x.com/i/history/likes')}
   catch{if(alive())notice.textContent=xt('请在 X 内检查登录状态。')}
 },'xs-plain')
 home.hidden=true
 const prompt=element(source,'p','xf-help',xt('临时登录最长 20 分钟，关闭后需重新登录。'))
 const frame=element(source,'div',scroll?'xf-auto-frame':'')
 const privateState=element(source,'div','xf-help')
 privateState.setAttribute('role','status')
 
 const manualPanel=element(source,'div')
 const tools=element(manualPanel,'div','xf-opt')
 const works=choices(element(tools,'select'),[['',xt('之后选原作')],...workChoices(view.data)],'')
 const kinds=choices(element(tools,'select'),[['',xt('之后分类')],...likeKinds.map(x=>[x,xt(x)])],'')
 works.setAttribute('aria-label',xt('这一批的原作'));kinds.setAttribute('aria-label',xt('这一批的分类'))
 const collect=button(tools,xt('收下这条'),()=>{
   if(scroll||!box||!alive())return
   let url=''
   try{url=box.getURL()}catch{ /* Guest navigation may be in progress. */ }
   if(!xsInsideX(url)){notice.textContent=xt('等 X 加载完成再试。');return}
   add(url)
 },'mod-cta')
 collect.hidden=true
 const finish=button(tools,xt('下一步 · 整理 0 条'),async()=>{
   if(!items.size||!alive())return
   const raw=[...items.values()]
   flow.clear()
   await flow.offer(raw,xt('手选链接'),false,true)
 },'mod-cta xs-action-next')
 finish.disabled=true
 const pastePanel=element(manualPanel,'details','xf-help');element(pastePanel,'summary','',xt('或粘贴帖子链接'))
 const manual=field(pastePanel,xt('帖子链接'),'post',xt('一次一条，回车收下'))
 const paste=()=>{if(add(manual.value.trim()))manual.value=''}
 manual.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();paste()}}
 button(pastePanel,xt('收下粘贴的链接'),paste,'xs-plain')
 const items=new Map(),token=flow.run
 let box=null,timer,until,discard=false
 const alive=()=>!flow.closed&&flow.run===token
 const scan=element(source,'div','xf-auto')
 const warn=element(scan,'div','xf-warning')
 element(warn,'strong','',watch?xt('账号风险 · 手动滚动'):xt('账号风险 · 自动滚动'))
 element(warn,'div','',watch?xt('手动滚动时，自动识别也可能导致账号受限。建议主账号用离线归档。'):xt('自动操作网页可能导致账号被限制或封号。建议主账号用离线归档。'))
 element(warn,'div','',xt('清理登录信息无法消除上述风险，也可能有残留。建议用完后在 X 里退出该会话。'))
 const ack=optBox(warn,watch?xt('我了解风险，允许识别当前屏幕里的已点赞帖子'):xt('我了解风险，本次允许自动滚动读取'),false)
 const group=element(scan,'div','xf-opt')
 const limit=choices(element(group,'select'),[['10',xt('最近 10 条')],['50',xt('最近 50 条')],['100',xt('最近 100 条')],['200',xt('最近 200 条')],['all',xt('读到列表停止加载')]],'10')
 limit.setAttribute('aria-label',xt('自动读取数量'))
 limit.hidden=watch
 const start=button(group,watch?xt('开始识别'):xt('开始读取'),run,'mod-cta')
 const partial=button(group,xt('下一步 · 整理 0 条'),async()=>{
   if(!alive()||!cache.size)return
   halt()
   const raw=[...cache.values()]
   flow.clear()
   await flow.startRows(raw,watch?xt('手动滚动识别'):xt('内嵌浏览'))
 },'mod-cta xs-action-next')
 const progress=element(group,'span','xf-side',xt('先打开 X 并进入喜欢页'))
 if(watch)progress.setAttribute('aria-live','polite')
 const cache=new Map()
 let gen=0,running=false
 start.disabled=partial.disabled=true
 function sync(){
   start.disabled=!running&&(!box||!ack.checked)
   start.textContent=running?xt('暂停'):watch?(cache.size?xt('继续识别'):xt('开始识别')):cache.size?xt('继续读取'):xt('开始读取')
   limit.disabled=running
   partial.disabled=!cache.size
   partial.textContent=xt('下一步 · 整理 ')+cache.size+xt(' 条')
 }
 function halt(){
   gen++;running=false;sync()
 }
 ack.onchange=()=>{if(!ack.checked)halt();else sync()}
 async function run(){
   if(running){halt();progress.textContent=xt('已暂停');return}
   if(!scroll||!alive()||!box||!ack.checked)return
   const goal=watch||limit.value==='all'?Infinity:Number(limit.value)
   if(![10,50,100,200,Infinity].includes(goal)||cache.size>=goal){progress.textContent=xt('已达数量，请整理或调高上限。');return}
   const id=++gen,guest=box
   const live=()=>alive()&&guest===box&&id===gen&&ack.checked
   running=true;sync()
   progress.textContent=watch?xt('识别中，请自行滚动喜欢页。'):xt('正在读取…')
   const msg=await xsScrollRun(guest,cache,goal,live,n=>{
     partial.disabled=!n
     if(n&&discard){discard=false;leave.classList.toggle('xin-confirm',false);leave.textContent=''}
     const caption=xt('下一步 · 整理 ')+n+xt(' 条')
     if(partial.textContent!==caption)partial.textContent=caption
     const state=watch?xt('已识别 ')+n+xt(' 条 · 请自行滚动'):(xt('已读 ')+n+(goal===Infinity?'':' / '+goal))
     if(progress.textContent!==state)progress.textContent=state
   },undefined,watch)
   if(!live())return
   halt();progress.textContent=xt(msg)
 }
 manualPanel.hidden=scroll;scan.hidden=!scroll
 if(watch)group.classList.toggle('xin-watch-tools',true)
 let partition=''
 const closeFrame=()=>{
   halt();ack.checked=false
   const part=partition;partition=''
   window.clearTimeout(timer)
   const old=box;box=null
   try{old?.stop()}catch{ /* Guest navigation may be in progress. */ }
   old?.remove()
   if(part){
    const show=xsErase(part).then(r=>{
      const text=xsEraseText(r,false)
      if(alive()&&!box)privateState.textContent=text
      else if(r!=='cleared')new Notice(text,6500)
      return text
    })
    flow.lastErase=show
   }
   sync()
   collect.hidden=exit.hidden=home.hidden=true
 }
 flow.endPicker=()=>{closeFrame();items.clear();cache.clear()}
 notice.textContent=scroll?(flow.auto.checked?xt('匹配成功的卡片会自动存入。'):''):xt('点开帖子，选择「收下这条」。缺图时沿用原作封面。')
 function add(raw){
   if(!alive())return false
   const ref=/\s/.test(raw)?null:statusURL(raw)
   if(!ref){notice.textContent=xt('请选择具体的 X 帖子。');return false}
   if(items.has(ref.id)||!xsFresh([ref],view.data).fresh.length){notice.textContent=xt('这条已选过或已收藏。');return false}
   if(items.size>=200){notice.textContent=xt('先整理这 200 条，再开下一批。');return false}
   items.set(ref.id,{url:ref.url,pickedWork:works.value,pickedKind:kinds.value})
   discard=false;leave.classList.toggle('xin-confirm',false);leave.textContent='';finish.disabled=false;finish.textContent=xt('下一步 · 整理 ')+items.size+xt(' 条')
   notice.textContent=xt('已选 ')+items.size+xt(' 条 · ')+(ref.author||xt('作者待补'))+xt(' · 点「下一步」确认后再保存。')
   return true
 }
 flow.leaveGuest=()=>{
   if((items.size||cache.size)&&!discard){discard=true;leave.classList.toggle('xin-confirm',true);leave.textContent=xt('舍弃并返回');return}
   flow.clear();flow.stage('browse')
 }
 function stop(msg){
   if(!alive())return
   closeFrame();status.textContent=xt('临时窗口已关闭')
   begin.hidden=prompt.hidden=false;progress.textContent=watch?xt('已停止识别'):xt('已停止滚动');notice.textContent=msg+xt(' 已选链接仍可整理。')
 }
 function launch(){
   if(box||!alive())return
   const guest=source.ownerDocument.createElement('webview')
   if(typeof guest.getURL!=='function'){notice.textContent=xt('当前环境不支持内嵌页面，可返回选择免费归档。');return}
   const part=xsTempPartition()
   guest.setAttribute('partition',part)
   guest.setAttribute('webpreferences','contextIsolation=yes, nodeIntegration=no, nodeIntegrationInSubFrames=no, sandbox=yes, webSecurity=yes, allowRunningInsecureContent=no')
   if(guest.getAttribute('partition')!==part||guest.hasAttribute('preload')||guest.hasAttribute('allowpopups')){
     notice.textContent=xt('无法确认临时会话设置，未打开网页。');return
   }
   partition=part;box=guest;sync();privateState.textContent='';box.className='xf-temp-web'
   exit.hidden=home.hidden=false
   begin.hidden=prompt.hidden=true;status.textContent=xt('正在打开 x.com')
   const active=()=>alive()&&guest===box
   const guard=e=>{
     if(!active()||e.isMainFrame===false)return
     if(!xsInsideX(e.url))stop(xt('检测到离开 X，已关闭。'))
     else if(running&&!xsOnLikes(e.url)){halt();progress.textContent=xt('已离开喜欢页，读取暂停。')}
   }
   for(const event of ['will-navigate','did-start-navigation','did-redirect-navigation','did-navigate','did-navigate-in-page'])
     guest.addEventListener(event,guard)
   guest.addEventListener('dom-ready',()=>{
     if(!active())return
     let addr=''
     try{addr=guest.getURL()}catch{ /* Guest navigation may be in progress. */ }
     if(!xsInsideX(addr)){stop(xt('无法确认 X 地址。'));return}
     progress.textContent=xt('请确认已登录并看到喜欢列表')
     collect.hidden=false;status.textContent='x.com · '+xsSessionLabel(until)
   })
   guest.addEventListener('did-fail-load',e=>{
    if(active()&&e.isMainFrame!==false&&e.errorCode!==-3)stop(xt('页面未能加载。'))
   })
   guest.addEventListener('render-process-gone',()=>{if(active())stop(xt('网页已退出。'))})
   until=Date.now()+1200000
   timer=window.setTimeout(()=>{if(active())stop(xt('临时登录已到期。'))},1200000)
   guest.setAttribute('src',likesURL(flow.link)||'https://x.com/i/history/likes')
   frame.append(guest);xsTrackGuest(guest)
 }
}

export { xsInsideX, xsPickStart }
