import { element } from './legacy.js'
import { xt } from './locale.js'
// 限定在当前收藏页面内处理指针，不向系统剪贴板或其他应用传递原帖。
// MDN contributors https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events
function xsFolderDrop(grid,strip,save,model){
 const doc=grid.ownerDocument,win=doc.defaultView
 let ghost=null,hot=null,source=null,auto=0,point=null
 const enabled=()=>!!strip.querySelector('[data-folder]')
 const at=(x,y)=>{
   const tab=doc.elementFromPoint(x,y)?.closest('[data-folder]')
   return tab&&strip.contains(tab)?tab:null
 }
 function highlight(tab){
   if(hot===tab)return
   hot?.classList.remove('sf-over')
   hot=tab;hot?.classList.add('sf-over')
 }
 function scroll(){
   auto=0
   if(!point||!strip.isConnected)return
   const {x,y}=point,r=strip.getBoundingClientRect()
   if(y<r.top||y>r.bottom)return
   const direction=x<r.left+32?-1:x>r.right-32?1:0
   if(!direction)return
   const prev=strip.scrollLeft
   strip.scrollLeft+=direction*7
   highlight(at(x,y))
   if(strip.scrollLeft!==prev)auto=win.requestAnimationFrame(scroll)
 }
 function track(card,e){
   if(!ghost){
     source=card
     const count=[...model.marked].some(p=>p.id===card.dataset.entry)?model.marked.size:1
     // MDN contributors https://developer.mozilla.org/en-US/docs/Web/API/MouseEvent/clientX
     ghost=doc.createElement('div')
     ghost.className='sf-ghost xs-follow-card';ghost.setAttribute('aria-hidden','true')
     doc.body.append(ghost)
     const pic=card.querySelector('.pf-cover')
     if(pic)ghost.append(pic.cloneNode(false))
     const label=element(ghost,'span','',count>1?count+xt(' 件衍生作品'):card.querySelector('.pf-title')?.textContent||xt('衍生作品'))
     const author=card.querySelector('.pf-author')?.textContent
     if(count===1&&author)element(label,'small','',author)
     strip.classList.add('sf-dragging')
     card.classList.add('sf-origin')
   }
   point={x:e.clientX,y:e.clientY}
   highlight(at(point.x,point.y))
   if(!auto)auto=win.requestAnimationFrame(scroll)
   const left=point.x+ghost.offsetWidth+20>win.innerWidth?point.x-ghost.offsetWidth-12:point.x+12
   const top=point.y+ghost.offsetHeight+20>win.innerHeight?point.y-ghost.offsetHeight-12:point.y+12
   ghost.style.transform='translate3d('+Math.max(0,left)+'px,'+Math.max(0,top)+'px,0)'
 }
 function clear(){
   win.cancelAnimationFrame(auto);auto=0;point=null
   strip.classList.remove('sf-dragging')
   source?.classList.remove('sf-origin')
   ghost?.remove();source=ghost=null;highlight(null)
 }
 function finish(e){
   const tab=e.type==='pointerup'?at(e.clientX,e.clientY):null
   const card=source,over=!!tab||strip.closest('.sf-dock').contains(doc.elementFromPoint(e.clientX,e.clientY))
   clear()
   if(card&&tab)save(card,tab.dataset.folder)
   return over
 }
 return {enabled,track,finish,clear}
}

export { xsFolderDrop }
