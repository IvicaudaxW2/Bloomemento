import { collectionBin } from './collection-bin.js'
import { withCover } from './cos.js'
import { xsBgmTypes, xsCoverFind, xsCoverPhoto, xsCoverPrefs, xsCoverTerms } from './cover-sources.js'
import { uid } from './desktop.js'
import { optBox } from './import-ui.js'
import { Modal, Notice, button, element, field, header, norm } from './legacy.js'
import { wordList } from './likes-flow.js'
import { xt } from './locale.js'
import { xsAccess, xsAllowed, xsCredits, xsDecision } from './preferences.js'
function xsCoverOptions(box,view,changed){
 const app=view.app||view
 const prefs=xsCoverPrefs.get(app)||{maze:true,also:false,token:''}
 xsCoverPrefs.set(app,prefs)
 const group=element(box,'div','sc-options')
 const maze=optBox(group,'TVmaze',prefs.maze)
 const settings=element(group,'details','sc-settings')
 element(settings,'summary','',xt('更多来源与别名'))
 const also=optBox(settings,xt('一并查询作品别名与 CP 标签'),prefs.also)
 const key=field(settings,xt('TMDB · 可选，只在本次运行中使用'),'tmdb','API Read Access Token')
 key.type='password';key.autocomplete='off';key.value=prefs.token
 xsCredits(settings)
 for(const [name,input] of Object.entries({maze,also,token:key})){
  input.addEventListener(input===key?'input':'change',()=>{prefs[name]=input===key?input.value.trim():input.checked;changed()})
 }
 return prefs
}
function xsCoverPanel(root,form,getWork,prefs,onPick,batch=false){
 const wrap=element(root,'section','sc-row')
 const note=element(wrap,'div','sm-note');note.setAttribute('aria-live','polite')
 const grid=element(wrap,'div','sm-grid')
 let revision=0
 const more=element(wrap,'div','sc-options')
 let controller,selection=null
 const tiles=new Map()
 const reset=()=>{
  revision++;controller?.abort();controller=null;selection=null
  for(const entry of tiles.values())URL.revokeObjectURL(entry.blob)
  tiles.clear();grid.replaceChildren();more.replaceChildren();note.textContent=''
 }
 const pick=entry=>{
  if(form.closed||form.busy)return
  if(!batch){onPick(entry.row);return}
  selection=selection===entry?null:entry
  for(const t of tiles.values())t.tile.setAttribute('aria-pressed',String(selection===t))
  onPick(selection?.row)
 }
 const add=row=>{
  if(tiles.has(row.url))return
  const holder=element(grid,'div','sc-tile')
  const tile=button(holder,'',()=>pick(entry),'sm-cover')
  const blob=URL.createObjectURL(new Blob([row.bytes]))
  const entry={tile,blob,row,holder}
  tiles.set(row.url,entry)
  if(batch)tile.setAttribute('aria-pressed','false')
  tile.title=[row.title,row.english,row.year,row.source].filter(Boolean).join('\n')
  const im=element(tile,'img');im.alt='';im.src=blob
  element(tile,'strong','',row.title)
  if(row.english&&row.english!==row.title)element(tile,'small','',row.english)
  if(row.year)element(tile,'small','',row.year)
  const link=element(holder,'a','sc-link',xt(row.source)+' ↗');link.href=row.url;link.target='_blank';link.rel='noopener noreferrer'
  if(row.exact){const first=[...tiles.values()].find(x=>!x.row.exact);if(first)first.holder.before(holder)}
 }
 async function run(link='',page=null,manualMew=false){
  const startRevision=revision
  const manual=manualMew===true&&!batch&&!link
  if(page&&!manual)return
  if(form.closed||form.busy)return
  if(!xsAllowed){
   const ok=await xsAccess(true)
   if(form.closed||form.busy||revision!==startRevision)return
   if(!ok){note.textContent=xt('未取得联网授权，未发送查询。');return}
  }
  if(!page){reset();if(batch)onPick(null)}
  controller?.abort()
  controller=new AbortController()
  const {signal}=controller
  const info=t=>{if(!signal.aborted)note.textContent=t}
  const result=await xsCoverFind(getWork(),{...prefs,manualMew:manual},wrap,signal,add,t=>info(xt('正在查询 ')+t+'…'),link,page)
  if(signal.aborted||form.closed)return
  if(typeof result==='string'){info(result);return}
  for(const p of manual?result.more:[]){
   const b=button(more,xt('短喵 · 再看 6 部'),()=>{b.remove();run('',p,true)},'xs-plain')
  }
  info([tiles.size?tiles.size+xt(' 张候选 · ')+(batch?xt('点图选择，再点取消'):xt('点击选用，保存原作后生效')):xt('没有找到可用封面，可换关键词或上传图片。'),...result.errors].join(' · '))
 }
 function best(){
  const exact=[...tiles.values()].filter(x=>x.row.exact)
  if(!selection&&exact.length===1)pick(exact[0])
 }
 return {reset,run,best,note}
}
function xsShortMew(form,c,title,en,apply,medium){
 const wrap=element(c,'section','sm-box'),bar=element(wrap,'div','sm-bar')
 const enabled=optBox(bar,xt('输入名称自动搜索'),false)
 let timer
 const reset=()=>{window.clearTimeout(timer);panel.reset()}
 const begin=async()=>{window.clearTimeout(timer);await panel.run();if(!xsAllowed)enabled.checked=false}
 const search=button(bar,xt('搜索封面'),begin,'xs-plain')
 const mew=button(bar,xt('手动搜短喵'),()=>{reset();return panel.run('',null,true)},'xs-plain')
 const prefs=xsCoverOptions(wrap,form.view,reset)
 const source=element(wrap,'div','sm-note',xt('短喵仅在手动点击时查询当前片名，未填片名时使用英文名。'))
 const extra=element(wrap,'details','sc-address');element(extra,'summary','',xt('从公开链接取图'))
 const bar2=element(extra,'div','sm-bar')
 const url=field(bar2,xt('支持 ReelShort、TVmaze、B站等公开详情页'),'cover-url','https://…')
 button(bar2,xt('读取封面'),()=>{reset();if(url.value.trim())panel.run(url.value.trim());else url.focus()},'xs-plain')
 const alias=()=>c.querySelector('[data-field=aliases]')
 const panel=xsCoverPanel(wrap,form,()=>({medium:medium.value,title:title.value,englishTitle:en.value,aliases:medium.value==='影视'?wordList(alias()?.value||''):[]}),prefs,row=>{
  if(!norm(title.value))title.value=row.title.split(/\s*\/\s*/)[0]
  reset();apply(row);panel.note.textContent=xt('已选用「')+row.source+xt('」封面，保存原作后生效。')
 })
 const tip=element(wrap,'div','sm-note')
 function configure(){
  reset()
  const film=medium.value==='影视',bgm=xsBgmTypes.has(medium.value)
  const auto=film||bgm&&medium.value!=='广播剧'
  enabled.checked=film&&!form.old?.cover&&xsDecision!==false
  enabled.parentElement.hidden=!auto
  search.hidden=!film&&!bgm
  search.textContent=bgm?xt('用 Bangumi 搜封面'):xt('搜索封面')
  source.hidden=mew.hidden=wrap.querySelector('.sc-options').hidden=extra.hidden=!film
  tip.hidden=film
  tip.textContent=bgm?(medium.value==='广播剧'?xt('Bangumi 音乐条目可能混入原声带，请手选。'):xt('向 Bangumi 查询作品名、英文名和类型。')):xt('请先选原作类型，或上传封面。')
 }
 medium.addEventListener('change',configure);configure()
 url.oninput=reset
 c.addEventListener('input',e=>{
  if(e.target!==title&&e.target!==en&&!(medium.value==='影视'&&prefs.also&&e.target===alias()))return
  reset()
  if(enabled.checked&&!e.isComposing&&(norm(title.value)||norm(en.value)))timer=window.setTimeout(()=>{if(xsDecision!==false)begin();else enabled.checked=false},1050)
 })
 for(const f of [title,en])f.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&!search.hidden){e.preventDefault();begin()}})
 enabled.onchange=()=>{reset();if(enabled.checked)begin()}
 form.stopMew=reset
 return reset
}
function xsMissingCovers(data){return collectionBin(data).live().filter(w=>!w.cover)}
async function xsSaveMissing(view,picks,signal){
 await view.ui.ready()
 const before=view.data,baseline=JSON.stringify(before),next=structuredClone(before)
 let count=0
 for(const w of xsMissingCovers(next)){
  const pick=picks.get(w.id)
  if(!pick||pick.title!==w.title||('medium' in pick&&pick.medium!==w.medium))continue
  if(signal.aborted||view.disposed)throw Error('closed')
  const photo=pick.photo
  let selected=photo
  if(photo.large){try{selected=await xsCoverPhoto(photo,signal,true)}catch{ /* Use the existing preview if the full image failed. */ }}
  if(signal.aborted)throw Error('closed')
  w.cover=await withCover(view,uid(),selected,next);delete w.jacket
  delete w.usesFanCover;count++
 }
 if(!count)return 0
 await view.ui.ready()
 if(signal.aborted||view.disposed||view.data!==before||baseline!==JSON.stringify(before))throw Error('changed')
 await view.applyData(next)
 return count
}
class XSCoverBatch extends Modal{
 constructor(view){super(view.app);this.view=view}
 onOpen(){
  const view=this.view,works=xsMissingCovers(view.data).map(w=>({id:w.id,medium:w.medium,title:w.title,englishTitle:w.englishTitle,aliases:w.medium==='影视'?w.aliases:[]}))
  const c=header(this,xt('批量补齐封面'),works.length+xt(' 部缺图'))
  this.modalEl.addClass('xf-modal');this.modalEl.addClass('sc-batch')
  if(!works.length){element(c,'p','sm-note',xt('全部原作都已有封面。'));button(c,xt('完成'),()=>this.close(),'mod-cta');return}
  const wrap=element(c,'section','sm-box'),panels=[],picks=new Map()
  let generation=0
  const prefs=xsCoverOptions(wrap,view,()=>reset())
  if(!works.some(w=>w.medium==='影视'))wrap.querySelector('.sc-options').hidden=true
  const bar=element(wrap,'div','sm-bar')
  element(wrap,'div','sm-note sc-explainer',xt('影视使用所选影视来源，小说、漫画、动画、游戏和广播剧向 Bangumi 查询名称与类型。仅补缺图。'))
  const status=element(bar,'div','sm-note')
  const run=button(bar,xt('开始搜索'),async()=>{
   if(this.busy)return
   if(!xsAllowed&&(!await xsAccess(true)||this.closed))return
   if(run.dataset.active){reset();return}
   reset()
   const task=generation
   run.dataset.active='1';run.textContent=xt('停止搜索')
   for(let i=0;i<panels.length;i++){
    status.textContent=xt('正在搜索 ')+(i+1)+' / '+panels.length
    await panels[i].run()
    if(this.closed||task!==generation)return
   }
   delete run.dataset.active;run.textContent=xt('重新搜索')
   status.textContent=xt('已查完 ')+panels.length+xt(' 部，请核对同名作品。')
   choose.disabled=false;sync()
  },'mod-cta')
  const list=element(wrap,'div','sc-list')
  const actions=element(c,'div','xs-actions')
  const choose=button(actions,xt('选中唯一同名图'),()=>{for(const panel of panels)panel.best()},'xs-plain')
  choose.title=xt('有多张同名图时留给你手选')
  const cancel=button(actions,xt('取消'),()=>{if(!this.busy)this.close()},'xs-plain')
  const save=button(actions,xt('保存所选'),async()=>{
   if(this.busy||!picks.size)return
   this.busy=true;const snapshot=new Map(picks)
   for(const b of [save,cancel,choose,run,...wrap.querySelectorAll('input')])b.disabled=true
   status.textContent=xt('正在保存…')
   try{
    const n=await xsSaveMissing(view,snapshot,this.life.signal)
    if(this.closed)return
    this.close();new Notice(n?xt('已补齐 ')+n+xt(' 部原作封面'):xt('没有仍需补齐的封面。'))
   }catch{
    if(this.closed)return
    this.busy=false;status.textContent=xt('未更新收藏，请重新打开收藏核对后重试。')
    for(const b of [save,cancel,choose,run,...wrap.querySelectorAll('input')])b.disabled=false
   }
  },'mod-cta')
  function sync(){
   save.textContent=xt('保存所选 · ')+picks.size
   save.disabled=!picks.size||!!run.dataset.active
  }
  function reset(){
   generation++
   for(const panel of panels)panel.reset()
   picks.clear();delete run.dataset.active;run.textContent=xt('开始搜索');choose.disabled=true
   run.disabled=!panels.length
   status.textContent=panels.length?'':xt('请先选原作类型，或上传封面。');sync()
  }
  for(const w of works){
   const item=element(list,'section','sc-item')
   element(item,'strong','',w.title+' · '+xt(w.medium||'未指定'))
   if(w.medium!=='影视'&&!xsBgmTypes.has(w.medium)){element(item,'small','',xt('跳过，请指定类型或上传封面。'));continue}
   const terms=xsCoverTerms(w).filter(x=>x!==w.title)
   if(terms.length)element(item,'small','',terms.join(' / '))
   panels.push(xsCoverPanel(item,this,()=>w,prefs,photo=>{
    if(photo)picks.set(w.id,{title:w.title,medium:w.medium,photo});else picks.delete(w.id)
    sync()
   },true))
  }
  this.life=new AbortController()
  this.dispose=()=>{this.life.abort();reset()}
  reset()
 }
 onClose(){this.closed=true;this.dispose?.();this.contentEl.empty()}
}

export { XSCoverBatch, xsShortMew }
