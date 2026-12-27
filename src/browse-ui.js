import { authorChoices } from './authors.js'
import { xsBrowseRows, xsBrowseSites, xsSavePicks, xsSiteURL, xsVisibleWorks, xsWorkLink } from './browse.js'
import { xsSerialOptions } from './categories.js'
import { choices, workChoices, xsImportOrigin, xsReviewTarget, xsSessionLabel } from './import-ui.js'
import { Modal, Notice, button, element, header, key, norm } from './legacy.js'
import { likeKinds } from './likes-flow.js'
import { xsUnits, xt } from './locale.js'
import { bpEnrich, bpMatch, bpNav, bpSameTab } from './lookup.js'
import { OriginalForm, xsDuplicate } from './original.js'
import { xsSourceMark } from './platforms.js'
import { xsAccess, xsAllowed, xsNetAction, xsTrackGuest } from './preferences.js'
import { xsErase, xsSessions, xsTempPartition } from './privacy.js'
// 按需浏览，不在插件启动或打开导入菜单时联网。
// 临时分区按收藏视图和平台隔离。首次打开计时，重开不延长。
function bpEnd(view,site,s){
 if(!s||view.bpSessions?.get(site)!==s)return Promise.resolve('gone')
 view.bpSessions.delete(site);window.clearTimeout(s.timer)
 s.detach?.();s.detach=null
 return xsErase(s.part).finally(()=>{s.ref=null})
}
function bpSession(view,site,create=false){
 const pool=view.bpSessions??=new Map(),old=pool.get(site)
 if(old&&old.until>Date.now())return old
 if(old)void bpEnd(view,site,old)
 if(!create)return null
 const s={part:xsTempPartition(),until:Date.now()+1200000}
 void xsSessions().then(api=>{if(pool.get(site)===s)s.ref=api?.fromPartition(s.part)}).catch(()=>{ /* Guest already closed. */ })
 pool.set(site,s)
 s.timer=window.setTimeout(()=>void bpEnd(view,site,s),1200000)
 return s
}
function bpAuth(site,raw){
 if(site!=='老福特')return null
 try{
  const u=new URL(raw)
  if(u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&['graph.qq.com','connect.qq.com','ssl.ptlogin2.qq.com','xui.ptlogin2.qq.com','open.weixin.qq.com'].includes(u.hostname))return u
 }catch{ /* A closed or navigating guest may be unavailable. */ }
 return null
}
class BrowsePicks extends Modal{
 constructor(view,site,opts={}){super(view.app);this.view=view;this.site=site;this.opts=opts}
 close(){
   if(!this.view.disposed&&this.beforeExit?.())return
   super.close()
 }
 finish(){this.beforeExit=null;this.close()}
 onOpen(){
   const {view,site,opts}=this,[start,section,guide,,domain]=xsBrowseSites[site].map((x,i)=>i===1||i===2?xt(x):x)
   this.modalEl.addClass('xf-modal');this.modalEl.addClass('bp-dialog')
   view.imports??=new Set();view.imports.add(this)
   const root=header(this,xt(site)+xt(' · 浏览并选中'),section)
   const all=new Map(),pending=[],running=new Map(),urls=new Set(),initial=element(root,'div','bp-intro')
   const info=element(initial,'div','bp-brief')
   xsSourceMark(info,site)
   element(info,'span','',guide)
   element(initial,'p','bp-copy',site==='AO3'?xt('点「选这一页」列出本页作品，手动翻页后可继续勾选。'):xt('手动滚动，勾选后自动补充公开信息和封面。点「确认存入」才保存。'))
   if(site==='老福特')element(initial,'p','bp-copy',xt('「选已加载文章」列出当前网页已加载的文章。点一下文章再选「选中当前作品」，也可以原地展开。可尝试 QQ、微信官方网页授权。独立弹窗或唤起应用可能受限，可改用站内登录。'))
   element(initial,'p','bp-copy',xt('登录存在风险。同一平台从首次打开起保留临时会话 20 分钟，关窗可再用。到期或关闭收藏视图时清理，网站也可能提前要求登录。'))
   if(site==='小红书')element(initial,'p','bp-copy',xt('保存时移除分享参数，部分笔记之后可能无法直接打开。'))
   button(initial,xt('打开 ')+domain,openWeb,'mod-cta')
   const sessionNote=element(initial,'span','bp-copy')
   const erase=button(initial,xt('立即清理登录'),()=>stop(xt('已请求清理。'),true,bpSession(view,site)),'xs-plain')
   const web=element(root,'div','bp-web')
   const bar=element(web,'div','bp-line')
   const prev=button(bar,xt('后退'),()=>{try{if(guest?.canGoBack())guest.goBack()}catch{ /* A closed or navigating guest may be unavailable. */ }},'xs-plain')
   const home=button(bar,xt('平台首页'),()=>go(start),'xs-plain')
   const space=site==='B站'?button(bar,xt('我的空间'),()=>scan('space'),'xs-plain'):null
   const status=element(bar,'span','bp-status',domain)
   button(bar,xt('关闭并清理登录'),()=>stop(xt('已关闭网页，已选作品仍可整理。'),true),'xs-plain')
   const searchLine=element(web,'div','bp-line bp-search')
   const query=element(searchLine,'input')
   query.type='search';query.placeholder=site==='老福特'?xt('输入关注的标签名'):xt('输入关键词，在当前窗口搜索')
   query.setAttribute('aria-label',query.placeholder)
   const searchNow=()=>{const url=bpNav(site,query.value);if(url)go(url);else query.focus()}
   query.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();searchNow()}}
   const searchBtn=button(searchLine,site==='老福特'?xt('打开标签'):xt('站内搜索'),searchNow,'xs-plain')
   const box=element(web,'div','bp-frame')
   const foot=element(web,'div','bp-line')
   const screen=button(foot,site==='AO3'?xt('选这一页'):xt('选这一屏'),()=>scan(false),'mod-cta')
   if(site==='老福特')button(foot,xt('选已加载文章'),()=>scan('loaded'),'xs-plain')
   const pick=button(foot,xt('选中当前作品'),()=>scan(true),'xs-plain')
   const urlTools=element(root,'details','bp-url')
   element(urlTools,'summary','',xt('打开同站页面或手动选链接'))
   const row=element(urlTools,'div','bp-line')
   const input=element(row,'input');input.type='url';input.placeholder=xt('粘贴 ')+domain+xt(' 的 HTTPS 地址');input.setAttribute('aria-label',xt('同站地址'))
   button(row,xt('打开页面'),()=>go(input.value.trim()),'xs-plain')
   button(row,xt('选此链接'),()=>{
     const [item]=xsBrowseRows(site,[{url:input.value.trim()}])
     if(!item){note.textContent=xt('请粘贴本站作品详情地址。');return}
     if(toggle(item,true))input.value=''
   },'xs-plain')
   const note=element(root,'div','bp-note');note.setAttribute('role','status')
   const state=element(root,'div','bp-state')
   const activity=element(root,'div','bp-state bp-activity')
   activity.setAttribute('role','status')
   const tray=element(root,'div','bp-tray')
   const list=element(tray,'div','bp-list')
   const tools=element(root,'div','bp-line bp-foot')
   const cancel=button(tools,xt('取消'),()=>{if(all.size&&!discard){discard=true;cancel.textContent=xt('放弃已选并退出');return}this.finish()},'xs-plain')
   const backToWeb=()=>{if(saving)return;mode='browse';clearRows();draw()}
   const resume=button(tools,xt('继续浏览'),backToWeb,'xs-plain')
   this.beforeExit=()=>{
     if(saving)return true
     if(mode!=='browse'){backToWeb();return true}
     if(all.size){note.textContent=xt('已保留所选。要放弃本批次，请点「取消」。');return true}
     return false
   }
   const review=button(tools,xt('整理已选'),()=>{mode='review';clearRows();draw()},'mod-cta')
   const save=button(tools,xt('确认存入'),()=>store(false),'xs-plain')
   const keep=button(tools,xt('存入并继续浏览'),()=>store(true),'mod-cta')
   const batch=element(tray,'div','bp-batch')
   const work=element(batch,'select');work.setAttribute('aria-label',xt('批量指定原作'))
   button(batch,xt('应用到全部'),()=>{if(work.value){for(const x of all.values()){x.work=work.value;x.manualWork=true}draw()}},'xs-plain')
   function addOriginal(target){
     new OriginalForm(view,w=>{
       if(!live())return
       for(const x of all.values())if(target?x===target:!x.work){x.work=w.id;x.manualWork=true}
       draw();if(!target)work.value=w.id
     }).open()
   }
   button(batch,xt('新增原作'),()=>addOriginal(null),'xs-plain')
   work.onchange=()=>{if(work.value==='+'){work.value='';addOriginal(null)}}
   let mode='browse',guest=null,session=null,generation=0,revision=0,reading=false,ready=false,discard=false,saving=false
   const live=()=>!this.closed&&!view.disposed
   const {modalEl}=this,finish=()=>this.finish(),rememberErase=wipe=>{this.lastErase=wipe}
   function clearRows(){for(const x of all.values()){x.refresh=null;x.candidate=null;x.checkInput=null}revision++;reading=false;list.replaceChildren();note.textContent=''}
   function sync(){
     const count=all.size
     screen.disabled=pick.disabled=!ready||reading
     if(space)space.disabled=!ready||reading
     prev.disabled=home.disabled=searchBtn.disabled=!ready
     review.hidden=mode==='review'||!!opts.single
     review.disabled=!count
     review.textContent=xt('整理已选 · ')+count
     save.hidden=mode!=='review';save.disabled=!count||saving||[...all.values()].some(x=>x.pending)
     keep.hidden=save.hidden||!guest;keep.disabled=save.disabled
     const remaining=[...all.values()].filter(x=>x.pending).length
     activity.textContent=remaining?xt('正在补全 ')+remaining+xt(' 篇的作者、标题和封面…'):''
     save.textContent=xt('确认存入 ')+count+xt(' 篇')
     resume.hidden=mode==='browse'
     tools.hidden=!!opts.single&&mode==='browse'&&!!guest
   }
   function draw(){
     const editing=mode==='review'
     web.hidden=!guest||mode!=='browse'
     const current=bpSession(view,site)
     erase.hidden=!current;sessionNote.textContent=current?xsSessionLabel(current.until):''
     initial.hidden=!!guest||mode!=='browse'
     urlTools.hidden=mode!=='browse'
     modalEl.classList.toggle('bp-open',!!guest||mode!=='browse')
     tray.hidden=mode==='browse';batch.hidden=!editing
     modalEl.classList.toggle('bp-tray-open',!tray.hidden)
     if(editing){
       list.replaceChildren()
       const works=[['',xt('选择原作')],['+',xt('＋ 新增原作')],...workChoices(view.data)]
       choices(work,works,work.value||'')
       for(const [id,x] of all){
         const line=element(list,'div','bp-edit')
         const thumbnail=element(line,'div','bp-thumb')
         const fields=element(line,'div','bp-in')
         const edit=(label,k,placeholder,n)=>{
           const f=element(fields,'input');f.placeholder=placeholder;f.value=x[k];f.maxLength=n
           f.setAttribute('aria-label',label);f.oninput=()=>{x[k]=f.value;x.manual[k]=true};return f
         }
         const title=edit(xt('作品标题'),'title',xt('补充标题'),90),author=edit(xt('创作者'),'author',xt('作者（选填）'),180)
         fields.append(authorChoices(author,view.data,x).list)
         const assignment=element(line,'div','bm-import-dest')
         const dest=choices(element(assignment,'select'),works,x.work)
         xsImportOrigin(assignment,x)
         dest.setAttribute('aria-label',xt('所属原作'));dest.onchange=()=>{if(dest.value==='+'){dest.value=x.work;addOriginal(x);return}x.work=dest.value;x.manualWork=true;update()}
         const selectors=element(line,'div','bp-classify')
         const kind=choices(element(selectors,'select'),likeKinds.map(k=>[k,xt(k)]),x.category)
         kind.setAttribute('aria-label',xt('分类'));kind.onchange=()=>{x.category=kind.value;x.manual.category=true}
         const serial=choices(element(selectors,'select'),xsSerialOptions,x.serial||'')
         serial.setAttribute('aria-label',xt('连载状态'));serial.onchange=()=>{x.serial=serial.value}
         button(line,xt('移除'),()=>{forget(id);if(!all.size)mode='browse';clearRows();draw()},'xs-plain')
         const why=element(fields,'small','xs-source-info')
         const link=element(fields,'a','xs-open-post',xt('查看原帖 ↗'));link.href=x.url;link.rel='noopener noreferrer';link.target='_blank'
         const update=()=>{
           if(!x.manual.title)title.value=x.title
           if(!x.manual.author)author.value=x.author
           dest.value=x.work;kind.value=x.category
           why.textContent=x.work&&!x.manualWork&&x.matched?xt('已匹配原作'):'';why.title=x.url
           thumbnail.replaceChildren()
           if(x.photo){
             if(!x.preview){x.preview=URL.createObjectURL(new Blob([x.photo.bytes]));urls.add(x.preview)}
             const img=element(thumbnail,'img');img.src=x.preview;img.alt=xt('作品封面')
           }else element(thumbnail,'span','',x.pending?xt('读取中'):site==='老福特'?xt('无配图'):xt('原作封面'))
         }
         xsReviewTarget(x,note,dest,title,kind)
         x.refresh=update;update()
       }
       note.textContent=xt('请核对标题、原作和分类。')+(site==='老福特'?xt('没有作品配图时使用纯文字卡片。'):xt('没有取到图片时沿用原作封面。'))+(view.data.useCos?xt('新封面将按设置上传至 PicGo。'):'')
     }
     sync()
   }
   function forget(id){
     const x=all.get(id)
     if(x?.preview){URL.revokeObjectURL(x.preview);urls.delete(x.preview)}
     all.delete(id);running.get(x)?.abort()
   }
   function next(){
     if(!live())return
     while(running.size<3&&pending.length){
       const x=pending.shift()
       if(all.get(key(x.url))!==x)continue
       const ctl=new AbortController();running.set(x,ctl)
       const timeout=window.setTimeout(()=>ctl.abort(),16000)
       bpEnrich(x,ctl.signal).then(data=>{
         if(!live()||all.get(key(x.url))!==x||ctl.signal.aborted)return
         for(const k of ['title','author','category','tags','photo'])if(!x.manual[k]&&data[k])x[k]=data[k]
         if(!x.manualWork){
           const found=bpMatch(x,view.data)
           x.matched=!!found;x.work=found||''
         }
       }).catch(()=>{}).finally(()=>{
         window.clearTimeout(timeout);running.delete(x)
         if(!live())return
         x.pending=false
         if(all.get(key(x.url))===x){x.refresh?.();x.candidate?.(x)}
         sync();next()
       })
     }
   }
   function toggle(item,add){
     if(!live()||saving)return false
     const id=key(item.url)
     if(!add){forget(id);sync();return true}
     if(xsDuplicate(view.data,null,item.url)){note.textContent=xt('已收藏或在最近删除中。');return false}
     if(opts.single){opts.single(item);finish();return true}
     if(all.has(id)){note.textContent=xt('这篇已经选过。');return false}
     if(all.size>=200){note.textContent=xt('本批已有 200 篇，请先整理。');return false}
     const found=bpMatch(item,view.data)
     const x={...item,work:found,matched:!!found,manual:{},pending:true}
     all.set(id,x)
     if(x.pending){if(xsAllowed){pending.push(x);next()}else xsAccess().then(ok=>{if(!live()||!all.has(id))return;if(ok){pending.push(x);next()}else{x.pending=false;sync()}})}
     discard=false;cancel.textContent=xt('取消');sync()
     note.textContent=(site==='老福特'&&x.title?xt('已选《')+x.title.slice(0,42)+xt('》 · 共 '):xt('已选 '))+all.size+xt(' 篇，确认存入前不会写入收藏。')
     return true
   }
   async function store(more){
     if(!live()||saving||mode!=='review'||!all.size||[...all.values()].some(x=>x.pending))return
     if([...all.values()].some(x=>x.checkInput?.()))return
     if([...all.values()].some(x=>!norm(x.title)||!x.work)){note.textContent=xt('请为每篇填写标题、选择原作。');return}
     saving=true;root.inert=true;sync()
     try{
       const size=all.size
       const first=await xsSavePicks(view,[...all.values()],live)
       if(more&&live()){
         for(const id of [...all.keys()])forget(id)
         discard=false;cancel.textContent=xt('取消');saving=false;backToWeb()
         note.textContent=xt('已存入 ')+size+xt(' 篇，可继续选择。')
         return
       }
       finish();opts.done?.()
       view.ui.reveal(first);new Notice(xt('已收好 ')+xsUnits(size,' 篇')+' · '+xt(site))
     }catch(e){note.textContent=e.message==='duplicate'?xt('存在重复链接，请移除后再试。'):xt('未能保存，请确认原作和收藏文件。')}
     finally{root.inert=false;saving=false;sync()}
   }
   function where(g){try{return g.getURL()}catch{return ''}}
   async function scan(detail){
     if(!guest||!ready||reading||mode!=='browse'||!live())return
     const g=guest,url=where(g)
     if(!xsSiteURL(site,url))return
     const focusPost=site==='老福特'&&detail===true&&!xsWorkLink(site,url)?.includes('/post/')
     if(focusPost)detail='focus'
     if(detail===true&&!xsWorkLink(site,url)){note.textContent=xt('请先打开作品详情，或用「选这一屏」从列表里勾选。');return}
     const id=++revision
     reading=true;sync();note.textContent=xt('正在识别…')
     let raw=[]
     try{
       // 固定函数和已知平台名，不拼接页面文字或用户输入。
       raw=await g.executeJavaScript('('+xsVisibleWorks.toString()+').bind(null,document)('+JSON.stringify(site)+','+JSON.stringify(detail)+')')
     }catch{ /* A closed or navigating guest may be unavailable. */ }
     if(!live()||g!==guest||id!==revision)return
     reading=false;sync()
     if(where(g)!==url){note.textContent=xt('页面已切换，请重新选择。');return}
     if(detail==='space'){
       const link=Array.isArray(raw)?raw[0]?.url:''
       if(typeof link!=='string'||!/^https:\/\/space\.bilibili\.com\/[1-9]\d*\/?$/.test(link)){note.textContent=xt('请登录后回到 B 站首页再点「我的空间」，也可以粘贴自己的空间地址。');return}
       note.textContent=xt('在自己的空间中打开收藏夹或点赞列表。');go(link);return
     }
     if(detail===true){
       const meta=Array.isArray(raw)&&xsWorkLink(site,raw[0]?.url)===xsWorkLink(site,url)?raw[0]:{}
       return toggle(xsBrowseRows(site,[{...meta,url}])[0],true)
     }
     const items=xsBrowseRows(site,raw)
     if(!items.length){note.textContent=site==='老福特'?xt('未找到可用的原文链接。可展开文章后重试，或粘贴原文链接。'):xt('本屏没有识别到作品。可滚动后重试，或进入详情选中。');return}
     if(focusPost&&items.length===1)return toggle(items[0],true)
     mode='choose';list.replaceChildren()
     note.textContent=opts.single?xt('选择一篇填入编辑页。'):(site==='AO3'?xt('本页共 ')+items.length+xt(' 篇，已合并章节。'):focusPost?xt('当前有多篇文章，请选择要收的那篇。'):detail==='loaded'?xt('已加载 ')+items.length+xt(' 篇。'):xt('本屏共 ')+items.length+xt(' 篇。'))+xt('勾选后可继续浏览，已选会保留。')
     for(const item of items){
       const line=element(list,'label','bp-candidate')
       const c=element(line,'input');c.type=opts.single?'radio':'checkbox'
       c.checked=all.has(key(item.url));c.disabled=xsDuplicate(view.data,null,item.url)
       const t=element(line,'span')
       const fallback=site==='老福特'?xt('未标标题 · 第 ')+(list.children.length)+xt(' 篇'):item.url.split('/').pop()
       element(t,'b','',item.title||fallback);element(t,'small','',[item.author,item.url].filter(Boolean).join(' · '))
       if(c.disabled)element(t,'small','',xt('已收藏'))
       if(site==='老福特')button(line,xt('打开原文'),e=>{e?.preventDefault?.();e?.stopPropagation?.();backToWeb();go(item.url)},'xs-plain')
       const updateItem=x=>{
         t.children[0].textContent=x.title||fallback
         t.children[1].textContent=[x.author||(x.pending?xt('正在读取作者…'):site==='AO3'?xt('匿名'):''),x.url].filter(Boolean).join(' · ')
       }
       const bind=()=>{const x=all.get(key(item.url));if(x){x.candidate=updateItem;updateItem(x)}}
       bind()
       const highlight=()=>line.classList.toggle('bp-checked',c.checked)
       highlight()
       c.onchange=()=>{if(!toggle(item,c.checked))c.checked=false;else bind();highlight()}
     }
     draw()
   }
   function stop(msg,clear=false,p=session){
     const old=guest;guest=null;session=null;generation++
     if(p&&p.detach===detach)p.detach=null
     ready=reading=false
     if(mode==='browse')revision++
     try{old?.stop()}catch{ /* A closed or navigating guest may be unavailable. */ }
     old?.remove()
     if(clear&&p){
       const token=generation
       const wipe=bpEnd(view,site,p).then(r=>{
         const text=r==='cleared'?xt('已清理本次本机会话。'):xt('已关闭临时页面，未能确认缓存清除。')
         if(live()&&token===generation)state.textContent=text
         else if(r!=='cleared')new Notice(xt(site)+' · '+text)
       })
       rememberErase(wipe)
     }
     if(live()){note.textContent=msg;draw()}
   }
   function detach(){stop(xt('临时会话已结束，已选作品保留。'))}
   this.release=()=>{stop('');pending.length=0;for(const ctl of running.values())ctl.abort();for(const url of urls)URL.revokeObjectURL(url);urls.clear();all.clear()}
   function go(url){
     const u=xsSiteURL(site,url)
     if(!u){note.textContent=xt('请使用本站 HTTPS 链接。');return}
     if(!guest){openWeb(u.href);return}
     if(!ready&&url!==start)return
     const g=guest
     try{g.loadURL(u.href).catch(()=>{if(g===guest)note.textContent=xt('无法打开该页面。')})}catch{note.textContent=xt('无法打开该页面。')}
   }
   function openWeb(target){
     if(!xsAllowed)return xsNetAction(()=>openWeb(target))
     if(!live()||guest||mode!=='browse')return
     const g=note.ownerDocument.createElement('webview')
     if(typeof g.getURL!=='function'){note.textContent=xt('当前窗口不支持内嵌网页，可以粘贴作品链接。');return}
     const pool=bpSession(view,site,true),p=pool.part
     if(pool.detach){note.textContent=xt('这个平台已在另一个窗口打开。');return}
     g.setAttribute('partition',p)
     g.setAttribute('webpreferences','contextIsolation=yes, nodeIntegration=no, nodeIntegrationInSubFrames=no, sandbox=yes, webSecurity=yes, allowRunningInsecureContent=no')
     if(g.getAttribute('partition')!==p||g.hasAttribute('preload')||g.hasAttribute('allowpopups')){note.textContent=xt('无法确认临时会话，未加载。');return}
     session=pool;pool.detach=detach;guest=g;g.className='xf-temp-web';state.textContent='';note.textContent=guide
     const active=()=>live()&&guest===g
     let prior=start,recovering=false
     function recover(){
       if(!active()||recovering)return
       recovering=true;ready=false;sync()
       note.textContent=xt('此跳转无法在内嵌窗口中完成，已保留临时会话。可使用站内登录。')
       try{g.stop();g.loadURL(prior).catch(()=>{if(active())stop(xt('请重新打开平台。'))})}catch{stop(xt('请重新打开平台。'))}
     }
     const guard=e=>{
       if(!active()||e.isMainFrame===false)return
       const u=xsSiteURL(site,e.url)
       if(!u&&bpAuth(site,e.url)){status.textContent=bpAuth(site,e.url).hostname;ready=false;sync();return}
       if(!u){e.preventDefault?.();if(site==='老福特'&&typeof g.loadURL==='function'){recover();return}stop(xt('已结束站外跳转。本次已选仍保留。'));return}
       if(mode==='browse'){revision++;reading=false;sync()}
       status.textContent=u.hostname+' · '+xsSessionLabel(pool.until)
     }
     for(const event of ['will-navigate','did-start-navigation','did-redirect-navigation','did-navigate','did-navigate-in-page'])g.addEventListener(event,guard)
     g.addEventListener('dom-ready',()=>{
       if(!active())return
       const here=where(g)
       recovering=false
       if(bpAuth(site,here)){ready=false;sync();note.textContent=xt('请在官方授权页完成登录。此页不读取作品。');prev.disabled=home.disabled=false;return}
       if(!xsSiteURL(site,here)){stop(xt('无法确认网页地址。'));return}
       if(note.textContent===xt('请在官方授权页完成登录。此页不读取作品。'))note.textContent=guide
       prior=xsWorkLink(site,here)||start
       ready=true;sync()
       if(site==='B站'||site==='老福特'){
         try{g.executeJavaScript('('+bpSameTab.toString()+').bind(null,document)('+JSON.stringify(domain)+')').catch(()=>{})}catch{ /* A closed or navigating guest may be unavailable. */ }
       }
     })
     g.addEventListener('did-fail-load',e=>{if(active()&&e.isMainFrame!==false&&e.errorCode!==-3){if(site==='老福特'&&!recovering&&where(g)!==start)recover();else stop(xt('页面未能加载，可粘贴链接。'))}})
     g.addEventListener('render-process-gone',()=>{if(active())stop(xt('网页已退出。'))})
     g.setAttribute('src',xsSiteURL(site,target)?.href||start)
     draw();box.append(g);xsTrackGuest(g)
   }
   draw()
 }
 onClose(){this.beforeExit=null;this.closed=true;this.release?.();this.view.imports?.delete(this);this.contentEl.empty()}
}

export { BrowsePicks, bpEnd }
