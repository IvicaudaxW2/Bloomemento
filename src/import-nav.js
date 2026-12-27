import { BrowsePicks } from './browse-ui.js'
import { xsBrowseSites } from './browse.js'
import { button, element } from './legacy.js'
import { xt } from './locale.js'
import { xsSkins, xsSourceMark } from './platforms.js'
import { xsManageSession } from './privacy.js'
import { xsPickStart } from './x-pick.js'
// 复用本项目票根和碟片意象，插画由 CSS 绘制。导入方式先选来源，参考 Obsidian 团队 https://obsidian.md/help/plugins/importer
// 分步显示次要选项，参考 Jakob Nielsen https://www.nngroup.com/articles/progressive-disclosure/
function xsEntry(root,label,desc,kind,action){
 const el=button(root,'',action,'xin-choice xin-'+kind)
 const art=element(el,'span','xin-art');art.setAttribute('aria-hidden','true')
 for(const detail of ['base','page','face','seal'])element(art,'i','xin-'+detail)
 const copy=element(el,'span','xin-copy')
 element(copy,'strong','',label);element(copy,'small','',desc)
 element(el,'span','xin-arrow').setAttribute('aria-hidden','true')
 return el
}
function xsImportNav(f,root){
 f.modalEl.addClass('xin-dialog')
 const bar=element(root,'div','xin-bar')
 const back=button(bar,'',()=>f.navigateBack(),'xin-back')
 back.setAttribute('aria-label',xt('返回上一步'))
 const title=element(bar,'h2','',xt('导入 X 喜欢'))
 const settings=button(bar,'',()=>f.stage('settings'),'xin-settings')
 settings.title=xt('导入设置');settings.setAttribute('aria-label',xt('导入设置'))
 for(let i=0;i<3;i++)element(settings,'i')
 const home=element(root,'div','xin-menu')
 xsEntry(home,xt('从 X 归档导入'),xt('选择 like.js 文件，无需登录'),'archive',()=>f.stage('archive'))
 xsEntry(home,xt('在 X 中挑选'),xt('手选帖子，或滚动浏览并识别'),'browse',()=>f.stage('browse'))
 const other=element(root,'div','bp-other')
 element(other,'div','bp-label',xt('浏览并选中'))
 for(const [site,config] of Object.entries(xsBrowseSites)){
   const tile=button(other,'',()=>new BrowsePicks(f.view,site,{done:()=>f.close()}).open(),'bp-tile')
   tile.setAttribute('aria-label',xt(site)+' · '+xt(config[1]))
   tile.dataset.skin=xsSkins[site][0]
   xsSourceMark(tile,site);element(tile,'small','',xt(config[1]))
 }
 const modes=element(root,'div','xin-menu xin-modes')
 xsEntry(modes,xt('手选 X 帖子'),xt('边看边选，也可以粘贴链接'),'hand',()=>xsPickStart(f))
 xsEntry(modes,xt('手动滚动 · 自动识别'),xt('你来滚动，自动识别屏内已点赞的帖子'),'watch',()=>xsPickStart(f,'watch'))
 xsEntry(modes,xt('自动滚动'),xt('批量读取喜欢，存在风险'),'roll',()=>xsPickStart(f,true))
 const panel=element(root,'div','xin-panel')
 const group=element(panel,'div','xin-actions')
 button(group,xt('新增原作'),()=>f.newWork(),'xs-plain')
 button(group,xt('编辑识别词'),()=>f.words(),'xs-plain')
 button(group,xt('X 官方接口…'),()=>f.online(),'xs-plain')
 xsManageSession(panel)
 const panels={bar,back,title,settings,home,other,modes,panel}
 f.navigateBack=()=>{
  if(f.reading||f.busy)return
  if(['manual','watch','scroll'].includes(f.screen)){f.leaveGuest?.();return}
  if(f.screen==='words'||f.screen==='api'){f.clear();f.stage('settings');return}
  f.clear()
 }
 f.stage=screen=>{
   const labels={home:xt('导入喜欢'),browse:xt('在 X 中挑选'),archive:xt('从归档导入'),settings:xt('导入设置'),words:xt('编辑识别词'),api:xt('X 官方接口'),manual:xt('手选 X 帖子'),watch:xt('手动滚动 · 自动识别'),scroll:xt('自动滚动'),review:xt('整理喜欢')}
   back.classList.toggle('xin-confirm',false);back.textContent=''
   f.screen=screen
   title.textContent=labels[screen]
   const reviewing=screen==='review',guest=['manual','watch','scroll'].includes(screen)
   f.modalEl.dataset.xin=screen
   f.modalEl.classList.toggle('xf-wide',guest||reviewing||screen==='api')
   other.hidden=home.hidden=screen!=='home';modes.hidden=screen!=='browse'
   panel.hidden=screen!=='settings'
   back.hidden=screen==='home'||reviewing
   settings.hidden=screen!=='home'
   f.option.hidden=screen!=='settings'
   f.line.hidden=screen!=='archive'
   f.foot.hidden=!reviewing
   f.notice.textContent=''
   if(screen==='home'&&f.auto.checked)f.notice.textContent=xt('已开启 X 自动存入。其他平台仍需手动确认。')
   if(screen==='archive'&&f.auto.checked)f.notice.textContent=xt('匹配成功的卡片会自动存入。')
   if(typeof root.scrollTo==='function')root.scrollTo(0,0)
 }
 return panels
}

export { xsImportNav }
