import { xt } from './locale.js'
import { element } from './legacy.js'

// Persisted values stay in the original language, independent of display locale.
// Layout research: dsebastien, https://github.com/dsebastien/obsidian-bookshelf
// and Tristonia, https://play.google.com/store/apps/details?id=com.tristonia.cartridge
// Original components, CSS and artwork. No third-party implementation bundled.
const xsFormatsByMedium=new Map([['小说','book'],['漫画','comic'],['动画','cel'],['游戏','game'],['影视','film'],['广播剧','tape'],['其他','file']])
function xsMedium(w){
 return xsFormatsByMedium.get(w.medium)||'file'
}
function xsFormatName(w){
 return xt(xsFormatsByMedium.has(w.medium)?w.medium:'未指定')
}
function xsDevices(w){
 const original=xsMedium(w)
 const choices=new Map()
 if(original==='comic')choices.set('comic','漫画分格')
 if(original==='film')choices.set('film','影碟盒')
 if(original==='game'){
  choices.set('game','掌机')
  choices.set('computer','电脑')
  choices.set('controller','手柄')
 }
 if(original==='cel'){
  choices.set('tv','复古电视')
  choices.set('cel','动画画片')
 }
 if(original==='comic')choices.set('cel','动画画片')
 if(original==='film')choices.set('tv','复古电视')
 return choices
}
function xsShape(w,inside=false){
 const kind=xsMedium(w)
 if(inside&&xsDevices(w).has(w.openAs))return w.openAs
 return kind==='cel'?'tv':kind
}
function xsObject(host,w,cover,kind=xsShape(w)){
 const piece=element(host,'span','bm-object bm-'+kind)
 piece.setAttribute('aria-hidden','true')
 const add=(name,what='',root=piece)=>element(root,'span','bm-'+name,what)
 const art=add('picture')
 art.append(cover)
 if(kind==='computer'){
  add('stand');add('keyboard')
 }
 if(kind==='controller'){
  for(const name of ['left','right']){
   const grip=add('grip bm-'+name)
   add('stick','',grip);add('keys','',grip)
  }
 }
 if(kind==='tv'){
  add('aerial')
  add('feet')
  const bar=add('channel')
  add('dial','',bar);add('dial','',bar);add('speaker','',bar)
 }
 if(kind==='comic'){
  const inset=add('panel')
  if(cover.tagName==='IMG'){
   const detail=cover.cloneNode(false)
   detail.onerror=()=>detail.remove()
   inset.append(detail)
  }
  add('blip','…')
 }
 if(kind==='book')add('ribbon')
 if(kind==='cel'){add('pegs');add('cross');add('cross bm-end')}
 if(kind==='game'){
  add('label','BLOOM')
  add('serial','◆  '+String(w.title||'').slice(0,40))
  add('notch')
 }
 if(kind==='tape'){
  const well=add('window')
  add('hub','',well);add('gauge','',well);add('hub','',well)
  add('base');add('screw');add('screw bm-end')
 }
 if(kind==='file')add('clip')
 return piece
}
export { xsDevices, xsShape, xsFormatName, xsFormatsByMedium, xsMedium, xsObject }
