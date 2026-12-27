import { uid } from './desktop.js'
// Obsidian Team, vault-local app preferences. Only failed or closing edits are retained.
// https://github.com/obsidianmd/obsidian-api/blob/master/obsidian.d.ts (App.saveLocalStorage)
function xsDrafts(view){
 const host=view?.app,key='xinshangshenghua.review-drafts.v1',changed=new Map()
 let mine
 let saved=false
 function read(){
  const rows=host?.loadLocalStorage?.(key)
  if(rows==null)return []
  if(!Array.isArray(rows)||rows.some(r=>!r||typeof r.text!=='string'))throw Error('draft-format')
  return rows
 }
 function write(rows){
  if(!host?.saveLocalStorage)throw Error('draft-store')
  host.saveLocalStorage(key,rows.length?rows:null)
 }
 function previous(){
  try{return read().filter(r=>r.id!==mine)}catch{return []}
 }
 function track(owner,work){
  if(owner)changed.set(owner,work&&work!==owner?work.title+' / '+owner.title:owner.title)
 }
 const text=()=>[...changed].map(([row,title])=>title+(row.rating==null?'':' · '+row.rating/2+' ★')+'\n'+(row.review||'')).join('\n\n')
 function protect(){
  if(!changed.size)return false
  try{
   mine??=uid()
   const next=text()
   write([...read().filter(r=>r.id!==mine),{id:mine,text:next}])
   saved=read().some(r=>r.id===mine&&r.text===next)
  }catch{saved=false}
  return saved
 }
 function remove(ids){write(read().filter(r=>!ids.includes(r.id)))}
 function clear(){
  changed.clear()
  if(saved)try{remove([mine]);saved=false}catch{ /* Keep the copy accessible on next open. */ }
 }
 return {track,protect,clear,text,previous,remove}
}

export { xsDrafts }
