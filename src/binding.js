import { xsMedium, xsObject } from './medium.js'
import { xsWord } from './manage.js'
import { glint, queen } from './signature.js'
import { goodLocal, locatePhoto } from './cos.js'

// Original cover studies. Sources and design references in SOURCES.md.
// Only explicit adjustments are persisted. 0 follows the frame, -1 fills it.
const xsFrames={
 book:['书封色','Binding',76.4,56,86], game:['卡壳色','Cartridge',86.8,64,94],
 tape:['磁带色','Cassette',42,30,51], comic:['','',96,70,96],
 cel:['','',91.6,64,96],film:['','',74.7,54,78],file:['','',84,62,93]
}
const xsBound=(v,l,h)=>Math.max(l,Math.min(v,h))
function xsFitSettings(k,values){
 const a=values||{},[,label,,lo,hi]=xsFrames[k]
 const num=(n,d,l,h)=>Number.isFinite(n)?xsBound(n,l,h):d
 return {color:label&&typeof a.color==='string'&&/^#[a-f0-9]{6}$/i.test(a.color)?a.color:'',
   orientation:!['game','tape'].includes(k)&&['portrait','landscape'].includes(a.orientation)?a.orientation:'auto',
   turn:Math.floor(num(a.turn,0,0,3)),size:a.size?num(a.size,0,lo,hi):0,
   zoom:a.zoom===-1?-1:a.zoom?num(a.zoom,0,65,100000):0,
   x:num(a.x,.5,0,1),y:num(a.y,.5,0,1)}
}
function xsSetFit(w,s){
 const k=xsMedium(w),valid=xsFitSettings(k,s)
 if(JSON.stringify(valid)===JSON.stringify(xsFitSettings(k)))delete w.jacket
 else w.jacket=valid
}
function xsShade(img){
 const c=img.ownerDocument.createElement('canvas')
 c.width=c.height=20
 const g=c.getContext('2d',{willReadFrequently:true})
 g.drawImage(img,0,0,20,20)
 const pixels=g.getImageData(0,0,20,20).data
 const groups=new Map()
 for(let i=0;i<pixels.length;i+=4){
   const [r,bg,b,a]=pixels.subarray(i,i+4),light=(2*r+3*bg+b)/6
   if(a<140||light<18||light>235)continue
   const spread=Math.max(r,bg,b)-Math.min(r,bg,b)
   const bin=spread<19?0:1+Math.floor((Math.atan2((bg-b)*1.73,2*r-bg-b)+Math.PI)*1.91)
   const v=groups.get(bin)||[0,0,0,0,0]
   v[0]+=r;v[1]+=bg;v[2]+=b;v[3]++
   v[4]+=1+spread/55
   groups.set(bin,v)
 }
 const top=[...groups.values()].sort((a,b)=>b[4]-a[4])[0]
 if(!top)return ''
 const rgb=top.slice(0,3).map(n=>n/top[3]),mean=rgb.reduce((a,b)=>a+b)/3
 return '#'+rgb.map((v,i)=>Math.round(xsBound([53,60,62][i]+mean*.21+.49*(v-mean),27,187)).toString(16).padStart(2,'0')).join('')
}
// Some desktop resource URLs cannot be sampled in canvas. Try only an existing,
// validated local attachment. Never issue an extra request for a remote cover.
async function xsReadShade(img,view,file){
 try{return xsShade(img)}catch{
  if(!view?.loc||!goodLocal(file)||!img.src.startsWith('app:'))return ''
  const win=img.ownerDocument.defaultView
  let blob
  try{
   const bytes=await view.app.vault.adapter.readBinary(locatePhoto(view.loc,file))
   if(bytes.byteLength>4194304)return ''
   blob=win.URL.createObjectURL(new win.Blob([bytes]))
   const local=new win.Image()
   local.src=blob;await local.decode()
   return xsShade(local)
  }catch{return ''}finally{if(blob)win.URL.revokeObjectURL(blob)}
 }
}
function xsFace(host,w,im,index,view,settings=xsFitSettings(xsMedium(w),w.jacket),changed){
 const doc=host.ownerDocument,k=xsMedium(w),say=xsWord
 const el=(tag,c,t)=>{const a=doc.createElement(tag);if(c)a.className=c;if(t!=null)a.textContent=t;return a}
 const svg=(tag,attrs)=>{const a=doc.createElementNS('http://www.w3.org/2000/svg',tag);for(const [n,v] of Object.entries(attrs))a.setAttribute(n,String(v));return a}
 const smallCount=i=>String(i).padStart(2,'0')
 const face=el('span','bm-face')
 host.append(face)
 xsObject(face,w,im,k)
 const piece=face.querySelector('.bm-object'),q=piece.querySelector('.bm-picture')
 if(k==='cel')celMount(face,w,index)
 if(k==='film'){
   piece.classList.add('cv-paper')
   const stub=el('span','bm-stub')
   stub.append(el('span','',say('票 根','TICKET')+'   Nº '+String(index+1).padStart(4,'0')),el('b','',say('已收藏','KEPT')))
   const wave=svg('svg',{viewBox:'0 0 170 24',fill:'none','stroke-width':.85})
   wave.append(svg('path',{stroke:'#ad5144',d:'M0 16 C33 1 65 29 82 11 C92 -1 77 -2 82 11 C68 1 74 18 82 11 Q93 15 115 7 M136 10 Q157 1 170 8'}))
   for(let j=0;j<7;j++)wave.append(svg('path',{stroke:'#87b3a5',opacity:.43,d:'M0 '+(6+2*j)+' Q52 '+(-8+4*j)+' 80 13 T170 '+(6+j)}))
   stub.append(wave);piece.append(stub)
 }
 refineObject(face,w,index,k)
 const r={k,piece,picture:q,img:im,settings,view,ratio:0,ink:'',paint:()=>xsPaint(r)}
 const load=async()=>{
   if(!im.naturalHeight)return
   r.ratio=im.naturalWidth/im.naturalHeight
   r.paint();changed?.(r)
   r.ink=await xsReadShade(im,view,w.cover)
   piece.dataset.sampled=r.ink?'yes':'no'
   if(r.ink)piece.style.setProperty('--binding',r.ink)
   changed?.(r)
 }
 if(im.tagName==='IMG'){
   if(im.complete&&im.naturalWidth)queueMicrotask(()=>void load())
   else im.addEventListener('load',load,{once:true})
   im.addEventListener('error',()=>{r.error=true;changed?.(r)},{once:true})
 }
 if(!r.ratio)r.paint()
 return r

  function bloomMark(c){
    c.save()
    c.translate(5,9)
    const ink='#294e58'
    const stroke=(d,width=1.8,color=ink)=>{
      c.lineCap=c.lineJoin='round';c.lineWidth=width;c.strokeStyle=color;c.stroke(new Path2D(d))
    }
    const fill=(d,color=ink)=>{c.fillStyle=color;c.fill(new Path2D(d))}
    c.transform(1,-.027,-.21,1,16,10)
    // The B has an open bowl, a single downstroke and a returning hairline.
    stroke('M14 59 C-1 48 19 10 69 13 C110 15 98 50 53 53 C114 44 108 105 53 105 C22 105 10 83 19 74 C26 66 40 77 30 88',2.4)
    fill('M59 13 C93 9 105 26 84 42 Q77 49 59 52 C90 41 94 13 59 13 M57 52 C113 42 110 110 49 105 C101 101 95 50 57 52')
    fill('M62 7 C45 24 59 110 20 110 Q11 110 7 105 C51 123 31 16 62 7')
    stroke('M27 86 Q27 103 47 103 C86 99 129 42 125 20 C121 -7 97 38 102 83 Q104 115 131 79',2)
    fill('M119 14 C103 31 110 79 112 90 Q115 102 128 84 Q102 119 100 82 C97 44 109 18 119 14')
    function oval(x){
     c.save();c.translate(x,0)
     fill('M24 55 C0 55 -7 101 16 100 C45 99 48 50 24 55 M25 57 C39 57 35 97 18 98 C6 98 11 57 25 57')
     stroke('M22 56 C24 68 34 79 48 65',1.8)
     c.restore()
    }
    function em(x){
     c.save();c.translate(x,0)
     stroke('M-3 72 Q2 49 9 57 Q13 62 10 88 Q18 57 31 56 Q41 54 34 89 C45 50 60 49 59 67 C55 104 63 108 76 81')
     fill('M5 57 C19 48 13 85 12 98 L4 99 C4 89 9 53 5 57 M28 58 Q42 46 39 68 L36 98 L28 99 C29 84 35 52 28 58 M51 58 C77 37 46 119 72 87 C62 107 48 98 53 73 Q56 54 51 58')
     c.restore()
    }
    function ee(x){
     c.save();c.translate(x,0)
     stroke('M6 80 C45 80 32 41 14 62 C-8 94 18 121 41 72',2)
     fill('M21 55 C3 70 9 110 32 87 C14 112 -2 96 2 76 Q5 59 21 55')
     c.restore()
    }
    oval(127);oval(169);em(216);ee(288);em(331);ee(403)
    stroke('M444 72 Q447 50 453 57 Q458 63 456 90 C466 53 487 42 481 77 Q476 120 503 75 M503 50 L532 47 M511 24 Q493 143 532 77')
    fill('M448 59 Q464 43 457 98 L449 99 C449 90 455 50 448 59 M473 56 C502 41 462 121 497 84 C484 106 470 103 476 72 Q479 55 473 56 M510 26 L519 20 Q502 121 526 84 C506 111 494 109 510 26')
    c.save();c.translate(530,0)
    fill('M24 55 C0 55 -7 101 16 100 C45 99 48 50 24 55 M25 57 C39 57 35 97 18 98 C6 98 11 57 25 57')
    stroke('M22 57 C39 85 62 67 59 50',1.9)
    c.restore()
    stroke('M7 105 C43 132 108 116 171 106 C216 99 251 108 262 117',1.55)
    stroke('M318 119 C384 102 440 143 536 109 Q592 90 589 45',1.45,'#608c87')
    fill('M543 108 Q557 107 582 110 Q553 118 543 108 M573 90 C572 81 578 71 578 70 C581 85 575 90 573 90','#608c87')
    queen(c,590,34,32,-.45,true)
    glint(c,558,16,7)
    c.restore()
  }
  function keyframes(index){
    const flight=[
      'M4 23 Q19 21 24 12 Q22 3 14 3 Q19 16 24 19 L32 15 L28 20 Q22 27 9 25 M14 18 L5 10 Q4 18 10 21',
      'M4 20 Q16 17 20 17 L3 7 Q15 6 25 16 L31 13 L34 16 L28 17 Q22 25 11 22 Z M15 18 L2 16',
      'M4 13 Q13 14 25 11 Q30 7 34 12 L30 13 Q29 18 23 18 Q22 26 12 30 L18 17 L6 18 Z M11 17 L6 26 Q13 23 15 18'
    ]
    const leap=[
      'M3 22 Q2 18 6 17 Q10 9 20 15 L12 6 Q17 3 23 12 Q19 3 22 3 L26 13 Q34 17 28 20 L24 21 L27 24 L16 24 Q10 26 4 24 Z M27 17h1 M10 23 Q9 18 15 18',
      'M1 22 Q3 19 6 21 C9 16 11 11 21 12 Q6 7 12 5 L24 10 Q13 2 17 2 L27 10 Q35 12 31 16 L27 17 L31 20 L20 18 Q16 24 4 27 L8 22 Z M29 13h.8',
      'M1 11 Q4 8 6 13 C12 9 23 14 24 17 Q12 8 13 6 Q18 6 25 14 L22 4 Q26 4 29 15 Q36 20 29 21 L27 21 L31 26 L21 21 Q15 18 11 18 L1 16 L6 14 Z M31 18h1'
    ]
    const jump=index%2?leap:flight
    const sheet=svg('svg',{viewBox:'0 0 142 34',class:'bl-keys','aria-hidden':true,fill:'none',stroke:'#41627a','stroke-linejoin':'round','stroke-linecap':'round'})
    for(let i=0;i<3;i++){
      const g=svg('g',{transform:'translate('+(i*49+4)+' 1)'})
      g.append(svg('path',{d:jump[i],'stroke-width':1.32}),svg('path',{d:jump[i],'stroke-width':.62,transform:'translate(.9 -.7)',opacity:'.46'}))
      sheet.append(g)
    }
    return sheet
  }
  function celMount(face,w,index){
    const sheet=face.querySelector?.('.bm-cel')
    if(!sheet)return
    const key='A'+smallCount(index+1)
    sheet.append(el('span','bl-key',key),keyframes(index),el('span','bl-note',say('原画','Key')))
  }
function refineObject(face,w,index,kind){
 const piece=face.querySelector('.bm-object')
 if(!piece)return
 const add=(parent,name,label)=>{const s=el('span','ed-'+name,label||'');parent.append(s);return s}
 const trace=(parent,name,box,segments)=>{
   const drawing=svg('svg',{viewBox:box,fill:'none',stroke:'currentColor','stroke-width':.85,'stroke-linecap':'round','stroke-linejoin':'round',class:'ed-'+name,'aria-hidden':'true'})
   for(const d of segments)drawing.append(svg('path',{d}))
   parent.append(drawing)
 }
 if(kind==='book'){
   trace(piece,'tooling','0 0 174 224',[
    'M8 35V91M8 131V189M5 87Q5 103 11 109Q14 115 8 121Q2 115 6 109T11 87',
    'M5 119Q8 124 11 119M5 23H12M5 198H12',
    'M25 14V8H38M152 8H166V21M166 203V216H152M39 216H25V208'
   ])
 }
 if(kind==='game'){
    const label=piece.querySelector('.bm-label')
    const stamp=el('canvas');stamp.width=620;stamp.height=152
    const ctx=stamp.getContext('2d')
    bloomMark(ctx)
    ctx.globalCompositeOperation='source-in';ctx.fillStyle='#ded9c6';ctx.fillRect(0,0,620,152)
    label.replaceChildren(stamp)
    const ribs=add(piece,'vents')
    for(let i=0;i<2;i++)add(ribs,'rib')
 }
 if(kind==='tape'){
   const slip=add(piece,'slip')
   add(slip,'side','A')
   add(slip,'track',String(w.title||'').split(' · ')[0])
   const ticks=add(slip,'ticks')
   for(let i=0;i<35;i++)add(ticks,i%5?'tick':'major')
 }
 if(kind==='comic'){
   const side=add(piece,'leaf')
   trace(side,'fold','0 0 34 31',['M1 30 Q12 24 11 11 Q24 10 33 1','M14 15L25 10 M13 19L19 16'])
 }
}

}

