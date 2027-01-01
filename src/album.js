import { fanByline, fanSite, xsFanArt } from './authors.js'
import { xsMediaForm } from './medium-fields.js'
import { collectionBin } from './collection-bin.js'
import { cosURL, savedImage, xsCanReadCloud } from './cos.js'
import { choices, optBox } from './import-ui.js'
import { xsElectron, xsFiles, xsNodePath, xsOs } from './imports.js'
import { Modal, Notice, button, element, field, format, header, https, norm, stars } from './legacy.js'
import { wordList } from './likes-flow.js'
import { xsLang, xt } from './locale.js'
import { xsWord } from './manage.js'
import { xsOriginLabel, xsHasOfficial } from './origin.js'
import { queen } from './signature.js'
import { xsGuardConnection, xsNeedAccess } from './preferences.js'
// Canvas 2D https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob
function xsPhotoBytes(view,name){
 const link=cosURL(name)
 if(!link)return savedImage(view,name)
 if(!xsCanReadCloud(link))return Promise.reject(Error('permission'))
 xsNeedAccess()
 return new Promise((ok,fail)=>{
   const req=https.get(link,{timeout:10000},res=>{
     if(res.statusCode!==200){res.destroy();fail(Error('image'));return}
     const chunks=[];let size=0
     res.on('data',part=>{size+=part.length;if(size>4194304)res.destroy(Error('size'));else chunks.push(part)})
     res.on('error',fail)
     res.on('end',()=>{try{const bytes=Buffer.concat(chunks);ok({bytes,ext:format(bytes)})}catch(e){fail(e)}})
   })
   xsGuardConnection(req);req.on('error',fail);req.on('timeout',()=>req.destroy(Error('timeout')))
 })
}
async function xsCover(view,file){
 if(!file)return null
 const photo=await xsPhotoBytes(view,file),url=URL.createObjectURL(new Blob([photo.bytes]))
 try{const im=new Image();im.src=url;await im.decode();return im}finally{URL.revokeObjectURL(url)}
}
// Translate display labels only. Persisted category and platform keys also select the poster palette.
function xsSite(p){const s=fanSite(p);return p.customPlatform&&s===p.customPlatform.name?s:xt(s==='X'?'黑色错误':s)}
function xsAlbumCategory(p){
 const key=p.category
 return ['视频','图片','小说','图文','文本','其他'].includes(key)?xt(key):key
}
function xsAlbumTitle(title){return xsLang==='zh'||xsLang==='zh-TW'?'《'+title+'》':title}
function xsAlbumRating(v){return xt(stars(v))}
function xsAlbumCount(items){
 const n=items.length
 const template=xsHasOfficial(items)
   ?xsWord('收录   {n}   件作品',n===1?'{n} work':'{n} works')
   :xsWord('收录   {n}   件衍生作品',n===1?'{n} fanwork':'{n} fanworks')
 return template.replace('{n}',String(n))
}
function xsAlbumHeading(items){
 return xsHasOfficial(items)?xsWord('作品推荐','Recommendations'):xt('衍生作品推荐')
}
// Keep the full bookmark for private reopening. Export only the public path of a note.
// The short-link path itself may still be specific to the sender.
function xsAlbumSource(value,custom=false){
 if(!value)return ''
 try{
  const url=new URL(value)
  if(!['https:','http:'].includes(url.protocol)||url.username||url.password)return ''
  const host=url.hostname.replace(/\.$/,'')
  if(custom){
    url.hash=''
    const video=/^(?:www\.|m\.)?youtube\.com$/.test(host)&&url.pathname==='/watch'
    const webtoon=/^(?:www\.|m\.)?webtoons\.com$/.test(host)&&/\/(?:list|viewer)\/?$/.test(url.pathname)
    for(const k of [...url.searchParams.keys()]){
      const values=url.searchParams.getAll(k)
      if(values.length===1){
       if(video&&k==='v'&&/^[-\w]{11}$/.test(values[0]))continue
       if(webtoon&&/^(?:title_no|episode_no)$/.test(k)&&/^\d{1,24}$/.test(values[0]))continue
      }
      if(!/^(?:id|work_id|novel_id|artwork_id|chapter|p|page|post_id)$/i.test(k)||url.searchParams.getAll(k).some(v=>!/^\d{1,24}$/.test(v)))url.searchParams.delete(k)
    }
    return url.href
  }
  if(/(^|\.)(bilibili\.com|b23\.tv|bili2233\.cn|lofter\.com|x\.com|twitter\.com)$/i.test(host)){
   const tweet=/(^|\.)(x|twitter)\.com$/i.test(host)
   for(const name of [...url.searchParams.keys()]){
    if(/^(?:share_|utm_|vd_source$|buvid$|unique_k$|spm_id_from$|incantation$|appuid$|apptime$)/i.test(name)
     ||tweet&&/^(?:s|t)$/i.test(name))url.searchParams.delete(name)
   }
   return url.href
  }
  if(!/(^|\.)(xiaohongshu\.com|rednote\.com|xhslink\.com)$/i.test(host))return value
  url.hash=''
  if(/\/[0-9a-f]{24}\/?$/i.test(url.pathname)||/(^|\.)xhslink\.com$/i.test(host)){
   url.search=''
  }else{
   for(const name of [...url.searchParams.keys()]){
    if(/^(?:xsec_|share_|xhsshare|appuid|apptime|source$|utm_|token$|uid$)/i.test(name))url.searchParams.delete(name)
   }
  }
  return url.href
 }catch{return ''}
}
function xsPostText(w,items,year,links,tags){
 const first=w?[xsAlbumTitle(w.title)+' · '+xsAlbumHeading(items),w.rating?xt('原作')+' '+xsAlbumRating(w.rating):'',w.review].filter(Boolean).join('\n'):year+' · '+xt('我的年度收藏')
 const text=items.map((p,i)=>[
  (i+1)+'　'+p.title,
  w?[xsOriginLabel(p.origin),xsSite(p),xsAlbumCategory(p),fanByline(p)].filter(Boolean).join(' · '):[p.originalCredit,p.englishTitle].filter(Boolean).join(' · '),
  xsAlbumRating(p.rating),
  w&&p.summary?xt('概述')+'　'+p.summary:'',
  p.review?xt('点评')+'　'+p.review:'',
  w&&links?xsAlbumSource(p.url,!!p.customPlatform):''
 ].filter(Boolean).join('\n'))
 const hashtags=wordList(tags).map(t=>'#'+t.replace(/[#＃\s]/g,'')).join(' ')
 return [first,...text,hashtags].filter(Boolean).join('\n\n')
}
// 3:4 票根。按所选集合排版，旧收藏没有日期时不猜年份。长文字全文保留在正文里。
const xsAlbumFanLimit=10
async function xsPoster(view,w,items,year,index,cache=new Map()){
 const areas=[]
 const c=(view.containerEl?.ownerDocument||activeDocument).createElement('canvas');c.width=1080;c.height=1440
 const g=c.getContext('2d'),fan=w&&index?items[index-1]:null,hero=fan||w
 const theme={'X':['#181b1e','#eff0ef'],'B站':['#d94f80','#fceaf0'],'小红书':['#d5283d','#fff0eb'],'老福特':['#00897f','#dcf2ea'],'AO3':['#962429','#f9eae4']}
 const [accent,paper]=theme[fan&&fanSite(fan)]||['#356657','#e2eee7']
 const ink='#213e36',muted='#597369',cream='#fffdf6',serif='"SimSun",serif',sans='"Microsoft YaHei",sans-serif'
 const box=(x,y,b,h,color,r=0)=>{g.fillStyle=color;g.beginPath();g.roundRect(x,y,b,h,r);g.fill()}
 const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(xsLang,{granularity:'grapheme'}):null
 const measure=(s,sz,bold,max,font,lines)=>{
   g.font=(bold?'bold ':'')+sz+'px '+font
   const words=segmenter?Array.from(segmenter.segment(norm(s)),part=>part.segment):Array.from(norm(s))
   const rows=[]
   let n=0
   while(n<words.length&&rows.length<lines){
    const from=n
    while(n<words.length&&g.measureText(words.slice(from,n+1).join('')).width<=max)n++
    if(n===from)n++
    if(n<words.length&&/[a-zA-Z0-9]/.test(words[n])&&/[a-zA-Z0-9]/.test(words[n-1])){
      let k=n
      while(k>from&&/[a-zA-Z0-9]/.test(words[k-1]))k--
      if(k>from+1)n=k
    }
    const row=words.slice(from,n)
    if(rows.length===lines-1&&n<words.length){
      while(row.length&&g.measureText(row.join('')+'…').width>max)row.pop()
      row.push('…')
    }
    rows.push(row.join('').trim())
    while(words[n]===' ')n++
   }
   return rows
 }
 const write=(s,x,y,sz,color=ink,bold=false,max=900,font=sans,lines=1)=>{
   g.fillStyle=color
   measure(s,sz,bold,max,font,lines).forEach((str,i)=>g.fillText(str,x,y+i*Math.round(sz*1.42)))
 }
 let missing=0
 // Keep short translated headers within their columns, even when a label expands.
 const fitLabel=(text,x,y,sz,color,bold,max,min=19)=>{
   g.font=(bold?'bold ':'')+sz+'px '+sans
   const fit=sz*max/Math.max(1,g.measureText(norm(text)).width)
   write(text,x,y,Math.min(sz,Math.max(min,Math.floor(fit))),color,bold,max)
 }
 const fetchArt=async file=>{
  if(!file)return null
  try{
   if(!cache.has(file))cache.set(file,xsCover(view,file))
   return await cache.get(file)
  }catch{cache.delete(file);missing++;return null}
 }
 // Use this project's signature flower. Reuse only credits already visible in the short index.
 const titlePlate=(x,y,b,h)=>{
  const names=items.length<=3?items.map(fanByline):[]
  const credit=names.length>0&&names.every(Boolean)
  const heading=credit?xt('创作者'):xt('精选')
  const labels=credit?names:items.map(xsAlbumCategory).filter(Boolean)
  const unique=[...new Set(labels)]
  const line=unique.join(' · ')||w.title
  const s=Math.min(b/894,h/480)
  let size=Math.round(Math.min(b*.1,h*.102,51))
  const max=b-58
  g.font='bold '+size+'px '+serif
  const fit=Math.floor(size*max/Math.max(1,g.measureText(line).width))
  const rows=fit<28&&unique.length>1?unique:[line]
  // A fallback plate can be much narrower than the image. Fit each translated category.
  const longest=Math.max(1,...rows.map(row=>g.measureText(row).width))
  const rowFit=Math.floor(size*max/longest)
  size=Math.max(19,Math.min(size,rowFit,Math.floor(h*.30/rows.length)))
  g.save()
  g.translate(x,y)
  g.beginPath();g.roundRect(0,0,b,h,14);g.clip()
  g.strokeStyle='#72988c';g.lineWidth=2
  const a=b*.53,cy=h*.28
  g.beginPath();g.moveTo(-2,cy+s*19)
  g.bezierCurveTo(b*.23,cy-s*60,a-s*89,cy+s*65,a,cy)
  g.bezierCurveTo(a+s*134,cy-s*88,b*.74,cy+s*71,b+3,cy-s*12);g.stroke()
  queen(g,a,cy,71*s,.15,true)
  queen(g,a-93*s,cy+17*s,27*s,-.3,true)
  g.textAlign='center'
  fitLabel(heading,b*.5,h*.55,Math.max(19,Math.min(28,size*.72)),accent,true,b-40)
  rows.forEach((row,i)=>write(row,b*.5,h*.77+(i-(rows.length-1)*.5)*size*1.35,size,ink,true,max,serif))
  g.restore()
 }
 const picture=async(file,x,y,b,h,letter,id=hero)=>{
  const im=await fetchArt(file)
  box(x,y,b,h,paper,14)
  if(!im&&w&&!fan){titlePlate(x,y,b,h);return}
  if(!im){write(letter,x+26,y+h*.60,Math.min(h*.45,110,1.35*b/Math.max(2,letter.length)),accent,true,b-44,serif);return}
  const z=Math.max(b/im.naturalWidth,h/im.naturalHeight)
  const extra=k=>({dx:Math.max(0,z*k*im.naturalWidth-b),dy:Math.max(0,z*k*im.naturalHeight-h)})
  const paint=(f={x:.5,y:.5,z:1})=>{
    const {dx,dy}=extra(f.z)
    g.fillStyle=cream;g.fillRect(Math.floor(x)-1,Math.floor(y)-1,Math.ceil(b)+3,Math.ceil(h)+3)
    g.save();g.beginPath();g.roundRect(x,y,b,h,14);g.clip()
    g.fillStyle=paper;g.fillRect(x,y,b,h)
    g.drawImage(im,x-dx*f.x,y-dy*f.y,b+dx,h+dy);g.restore()
  }
  areas.push({id,x,y,b,h,extra,paint});paint()
 }
 // All layout positions are in the exported 1080 × 1440 canvas.
 const rule=(y,color='#d6dfd8')=>box(94,y,892,2,color)
 const stamp=(n)=>String(n).padStart(2,'0')
 box(0,0,1080,1440,paper);box(48,50,984,1340,cream,30)
 box(93,95,12,34,accent,5)
 const label=fan?[xsOriginLabel(fan.origin),xsSite(fan),xsAlbumCategory(fan)].filter(Boolean).join('   ·   '):w?xsAlbumHeading(items):xt('年度回顾')
 fitLabel(xt('心上生花')+'   /   '+label,125,124,29,accent,true,717)
 g.textAlign='right'
 write(stamp(index+1)+'   /   '+stamp(w?items.length+1:1),986,124,27,muted)
 g.textAlign='left'
 rule(159)
 if(hero){
  const titleSize=fan?56:58
  const lines=measure(hero.title,titleSize,true,886,serif,2)
  write(hero.title,93,242,titleSize,ink,true,886,serif,2)
  const after=242+(lines.length-1)*Math.round(titleSize*1.42)
  if(fan){
   const author=fanByline(fan)
   const byline=author?xt('作者')+'   '+author:''
   if(byline)write(byline,94,after+57,31,accent,true,875)
   const photoTop=after+(byline?92:39)
   const work=xsAlbumTitle(w.title)
   const bottom=1237
   // Budget for actual wrapped lines before allocating the rest to the photo.
   const blocks=[[xt('内容概述'),fan.summary],[xt('我的点评'),fan.review]].filter(([,v])=>norm(v))
   const ref=xsFanArt(w,fan)
   const file=await fetchArt(ref)?ref:null
   const capacity=Math.floor((bottom-photoTop-(file?320:304)-64*blocks.length)/49)
   let spare=capacity
   for(const a of blocks){
     a[2]=measure(a[1],34,false,873,sans,Math.max(1,capacity)).length
     a[3]=Math.min(a[2],Math.floor(capacity/blocks.length))
     spare-=a[3]
   }
   for(const a of blocks){const more=Math.min(spare,a[2]-a[3]);a[3]+=more;spare-=more}
   let h=bottom-photoTop-blocks.reduce((n,a)=>n+64+a[3]*49,0)
   if(!file&&!blocks.length)h=Math.min(700,h-170)
   if(file)await picture(file,93,photoTop,894,h,xsSite(fan))
   else{
    // Type-only edition for prose; no inherited placeholder photo.
    box(93,photoTop,894,h,paper,14)
    g.save()
    g.beginPath();g.roundRect(93,photoTop,894,h,14);g.clip()
    g.strokeStyle=accent;g.globalAlpha=.16;g.lineWidth=1.6
    for(let i=0;i<20;i++){
     g.beginPath();g.ellipse(975,photoTop+h*.56,115+19*i,h*.54+8*i,-.44,0,Math.PI*2);g.stroke()
    }
    g.restore()
    write(xt('原作'),136,photoTop+64,27,accent,true,600)
    box(136,photoTop+84,58,3,accent)
    const source=work
    const l=measure(source,47,true,808,serif,2).length
    write(source,126,photoTop+h*.54-(l-1)*32,47,ink,true,808,serif,2)
    if(h>=488&&blocks.length)write(w.leads?.filter(Boolean).join(' × '),136,photoTop+h*.54+71+(l-1)*32,30,muted,false,790)
    write(w.englishTitle||xsAlbumCategory(fan),136,photoTop+h-45,29,accent,false,800)
   }
   let y=photoTop+h
   if(!file&&!blocks.length){
    const labels=[[xt('原作角色'),w.leads?.filter(Boolean).join(' × ')],[xt(xsMediaForm(w.medium).writer),w.writer],[xt(xsMediaForm(w.medium).credit),w.originalCredit],[xt('来源'),xsSite(fan)]].filter(a=>a[1])
    for(const [i,[k,v]] of labels.entries()){
      const yy=y+Math.round((bottom-y)*(i+.5)/labels.length)
      fitLabel(k,96,yy,30,accent,true,260);write(v,380,yy,34,ink,true,600)
    }
   }
   for(const [label,text,,n] of blocks){
    const space=64
    const yy=y+50
    box(95,yy-24,6,26,accent,2);write(label,117,yy,26,accent,true)
    write(text,95,yy+51,34,ink,false,873,sans,n)
    y+=space+n*49
   }
  }else{
   const n=items.length,top=after+38
   const gap=n===1?138:n<=3?105:n<=6?77:n<=8?58:47
   const rowTop=1240-gap*n
   const h=rowTop-top-88
   const details=[
    [w.englishTitle,n<=3?41:35,accent,serif,2],
    [w.leads?.filter(Boolean).join(' × '),31,ink,sans,1],
    [[w.writer,w.originalCredit].filter(Boolean).join(' · '),27,muted,sans,1],
    [w.review, n<=3?34:30,ink,sans,n<=3?5:3]
   ].filter(d=>norm(d[0]))
   const wide=details.length===0
   const b=wide?894:Math.round(Math.min(453,h*.76)),tx=93+b+44,tw=985-tx
   await picture(w.cover,93,top,b,h,Array.from(w.title)[0]||'·')
   let pos=top+50
   if(!wide){
     fitLabel(xsAlbumCount(items),tx,pos,31,accent,true,tw)
     box(tx,pos+25,tw,2,'#d7e1d9')
   }
   pos+=79
   for(const [t,size,col,font,limit] of details){
    if(t===w.review&&n<=3&&pos<top+h-95){
     const count=measure(t,size,false,tw,font,limit).length
     pos=Math.max(pos+47,top+h-20-(count-1)*Math.round(size*1.42))
     if(pos<top+h-5)write(xt('原作点评'),tx,pos-52,25,accent,true,tw)
    }
    const step=Math.round(size*1.42)
    const count=Math.min(limit,1+Math.floor((top+h-pos-6)/step))
    if(count<=0)break
    write(t,tx,pos,size,col,font===serif,tw,font,count)
    pos+=measure(t,size,font===serif,tw,font,count).length*step+17
   }
   // A compact index for long lists, two-level entries for small selections.
   const heading=rowTop-24
   fitLabel(xt('推荐清单')+(wide?'   /   '+n:''),94,heading,27,accent,true,536)
   g.textAlign='right';fitLabel(xt('平台   /   类型'),985,heading,25,muted,false,300);g.textAlign='left'
   rule(rowTop-6)
   for(const [i,p] of items.entries()){
    const yy=rowTop+i*gap,rich=n<=3,y=yy+(rich?39:Math.round(gap*.5)+9)
    write(stamp(i+1),95,y,25,accent,true,55)
    const origin=xsOriginLabel(p.origin)
    fitLabel(origin?'['+origin+'] '+p.title:p.title,161,y,rich?36:31,ink,true,576,27)
    g.textAlign='right';fitLabel([xsSite(p),xsAlbumCategory(p)].filter(Boolean).join(' · '),984,y,25,muted,false,235);g.textAlign='left'
    if(rich)write([fanByline(p),xsAlbumRating(p.rating)].filter(Boolean).join('    ·    '),161,y+42,26,muted,false,800)
    if(i<n-1&&n<=6)rule(yy+gap-5,'#e8eae1')
   }
  }
 }else{
  write(year+'  /  '+xt('我的年度收藏'),94,226,60,ink,true,890,serif)
  write(xsWord('精选 {n} 部原作',items.length===1?'1 featured title':'{n} featured titles').replace('{n}',String(items.length)),94,301,31,accent)
  const cols=items.length<=3?1:items.length<=6?2:3,rows=Math.ceil(items.length/cols)
  const cellH=875/rows,cellW=910/cols
  for(const [i,p] of items.entries()){
    const x=94+i%cols*cellW,y=356+Math.floor(i/cols)*cellH
    if(cols===1){
      const size=cellH-30
      const b=rows===1?890:rows===2?345:235,h=rows===1?509:size
      await picture(p.cover,x,y,b,h,p.title[0],p)
      const sx=rows===1?x:x+b+34,sy=rows===1?y+h+80:y+size*.22
      write(p.title,sx,sy,rows===1?47:38,ink,true,rows===1?890:890-b-36,serif,2)
      write(p.englishTitle||p.leads?.filter(Boolean).join(' × '),sx,sy+(rows===1?135:99),27,muted,false,rows===1?880:890-b-36,sans,2)
      write(xsAlbumRating(p.rating),sx,sy+(rows===1?242:185),27,accent,true,420)
    }else{
      const h=cellH-105
      await picture(p.cover,x,y,cellW-22,h,p.title[0],p)
      write(p.title,x,y+h+40,28,ink,true,cellW-22)
      write(xsAlbumRating(p.rating),x,y+h+78,23,accent,false,cellW-22)
    }
  }
 }
 for(let x=95;x<988;x+=21)box(x,1260,10,2,accent)
 write(hero?xsAlbumRating(hero.rating):xt('心上生花'),94,1333,33,accent,true,462)
 if(fan){
   g.textAlign='right'
   write(xsAlbumTitle(w.title),987,1333,29,accent,true,464)
   g.textAlign='left'
 }else{
   const footer=w?xsWord('原作票根    /    {n} 篇',items.length===1?'Ticket   /   1 pick':'Ticket   /   {n} picks').replace('{n}',String(items.length)):xt('年度票根')
   g.textAlign='right';fitLabel(footer,987,1333,29,accent,true,413);g.textAlign='left'
 }
 return {get url(){return c.toDataURL('image/jpeg',.91)},canvas:c,areas,key:hero,missing}
}
async function xsSaveAlbum(view,images){
 const fs=xsFiles,path=xsNodePath
 const base=view.loc.demo?path.join(view.app.vault.adapter.getBasePath(),'..','回顾预览'):path.join(xsOs.homedir(),'Pictures','心上生花')
 await fs.mkdir(base,{recursive:true})
 const dir=await fs.mkdtemp(path.join(base,'票根-'+new Date().toISOString().slice(0,10)+'-'))
 for(const [i,image] of images.entries())await fs.writeFile(path.join(dir,String(i+1).padStart(2,'0')+'.jpg'),Buffer.from(image.url.split(',')[1],'base64'),{flag:'wx'})
 return dir
}
class XSAlbum extends Modal{
 constructor(view,w,initial){super(view.app);this.view=view;this.work=w;this.initial=initial?new Set(initial):null}
 onOpen(){
  const view=this.view,w=this.work,annual=!w,bin=collectionBin(view.data),limit=w?xsAlbumFanLimit:9
  const c=header(this,w?xt('多图分享'):xt('自选作品海报'),xt('仅生成本机图片与正文'))
  this.modalEl.addClass('xf-modal');this.modalEl.addClass('xf-wide')
  const wrap=element(c,'div','xp-album'),left=element(wrap,'div'),right=element(wrap,'div','xp-stage')
  const now=this.posterYear||new Date().getFullYear()
  const year=annual?field(left,xt('回顾年份'),'year','','select'):null
  if(year){const end=Math.max(now,new Date().getFullYear());choices(year,Array.from({length:80},(_,i)=>[end-i,String(end-i)]),now)}
  const heading=element(left,'div','xp-pick-head')
  element(heading,'strong','',w?w.title:xt('我的收藏'))
  const tally=element(heading,'span')
  element(left,'div','xf-help',annual?xt('按你选择的原作生成年度票根，最多 9 部。'):xt('总览在前，单篇按评分排列。'))
  const list=element(left,'div','xp-list')
  const getWork=()=>w&&view.data.works.find(k=>k.id===w.id)
  this.modalEl.addClass('xp-share')
  const sorted=[...bin.live(w)].sort((a,b)=>(b.rating||0)-(a.rating||0))
  const opts=sorted.map((p,i)=>{
    const origin=w&&xsOriginLabel(p.origin)
    const tick=optBox(list,'',this.initial?this.initial.has(p):i<limit)
    const line=element(tick.parentElement,'span','xp-item')
    const name=element(line,'span','xp-name',p.title)
    name.title=p.title
    const source=w?[origin,fanByline(p),xsSite(p)].filter(Boolean).join(' · '):p.englishTitle
    if(source)element(line,'small','',source)
    element(tick.parentElement,'span','xp-score',p.rating?p.rating/2+' ★':xt('未评'))
    tick.onchange=()=>{if(opts.filter(o=>o.tick.checked).length>limit){tick.checked=false;new Notice(xt('最多选择 ')+limit+xt(' 项。'));return}render()}
    return {p,tick}
  })
  const tagRow=element(left,'div','xp-tags')
  const tags=field(tagRow,xt('话题 · 用顿号分隔'),'tags',xt('可编辑，生成文字话题'))
  tags.value=w?(w.shareTags??w.title):xt('年度回顾、我的收藏')
  const normalTags=()=>wordList(tags.value).join('、')
  let savedTags=w?.shareTags,savingTags=false
  const tagState=()=>{
   if(!remember)return
   const same=savedTags===normalTags()
   remember.textContent=xt(same?'已记住':'记住话题')
   remember.title=xt(same?'话题已记住，下次分享会用到。':'记住本作话题')
   remember.disabled=same||savingTags
  }
  const remember=w?button(tagRow,xt('记住话题'),async()=>{
   if(savingTags)return
   const value=normalTags()
   savingTags=true;tagState()
   try{
    await view.ui.ready()
    const d=structuredClone(view.data)
    d.works.find(t=>t.id===w.id).shareTags=value
    await view.applyData(d)
    savedTags=value
    view.ui.reveal(getWork())
    new Notice(xt('话题已记住，下次分享会用到。'))
   }catch{new Notice(xt('未保存，请核对文件。'))}
   finally{savingTags=false;tagState()}
  },'xp-remember'):null
  tagState()
  const links=w?optBox(left,xt('在正文中附原帖链接'),false):null
  const postHead=element(left,'div','xp-compose')
  const caption=element(postHead,'span','',xt('推荐正文'))
  const restore=element(postHead,'div','xp-restore')
  restore.setAttribute('role','status')
  restore.hidden=true
  const undo=button(restore,xt('恢复手写稿和原选项'),()=>{
   if(!draft||busy)return
   for(const opt of opts)opt.tick.checked=draft.items.has(opt.p)
   tags.value=draft.tags
   if(links)links.checked=draft.links
   if(year)year.value=draft.year
   tagState();render();post.focus()
  })
  const post=element(left,'textarea')
  post.dataset.field='post';post.rows=6;post.setAttribute('aria-label',caption.textContent)
  const focus=new Map(),cache=new Map()
  const image=element(right,'canvas','xp-preview');image.width=1080;image.height=1440
  const plainLabel=xt('票根预览')
  const nav=element(right,'div','xp-nav')
  let pages=[],sequence=0,index=0,busy=false
  const prev=button(nav,xt('上一张'),()=>show(index-1),'xs-plain'),count=element(nav,'span'),next=button(nav,xt('下一张'),()=>show(index+1),'xs-plain')
  const frame=element(right,'div','xp-framing')
  const tools=element(frame,'div','xp-crop')
  element(tools,'span','',xt('缩放'))
  const zoom=element(tools,'input');zoom.type='range';zoom.min='1';zoom.max='3';zoom.step='.05';zoom.value='1';zoom.setAttribute('aria-label',xt('图片缩放'))
  const reset=button(tools,xt('重置'),()=>{focus.delete(active);refresh()},'xs-plain')
  element(frame,'div','xf-help',xt('拖动图中照片调整取景，仅影响本次分享。'))
  const cropState=available=>{
   reset.disabled=zoom.disabled=!available
   frame.classList.toggle('xp-unavailable',!available)
   image.classList.toggle('has-photo',available)
   image.setAttribute('aria-label',available?xt('票根预览，可拖动图片调整取景'):plainLabel)
  }
  const note=element(c,'div','xp-check')
  note.setAttribute('role','status')
  const actions=element(c,'div','xs-actions')
  button(actions,xt('完成'),()=>this.close(),'xs-plain')
  const copy=button(actions,xt('复制正文'),async()=>{try{await navigator.clipboard.writeText(post.value);new Notice(xt('已复制正文。'))}catch{new Notice(xt('复制失败，请手动选择正文。'))}})
  const save=button(actions,xt('保存图片'),async()=>{
   if(!pages.length||busy)return
   save.disabled=busy=true;left.inert=right.inert=true
   try{
    const path=await xsSaveAlbum(view,pages)
    note.textContent=xt('已保存 ')+pages.length+xt(' 张 · ')+path
    folder.hidden=false;folder.onclick=()=>xsElectron.shell.openPath(path)
   }catch{note.textContent=xt('保存失败，请检查图片目录和磁盘空间。')}
   finally{save.disabled=busy=false;left.inert=right.inert=false}
  },'mod-cta')
  const folder=button(actions,xt('打开文件夹'),()=>{});folder.hidden=true
  let drag=null,active=null
  const clamp=(n,max=1)=>Math.min(max,Math.max(0,n))
  const refresh=()=>{
    const page=pages[index]
    if(!page)return
    const g=image.getContext('2d')
    for(const obj of page.areas){
     const f=focus.get(obj.id)||{x:.5,y:.5,z:1}
     obj.paint(f)
    }
    g.drawImage(page.canvas,0,0)
    const area=page.areas.find(x=>x.id===active)||page.areas[0]
    active=area?.id
    const f=focus.get(active)
    zoom.value=String(f?.z||1)
    cropState(!!area)
  }
  const show=n=>{
    index=clamp(n,Math.max(0,pages.length-1))
    drag=null
    if(pages.length)refresh()
    else{
      const ctx=image.getContext('2d')
      ctx.clearRect(0,0,1080,1440)
      active=null;cropState(false)
      save.textContent=xt('保存图片')
    }
    count.textContent=pages.length?(index+1)+' / '+pages.length:'—'
    prev.disabled=!index;next.disabled=index>=pages.length-1
  }
  const spot=()=>{
    if(!focus.has(active))focus.set(active,{x:.5,y:.5,z:1})
    return focus.get(active)
  }
  image.onpointerdown=e=>{
    if(e.button!==0||busy)return
    const r=image.getBoundingClientRect(),k=1080/r.width
    const px=(e.clientX-r.left)*k,py=(e.clientY-r.top)*k
    const area=pages[index]?.areas.find(a=>px>=a.x&&px<=a.x+a.b&&py>=a.y&&py<=a.y+a.h)
    if(!area)return
    active=area.id
    const f=spot()
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,k,area,f:{...f}}
    image.setPointerCapture(e.pointerId);e.preventDefault();refresh()
  }
  image.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId||busy)return
    const {x,y,k,f,area}=drag,cur=spot()
    const {dx,dy}=area.extra(f.z)
    if(dx>.01)cur.x=clamp(f.x-(e.clientX-x)*k/dx)
    if(dy>.01)cur.y=clamp(f.y-(e.clientY-y)*k/dy)
    refresh()
  }
  image.onlostpointercapture=image.onpointerup=image.onpointercancel=()=>{drag=null}
  zoom.oninput=()=>{if(active!=null){spot().z=Number(zoom.value);refresh()}}
  const picked=()=>opts.filter(o=>o.tick.checked).map(o=>o.p)
  // One manual draft per open dialog. Keep the exact selection with it, including link consent.
  let draft=null,generated=''
  post.oninput=()=>{
   draft=post.value===generated?null:{body:post.value,items:new Set(picked()),tags:tags.value,links:links?.checked,year:year?.value}
   restore.hidden=true
   post.title=draft?xt('手写稿仅保留在本窗口。'):''
  }
  const text=()=>{
   const items=picked()
   const same=draft&&draft.tags===tags.value&&draft.links===links?.checked&&draft.year===year?.value&&
     draft.items.size===items.length&&items.every(item=>draft.items.has(item))
   generated=items.length?xsPostText(w,items,year?.value,links?.checked,tags.value):''
   post.value=same?draft.body:generated
   post.readOnly=!items.length
   post.title=same?xt('手写稿仅保留在本窗口。'):''
   restore.hidden=!draft||!!same
   if(!restore.hidden){
    undo.textContent=xt(draft.links&&!links?.checked?'恢复手写稿和选项（含原帖链接）':'恢复手写稿和原选项')
    undo.title=xt('已按新选项更新正文')+' · '+xt('手写稿仅保留在本窗口。')
   }
  }
  tags.oninput=()=>{tagState();text()}
  if(links)links.onchange=text
  if(year)year.onchange=()=>render()
  const render=async()=>{
   const token=++sequence,items=picked()
   tally.textContent=xt('已选')+' '+items.length+' / '+limit
   text();save.disabled=true;folder.hidden=true
   copy.disabled=!items.length
   if(!items.length){pages=[];show(0);note.textContent=annual?xt('请先选原作。'):xsHasOfficial(sorted)?xsWord('请先选择要分享的作品。','Select a work to share.'):xt('请先选择要分享的衍生作品。');post.value='';return}
   const total=annual?1:items.length+1,ready=[]
   note.textContent=xt('正在生成票根…')
   try{
    for(let i=0;i<total;i++){
     const page=await xsPoster(view,w,items,year?.value,i,cache)
     if(token!==sequence||this.closed)return
     ready.push(page)
    }
    const previous=pages[index]?.key
    pages=ready
    for(const page of pages)for(const obj of page.areas)obj.paint(focus.get(obj.id))
    const same=pages.findIndex(p=>p.key===previous)
    show(same<0?index:same)
    note.textContent=pages.some(p=>p.missing)?xt('部分封面无法加载，已用文字占位。'):xt('图片会节选长文，正文保留全文。')
    save.disabled=false;save.textContent=xt('保存 ')+pages.length+xt(' 张图片')
   }catch{if(token===sequence)note.textContent=xt('生成失败，请检查封面。')}
  }
  show(0);render()
 }
 onClose(){this.closed=true;this.contentEl.empty()}
}

export { XSAlbum, xsAlbumFanLimit, xsPhotoBytes }
