// Runs in a guest page. pageDoc is passed by the guest, never taken from the Obsidian window.
// 短喵站方与社区的公开检索页 https://www.shortmew.cn/?q=全速宿敌
// 沿用本项目 shortmew-local.cjs 的页面选择器。无登录、无翻页，按需取当前页的缩略图。
// Electron contributors https://www.electronjs.org/docs/latest/api/webview-tag
async function xsMewRead(pageDoc,term,start,only){
 const pause=t=>new Promise(resolve=>window.setTimeout(resolve,t))
 let list
 for(let n=0;n<75;n++){
  if(location.origin!=='https://www.shortmew.cn'||new URL(location.href).searchParams.get('q')!==term)throw Error('origin')
  const s=[...pageDoc.querySelectorAll('section.content-section')].find(x=>x.querySelector('.eyebrow')?.textContent.trim()==='搜索结果'&&x.querySelector('.section-heading h2')?.textContent.includes(term))
  if(s){
   list=[...s.querySelectorAll('.drama-grid article.drama-card')].filter(el=>el.getClientRects().length)
   if(list.length)break
   if([...s.querySelectorAll('p.empty')].some(x=>x.textContent.includes('片库里还没有')))return {total:0,rows:[]}
  }
  await pause(180)
 }
 if(!list?.length)throw Error('shape')
 const batch=only?list.filter(el=>el.querySelector('a.card-overlay')?.getAttribute('href')==='/dramas/'+only):list.slice(start,start+6)
 for(const el of batch){
  el.scrollIntoView({block:'center',behavior:'instant'})
  await pause(100)
 }
 const rows=await Promise.all(batch.map(async el=>{
  const id=el.querySelector('a.card-overlay')?.getAttribute('href')?.match(/^\/dramas\/([1-9]\d*)$/)?.[1]
  const title=el.querySelector('h3')?.textContent.trim().slice(0,240)
  const english=el.querySelector('.english-title')?.textContent.trim().slice(0,180)||''
  if(!id||!title)return null
  let pic=''
  for(let n=0;n<85;n++){
   if(n===18||n===48)el.scrollIntoView({block:'center',behavior:'instant'})
   const im=el.querySelector('.mini-cover img')
   if(im?.loading==='lazy')im.loading='eager'
   if(im?.complete&&im.naturalWidth>=48&&im.naturalHeight>=64&&im.currentSrc&&new URL(im.currentSrc).origin===location.origin&&getComputedStyle(im).visibility==='visible'){
    const c=pageDoc.createElement('canvas'),scale=Math.min(1,800/Math.max(im.naturalHeight,im.naturalWidth))
    c.width=Math.round(im.naturalWidth*scale);c.height=Math.round(im.naturalHeight*scale)
    const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height)
    pic=c.toDataURL('image/webp',.91);break
   }
   await pause(120)
  }
  return {id,title,english,pic}
 }))
 return {total:list.length,rows:rows.filter(Boolean)}
}

export { xsMewRead }
