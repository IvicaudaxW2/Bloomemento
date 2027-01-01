import { bpEnd } from './browse-ui.js'
import { xsPicHost, xsTrustedImages } from './cos.js'
import { xsCoverPrefs } from './cover-sources.js'
import { TYPE, locations } from './desktop.js'
import { choices } from './import-ui.js'
import { Modal, Notice, button, element, header } from './legacy.js'
import { xsLanguage, xsLanguageNames, xsSetLanguage, xt } from './locale.js'
import { xsNetworkNotes, xsThemeMenu, xsWord } from './manage.js'
import { xsLogoTMDB } from './official-tmdb.js'
import { xsIssueText } from './storage.js'
// Vault-local preferences. Obsidian API https://docs.obsidian.md/Reference/TypeScript+API/App
// TMDB terms https://developer.themoviedb.org/docs/faq ; approved unmodified asset and attribution in SOURCES.md.
const xsPrefsKey='xinshangshenghua.prefs.v1'
let xsOwner=null,xsAllowed=false,xsDecision=null,xsPrompt=null
// Device and vault local only. A JSON template cannot grant network access.
const xsPublicSites=new Set()
const xsPublicListeners=new Set()
function xsNotifySites(){
 for(const fn of [...xsPublicListeners])fn()
}
function xsSetPublicSite(domain,allow){
 if(!domain)return
 if(allow&&xsAllowed)xsPublicSites.add(domain)
 else xsPublicSites.delete(domain)
 xsNotifySites();xsRemember()
}
const xsOnlineGuests=new Set(),xsConnections=new Set()
function xsBoot(plugin){
 xsOwner=plugin
 let p={}
 try{p=plugin.app.loadLocalStorage(xsPrefsKey)||{}}catch{ /* Missing local preference or closed resource. */ }
 xsPublicSites.clear()
 if(Array.isArray(p.publicSites))for(const host of p.publicSites)if(typeof host==='string'&&host.length<=253)xsPublicSites.add(host)
 xsTrustedImages.clear()
 if(Array.isArray(p.imageHosts))for(const h of p.imageHosts)if(typeof h==='string'&&xsPicHost(h))xsTrustedImages.add(h)
 xsDecision=typeof p.network==='boolean'?p.network:null
 xsAllowed=xsDecision===true
 plugin.xsLook=p.look==='petal'?'petal':'host'
 xsSetLanguage(p.language||'auto')
 plugin.register(()=>{xsPrompt?.close();xsShutdownNet();xsOwner=null})
}
function xsRemember(){
 try{
  if(typeof xsOwner?.app?.saveLocalStorage!=='function')throw Error('unsupported')
  xsOwner.app.saveLocalStorage(xsPrefsKey,{publicSites:[...xsPublicSites],imageHosts:[...xsTrustedImages],network:xsDecision,language:xsLanguage,look:xsOwner.xsLook})
 }catch{new Notice(xt('本次有效，无法保存本机偏好。'))}
}
function xsShutdownNet(){
 xsAllowed=false
 xsNotifySites()
 for(const connection of [...xsConnections]){try{connection.destroy()}catch{ /* Missing local preference or closed resource. */ }}
 xsConnections.clear()
 for(const g of [...xsOnlineGuests]){try{g.remove()}catch{ /* Missing local preference or closed resource. */ }}
 xsOnlineGuests.clear()
 if(xsOwner)xsCoverPrefs.delete(xsOwner.app)
 for(const leaf of xsOwner?.app?.workspace?.getLeavesOfType?.(TYPE)||[]){
  const v=leaf.view
  if(!v||v.disposed)continue
  for(const m of [...(v.imports||[])])if(m.endPicker||m.release)m.close()
  for(const [k,s] of [...(v.bpSessions||[])])void bpEnd(v,k,s)
  v.approvedCloud=null
  if(v.data)v.data.useCos=false
 }
}
function xsGuardConnection(conn){
 if(!xsAllowed){conn.destroy();throw Error('offline')}
 xsConnections.add(conn)
 conn.once('close',()=>xsConnections.delete(conn))
 return conn
}
function xsTrackGuest(g){
 if(!xsAllowed)throw Error('offline')
 xsOnlineGuests.add(g)
 const parent=g.parentNode
 if(parent&&typeof MutationObserver!=='undefined'){
  const ob=new MutationObserver(()=>{if(!g.parentNode){xsOnlineGuests.delete(g);ob.disconnect()}})
  ob.observe(parent,{childList:true})
 }
}
function xsDecisionSet(allow){
 xsDecision=allow
 if(!allow)xsShutdownNet()
 else xsAllowed=true
 xsRemember()
 xsOwner?.xsRefreshAccess?.()
}
function xsAccess(force=false){
 if(xsAllowed)return Promise.resolve(true)
 if(!xsOwner||(!force&&xsDecision===false))return Promise.resolve(false)
 if(xsPrompt)return xsPrompt.result
 let finish
 const result=new Promise(r=>{finish=r})
 const prompt=new class extends Modal{
  onOpen(){
   const c=header(this,xt('允许联网？'),xt('心上生花'))
   this.modalEl.addClass('xf-modal');this.modalEl.addClass('xs-permissions')
   const info=(a,b)=>{const entry=element(c,'div','xs-consent-line');element(entry,'strong','',xt(a));element(entry,'p','',xt(b))}
   info('查封面与补全链接','名称、类型或链接将发送到所选来源，包括 Bangumi。开启自动搜索后，输入停顿时也会查询。')
   info('浏览与导入','内嵌网页会连接对应平台，登录由平台处理。X 归档可离线导入。')
   info('云端图片','允许读取已有云封面。上传到 PicGo 仍需单独开启。')
   element(c,'p','xs-help',xt('仅记住当前设备和库的选择，可在插件设置中更改。'))
   const row=element(c,'div','xs-actions')
   button(row,xt('保持离线'),()=>{xsDecisionSet(false);this.close()},'xs-plain')
   button(row,xt('允许联网'),()=>{xsDecisionSet(true);this.close()},'mod-cta')
  }
  onClose(){xsPrompt=null;this.contentEl.empty();finish(xsAllowed)}
 }(xsOwner.app)
 prompt.result=result;xsPrompt=prompt;prompt.open()
 return result
}
function xsNetAction(action){
 if(xsAllowed)return action()
 return xsAccess(true).then(ok=>{if(ok)return action()})
}
function xsNeedAccess(){if(!xsAllowed)throw Error('offline')}
function xsPathLabel(prefix,dir){
 if(!prefix)return dir
 const sep=prefix.includes('\\')?'\\':'/'
 return prefix.replace(/[\\/]+$/,'')+sep+dir.replaceAll('/',sep)
}
function xsLocationNote(root,plugin,view){
 if(!plugin)return
 if(plugin.xsConfigBroken){
  element(root,'p','xs-storage',xsIssueText(plugin,'config-unreadable'))
  return
 }
 const current=locations(plugin),loc=view?.loc?.index===current.index?view.loc:current,vault=plugin.app.vault
 const base=vault.adapter.getBasePath?.()||''
 const block=element(root,'section','xs-storage')
 element(block,'strong','',xt('收藏存在哪里？'))
 function line(label,rel){
  const r=element(block,'div','xs-storage-row')
  element(r,'span','',xt(label))
  const value=xsPathLabel(base,rel)
  element(r,'code','',value)
  button(r,xt('复制'),async()=>{try{await navigator.clipboard.writeText(value);new Notice(xt('已复制路径'))}catch{new Notice(xt('请手动复制路径'))}},'xs-plain')
 }
 line('收藏数据',loc.index)
 line('默认封面目录',loc.privatePics)
 if(loc.legacyFolder)line('上次使用的封面目录',loc.legacyFolder)
 if(view?.data?.coverFolder)line('自选封面目录',view.data.coverFolder)
 element(block,'p','',xt('卸载前请备份数据文件和封面。隐藏文件夹不会阻止同步。'))
}
function xsCredits(root){
 const d=element(root,'section','xs-credit')
 element(d,'strong','',xt('关于与致谢'))
 const links=element(d,'div','xs-credit-links')
 for(const [name,url] of [[xt('短喵'),'https://www.shortmew.cn/'],['TVmaze · CC BY-SA 4.0','https://www.tvmaze.com/api#licensing'],['Bangumi','https://bgm.tv/'],['TMDB','https://www.themoviedb.org/']]){
  const a=element(links,'a','',name+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer'
 }
 element(d,'p','',xt('感谢短喵授权个人搜索与批量补齐封面，也感谢 TVmaze、Bangumi 和 TMDB 提供作品资料。封面版权归原权利人所有。'))
 const brand=element(d,'a','xs-tmdb');brand.href='https://www.themoviedb.org/';brand.rel='noreferrer noopener';brand.target='_blank'
 const im=element(brand,'img');im.alt='TMDB';im.src=xsLogoTMDB
 element(d,'p','','This product uses the TMDB API but is not endorsed or certified by TMDB.')
}
function xsAppearanceUI(root,plugin,tab){
 const lang=element(root,'label','xs-pref-line')
 element(lang,'strong','',xt('界面语言')+(xt('界面语言')==='Language'?'':' / Language'))
 const select=choices(element(lang,'select'),[['auto',xt('跟随 Obsidian')],...Object.entries(xsLanguageNames)],xsLanguage)
 select.onchange=()=>{
   xsSetLanguage(select.value);xsRemember();tab.display()
   new Notice(xt('重新打开收藏和弹窗后生效。命令名称在重载插件后更新。'))
 }
 xsThemeMenu(root,plugin)
}
function xsConnectivityUI(root,plugin,tab){
 const access=element(root,'div','xs-pref-line')
 element(access,'strong','',xt(xsAllowed?'已允许联网':'离线模式'))
 button(access,xt(xsAllowed?'关闭联网':'允许联网'),async()=>{
  if(xsAllowed)xsDecisionSet(false);else await xsAccess(true)
  tab.display()
 },'xs-plain')
 element(root,'p','',xt('本地收藏和归档无需联网。联网用于浏览平台、查封面、补全链接和读取云端图片。'))
 if(xsPublicSites.size){
  const approved=element(root,'div','xs-pref-line')
  element(approved,'span','',xsWord('自定义平台自动补全','Custom link auto-fill')+' · '+xsPublicSites.size)
  button(approved,xsWord('清除授权','Clear permissions'),()=>{xsPublicSites.clear();xsNotifySites();xsRemember();tab.display()},'xs-plain')
 }
 xsNetworkNotes(root)
 xsLocationNote(root,plugin,plugin.app.workspace.getLeavesOfType(TYPE)[0]?.view)
}

export { xsPublicListeners, xsPublicSites, xsSetPublicSite, xsAccess, xsAllowed, xsAppearanceUI, xsBoot, xsConnectivityUI, xsCredits, xsDecision, xsGuardConnection, xsLocationNote, xsNeedAccess, xsNetAction, xsOwner, xsPathLabel, xsRemember, xsTrackGuest }
