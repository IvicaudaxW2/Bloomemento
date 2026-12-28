import { xsReleaseVersion } from './imports.js'
import { format, https, norm } from './legacy.js'
import { xt } from './locale.js'
import { xsAllowed, xsGuardConnection, xsNeedAccess, xsTrackGuest } from './preferences.js'
import { xsTempPartition } from './privacy.js'
import { xsMewRead } from './shortmew.js'
// Public metadata sources and attribution in COVER-SOURCES.md. No account or vault data is sent with requests.
const xsCoverPrefs=new WeakMap()
// Bangumi API contributors, v0 experimental. No account, platform cookies or TMDB credential.
// https://github.com/bangumi/api/blob/master/open-api/v0.yaml
// https://github.com/bangumi/api/blob/master/docs-raw/user%20agent.md
const xsBgmTypes=new Map([['小说',1],['漫画',1],['动画',2],['游戏',4],['广播剧',3]])
function xsBgmImage(value){
 if(typeof value!=='string'||!/^https:\/\/lain\.bgm\.tv\/(?:r\/\d{2,4}\/)?pic\/cover\/[a-z]\/[a-f0-9]{2}\/[a-f0-9]{2}\/[\w-]+\.(?:jpg|jpeg|png|webp)$/i.test(value))return ''
 return value
}
function xsBgmRows(json,medium){
 const type=xsBgmTypes.get(medium)
 if(!type||!Array.isArray(json?.data))return []
 return json.data.filter(x=>x?.type===type&&Number.isSafeInteger(x.id)&&x.id>0&&x.name&&
  (type!==1||x.platform===medium)&&xsBgmImage(x.images?.common||x.images?.large))
 .slice(0,6).map(x=>({
   source:'Bangumi',url:'https://bgm.tv/subject/'+x.id,title:x.name_cn||x.name,english:x.name,
   year:[String(x.date||'').slice(0,4),x.platform].filter(Boolean).join(' · '),
   image:xsBgmImage(x.images.common||x.images.large),large:xsBgmImage(x.images.large),
   manualOnly:type===3
 }))
}
function xsBgmSearch(key,medium,signal){
 xsNeedAccess()
 const type=xsBgmTypes.get(medium)
 if(!type||signal.aborted)throw Error('type')
 const body=JSON.stringify({keyword:key,filter:{type:[type]}})
 const url=new URL('https://api.bgm.tv/v0/search/subjects?limit=8')
 return xsCoverResponse(url,{method:'POST',signal,headers:{'Content-Type':'application/json; charset=utf-8','User-Agent':'IvicaudaxW2/Bloomemento/'+xsReleaseVersion+' (Obsidian; desktop) (https://github.com/IvicaudaxW2/Bloomemento)'}},2*1024*1024,body)
  .then(raw=>({rows:xsBgmRows(JSON.parse(raw.toString('utf8')),medium)}))
}

