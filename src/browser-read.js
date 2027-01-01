import { xsBuffer, xsDns } from './imports.js'
import { Modal, Notice, button, element, header } from './legacy.js'
import { xsWord } from './manage.js'
import { xsPublicPlan, xsPublicBadTitle, xsPublicText } from './public-meta.js'
import { xsPublicAddress, xsPublicIP, xsPublicRead } from './public-http.js'
import { xsAllowed, xsPublicSites, xsTrackGuest } from './preferences.js'
import { xsErase, xsSessions, xsTempPartition } from './privacy.js'

// Public work pages only. No user-supplied selectors, scripts, credentials or profile reuse.
// Electron maintainers: https://www.electronjs.org/docs/latest/api/webview-tag
// https://www.electronjs.org/docs/latest/api/session and /api/web-request
const xsWorkRoutes=new Map([
 ['zcool.com.cn',[/^\/work\/[\w-]+(?:%3D|=){0,2}\.html$/i,['img.zcool.cn']]],
 ['zhuanlan.zhihu.com',[/^\/p\/\d+\/?$/,['pic1.zhimg.com','pic2.zhimg.com','pic3.zhimg.com','pic4.zhimg.com','picx.zhimg.com','picx1.zhimg.com','pica.zhimg.com']]],
 ['artstation.com',[/^\/artwork\/[\w-]+\/?$/,['cdna.artstation.com','cdnb.artstation.com']]],
 ['behance.net',[/^\/gallery\/\d+(?:\/[\w%.-]+)?\/?$/,['mir-s3-cdn-cf.behance.net']]],
 ['medibang.com',[/^\/picture\/\d+\/?$/,['dthezntil550i.cloudfront.net']]],
 ['unsplash.com',[/^\/photos\/[\w%-]{8,}\/?$/,['images.unsplash.com']]]
])
function xsBrowserPlan(raw,confirmed=''){
 if(typeof raw!=='string')return null
 const p=xsPublicPlan(raw,true)
 if(!p||confirmed&&confirmed!==p.site)return null
 if(new URL(raw).hash)return null
 const u=new URL(p.url),path=u.pathname
 const dedicated=xsWorkRoutes.has(p.site)&&xsWorkRoutes.get(p.site)[0].test(path)&&!/^www\.zhuanlan/.test(u.hostname)
 if(dedicated){
  u.search=''
  return {site:p.site,url:u.href,key:path.replace(/%3D/ig,'=').replace(/\/$/,'')}
 }
 // New hosts must match the specific domain selected in the form. Keep query IDs.
 if(!confirmed||/(?:^|\.)(?:invalid|localhost|test|example|internal|local|onion|lan|home|arpa)$/.test(p.site))return null
 let decoded=path
 try{for(let n=0;n<2&&/%[\da-f]{2}/i.test(decoded);n++)decoded=decodeURIComponent(decoded)}catch{return null}
 if(Array.from(decoded).some(ch=>ch.charCodeAt(0)<32||ch==='\\')||/(?:^|\/)(?:log[-_]?in|login|sign[-_]?in|sign[-_]?up|register|logout|signout|passport|sso|oauth2?|auth|authorize|authorization|callback|verify|account|settings|my[-_]?account|password|admin|dashboard|private|payments?|checkout|billing|session|reset|messages|inbox|\.within\.website)(?:[/;.]|$)/i.test(decoded))return null
 for(const [key,value] of u.searchParams){
  if(/(?:csrf|ticket|redirect|^return|^next$|^state$|^jwt$|pwd|session|secret|token|passw|credential|^auth)/i.test(key)||/^[a-z][\w+.-]*:\/\//i.test(value))return null
 }
 if(xsWorkRoutes.has(p.site)&&path==='/'&&!u.search)return null
 return {site:p.site,url:u.href,key:path.replace(/\/$/,'')+u.search,generic:true}
}
function xsBrowserHere(plan,raw){
 try{
   const p=xsBrowserPlan(raw,plan.site)
   return !!p&&p.site===plan.site&&!!p.generic===!!plan.generic&&p.key===plan.key
 }catch{return false}
}
function xsBrowserNavigate(plan,raw,depth=0){
 if(depth>2||typeof raw!=='string'||raw.length>8192)return false
 if(xsBrowserHere(plan,raw))return true
 try{
  const u=new URL(raw)
  // A normal same-origin browser check may include an intermediate page.
  // Never extract from verification pages or follow a redirect to a different work.
  if(plan.site!=='unsplash.com'||u.origin!=='https://unsplash.com'||u.username||u.password||!/^\/\.within\.website(?:\/|$)/.test(u.pathname))return false
  const targets=u.searchParams.getAll('redir')
  if(!targets.length)return false
  return targets.length===1&&xsBrowserNavigate(plan,new URL(targets[0],plan.url).href,depth+1)
 }catch{return false}
}
function xsBrowserPhoto(plan,raw){
 if(typeof raw!=='string'||raw.length>4096)return ''
 const u=xsPublicAddress(raw,plan.site,'image')
 if(!u||!xsWorkRoutes.get(plan.site)?.[1].includes(u.hostname))return ''
 if(/(?:^|[/.?_-])(?:profile|avatar|favicon|logo|icon|pixel|tracking|default|no[-_]?image)(?:[/.?_-]|$)/i.test(u.pathname))return ''
 for(const k of u.searchParams.keys())if(/(?:token|passw|secret|signature|session|credential|auth|access.key|api.key|^sig$|^code$|^key$)/i.test(k))return ''
 return u.href
}
function xsBrowserMerge(row,state){
 const patch={}
 if(!state.title&&!state.manualTitle&&row.title)patch.title=row.title
 if(!state.author&&!state.manualAuthor&&row.author)patch.author=row.author
 if(!state.noPhoto&&row.photo)patch.photo=row.photo
 return patch
}

// Executed inside the guest only. Return a bounded record, never the article, the DOM or cookies.
function xsBrowserFields(doc,site){
 const shown=e=>e&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&getComputedStyle(e).visibility==='visible'
 const text=e=>shown(e)?e.innerText?.trim().replace(/\s+/g,' ').slice(0,200)||'':''
 const first=(selector,filter=()=>true)=>Array.from(doc.querySelectorAll(selector)).find(e=>text(e)&&filter(e))
 const host=e=>{try{return new URL(e.currentSrc||e.href).hostname.replace(/^www\./,'')}catch{return ''}}
 const link=s=>text(first(s,e=>host(e)===site))
 let title='',author='',selector='',match=()=>true
 if(/just a moment|checking your browser|attention required|security verification|请稍候|安全验证|访问验证|人机验证/i.test(doc.title))return {}
 switch(site){
 case 'zcool.com.cn':
   title=text(first('h1'))||doc.title.split('_')[0]
   author=link('a[href*="/u/"]')
   selector='img';match=e=>host(e)==='img.zcool.cn'&&(!e.alt||e.alt.startsWith(title))
   break
 case 'zhuanlan.zhihu.com':
   title=text(first('article h1, h1.Post-Title'))
   author=link('article a[href*="/people/"],.Post-Author a[href*="/people/"]')
   if(!author)author=text(first('article a[href*="/people/"],.Post-Author a[href*="/people/"]',e=>host(e)==='zhihu.com'))
   selector='article figure img,article .RichText img'
   break
 case 'artstation.com':
   {
    const profile=first('h3 a',e=>host(e)===site)||first('a h3',e=>host(e.closest('a'))===site)
    author=text(profile)
    if(profile){
     const label=Array.from(profile.querySelectorAll('span,small,b,sup,div')).find(e=>/^(?:PRO|PLUS)$/i.test(text(e)))
     if(label&&author.length>text(label).length&&author.endsWith(text(label)))author=author.slice(0,-text(label).length).trim()
    }
   }
   title=doc.title.startsWith('ArtStation - ')?doc.title.slice(13):text(first('h1'))
   selector='img';match=e=>/^cdn[ab]\.artstation\.com$/.test(host(e))
   break
 case 'behance.net':
   title=text(first('main h1, h1'))
   author=text(first('main a[href]',e=>host(e)===site&&/^\/[\w.-]+\/?$/.test(e.pathname)&&!/^(follow|sign|log|search|discover|hire|关注)/i.test(text(e))))
   selector='main img';match=e=>host(e)==='mir-s3-cdn-cf.behance.net'
   break
 case 'medibang.com':
   author=link('a[href*="/author/"]')
   selector='main img';match=e=>host(e)==='dthezntil550i.cloudfront.net'
   break
 case 'unsplash.com':
   {
    // The full-size photo can be in a dialog outside main. Match the heading
    // and the photo description; never take a related or sponsored thumbnail.
    const picture=Array.from(doc.querySelectorAll('img')).find(e=>host(e)==='images.unsplash.com'&&shown(e)&&e.naturalWidth>=260&&e.width>240&&e.height>90&&e.alt?.trim()&&!e.closest('nav,aside,footer'))
    const caption=picture?.alt.trim()||''
    const heading=first('h1,h2,h3',h=>text(h).toLowerCase()===caption.toLowerCase())
    title=text(heading)||text(first('h1'))||caption
    author=text(first('a[href*="/@"]',e=>host(e)===site&&/^\/@[\w.-]+\/?$/.test(e.pathname)&&!/^(available for hire|hire|follow|@)/i.test(text(e))))
    selector='img';match=e=>host(e)==='images.unsplash.com'&&!!title&&e.alt.trim().toLowerCase()===title.toLowerCase()
   }
   break
 default:return {}
 }
 const image=Array.from(doc.querySelectorAll(selector)).find(e=>shown(e)&&e.naturalWidth>=260&&e.naturalHeight>=100&&e.width>120&&e.height>=85&&match(e)&&!e.closest('nav,aside,footer')&&!/avatar|profile.picture/i.test(e.currentSrc))
 if(site==='medibang.com'){
   title=image?.alt.split(/\s+Illust of\s+/i)[0]||''
   if(!title&&author&&doc.title.includes(' '+author))title=doc.title.split(' '+author)[0]
   author=author.replace(/[\u0353\u033d]/g,'')
 }
 if(!title||!author&&!image)return {}
 return {page:doc.title.slice(0,200),title:title.trim().slice(0,200),author:author.trim().slice(0,180),src:(image?.currentSrc||'').slice(0,4097)}
}
async function xsBrowserImage(url,plan,signal,doc){
 const r=await xsPublicRead(url,plan.site,'image',signal)
 const bitmap=await createImageBitmap(new Blob([r.bytes],{type:r.type}))
 try{
  if(signal.aborted||bitmap.width<180||bitmap.height<90||bitmap.width*bitmap.height>25000000)throw Error('image')
  const canvas=doc.createElement('canvas'),scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height))
  canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale)
  const ctx=canvas.getContext('2d',{alpha:false})
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.91))
  return {bytes:xsBuffer.Buffer.from(await blob.arrayBuffer()),ext:'jpg'}
 }finally{bitmap.close()}
}

