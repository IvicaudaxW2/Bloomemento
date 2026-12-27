import { xsFace, xsFrames, xsFitSettings, xsBound } from './binding.js'
import { xsMedium, xsFormatName } from './medium.js'
import { xsWord } from './manage.js'

// Modal edits private drafts until the host commits them. No URLs in settings.
function xsAdjust(parent,items,view,save,edit=false){
 if(!items.length)return
 const doc=parent.ownerDocument,say=xsWord
 const drafts=items.map(({w})=>xsFitSettings(xsMedium(w),w.jacket))
 const baseline=drafts.map(o=>JSON.stringify(o))
 const node=(host,tag,cls,t)=>{const a=doc.createElement(tag);if(cls)a.className=cls;if(t!=null)a.textContent=t;host.append(a);return a}
 const box=(host,c,t)=>node(host,'div',c,t)
 const btn=(host,c,t,run)=>{const b=node(host,'button',c,t);b.type='button';b.onclick=run;return b}
 const dlg=node(parent,'dialog','xs-tuner')
 dlg.setAttribute('aria-label',say('调整封面','Adjust covers'))
 const left=box(dlg,'tu-left'),caption=box(left,'tu-cap'),kind=box(caption,'tu-kind'),name=box(caption,'tu-name')
 const stage=box(box(box(box(left,'tu-sample'),'cv-app'),'cv-library'),'cv-books tu-stage')
 stage.tabIndex=0;stage.setAttribute('aria-label',say('拖动或按方向键移动封面','Drag or use arrows to position cover'))
 const guide=box(left,'tu-guide',say('拖动调整位置，滚轮缩放','Drag to reposition, scroll to zoom'))
 const strip=box(left,'tu-strip')
 const right=box(dlg,'tu-right'),head=box(right,'tu-heading')
 node(head,'h2','',say('调整封面','Adjust covers'))
 const close=()=>{if(!busy)dlg.close()}
 const cross=btn(head,'tu-cross','×',close);cross.setAttribute('aria-label',say('关闭','Close'))
 const orient=box(right,'tu-crop tu-orient')
 let r,s,busy=false,drag=null,stopped=false
 const control=(root,key,label,job)=>{const b=btn(root,'',label,job);b.id='tu-'+key;return b}
 const auto=control(orient,'auto',say('自动','Auto'),()=>layout('auto'))
 const portrait=control(orient,'portrait',say('竖版','Portrait'),()=>layout('portrait'))
 const landscape=control(orient,'landscape',say('横版','Landscape'),()=>layout('landscape'))
 const rotate=(n)=>{s.turn=(s.turn+n+4)%4;s.x=s.y=.5;paint()}
 const l=control(orient,'left','↶ 90°',()=>rotate(-1))
 const h=control(orient,'right','↷ 90°',()=>rotate(1))
 for(const [b,t] of [[l,say('向左旋转图片','Rotate image left')],[h,say('向右旋转图片','Rotate image right')]]){
   b.title=t;b.setAttribute('aria-label',t)
 }
 const ink=box(right,'tu-ink'),row=box(ink,'tu-label'),label=box(row,'tu-color-name'),value=box(row,'tu-current')
 const palette=box(ink,'tu-swatches'),chips=new Map()
 for(const [cn,en,hex] of [['自动','Auto',''],['松叶','Pine','#597a70'],['海松蓝','Marine','#3b586e'],['烟紫','Lilac','#83758f'],['莓果','Berry','#9e5e62'],['茶褐','Tea','#94734c'],['亚麻','Linen','#ddcfb3'],['石墨','Graphite','#2a3337']]){
   const chip=btn(palette,'tu-swatch',hex?'':say(cn,en),()=>{s.color=hex;paint()})
   if(hex)chip.style.setProperty('--tone',hex)
   chip.title=say(cn,en);chip.setAttribute('aria-label',chip.title);chips.set(hex,chip)
 }
 const custom=node(palette,'label','tu-custom-color','+'),color=node(custom,'input')
 color.type='color';color.id='tu-color';custom.title=say('自选颜色','Custom colour')
 color.setAttribute('aria-label',custom.title)
 color.oninput=()=>{s.color=color.value;paint()}
 function slider(key,text){
   const wrap=box(right,'tu-scale'),line=box(wrap,'tu-label')
   const caption=node(line,'label','',text),out=node(line,'output')
   const input=node(wrap,'input')
   input.id='tu-'+key;input.type='range';input.step=key==='size'?.1:1;caption.htmlFor=input.id
   input.oninput=()=>{s[key]=input.valueAsNumber;paint()}
   return (n,min,max)=>{
     input.min=min;input.max=max;input.value=n
     input.style.setProperty('--at',(input.valueAsNumber-min)/(max-min)*100+'%')
     out.textContent=Math.round(n)+'%'
   }
 }
 const size=slider('size',say('封面占比','Cover width'))
 const zoom=slider('zoom',say('图片缩放','Image zoom'))
 const crop=box(right,'tu-crop')
 const fit=control(crop,'fit',say('完整显示','Fit'),()=>{s.zoom=100;center()})
 const fill=control(crop,'fill',say('铺满','Fill'),()=>{s.zoom=-1;center()})
 control(crop,'center',say('居中','Center'),center)
 const footer=node(right,'footer'),actions=box(footer,'tu-actions'),message=box(footer,'tu-warning')
 message.setAttribute('role','alert')
 control(actions,'reset',say('恢复默认','Reset'),()=>{Object.assign(s,xsFitSettings(r.k));paint()})
 btn(actions,'',say('取消','Cancel'),close)
 control(actions,'done',edit?say('应用','Apply'):say('保存','Save'),async()=>{
  if(busy)return
  const changes=[]
  drafts.forEach((v,i)=>{if(JSON.stringify(v)!==baseline[i])changes.push({w:items[i].w,settings:{...v}})})
  if(!changes.length){close();return}
  busy=true;left.inert=right.inert=true
  try{await save(changes);dlg.close()}
  catch{message.textContent=say('未保存。请检查文件权限和同步状态，再重试。','Not saved. Check file permissions and sync, then retry.')}
  finally{busy=false;left.inert=right.inert=false}
 })
 const inputs=right.querySelectorAll('.tu-crop button,.tu-swatches button,input,#tu-reset')
 const thumbs=items.map((item,i)=>{
   const b=btn(strip,'tu-thumb','',()=>select(i))
   b.title=item.w.title;b.setAttribute('aria-label',item.w.title)
   const im=node(b,'img');im.alt='';im.loading='lazy';im.referrerPolicy='no-referrer';im.src=item.src
   return b
 })
 if(items.length===1)strip.hidden=true
 function center(){s.x=s.y=.5;paint()}
 function layout(v){s.orientation=v;s.x=s.y=.5;paint()}
 function paint(){
   if(stopped||!r||!dlg.open)return
   r.paint()
   const [cn,en,,lo,hi]=xsFrames[r.k],g=r.geometry
   for(const input of inputs)input.disabled=!!r.error||!g
   const fixed=['tape','game'].includes(r.k)
   for(const [b,v] of [[auto,'auto'],[portrait,'portrait'],[landscape,'landscape']]){
     b.hidden=fixed;b.setAttribute('aria-pressed',String(s.orientation===v))
   }
   ink.hidden=!cn;right.classList.toggle('tu-no-ink',ink.hidden);label.textContent=say(cn,en)
   value.textContent=s.color?s.color.toUpperCase():r.ink?say('取自封面','From image'):say('默认色','Default')
   for(const [key,b] of chips)b.setAttribute('aria-pressed',String(s.color===key))
   custom.classList.toggle('tu-picked',!chips.has(s.color))
   custom.style.setProperty('--custom',s.color||'transparent')
   if(color.value!==(s.color||r.ink||'#45635f'))color.value=s.color||r.ink||'#45635f'
   size(r.wide,lo,hi)
   zoom(g?.zoom||Math.max(s.zoom,100),65,Math.min(100000,Math.max(260,Math.ceil((g?.fill||100)*1.6),s.zoom)))
   fit.setAttribute('aria-pressed',String(g?.zoom===100))
   fill.setAttribute('aria-pressed',String(!!g&&g.zoom===g.fill&&g.fill>100))
   if(r.error)guide.textContent=say('封面未加载，请检查图片或更换封面。','Image unavailable. Check or replace this cover.')
 }
 function select(i){
  if(busy)return
  drag=null;s=drafts[i]
  const {w,index,src}=items[i]
  thumbs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  name.textContent=w.title;kind.textContent=xsFormatName(w)
  guide.textContent=say('拖动调整位置，滚轮缩放','Drag to reposition, scroll to zoom')
  stage.replaceChildren()
  const b=btn(stage,'cv-movie','',null);b.tabIndex=-1;b.setAttribute('aria-hidden','true')
  b.dataset.medium=xsMedium(w)
  const im=doc.createElement('img');im.draggable=false;im.alt='';im.referrerPolicy='no-referrer'
  r=xsFace(b,w,im,index,view,s,target=>{if(target===r)paint()})
  if(src)im.src=src;else r.error=true
  paint()
 }
 function pan(from,dx,dy){
   if(!r.geometry)return
   const {W,H,rw,rh}=r.geometry
   const t=doc.defaultView.getComputedStyle(r.piece).transform
   if(t!=='none'){
    const v=new DOMPoint(dx,dy,0,0).matrixTransform(new DOMMatrix(t).inverse())
    dx=v.x;dy=v.y
   }
   if(Math.abs(1-rw)>.0005)s.x=xsBound(from.x+dx/(W*(1-rw)),0,1)
   if(Math.abs(1-rh)>.0005)s.y=xsBound(from.y+dy/(H*(1-rh)),0,1)
   paint()
 }
 stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||!r.geometry)return
  drag={x:s.x,y:s.y,left:e.clientX,top:e.clientY,id:e.pointerId}
  stage.setPointerCapture(e.pointerId);stage.focus({preventScroll:true});stage.classList.add('tu-grab');e.preventDefault()
 }
 stage.onpointermove=e=>{if(drag&&drag.id===e.pointerId)pan(drag,e.clientX-drag.left,e.clientY-drag.top)}
 stage.onlostpointercapture=()=>{drag=null;stage.classList.remove('tu-grab')}
 stage.addEventListener('wheel',e=>{
  if(e.ctrlKey||!r.geometry)return
  e.preventDefault()
  const z=r.geometry.zoom
  if(z>100000)return
  s.zoom=xsBound(z-Math.sign(e.deltaY)*Math.max(5,Math.round(z*.02)),65,100000)
  paint()
 },{passive:false})
 stage.onkeydown=e=>{
  const xy={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[e.key]
  if(xy){e.preventDefault();pan(s,...xy)}
 }
 const resize=new doc.defaultView.ResizeObserver(()=>paint())
 dlg.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}}
 dlg.oncancel=e=>{if(busy)e.preventDefault()}
 dlg.onclose=()=>{stopped=true;resize.disconnect();dlg.remove()}
 dlg.showModal();select(0);resize.observe(stage)
 return dlg
}
export {xsAdjust}
