import { xsCustomUrl } from './custom-links.js'
import { xsPublicAddress, xsPublicRead } from './public-http.js'
import { format, norm, xsParseDetached } from './legacy.js'

// Metadata only. oEmbed publishers and endpoints: https://oembed.com/providers.json
// pixiv Inc. advertises embed.pixiv.net/oembed.php in its artwork and novel <link> elements.
// Open Graph https://ogp.me/ and Schema.org https://schema.org/CreativeWork
function xsPublicPlan(raw,pageOnly=false){
 const entry=xsCustomUrl(raw)
 if(!entry||entry.url!==raw)return null
 const u=new URL(raw),site=entry.domain,path=u.pathname
 if(/^#(?:!|\/)/.test(u.hash))return null
 u.hash=''
 if(/(?:^|\/)(?:unlisted|logout|signout|oauth|login|account|settings|admin|share\/private)(?:\/|$)/i.test(path))return null
 for(const k of [...u.searchParams.keys()]){
   if(/(?:token|passw|secret|signature|session|credential|auth|access.key|api.key|^sig$|^code$|^key$)/i.test(k))return null
   if(/^utm_/i.test(k))u.searchParams.delete(k)
 }
 if(pageOnly)return {site,url:u.href}
 const embed=(ep,url,category='')=>({site,url,category,json:ep+encodeURIComponent(url)})
 if(site==='pixiv.net'){
   const ill=path.match(/^\/(?:en\/)?artworks\/([1-9]\d{0,14})\/?$/),id=u.searchParams.get('id')
   const novel=/^\/(?:en\/)?novel\/show\.php$/.test(path)&&/^[1-9]\d{0,14}$/.test(id)
   if(!ill&&!novel)return null
   return embed('https://embed.pixiv.net/oembed.php?url=',ill?'https://www.pixiv.net/artworks/'+ill[1]:'https://www.pixiv.net/novel/show.php?id='+id,ill?'图片':'小说')
 }
 if(site==='youtube.com'||site==='youtu.be'){
   const id=site==='youtu.be'?path.slice(1):path==='/watch'?u.searchParams.get('v'):path.match(/^\/(?:shorts|embed)\/([^/]+)$/)?.[1]
   if(!id||!/^[-\w]{11}$/.test(id))return null
   return embed('https://www.youtube.com/oembed?format=json&url=','https://www.youtube.com/watch?v='+id,'视频')
 }
 if(site==='vimeo.com'&&/^\/\d+\/?$/.test(path))return embed('https://vimeo.com/api/oembed.json?url=',u.origin+path,'视频')
 if(site==='flickr.com'&&/^\/photos\/[^/]+\/\d+\/?$/.test(path))return embed('https://www.flickr.com/services/oembed/?format=json&url=',u.origin+path,'图片')
 if(site==='deviantart.com'&&/^\/[^/]+\/art\/[^/]+$/.test(path))return embed('https://backend.deviantart.com/oembed?format=json&url=',u.origin+path,'图片')
 return {site,url:u.href}
}
function xsPublicText(value,max=90){
 if(typeof value!=='string')return ''
 const s=norm(value.replace(/[\p{Cf}\p{Cc}]/gu,' '))
 return /^(?:https?:|@?https?\/\/)|[<>]/i.test(s)||s.includes('\ufffd')?'':s.slice(0,max)
}
function xsPublicBadTitle(text){
 return /^(?:just a moment|hold on|security check|access denied|attention required|404\b|403\b|not found|request blocked|captcha|please (?:log|sign) in|log ?in|sign ?in|robot check|cloudflare|人机验证|访问限制|验证码|安全验证|请登录|登录|出错了|页面不存在|网页无法访问|知乎 - 安全中心)/i.test(text)
}
function xsPublicImage(raw,plan){
 if(typeof raw!=='string'||!raw)return ''
 try{
   const u=new URL(raw,plan.url)
   u.hash=''
   if(!xsPublicAddress(u.href,plan.site,'image')||/(?:^|[/.?_-])(?:favicon|avatar|logo|icon|tracking|pixel|default|no[-_]?image)(?:[/.?_-]|$)/i.test(u.pathname))return ''
   if(plan.site==='pixiv.net'){
     const original=new URL(plan.url),art=plan.category==='图片'
     if(u.hostname!=='embed.pixiv.net'||u.pathname!==(art?'/decorate.php':'/novel.php')||
       u.searchParams.get(art?'illust_id':'id')!==(art?original.pathname.split('/').pop():original.searchParams.get('id')))return ''
   }
   return u.href
 }catch{return ''}
}
function xsEmbedMeta(v,plan){
 if(!v||typeof v!=='object'||!['photo','video','rich','link'].includes(v.type))return {}
 const title=xsPublicText(v.title)
 if(xsPublicBadTitle(title))return {}
 return {title,author:xsPublicText(v.author_name,180),image:xsPublicImage(v.thumbnail_url,plan),category:plan.category||({video:'视频',photo:'图片'})[v.type]||''}
}
function xsPublicHTML(html,plan){
 const doc=xsParseDetached(html)
 const meta=new Map()
 for(const tag of doc.querySelectorAll('meta[content]')){
   const k=(tag.getAttribute('property')||tag.name||tag.getAttribute('itemprop')||'').toLowerCase()
   if(k&&!meta.has(k))meta.set(k,tag.content)
 }
 const m=(...names)=>names.map(k=>meta.get(k)).find(Boolean)||''
 const text=sel=>norm(doc.querySelector(sel)?.textContent)
 const name=v=>Array.isArray(v)?v.slice(0,4).map(n=>xsPublicText(n?.name||n,80)).filter(Boolean).join('、'):xsPublicText(v?.name||v,180)
 const rows=[]
 for(const s of Array.from(doc.querySelectorAll('script[type="application/ld+json"]')).slice(0,12)){
   if(s.textContent.length>300000)continue
   try{
     const obj=JSON.parse(s.textContent),list=Array.isArray(obj)?obj:obj?.['@graph']||[obj]
     if(Array.isArray(list))rows.push(...list.slice(0,24))
   }catch{ /* Other tags may still be useful. */ }
 }
 const work=rows.find(v=>/^(?:Article|NewsArticle|BlogPosting|SocialMediaPosting|DiscussionForumPosting|CreativeWork|Book|Novel|VideoObject|VisualArtwork|Photograph|ComicStory|ShortStory|Painting|Drawing|ImageObject)$/i.test(v?.['@type']))||{}
 let title=work.headline||m('og:title','twitter:title')||work.name||m('name')||text('title')
 let author=name(work.author)||name(work.creator)||m('book:author','og:novel:author','author','og:author','article:author','twitter:creator')||text('article [rel=author],main [itemprop=author]')
 let raw=m('og:image:secure_url','og:image','og:image:url','twitter:image','twitter:image:src','image')||work.thumbnailUrl||work.image
 const type=String(work['@type']||m('og:type'))
 let category=/^video/i.test(type)||m('og:video')?'视频':/^(book|novel|shortstory)$/i.test(type)?'小说':/^(?:visualartwork|photograph|painting|drawing|imageobject|comicstory)$/i.test(type)?'图片':''
 const site=plan.site
 if(site==='pixiv.net'){
    title=m('twitter:title')
    const suffix=title&&m('og:title').split(title+' - ').pop()
    author=suffix?.match(/^(.+?)の(?:小説|漫画|イラスト|うごイラ) - pixiv$/)?.[1]||''
 }else if(site==='jjwxc.net'){
    title=text('h1[itemprop=name]')||title.match(/^《(.+?)》/)?.[1]||title
    title=title.replace(/^《(.+)》$/,'$1')
    category='小说'
    const cover=doc.querySelector('img[itemprop=image],img.noveldefaultimage,img.novelcover')
    raw=raw||cover?.getAttribute('_src')||cover?.getAttribute('src')
 }else if(site==='missevan.com'){
    title=title.replace(/_M站（猫耳FM）$/,'')
    author=Array.from(doc.querySelectorAll('a[href]')).find(a=>/^\/\d+\/?$/.test(a.getAttribute('href'))&&norm(a.textContent))?.textContent||''
 }else if(site==='acfun.cn'){
    title=title.replace(/ - AcFun弹幕视频网.*$/,'')
    author=text('a.up-name')||author
    category='视频'
    const id=new URL(plan.url).pathname.match(/^\/v\/ac(\d+)/)?.[1]
    // The title and uploader are in the page. Read only the matching work's cover field.
    if(id&&!raw)for(const tag of doc.querySelectorAll('script:not([src])')){
      const data=tag.textContent.trim()
      if(!/^window\.pageInfo\s*=\s*window\.videoInfo\s*=/.test(data)||!data.includes('"dougaId":"'+id+'"'))continue
      raw=data.match(/"coverUrl"\s*:\s*"(https:\/\/[^"\\]{1,2048})"/)?.[1]
      break
    }
 }else if(site==='taptap.cn'){
    title=text('h1.moment-head__title')||title.split(' - ')[0]
    author=text('.user-name__text')||author
 }else if(site==='youtube.com'&&/^[-\s]*YouTube$/i.test(title))return {}
 title=xsPublicText(title)
 if(xsPublicBadTitle(title)||xsPublicBadTitle(text('title'))||doc.querySelector('form input[type=password]')&&!m('og:title')&&!work.headline&&!author)return {}
 if(title&&title===m('og:site_name'))return {}
 if(Array.isArray(raw))raw=raw[0]
 const image=xsPublicImage(raw?.url||raw?.contentUrl||raw,plan)
 return {title,author:xsPublicText(author,180),image,category:plan.category||category}
}
function xsPublicDecode(page){
 const hint=page.type+' '+page.bytes.toString('latin1',0,3000)
 const charset=/charset\s*=\s*['"]?(?:gb2312|gbk|gb18030)/i.test(hint)?'gb18030':'utf-8'
 return new TextDecoder(charset).decode(page.bytes)
}
async function xsPreviewImage(bytes){
 const ext=format(bytes)
 const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/'+(ext==='jpg'?'jpeg':ext)}))
 try{
   if(bitmap.width<60||bitmap.height<60||bitmap.width*bitmap.height>25000000)throw Error('image dimensions')
   return {bytes,ext}
 }finally{bitmap.close()}
}
async function xsPublicDetails(raw,signal,read=xsPublicRead){
 const plan=xsPublicPlan(raw)
 if(!plan)return {}
 let info={}
 if(plan.json){
   try{
     const r=await read(plan.json,plan.site,'json',signal)
     info=xsEmbedMeta(JSON.parse(r.bytes.toString('utf8')),plan)
   }catch{ /* Some publishers only expose web metadata. */ }
 }
 if(!info.title&&!signal.aborted){
   try{
     const page=await read(plan.url,plan.site,'page',signal)
     const fallback=xsPublicHTML(xsPublicDecode(page),{...plan,url:page.url})
     info={title:fallback.title,author:info.author||fallback.author,image:info.image||fallback.image,category:plan.category||info.category||fallback.category}
   }catch(e){if(!info.author&&!info.image)throw e}
 }
 if(info.image&&!signal.aborted){
   try{
     const file=await read(info.image,plan.site,'image',signal)
     info.photo=await xsPreviewImage(file.bytes)
   }catch{ /* A rejected preview never discards title and author. */ }
 }
 return info
}
export { xsPublicDetails, xsPublicPlan, xsPublicBadTitle, xsPublicText }
