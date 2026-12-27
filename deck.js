import { button, element } from './legacy.js'
import { xt } from './locale.js'
// 沿用本项目小红书版 slim-folio.html 的散桌手势。Designer Elo 演示由用户提供
// https://x.com/Designer_Elo/status/2130246880877556103/video/1
// 浏览器动画接口说明 MDN contributors https://developer.mozilla.org/en-US/docs/Web/API/Element/animate
function xsDeckPose(i,pos,n){
 const ring=n>=5
 const d=ring?i-pos-Math.round((i-pos)/n)*n:i-pos
 const a=Math.abs(d),sgn=Math.sign(d),k=Math.min(a,1)
 const y=ring?d+2:i
 const side=Math.sin(Math.PI*(a-.5))*.5+.5
 return {d,x:sgn*k*(side*2-1),y,r:sgn*k*(side*6.6-3.1),
   scale:1-.047*Math.min(a,2),z:100-Math.round(18*a),opacity:ring?Math.max(0,Math.min(1,(2.5-a)*2)):1}
}
function xsMakeDeck(grid,nav,folders){
 const win=grid.ownerDocument.defaultView
 const reduced=()=>win.matchMedia('(prefers-reduced-motion: reduce)').matches
 let cards=[],selected='',active=0,pos=0,raf=0,drag=null,suppress=0,on=false
 const wrap=i=>(i%cards.length+cards.length)%cards.length
 const prev=button(nav,'‹',()=>move(-1)),count=element(nav,'span'),next=button(nav,'›',()=>move(1))
 prev.setAttribute('aria-label',xt('上一张衍生作品'));next.setAttribute('aria-label',xt('下一张衍生作品'))

 count.setAttribute('aria-live','polite')
 const nudge=()=>Math.min(50,Math.max(7,(grid.clientWidth-410)/3))
 // Only the five-card window moves. A fractional position may span the ring boundary.
 let shown=new Set(),current=null
 function paint(){
   const shift=nudge(),size=cards.length,next=new Set()
   const start=size<5?0:Math.ceil(pos-2.5),end=size<5?size-1:Math.floor(pos+2.5)
   for(let j=start;j<=end;j++){
     const i=wrap(j),c=cards[i],p=xsDeckPose(i,pos,size)
     if(!p.opacity)continue
     next.add(c)
     if(c.hidden)c.hidden=false
     const layer=p.d<-.5?'above':p.d>.5?'below':'center'
     if(c.dataset.layer!==layer)c.dataset.layer=layer
     c.style.zIndex=p.z
     c.style.opacity=p.opacity
     c.style.transform='translate3d(calc(-50% + '+(shift*p.x)+'px),calc('+p.y+' * var(--xd-step)),0) rotate('+p.r+'deg) scale('+p.scale+')'
   }
   for(const c of shown)if(!next.has(c))c.hidden=true
   shown=next
 }
 function focusable(card,enabled){
   card.tabIndex=enabled?0:-1
   for(const link of card.querySelectorAll('.xr-rate,.xs-file-jump,.xs-file-relink'))link.tabIndex=card.tabIndex
   card.setAttribute('aria-current',String(enabled))
 }
 function update(){
   const card=cards[wrap(active)]
   selected=card.dataset.entry||''
   if(current!==card){
     if(current)focusable(current,false)
     current=card
     focusable(current,true)
   }
   count.textContent=(wrap(active)+1)+' / '+cards.length
   prev.disabled=cards.length<5&&active===0
   next.disabled=cards.length<5&&active===cards.length-1
 }
 function move(step,focus=false){
   if(!on||cards.length<2)return
   win.cancelAnimationFrame(raf)
   active+=step
   if(cards.length<5)active=Math.max(0,Math.min(cards.length-1,active))
   const from=pos,start=win.performance.now()
   update()
   function tick(now){
     if(!grid.isConnected||!on)return
     const t=reduced()?1:Math.min(1,Math.max(0,(now-start)/445))
     pos=from+(active-from)*(1-Math.pow(1-t,3.3))
     paint()
     if(t<1)raf=win.requestAnimationFrame(tick)
     else if(focus)cards[wrap(active)].focus({preventScroll:true})
   }
   tick(start)
 }
 // MDN contributors, https://developer.mozilla.org/en-US/docs/Web/API/Element/wheel_event
 let delta=0,stamp=-Infinity,lastFlip=-Infinity
 grid.addEventListener('wheel',e=>{
   if(!on||cards.length<2||drag||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.defaultPrevented||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
   if(!e.target.closest('.cv-fan'))return
   const step=Math.sign(e.deltaY)
   if(cards.length<5&&(step>0?next.disabled:prev.disabled))return
   e.preventDefault()
   const now=win.performance.now()
   if(now-stamp>150||Math.sign(delta)!==step)delta=0
   stamp=now
   if(now-lastFlip<155){delta=0;return}
   delta+=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?180:1)
   if(Math.abs(delta)<30)return
   lastFlip=now;delta=0;move(step)
 },{passive:false})
 grid.addEventListener('keydown',e=>{
   if(!on||e.altKey||e.ctrlKey||e.metaKey)return
   const by={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key]
   if(by){e.preventDefault();move(by,true)}
 })
 grid.addEventListener('pointerdown',e=>{
   const card=e.target.closest('.cv-fan')
   if(e.target.closest('.xr-rate')||!card||e.button!==0||!e.isPrimary||drag)return
   const canFile=e.pointerType!=='touch'&&folders?.enabled()
   if(!canFile&&(!on||cards.length<2))return
   drag={card,canFile,id:e.pointerId,x:e.clientX,y:e.clientY,start:pos}
   card.setPointerCapture(e.pointerId)
   const stop=evt=>{
     if(evt.key!=='Escape')return
     evt.preventDefault();evt.stopPropagation()
     finish({type:'pointercancel',pointerId:e.pointerId,clientX:-1,clientY:-1})
   }
   drag.cleanup=()=>win.removeEventListener('keydown',stop,true)
   win.addEventListener('keydown',stop,true)
 })
 grid.addEventListener('dragstart',e=>{if(drag)e.preventDefault()})
 grid.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return
   const dx=drag.x-e.clientX,dy=drag.y-e.clientY
   const distance=Math.abs(dx)>Math.abs(dy)?dx:dy
   if(!drag.moved&&Math.abs(distance)<8)return
   if(!drag.moved){win.cancelAnimationFrame(raf);grid.setPointerCapture(e.pointerId);drag.moved=true}
   if(drag.canFile)folders.track(drag.card,e)
   if(!on||cards.length<2)return
   drag.delta=distance
   pos=drag.start+Math.max(-1,Math.min(1,distance/112))
   if(cards.length<5)pos=Math.max(0,Math.min(cards.length-1,pos))
   paint()
 })
 const finish=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const d=drag;drag=null;d.cleanup()
   if(d.moved){
     suppress=win.performance.now()+270
     const filed=d.canFile&&folders.finish(e)
     if(on)move(!filed&&e.type==='pointerup'&&Math.abs(d.delta)>28?Math.sign(d.delta):0)
   }
 }
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])grid.addEventListener(evt,e=>{if(e.type==='lostpointercapture'&&grid.hasPointerCapture(e.pointerId))return;finish(e)})
 grid.addEventListener('click',e=>{if(e.detail&&win.performance.now()<suppress){e.preventDefault();e.stopPropagation()}},true)
 function set(enable,animate,focusId){
   win.cancelAnimationFrame(raf);drag?.cleanup();folders?.clear();drag=null;delta=0;lastFlip=-Infinity
   const before=new Map()
   cards=Array.from(grid.querySelectorAll('button.cv-fan'))
   if(animate&&!reduced())for(const c of cards)if(!c.hidden)before.set(c,c.getBoundingClientRect())
   on=enable&&cards.length>0
   grid.classList.toggle('xd-deck',on)

   nav.hidden=!on||cards.length<2
   current=null;shown.clear()
   // Read animations before changing visibility to avoid a layout flush for each card.
   for(const a of cards.flatMap(c=>c.getAnimations()))a.cancel()
   for(const c of cards){
     if(on)focusable(c,false)
     else{
       for(const link of c.querySelectorAll('.xr-rate,.xs-file-jump,.xs-file-relink'))link.tabIndex=0
       c.removeAttribute('aria-current');c.removeAttribute('tabindex')
     }
     if(c.hidden!==on)c.hidden=on
     for(const k of ['transform','opacity','z-index'])c.style.removeProperty(k)
   }
   if(on){
     const idx=cards.findIndex(c=>c.dataset.entry===(focusId||selected))
     active=pos=idx<0?Math.floor((Math.min(cards.length,5)-1)/2):idx
     grid.style.setProperty('--xd-slots',Math.min(cards.length,5)-1)
     update();paint()
     if(animate&&cards.length>2)grid.scrollIntoView({block:'nearest',behavior:reduced()?'instant':'smooth'})
   }
   if(!animate||reduced())return
   const frames=[]
   for(const [i,c] of cards.entries()){
     if(c.hidden)continue
     const first=before.get(c),last=c.getBoundingClientRect()
     if(!last.width||!last.height)continue
     const dx=first?first.left+first.width/2-last.left-last.width/2:0
     const dy=first?first.top+first.height/2-last.top-last.height/2:18
     const end=c.style.transform||'translate3d(0,0,0)'
     frames.push([c,[{transform:'translate3d('+dx+'px,'+dy+'px,0) '+end,opacity:first?1:0},{transform:end,opacity:1}],i])
   }
   for(const [c,keys,i] of frames)c.animate(keys,{duration:460,delay:Math.min(i,5)*24,easing:'cubic-bezier(.18,.8,.24,1)',fill:'backwards'})
 }
 return {set}
}

export { xsMakeDeck }
