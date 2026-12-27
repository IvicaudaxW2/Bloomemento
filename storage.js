import { xsPhotoBytes } from './album.js'
import { cloudPlan, cosURL, goodLocal, locatePhoto, xsDirectory } from './cos.js'
import { TYPE, collectionCheck, locations, uid, xsLegacyCovers } from './desktop.js'
import { xsFiles, xsNodeCrypto, xsNodePath, xsReleaseVersion } from './imports.js'
import { Notice, format } from './legacy.js'
import { xt } from './locale.js'
import { xsWord } from './manage.js'
// Vault-relative storage and versioned snapshots. Obsidian Team, DataAdapter
// https://docs.obsidian.md/Reference/TypeScript+API/DataAdapter
// Uses Node's built-in SHA-256 for file integrity. https://nodejs.org/api/crypto.html
const xsSnapshots='.xinshangshenghua-backups'
function xsDigest(bytes){return xsNodeCrypto.createHash('sha256').update(bytes).digest('hex')}
const xsStamp=()=>new Date().toISOString().replaceAll(':','-')+'-'+uid().slice(0,8)
const xsDataConfig=p=>(p.manifest.dir||p.app.vault.configDir+'/plugins/'+p.manifest.id)+'/storage.json'
function xsShelfPath(v){
 const path=xsDirectory(v)
 if(path.length>140)throw Error('directory')
 return path
}
async function xsFolder(a,dir){
 let current=''
 const fs=xsFiles,path=xsNodePath
 const base=await fs.realpath(a.getBasePath())
 for(const part of dir.split('/')){
  if(!part||['.','..'].includes(part)||/[\\:]/.test(part))throw Error('directory')
  current=current?current+'/'+part:part
  if(!await a.exists(current))await a.mkdir(current)
  const full=path.join(base,...current.split('/')),stat=await fs.lstat(full)
  if(!stat.isDirectory()||stat.isSymbolicLink()||path.relative(base,await fs.realpath(full)).startsWith('..'))throw Error('directory')
 }
}
async function xsExclusive(a,file,body){
 const fs=xsFiles,path=xsNodePath
 await xsFolder(a,file.slice(0,file.lastIndexOf('/')))
 const full=path.join(a.getBasePath(),...file.split('/'))
 await fs.writeFile(full,body,{flag:'wx'})
 if(xsDigest(await fs.readFile(full))!==xsDigest(body))throw Error('write')
}
async function xsReplace(a,file,before,after){
 if(before===null)return xsExclusive(a,file,after)
 if(typeof a.process==='function')await a.process(file,prior=>{if(prior!==before)throw Error('changed');return after})
 else {if(await a.read(file)!==before)throw Error('changed');await a.write(file,after)}
 if(await a.read(file)!==after)throw Error('write')
}
function xsRows(d){return d.works.flatMap(w=>[w,...w.items])}
function xsCheckTrash(d){
 if(d.removed===undefined)return
 if(!Array.isArray(d.removed))throw Error('trash')
 const works=new Map(d.works.map(w=>[w.id,w])),children=new Map(),seen=new Map()
 for(const event of d.removed){
  if(!event||!Array.isArray(event.ids)||!event.ids.length)throw Error('trash')
  const parent=event.parent
  if(parent!==null&&!works.has(parent))throw Error('trash')
  if(parent!==null&&!children.has(parent))children.set(parent,new Set(works.get(parent).items.map(p=>p.id)))
  const ids=parent===null?works:children.get(parent)
  if(!seen.has(parent))seen.set(parent,new Set())
  for(const id of event.ids){
   if(!ids.has(id)||seen.get(parent).has(id))throw Error('trash')
   seen.get(parent).add(id)
  }
 }
}
function xsNormalize(d){
 if(!d||d.version!==1||!Array.isArray(d.works))throw Error('format')
 for(const w of d.works){
  if(!w||typeof w!=='object')throw Error('format')
  if(w.items===undefined)w.items=[]
  if(!Array.isArray(w.items))throw Error('format')
  for(const entry of [w,...w.items]){
   if(!entry||typeof entry.id!=='string')throw Error('format')
   if(entry.review==null)entry.review=''
   if(entry.rating===undefined)entry.rating=null
  }
 }
 collectionCheck(d)
 if(d.coverFolder)xsDirectory(d.coverFolder)
 xsCheckTrash(d)
 return d
}
async function xsResolve(view,data){
 const {loc,app}=view,a=app.vault.adapter
 for(const [name,folder] of Object.entries(data.coverLocations||{})){
  if(goodLocal(name)&&xsDirectory(folder))loc.paths.set(name,xsDirectory(folder))
 }
 for(const name of cloudPlan(data))if(await a.exists(loc.privatePics+'/'+name))loc.hidden.add(name)
 xsLegacyCovers(loc,app.vault,data)
}
async function xsScanPictures(view,d,online=false,put=null){
 const assets=[],missing=[],remote=[],found=new Set()
 for(const row of xsRows(d)){
  const name=row.cover
  if(!name||found.has(name))continue
  found.add(name)
  if(cosURL(name)&&!online){remote.push(row.title);continue}
  let photo
  try{photo=await xsPhotoBytes(view,name)}catch{missing.push(row.title);continue}
  const hash=xsDigest(photo.bytes)
  if(put)await put(hash,photo.bytes)
  assets.push([name,hash])
 }
 return {assets,missing,remote}
}
async function xsSnapshot(view,raw,mode,online=false){
 const a=view.app.vault.adapter,portable=mode==='export'
 const parsed=JSON.parse(raw),d=xsNormalize(structuredClone(parsed))
 const blobs={},seen=new Set()
 let bytes=0
 const media=await xsScanPictures(view,d,online,async(hash,buf)=>{
  if(seen.has(hash))return
  seen.add(hash)
  if(portable){
   bytes+=buf.length
   if(bytes>160*1024*1024)throw Error('oversize')
   blobs[hash]=buf.toString('base64')
  }else{
   const file=xsSnapshots+'/images/'+hash+'.bin'
   if(!await a.exists(file))await xsExclusive(a,file,buf)
   if(xsDigest(Buffer.from(await a.readBinary(file)))!==hash)throw Error('checksum')
  }
 })
 const payload={schema:'xs-collection-1',at:new Date().toISOString(),mode,data:parsed,...media}
 const archive=JSON.stringify({payload,checksum:xsDigest(JSON.stringify(payload)),...(portable?{blobs}:{})})
 if(portable&&Buffer.byteLength(archive)>260*1024*1024)throw Error('oversize')
 const file=(portable?'Xinshang-Exports/':xsSnapshots+'/')+mode+'-'+xsStamp()+(portable?'.xsb':'.json')
 await xsExclusive(a,file,archive)
 return {file,...media,works:d.works.length,items:xsRows(d).length-d.works.length}
}
async function xsLoadSnapshot(plugin,text,internal=false){
 if(!internal&&Buffer.byteLength(text)>260*1024*1024)throw Error('oversize')
 const doc=JSON.parse(text)
 if(!doc.payload){
  if(internal)throw Error('format')
  const data=xsNormalize(doc)
  return {data,images:new Map(),missing:cloudPlan(data).length,legacy:true}
 }
 const {payload:p,checksum,blobs}=doc
 if(p.schema!=='xs-collection-1'||xsDigest(JSON.stringify(p))!==checksum)throw Error('checksum')
 const d=xsNormalize(p.data),images=new Map(),a=plugin.app.vault.adapter
 for(const [name,hash] of p.assets){
  if(!/^[a-f0-9]{64}$/.test(hash)||(!goodLocal(name)&&!cosURL(name)))throw Error('format')
  const bytes=internal?Buffer.from(await a.readBinary(xsSnapshots+'/images/'+hash+'.bin')):Buffer.from(blobs[hash],'base64')
  if(bytes.length>4194304||xsDigest(bytes)!==hash)throw Error('checksum')
  images.set(name,{bytes,ext:format(bytes)})
 }
 return {data:d,images,missing:p.missing.length,remote:p.remote.length}
}
// A constant marker, with no user paths, distinguishes a lost config from first use.
async function xsRememberMigration(plugin){
 const a=plugin.app.vault.adapter,marker=xsDataConfig(plugin)+'.migrated'
 if(!await a.exists(marker))await xsExclusive(a,marker,'1')
}
async function xsReadConfig(plugin){
 const a=plugin.app.vault.adapter,file=xsDataConfig(plugin)
 const raw=await a.exists(file)?await a.read(file):null
 if(raw===null&&await a.exists(file+'.migrated'))throw Error('config-unreadable')
 const cfg=raw===null?{folder:''}:JSON.parse(raw)
 if(typeof cfg?.folder!=='string'||cfg.folder!==xsShelfPath(cfg.folder)||
    (cfg.automatic!==undefined&&typeof cfg.automatic!=='boolean'))throw Error('format')
 return {raw,cfg:{...cfg,folder:xsShelfPath(cfg.folder)}}
}
async function xsSetConfig(plugin,cfg){
 if(plugin.xsConfigBroken)throw Error('config-unreadable')
 const next=JSON.stringify(cfg,null,2)
 await xsReplace(plugin.app.vault.adapter,xsDataConfig(plugin),plugin.xsConfigText,next)
 plugin.xsConfigText=next;plugin.xsConfig=cfg
}
// Never treat an unreadable or externally changed location as a new vault.
async function xsCheckLocation(plugin){
 if(plugin.xsConfigBroken)throw Error('config-unreadable')
 if(plugin.xsConfigText===undefined)return
 let now
 try{now=await xsReadConfig(plugin)}catch{throw Error('config-unreadable')}
 if(now.raw!==plugin.xsConfigText)throw Error('config-changed')
}
function xsIssueText(plugin,code){
 const say=xsWord
 if(code==='config-unreadable')return say('无法读取 storage.json。请从备份找回配置文件并重载插件。当前不会使用旧目录。','Cannot read storage.json. Restore the configuration from backup and reload the plugin. The old folder will not be used.')
 if(code==='config-changed')return say('存储位置设置已变更。请等同步完成，重载插件后再试。','Storage settings changed. Wait for sync, then reload the plugin.')
 if(code==='missing-index')return say('找不到 ','Missing ')+locations(plugin).index+say('。请检查目录名和同步状态，然后重载。也可在设置中选择完整备份恢复。','. Check the folder name and sync, then reload. You can also restore a complete backup in settings.')
 if(code==='trash')return say('删除记录与作品不匹配。未替换收藏，请改选完整备份。','Deletion history does not match the collection. Nothing was replaced. Choose a complete backup.')
 return ''
}
async function xsContext(plugin,loc=locations(plugin)){
 await xsCheckLocation(plugin)
 const ctx={app:plugin.app,loc,plugin}
 const a=ctx.app.vault.adapter
 ctx.raw=await a.exists(loc.index)?await a.read(loc.index):null
 if(ctx.raw===null&&(plugin.xsConfig?.folder||plugin.xsHadIndex))throw Error('missing-index')
 if(ctx.raw!==null)plugin.xsHadIndex=true
 ctx.data=ctx.raw===null?{version:1,works:[]}:xsNormalize(JSON.parse(ctx.raw))
 await xsResolve(ctx,ctx.data)
 return ctx
}
function xsAuto(plugin){return plugin.xsConfig?.automatic!==false}
async function xsInitStorage(plugin,version=xsReleaseVersion){
 if(plugin.manifest.id==='xs-preview')return
 plugin.xsReadyToWrite=false;plugin.xsIssue=null;plugin.xsConfigBroken=true
 try{
  const {raw,cfg}=await xsReadConfig(plugin)
  plugin.xsConfigBroken=false
  plugin.xsConfig=cfg;plugin.xsConfigText=raw
  if(cfg.folder)await xsRememberMigration(plugin)
  const loc=locations(plugin),a=plugin.app.vault.adapter
  const before=await a.exists(loc.index)?await a.read(loc.index):null
  if(before===null&&(cfg.folder||plugin.xsHadIndex))throw Error('missing-index')
  if(before!==null)plugin.xsHadIndex=true
  if(cfg.version!==version){
   if(before!==null){
    const ctx=await xsContext(plugin,loc)
    const result=await xsSnapshot(ctx,before,'upgrade')
    if(result.missing.length)new Notice(xt('升级备份已保存，部分封面缺失。'))
   }
   await xsSetConfig(plugin,{...cfg,version})
  }
  plugin.xsReadyToWrite=true
 }catch(e){
  plugin.xsIssue=plugin.xsConfigBroken?'config-unreadable':e.message
  new Notice(xsIssueText(plugin,plugin.xsIssue)||xt('未完成升级前备份。已暂停写入，请检查存储目录或从设置恢复。'))
 }
}
async function xsDaily(view,before){
 const plugin=view.plugin,day=new Date().toISOString().slice(0,10)
 if(!plugin||view.loc.demo||!xsAuto(plugin)||!before||plugin.xsBackupDay===day)return
 const a=plugin.app.vault.adapter
 const list=await xsListBackups(a)
 if(!list.some(f=>f.startsWith(xsSnapshots+'/daily-'+day)))await xsSnapshot(view,before,'daily')
 plugin.xsBackupDay=day
}
async function xsListBackups(a){
 if(!await a.exists(xsSnapshots))return []
 const list=(await a.list(xsSnapshots)).files.filter(f=>/\/(daily|upgrade|restore|move|manual)-[\w.-]+\.json$/.test(f))
 return list.sort((a,b)=>b.slice(b.lastIndexOf('/')+1).replace(/^[a-z]+-/,'').localeCompare(a.slice(a.lastIndexOf('/')+1).replace(/^[a-z]+-/,'')))
}
async function xsWithShelf(plugin,fn){
 await plugin.xsStorage
 if(plugin.xsBusy)throw Error('busy')
 plugin.xsBusy=true
 const views=plugin.app.workspace.getLeavesOfType(TYPE).map(l=>l.view).filter(v=>v?.ui&&!v.disposed)
 try{
  for(const v of views){v.contentEl.inert=true;await v.ui.ready()}
  plugin.xsLocked=true
  return await fn()
 }finally{plugin.xsLocked=false;plugin.xsBusy=false;for(const v of views)v.contentEl.inert=false}
}
function xsRefreshViews(plugin){
 for(const leaf of plugin.app.workspace.getLeavesOfType(TYPE))leaf.detach()
 plugin.xsBackupDay=null
}
async function xsMoveShelf(plugin,value){
 const folder=xsShelfPath(value)
 if(!plugin.xsReadyToWrite)throw Error('readonly')
 if(folder===plugin.xsConfig.folder)throw Error('same')
 const ctx=await xsContext(plugin),a=ctx.app.vault.adapter
 const loc=locations(plugin,folder)
 if(await a.exists(loc.index))throw Error('exists')
 if(ctx.raw)await xsSnapshot(ctx,ctx.raw,'move')
 const copy=structuredClone(ctx.data)
 for(const name of cloudPlan(copy)){
   if(ctx.loc.paths.has(name))continue
   const source=locatePhoto(ctx.loc,name)
   if(!await a.exists(source))throw Error('missing')
   const dest=loc.privatePics+'/'+name
   const buf=Buffer.from(await a.readBinary(source))
   if(await a.exists(dest)){if(xsDigest(Buffer.from(await a.readBinary(dest)))!==xsDigest(buf))throw Error('exists')}
   else await xsExclusive(a,dest,buf)
 }
 if(folder)await xsRememberMigration(plugin)
 await xsExclusive(a,loc.index,JSON.stringify(copy,null,2))
 if(ctx.raw!==null&&await a.read(ctx.loc.index)!==ctx.raw)throw Error('changed')
 await xsSetConfig(plugin,{...plugin.xsConfig,folder})
 plugin.xsHadIndex=true
 xsRefreshViews(plugin)
 return loc.index
}
async function xsRestoreShelf(plugin,prepared,expected){
 await xsCheckLocation(plugin)
 if(!plugin.xsConfig)throw Error('readonly')
 xsCheckTrash(prepared.data)
 const a=plugin.app.vault.adapter,loc=locations(plugin)
 const raw=await a.exists(loc.index)?await a.read(loc.index):null
 if(raw!==expected)throw Error('changed')
 let previous
 if(raw!==null){
  try{previous=xsNormalize(JSON.parse(raw))}catch{
   await xsExclusive(a,xsSnapshots+'/damaged-'+xsStamp()+'.txt',raw)
  }
  if(previous){
   const ctx={app:plugin.app,loc,plugin}
   await xsResolve(ctx,previous)
   await xsSnapshot(ctx,raw,'restore')
  }
 }
 const d=structuredClone(prepared.data),refs=new Map()
 d.useCos=false
 delete d.waitingCos
 for(const key of ['cosHost','picPort','coverFolder']){
  delete d[key];if(previous?.[key]!=null)d[key]=previous[key]
 }
 const priorPaths=previous?.coverLocations||{}
 d.coverLocations={}
 for(const row of xsRows(d)){
  const name=row.cover
  if(!name)continue
  if(!prepared.images.has(name)){
   if(goodLocal(name)&&Object.hasOwn(priorPaths,name))d.coverLocations[name]=xsDirectory(priorPaths[name])
   continue
  }
  if(!refs.has(name)){
   const photo=prepared.images.get(name)
   const file='local-'+xsDigest(photo.bytes)+'.'+photo.ext
   const dest=loc.privatePics+'/'+file
   if(!await a.exists(dest))await xsExclusive(a,dest,photo.bytes)
   else if(xsDigest(Buffer.from(await a.readBinary(dest)))!==xsDigest(photo.bytes))throw Error('checksum')
   refs.set(name,file)
  }
  row.cover=refs.get(name)
 }
 collectionCheck(d)
 await xsCheckLocation(plugin)
 await xsReplace(a,loc.index,raw,JSON.stringify(d,null,2))
 plugin.xsHadIndex=true
 plugin.xsReadyToWrite=true;plugin.xsIssue=null
 xsRefreshViews(plugin)
 return d
}

export { xsAuto, xsCheckLocation, xsContext, xsDaily, xsInitStorage, xsIssueText, xsListBackups, xsLoadSnapshot, xsMoveShelf, xsReplace, xsRestoreShelf, xsScanPictures, xsSetConfig, xsShelfPath, xsSnapshot, xsSnapshots, xsWithShelf }