function xsPaint(r){
 const {k,piece:p,picture:q,settings:s}=r
 const sideways=s.turn%2===1,ratio=r.ratio?(sideways?1/r.ratio:r.ratio):.73
 const natural=ratio>(k==='cel'?.99:1.12)
 const horizontal=k==='tape'||(k!=='game'&&(s.orientation==='auto'?natural:s.orientation==='landscape'))
 p.dataset.orientation=horizontal?'landscape':'portrait'
 const [, ,base,,max]=xsFrames[k]
 const wide=s.size||(k==='book'&&ratio>.65?82:k==='game'?91:k==='tape'?46:k==='cel'&&!horizontal?88:k==='film'&&horizontal?max:base)
 if(k==='cel'){
   const aspect=horizontal?xsBound(ratio*.736/.916,1.22,1.72):xsBound(ratio*.71/.88,.55,.845)
   p.style.aspectRatio=String(aspect)
   p.style.width=(horizontal?Math.min(96,aspect*73):aspect*74)+'%'
 }
 r.wide=wide
 const delta=wide-base,light=c=>[1,3,5].reduce((z,i)=>z+parseInt(c.slice(i,i+2),16)*[0,.25,0,.65,0,.1][i],0)>156
 const pct=x=>x+'%'
 p.style.setProperty('--coat',s.color||'var(--binding)')
 p.classList.toggle('tu-light',!!s.color&&light(s.color))
 p.classList.toggle('tu-custom',!!s.color)
 function place(top,left,width,height){
  q.style.inset=pct(top)+' auto auto '+pct(left)
  q.style.width=pct(width);q.style.height=pct(height)
 }
   if(k==='book'){
    const top=5.2-delta*.32,left=16.9-delta*.49
    place(top,left,wide,100-2*top)
    const trim=p.querySelector('.ed-tooling')
    trim.style.color=s.color&&light(s.color)?'#675634':'#ebd3a2'
    trim.querySelectorAll('path')[2].style.opacity=Math.max(0,1-Math.abs(delta)/3)
   }else if(k==='game'){
    place(23-delta*.42,(100-wide)/2,wide,57+delta*.84)
    p.querySelector('.bm-label').style.top=pct(5-Math.max(0,delta)*.3)
    p.querySelector('.ed-vents').style.top=pct(87+Math.max(0,delta)*.21)
   }else if(k==='tape'){
    const top=6.5-delta*.31,left=4-delta*.22,end=left+wide,h=67.5+delta*.58,right=4-delta*.22
    place(top,left,wide,h)
    const slip=p.querySelector('.ed-slip'),window=p.querySelector('.bm-window')
    slip.style.inset=pct(top)+' '+pct(right)+' '+pct(100-top-h)+' '+pct(end-.2)
    window.style.inset='27% '+pct(right+3.8)+' 47% '+pct(end+4)
    p.querySelector('.ed-track').style.fontSize=(4.15-Math.max(0,delta)*.06)+'cqw'
   }else if(k==='comic'){
    place(-delta*.49,4-delta*.5,wide,100+delta*.98)
   }else if(k==='cel'){
    const x=(100-wide)/2,y=10.4-delta*.36
    place(y,x,wide,73.6+delta*.72)
    const marks=p.querySelectorAll('.bm-cross')
    if(marks[0]){marks[0].style.top=pct(y-2.4);marks[0].style.left=pct(x-2.1)}
    if(marks[1]){marks[1].style.bottom=pct(y+3.2);marks[1].style.right=pct(x-2.1)}

 }else if(k==='film'){
   const h=Math.min(75.4,74.6*wide/base)
   place(40.65-h/2,50-wide/2,wide,h)
 }else place((100-wide)/2,(100-wide)/2,wide,wide)
 if(!r.ratio)return
 xsFrameImage(r,ratio,sideways)
}
function xsFrameImage(r,ratio,sideways){
 const {k,picture:q,settings:s,img:im}=r,pct=x=>x+'%'
 const style=im.ownerDocument.defaultView.getComputedStyle(q)
 const W=parseFloat(style.width),H=parseFloat(style.height)
 if(!W||!H)return
 const f=W/H/ratio,fill=Math.max(f,1/f)*100
 // Keep full titles on mismatched covers, crop only small margins automatically.
 const zoom=s.zoom===-1?fill:s.zoom||((fill<113&&k!=='game')?fill:100)
 const rw=Math.min(1,1/f)*zoom/100,rh=Math.min(1,f)*zoom/100
 const left=(1-rw)*s.x+rw/2,top=(1-rh)*s.y+rh/2
 Object.assign(im.style,{position:'absolute',inset:'auto',left:pct(left*100),top:pct(top*100),
    width:pct((sideways?rh*H/W:rw)*100),height:pct((sideways?rw*W/H:rh)*100),
    objectFit:'fill',maxWidth:'none',maxHeight:'none',margin:'0',translate:'-50% -50%',rotate:(s.turn*90)+'deg',transform:'none'})
 r.geometry={rw,rh,W,H,zoom,fill}
}

