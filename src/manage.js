import { TYPE, locations } from './desktop.js'
import { choices, optBox } from './import-ui.js'
import { Modal, Notice, button, element, picker } from './legacy.js'
import { xsStrings } from './locale-data.js'
import { xsLang, xsLocalRoot, xt } from './locale.js'
import { xsAccess, xsLocationNote, xsPathLabel, xsRemember } from './preferences.js'
import { xsAuto, xsCheckLocation, xsContext, xsIssueText, xsListBackups, xsLoadSnapshot, xsMoveShelf, xsRestoreShelf, xsScanPictures, xsSetConfig, xsShelfPath, xsSnapshot, xsSnapshots, xsWithShelf } from './storage.js'
// UI text uses English when a translation is not yet available.
function xsWord(cn,en){return xsLang==='zh'?cn:(xsStrings[xsLang]?.[cn]??(xsLang==='zh-TW'?cn:en))}
function xsNetworkNotes(root){
 const d=element(root,'details','xs-net-details')
 element(d,'summary','',xsWord('何时联网、发送什么？','When does the plugin connect?'))
 for(const [cn,en] of [
 ['输入作品名停顿约 1 秒，勾选自动搜索时会向所选来源发送名称与英文名。别名与 CP 标签需另勾选。','If auto-search is enabled, titles go to selected sources after a one-second pause. Aliases require another opt-in.'],
 ['影视使用 TVmaze 或 TMDB。勾选短喵后，自动搜索、点击搜索或批量补图会发送片名和英文名，不发送别名和 CP 标签。其他类型可向 Bangumi 发送名称与类型。链接补全会读取对应平台的公开页和图片。','Film and TV use TVmaze or TMDB. If selected, ShortMew receives titles for automatic, manual or batch searches, without aliases or pairing tags. Bangumi receives titles and media types. Link previews read public pages and images.'],
 ['自定义平台按网站授权。自动补全只向该站及支持的预览服务请求作品信息和缩略图，不携带登录信息。主动打开内嵌网页时，页面还可能加载第三方资源。可在设置中清除授权。','Allow auto-fill per site. Automatic requests go to that site and supported preview services without login cookies. Pages you open in the embedded browser may also load third-party resources. Clear permissions in settings.'],
 ['内嵌浏览会连接对应平台，自动滚动需主动选择。联网时可加载腾讯云和已确认域名的封面。PicGo 上传另行开启。','Embedded pages connect to their platforms. Auto-scroll is opt-in. Cloud covers load online. PicGo uploads require separate approval.'],
 ['自动备份只读本机文件。导出云端原图或检测云图需要再勾选。关闭联网不会撤回已发出的请求。','Auto backups stay local. Cloud verification or export requires an explicit selection. Turning off access cannot recall previous requests.']
 ])element(d,'p','',xsWord(cn,en))
}
function xsThemeMenu(parent,plugin){
 const row=element(parent,'label','xs-pref-line')
 element(row,'strong','',xsWord('背景风格','Appearance'))
 const select=choices(element(row,'select'),[['host',xsWord('跟随 Obsidian 主题','Match Obsidian')],['petal',xsWord('原版 · 浅绿花笺','Original pale green')]],plugin.xsLook||'host')
 select.onchange=()=>{
  plugin.xsLook=select.value;xsRemember()
  for(const l of plugin.app.workspace.getLeavesOfType(TYPE))l.view?.contentEl?.querySelector('.cv-app')?.setAttribute('data-xs-look',select.value)
 }
}
function xsBackupUI(parent,plugin,tab){
 const root=element(parent,'section','xs-backups')
 const say=xsWord,a=plugin.app.vault.adapter
 element(root,'h3','',say('备份与恢复','Backup and restore'))
 const message=element(root,'p','xs-backup-state')
 message.setAttribute('role','status')
 const date=s=>s.slice(s.lastIndexOf('/')+1).replace('.json','')
 const line=()=>element(root,'div','xs-back-row')
 const path=file=>file
 const progress=t=>{message.textContent=t}
 const result=(r)=>say('已保存到 ','Saved to ')+path(r.file)+' · '+r.works+say(' 部原作、',' works, ')+r.items+say(' 件衍生作品（含最近删除）',' fanworks (includes deleted entries)')+' · '+r.assets.length+say(' 张图片',r.assets.length===1?' image':' images')+(r.remote.length?' · '+r.remote.length+say(' 张仅含云端链接',' cloud links only'):'')+(r.missing.length?' · '+say('缺图或不可用 ','Unavailable ')+r.missing.join('、'):'')
 let working=false
 const safe=fn=>async()=>{
  if(working)return
  working=true;root.setAttribute('aria-busy','true');actions.replaceChildren()
  progress(say('正在检查…','Checking…'))
  try{await fn()}catch(err){
   const reason={
    'invalid-backup':say('备份格式不正确或内容不完整，未替换收藏。请重新导出或选择其他备份。','Invalid or incomplete backup. Nothing was replaced. Export again or choose another backup.'),
    exists:say('目标已有存档或同名文件，未覆盖。请换空目录。','Destination in use. Choose an empty folder.'),
    directory:say('请填库内相对路径，例如 收藏/心上生花。','Enter a vault-relative folder, e.g. Media/Library.'),
    changed:say('存档发生变化，请重新打开设置再试。','Collection changed. Reopen settings.'),
    checksum:say('校验不通过，未替换收藏。请改选其他备份。','Checksum failed. Nothing was replaced. Choose a different backup.'),
    missing:say('部分封面缺失，请先检测。原路径未改变。','Some covers are missing. Run the check first.'),
    same:say('已使用此目录。','Already using this folder.'),
    oversize:say('单文件过大，请改用本地快照。','Too large for a single file. Use a local snapshot.'),
    readonly:say('无法读取目录或创建备份，请检查路径。','Cannot access the folder or create a backup.')
   }
   progress(xsIssueText(plugin,err.message)||reason[err.message]||say('操作未完成，请检查文件格式、空间和权限。','Operation failed. Check file format, space and permissions.'))
  }finally{root.removeAttribute('aria-busy');working=false}
 }
 const move=line(),folder=element(move,'input','xs-storage-folder')
 folder.type='text';folder.value=plugin.xsConfig?.folder||''
 folder.placeholder=say('库内目录，如 收藏/心上生花','Vault folder, e.g. Media/Library')
 folder.setAttribute('aria-label',say('收藏存储目录','Collection folder'))
 button(move,say('迁移目录','Move storage'),safe(async()=>{
  await xsCheckLocation(plugin)
  const next=xsShelfPath(folder.value)
  progress(say('将复制收藏与默认封面到 ','Copy collection and default covers to ')+path(locations(plugin,next).index)+say('。保留旧文件，完成后请重开收藏。',' · Old files stay in place. Reopen the collection afterwards.'))
  button(actions,say('确认迁移','Confirm move'),safe(async()=>{
   const to=await xsWithShelf(plugin,()=>xsMoveShelf(plugin,next))
   tab.display();plugin.xsRefreshAccess?.();new Notice(say('已切换到 ','Switched to ')+path(to))
  }),'mod-cta')
 }),'xs-plain')
 const auto=optBox(root,say('每天首次保存时自动备份','Back up on the first save each day'),xsAuto(plugin))
 auto.onchange=safe(async()=>{try{await xsWithShelf(plugin,()=>xsSetConfig(plugin,{...plugin.xsConfig,automatic:auto.checked}));progress(xt('已保存'))}catch(e){auto.checked=xsAuto(plugin);throw e}})
 element(root,'code','xs-back-path',say('库内备份目录 · ','Vault backup folder · ')+xsSnapshots)
 element(root,'p','',say('升级首次读取时、迁移和恢复前单独备份。快照保存在库内，可能随库同步。请把导出文件另存一份。','Extra snapshots before migration or restore and at first launch after updates. Vault backups may sync. Keep a separate copy.'))
 const cloud=optBox(root,say('此次检测或导出包含云端图片，需联网','Include cloud images in this check or export (online)'),false)
 const group=line()
 const operation=(label,fn)=>button(group,label,safe(async()=>{
  if(cloud.checked&&!await xsAccess(true)){cloud.checked=false;progress(xt('离线模式'));return}
  await xsWithShelf(plugin,async()=>{
   const ctx=await xsContext(plugin)
   await fn(ctx)
  })
 }),'xs-plain')
 operation(say('导出完整收藏','Export collection'),async ctx=>{
  const r=await xsSnapshot(ctx,ctx.raw||JSON.stringify(ctx.data),'export',cloud.checked)
  progress(result(r))
  button(actions,xt('复制'),async()=>{try{await navigator.clipboard.writeText(xsPathLabel(a.getBasePath?.()||'',r.file))}catch{progress(path(r.file))}},'xs-plain')
 })
 operation(say('检测缺图','Check covers'),async ctx=>{
  const r=await xsScanPictures(ctx,ctx.data,cloud.checked)
  const blank=ctx.data.works.filter(w=>!w.cover).length
  progress(r.assets.length+say(' 张可用',' available')+' · '+blank+say(' 部未设封面',' works without covers')+' · '+r.remote.length+say(' 张云图未检查',' cloud images skipped')+' · '+(r.missing.length?say('缺图或不可用 ','Unavailable ')+r.missing.join('、'):say('未发现缺失文件','No missing files found')))
 })
 const restore=async(text,internal)=>{
  await xsCheckLocation(plugin)
  let prepared
  try{prepared=await xsLoadSnapshot(plugin,text,internal)}
  catch(e){if(e instanceof SyntaxError||e instanceof TypeError||e.message==='format')throw Error('invalid-backup');throw e}
  const file=locations(plugin).index,expected=await a.exists(file)?await a.read(file):null
  progress(say('将替换当前收藏，替换前会备份。','Restore replaces the collection after backing it up. ')+prepared.data.works.length+say(' 部原作，',prepared.data.works.length===1?' work, ':' works, ')+prepared.images.size+say(' 张图片。',prepared.images.size===1?' image. ':' images. ')+(prepared.legacy?say('旧清单不含图片，需保留旧图。','Legacy JSON needs its original images.'):prepared.missing||prepared.remote?say('部分封面仅保留原路径或链接。','Some images only have paths or links.'):''))
  button(actions,say('确认恢复','Restore now'),safe(async()=>{
   await xsWithShelf(plugin,()=>xsRestoreShelf(plugin,prepared,expected))
   await refresh();progress(say('恢复成功，请重新打开收藏。','Restored. Reopen the collection.'))
  }),'mod-cta')
  button(actions,xt('取消'),()=>{actions.replaceChildren();progress('')},'xs-plain')
 }
 picker(group,say('从文件恢复','Import backup'),'.xsb,.json',async([file])=>safe(async()=>{
  if(file.size>260*1024*1024)throw Error('oversize')
  await restore(await file.text(),false)
 })())
 const row=line(),versions=element(row,'select','xs-snapshot-list')
 versions.setAttribute('aria-label',say('本地快照','Local snapshots'))
 const restoreBtn=button(row,say('恢复快照','Restore snapshot'),safe(async()=>restore(await a.read(versions.value),true)),'xs-plain')
 const actions=line()
 async function refresh(){
  const files=await xsListBackups(a)
  const types={upgrade:say('升级前','Upgrade'),daily:say('每日','Daily'),move:say('迁移前','Move'),restore:say('恢复前','Restore')}
  const entries=files.map(f=>{const [key,day]=date(f).split(/-(?=\d{4}-)/);return [f,(types[key]||key)+' · '+day.slice(0,19).replace('T',' ').replace(/-(?=\d{2}(-\d{2})?$)/g,':')+' UTC']})
  choices(versions,entries.length?entries:[['',say('还没有本地快照','No snapshots yet')]],files[0]||'')
  restoreBtn.disabled=!files.length
 }
 versions.onchange=()=>{actions.replaceChildren();progress('')}
 folder.oninput=versions.onchange
 Promise.resolve(plugin.xsStorage).then(()=>{folder.value=plugin.xsConfig?.folder||'';auto.checked=xsAuto(plugin)
  if(plugin.xsIssue&&!working)progress(xsIssueText(plugin,plugin.xsIssue))
  return refresh()}).catch(()=>progress(say('快照目录不可用','Backup folder unavailable')))
}

// Standalone route. Do not rely on the internal app.setting object.
function xsOpenBackup(plugin){
 class BackupDialog extends Modal{
  onOpen(){
   this.modalEl.addClass('xf-modal')
   this.contentEl.addClass('xf-preferences')
   this.display()
  }
  display(){
   if(this.closed)return
   this.contentEl.empty()
   xsLocalRoot(this.contentEl)
   xsLocationNote(this.contentEl,plugin,plugin.app.workspace.getLeavesOfType(TYPE)[0]?.view)
   xsBackupUI(this.contentEl,plugin,this)
  }
  onClose(){this.closed=true;this.contentEl.empty()}
 }
 new BackupDialog(plugin.app).open()
}

export { xsBackupUI, xsNetworkNotes, xsOpenBackup, xsThemeMenu, xsWord }
