import { likeKinds, likesURL, statusURL, thumbnail } from './likes-flow.js'
import { xsInsideX } from './x-pick.js'
// Runs in a guest page. pageDoc is passed by the guest, never taken from the Obsidian window.
// 复用本项目 0.6.0 的可见喜欢卡片识别。只允许用户手动确认后在 X 喜欢页面启动。
// X Corp. https://help.x.com/en/rules-and-policies/x-automation
// Electron 团队 https://www.electronjs.org/docs/latest/api/webview-tag
// 手动滚动只检查当前视口。坐标参见 MDN contributors
// https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect
function visibleLikes(pageDoc,advance){
 if(location.origin!=='https://x.com'||!/^\/(?:\w{1,15}|i\/history)\/likes\/?$/.test(location.pathname))return {wrong:true,rows:[]}
 const result=[],used=new Set()
 if(!advance&&pageDoc.hidden)return {rows:[],hidden:true}
 function onScreen(el){
   const r=el.getBoundingClientRect()
   let t=Math.max(0,r.top),b=Math.min(window.innerHeight,r.bottom)
   if(b<=t||r.left>=window.innerWidth||r.right<=0||getComputedStyle(el).visibility!=='visible')return false
   for(let p=el.parentElement;p&&p!==pageDoc.body;p=p.parentElement){
     if(!/^(auto|hidden|scroll|clip)$/.test(getComputedStyle(p).overflowY))continue
     const rect=p.getBoundingClientRect()
     t=Math.max(t,rect.top);b=Math.min(b,rect.bottom)
     if(b<=t)return false
   }
   return b>t
 }
 const liked=button=>{
   const name=button.getAttribute('aria-label')||button.innerText||''
   return button.getAttribute('data-testid')==='unlike'||/(?:^|[.。·\s])Liked\s*$|取消(?:喜欢|喜歡|按讚|点赞|赞)|已(?:喜欢|喜歡|点赞|按讚)/i.test(name)
 }
 const status=n=>/^https:\/\/(?:www\.)?x\.com\/(?:\w{1,15}|i\/web)\/status\/\d+(?:[?#].*)?$/.test(n.href||'')
 const links=box=>[...box.querySelectorAll('a[href*="/status/"]')].filter(status)
 const listSelector='[role="listitem"],li,article,[role="article"]'
 const candidates=new Set()
 for(const b of pageDoc.querySelectorAll('button,[role="button"],[data-testid="unlike"]')){
   if(!liked(b))continue
   let card=b.closest(listSelector)
   if(!card||!links(card).length){
     card=b.parentElement
     while(card&&card!==pageDoc.body&&!links(card).length)card=card.parentElement
   }
   if(card&&card!==pageDoc.body)candidates.add(card)
 }
 for(const box of candidates){
   if(box.offsetHeight<1||box.offsetWidth<1||(!advance&&!onScreen(box)))continue
   const ref=links(box)[0],url=ref?.href
   if(!url||used.has(url))continue
   used.add(url)
   const own=n=>{
    for(let p=n;p&&p!==box;p=p.parentElement){
     if(p.matches('[data-testid="quoteTweet"],div[role="link"],[role="link"]:not(a),a[href*="/status/"]')&&p!==ref&&!ref.contains(p)){
       if(!p.href||p.href.split('?')[0]!==url.split('?')[0])return false
     }
    }
    return true
   }
   const find=sel=>[...box.querySelectorAll(sel)].find(own)
   const content=find('[data-testid="tweetText"]')
   const text=content||box
   const walker=pageDoc.createTreeWalker(text,NodeFilter.SHOW_TEXT)
   let body=''
   while(walker.nextNode()&&body.length<3000){
      const p=walker.currentNode.parentElement
      if(!p||!own(p)||p.closest('button,script,style,[role="button"],[aria-hidden="true"]'))continue
      body+='\n'+walker.currentNode.nodeValue
   }
   const tags=[...box.querySelectorAll('a[href*="/hashtag/"]')].filter(own).map(a=>a.textContent).join(' ')
   body=(tags+'\n'+body).slice(0,3200)
   const video=find('video'),player=find('[data-testid="videoPlayer"],[data-testid="videoComponent"],img[alt*="video thumbnail" i],img[alt*="视频缩略"],button[aria-label="Play"],button[aria-label="播放"]')
   const imgs=[...box.querySelectorAll('img')].filter(own)
   const sources=[video?.poster,...imgs.flatMap(im=>[im.currentSrc,im.src])]
   const img=sources.find(s=>/^https:\/\/pbs\.twimg\.com\/(?:media|amplify_video_thumb|ext_tw_video_thumb|tweet_video_thumb|card_img|semantic_core_img|ad_img)\//.test(s))||''
   const direct=!!find('[data-testid="tweetPhoto"],[aria-label*="View media" i],[aria-label*="查看媒体"],[aria-label*="查看多媒体"],a[href*="/photo/"]')
   const article=!!box.querySelector('a[href*="/article/"],[data-testid*="articleCover" i],[data-testid*="articlePreview" i]')||!!img&&!direct
   const type=video||player||img.includes('video_thumb/')?'视频':article?'文章':img.includes('/media/')?'图片':''
   const linked=[...text.querySelectorAll('a')].filter(own).some(a=>/archiveofourown\.org\/works\//.test(a.title||a.innerText))
   result.push({url,body,media:img,type:linked?'小说':type})
 }
 if(!advance)return {rows:result,retry:[...pageDoc.querySelectorAll('button,[role="button"]')].some(b=>/^(Retry|Try again|重试|重試|再试一次|重新尝试)$/i.test((b.innerText||'').trim())&&onScreen(b))}
 // X 桌面页和窄屏页可能滚动不同的容器。每一帧先读取，再移动不到一屏。
 // https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollHeight
 const last=[...candidates].filter(x=>x.offsetHeight>0).at(-1)
 const doc=pageDoc.scrollingElement||pageDoc.documentElement
 let pane=doc
 for(let p=last?.parentElement;p&&p!==doc&&p!==pageDoc.body;p=p.parentElement){
   if(p.scrollHeight>p.clientHeight+2&&/auto|scroll|overlay/.test(getComputedStyle(p).overflowY)){pane=p;break}
 }
 const height=pane.clientHeight||window.innerHeight
 const top=Math.round(pane.scrollTop),max=Math.max(0,pane.scrollHeight-height)
 const bottom=top>=max-4
 const loading=!!pageDoc.querySelector('[role="progressbar"],[aria-busy="true"]')
 const retry=[...pageDoc.querySelectorAll('button,[role="button"]')].some(b=>b.offsetHeight&&/^(Retry|Try again|重试|重試|再试一次|重新尝试)$/i.test((b.innerText||'').trim()))
 if(advance&&!retry&&(last||max>height)){
   const step=Math.max(100,Math.round(height*.86))
   pane.scrollBy({top:step,behavior:'instant'})
 }
 return {rows:result,top,max,bottom,loading,retry,nested:pane!==doc}
}

function xsCollectPage(cache,rows,limit){
 for(const r of rows){
   const ref=statusURL(r?.url)
   if(!ref||!xsInsideX(r.url))continue
   const old=cache.get(ref.id)
   const media=thumbnail(r.media)
   if(old&&(!media||old.media))continue
   if(!old&&cache.size>=limit)break
   cache.set(ref.id,{url:ref.url,media,body:typeof r.body==='string'?r.body.slice(0,3200):'',type:likeKinds.includes(r.type)?r.type:''})
 }
}
function xsOnLikes(url){
 return xsInsideX(url)&&new URL(url).origin==='https://x.com'&&!!likesURL(url)
}
async function xsScrollRun(box,cache,limit,live,report,wait=ms=>new Promise(r=>window.setTimeout(r,ms)),watch=false){
 let idle=0
 const script='('+visibleLikes.toString()+').bind(null,document)('+(watch?'false':'true')+')'
 try{
   while(live()){
     if(!xsOnLikes(box.getURL()))return '请先进入自己的喜欢页。'
     const page=await box.executeJavaScript(script)
     if(!live()||!xsOnLikes(box.getURL()))return '已离开喜欢页。'
     if(page?.wrong||!Array.isArray(page?.rows))return '未识别到喜欢列表。'
     const n=cache.size
     xsCollectPage(cache,page.rows,limit)
     report(cache.size)
     if(page.retry)return 'X 提示重试，已停止。请在 X 页面检查。'
     if(cache.size>=limit)return '已达到所选数量。'
     if(watch){await wait(page.hidden?1000:350);continue}
     idle=n===cache.size?idle+1:0
     if(idle>=(page.loading?45:24))return '暂时没有新内容，可能已到底或加载较慢。'
     await wait(1000)
   }
 }catch{return '网页加载中断，已停止。'}
 return '已暂停。'
}

export { xsOnLikes, xsScrollRun }