// Bind an open edition to the same artwork as the shelf. A manual colour
// always wins, even if a previous image finishes decoding later.
function xsEdition(host,w,im,view,frame=null){
 const k=xsMedium(w),s=xsFitSettings(k,w.jacket),sideways=s.turn%2===1
 host.xsArtObserver?.disconnect()
 const key=Symbol('cover')
 host.xsEditionKey=key
 host.style.setProperty('--coat',s.color||'var(--binding, #345354)')
 host.style.removeProperty('--binding')
 if(!im||im.tagName!=='IMG')return
 const load=async()=>{
  if(host.xsEditionKey!==key||!im.naturalHeight||!host.contains(im))return
  const ratio=sideways?im.naturalHeight/im.naturalWidth:im.naturalWidth/im.naturalHeight
  const landscape=s.orientation==='auto'?ratio>1.12:s.orientation==='landscape'
  host.dataset.pageFormat=landscape?'landscape':'portrait'
  if(frame){
   const r={img:im,k,picture:frame,settings:s}
   const paint=()=>xsFrameImage(r,ratio,sideways)
   paint()
   const Observer=im.ownerDocument.defaultView.ResizeObserver
   if(Observer){
    const ob=new Observer(()=>{if(!im.isConnected||host.xsEditionKey!==key)ob.disconnect();else paint()})
    host.xsArtObserver=ob;ob.observe(frame)
   }
  }
  if(!s.color){
   const url=im.src,ink=await xsReadShade(im,view,w.cover)
   if(ink&&host.xsEditionKey===key&&host.contains(im)&&url===im.src)host.style.setProperty('--binding',ink)
  }
 }
 if(im.complete&&im.naturalWidth)queueMicrotask(()=>void load())
 else im.addEventListener('load',load,{once:true})
}
export {xsEdition,xsFace,xsFrames,xsFitSettings,xsSetFit,xsBound}
