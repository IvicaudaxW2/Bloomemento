import { xsSerial } from './categories.js'
import { xsOrigin } from './origin.js'
import { collectionBin } from './collection-bin.js'
import { withCover } from './cos.js'
import { uid } from './desktop.js'
import { key, norm, xsBiliVideo } from './legacy.js'
import { likeKinds } from './likes-flow.js'
import { bpCover } from './lookup.js'
import { xsDuplicate } from './original.js'
// Runs in a guest page. pageDoc is passed by the guest, never taken from the Obsidian window.
// 心上生花 · 用户主动选取当前屏幕。无滚动、没有页面后台监听或自动翻页。
// Electron 团队，临时分区 / 导航 / 来宾网页
// https://www.electronjs.org/docs/latest/api/webview-tag
// https://www.electronjs.org/docs/latest/tutorial/security
// 下列地址均为平台官方网页入口。网页可见的栏目取决于账号和网站版本。
const xsBrowseSites={
 'B站':['https://www.bilibili.com/','收藏 · 点赞','登录后从头像进入个人空间，打开收藏夹或最近点赞。','视频','bilibili.com'],
 '老福特':['https://www.lofter.com/','订阅','打开订阅、关注或合集，找到要收的作品。','小说','lofter.com'],
 '小红书':['https://www.xiaohongshu.com/explore','收藏 · 点赞','登录后点「我」，切到收藏或赞过。','图片','xiaohongshu.com'],
 'AO3':['https://archiveofourown.org/','作品 · 书签','从作品、书签、系列或搜索结果里挑选。','小说','archiveofourown.org']
}
function xsSiteURL(site,raw){
 try{
   if(typeof raw!=='string'||raw.length>4096||!Object.hasOwn(xsBrowseSites,site))return null
   const u=new URL(raw),h=xsBrowseSites[site][4]
   return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&(u.hostname===h||u.hostname.endsWith('.'+h))?u:null
 }catch{return null}
}
// 仅允许作品路径并重建链接，不持久化查询中的分享凭证、登录参数和锚点。
function xsWorkLink(site,raw){
 const u=xsSiteURL(site,raw)
 if(!u)return ''
 if(site==='B站'){
   const video=xsBiliVideo(u)
   if(video)return 'https://www.bilibili.com'+video.path+(video.part==='1'?'':'?p='+video.part)
   u.pathname=u.pathname.replace(/^\/(?:en|zh-(?:Hans|Hant|CN|TW))\//i,'/')
 }
 const h=u.hostname.replace(/^(www|m)\./,''),p=u.pathname.replace(/\/+$/,'')
 let m
 if(site==='B站'){
   if(h==='bilibili.com'&&/^\/(?:read\/cv\d+|opus\/\d+|bangumi\/play\/ep\d+)$/.test(p))return 'https://www.bilibili.com'+p
   if(h==='t.bilibili.com'&&/^\/\d+$/.test(p))return u.origin+p
 }
 if(site==='小红书'&&h==='xiaohongshu.com'&&(m=p.match(/^\/(?:explore|discovery\/item|search_result|user\/profile\/[a-f0-9]{24})\/([a-f0-9]{24})$/i)))return 'https://www.xiaohongshu.com/explore/'+m[1].toLowerCase()
 if(site==='老福特'){
   if(/^\/post\/[a-z0-9]+_[a-z0-9]+$/i.test(p))return u.origin+p
   const c=u.searchParams.get('collectionId')
   if(h==='lofter.com'&&/^\/front\/blog\/collection(?:\/share)?$/.test(p)&&/^\d{1,20}$/.test(c))return 'https://www.lofter.com'+p+'?collectionId='+c
 }
 if(site==='AO3'&&h==='archiveofourown.org'&&/^\/(?:collections\/[\w-]+\/)?(?:works\/\d+(?:\/chapters\/\d+)?|series\/\d+)$/.test(p))return 'https://archiveofourown.org'+p.replace(/^\/collections\/[\w-]+/,'')
 return ''
}
// 只在用户点选时调用一次。只取可见链接的标题和紧邻的署名；不读取帖文、输入框或会话。
function xsVisibleWorks(pageDoc,site,detail){
 const safeLink=raw=>{
   try{
     const u=new URL(raw,location.href)
     if(site==='老福特'&&u.protocol==='http:'&&/(^|\.)lofter\.com$/.test(u.hostname))u.protocol='https:'
     if(u.username||u.password||u.port||u.protocol!=='https:')return ''
     // 此函数被单独序列化到来宾网页，只带回视频编号和分 P，由宿主再次验证。
     if(site==='B站'){
       const path=u.pathname.replace(/^\/(?:en|zh-(?:Hans|Hant|CN|TW))\//i,'/')
       if(!/^\/(?:list|video)\//.test(path))return u.origin+path
       const query=[]
       if(path.startsWith('/list/')){
         const ids=u.searchParams.getAll('bvid')
         if(ids.length!==1||!/^BV[a-z0-9]{10}$/i.test(ids[0]))return ''
         query.push('bvid='+ids[0])
       }
       const parts=u.searchParams.getAll('p')
       if(parts.length>1||parts.length&&!/^[1-9]\d{0,4}$/.test(parts[0]))return ''
       if(parts.length)query.push('p='+parts[0])
       return u.origin+path+(query.length?'?'+query.join('&'):'')
     }
     const k=site==='老福特'?'collectionId':'',v=k&&u.searchParams.get(k)
     return u.origin+u.pathname+(v&&/^\d{1,20}$/.test(v)?'?'+k+'='+v:'')
   }catch{return ''}
 }
 if(detail==='space'){
   const a=pageDoc.querySelector('header a.header-entry-avatar[href],.bili-header a.header-entry-avatar[href],.bili-header a[class*="avatar"][href*="space.bilibili.com/"],.right-entry a[href*="space.bilibili.com/"][class*="avatar"]')
   return a?[{url:safeLink(a.href)}]:[]
 }
 const text=node=>String(node?.innerText||'').trim().split('\n')[0].slice(0,100)
 const q=(n,selector)=>n?.querySelector(selector)
 const scope=site==='AO3'?'li.work,li.bookmark,li.series':site==='B站'?'.bili-video-card,.small-item,.video-card,.fav-video-list .video-item,.video-pod__item,.bili-cover-card,.bili-video-card-wrap,.bili-video-card__wrap,.bili-video-card__content,.bili-card,.video-list-item,.video-card-container,.bili-video-card__info,.video-item,.fav-video-item,.items .item,.small-cover-v,.bili-video-card__info--wrap':site==='小红书'?'section.note-item,.note-item':'.m-post,.m-mlist,.post,.m-detail,[data-postid],[data-post-id],article,.m-postlst>li,.m-mlistitem'
 const titleSel=site==='AO3'?'h4.heading a[href*="/works/"],h4.heading a[href*="/series/"]':site==='B站'?'.bili-video-card__info--tit,.title,h3':site==='小红书'?'.footer .title,a.title':'.ttl,.tit,.post-title,.txtttl,.text h2,h2,h3,h4'
 const authorSel=site==='AO3'?'a[rel="author"]':site==='B站'?'.bili-video-card__info--author,.up-name,.up .name,.bili-video-card__info--owner,.bili-video-card__info--uploader,.up,a[href*="space.bilibili.com/"]':site==='小红书'?'.author .name,.author-wrapper .name':'.author a,.w-blog-name,.blog-name,.post-author,.who a,.w-mlist-name,a[rel=author],.name a,.info .blogname'
 const tags=n=>Array.from(n?.querySelectorAll?.('a.tag,.tags a,a[href*="/tag/"],.tag-item,a[href*="/tags/"],.tag-link,#detail-desc a')||[]).slice(0,20).map(text).join(' ').slice(0,600)
 // 仅看文章内容区的配图。订阅页头像同样有 .img 容器，不能据此判定为图帖。
 const lofArt=n=>{
   for(const img of n?.querySelectorAll?.('.m-photo img,.pic img,.photo img,.photos img,.text img,.content img,.post-content img,.img img,video[poster]')||[]){
     if(img.closest?.('.avatar,.face,.w-img,.w-face,.mlistimg,.post-head,.author,.who,.blog-name,.user,.logo,[class*="avatar"],[class*="userpic"],[class*="headimg"]'))continue
     const a=img.closest?.('a[href]')
     if(a){try{if(new URL(a.href).pathname==='/')continue}catch{ /* Malformed links are ignored. */ }}
     const r=img.getBoundingClientRect?.()
     if(r?.width>0&&r?.height>0&&Math.max(r.width,r.height)<100)continue
     const url=img.poster||img.getAttribute?.('data-original')||img.getAttribute?.('data-src')||img.currentSrc||img.src||''
     if(/^(https?:)?\/\//i.test(url)&&!/(?:avatar|headimg|favicon|userpic|\/face\/)/i.test(url))return url.slice(0,3000)
   }
   return ''
 }
 const imageOf=(n,full)=>{
   if(!n||site==='AO3')return ''
   if(site==='老福特')return lofArt(n)
   const img=q(n,full?(site==='小红书'?'.swiper-slide-active img,.note-slider-img,.swiper-slide img':site==='老福特'?'.m-post .pic img,.post .photo img,.m-post .text img':'video[poster]'):'img:not([class*="avatar"]):not([class*="icon"]),video[poster]')
   const meta=full?q(pageDoc,'meta[property="og:image"],meta[itemprop="image"]')?.content:''
   const url=img?.poster||img?.currentSrc||img?.getAttribute?.('data-src')||img?.src||meta||''
   return /^(https?:)?\/\//i.test(url)?url.slice(0,3000):''
 }
 const kind=(n,full=false)=>{
   if(site==='小红书')return q(n,full?'.note-container video,.note-detail-mask video':'.play-icon,.video-icon,video,[class*="play-icon"],use[href*="play"]')?'视频':'图片'
   if(site==='老福特')return q(n,'video,.video,.m-video')?'视频':q(n,'.m-photo,.photos,.photo-set')||lofArt(n)&&!q(n,'.text p,.richtext p')?'图片':'小说'
   return ''
 }
 if(site==='AO3'&&!detail){
   const cards=Array.from(pageDoc.querySelectorAll('li.work.blurb,li.bookmark.blurb,li.series.blurb,li.work[id^="work_"],li.bookmark[id^="bookmark_"]'))
   if(cards.length)return cards.slice(0,200).flatMap(card=>{
     if(card.hidden||card.closest('[hidden]')||card.checkVisibility&&!card.checkVisibility({visibilityProperty:true}))return []
     const head=q(card,'h4.heading,h4, .heading')
     const link=q(head,'a[href*="/works/"],a[href*="/series/"]')
     if(!link)return []
     const by=Array.from(head.querySelectorAll('a[rel~="author"]')).map(text).filter(Boolean)
     return [{url:safeLink(link.href).replace(/\/chapters\/\d+\/?$/,''),title:text(link),author:by.join('、'),tags:tags(card)}]
   })
 }
 if(detail===true){
   const t=site==='AO3'?'.work .title.heading,#workskin .title.heading':site==='小红书'?'.note-detail-mask #detail-title,#detail-title':site==='B站'?'h1.video-title,h1':'.m-post .ttl,.post h2'
   const a=site==='AO3'?'#workskin .byline a[rel="author"]':site==='小红书'?'.note-detail-mask .author .name,.note-container .author .name':site==='B站'?'.up-info-container .up-name,.up-info .up-name':'.m-post .author a'
   return [{url:safeLink(location.href),title:text(q(pageDoc,t))||String(pageDoc.title).slice(0,110),author:text(q(pageDoc,a)),cover:imageOf(pageDoc,true),tags:tags(q(pageDoc,'.note-detail-mask,.note-container,#workskin,.m-post,#v_tag,.video-info-container')||pageDoc),category:kind(pageDoc,true)}]
 }
 const rows=[]
 if(site==='老福特'){
   const loaded=detail==='loaded'
   const current=detail==='focus'
   const visible=(r)=>r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth
   const focused=typeof window!=='undefined'?window.__xsPostFocus?.deref?.():null
   const links=pageDoc.querySelectorAll('a[href*="/post/"],[data-permalink],[data-url*="/post/"],[data-href*="/post/"],[data-posturl],[data-post-url],[data-link*="/post/"],a[href*="/front/blog/collection"]')
   const seen=new Set(),hits=[],expanded=[]
   for(const link of links){
     if(rows.length>=500)break
     const sources=[link.href,...['data-permalink','data-posturl','data-post-url','data-url','data-href','data-link'].map(attr=>link.getAttribute(attr))]
     const url=sources.filter(Boolean).map(safeLink).find(u=>/^https:\/\/(?:[\w-]+\.)*lofter\.com\/(?:post\/[a-z\d]+_[a-z\d]+\/?|front\/blog\/collection(?:\/share)?\?collectionId=\d+)$/i.test(u))
     if(!url||seen.has(url))continue
     let host=link.closest(scope)
     if(!host){
       for(let p=link.parentElement,i=0;p&&i<7&&p!==pageDoc.body;i++,p=p.parentElement){
         if(Array.from(p.querySelectorAll('a[href*="/post/"]')).some(a=>safeLink(a.href)!==url))break
         if(q(p,titleSel)||q(p,authorSel)||q(p,'.text,.pic,.photo'))host=p
       }
     }
     host=host||link
     const r=host.getBoundingClientRect()
     if(r.width<2||r.height<2||(!loaded&&!visible(r))||host.checkVisibility&&!host.checkVisibility({visibilityProperty:true}))continue
     const blog=new URL(url).hostname
     const owner=Array.from(host.querySelectorAll('a[href]')).find(a=>{try{const u=new URL(a.href);return u.hostname===blog&&u.pathname==='/'&&text(a)}catch{return false}})
     const title=text(q(host,titleSel))||link.getAttribute('title')||text(link)
     const item={url,title,author:text(owner)||text(q(host,authorSel)),cover:imageOf(host,false),category:kind(host),tags:tags(host)}
     rows.push(item);seen.add(url)
     if(current){
       if(focused&&(focused===host||host.contains?.(focused)||focused.contains?.(link)))hits.push(item)
       const open=q(host,'[aria-expanded="true"],.j-collapse,.j-fold,.j-hidefull,.less')
       if(open||Array.from(host.querySelectorAll('button,a')).some(a=>/^收起(?:全文|文章)?$/.test(text(a))))expanded.push(item)
     }
   }
   if(current){
     if(hits.length===1)return hits
     if(!hits.length&&expanded.length===1)return expanded
     return rows
   }
   if(rows.length||loaded)return rows
 }
 for(const link of pageDoc.querySelectorAll('a[href]')){
   if(rows.length>=500)break
   const r=link.getBoundingClientRect()
   if(r.width<2||r.height<2||(site!=='AO3'&&(r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)))continue
   if(!/\/(?:video\/|list\/|read\/cv|opus\/|bangumi\/play|explore\/|discovery\/item|user\/profile\/|search_result\/|post\/|works\/|series\/|front\/blog\/collection)|^https:\/\/t\.bilibili\.com\/\d/.test(link.href))continue
   if(link.checkVisibility&&!link.checkVisibility({opacityProperty:true,visibilityProperty:true}))continue
   let host=link.closest(scope)
   if(site==='B站'&&!host){let parent=link.parentElement;for(let i=0;i<4&&parent;i++,parent=parent.parentElement){if(parent.querySelectorAll('a[href*="/video/"]').length>3)break;if(q(parent,authorSel)||q(parent,'img'))host=parent;if(q(parent,authorSel))break}}
   const title=String(link.getAttribute('title')||text(q(host,titleSel))||q(link,'img')?.alt||(site==='AO3'?text(link):'')||'').slice(0,100)
   let url=safeLink(link.href).slice(0,4096)
   if(site==='AO3')url=url.replace(/\/chapters\/\d+\/?$/,'')
   const by=text(q(host,authorSel))
   rows.push({url,title,author:site==='B站'?by.replace(/\s+·\s+[\d-].*$/,''):by,cover:imageOf(host||link,false),tags:tags(host),category:kind(host)})
 }
 return rows
}
function bpPostTitle(raw){
 const s=String(raw||'').trim()
 return /^(?:(?:查看全文|阅读全文|展开|收起|原文链接|永久链接|显示全文|登录|注册|LOFTER)(?:$|[\s·|：-])|[a-f0-9]+_[a-f0-9]+$|(?:今天|昨天|\d{1,4}[-/]\d{1,2})\s*\d{1,2}:\d\d|https?:\/\/)/i.test(s)?'':s
}
function xsBrowseRows(site,items){
 const map=new Map()
 const clean=s=>typeof s==='string'?norm(s.slice(0,130).replace(/[\u202a-\u202e\u2066-\u2069]/g,' ').split('').map(v=>v.charCodeAt(0)<32?' ':v).join('')).slice(0,90):''
 for(const item of Array.isArray(items)?items.slice(0,500):[]){
   const url=xsWorkLink(site,item?.url)
   if(!url)continue
   const id=key(url),prev=map.get(id)
   const title=clean(item.title).replace(/\s*(?:[_-]哔哩哔哩.*|[-|] (?:小红书|LOFTER|Archive of Our Own))$/i,'').trim()
   const category=likeKinds.includes(item.category)?item.category:site==='B站'&&/\/(?:read|opus)\//.test(url)?'图片':xsBrowseSites[site][3]
   map.set(id,{url,platform:site,title:prev?.title||(site==='老福特'?bpPostTitle(title):title),author:prev?.author||clean(item.author),category:prev?.category==='视频'?'视频':category,coverURL:prev?.coverURL||bpCover(site,item.cover),tags:prev?.tags||(typeof item.tags==='string'?item.tags.slice(0,600):'')})
 }
 return [...map.values()]
}
async function xsSavePicks(view,rows,live){
 await view.ui.ready()
 const copy=structuredClone(view.data),works=collectionBin(copy).live()
 if(!rows.length||!live()||view.disposed)throw Error('closed')
 let first
 const pictures=[]
 for(const row of rows){
   const w=works.find(v=>v.id===row.work),url=xsWorkLink(row.platform,row.url)
   if(!w||!url||!norm(row.title)||!likeKinds.includes(row.category))throw Error('invalid')
   if(xsDuplicate(copy,null,url))throw Error('duplicate')
   w.items.push({id:uid(),title:norm(row.title).slice(0,90),author:norm(row.author).slice(0,180),platform:row.platform,url,serial:xsSerial(row.serial),category:row.category,review:'',summary:'',rating:null,cover:row.platform==='老福特'?'':w.cover||'',addedAt:new Date().toISOString()})
   const origin=xsOrigin(row.origin)
   if(origin)w.items.at(-1).origin=origin
   if(row.photo)pictures.push([w.items.at(-1),row.photo])
   first??=w
 }
 if(!live()||view.disposed)throw Error('closed')
 for(const [card,photo] of pictures){
   if(!live()||view.disposed)throw Error('closed')
   card.cover=await withCover(view,card.id,photo,copy)
 }
 if(!live()||view.disposed)throw Error('closed')
 await view.applyData(copy)
 return first
}

export { bpPostTitle, xsBrowseRows, xsBrowseSites, xsSavePicks, xsSiteURL, xsVisibleWorks, xsWorkLink }
