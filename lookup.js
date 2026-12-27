import { bpPostTitle, xsWorkLink } from './browse.js'
import { collectionBin } from './collection-bin.js'
import { cleanText, download, format, key, norm, pageInfo, xsParseDetached } from './legacy.js'
import { pickWork, postTags } from './likes-flow.js'
// Runs in a guest page. pageDoc is passed by the guest, never taken from the Obsidian window.
// 用户主动粘贴或选择后，读取对应作品公开元数据。无站点登录信息，不保存原文或远程图片地址。
// 哔哩哔哩公开稿件信息 https://api.bilibili.com/x/web-interface/view
// 字段说明参考 小咸鱼 https://blog.ssf.moe/73.html 。仅取 title、owner.name 和 pic。
// 同站链接在原窗口打开。Electron 团队 https://www.electronjs.org/docs/latest/tutorial/security
// 搜索入口 https://search.bilibili.com/all/  https://www.lofter.com/tag/
function bpNav(site,word){
 const q=encodeURIComponent(norm(word).replace(/^#/,'').slice(0,100))
 if(!q||q==='.'||q==='..')return ''
 if(site==='B站')return 'https://search.bilibili.com/all?keyword='+q
 if(site==='老福特')return 'https://www.lofter.com/tag/'+q
 if(site==='小红书')return 'https://www.xiaohongshu.com/search_result?keyword='+q
 if(site==='AO3')return 'https://archiveofourown.org/works/search?work_search%5Bquery%5D='+q
 return ''
}
function bpSameTab(pageDoc,domain){
 if(window.__xsSameTab)return
 window.__xsSameTab=true
 // 只记住本页最后点过的文章元素，不读取正文或持久化浏览轨迹。
 if(domain==='lofter.com')pageDoc.addEventListener('pointerdown',event=>{
   if(!event.isTrusted||event.button!==0)return
   const post=event.target?.closest?.('.m-post,.m-mlist,.post,.m-detail,[data-postid],[data-post-id],article,.m-postlst>li,.m-mlistitem')
   window.__xsPostFocus=post?new WeakRef(post):null
 },true)
 pageDoc.addEventListener('click',event=>{
   if(!event.isTrusted||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
   const a=event.target?.closest?.('a[href]')
   if(!a||a.hasAttribute('download'))return
   let u
   try{u=new URL(a.href)}catch{return}
   if(u.protocol!=='https:'||u.port||u.username||u.password)return
   if(domain==='lofter.com'&&a.target==='_blank'&&['graph.qq.com','open.weixin.qq.com','connect.qq.com'].includes(u.hostname)){
     event.preventDefault();location.assign(u.href);return
   }
   if(!(u.hostname===domain||u.hostname.endsWith('.'+domain)))return
   if(domain==='lofter.com'){
     if(/展开|收起|查看全文|阅读全文|显示全文/.test(a.innerText||''))return
     if(u.pathname.startsWith('/post/')&&a.target!=='_blank')return
   }
   const path=domain==='bilibili.com'?u.pathname.replace(/^\/(?:en|zh-(?:Hans|Hant|CN|TW))\//i,'/'):u.pathname
   if(!/^\/(?:video\/|read\/|opus\/|bangumi\/|tag\/|post\/|explore\/|discovery\/item\/|works\/|series\/|users\/|search_result|list\/|front\/blog\/collection)/.test(path)&&!['space.bilibili.com','search.bilibili.com'].includes(u.hostname))return
   if(!a.target&&pageDoc.querySelector('base[target="_blank"]')===null&&!['bilibili.com','lofter.com'].includes(domain))return
   event.preventDefault()
   if(domain!=='lofter.com')event.stopPropagation()
   location.assign(u.href)
 },true)
}
function bpCover(site,raw){
 if(typeof raw!=='string'||!raw||raw.length>3072||site==='AO3'||site==='X')return ''
 try{
   const u=new URL(raw.startsWith('//')?'https:'+raw:raw)
   if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port)return ''
   const allow={'B站':['hdslb.com','biliimg.com'],'老福特':['lf127.net','lofter.com','nosdn.127.net','nosdn.126.net'],'小红书':['xhscdn.com']}[site]
   if(!allow?.some(h=>u.hostname===h||u.hostname.endsWith('.'+h)))return ''
   if(/\/(?:face|avatar|favicon|logo|icon)(?:[./_-]|$)/i.test(u.pathname))return ''
   u.protocol='https:';u.hash=''
   return u.href
 }catch{return ''}
}
function bpMatch(x,data){
 const works=collectionBin(data).live()
 const result=pickWork([x.title,x.tags].filter(Boolean).join(' '),works)
 if(result.work)return result.work
 return ''
}
function bpAllowedEntry(site,raw){
 if(xsWorkLink(site,raw))return true
 try{
   const u=new URL(raw)
   return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&
    (site==='B站'&&/^(?:b23\.tv|bili2233\.cn)$/.test(u.hostname)||site==='小红书'&&u.hostname==='xhslink.com')&&/^\/(?:o\/)?[A-Za-z0-9_-]+\/?$/.test(u.pathname)
 }catch{return false}
}
async function bpDetails(site,url,signal,read=download){
 const u=new URL(xsWorkLink(site,url)||url)
 const b=site==='B站'&&u.pathname.match(/^\/video\/(BV\w{10}|av\d+)\/?$/)
 if(b){
   const code=b[1],bv=code.startsWith('BV')
   const res=await read('https://api.bilibili.com/x/web-interface/view?'+(bv?'bvid='+code:'aid='+code.slice(2)),site,false,signal)
   const json=JSON.parse(res.bytes.toString('utf8')),v=json.data
   if(json.code!==0||!v||(bv?v.bvid!==code:String(v.aid)!==code.slice(2)))return {}
   return {title:cleanText(v.title),author:cleanText(v.owner?.name),coverURL:bpCover(site,v.pic),category:'视频',tags:postTags(v.desc||'').map(t=>'#'+t).join(' ').slice(0,600)}
 }
 if(!bpAllowedEntry(site,url))return {}
 const res=await read(url,site,false,signal)
 const target=xsWorkLink(site,res.url),expected=xsWorkLink(site,url)
 if(!target||expected&&key(target)!==key(expected))return {}
 const html=res.bytes.toString('utf8'),d=pageInfo(html,res.url,site)
 if(!d.title)return {}
 const doc=xsParseDetached(html),meta=k=>doc.querySelector('meta[name="'+k+'"],meta[property="'+k+'"]')?.getAttribute('content')||''
 const category=meta('og:video')||/video/i.test(meta('og:type'))?'视频':site==='小红书'?'图片':''
 const tags=meta('keywords').slice(0,500)
 if(site==='小红书'&&!d.author)d.author=cleanText(doc.querySelector('.note-container .author .name,.author-wrapper .name')?.textContent)
 return {title:site==='老福特'?bpPostTitle(d.title):d.title,author:d.author,coverURL:site==='老福特'?bpCover(site,doc.querySelector('.post-content img,.m-post .text img,.m-photo img,.post .photo img')?.getAttribute('src')):bpCover(site,d.cover),tags,category}
}
async function bpPicture(site,url,signal,read=download){
 if(!bpCover(site,url)||signal?.aborted)return null
 const {bytes}=await read(bpCover(site,url),site,true,signal)
 if(!bytes?.length||bytes.length>4194304)return null
 try{return {bytes,ext:format(bytes)}}catch{
   if(typeof createImageBitmap!=='function'||bytes.toString('ascii',4,8)!=='ftyp'||!['avif','avis'].includes(bytes.toString('ascii',8,12)))return null
   const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/avif'}))
   try{
     if(bitmap.width*bitmap.height>25000000)return null
     const canvas=activeDocument.createElement('canvas'),s=Math.min(1,1200/Math.max(bitmap.width,bitmap.height))
     canvas.width=Math.round(bitmap.width*s);canvas.height=Math.round(bitmap.height*s)
     canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
     const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.9))
     if(!blob||blob.size>4194304)return null
     return {bytes:Buffer.from(await blob.arrayBuffer()),ext:'jpg'}
   }finally{bitmap.close()}
 }
}
async function bpEnrich(row,signal,read=download){
 const site=row.platform
 if(!bpAllowedEntry(site,row.url)||signal.aborted)return {}
 let meta={}
 if(site==='B站'||!row.author||!row.title||(!row.coverURL&&site!=='AO3'&&site!=='老福特')||row.pasted){
   try{meta=await bpDetails(site,row.url,signal,read)}catch{ /* Continue with visible metadata. */ }
 }
 const result={title:((site==='老福特'&&row.title)||meta.title||row.title||'').slice(0,90),author:((site==='B站'&&!row.pasted&&meta.author)||row.author||meta.author||'').slice(0,180),tags:[row.tags,meta.tags].filter(Boolean).join(' ').slice(0,850),category:row.category==='视频'?'视频':meta.category||row.category}
 const images=site==='老福特'&&!row.pasted&&row.title?[row.coverURL]:[meta.coverURL,row.coverURL]
 for(const url of new Set(images.filter(Boolean))){
   if(signal.aborted)return {}
   try{result.photo=await bpPicture(site,url,signal,read);if(result.photo)break}catch{ /* Continue with visible metadata. */ }
 }
 return result
}

export { bpAllowedEntry, bpCover, bpEnrich, bpMatch, bpNav, bpSameTab }
