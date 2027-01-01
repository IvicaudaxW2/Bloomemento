import { xsBuffer, xsHost, xsHttps, xsZip } from './imports.js'
import { thumbnail } from './likes-flow.js'
import { xsLocalRoot, xt } from './locale.js'
import { xsAccess, xsAllowed, xsGuardConnection, xsNeedAccess } from './preferences.js'
// 心上生花，桌面插件本地预览。来源、平台限制和测试记录见 README.md。
// Obsidian API https://docs.obsidian.md/Plugins/Vault
// Open Graph https://ogp.me/   X archive https://help.x.com/en/managing-your-account/how-to-download-your-x-archive
const {Plugin, Modal, Notice, TFile}=xsHost
const https=xsHttps,zlib=xsZip,{Buffer}=xsBuffer
const base='心上生花'
const norm=s=>String(s||'').trim().replace(/\s+/g,' ')
const escapeMD=v=>norm(v).replace(/([\\[\]!*_#<>|~{}^$=])/g,'\\$1').replace(/%%/g,'%\\%').replace(/\x60/g,'\\\x60')
function address(raw){
 const m=raw.match(/https?:\/\/[^\s<>"'【】《》「」。，、！？；（）]+/i)
 if(!m)return null
 m[0]=m[0].replace(/[.,!?;:)\]}]+$/,'')
 try{
  const u=new URL(m[0])
  if(!['https:','http:'].includes(u.protocol)||u.username||u.password||u.port)return null
  const domains=[['AO3','archiveofourown.org','ao3.org'],['老福特','lofter.com'],['B站','bilibili.com','b23.tv','bili2233.cn'],['小红书','xiaohongshu.com','rednote.com','xhslink.com'],['黑色错误','x.com','twitter.com']]
  const tag=domains.find(([, ...ds])=>ds.some(d=>u.hostname===d||u.hostname.endsWith('.'+d)))?.[0]
  if(!tag)return null
  return {m,u,tag}
 }catch{return null}
}
function likes(text){
 const json=text.trim().replace(/^window\.YTD\.like\.part\d+\s*=\s*/,'').replace(/;\s*$/,'')
 const rows=JSON.parse(json)
 if(!Array.isArray(rows))throw Error('format')
 const result=[]
 for(const row of rows){
  const r=row?.like||row,id=r?.tweetId
  if(typeof id!=='string'||!/^\d{1,22}$/.test(id))continue
  let author='',url='https://x.com/i/status/'+id
  const data=address(typeof r.expandedUrl==='string'?r.expandedUrl:'')
  const m=data?.u.pathname.match(/^\/([A-Za-z0-9_]{1,15})\/status\/(\d+)\/?$/)
  if(data?.tag==='黑色错误'&&m&&m[2]===id&&m[1]!=='i'){author='@'+m[1];url='https://x.com/'+m[1]+'/status/'+id}
  result.push({id,url,author,title:norm(r.fullText).slice(0,120)||'喜欢的帖子 '+id})
 }
 return result
}
// 工具内只读取粘贴的文字，绝不联网。AO3 公开作品页和章节页的文字格式见
// Organization for Transformative Works https://archiveofourown.org/faq/posting-and-editing
function ao3Info(raw,match,url){
 const text=(raw.slice(0,match.index)+' '+raw.slice(match.index+match[0].length)).replace(/^\s*\d+[.)、]\s*/,'').replace(/[ \t]*[|｜]\s*(?:Archive of Our Own|AO3)\s*$/i,'').trim();
 const cleanField=s=>String(s||'').trim().replace(/^\[([^\]]+)\]\(\s*\)$/,'$1').replace(/^《([^》]+)》$/,'$1').trim();
 let title='',author='';
 const lines=text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 for(const l of lines){
  const m=l.match(/^(?:标题|篇名|作品名|title)\s*[:：]\s*(.+)$/i);
  if(m)title=cleanField(m[1]);
  const by=l.match(/^(?:作者|署名|author(?:s)?|by)(?:\s*[:：]\s*|\s+)(.+)$/i);
  if(by)author=cleanField(by[1])
 }
 const compact=text.replace(/\s+/g,' ').replace(/^(?:AO3|Archive of Our Own)\s*[|｜·:：]\s*/i,'');
 const byline=compact.match(/^(.+?)\s+(?:by\s+|作者\s*[:：]\s*)(.+)$/i);
 if(byline){
  if(!title)title=cleanField(byline[1]);
  if(!author)author=cleanField(byline[2])
 }
 if(!title&&lines.length>1&&author&&!/^(by|作者|署名|author)/i.test(lines[0]))title=cleanField(lines[0]);
 if(!title&&!author&&/\s[|｜]\s*(Archive of Our Own|AO3)/i.test(raw)){
  const fields=compact.split(/\s+-\s+/);
  if(fields.length>=3){
   title=cleanField(fields[0]);
   const i=/^(?:chapter|第)\s*\d+/i.test(fields[1])?2:1;
   if(fields.length===i+2)author=cleanField(fields[i])
  }
 }
 if(!title&&!author&&compact&&!/^(?:ao3|archive of our own|[-|]+)$/i.test(compact))title=cleanField(compact);
 if(/^https?:\/\//i.test(author))author='';
 if(/^https?:\/\//i.test(title))title='';
 return {title:title.slice(0,80),author:author.slice(0,96),chapter:/\/chapters\/\d+/.test(url.pathname)}
}


const coverHosts={'B站':['hdslb.com','biliimg.com'],'老福特':['lf127.net','126.net','lofter.com'],'黑色错误':['pbs.twimg.com'],'小红书':['xhscdn.com'],'AO3':[]}
const cleanName=s=>norm(s).replace(/[\\/:*?"<>|#[\]^%]/g,'-').replace(/^\.+/,'').slice(0,49).replace(/[ .]+$/,'')||'未命名'
const cleanText=s=>norm(s).slice(0,160)
const msgOf=e=>String(e?.message||'').includes('429')?'网页暂时限流，请粘贴标题和作者或选择本地网页。':'未能读取公开资料，请核对链接或手动填写。'
function parse(raw){
 const d=address(raw)
 if(!d)return null
 const {u,tag:site,m}=d
 if(u.protocol!=='https:')return null
 const lead=raw.slice(0,m.index).trim(),metadata=ao3Info(raw,m,u)
 let author=metadata.author,title=metadata.title
 if(site!=='AO3'){
  const copy=lead+'\n'+raw.slice(m.index+m[0].length).trim()
  const by=copy.match(/^(?:作者|博主|署名|UP主|author)\s*[：:]\s*([^\r\n]{1,100})$/im)?.[1]?.trim()
  const heading=copy.match(/^(?:标题|篇名|作品名|title)\s*[：:]\s*([^\r\n]{1,160})$/im)?.[1]?.trim()
  const red=site==='小红书'&&lead.match(/^(?:\d+\s+)?(.{1,48}?)\s*发布了一篇(?:小红书)?笔记[，,。！! ]*(?:快来看(?:吧)?[！!。]?)?\s*(?:\n(.+))?$/)
  const lof=site==='老福特'&&lead.match(/^(?:分享自|来自)\s*@?([^\n《》]{1,60}?)\s*《([^》\n]+)》/)
  const fallback=lead.split(/\r?\n/).find(l=>l.trim()&&!/^(?:作者|署名|UP主|博主|author)\s*[：:]/i.test(l))||''
  author=by||red?.[1]||lof?.[1]||author
  title=heading||(red?red[2]||'':lof?lof[2]:fallback.match(/^(?:标题|篇名|作品名)[：:]\s*(.+)$/m)?.[1]||fallback.match(/^【(.+)-哔哩哔哩】$/)?.[1]||fallback.match(/【([^】]+)】/)?.[1]||fallback)
  if(site==='黑色错误'&&!author){const match=u.pathname.match(/^\/(\w+)\/status\/\d+/);if(match&&match[1]!=='i')author='@'+match[1]}
 }
 return {site,title:cleanText(title),author:cleanText(author),url:u.href}
}
// 手贴、重开后去重、内嵌浏览共用同一视频标识。BV 后面十位区分大小写。
// 收藏列表路径参考 Joey-Project/BBDown-rust 的用户指南，独立解析，未复用其代码。
// https://github.com/Joey-Project/BBDown-rust/blob/master/docs/user-guide.zh-CN.md
function xsBiliVideo(u){
 if(!/^(?:(?:www|m)\.)?bilibili\.com$/.test(u.hostname))return null
 const path=u.pathname.replace(/^\/(?:en|zh-(?:Hans|Hant|CN|TW))\//i,'/').replace(/\/+$/,'')
 const list=/^\/list\/(?:(?:ml)?\d+|watchlater)$/.test(path)
 const ids=list?u.searchParams.getAll('bvid'):[path.match(/^\/video\/([^/]+)$/)?.[1]]
 const parts=u.searchParams.getAll('p'),part=parts[0]??'1'
 if(ids.length!==1||!ids[0]||parts.length>1||!/^[1-9]\d{0,4}$/.test(part))return null
 const id=ids[0].replace(/^bv/i,'BV').replace(/^av/i,'av')
 if(!/^BV[A-Za-z0-9]{10}$/.test(id)&&(list||!/^av\d{1,20}$/.test(id)))return null
 return {path:'/video/'+id,part}
}
function key(url){
 if(!url)return ''
 const u=new URL(url),p=u.pathname.replace(/\/+$/,''),host=u.hostname.replace(/^(www|m)\./,'')
 let m
 if(['x.com','twitter.com'].includes(host)&&(m=p.match(/^\/(?:\w+|i\/web)\/status\/(\d+)/)))return 'x:'+m[1]
 if(/^(?:archiveofourown\.org|(?:secure\.)?ao3\.org)$/.test(host)&&(m=p.match(/\/works\/(\d+)(\/chapters\/\d+)?$/)))return 'ao3:'+m[1]+(m[2]||'')
 if(host==='bilibili.com'){
   const video=xsBiliVideo(u)
   if(video)return 'bili:'+video.path+':'+video.part
 }
 if(host==='lofter.com'&&u.searchParams.get('collectionId'))return 'lofter:'+u.searchParams.get('collectionId')
 if(host==='xiaohongshu.com'&&(m=p.match(/\/([a-f0-9]{24})$/i)))return 'red:'+m[1]
 // Custom sites can identify different works by query string or a hash route.
 if(!address(u.href)){
   // Mutating URLSearchParams also changes unrelated escapes (%20, + and ~).
   const query=u.search.slice(1).split('&').filter(pair=>{
     try{return !/^utm_/i.test(decodeURIComponent(pair.split('=',1)[0]))}catch{return true}
   }).join('&')
   return 'custom:'+u.hostname.replace(/^www\./,'')+u.pathname+(query?'?'+query:'')+u.hash
 }
 return host+p
}
function format(buf){
 if(buf[0]===255&&buf[1]===216&&buf[2]===255)return 'jpg'
 if(buf.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')))return 'png'
 if(buf.toString('ascii',0,4)==='RIFF'&&buf.toString('ascii',8,12)==='WEBP')return 'webp'
 throw Error('不支持的图片格式')
}
// 桌面侧每次跳转都复核同平台域名。没有用户 cookie、身份令牌、脚本执行或第三方代理。
function download(url,site,photo,signal,depth=0){
 xsNeedAccess()
 if(site==='黑色错误'&&(!photo||!thumbnail(url)||depth))throw Error('X media')
 const u=new URL(url)
 const legal=photo?coverHosts[site]?.some(h=>u.hostname===h||u.hostname.endsWith('.'+h)):address(u.href)?.tag===site
 if(!legal||u.protocol!=='https:'||u.port||u.username||u.password||depth>5||u.href.length>4096)throw Error('不支持该地址')
 return new Promise((ok,fail)=>{
  const req=https.get(u,{signal,timeout:8500,headers:{'User-Agent':'FolioArchivePreview/1.0','Accept':photo?'image/*':'text/html,application/xhtml+xml','Accept-Encoding':'identity'}},r=>{
   r.on('error',fail)
   const status=r.statusCode
   if([301,302,303,307,308].includes(status)&&r.headers.location){
    r.destroy()
    try{ok(download(new URL(r.headers.location,u).href,site,photo,signal,depth+1))}catch(e){fail(e)}
    return
   }
   if(status!==200){r.destroy();fail(Error('HTTP '+status));return}
   const enc=r.headers['content-encoding']||'identity'
   if(!['gzip','identity','br','deflate'].includes(enc)){r.destroy();fail(Error('压缩格式'));return}
   const stream=enc==='identity'?r:r.pipe(enc==='gzip'?zlib.createGunzip():enc==='br'?zlib.createBrotliDecompress():zlib.createInflate())
   let size=0;const chunks=[]
   stream.on('error',fail)
   stream.on('data',chunk=>{
    size+=chunk.length
    if(size>(photo?4194304:3145728)){stream.destroy();r.destroy();fail(Error('超过读取上限'));return}
    chunks.push(chunk)
   })
   stream.on('end',()=>ok({url:u.href,bytes:Buffer.concat(chunks)}))
  })
  xsGuardConnection(req);req.on('timeout',()=>req.destroy(Error('timeout')))
  req.on('error',fail)
 })
}
function xsParseDetached(html){
 // Inspect metadata in an inert document. Never attach remote nodes to the vault window.
 return new DOMParser().parseFromString(`<meta http-equiv="Content-Security-Policy" content="default-src 'none'">`+html,"text/html")
}
function pageInfo(html,url,site){
 const doc=xsParseDetached(html),get=s=>doc.querySelector(s)
 const text=sel=>cleanText(get(sel)?.textContent)
 const meta=k=>norm(get('meta[property="'+k+'"],meta[name="'+k+'"],meta[itemprop="'+k+'"]')?.getAttribute('content'))
 if(site==='AO3'){
  const id=s=>s?.match(/\/works\/(\d+)/)?.[1]
  const canonical=id(get('link[rel="canonical"]')?.getAttribute('href'))
  if(canonical&&canonical!==id(url))throw Error('作品编号不符')
  const by=[...doc.querySelectorAll('h3.byline a[rel~="author"]')].map(e=>norm(e.textContent)).filter(Boolean)
  const title=text('h2.title')
  return {title,author:title?[...new Set(by)].join('、')||text('h3.byline'):'',cover:''}
 }
 let title=meta('og:title')||meta('twitter:title')||text('title')
 let author=meta('author')||meta('og:author')||meta('article:author')||meta('twitter:creator')
 let cover=meta('og:image')||meta('twitter:image')||meta('image')
 for(const raw of doc.querySelectorAll('script[type="application/ld+json"]')){
  try{
   const info=JSON.parse(raw.textContent)
   const arr=Array.isArray(info)?info:info?.['@graph']||[info]
   for(const item of arr.slice(0,40)){
    if(!item||['WebSite','Organization','Person','BreadcrumbList'].includes(item['@type']))continue
    const by=[item.author||item.creator].flat().map(x=>typeof x==='string'?x:x?.name).filter(x=>typeof x==='string'&&!/^https?:/i.test(x)).join('、')
    if(!author||/^http/i.test(author))author=by
    if(!title&&typeof item.headline==='string')title=item.headline
    const pic=[item.thumbnailUrl||item.image].flat()[0]
    const src=typeof pic==='string'?pic:pic?.url||pic?.contentUrl
    if(typeof src==='string')cover=cover||src
   }
  }catch{ /* Keep metadata already obtained from the page. */ }
 }
 if(site==='老福特'&&title.startsWith('【合集】')){
  const field=k=>{try{return JSON.parse(html.match(new RegExp('"'+k+'"\\s*:\\s*("(?:[^"\\\\]|\\\\.){1,1600}")'))[1])}catch{return ''}}
  author=author||field('blogNickName')
  cover=cover||field('coverUrl')||field('coverImg')||field('collectionCover')
 }
 title=title.replace(/(_哔哩哔哩_bilibili|[-_ ]+哔哩哔哩.*| - 小红书| - LOFTER.*)$/i,'').trim()
 if(!title||/登录|登入|无法访问|验证码|安全验证|安全检查|访问受限|验证失败|加载失败|资源不存在|出错啦|页面不存在|安全中心|小红书 - 你的生活|Just a moment|Log [Ii]n|Attention Required|Access Denied|^X$|^Twitter$|^LOFTER|^小红书$|^错误|^404/i.test(title))return {}
 if(cover){try{cover=new URL(cover,url).href.replace(/^http:/,'https:')}catch{cover=''}}
 return {title:cleanText(title),author:/^http/i.test(author)?'':cleanText(author),cover}
}
async function resolve(entry,signal){
 if(entry.site==='黑色错误')return {title:entry.title,author:entry.author}
 let url=entry.url
 if(entry.site==='AO3'){
  const p=new URL(url).pathname
  if(!/^\/(?:collections\/[^/]+\/)?works\/\d+(?:\/chapters\/\d+)?\/?$/.test(p))throw Error('需要作品网址')
  url='https://archiveofourown.org'+p
 }
 const res=await download(url,entry.site,false,signal)
 const info=pageInfo(res.bytes.toString('utf8'),res.url,entry.site)
 if(info.cover){
  try{const {bytes}=await download(info.cover,entry.site,true,signal);info.photo={ext:format(bytes),bytes}}catch{ /* Keep metadata already obtained from the page. */ }
 }
 return info
}
function stars(v){
 if(v===''||v==null)return '未评'
 const n=Math.round(+v)
 return '★'.repeat(Math.floor(n/2))+(n%2?'½':'')+'　'+v+' / 10'
}
function front(r,image){
 const map={'原作':r.original,'二创作者':r.author,'平台':r.site,'分类':r.type,'评分':r.score===''?null:+r.score,'封面':image,'来源':r.url,'档案编号':key(r.url)}
 return ['---',...Object.entries(map).map(([k,v])=>k+': '+JSON.stringify(v)),'---'].join('\n')
}
function body(r,image){
 const t=escapeMD
 return ['# '+t(r.title),image?'![[心上生花/封面/'+image+'|380]]':'',t(r.original)+'　·　'+t(r.type)+'　·　'+stars(r.score),[t(r.author),r.url?'['+t(r.site)+' 原文](<'+r.url+'>)':''].filter(Boolean).join('　'),r.caption?'> '+t(r.caption):'','## 内容总结',t(r.summary),'## 我的点评',t(r.opinion),r.place?'## 存放位置\n\n'+t(r.place):''].filter(Boolean).join('\n\n')+'\n'
}
async function folder(v,path){
 if(!v.getAbstractFileByPath(path)){
  try{await v.createFolder(path)}catch(e){if(!v.getAbstractFileByPath(path))throw e}
 }
}
function existing(app,link){
 const id=key(link)
 if(id)return app.vault.getMarkdownFiles().find(f=>f.path.startsWith(base+'/')&&app.metadataCache.getFileCache(f)?.frontmatter?.['档案编号']===id)
}
async function save(app,r,photo){
 const vault=app.vault,group=base+'/'+cleanName(r.original||'暂未归档')
 await folder(vault,base);await folder(vault,group)
 let path=group+'/'+cleanName(r.title),file=path+'.md',index=2
 while(vault.getAbstractFileByPath(file))file=path+' ('+(index++)+').md'
 let image='',attachment
 if(photo){
  await folder(vault,base+'/封面')
  image='封面-'+crypto.randomUUID()+'.'+photo.ext
  const bytes=photo.bytes
  attachment=await vault.createBinary(base+'/封面/'+image,bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength))
 }
 try{return await vault.create(file,front(r,image)+'\n\n'+body(r,image))}
 catch(e){
  // 仅回退本次刚建的独占附件，笔记一旦存在则保留。
  if(attachment&&!vault.getAbstractFileByPath(file))await vault.trash(attachment,false).catch(()=>{})
  throw e
 }
}

function element(root,tag,cls,text){
 const n=(root.ownerDocument||activeDocument).createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;root.append(n);return n
}
function button(root,label,click,cls=''){
 const b=element(root,'button',cls,label);b.type='button';b.onclick=click;return b
}
function field(root,label,id,placeholder='',tag='input'){
 const l=element(root,'label','xs-field')
 element(l,'span','',label)
 const f=element(l,tag);f.dataset.field=id;f.placeholder=placeholder
 if(tag==='input')f.type='text'
 return f
}
function picker(root,caption,accept,handle,multiple=false){
 const f=element(root,'input','xs-file');f.type='file';f.accept=accept;f.multiple=multiple
 f.onchange=async()=>{if(!f.files.length)return;try{await handle([...f.files])}catch{new Notice(xt('没有读到有效内容，请检查文件类型和大小。'))}finally{f.value=''}}
 return button(root,caption,()=>f.click(),'xs-plain')
}
function header(modal,title,sub){
 xsLocalRoot(modal.modalEl);modal.modalEl.addClass('xs-modal')
 const c=modal.contentEl;c.empty()
 const h=element(c,'header','xs-header')
 element(h,'h2','',title);element(h,'span','',sub)
 return c
}
class Entry extends Modal{
 constructor(app,initial=''){super(app);this.initial=initial}
 onOpen(){
  const c=header(this,xt('心上生花'),xt('收进影柜'))
  const raw=field(c,xt('分享链接'),'url',xt('粘贴 B站、老福特、小红书、AO3 或 X 的链接'),'textarea')
  raw.rows=2
  const hint=element(c,'div','xs-hint',xt('粘贴后读取公开资料。无需登录，文件保存在当前库。'))
  const grid=element(c,'div','xs-grid'),left=element(grid,'div','xs-left'),right=element(grid,'div')
  const poster=element(left,'div','xs-cover')
  const art=element(poster,'img');art.alt=xt('封面');art.hidden=true
  const placeholder=element(poster,'div','xs-wait',xt('暂无封面'))
  const site=element(poster,'small','xs-tag',xt('本机收藏'))
  const inputs={}
  for(const [id,title,ph] of [['original',xt('原作'),xt('电影、剧集、小说等')],['title',xt('收藏标题'),xt('作品名或作品标题')],['author',xt('作者或出品方'),xt('可手填、多位用顿号分隔')]]){
   const f=inputs[id]=field(right,title,id,ph)
   f.oninput=()=>{f.dataset.custom=f.value?'1':''}
  }
  const category=field(right,xt('分类'),'type','','select')
  for(const name of ['视频','图片','小说','原作'])element(category,'option','',xt(name)).value=name
  category.onchange=()=>category.dataset.custom='1'
  const manual=element(left,'div','xs-choices')
  picker(manual,xt('选封面'),'.jpg,.jpeg,.png,.webp',async ([f])=>{
   if(f.size>4*1024*1024)throw Error()
   const bytes=Buffer.from(await f.arrayBuffer())
   this.manual=true;this.photoView({bytes,ext:format(bytes)})
  })
  button(manual,xt('移除'),()=>{this.manual=true;this.photoView(null)},'xs-plain')
  this.photoView=p=>{
   this.photo=p
   if(this.objectURL)URL.revokeObjectURL(this.objectURL)
   if(p){this.objectURL=URL.createObjectURL(new Blob([p.bytes],{type:'image/'+(p.ext==='jpg'?'jpeg':p.ext)}));art.src=this.objectURL}
   else art.removeAttribute('src')
   art.hidden=!p;placeholder.hidden=!!p
  }
  const scoreline=element(c,'div','xs-grade')
  element(scoreline,'span','',xt('我的评分'))
  const star=element(scoreline,'div','xs-stars')
  const rate=element(scoreline,'input');rate.type='number';rate.min=0;rate.max=10;rate.step=.1;rate.placeholder=xt('未评');rate.setAttribute('aria-label',xt('十分制分数'))
  element(scoreline,'span','','/ 10')
  const paint=()=>[...star.children].forEach((b,i)=>b.style.setProperty('--lit',Math.min(100,Math.max(0,((+rate.value||0)/2-i)*100))+'%'))
  for(let i=0;i<5;i++){
   const b=button(star,'★',e=>{rate.value=i*2+(e.detail&&e.clientX<b.getBoundingClientRect().left+b.offsetWidth/2?1:2);paint()})
   b.setAttribute('aria-label',(i+1)+xt(' 星'))
  }
  rate.oninput=paint
  button(scoreline,xt('清空'),()=>{rate.value='';paint()},'xs-plain')
  inputs.caption=field(c,xt('一句话概括'),'caption',xt('留在卡片上的一句话'))
  const pair=element(c,'div','xs-pair')
  inputs.summary=field(pair,xt('内容总结'),'summary',xt('写下情节'),'textarea')
  inputs.opinion=field(pair,xt('我的点评'),'opinion',xt('打动你的地方'),'textarea')
  inputs.place=field(c,xt('存放位置'),'place',xt('例如夸克网盘 / 重看片单'))
  let pending=false,last='',seq=0,saving=false
  const fill=(k,v)=>{if(v&&!inputs[k].dataset.custom)inputs[k].value=v}
  const actions=element(c,'div','xs-actions')
  const setBusy=v=>{pending=v;commit.disabled=pending||saving}
  const lookup=async(fetchPage=true)=>{
   const token=++seq
   this.controller?.abort();window.clearTimeout(this.delay);setBusy(false)
   const d=parse(raw.value.trim())
   if(last!==(d?.url||'')){
    for(const k of ['title','author'])if(!inputs[k].dataset.custom)inputs[k].value=''
    if(!this.manual)this.photoView(null)
   }
   last=d?.url||'';site.textContent=d?.site||xt('本机收藏')
   if(!d){hint.textContent=raw.value.trim()?xt('请粘贴支持的 HTTPS 链接。也可以清空链接手动建档。'):xt('可以不填链接，直接存入作品。');return}
   fill('title',d.title);fill('author',d.author)
   if(!category.dataset.custom)category.value=d.site==='B站'?'视频':['老福特','AO3'].includes(d.site)?'小说':'图片'
   if(!fetchPage)return
   if(!xsAllowed&&(!await xsAccess()||this.closed||token!==seq))return
   if(this.blocked===d.site){hint.textContent=xt('网站刚刚限流，本次不再请求。请粘贴署名和标题。');return}
   const duplicate=existing(this.app,last)
   if(duplicate){hint.textContent=xt('已收藏 · ')+duplicate.basename+xt('，再次保存将打开原笔记。');return}
   const ctl=this.controller=new AbortController(),timeout=window.setTimeout(()=>ctl.abort(),20000)
   setBusy(true);hint.textContent=xt('正在读取 ')+d.site+xt(' 的公开资料…')
   try{
    const meta=await resolve(d,ctl.signal)
    if(token!==seq||this.closed)return
    fill('title',meta.title);fill('author',meta.author)
    if(!this.manual&&meta.photo)this.photoView(meta.photo)
    const parts=[meta.title&&xt('标题'),meta.author&&xt('作者'),meta.photo&&xt('封面')].filter(Boolean)
    hint.textContent=parts.length?xt('已从网页读取')+parts.join('、')+xt('。请核对后保存。'):xt('未读到公开资料。已保留分享文字，可手动补充。')
   }catch(e){if(token===seq&&!this.closed){if(e.message.includes('429'))this.blocked=d.site;hint.textContent=msgOf(e)}}
   finally{window.clearTimeout(timeout);if(token===seq&&!this.closed)setBusy(false)}
  }
  button(actions,xt('重新读取'),()=>lookup())
  picker(actions,xt('选 AO3 网页'),'.html,.htm',async ([f])=>{
   const d=parse(raw.value.trim())
   if(d?.site!=='AO3'||f.size>12*1024*1024){hint.textContent=xt('先填 AO3 链接，再选择 12 MB 内的作品网页。');return}
   await lookup(false)
   const token=seq
   const info=pageInfo(await f.text(),d.url,d.site)
   if(token!==seq||this.closed)return
   if(!info.title||!info.author){hint.textContent=xt('没有找到标题或作者。');return}
   fill('title',info.title);fill('author',info.author);hint.textContent=xt('已读取本地网页，手填字段优先保留。')
  })
  const commit=button(actions,xt('存入 Obsidian'),async()=>{
   if(saving||pending)return
   const r=Object.fromEntries(Object.entries(inputs).map(([k,f])=>[k,f.value.trim()]))
   const d=parse(raw.value.trim())
   if(raw.value.trim()&&!d){new Notice(xt('请检查分享链接。'));return}
   if(!r.title){inputs.title.focus();new Notice(xt('请补充标题。'));return}
   if(!rate.checkValidity()){rate.reportValidity();return}
   Object.assign(r,{score:rate.value,site:d?.site||xt('本机'),type:category.value,url:d?.url||''})
   if(!r.original&&r.type==='原作')r.original=r.title
   saving=true;commit.disabled=true
   try{
    const found=existing(this.app,r.url)
    const file=found||await save(this.app,r,this.photo)
    new Notice(found?xt('已收藏，打开原笔记。'):xt('已收进影柜。'))
    this.close();await this.app.workspace.getLeaf(false).openFile(file)
   }catch{new Notice(xt('请检查文件名与库的写入权限。'))}
   finally{saving=false;commit.disabled=false}
  },'mod-cta')
  raw.oninput=()=>{
   seq++;this.controller?.abort();window.clearTimeout(this.delay)
   return lookup(false)
  }
  if(this.initial){raw.value=this.initial;raw.oninput()}else raw.focus()
 }
 onClose(){this.closed=true;window.clearTimeout(this.delay);this.controller?.abort();if(this.objectURL)URL.revokeObjectURL(this.objectURL);this.contentEl.empty()}
}
class Shelf extends Modal{
 onOpen(){
  const c=header(this,xt('我的影柜'),xt('心上生花'))
  const actions=element(c,'div','xs-actions')
  button(actions,xt('导入 X 喜欢'),()=>{this.close();new LikeList(this.app).open()})
  button(actions,xt('添加收藏'),()=>{this.close();new Entry(this.app).open()},'mod-cta')
  const search=field(c,xt('搜索'),'search',xt('搜原作、作者、平台或收藏标题'))
  const list=element(c,'div','xs-shelf')
  const show=()=>{
   list.replaceChildren()
   const files=this.app.vault.getMarkdownFiles().filter(f=>f.path.startsWith(base+'/')).sort((a,b)=>b.stat.mtime-a.stat.mtime)
   for(const f of files){
    const meta=this.app.metadataCache.getFileCache(f)?.frontmatter||{}
    const top=[meta['原作'],meta['平台'],meta['创作者']||meta['二创作者']].filter(Boolean).join(' · ')
    if(!(top+' '+f.basename).toLowerCase().includes(search.value.trim().toLowerCase()))continue
    const group=element(list,'div','xs-set')
    const row=button(group,'',()=>{this.close();this.app.workspace.getLeaf(false).openFile(f)},'xs-item')
    const pic=String(meta['封面']||'')
    const img=/^封面-[a-f0-9-]+\.(jpg|png|webp)$/.test(pic)&&this.app.vault.getAbstractFileByPath(base+'/封面/'+pic)
    if(img instanceof TFile)element(row,'img').src=this.app.vault.getResourcePath(img)
    else element(row,'span','xs-stub',meta['分类']||xt('喜欢'))
    const txt=element(row,'span','xs-itemtext')
    element(txt,'small','',top||xt('本地存档'));element(txt,'strong','',f.basename)
    const s=meta['评分']
    if(typeof s==='number'&&s>=0&&s<=10)element(txt,'small','xs-score',stars(s))
   }
   if(!list.children.length)element(list,'p','xs-hint',files.length?xt('没找到匹配的收藏。'):xt('还没有票根。点「添加收藏」贴入第一个链接。'))
  }
  search.oninput=show;show()
 }
}
class LikeList extends Modal{
 onOpen(){
  const c=header(this,xt('导入 X 喜欢'),xt('本地读取'))
  element(c,'p','xs-hint',xt('选择 X 官方导出文件中的 data/like.js。不会执行脚本或发送喜欢列表。每次保存为一篇可检索的 Markdown 清单。'))
  const original=field(c,xt('原作'),'name',xt('可留空')),filter=field(c,xt('筛选'),'filter',xt('输入角色、关键词或账号'))
  let rows=[],visible=[],skip=new Set(),limit=30,saving=false
  const bar=element(c,'div','xs-actions')
  const status=element(c,'small','xs-hint'),list=element(c,'div','xs-shelf')
  picker(bar,xt('选择 like.js'),'.js,.json',async files=>{
   if(files.reduce((a,f)=>a+f.size,0)>48*1024*1024)throw Error()
   const found=new Map()
   for(const f of files)for(const r of likes(await f.text()))found.set(r.id,r)
   if(!found.size)throw Error()
   rows=[...found.values()];skip.clear();render()
  },true)
  const commit=button(bar,xt('保存清单'),async()=>{
   const selection=visible.filter(r=>!skip.has(r.id))
   if(saving||!selection.length)return
   saving=true;commit.disabled=true
   try{
    const vault=this.app.vault
    await folder(vault,base)
    const name=base+'/'+cleanName(original.value||'X')+xt(' · 喜欢 ')+new Date().toISOString().slice(0,10)
    let path=name+'.md',i=2
    while(vault.getAbstractFileByPath(path))path=name+' ('+(i++)+').md'
    const body=selection.map(r=>'- ['+escapeMD(r.title)+'](<'+r.url+'>) '+escapeMD(r.author))
    const f=await vault.create(path,'# '+escapeMD(original.value)+' 喜欢的帖子\n\n'+body.join('\n')+'\n')
    this.close();await this.app.workspace.getLeaf(false).openFile(f)
   }catch{new Notice(xt('清单保存失败，请检查写入权限。'))}finally{saving=false;commit.disabled=false}
  },'mod-cta')
  const more=button(c,xt('再看 30 条'),()=>{limit+=30;render()})
  function counts(){
   const n=visible.filter(r=>!skip.has(r.id)).length
   status.textContent=xt('去重后 ')+rows.length+xt(' 条，筛选出 ')+visible.length+xt(' 条，保存 ')+n+xt(' 条。');commit.disabled=saving||!n
  }
  const render=()=>{
   list.replaceChildren()
   visible=rows.filter(r=>(r.title+' '+r.author).toLowerCase().includes(filter.value.trim().toLowerCase()))
   for(const r of visible.slice(0,limit)){
    const row=element(list,'label','xs-like'),box=element(row,'input');box.type='checkbox';box.checked=!skip.has(r.id)
    element(row,'span','',r.title+' '+r.author);box.onchange=()=>{if(box.checked)skip.delete(r.id);else skip.add(r.id);counts()}
   }
   more.hidden=limit>=visible.length;counts()
  }
  filter.oninput=()=>{limit=30;render()};render()
 }
}

const initialCategories=new Map()

export { LikeList, Modal, Notice, Plugin, Shelf, address, button, cleanText, download, element, field, format, header, https, initialCategories, key, norm, pageInfo, parse, picker, stars, xsBiliVideo, xsParseDetached }
