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
function xsCoverCount(n,one,many){return xt(n===1?one:many).replace('{n}',String(n))}
function xsCoverPanel(root,form,getWork,prefs,onPick,batch=false){
 const wrap=element(root,'section','sc-row')
 const note=element(wrap,'div','sm-note');note.setAttribute('aria-live','polite')
 const grid=element(wrap,'div','sm-grid')
 let revision=0
 const more=element(wrap,'div','sc-options')
 let controller,selection=null,complete=false
 const tiles=new Map()
 const reset=()=>{
  revision++;controller?.abort();controller=null;selection=null;complete=false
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
  if(batch){tile.setAttribute('aria-pressed','false');tile.dataset.selected=xt('已选')}
  tile.title=[row.title,row.english,row.year,xt(row.source)].filter(Boolean).join('\n')
  const im=element(tile,'img');im.alt='';im.src=blob
  element(tile,'strong','',row.title)
  if(row.english&&row.english!==row.title)element(tile,'small','',row.english)
  if(row.year)element(tile,'small','',row.year)
  const link=element(holder,'a','sc-link',xt(row.source)+' ↗');link.href=row.url;link.target='_blank';link.rel='noopener noreferrer'
  if(row.exact){const first=[...tiles.values()].find(x=>!x.row.exact);if(first)first.holder.before(holder)}
 }
 async function run(link='',page=null,includeMew=false){
  const startRevision=revision
  if(page&&(batch||link||!includeMew))return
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
  const result=await xsCoverFind(getWork(),{...prefs,includeMew:includeMew===true},wrap,signal,add,t=>info(xt('正在查询 ')+t+'…'),link,page)
  if(signal.aborted||form.closed)return
  if(typeof result==='string'){info(result);return}
  complete=!result.more.length&&!result.errors.length
  if(batch&&result.more.length)result.errors.push(xt('短喵还有更多结果，请手选或单独搜索。'))
  for(const p of !batch?result.more:[]){
   const b=button(more,xt('短喵 · 再看 6 部')+' · '+p.key,async()=>{
    const siblings=[...more.querySelectorAll('button')]
    if(b.disabled||!siblings.includes(b))return
    for(const other of siblings)other.disabled=true
    try{if(await run('',p,true))b.remove()}
    finally{for(const other of siblings)other.disabled=false}
   },'xs-plain')
  }
  info([tiles.size?xsCoverCount(tiles.size,'1 张候选','{n} 张候选')+' · '+(batch?xt('点图选择，再点取消'):xt('点击选用，保存原作后生效')):xt('没有找到可用封面，可换关键词或上传图片。'),...result.errors].join(' · '))
  return !result.errors.length||result.more.length>0
 }
 function best(){
  const exact=[...tiles.values()].filter(x=>x.row.exact)
  if(complete&&!selection&&exact.length===1)pick(exact[0])
 }
 return {reset,run,best,note,stop(){controller?.abort();if(!complete)note.textContent=xt('已停止。')}}
}
function xsShortMew(form,c,title,en,apply,medium){
 const wrap=element(c,'section','sm-box'),bar=element(wrap,'div','sm-bar')
 const enabled=optBox(bar,xt('输入名称自动搜索'),false)
 let timer
 const reset=()=>{window.clearTimeout(timer);panel.reset()}
 const begin=async(event)=>{
  window.clearTimeout(timer)
  const aliasOnly=event?.target===alias()&&!!event?.target
  await panel.run('',null,mew.checked&&!aliasOnly)
  if(!xsAllowed)enabled.checked=false
 }
 const search=button(bar,xt('搜索封面'),begin,'xs-plain')
 const prefs=xsCoverOptions(wrap,form.view,reset)
 const options=wrap.querySelector('.sc-options')
 const mew=optBox(options,xt('短喵 · 短剧 / 漫剧'),false)
 mew.dataset.check='shortmew-single'
 options.querySelector('details').before(mew.parentElement)
 const source=element(wrap,'div','sm-note',xt('勾选短喵后，仅本次按片名和英文名搜索，不发送别名和 CP 标签。'))
 mew.onchange=()=>{
  reset()
  if(enabled.checked&&(norm(title.value)||norm(en.value))&&xsDecision!==false)begin()
 }
 const extra=element(wrap,'details','sc-address');element(extra,'summary','',xt('从公开链接取图'))
 const bar2=element(extra,'div','sm-bar')
 const url=field(bar2,xt('支持 ReelShort、TVmaze、B站等公开详情页'),'cover-url','https://…')
 button(bar2,xt('读取封面'),()=>{reset();if(url.value.trim())panel.run(url.value.trim());else url.focus()},'xs-plain')
 const alias=()=>c.querySelector('[data-field=aliases]')
 const panel=xsCoverPanel(wrap,form,()=>({medium:medium.value,title:title.value,englishTitle:en.value,aliases:medium.value==='影视'?wordList(alias()?.value||''):[]}),prefs,row=>{
  if(!norm(title.value))title.value=row.title.split(/\s*\/\s*/)[0]
  reset();apply(row);panel.note.textContent=xt('已选用「{source}」封面，保存原作后生效。').replace('{source}',xt(row.source))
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
  if(!film)mew.checked=false
  source.hidden=options.hidden=extra.hidden=!film
  tip.hidden=film
  tip.textContent=bgm?(medium.value==='广播剧'?xt('Bangumi 音乐条目可能混入原声带，请手选。'):xt('向 Bangumi 查询作品名、英文名和类型。')):xt('请先选原作类型，或上传封面。')
 }
 medium.addEventListener('change',configure);configure()
 url.oninput=reset
 c.addEventListener('input',e=>{
  if(e.target!==title&&e.target!==en&&!(medium.value==='影视'&&prefs.also&&e.target===alias()))return
  reset()
  if(enabled.checked&&!e.isComposing&&(norm(title.value)||norm(en.value)))timer=window.setTimeout(()=>{
   if(xsDecision===false){enabled.checked=false;return}
   begin(e)
  },1050)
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
  if(!pick||pick.title!==w.title||pick.medium!==w.medium||norm(pick.englishTitle)!==norm(w.englishTitle))continue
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
  const options=wrap.querySelector('.sc-options')
  let shortMew
  if(works.some(w=>w.medium==='影视')){
   shortMew=optBox(options,xt('短喵 · 短剧 / 漫剧'),false)
   shortMew.dataset.check='shortmew-batch'
   options.querySelector('details').before(shortMew.parentElement)
   const hint=element(wrap,'div','sm-note',xt('仅本次查询缺图影视的片名，未匹配时再查英文名。封面仅供个人收藏。'))
   hint.hidden=true
   shortMew.onchange=()=>{hint.hidden=!shortMew.checked;reset()}
  }else options.hidden=true
  const bar=element(wrap,'div','sm-bar')
  element(wrap,'div','sm-note sc-explainer',xt('影视使用所选影视来源，小说、漫画、动画、游戏和广播剧向 Bangumi 查询名称与类型。仅补缺图。'))
  const status=element(bar,'div','sm-note')
  const run=button(bar,xt('开始搜索'),async()=>{
   if(this.busy)return
   if(run.dataset.active){
    generation++
    panels[Number(run.dataset.active)-1]?.stop()
    finish(xt('已停止。'))
    return
   }
   if(!xsAllowed&&(!await xsAccess(true)||this.closed))return
   reset()
   const task=generation
   const useMew=!!shortMew?.checked
   run.textContent=xt('停止搜索')
   for(let i=0;i<panels.length;i++){
    run.dataset.active=String(i+1)
    status.textContent=xt('正在搜索 ')+(i+1)+' / '+panels.length
    try{await panels[i].run('',null,useMew)}
    catch{if(task===generation)panels[i].note.textContent=xt('暂不可用')}
    if(this.closed||task!==generation)return
   }
   finish(xsCoverCount(panels.length,'已查完 1 部，请核对同名作品。','已查完 {n} 部，请核对同名作品。'))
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
    this.close();new Notice(n?xsCoverCount(n,'已补齐 1 部原作封面','已补齐 {n} 部原作封面'):xt('没有仍需补齐的封面。'))
   }catch{
    if(this.closed)return
    this.busy=false;status.textContent=xt('未更新收藏，请重新打开收藏核对后重试。')
    for(const b of [save,cancel,choose,run,...wrap.querySelectorAll('input')])b.disabled=false
   }
  },'mod-cta')
  function finish(message){
   delete run.dataset.active;run.textContent=xt('重新搜索')
   status.textContent=message;choose.disabled=false;sync()
  }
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
    if(photo)picks.set(w.id,{title:w.title,englishTitle:w.englishTitle,medium:w.medium,photo});else picks.delete(w.id)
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
