import { xsElectron, xsFiles, xsNodePath } from './imports.js'
import { uid } from './desktop.js'
import { button, element } from './legacy.js'
import { xt } from './locale.js'
import { xsWord } from './manage.js'
// Electron team: https://www.electronjs.org/docs/latest/api/web-utils and /api/shell
// Obsidian team: App.saveLocalStorage https://github.com/obsidianmd/obsidian-api
// Only a random reference travels with the card. Never execute a path provided by a card or backup.
const xsFormats={
 '小说':'txt md epub pdf',
 '图片':'jpg jpeg png gif webp avif bmp',
 '视频':'mp4 webm mov mkv m4v avi'
}
function xsFileKind(path){
 if(typeof path!=='string'||!path||Array.from(path).some(c=>c.charCodeAt(0)<32)||!xsNodePath.isAbsolute(path)||/^[\\/]{2}/.test(path))return ''
 if(xsNodePath.sep==='\\'&&(!/^[a-z]:\\/i.test(path)||path.slice(2).includes(':')))return ''
 const ext=xsNodePath.extname(path).slice(1).toLowerCase()
 return Object.keys(xsFormats).find(k=>xsFormats[k].split(' ').includes(ext))||''
}
async function xsCheckFile(path){
 if(!xsFileKind(path))throw Error('type')
 const real=await xsFiles.realpath(path)
 if(!xsFileKind(real)||real!==path||!(await xsFiles.lstat(real)).isFile())throw Error('file')
 return real
}
const xsFileKey=id=>'xinshangshenghua.local.v1.'+id
function xsFilePath(app,ref){
 if(typeof ref!=='string'||!/^[a-f0-9-]{36}$/.test(ref))return ''
 try{
  const path=app?.loadLocalStorage?.(xsFileKey(ref))
  return xsFileKind(path)?path:''
 }catch{return ''}
}
// Presence of the device mapping is cheap to check. File access is deferred until the user opens it.
function xsFileMapped(app,ref){return !!xsFilePath(app,ref)}
async function xsOpenFile(app,ref){
 const path=xsFilePath(app,ref)
 if(!path)return xt('这台设备未关联文件，请编辑卡片重新选择。')
 try{
  await xsCheckFile(path)
  if(await xsElectron.shell.openPath(path))return xt('无法打开，请检查默认应用或重新关联文件。')
  return ''
 }catch{return xt('文件已移动或不可用，请编辑卡片重新选择。')}
}
function xsFileField(host,view,previous,onChange){
 const app=view?.app
 const area=element(host,'div','xs-file-field')
 const f=element(area,'input')
 f.hidden=true;f.type='file'
 f.accept=Object.values(xsFormats).join(' ').split(' ').map(e=>'.'+e).join(',')
 const choose=button(area,'',()=>f.click(),'xs-file-pick')
 const label=element(area,'span')
 const say=typeof xsWord==='function'?xsWord:xt
 const toggle=button(area,'',()=>reveal(full.hidden),'xs-file-path-toggle')
 const unlink=button(area,xt('取消关联'),()=>{path='';dirty=true;draw();onChange('','')},'xs-plain')
 const full=element(area,'code','xs-file-path')
 const help=element(area,'small')
 help.setAttribute('role','status')
 let path=xsFilePath(app,previous),dirty=false
 function reveal(show){
  const visible=!!(show&&path)
  full.hidden=!visible
  full.textContent=visible?path:''
  toggle.textContent=visible?say('收起路径','Hide path'):say('查看本机路径','Show local path')
  toggle.setAttribute('aria-expanded',String(visible))
 }
 function draw(){
  const linked=!!(path||(!dirty&&previous))
  choose.textContent=path?xt('重新选择文件'):linked?say('在本机重新关联','Relink on this device'):xt('关联本地文件')
  label.textContent=path?xsNodePath.basename(path):linked?xt('本机未关联'):''
  toggle.hidden=!path
  reveal(false)
  unlink.hidden=!linked
  help.textContent=xt('仅记录本机位置，不会复制或上传文件。')
 }
 draw()
 f.onchange=()=>{
  const file=f.files?.[0]
  if(!file)return
  try{
   const next=xsElectron.webUtils?.getPathForFile?.(file)||file.path
   const kind=xsFileKind(next)
   if(!kind)throw Error('type')
   path=next;dirty=true;draw()
   onChange(xsNodePath.parse(path).name,kind)
  }catch{help.textContent=xt('请选择本机的文档、图片或视频文件。')}
  finally{f.value=''}
 }
 async function validate(data,own){
  if(!dirty||!path)return
  try{await xsCheckFile(path)}catch{throw Error('unavailable')}
  const same=v=>xsNodePath.sep==='\\'?v.toLowerCase()===path.toLowerCase():v===path
  if(data.works.some(w=>w.items.some(p=>p!==own&&same(xsFilePath(app,p.localRef)))))throw Error('linked')
 }
 return {
  validate,
  active:()=>!!path,
  kind:()=>xsFileKind(path),
  name:()=>path?xsNodePath.parse(path).name:'',
  async save(row,data,persist){
   if(!dirty)return persist()
   const id=path?uid():''
   if(path){
    await validate(data,row)
    try{
     app.saveLocalStorage(xsFileKey(id),path)
     if(xsFilePath(app,id)!==path)throw Error('storage')
    }catch{forget(id);throw Error('local-store')}
    row.localRef=id
   }else delete row.localRef
   function forget(ref){
    try{app.saveLocalStorage(xsFileKey(ref),null)}catch{help.textContent=xt('本机位置未清理，请检查本地设置。')}
   }
   const index=view?.loc?.index
   try{await persist()}catch(e){
    // A read-back or UI refresh may fail after commit. Never break a possibly committed link.
    let saved
    try{
     if(!index)throw Error('missing-index')
     saved=JSON.parse(await app.vault.adapter.read(index))
     if(!Array.isArray(saved.works)||saved.works.some(w=>!Array.isArray(w.items)))throw Error('format')
    }catch{throw Error('local-uncertain')}
    if(id&&saved.works.some(w=>w.items.some(p=>p.localRef===id)))throw Error('local-uncertain')
    if(!id&&previous&&!saved.works.some(w=>w.items.some(p=>p.localRef===previous)))throw Error('local-uncertain')
    if(id)forget(id)
    throw e
   }
   if(previous&&xsFilePath(app,previous))forget(previous)
  }
 }
}
function xsFileError(e){
 if(e.message==='local-uncertain')return xt('保存结果待确认，请重新打开收藏核对后再试。')
 if(e.message==='linked')return xt('已关联此文件，请查看收藏或最近删除。')
 if(e.message==='unavailable')return xt('文件已移动或不可用，请编辑卡片重新选择。')
 if(e.message==='local-store')return xt('无法保存本机位置，请检查本地设置。')
 return ''
}

export { xsFileField, xsFileError, xsFileMapped, xsOpenFile }