function xsCoverKey(s){return norm(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')}
function xsCoverTerms(w,also=false){
 const split=s=>norm(s).replace(/([a-z])([A-Z])/g,'$1 $2')
   .replace(/([A-Za-z]{3,})(tothe|withthe|forthe|with|from|into|to|of|in)(?= [A-Z])/g,(_,a,b)=>a+' '+b.replace(/the$/,' the'))
   .replace(/^([a-z]{4,})to([a-z]{4,})$/,'$1 to $2')
   .replace(/\b[a-z]/g,m=>m.toUpperCase()).replace(/\b(To|Of|In|With|The|Into|From|For)\b/g,(a,i)=>i?a.toLowerCase():a)
 const words=[w.title,w.englishTitle,...(also?w.aliases||[]:[])].map(norm).filter(s=>s&&s.length<=120&&!/https?:|[#@]/i.test(s))
 return [...new Set(words.map(s=>/^[A-Za-z]+$/.test(s)?split(s):s))].slice(0,4)
}
function xsCoverVerifiedLink(value){
 const u=new URL(value)
 if(u.protocol!=='https:'||u.port||u.username||u.password||!/(^|\.)(reelshort\.com|reelshort\.com\.cn|reelshortcdn\.com|nushort\.net|dramabox\.com|dramaboxdb\.com|goodshort\.com|tvmaze\.com|themoviedb\.org|tmdb\.org|bilibili\.com|hdslb\.com|iqiyi\.com|qiyipic\.com|v\.qq\.com|gtimg\.cn|youku\.com|ykimg\.com|viki\.com|viki\.io)$/i.test(u.hostname))throw Error('host')
 return u
}
// No cookies or redirects. Only send bearer auth to the fixed search endpoint.
function xsCoverGet(url,signal,token='',limit=2*1024*1024){
 xsNeedAccess()
 const u=xsBgmImage(url)?new URL(url):xsCoverVerifiedLink(url)
 if(token&&u.origin+u.pathname!=='https://api.themoviedb.org/3/search/multi')throw Error('host')
 return xsCoverResponse(u,{signal,headers:token?{Authorization:'Bearer '+token}:{}},limit)
}
function xsCoverResponse(u,options,limit,body){
 return new Promise((resolve,reject)=>{
  const req=https.request(u,options,r=>{
   if(r.statusCode!==200){reject(Error('HTTP '+r.statusCode));r.destroy();return}
   let size=0;const chunks=[]
   r.on('data',v=>{size+=v.length;if(size>limit)req.destroy(Error('size'));else chunks.push(v)})
   r.on('error',reject);r.on('end',()=>resolve(Buffer.concat(chunks)))
  })
  xsGuardConnection(req)
  const timer=window.setTimeout(()=>req.destroy(Error('timeout')),12000)
  req.on('close',()=>window.clearTimeout(timer));req.on('error',reject);req.end(body)
 })
}
function xsCoverPageMeta(html,base){
 const tags=String(html).split(/<\/head>/i,1)[0].match(/<meta\s+[^>]{1,4000}>/gi)||[],meta=new Map()
 for(const tag of tags){
  const attrs=Object.fromEntries([...tag.matchAll(/\b(name|property|content)\s*=\s*(["'])(.*?)\2/gi)].map(m=>[m[1].toLowerCase(),m[3].replace(/&amp;/gi,'&')]))
  const key=(attrs.property||attrs.name||'').toLowerCase()
  if(attrs.content&&!meta.has(key))meta.set(key,attrs.content)
 }
 const raw=meta.get('og:image:secure_url')||meta.get('og:image')||meta.get('twitter:image')
 if(!raw)throw Error('meta')
 return {title:(meta.get('og:title')||meta.get('twitter:title')||base.hostname).slice(0,160),url:base.href,source:base.hostname,image:xsCoverVerifiedLink(new URL(raw,base)).href}
}
function xsCoverCatalog(name,json){
 if(name==='TVmaze')return json.map(x=>x.show).filter(x=>x?.image?.medium&&x.name&&Number.isInteger(x.id)).slice(0,6).map(x=>({
  title:x.name,english:'',year:[x.premiered?.slice(0,4),x.language].filter(Boolean).join(' · '),source:name,url:'https://www.tvmaze.com/shows/'+x.id,image:x.image.medium,large:x.image.original}))
 return json.results.filter(x=>['movie','tv'].includes(x.media_type)&&Number.isInteger(x.id)&&/^\/[\w-]+\.jpg$/.test(x.poster_path)).slice(0,6).map(x=>({
  title:x.title||x.name,english:x.original_title||x.original_name,source:name,year:(x.release_date||x.first_air_date||'').slice(0,4),url:'https://www.themoviedb.org/'+x.media_type+'/'+x.id,image:'https://image.tmdb.org/t/p/w500'+x.poster_path}))
}
function xsCoverGuest(wrap,key,signal,start){
 return new Promise((resolve,reject)=>{
  if(!xsAllowed||signal.aborted)return reject(Error('cancel'))
  const g=wrap.ownerDocument.createElement('webview'),url='https://www.shortmew.cn/?q='+encodeURIComponent(key)
  let done=false
  const stop=(value)=>{
   if(done)return
   done=true;window.clearTimeout(timer);signal.removeEventListener('abort',cancel);g.remove()
   if(value instanceof Error)reject(value);else resolve(value)
  }
  const cancel=()=>stop(Error('cancel')),timer=window.setTimeout(()=>stop(Error('timeout')),36000)
  signal.addEventListener('abort',cancel,{once:true})
  try{
   if(typeof g.getURL!=='function')throw Error('webview')
   g.className='sm-guest';g.tabIndex=-1;g.setAttribute('aria-hidden','true')
   g.setAttribute('partition',xsTempPartition())
   g.setAttribute('webpreferences','contextIsolation=yes, nodeIntegration=no, nodeIntegrationInSubFrames=no, sandbox=yes, webSecurity=yes, allowRunningInsecureContent=no')
   g.addEventListener('dom-ready',async()=>{
    try{
     if(new URL(g.getURL()).origin!=='https://www.shortmew.cn')throw Error('source')
     const r=await g.executeJavaScript('('+xsMewRead.toString()+').bind(null,document)('+JSON.stringify(key)+','+start+')')
     if(!Array.isArray(r.rows)||!Number.isSafeInteger(r.total))throw Error('format')
     const rows=r.rows.slice(0,6).filter(x=>/^[1-9]\d{0,14}$/.test(x.id)&&typeof x.title==='string'&&typeof x.pic==='string'&&x.pic.length<2000000&&/^data:image\/webp;base64,[A-Za-z0-9+/]+=*$/.test(x.pic))
     stop({more:r.total>start+6,partial:rows.length<Math.min(6,r.total-start),rows:rows.map(x=>({url:'https://www.shortmew.cn/dramas/'+x.id,title:x.title,english:x.english||'',source:'短喵',bytes:Buffer.from(x.pic.split(',')[1],'base64')}))})
    }catch{stop(Error('guest'))}
   },{once:true})
   g.addEventListener('did-fail-load',e=>{if(e.isMainFrame&&e.errorCode!==-3)stop(Error('load'))})
   g.addEventListener('will-navigate',e=>{if(e.url!==url){e.preventDefault();stop(Error('origin'))}})
   g.setAttribute('src',url);wrap.append(g);xsTrackGuest(g)
  }catch(e){stop(e)}
 })
}
async function xsCoverFetch(name,key,wrap,signal,token,start=0,medium=''){
 if(name==='Bangumi')return xsBgmSearch(key,medium,signal)
 if(name==='短喵')return xsCoverGuest(wrap,key,signal,start)
 if(name==='链接'){
  const url=xsCoverVerifiedLink(key)
  url.search=url.hash=''
  const data=await xsCoverGet(url,signal,'',6500000)
  try{format(data);return {rows:[{source:url.hostname,title:xt('链接图片'),url:url.href,bytes:data}]}}catch{ /* Try HTML metadata when the response is not an image. */ }
  return {rows:[xsCoverPageMeta(data.toString('utf8'),url)]}
 }
 const url=name==='TVmaze'?'https://api.tvmaze.com/search/shows?q=':'https://api.themoviedb.org/3/search/multi?language=zh-CN&include_adult=false&query='
 const raw=await xsCoverGet(url+encodeURIComponent(key),signal,name==='TMDB'?token:'')
 return {rows:xsCoverCatalog(name,JSON.parse(raw.toString('utf8')))}
}
async function xsCoverPhoto(x,signal,large=false){
 const limit=4*1024*1024
 const bytes=large&&x.large?await xsCoverGet(x.large,signal,'',limit):x.bytes||await xsCoverGet(x.image,signal,'',limit)
 if(bytes.length>limit)throw Error('size')
 const ext=format(bytes)
 const bitmap=await createImageBitmap(new Blob([bytes]))
 const ok=bitmap.width>=64&&bitmap.height>=80&&bitmap.width*bitmap.height<=25000000
 bitmap.close()
 if(!ok)throw Error('size')
 return {bytes,ext}
}
function xsCoverExact(row,terms){
 const keys=new Set(terms.map(xsCoverKey).filter(Boolean))
 return [row.title,row.english].flatMap(s=>String(s||'').split(/\s*[/／]\s*/)).some(t=>keys.has(xsCoverKey(t)))
}
async function xsCoverFind(w,opts,wrap,signal,add,progress,link='',page=null){
 const film=w.medium==='影视'
 const allowMew=opts.includeMew===true&&!link&&film
 if(!film&&!link&&!xsBgmTypes.has(w.medium))return xt('请先选原作类型，或上传封面。')
 if(page&&(!allowMew||!xsCoverTerms(w,false).includes(page.key)||!Number.isSafeInteger(page.start)||page.start<0))return xt('请先选择搜索来源。')
 const words=xsCoverTerms(w,film&&opts.also),seen=new Set(),more=[],errors=new Set()
 const sources=link?['链接']:page?['短喵']:!film?['Bangumi']:[opts.maze&&'TVmaze',opts.token&&'TMDB',allowMew&&'短喵'].filter(Boolean)
 if(!sources.length)return xt('请先选择搜索来源。')
 if(!words.length&&!link)return xt('请填写作品名或英文名。')
 await Promise.all(sources.map(async name=>{
  // Never send CP tags or aliases to ShortMew, even when enabled for other catalogs.
  const terms=name==='短喵'?xsCoverTerms(w,false):words
  if(!terms.length){errors.add(xt('请填写不含 #、@ 或网址的片名，最多 120 个字符。'));return}
  for(const key of link?[link]:page?[page.key]:terms){
   if(signal.aborted)return
   progress(xt(name)+' · '+(link?xt('读取公开页面'):key))
   try{
    const res=await xsCoverFetch(name,key,wrap,signal,name==='TMDB'?opts.token:'',page?.start||0,w.medium)
    if(res.more)more.push({key,start:(page?.start||0)+6})
    if(res.partial)errors.add(xt(name)+' · '+xt('部分图片不可用'))
    let found=false
    for(const x of res.rows){
     if(signal.aborted)return
     if(seen.has(x.url))continue
     try{
      const data=await xsCoverPhoto(x,signal)
      if(signal.aborted)return
      const conflict=name==='短喵'&&norm(w.englishTitle)&&norm(x.english)&&
       !xsCoverExact({english:x.english},[w.englishTitle])
      const exact=!conflict&&!x.manualOnly&&xsCoverExact(x,terms)
      seen.add(x.url);add({...x,...data,exact});found||=exact
     }catch{errors.add(xt(name)+' · '+xt('部分图片不可用'))}
    }
    if(found)break
   }catch(e){
    errors.add(xt(name)+' · '+(e.message==='host'?xt('域名暂不支持'):e.message==='meta'?xt('未提供封面'):e.message==='HTTP 401'?xt('令牌无效'):xt('暂不可用')))
    if(name==='短喵')break
   }
  }
 }))
 return {more,errors:[...errors]}
}


export { xsBgmTypes, xsCoverFind, xsCoverPhoto, xsCoverPrefs, xsCoverTerms }
