import { xt } from './locale.js'
// W3C WAI APG, Rating Slider Example，半星分值与原有详情页共用。
// https://www.w3.org/WAI/ARIA/apg/patterns/slider/examples/slider-rating/
function xsInlineRating(card,p,save){
 const score=card.querySelector('.pf-rank'),label=card.querySelector('.pf-value')
 if(!score||!label)return
 score.classList.add('xr-rate')
 score.removeAttribute('aria-hidden')
 score.setAttribute('role','slider');score.setAttribute('aria-label',xt('为「')+p.title+xt('」评分'))
 score.setAttribute('aria-valuemin','0');score.setAttribute('aria-valuemax','5')
 score.tabIndex=0
 const cells=Array.from({length:5},()=>Object.assign(score.ownerDocument.createElement('span'),{textContent:'★'}))
 score.replaceChildren(...cells)
 const draw=(value,preview=false)=>{
   const n=value||0
   for(const [i,s] of cells.entries())s.style.setProperty('--lit',Math.max(0,Math.min(2,n-i*2))*50+'%')
   label.textContent=n?n/2+xt(' 星'):xt('未评')
   score.classList.toggle('xr-preview',preview)
   if(!preview){
     score.setAttribute('aria-valuenow',String(n/2));score.setAttribute('aria-valuetext',label.textContent)
   }
 }
 const value=e=>{
   const r=score.getBoundingClientRect()
   return Math.min(10,Math.max(1,Math.ceil(10*(e.clientX-r.left)/r.width)))
 }
 function choose(n){
   p.rating=n||null;draw(n);save()
 }
 score.onpointerdown=e=>{e.stopPropagation()}
 score.onpointermove=e=>{if(!e.buttons)draw(value(e),true)}
 score.onpointerleave=score.onblur=()=>draw(p.rating)
 score.onclick=e=>{e.preventDefault();e.stopPropagation();if(e.detail)choose(value(e))}
 score.onkeydown=e=>{
   const inc={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key]
   if(!inc&&!['Home','End','Delete','Enter',' '].includes(e.key))return
   e.stopPropagation();e.preventDefault()
   if(inc)choose(Math.min(10,Math.max(0,(p.rating||0)+inc)))
   else if(e.key==='End')choose(10)
   else if(e.key==='Home'||e.key==='Delete')choose(0)
 }
 draw(p.rating)
}

export { xsInlineRating }
