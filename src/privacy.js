import { uid } from './desktop.js'
import { xsElectron, xsHost } from './imports.js'
import { button, element } from './legacy.js'
import { xsLocalRoot, xt } from './locale.js'
import { xsBackupUI, xsWord } from './manage.js'
import { xsAppearanceUI, xsConnectivityUI, xsCredits } from './preferences.js'
// Electron 团队 https://www.electronjs.org/docs/latest/api/session
// Obsidian 团队 https://docs.obsidian.md/plugins/user-interface/settings
// X Corp. https://help.x.com/en/managing-your-account/connect-or-revoke-access-to-third-party-apps
const xsFormer='persist:xinshang-likes-web'
const xsTempPartition=()=> 'xinshang-once-'+uid()
async function xsSessions(){
 try{return xsElectron.session||(await import('@electron/remote')).session}catch{return null}
}
async function xsErase(part,old=false,api){
 if(old?part!==xsFormer:!/^xinshang-once-[a-f0-9-]{36}$/.test(part))return 'blocked'
 if(api===undefined)api=await xsSessions()
 if(!api?.fromPartition)return 'unsupported'
 try{
  const s=api.fromPartition(part)
  if(!s||s===api.defaultSession||typeof s.isPersistent!=='function'||s.isPersistent()!==old)return 'blocked'
  if(old){
   const path=String(s.storagePath||'').replace(/\\/g,'/').toLowerCase()
   if(!path.endsWith('/partitions/xinshang-likes-web'))return 'blocked'
  }
  if(typeof s.clearData==='function')await s.clearData()
  else if(typeof s.clearStorageData==='function')await s.clearStorageData()
  else return 'unsupported'
  await s.clearCache()
  await s.clearAuthCache()
  if(typeof s.cookies?.flushStore==='function')await s.cookies.flushStore()
  return 'cleared'
 }catch{return 'failed'}
}
function xsEraseText(result,old){
 if(result==='cleared')return (old?xt('旧版'):xt('本次'))+xt('本机登录数据与缓存已清理。X 端会话需另行退出。')
 const prefix=old?xt('未能确认旧登录清理成功。'):xt('已关闭临时页面，新窗口不复用登录。未确认缓存清除。')
 return prefix+({blocked:xt('无法核对会话范围。'),unsupported:xt('当前环境未提供清理接口。'),failed:xt('清理接口返回错误。')})[result]+xt(' 请在 X「应用和会话」检查登录。')
}
function xsManageSession(root){
 const details=element(root,'details','xf-help xf-session-settings')
 element(details,'summary','',xt('管理登录信息'))
 element(details,'p','',xt('清理本机旧版心上生花的 X 登录和缓存。相同 Obsidian 配置下的其他库也可能共用这个旧登录。请先关闭旧版内嵌页，已存卡片不受影响。'))
 const result=element(details,'p','');result.setAttribute('role','status')
 let sure=false
 const del=button(details,xt('删除旧版登录信息'),async()=>{
   if(!sure){sure=true;del.textContent=xt('确认删除本机旧登录');cancel.hidden=false;return}
   del.disabled=true;cancel.hidden=true
   result.textContent=xt('正在核对旧版专属会话…')
   const r=await xsErase(xsFormer,true)
   result.textContent=xsEraseText(r,true)
   sure=false;del.disabled=false;del.textContent=xt('删除旧版登录信息')
 },'xs-plain')
 const cancel=button(details,xt('取消'),()=>{sure=false;cancel.hidden=true;del.textContent=xt('删除旧版登录信息')},'xs-plain')
 cancel.hidden=true
 button(details,xt('去 X 检查登录会话'),async()=>{
  try{await xsElectron.shell.openExternal('https://x.com/settings/sessions')}
  catch{result.textContent=xt('在 X 的设置 → 安全和账号访问 → 应用和会话 → 会话中检查。')}
 },'xs-plain')
}
function xsSettings(plugin,show){
 const {PluginSettingTab}=xsHost
 if(!PluginSettingTab)return
 // Obsidian 1.13+ indexes the declarations. Older builds call display().
 // https://github.com/obsidianmd/obsidian-api (1.16.0, SettingDefinitionRender)
 plugin.addSettingTab(new class extends PluginSettingTab{
   mounted=new Set()
   sections(){
    return [
     [xt('界面语言')+' / '+xt('背景风格'),['Language','Theme','语言','主题'],(root,tab)=>xsAppearanceUI(root,plugin,tab)],
     [xsWord('联网与隐私','Network and privacy'),['Offline','离线','联网'],(root,tab)=>xsConnectivityUI(root,plugin,tab)],
     [xsWord('备份与恢复','Backup and restore'),['Export','Restore','导出','迁移','缺图'],(root,tab)=>xsBackupUI(root,plugin,tab)],
     [xt('封面文件夹与 PicGo'),['Storage','图床','导入 X 喜欢','Import likes'],root=>{
      element(root,'p','',xt('默认本机保存，无需 AI。PicGo 上传需单独开启。'))
      button(root,xt('封面文件夹与 PicGo'),()=>show('cos'),'mod-cta')
      button(root,xt('导入 X 喜欢'),()=>show('likes'),'xs-plain')
     }],
     [xt('账号安全'),['Login','Session','登录','清理'],root=>{
      element(root,'h4','',xt('账号安全'))
      element(root,'p','',xt('免费归档不登录。X 内嵌浏览关闭时尝试清理。其余四个平台各自保留最多 20 分钟，可在平台入口立即清理。登录存在风险。'))
      xsManageSession(root)
     }],
     [xt('关于与致谢'),['短喵','ShortMew','TVmaze','TMDB','Bangumi'],root=>xsCredits(root)]
    ]
   }
   getSettingDefinitions(){
    return this.sections().map(([name,aliases],index)=>({name,aliases,render:setting=>{
     setting.settingEl.addClass('xs-setting-section')
     const root=element(setting.controlEl,'div','xf-preferences')
     const paint=()=>{
      if(!this.mounted.has(paint))return
      root.empty()
      xsLocalRoot(root)
      const [title,,render]=this.sections()[index]
      setting.setName?.(title)
      render(root,{display:()=>{
       if(index===0){
        for(const refresh of this.mounted)refresh()
       }else paint()
      }})
     }
     this.mounted.add(paint)
     if(index===1)plugin.xsRefreshAccess=paint
     paint()
     return ()=>{
      this.mounted.delete(paint)
      if(plugin.xsRefreshAccess===paint)delete plugin.xsRefreshAccess
      root.remove()
     }
    }}))
   }
   display(){
    const root=this.containerEl;root.empty();xsLocalRoot(root);root.addClass('xf-preferences')
    for(const [i,[,,draw]] of this.sections().entries()){
     if(i!==1){draw(root,this);continue}
     const region=element(root,'div')
     const refresh=()=>{
      region.empty()
      draw(region,{display:refresh})
     }
     plugin.xsRefreshAccess=refresh
     refresh()
    }
   }
 }(plugin.app,plugin))
}

export { xsErase, xsEraseText, xsManageSession, xsSessions, xsSettings, xsTempPartition }
