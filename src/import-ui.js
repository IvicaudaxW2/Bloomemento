import { xsOrders, xsSerial, xsSerialOptions } from './categories.js'
import { xsOrigin, xsOriginChoices } from './origin.js'
import { xsWord } from './manage.js'
import { collectionBin } from './collection-bin.js'
import { cloudPlan, copyCovers, cosURL, goodLocal, locatePhoto, picReady, withCover, xsCloud, xsDirectory, xsTencentHost, xsTrustedImages } from './cos.js'
import { uid } from './desktop.js'
import { xsImportNav } from './import-nav.js'
import { Modal, Notice, button, download, element, field, format, header, norm, picker } from './legacy.js'
import { commitLikes, deriveRows, likeArchive, likeKinds, statusURL, workLabels, xsFresh, xsLikeTitle } from './likes-flow.js'
import { xsLocalRoot, xt } from './locale.js'
import { OriginalForm } from './original.js'
import { xsAccess, xsAllowed, xsLocationNote, xsOwner, xsPathLabel, xsRemember } from './preferences.js'
import { xsCallback, xsReadOnline } from './x-read.js'
// 用户手选帖子、导入 X 归档或通过官方接口读取。来源见 x-read.js。
function xsSessionLabel(until){
 return xt('临时登录将在 ')+new Date(until).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})+xt(' 到期')
}
// MDN contributors https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView
function xsReviewTarget(item,note,work,title,kind){
 item.checkInput=()=>{
   const field=!item.work?work:kind&&!item.category?kind:!norm(item.title)?title:null
   if(!field)return false
   const line=field.closest?.('.xf-row,.bp-edit')
   const index=line?Array.from(line.parentElement.children).indexOf(line)+1:0
   const reason=field===work?xt('请选择原作'):field===kind?xt('请选择分类'):xt('请填写标题')
   note.textContent=(index?xt('第 ')+index+xt(' 行 · '):'')+reason
   if(!line)return true
   const clear=()=>{
     line.classList.remove('xs-invalid')
     field.removeAttribute('aria-invalid')
     line.querySelector('.xs-inline-error')?.remove()
     field.removeEventListener('input',clear);field.removeEventListener('change',clear)
   }
   if(!field.hasAttribute('aria-invalid')){
     field.setAttribute('aria-invalid','true')
     line.classList.add('xs-invalid')
     element(line.querySelector('.xf-main,.bp-in'),'span','xs-inline-error',reason)
     field.addEventListener('input',clear);field.addEventListener('change',clear)
   }
   field.focus({preventScroll:true});line.scrollIntoView({block:'center',behavior:'instant'})
   return true
 }
}
function choices(node,entries,current){
 node.replaceChildren()
 for(const [k,v] of entries)element(node,'option','',entries===xsSerialOptions||entries===xsOrders?xt(v):v).value=k
 node.value=current
 return node
}
// A user's classification survives a redraw. It does not choose an original or mark the row.
function xsImportOrigin(parent,item){
 const options=xsOriginChoices(),name=xsWord('作品性质','Work type')
 options[0]=['',xsWord('性质未标注','Type unset')]
 const field=choices(element(parent,'select','bm-import-origin'),options,xsOrigin(item.origin))
 field.setAttribute('aria-label',name)
 const describe=()=>{field.title=name+' · '+(options.find(([id])=>id===field.value)?.[1]||options[0][1])}
 field.onchange=()=>{item.origin=xsOrigin(field.value);describe()}
 describe()
}
function workChoices(data){return collectionBin(data).live().map(w=>[w.id,w.title])}
function optBox(s,name,value){
 const label=element(s,'label','xf-tick'),f=element(label,'input')
 f.type='checkbox';f.checked=!!value;label.append(label.ownerDocument.createTextNode(name));return f
}
// Only tag the matched legacy image folder. The stylesheet stays in styles.css.
const xsExplorerCleanups=new Set()
function setFolderVisibility(on,path,workspace){
 for(const cleanup of xsExplorerCleanups)cleanup()
 xsExplorerCleanups.clear()
 if(!on||!path||typeof CSS==='undefined')return
 const panes=new Set()
 for(const leaf of workspace?.getLeavesOfType?.('file-explorer')||[]){
  const el=leaf.view?.containerEl
  if(el)panes.add(el)
 }
 if(!panes.size)for(const el of activeDocument.querySelectorAll('.workspace-leaf-content[data-type="file-explorer"]'))panes.add(el)
 for(const pane of panes){
  let folder=null
  const mark=()=>{
   const el=pane.querySelector('.nav-folder-title[data-path="'+CSS.escape(path)+'"]')?.closest('.nav-folder')
   if(folder!==el){folder?.classList.remove('xs-legacy-folder');folder=el;el?.classList.add('xs-legacy-folder')}
  }
  mark()
  const observer=new MutationObserver(mark)
  observer.observe(pane,{childList:true,subtree:true})
  xsExplorerCleanups.add(()=>{observer.disconnect();folder?.classList.remove('xs-legacy-folder')})
 }
}
class CloudPanel extends Modal {
 constructor(view){super(view.app);this.view=view}
 onOpen(){
  const view=this.view,c=header(this,xt('封面保存'),xt('本机 / PicGo 图床'))
  this.modalEl.addClass('xf-modal')
  const d=view.data
  const folder=field(c,xt('本机封面文件夹'),'folder',xt('留空放在插件内，或填库内路径，例如 影音/封面'))
  folder.value=d.coverFolder||''
  const prefix=view.app.vault?.adapter?.getBasePath?.()||''
  const showPath=dir=>xsPathLabel(prefix,dir)
  xsLocationNote(c,view.plugin,view)
  const paths=element(c,'div','xp-paths')
  const nextPath=element(paths,'div')
  folder.oninput=()=>{
    try{nextPath.textContent=xt('本机新图将存到 ')+showPath(xsDirectory(folder.value)||view.loc?.privatePics||'')}
    catch{nextPath.textContent=xt('请填库内相对路径，或留空。')}
  }
  folder.oninput()
  if(view.loc?.privatePics){
    const groups=new Map()
    for(const file of cloudPlan(d)){
      const path=locatePhoto(view.loc,file).slice(0,-file.length-1)
      groups.set(path,(groups.get(path)||0)+1)
    }
    for(const [dir,count] of groups)element(paths,'div','',xt('在用本机图片 ')+count+xt(' 张 · ')+showPath(dir))
  }
  element(paths,'div','',xt('隐藏只影响文件列表。修改目录不搬旧图，卸载前请备份插件内的图片和收藏。'))
  const hide=optBox(c,xt('隐藏原来的「封面」文件夹'),d.hideCovers!==false)
  if(!view.loc?.legacyFolder&&hide.parentElement)hide.parentElement.hidden=true
  const hosts=new Set(xsTrustedImages)
  for(const w of d.works)for(const card of [w,...w.items]){
   const link=cosURL(card.cover)
   if(link)hosts.add(new URL(link).hostname)
  }
  const access=new Map()
  for(const h of hosts)if(!xsTencentHost(h)){
   access.set(h,optBox(c,xt('允许本机联网读图 · ')+h,xsTrustedImages.has(h)))
  }
  const enabled=optBox(c,xt('本次打开收藏期间，允许 PicGo 上传新封面'),!!d.useCos&&!!view.approvedCloud)
  const panel=element(c,'div','xf-cloud')
  const host=field(panel,xt('图片域名（不含协议和路径）'),'cosHost',xt('i.imgur.com'))
  const port=field(panel,xt('本机 PicGo 端口'),'picPort','36677')
  host.value=d.cosHost||'';port.value=d.picPort||36677
  const prefs=()=>xsCloud({cosHost:host.value,picPort:port.value})
  element(panel,'p','xf-help',xt('请先核对 PicGo 的当前图床。上传后才能验证域名，公开图片可能被他人看到。'))
  element(panel,'p','xf-help',xt('支持腾讯云 COS、阿里云 OSS、又拍云、七牛、R2、GitHub Raw 和 Imgur 的指定域名。'))
  const consent=optBox(panel,xt('确认以上域名和端口，允许本次上传，并在本机记住该域名用于读图。'),false)
  consent.dataset.check='confirm-target'
  const alive=element(c,'p','xf-info',xt('只影响新图，旧封面不会移动。'))
  const n=cloudPlan(d).length
  button(panel,xt('检查本机端口'),async()=>{
   if(!xsAllowed&&!await xsAccess(true))return
   try{alive.textContent=await picReady(prefs().port)?xt('端口可连接，尚未验证图床。'):xt('请启动 PicGo。')}
   catch{alive.textContent=xt('请核对域名和端口。')}
  },'xs-plain')
  const retry=n&&Object.keys(d.waitingCos||{}).length?optBox(panel,xt('旧链接验证失败时重新上传，可能产生重复图片和费用。'),false):null
  const old=button(panel,xt('上传并核验已有封面'),async()=>{
   if(!this.confirmed){this.confirmed=true;old.textContent=xt('确认上传 ')+n+xt(' 张至当前图床');return}
   this.busy=true;ok.disabled=old.disabled=true
   try{
    await view.ui.ready()
    const result=await copyCovers(view,status=>alive.textContent=status,()=>this.closed,!!retry?.checked)
    await view.applyData(result.data)
    new Notice(xt('已核验 ')+result.n+xt(' 张，')+result.errors+xt(' 张保留本地。'))
    this.close()
   }catch{alive.textContent=xt('更新失败。请先核对收藏和 PicGo 相册，避免重复上传。')}
   finally{this.busy=false;ok.disabled=false}
  },'xs-plain')
  const refresh=()=>{
    consent.checked=false;panel.hidden=!enabled.checked;this.confirmed=false;old.textContent=xt('迁移已有封面（')+n+xt(' 张）')
    try{const p=prefs();old.disabled=!n||!enabled.checked||!d.useCos||view.approvedCloud?.host!==p.host||view.approvedCloud?.port!==p.port}
    catch{old.disabled=true}
  }
  enabled.onchange=host.oninput=port.oninput=()=>{if(retry)retry.checked=false;refresh()}
  if(retry)retry.onchange=refresh
  refresh()
  const actions=element(c,'div','xs-actions')
  const ok=button(actions,xt('保存设置'),async()=>{
   try{
    await view.ui.ready()
    const next=structuredClone(view.data)
    next.hideCovers=hide.checked;next.useCos=enabled.checked
    try{next.coverFolder=xsDirectory(folder.value)}catch{alive.textContent=xt('请填库内相对路径，用 / 分隔，或留空。');return}
    let approved=null
    if(enabled.checked){
     if(!consent.checked){alive.textContent=xt('请先勾选确认图片域名和端口。');return}
     if(!xsAllowed&&!await xsAccess(true))return
     try{approved=prefs()}catch{alive.textContent=xt('请检查图床域名是否受支持，以及端口是否正确。');return}
     next.cosHost=approved.host;next.picPort=approved.port
    }
    await view.applyData(next,()=>{
     view.approvedCloud=approved
     for(const [h,box] of access)if(box.checked)xsTrustedImages.add(h);else xsTrustedImages.delete(h)
     if(approved&&!xsTencentHost(approved.host))xsTrustedImages.add(approved.host)
     if(xsOwner)xsRemember()
    })
    setFolderVisibility(next.hideCovers,view.loc.legacyFolder,view.app.workspace)
    this.close()
   }catch{alive.textContent=xt('保存设置失败，请检查收藏是否被改动。')}
  },'mod-cta')
  button(actions,xt('取消'),()=>this.close())
 }
 onClose(){this.closed=true;this.contentEl.empty()}
}
// 重新匹配只更新推荐。手动修改、明确取消的勾选及已保存记录优先。
function xsReassign(rows,raw,data,workId,targets){
 const fresh=deriveRows(raw,data)
 const map=new Map(fresh.rows.map(r=>[r.id,r]))
 for(const row of rows){
   const rec=map.get(row.id)
   if(!rec)continue
   row.reason=rec.reason;row.reasonKey=rec.reasonKey;row.matchedWork=rec.work
   if(targets.has(row.id)){
     row.work=workId;row.manual=true
     if(!row.touched)row.selected=!!(row.work&&row.category)
   }else if(!row.manual){
     row.work=rec.work
     if(!row.touched)row.selected=!!(row.work&&row.category)
   }
 }
 return fresh.audit
}
class LikeFlow extends Modal{
 constructor(view,link=''){super(view.app);this.view=view;this.link=link}
 onOpen(){
  xsLocalRoot(this.modalEl);this.modalEl.addClass('xf-modal');this.modalEl.addClass('xf-wide');this.view.imports??=new Set();this.view.imports.add(this)
  const view=this.view,c=this.contentEl
  this.modalEl.addClass('xs-modal');c.empty()
  this.nav=xsImportNav(this,c)
  this.rows=[];this.run=0;this.closed=false
  const line=element(c,'div','xin-file')
  const option=element(c,'div','xf-opt')
  const auto=optBox(option,xt('自动存入已匹配原作和分类的卡片'),false)
  auto.onchange=()=>{this.notice.textContent=auto.checked?xt('未匹配的卡片仍会留给你确认。'):''}
  const controls=this.nav.bar
  const source=element(c,'div','xf-section'),notice=element(c,'div','xf-info')
  notice.setAttribute('role','status')
  const body=element(c,'div','xf-content')
  const foot=element(c,'div','xf-foot')
  const media=element(foot,'span','xf-foot-label',view.data.useCos?xt('保存在线封面会上传到 PicGo，失败时保存在本机'):xt('缺图时沿用原作封面'))
  const save=button(foot,xt('存入所选'),()=>this.store(),'mod-cta')
  const more=button(foot,xt('下一批'),()=>this.advance(),'xs-plain')
  const stop=button(foot,xt('完成'),()=>this.close())
  save.hidden=more.hidden=true
  Object.assign(this,{line,auto,option,controls,source,notice,body,save,more,stop,media,foot})
  element(line,'p','xin-file-hint',xt('解压 X 归档，选择 data 文件夹里的 like.js。可多选分卷。'))
  picker(line,xt('选择 like.js 文件'),'.js,.json',async files=>{
    if(this.busy||this.reading)return
    if(files.length>100||files.reduce((n,f)=>n+f.size,0)>67108864)throw Error('large')
    this.clear();this.stage('archive')
    const token=this.run
    this.reading=true;this.line.inert=this.controls.inert=this.option.inert=true
    try{
     const raw=[]
     for(const file of files){
       const rows=likeArchive(await file.text())
       if(this.closed||token!==this.run)return
       for(const row of rows)raw.push(row)
     }
     if(!raw.length)throw Error('empty')
     await this.startRows(raw,xt('本机归档'))
    }catch{notice.textContent=xt('没有读到喜欢记录。请在解压后的 data 目录选择 like.js，可多选分卷。')}
    finally{this.reading=false;this.line.inert=this.controls.inert=this.option.inert=false}
  },true)
  const tips=element(line,'details','xf-help')
  element(tips,'summary','',xt('怎么导出？'))
  element(tips,'p','',xt('X → 更多 → 设置和隐私 → 你的账号 → 下载你的数据档案 → 验证 → 请求数据。收到通知后下载 ZIP，解压后只选 data 里的 like.js。整包可能含私信，请勿上传或放进同步库。'))
  this.stage(this.link?'browse':'home')
 }
 online(){
   if(this.reading||this.busy)return
   this.clear()
   this.stage('api')
   const s=this.source
   this.notice.textContent=xt('在系统浏览器授权，仅读取本次喜欢。取消不会撤销已产生的费用。')
   element(s,'p','xf-help',xt('仅用你自己的 X 开发者应用（原生公开客户端）。回调地址 ')+xsCallback)
   const line=element(s,'div','xf-form')
   const client=field(line,'Client ID','client',xt('只填公开 ID，切勿填写密钥'))
   client.autocomplete='off';client.spellcheck=false;client.maxLength=160
   const goal=choices(field(line,xt('最多读取'),'goal','','select'),[10,50,100,200].map(n=>[n,n+xt(' 条')]),10)
   const go=button(line,xt('授权并读取'),()=>this.request(client.value.trim(),Number(goal.value)),'mod-cta')
   const confirm=optBox(s,xt('我确认使用自己的应用，已知 X 接口可能收费'),false)
   const change=()=>go.disabled=!confirm.checked||!/^[a-zA-Z0-9_-]{8,160}$/.test(client.value.trim())
   client.oninput=confirm.onchange=change;change()
 }
 async request(client,goal){
   if(!xsAllowed&&(!await xsAccess(true)||this.closed))return
   if(this.reading||this.closed)return
   const token=++this.run
   this.ctl=new AbortController()
   this.reading=true;this.option.inert=true
   this.source.replaceChildren()
   this.notice.textContent=xt('请核对浏览器里的 X 账号和授权范围。两分钟内未授权会自动停止。')
   button(this.source,xt('取消读取'),()=>{this.clear();this.notice.textContent=xt('已停止，不会自动重试。')},'xs-plain')
   try{
     const {raw,warning}=await xsReadOnline(client,goal,this.ctl.signal,msg=>{if(token===this.run)this.notice.textContent=msg})
     if(this.closed||token!==this.run)return
     this.source.replaceChildren()
     await this.startRows(raw,xt('X 官方接口')+(warning?' · '+warning:''))
   }catch(e){
     if(this.closed||token!==this.run)return
     this.clear()
     this.notice.textContent=({scope:xt('授权范围异常，已停止。'),denied:xt('没有获得授权。'),timeout:xt('授权超时。'),port:xt('本机回调端口不可用。'),http429:xt('X 暂时限流。'),http402:xt('请检查 X 开发者余额。'),http401:xt('未授权。'),http403:xt('请检查应用的读取权限。')})[e.message]||xt('读取失败，请核对网络、应用和回调地址。')
     this.notice.textContent+=xt(' 不会自动重试。')
   }finally{if(token===this.run){this.reading=false;this.option.inert=false}}
 }
 async startRows(raw,source){
   const {fresh,skipped,check}=xsFresh(raw,this.view.data)
   this.check=check.slice(0,200)
   this.queue=fresh
   this.prefix=source+' · '+raw.length+xt(' 条，已跳过 ')+skipped+xt(' 条重复或无效记录')
   await this.advance()
 }
 async advance(){
   if(this.busy||this.closed)return
   if(this.rows.length&&!this.skipConfirmed){
     this.skipConfirmed=true;this.more.textContent=xt('确认跳过剩余 ')+this.rows.length+xt(' 条');return
   }
   this.skipConfirmed=false
   this.source.replaceChildren();this.body.replaceChildren()
   this.line.hidden=this.option.hidden=true
   await this.offer(this.queue.splice(0,200),this.prefix,this.auto.checked)
 }
 clear(){
  this.run++;this.endPicker?.();this.endPicker=null;this.ctl?.abort();this.queue=[];this.check=[];this.skipConfirmed=false;this.more.hidden=true;this.reading=false;this.option.inert=false;this.raw=null;this.audit=[]
  this.source.replaceChildren();this.body.replaceChildren();this.rows=[];this.save.hidden=true
  this.leaveGuest=null;this.stage('home')
 }
 newWork(targets=[]){
  if(this.busy||this.closed)return
  const list=this.body.querySelector('.xf-rows'),pos=list?.scrollTop||0
  const expanded=!!this.body.querySelector('details[open]'),token=this.run
  const ids=new Set(targets.map(r=>r.id))
  new OriginalForm(this.view,w=>{
    if(this.closed||this.run!==token)return
    if(!this.raw){
      this.notice.textContent=xt('已新增《')+w.title+xt('》，读取时会按新资料识别。')
      return
    }
    this.audit=xsReassign(this.rows,this.raw,this.view.data,w.id,ids)
    this.render()
    const out=this.body.querySelector('.xf-rows')
    if(out)out.scrollTop=pos
    if(expanded&&this.body.querySelector('details'))this.body.querySelector('details').open=true
    this.notice.textContent=this.summary+xt(' · 已新增《')+w.title+xt('》')+(ids.size?xt('，已指定 ')+ids.size+xt(' 篇'):xt('，已重新匹配。'))
  }).open()
 }
 words(){
  this.clear();this.stage('words')
  const view=this.view
  const works=collectionBin(view.data).live()
  this.notice.textContent=xt('这里填作品简称和 CP 名。英文名、主创和角色别名在「编辑原作」里填写。')
  const edit=works.map(w=>{
   const t=field(this.body,w.title,'words',xt('别名、CP 名或话题，多个用逗号分开'))
   t.value=workLabels(w).join('，');return [w.id,t]
  })
  button(this.body,xt('保存识别词'),async()=>{
    try{
     await view.ui.ready();const d=structuredClone(view.data)
     for(const [id,t] of edit)d.works.find(w=>w.id===id).aliases=[...new Set(t.value.split(/[,，、;\n；]+/).map(x=>norm(x).replace(/^[#＃]/,'').slice(0,72)).filter(Boolean))].slice(0,80)
     await view.applyData(d)
     this.clear();this.notice.textContent=xt('已更新，以后读取会使用这些识别词。')
    }catch{this.notice.textContent=xt('识别词未保存，检查本地文件。')}
  },'mod-cta')
 }
 async offer(raw,label,auto,manual=false){
   this.stage('review')
   const {rows,invalid,audit}=deriveRows(raw,this.view.data)
   this.audit=this.check?.length?deriveRows(this.check,this.view.data).audit:audit;this.check=[];this.raw=raw
   if(manual){
     const picks=new Map(raw.map(p=>[statusURL(p.url)?.id,p]))
     for(const r of rows){
       const p=picks.get(r.id)
       if(!p)continue
       r.work=workChoices(this.view.data).some(([id])=>id===p.pickedWork)?p.pickedWork:''
       r.manual=!!r.work;r.category=likeKinds.includes(p.pickedKind)?p.pickedKind:''
       r.title=xsLikeTitle(r.author,r.category)+' · '+r.id.slice(-5)
       r.selected=!!(r.work&&r.category)
       r.reason=xt('手动挑选')
     }
   }
   this.rows=rows
   this.summary=label+xt(' · 本批 ')+rows.length+xt(' 条候选')+(invalid?xt(' · 无效 ')+invalid+xt(' 条'):'')
   this.notice.textContent=this.summary
   if(auto&&this.view.data.useCos&&rows.some(r=>r.selected&&r.media)){
     this.notice.textContent+=xt(' · 含联网封面，请确认后再保存到图床。');this.render()
   }else if(auto&&rows.some(r=>r.selected))await this.store()
   else this.render()
 }
 count(){
  this.more.hidden=!this.queue?.length
  if(!this.more.hidden&&!this.skipConfirmed)this.more.textContent=xt('下一批 · 还剩 ')+this.queue.length+xt(' 条')
  this.line.hidden=this.option.hidden=true
  const n=this.rows.filter(r=>r.selected).length
  this.save.textContent=xt('存入所选 ')+n+xt(' 篇')
  this.save.disabled=!n
  this.save.hidden=!this.rows.length
 }
 render(){
   const body=this.body;body.replaceChildren()
   const works=workChoices(this.view.data)
   if(this.audit?.length){
     const report=element(body,"details","xc-audit")
     element(report,"summary","",xt('核对已收藏的 ')+this.audit.length+xt(' 篇 · ')+this.audit.filter(x=>x.equal).length+xt(' 篇与原归属一致'))
     element(report,"p","xf-help",xt('只核对前 200 篇已收藏记录，不修改原归属。'))
     const list=element(report,"div","xc-audit-list")
     for(const row of this.audit){
       const line=element(list,"div","")
       element(line,"b","",row.title+" · "+row.work)
       element(line,"span","",row.equal?xt('一致'):row.suggestion?xt('也可能属于《')+row.suggestion+xt('》'):xt('保留原归属'))
       element(line,"small","",row.reason)
     }
   }
   if(!this.rows.length){element(body,'p','xf-help',xt('没有需要再处理的卡片。'));if(!this.queue?.length)button(body,xt('继续导入'),()=>this.clear(),'xs-plain');this.count();return}
   this.source.replaceChildren()
   this.line.hidden=this.option.hidden=true
   const bulk=element(body,'div','xf-bulk')
   const toggle=button(bulk,xt('全选'),()=>{const newState=this.rows.some(r=>!r.selected);this.rows.forEach(r=>{r.selected=newState;r.touched=true});this.render()},'xs-plain')
   const syncToggle=()=>{toggle.textContent=this.rows.every(r=>r.selected)?xt('取消全选'):xt('全选')}
   syncToggle()
   const dest=choices(element(bulk,'select'),[['',xt('所选移到…')],['+',xt('＋ 新增原作并归入')],...works],'')
   dest.setAttribute('aria-label',xt('批量选原作'))
   dest.onchange=()=>{
    if(dest.value==='+'){dest.value='';this.newWork(this.rows.filter(r=>r.selected));return}
    if(dest.value){for(const r of this.rows)if(r.selected){r.work=dest.value;r.manual=true}this.render()}
   }
   button(bulk,xt('＋ 新增原作'),()=>this.newWork(),'xs-plain')
   const kind=choices(element(bulk,'select'),[['',xt('批量分类…')],...likeKinds.map(x=>[x,xt(x)])],'')
   kind.setAttribute('aria-label',xt('批量分类'))
   kind.onchange=()=>{if(kind.value){for(const r of this.rows)if(r.selected)r.category=kind.value;this.render()}}
   button(bulk,xt('重新读取'),()=>{this.clear();this.notice.textContent=xt('已返回。未存入的候选不会保留。')},'xs-plain')
   const list=element(body,'div','xf-rows')
   for(const r of this.rows){
    const row=element(list,'div','xf-row'),tick=element(row,'input')
    tick.type='checkbox';tick.checked=r.selected;tick.setAttribute('aria-label',xt('选择 ')+r.title)
    const sync=()=>{row.classList.toggle('picked',tick.checked);r.selected=tick.checked;syncToggle();this.count()}
    tick.onchange=()=>{r.touched=true;sync()};row.classList.toggle('picked',r.selected)
    const art=element(row,'div','xf-photo')
    const showKind=()=>{art.textContent=xt(r.category||'X')}
    if(r.cover&&this.view.loc.demo){const im=element(art,'img');im.onerror=showKind;im.alt='';im.src=this.view.sourceFor(r.cover)}
    else if(r.media&&xsAllowed){
      const img=element(art,'img')
      img.crossOrigin='anonymous';img.referrerPolicy='no-referrer';img.loading='lazy';img.alt=''
      img.onerror=showKind
      img.src=r.media
    }else showKind()
    const main=element(row,'div','xf-main')
    const titleBox=element(main,'label','xs-title-input')
    const name=element(titleBox,'input')
    element(titleBox,'span','',xt('改名'))
    name.placeholder=xt('输入作品标题')
    name.type='text';name.value=r.title;name.maxLength=90;name.setAttribute('aria-label',xt('作品标题'))
    name.oninput=()=>{r.title=name.value;tick.setAttribute('aria-label',xt('选择 ')+r.title)}
    const line=element(main,'div','xf-reason')
    if(r.author)element(line,'span','xs-writer',r.author)
    const a=element(line,'a','xs-open-post',xt('查看原帖 ↗'));a.href=r.url;a.rel='noopener noreferrer';a.target='_blank'
    const why=element(main,'div','xs-why')
    const explain=()=>{
      const title=works.find(([id])=>id===r.work)?.[1]
      why.textContent=r.manual?(title?xt('手动指定《')+title+xt('》'):xt('请选原作')):r.reason
      why.title=line.title=r.manual?xt('自动判断 · ')+r.reason:r.reason
    }
    explain()
    const assignment=element(row,'div','bm-import-dest')
    const w=choices(element(assignment,'select'),[['',xt('选原作')],['+',xt('＋ 新增原作')],...works],r.work)
    xsImportOrigin(assignment,r)
    const meta=element(row,'div','xs-status')
    const t=choices(element(meta,'select'),[['',xt('分类')],...likeKinds.map(x=>[x,xt(x)])],r.category)
    const serial=choices(element(meta,'select'),xsSerialOptions,xsSerial(r.serial))
    serial.setAttribute('aria-label',xt('连载状态'));serial.onchange=()=>{r.serial=xsSerial(serial.value)}
    xsReviewTarget(r,this.notice,w,name,t)
    w.setAttribute('aria-label',xt('归属原作'));t.setAttribute('aria-label',xt('衍生作品分类'))
    // Filling missing details may select a new candidate, but never override an explicit opt-out.
    const syncDetails=()=>{
      if(!r.touched&&r.work&&r.category)tick.checked=true
      sync()
    }
    w.onchange=()=>{
     if(w.value==='+'){w.value=r.work;this.newWork([r]);return}
     r.manual=true;r.work=w.value;syncDetails();explain()
    }
    t.onchange=()=>{r.category=t.value;if(!art.firstElementChild)showKind();syncDetails()}
   }
   this.count()
 }
 async store(){
  if(this.busy||this.closed)return
  const view=this.view,picked=this.rows.filter(r=>r.selected)
  if(!picked.length)return
  if(picked.some(r=>r.checkInput?.()))return
  if(picked.some(r=>!r.work||!r.category||!norm(r.title))){this.notice.textContent=xt('请为勾选的每篇补齐原作、分类和标题。');return}
  this.busy=true;this.more.disabled=true;this.skipConfirmed=false;this.ctl=new AbortController()
  for(const z of [this.body,this.controls,this.option,this.line])z.inert=true
  this.save.disabled=true
  const complete=[]
  let missing=0,local=0
  try{
   await view.ui.ready()
   const next=structuredClone(view.data)
   const start=JSON.stringify(view.data)
   for(const row of picked){
    if(this.closed)return
    this.notice.textContent=xt('正在存入第 ')+(complete.length+1)+' / '+picked.length+xt(' 篇…')
    const r={...row};delete r.checkInput
    if(r.media){
     try{
      const {bytes}=await download(r.media,'黑色错误',true,this.ctl.signal)
      if(this.closed)return
      const photo={bytes,ext:format(bytes)}
      r.cover=await withCover(view,uid(),photo,next)
      if(next.useCos&&goodLocal(r.cover))local++
     }catch{missing++}
    }else if(!r.cover)missing++
    complete.push(r)
   }
   if(this.closed||JSON.stringify(view.data)!==start)throw Error('stale')
   if(commitLikes(next,complete)!==picked.length)throw Error('duplicate')
   await view.applyData(next)
   this.rows=this.rows.filter(x=>!x.selected)
   this.summary+= xt(' · 已存 ')+picked.length+xt(' 篇')
   this.notice.textContent=this.summary+(missing?' · '+missing+xt(' 篇沿用原作封面'):'')+(local?' · '+local+xt(' 张暂存本地'):'')+(this.rows.length?xt(' · 剩余 ')+this.rows.length+xt(' 条未存入'):'')
  }catch{this.notice.textContent=xt('未更新收藏。请核对文件是否被改动后再试。已传至图床的封面不会被删除。')}
  finally{this.more.disabled=false;this.busy=false;for(const z of [this.body,this.controls,this.option,this.line])z.inert=false;if(!this.closed)this.render()}
 }
 onClose(){this.closed=true;this.endPicker?.();this.endPicker=null;this.view.imports?.delete(this);this.raw=null;this.queue=[];this.check=[];this.rows=[];this.closed=true;this.run++;this.ctl?.abort();this.contentEl.empty()}
}

export { CloudPanel, LikeFlow, choices, optBox, setFolderVisibility, workChoices, xsImportOrigin, xsReviewTarget, xsSessionLabel }