// An explicit browser visit can use the computer's normal browser proxy.
// It must never give arbitrary links the Node HTTP client's privileged access.
async function xsPageHost(raw){
 let u
 try{u=new URL(raw)}catch{return false}
 if(u.protocol!=='https:'||u.port||u.username||u.password||!u.hostname.includes('.')||
    !/[a-z]$/.test(u.hostname)||/(?:^|\.)(?:localhost|local|localdomain|intranet|lan|internal|corp|home|arpa|onion)$/.test(u.hostname))return false
 try{
  const records=await xsDns.promises.lookup(u.hostname,{family:4,all:true})
  return !!records.length&&records.every(({address})=>xsPublicIP(address,'','')||/^198\.1[89]\./.test(address))
 }catch{return false}
}
function xsPageRules(session,plan,active){
 const permitted=new Map()
 session.webRequest.onBeforeRequest((d,done)=>{
  const main=d.resourceType==='mainFrame'
  if(!active()||main&&(!xsBrowserNavigate(plan,d.url)||d.method!=='GET'))return done({cancel:true})
  if(!main&&/^(?:blob|data):/.test(d.url))return done({cancel:false})
  if(!d.url.startsWith('https://'))return done({cancel:true})
  if(!plan.generic)return done({cancel:false})
  let host
  try{
   const u=new URL(d.url)
   if(u.port||u.username||u.password)throw Error('origin')
   host=u.hostname
  }catch{return done({cancel:true})}
  if(!permitted.has(host)){
   if(permitted.size>=130)return done({cancel:true})
   permitted.set(host,xsPageHost(d.url))
  }
  permitted.get(host).then(ok=>done({cancel:!ok||!active()})).catch(()=>{})
 })
}
// Public page only. Hit-test inside the guest, while the actual click stays in the host.
// MDN contributors, https://developer.mozilla.org/docs/Web/API/Document/elementsFromPoint
function xsPickFields(doc,point){
 const win=doc.defaultView,W=win.innerWidth,H=win.innerHeight
 const unsafe='input,textarea,select,option,button,[contenteditable],[role=textbox],[role=password],iframe,object,embed,[hidden],[aria-hidden=true],form [autocomplete]'
 const safe=e=>e&&e!==doc.body&&e!==doc.documentElement&&!e.closest(unsafe)
 const shown=e=>safe(e)&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&win.getComputedStyle(e).visibility==='visible'&&win.getComputedStyle(e).opacity!=='0'
 const text=e=>{
  if(!shown(e)||e.querySelector('input,textarea,select,[contenteditable],iframe'))return ''
  const s=e.innerText?.trim().replace(/\s+/g,' ')||''
  return s.length<=210?s:''
 }
 const page=String(doc.title).slice(0,200)
 if(/just a moment|checking your browser|attention required|verify you are human|security verification|请稍候|安全验证|访问验证|人机验证|request could not be satisfied|^ERROR[: ]|^40[134]\b/i.test(page))return {}
 if(!point){
  const first=s=>Array.from(doc.querySelectorAll(s)).filter(e=>!e.closest('nav,aside,footer,[class*=comment i],[class*=related i]')).map(text).find(Boolean)||''
  const meta=s=>doc.querySelector(s)?.content?.trim().slice(0,200)||''
  const title=first('article h1,main h1,h1[itemprop=name],h1')||meta('meta[property="og:title"],meta[name="twitter:title"]')
  const author=first('a[rel~=author],[itemprop=author] [itemprop=name],.author a,.creator a,.byline a,[class*="authorName"],[class*="author-name"]')||meta('meta[name=author],meta[property="article:author"]')||first('[itemprop=author],.author,.creator')
  const publisher=meta('meta[property="og:site_name"]')
  return {page,title,author:author.length<=100&&author!==publisher&&author!==title?author:''}
 }
 const x=point.x*W,y=point.y*H,stack=doc.elementsFromPoint(x,y),top=stack[0]
 if(!safe(top)||top.closest('[aria-modal=true] form,.cmpwrapper,[id*=consent-banner i]'))return {}
 if(point.mode!=='photo'){
  if(point.mode==='title'&&top.tagName==='IMG'&&shown(top)&&top.alt?.trim())return {page,title:top.alt.trim().slice(0,200)}
  for(let e=top,i=0;safe(e)&&i<3;i++,e=e.parentElement){
   const value=text(e)
   if(value)return {page,[point.mode]:value}
   if(e.matches('article,main,section,form')||e.querySelector('input,textarea,select,[contenteditable],iframe'))break
  }
  return {}
 }
 // A displayed image may have pointer-events:none. Its visible parent receives the hit.
 const beneath=Array.from(top.querySelectorAll('img,canvas,video')).filter(e=>{
  const r=e.getBoundingClientRect()
  return x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom&&win.getComputedStyle(e).pointerEvents==='none'
 })
 for(const e of [top,...beneath,...stack.slice(1)]){
  if(e!==top&&!e.contains(top)&&!top.contains(e))continue
  if(!shown(e))continue
  const tag=e.tagName
  if(tag==='IMG'){if(!e.complete||e.naturalWidth<50||e.naturalHeight<50)continue}
  else if(tag!=='CANVAS'&&!(tag==='VIDEO'&&e.poster)&&!win.getComputedStyle(e).backgroundImage.includes('url('))continue
  const r=e.getBoundingClientRect()
  if(e.querySelector('iframe,input,textarea,select,[contenteditable]')||e.innerText?.trim()&&tag!=='VIDEO')continue
  const left=Math.max(0,r.left),right=Math.min(W,r.right),bottom=Math.min(H,r.bottom),upper=Math.max(0,r.top)
  if(right-left<50||bottom-upper<50)continue
  const obstacles=doc.querySelectorAll('input,textarea,select,iframe,embed,object,[role=dialog],[role=textbox],[role=password],[contenteditable]')
  if(Array.from(obstacles).some(o=>{
   if(o.contains(e)&&o.matches('[role=dialog]'))return false
   const b=o.getBoundingClientRect()
   return b.width>0&&b.height>0&&b.right>left&&b.left<right&&b.top<bottom&&b.bottom>upper&&win.getComputedStyle(o).visibility!=='hidden'
  }))continue
  const pts=[[.12,.12],[.5,.5],[.88,.12],[.12,.88],[.88,.88]]
  if(pts.some(([a,b])=>{
    const over=doc.elementFromPoint(left+a*(right-left),upper+b*(bottom-upper))
    return !safe(over)||over!==e&&(!over.contains(e)&&!e.contains(over)&&(over.innerText?.trim()||over.closest('form,[role=dialog]')))
  }))continue
  return {page,rect:[left/W,upper/H,(right-left)/W,(bottom-upper)/H]}
 }
 return {}
}
async function xsVisiblePhoto(g,point,rect,check,live){
 if(!Array.isArray(rect)||rect.length!==4||!rect.every(v=>Number.isFinite(v)&&v>=0&&v<=1))throw Error('photo')
 const [x,y,w,h]=rect,W=g.clientWidth,H=g.clientHeight
 if(!live()||x+w>1.00001||y+h>1.00001||w*W<48||h*H<48||point.x<x||point.x>x+w||point.y<y||point.y>y+h)throw Error('photo')
 // Electron may return physical pixels at a different scale to CSS. Crop the
 // temporary guest surface locally. Only the selected rectangle enters the draft.
 const surface=await g.capturePage()
 if(!live()||surface.isEmpty()||W!==g.clientWidth||H!==g.clientHeight)throw Error('page')
 const size=surface.getSize()
 if(size.width*size.height>28000000||Math.abs(size.width/size.height-W/H)>.03)throw Error('scale')
 const again=await check()
 if(!live()||JSON.stringify(rect)!==JSON.stringify(again?.rect))throw Error('moved')
 const region={x:Math.ceil(x*size.width),y:Math.ceil(y*size.height),width:Math.floor(w*size.width)-1,height:Math.floor(h*size.height)-1}
 const pic=surface.crop(region),actual=pic.getSize()
 if(pic.isEmpty()||Math.abs(actual.width-region.width)>2||Math.abs(actual.height-region.height)>2)throw Error('crop')
 const image=Math.max(actual.width,actual.height)>1200?pic.resize(actual.width>actual.height?{width:1200}:{height:1200}):pic
 const bytes=xsBuffer.Buffer.from(image.toJPEG(92))
 if(!bytes.length||bytes.length>4194304)throw Error('photo size')
 return {bytes,ext:'jpg'}
}
function xsBlockedPage(text){
 return xsPublicBadTitle(text)||/^(?:error[: ]|the request could not be satisfied|verify you are human|checking your browser|one more step|please wait|请稍候)|security verification|访问验证/i.test(text)
}
class XSBrowserRead extends Modal{
 constructor(app,plan,valid,apply,release){
  super(app);this.plan=plan;this.valid=valid;this.apply=apply;this.release=release
 }
 active(){return !this.closed&&this.valid()&&xsAllowed&&xsPublicSites.has(this.plan.site)}
 onOpen(){
  const s=header(this,xsWord('通过内嵌浏览器读取','Read in browser'),this.plan.site)
  this.modalEl.addClass('pt-reader')
  element(s,'div','pt-reader-note',xsWord('仅查看公开作品，请勿登录。先滚动，再点选。封面只取可见部分，手填内容会保留。','Public works only. Do not sign in. Scroll before picking. Only the visible part of the picture is used. Your edits are kept.'))
  const bar=element(s,'div','pt-pick-bar')
  this.picks=new Map();this.draft={};this.picked=new Set()
  for(const [key,name] of [['title',xsWord('选标题','Pick title')],['author',xsWord('选作者','Pick creator')],['photo',xsWord('选封面','Pick cover')]]){
   const b=button(bar,'',()=>this.picking(this.mode===key?'':key),'pt-pick-'+key)
   element(b,'span','pt-pick-label',name)
   const value=element(b,'span','pt-pick-value')
   b.disabled=true;b.setAttribute('aria-pressed','false')
   this.picks.set(key,{b,value,name})
  }
  this.undo=button(bar,xsWord('清空所选','Reset picks'),()=>this.discard(),'pt-pick-reset')
  this.undo.disabled=true
  const slot=element(s,'div','pt-reader-slot')
  this.shield=element(slot,'div','pt-pick-shield')
  this.shield.hidden=true
  this.shield.onclick=e=>{
   e.preventDefault();e.stopPropagation()
   const r=this.shield.getBoundingClientRect()
   const point={mode:this.mode,x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}
   if(!this.mode||this.task||!(point.x>=0&&point.x<1&&point.y>=0&&point.y<1))return
   this.picking('')
   void this.read(point)
  }
  const footer=element(s,'div','pt-reader-actions')
  button(footer,xsWord('返回手填','Back to form'),()=>this.close())
  const status=element(footer,'span','',xsWord('加载中…','Loading…'))
  status.setAttribute('role','status')
  const read=button(footer,xsWord('读取当前作品','Read this work'),()=>this.read(),'mod-cta pt-read')
  read.disabled=true;this.slot=slot;this.status=status;this.confirmRead=read
  this.accept=button(footer,xsWord('填入卡片','Apply picks'),()=>this.commit(),'pt-pick-apply mod-cta')
  this.controls()
  this.timer=window.setTimeout(()=>this.close(),600000)
  this.start().catch(()=>this.failed())
 }
 picking(key){
  this.mode=key;this.shield.hidden=!key
  for(const [k,{b}] of this.picks)b.setAttribute('aria-pressed',String(k===key))
  this.status.textContent=key?xsWord('点击网页上的目标，再按一次按钮可取消。','Click the item on the page. Press the same button to cancel.'):''
 }
 controls(){
  const blocked=this.confirmRead.disabled||!!this.task
  for(const [key,{b}] of this.picks)b.disabled=blocked||!this.valid('pick-'+key)
  this.accept.disabled=blocked||!Object.keys(this.draft).length
  this.undo.disabled=this.accept.disabled
  this.accept.hidden=!Object.keys(this.draft).length
  this.confirmRead.classList.toggle('mod-cta',this.accept.hidden)
 }
 discard(){
  if(this.preview)URL.revokeObjectURL(this.preview)
  this.preview='';this.draft={};this.picked.clear()
  for(const {b,value} of this.picks.values()){value.replaceChildren();b.removeAttribute('title')}
  this.picking('');this.controls()
 }
 stage(data,point){
  let added=false
  for(const [key,{value,b,name}] of this.picks){
   if(!data[key]||!this.valid('pick-'+key)||!point&&(this.picked.has(key)||!this.valid('fill-'+key)))continue
   if(point)this.picked.add(key)
   this.draft[key]=data[key];added=true
   if(key==='photo'){
    if(this.preview)URL.revokeObjectURL(this.preview)
    value.replaceChildren()
    const img=element(value,'img','')
    img.alt=name;img.src=this.preview=URL.createObjectURL(new Blob([data.photo.bytes],{type:'image/jpeg'}))
   }else{value.textContent=data[key];b.title=name+' · '+data[key]}
  }
  this.status.textContent=added?xsWord('请核对上方所选，可重选或填入卡片。','Review your picks above, pick again or apply to the card.'):xsWord('未选到可填内容，请换个位置或返回手填。','Nothing to add. Try another spot or return to the form.')
 }
 commit(){
  if(this.accept.disabled||!this.active()||!xsBrowserHere(this.plan,this.g.getURL()))return
  if(this.apply(this.draft,this.picked))this.close()
  else this.status.textContent=xsWord('已有内容已保留，可返回手填。','Existing details kept. Return to edit manually.')
 }
 failed(){
  if(this.closed)return
  this.count=(this.count||0)+1;this.task?.abort();this.task=null;this.confirmRead.disabled=true;this.discard()
  this.status.textContent=xsWord('此页暂时无法读取，请返回手填。','Page unavailable. Return to the form to enter details.')
 }
 async start(){
  const api=this.api=await xsSessions()
  if(!this.active()||!api?.fromPartition)throw Error('session')
  const part=this.part=xsTempPartition(),s=api.fromPartition(part)
  if(s===api.defaultSession||s.isPersistent()!==false)throw Error('session')
  s.setPermissionRequestHandler((_wc,_permission,done)=>done(false))
  s.setPermissionCheckHandler(()=>false)
  const plan=this.plan
  this.session=s
  xsPageRules(s,plan,()=>this.active())
  s.on('will-download',this.blockDownload=e=>e.preventDefault())
  const g=this.g=this.slot.ownerDocument.createElement('webview')
  if(typeof g.getURL!=='function')throw Error('unavailable')
  g.setAttribute('partition',part)
  g.setAttribute('webpreferences','contextIsolation=yes, nodeIntegration=no, nodeIntegrationInSubFrames=no, sandbox=yes, webSecurity=yes, allowRunningInsecureContent=no')
  let loaded=false
  const reset=()=>{
   loaded=false
   this.count=(this.count||0)+1;this.task?.abort();this.task=null;this.confirmRead.disabled=true;this.discard()
   this.status.textContent=xsWord('加载中…','Loading…')
  }
  g.addEventListener('will-navigate',e=>{if(!xsBrowserNavigate(plan,e.url))e.preventDefault()})
  g.addEventListener('did-start-navigation',e=>{if(e.isMainFrame!==false&&!e.isInPlace)reset()})
  const ready=()=>{
   if(!this.active())return
   const gate=xsWord('网站正在验证，显示作品后才能读取。也可以返回手填。','Site verification in progress. Wait for the work or return to the form.')
   if(!xsBrowserHere(plan,g.getURL())){
    reset()
    if(xsBrowserNavigate(plan,g.getURL()))this.status.textContent=gate
    else this.failed()
    return
   }
   if(this.task&&!this.task.signal.aborted)return
   const checking=xsBlockedPage(g.getTitle())
   this.confirmRead.disabled=checking;if(checking)this.discard();else this.controls()
   if(checking)this.status.textContent=/^error|^40[134]\b|^access denied/i.test(g.getTitle())?xsWord('网站未返回公开作品，请返回手填。','No public work available. Return to the form.'):gate
   else if(!this.mode)this.status.textContent=''
  }
  g.addEventListener('dom-ready',()=>{loaded=true;ready()})
  g.addEventListener('page-title-updated',()=>{if(loaded&&!this.task)ready()})
  g.addEventListener('did-finish-load',()=>{if(loaded&&!this.task)ready()})
  g.addEventListener('did-navigate-in-page',e=>{if(e.isMainFrame!==false)ready()})
  g.addEventListener('did-fail-load',e=>{if(e.isMainFrame!==false&&e.errorCode!==-3)this.failed()})
  g.setAttribute('src',plan.url);this.slot.append(g);xsTrackGuest(g)
 }
 async read(point=null){
  const {g,plan}=this,generation=this.count
  if(this.confirmRead.disabled||!this.active())return
  this.picking('')
  const task=this.task=new AbortController()
  this.confirmRead.disabled=true;this.controls()
  this.status.textContent=xsWord('读取中…','Reading…')
  const live=()=>{try{return this.active()&&this.task===task&&generation===this.count&&xsBrowserHere(plan,g.getURL())}catch{return false}}
  const retry=point?xsWord('请点可见的文字或图片，或返回手填。','Pick visible text or an image, or return to the form.'):xsWord('还没识别到作品，等页面加载完再试，或返回手填。','Work not detected. Wait for the page or enter details manually.')
  let timer,slow
  try{
   if(!live())return
   const timeout=new Promise((_,reject)=>{timer=window.setTimeout(()=>{task.abort();reject(Error('timeout'))},12000)})
   // Some pages keep loading optional assets long after the artwork is visible.
   // Only after an explicit read, finish a lingering load so Electron can run the DOM query.
   if(g.isLoading?.())slow=window.setTimeout(()=>{
    if(!live()||!g.isLoading())return
    const pageTitle=g.getTitle()
    if(pageTitle&&!xsPublicBadTitle(pageTitle)&&!/verify|请稍候|checking|please wait/i.test(pageTitle))g.stop()
   },4500)
   const source=point||plan.generic?'('+xsPickFields.toString()+')(document,'+JSON.stringify(point)+')':'('+xsBrowserFields.toString()+')(document,'+JSON.stringify(plan.site)+')'
   const run=()=>g.executeJavaScript(source)
   const row=await Promise.race([run(),timeout])
   window.clearTimeout(slow)
   if(!live()||task.signal.aborted)return
   const result={title:xsPublicText(row?.title),author:xsPublicText(row?.author,180)}
   if(xsBlockedPage(result.title)||xsBlockedPage(xsPublicText(row?.page))||xsBlockedPage(g.getTitle?.()||''))throw Error('missing work')
   if(point?.mode==='photo'){
    result.photo=await Promise.race([xsVisiblePhoto(g,point,row?.rect,run,()=>live()&&!task.signal.aborted),timeout])
   }else if(!point&&!plan.generic){
    const url=xsBrowserPhoto(plan,row?.src)
    if(!result.title)throw Error('missing work')
    if(url&&this.valid('needPhoto')){
     try{result.photo=await Promise.race([xsBrowserImage(url,plan,task.signal,this.slot.ownerDocument),timeout])}
     catch{ /* Partial results still let the user upload a cover. */ }
    }
   }
   if(!live())return
   const partial=['title','author','photo'].some(key=>!result[key]&&this.valid('fill-'+key)&&this.valid('pick-'+key))
   if(point||plan.generic||partial||Object.keys(this.draft).length)this.stage(result,point)
   else if(this.apply(result))this.close()
   else this.status.textContent=retry
  }catch{if(this.active()&&generation===this.count)this.status.textContent=retry}
  finally{
   window.clearTimeout(timer);window.clearTimeout(slow)
   if(this.task===task){
    if(live())this.confirmRead.disabled=false
    this.task=null;this.controls()
   }
  }
 }
 onClose(){
  if(this.preview)URL.revokeObjectURL(this.preview)
  this.closed=true;window.clearTimeout(this.timer);this.task?.abort();this.g?.remove()
  if(this.session){
   try{this.session.webRequest.onBeforeRequest(null);this.session.removeListener('will-download',this.blockDownload)}catch{ /* Already disposed. */ }
  }
  if(this.part)void xsErase(this.part,false,this.api).then(result=>{
   if(result!=='cleared'&&this.valid())new Notice(xsWord('未确认临时网页已清理。请完全退出 Obsidian 后重开。','Temporary page cleanup unconfirmed. Quit and reopen Obsidian.'))
  })
  this.contentEl.empty();this.release()
 }
}
export { XSBrowserRead, xsBrowserPlan, xsBrowserHere, xsBrowserMerge, xsBrowserPhoto }
