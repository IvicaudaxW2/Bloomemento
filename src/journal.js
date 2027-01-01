import { Modal, element, button } from './legacy.js'
import { xsLang, xt } from './locale.js'
import { XSYearbook, xsYearData, xsYearOrigins } from './yearbook.js'
import { xsOriginLabel } from './origin.js'
import { bmChronicle } from './memories.js'
import { xsFace } from './binding.js'
import { xsFanArt, xsSiteLabel } from './authors.js'
import { XSAlbum } from './album.js'

// All stories derive from dated, live works. No read history, tracking or extra requests.
class BMJournal extends Modal{
 constructor(view,year){super(view.app);this.view=view;this.year=year}
 onOpen(){
  const view=this.view,root=this.contentEl,doc=root.ownerDocument
  this.modalEl.addClass('bj-modal')
  const cn=xsLang.startsWith('zh'),t=(zh,en)=>cn?zh:en
  const add=element,div=(p,c,s)=>add(p,'div',c,s),btn=(p,s,fn,c='')=>button(p,s,fn,c)
  const pressed=(b,yes)=>b.setAttribute('aria-pressed',String(yes))
  const num=n=>n+t(' 件',' works'),title=w=>cn?'《'+w.title+'》':w.title
  const date=d=>d.toLocaleDateString(cn?'zh-CN':'en-US',{month:'short',day:'numeric'})
  const size=rr=>new Set(rr.map(r=>r.w)).size
  const authors=rr=>new Set(rr.flatMap(r=>r.credits.map(c=>c.id))).size
  const credit=r=>r.credits.map(a=>a.name).join('、')||t('未署名','Uncredited')
  const byline=r=>[xsOriginLabel(r.p.origin),credit(r)].filter(Boolean).join(' · ')
  const image=(p,file,cls='',fallback='')=>{
   const url=file?view.sourceFor?.(file):''
   if(!url)return add(p,'span','bj-blank',fallback||t('暂无封面','No cover'))
   const im=add(p,'img',cls);im.alt='';im.referrerPolicy='no-referrer';im.loading='lazy'
   im.onerror=()=>{const n=doc.createElement('span');n.className='bj-blank';n.textContent=fallback||t('暂无封面','No cover');im.replaceWith(n)}
   im.src=url;return im
  }
  const cover=(p,r)=>image(p,xsFanArt(r.w,r.p),'',xsSiteLabel(r.site))
  const top=add(root,'header','bj-header'),year=add(top,'select','bj-select')
  year.setAttribute('aria-label',xt('回顾年份'))
  const now=new Date().getFullYear(),initial=xsYearData(view.data,now)
  const requested=this.year||initial.years.find(y=>xsYearData(view.data,y).rows.length)||now
  for(const y of new Set([...initial.years,requested]))add(year,'option','',y+' '+xt('年度回顾')).value=String(y)
  year.value=String(requested)
  const tabs=div(top,'bj-tabs'),body=add(root,'section','bj-body'),foot=add(root,'footer','bj-footer')
  const note=add(foot,'small','bj-note'),actions=div(foot,'bj-actions')
  btn(actions,t('图表与点评','Charts & reviews'),()=>{const old=new XSYearbook(view);old.initialYear=+year.value;old.open()})
  btn(actions,t('做海报','Poster'),()=>{const poster=new XSAlbum(view);poster.posterYear=+year.value;poster.open()})
  const back=btn(actions,t('上一章','Back'),()=>show(page-1))
  const next=btn(actions,'',()=>page===chapters.length-1?this.close():show(page+1),'bj-main')
  let s,m,chapters,page=0,book,offset=0,format='',fav=0,mode,day,month,time,part=0,detail=false
  const intro=(h,p)=>{add(body,'h2','bj-title',h);if(p)add(body,'p','bj-sub',p)}
  const pill=(parent,text,current,fn)=>{const b=btn(parent,text,fn,'bj-pill');pressed(b,current);return b}
  const paging=(parent,from,total,limit,change)=>{
   if(total<=limit)return
   const bar=div(parent,'bj-paging')
   btn(bar,'‹',()=>change(from-limit)).disabled=from===0
   add(bar,'span','', (from+1)+' – '+Math.min(from+limit,total)+' / '+total)
   btn(bar,'›',()=>change(from+limit)).disabled=from+limit>=total
  }
  const entries=(p,rr)=>{
   const list=div(p,'bj-list')
   for(const r of rr){
    const row=div(list,'bj-entry')
    cover(row,r)
    const text=div(row,'')
    add(text,'strong','',r.p.title||xt(r.p.category||'其他'))
    add(text,'small','',[r.w.title,byline(r),xsSiteLabel(r.site),date(r.d),r.p.rating?'★ '+r.p.rating/2:''].filter(Boolean).join(' · '))
    if(r.p.review?.trim())add(text,'p','',r.p.review)
   }
  }
  const inspect=(name,rr)=>{
   detail=true;this.observe?.disconnect();body.replaceChildren();body.classList.toggle('bj-night-page',false)
   btn(body,'‹ '+chapters[page][0],()=>show(page),'bj-return')
   intro(name,num(rr.length));entries(body,rr);root.scrollTop=0
  }
  const meet=w=>{book=w;offset=0;show(chapters.findIndex(c=>c[1]===meeting))}
  function originals(){
   const [w,rr]=m.ranked(m.books)[0]
   const tied=m.ranked(m.books).filter(([,a])=>a.length===rr.length)
   const origins=xsYearOrigins(s.rows)
   const totals=origins?t(m.books.size+' 部原作，'+num(s.rows.length)+'作品',m.books.size+(m.books.size===1?' original':' originals')+' · '+s.rows.length+(s.rows.length===1?' work':' works')):t(m.books.size+' 部原作，'+num(s.rows.length)+'衍生作品',m.books.size+' originals · '+s.rows.length+' fanworks')
   intro(totals,(origins?origins+t('。',' · '):'')+
    (tied.length===1?t('其中 '+Math.round(100*rr.length/s.rows.length)+'% 来自'+title(w)+'。',Math.round(100*rr.length/s.rows.length)+'% from '+w.title+'. '):'')+t('点封面，看看因为它遇见了谁。','Pick a cover to meet the creators.'))
   const grid=div(body,'bj-posters')
   for(const [w,items] of m.ranked(m.books)){
    const card=btn(grid,'',()=>meet(w))
    image(card,w.cover);add(card,'strong','',w.title);add(card,'em','',num(items.length))
   }
  }
  const meeting=()=>{
   const rr=m.books.get(book),people=[...m.authors.values()].map(a=>({...a,rows:a.rows.filter(r=>r.w===book)})).filter(a=>a.rows.length).sort((a,b)=>b.rows.length-a.rows.length)
   const stars=rr.filter(r=>r.p.rating===10).length
   const origins=xsYearOrigins(rr)
   const summary=t('收藏了 '+num(rr.length)+(origins?'作品':'衍生作品')+'，遇见 '+people.length+' 位署名创作者。'+(stars?'其中 '+num(stars)+'，我给了满星。':''),rr.length+' works · '+people.length+' credited creators'+(stars?' · '+stars+' five-star picks':''))
   intro(t('因'+title(book)+'相遇',book.title),summary+(origins?t(' ',' · ')+origins:''))
   const panel=div(body,'bj-connect'),poster=div(panel,'bj-ticket cv-app')
   const host=div(div(div(div(poster,'cv-page'),'cv-library'),'cv-books'),'cv-movie')
   const im=image(host,book.cover,'bm-img')
   const side=div(panel,'bj-people'),anchors=[]
   const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg')
   svg.classList.add('bj-path');panel.append(svg)
   const draw=()=>{
    if(!panel.isConnected||!anchors.length)return
    const a=panel.getBoundingClientRect(),b=host.querySelector('.bm-object')?.getBoundingClientRect()
    if(!b||!b.width)return
    const x=b.right-a.left-4,y=b.top+b.height*.68-a.top,end=anchors[0].getBoundingClientRect().left-a.left-12
    if(end<=x)return
    svg.replaceChildren()
    const mid=x+(end-x)*.34,cy=y-16
    const path=(d,c,fill='none')=>{
     const n=doc.createElementNS(svg.namespaceURI,'path')
     n.setAttribute('d',d);n.setAttribute('stroke',c);n.setAttribute('stroke-width','1.45');n.setAttribute('fill',fill);svg.append(n)
    }
    path('M'+x+' '+y+' Q'+(mid-20)+' '+y+' '+mid+' '+cy+' c-32 -19 -15 -40 -3 -20 c8 -21 29 -12 3 20','#bc5d55')
    anchors.forEach((row,i)=>{
     const r=row.getBoundingClientRect(),ty=r.top-a.top+r.height/2,c=['#bf5c59','#78977c','#ad8249','#907ba4','#547e82'][i]
     path('M'+mid+' '+cy+' C'+(mid+(end-mid)*.38)+' '+cy+' '+(end-(end-mid)*.41)+' '+ty+' '+end+' '+ty,c)
     path('M'+end+' '+(ty+5)+' c-13 -10 -3 -14 0 -9 c4 -5 12 0 0 9',c,c)
    })
   }
   for(const a of people.slice(offset,offset+5)){
    const row=btn(side,'',()=>inspect(a.name,a.rows),'bj-person');anchors.push(row)
    add(row,'strong','',a.name);add(row,'small','',xsSiteLabel(a.site));add(row,'i');add(row,'em','',num(a.rows.length)+'  ›')
   }
   const missing=rr.filter(r=>!r.credits.length)
   if(missing.length)btn(side,t('匿名或未署名','Uncredited')+' · '+missing.length,()=>inspect(book.title,missing),'bj-return')
   paging(side,offset,people.length,5,n=>{offset=n;show(page)})
   xsFace(host,book,im,view.data.works.indexOf(book),view,undefined,draw)
   this.observe=new doc.defaultView.ResizeObserver(draw)
   this.observe.observe(panel);this.observe.observe(host.querySelector('.bm-object'))
   const tabs=div(body,'bj-strip')
   for(const [w,items] of m.ranked(m.books)){
    const b=btn(tabs,'',()=>meet(w));pressed(b,w===book);image(b,w.cover)
    const name=add(b,'span','',w.title);add(name,'small','',num(items.length))
    if(w===book)tabs.scrollLeft=b.offsetLeft-tabs.offsetLeft
   }
  }

  const peakDay=()=>m.ranked(m.days)[0][0]
  const lateRows=()=>m.rows.filter(r=>r.time&&r.d.getHours()<5)
  function timeline(){
   const late=lateRows(),modes=div(body,'bj-modes')
   const choose=(key,label)=>pill(modes,label,mode===key,()=>{mode=key;show(page)})
   if(late.length)choose('night',t('深夜拾遗','After midnight'))
   choose('day',t('当天时间线','By time'));choose('calendar',t('全年月历','Calendar'))
   if(mode==='night')night(late)
   else if(mode==='calendar')calendar()
   else daily()
   const lines=[]
   if(m.peak){
    const [month,rr]=m.peak
    lines.push([t('收藏最多的月份','Busiest month'),t((month+1)+' 月存入 '+num(rr.length)+'，来自 '+size(rr)+' 部原作。',rr[0].d.toLocaleString('en',{month:'long'})+' · '+num(rr.length)),rr])
   }
   if(m.streak){
    const {w,first,last,length}=m.streak
    const rr=m.books.get(w).filter(r=>r.ord>=first.ord&&r.ord<=last.ord)
    lines.push([t('最长连续收藏','Longest streak'),date(first.d)+' – '+date(last.d)+t('，连续 '+length+' 天收藏了'+title(w)+(xsYearOrigins(rr)?'的相关作品。':'的衍生作品。'),' · '+length+' days with '+w.title),rr])
   }
   if(m.returning){
    const {w,first,last,gap}=m.returning
    lines.push([t('又回到了这个坑','Back again'),date(first.d)+' → '+date(last.d)+t('，中间隔了 '+gap+' 天，再次收藏了'+title(w)+'的作品。',' · '+gap+' days away from '+w.title),m.books.get(w).filter(r=>[first.ord,last.ord].includes(r.ord))])
   }
   if(m.allYear.length){
    const a=m.allYear
    lines.push([t('从年初到年末','January to December'),t('1 月和 12 月，都收藏了 ','In both months: ')+a.map(x=>x.name+' · '+xsSiteLabel(x.site)).join('、')+t(' 的作品。',''),[...new Set(a.flatMap(x=>x.rows))]])
   }
   for(const {a,first,second} of m.across){
    lines.push([t('在另一部原作里重逢','Across originals'),t(date(first.d)+' 在'+title(first.w)+'收藏了 '+a.name+' 的作品，'+date(second.d)+' 又在'+title(second.w)+'遇见了这位创作者。',a.name+' · '+date(first.d)+' '+first.w.title+' → '+date(second.d)+' '+second.w.title),a.rows])
   }
   if(lines.length){
    const section=div(body,'bj-insights')
    for(const [name,text,rows] of lines){
     const link=btn(section,'',()=>inspect(name,rows))
     add(link,'strong','',name+' ›');add(link,'span','',text)
    }
   }
  }
  function selectTime(r){
   day=r.ord;month=r.month;time=r.time;mode='day';part=0;show(page)
  }
  function night(late){
   const last=late.at(-1),batch=late.filter(r=>r.ord===last.ord),first=batch[0]
   const groups=m.group(batch,r=>r.time)
   const latest=groups.get(last.time)
   const nightTitle=latest.length>1?t('一同存下了 '+num(latest.length),num(latest.length)+' saved together'):t('存下了'+(last.p.title?title(last.p):'一件作品'),'Saved '+(last.p.title||xsSiteLabel(last.site)))
   intro((cn?'凌晨 '+Number(last.time.slice(0,2))+' 点 '+last.time.slice(3)+' 分':last.time)+' · '+nightTitle,date(last.d)+t('，这天凌晨存下了 '+num(batch.length)+'作品，来自 '+size(batch)+' 部原作。',' · '+num(batch.length)+' across '+size(batch)+' originals.'))
   body.classList.toggle('bj-night-page',true)
   const pair=div(body,'bj-pair')
   if(groups.size>1)pair.classList.add('bj-linked')
   for(const r of groups.size>1?[first,last]:[last]){
    const rr=groups.get(r.time),b=btn(pair,'',()=>selectTime(r))
    cover(b,r)
    const info=div(b,'');add(info,'em','',r.time);add(info,'strong','',rr.length>1?num(rr.length)+' · '+[...new Set(rr.map(x=>xsSiteLabel(x.site)))].join(' / '):r.p.title||xt(r.p.category))
    add(info,'small','',rr.length>1?size(rr)+t(' 部原作',' originals'):byline(r)+' · '+xsSiteLabel(r.site))
    if(size(rr)===1)add(info,'small','',title(r.w))
   }
   const b=m.ranked(new Map([...m.group(batch,r=>r.w)].map(([w,items])=>[w,[...m.group(items,r=>r.time).values()]])))
   const story=div(body,'bj-night')
   if(b[0][1].length>1){
    const [w,times]=b[0],thread=div(story,'')
    add(thread,'h3','',t('这一晚，熟悉的名字','A familiar title'))
    add(thread,'p','',t('在 '+groups.size+' 个存入时刻里，'+title(w)+'出现了 '+times.length+' 次。',w.title+' · '+times.length+' of '+groups.size+' saved moments.'))
    const rail=div(thread,'bj-rail')
    for(const group of times)btn(rail,group[0].time,()=>selectTime(group[0]))
   }
   const novels=batch.filter(r=>r.p.category==='小说')
   if(novels.length){
    const reading=div(story,'')
    add(reading,'h3','',t('凌晨存下的 '+novels.length+' 篇小说',novels.length+' stories after midnight'))
    if(novels.length>1&&size(novels)===1)add(reading,'p','',t('都来自','All from ')+title(novels[0].w))
    for(const r of novels)btn(reading,(r.p.title||xsSiteLabel(r.site))+' · '+byline(r)+' ›',()=>inspect(r.p.title,[r]),'bj-return')
   }
  }
  function daily(){
   const rows=m.days.get(day),groups=m.group(rows,r=>r.time)
   if(!groups.has(time)){time=m.ranked(groups)[0][0];part=0}
   const selected=groups.get(time),max=m.ranked(groups)[0][1].length
   intro(date(rows[0].d)+' · '+num(rows.length),t(size(rows)+' 部原作串起了 '+authors(rows)+' 位署名创作者。',size(rows)+' originals · '+authors(rows)+' creators'))
   const layout=div(body,'bj-day'),axis=div(layout,'bj-axis')
   for(const [key,rr] of groups){
    const row=btn(axis,'',()=>selectTime(rr[0]))
    pressed(row,key===time)
    add(row,'time','',key||t('未知','N/A'))
    add(row,'span','',[...new Set(rr.map(r=>xsSiteLabel(r.site)))].join(' / '))
    const bar=add(row,'i');bar.style.setProperty('--bj-volume',rr.length/max*100+'%')
    add(row,'span','',num(rr.length))
    if(key===time)axis.scrollTop=row.offsetTop-axis.offsetTop-70
   }
   const right=div(layout,'bj-moment')
   add(right,'h3','',[time,num(selected.length),size(selected)+t(' 部原作',' originals'),authors(selected)+t(' 位创作者',' creators')].filter(Boolean).join(' · '))
   const shots=div(right,'bj-shots')
   for(const r of selected.slice(part,part+6)){
    const card=btn(shots,'',()=>inspect(r.w.title,[r]));cover(card,r)
    add(card,'strong','',byline(r));card.title=r.p.title||r.w.title
   }
   paging(right,part,selected.length,6,n=>{part=n;show(page)})
  }
  function calendar(){
   intro(t('这一年，有 '+m.days.size+' 天存入了作品',m.days.size+' days with saves'))
   const bars=div(body,'bj-months'),max=Math.max(...s.months.map(a=>a.length))
   s.months.forEach((items,i)=>{
    const b=btn(bars,'',()=>{month=i;show(page)})
    pressed(b,i===month)
    const col=div(b,'');col.style.setProperty('--bj-volume',78*items.length/max+'%')
    add(col,'em','',items.length);add(b,'span','',cn?(i+1)+' 月':new Date(2020,i,1).toLocaleString('en',{month:'short'}))
   })
   const rows=m.rows.filter(r=>r.month===month)
   const pane=div(body,'bj-calendar'),grid=div(pane,'bj-week')
   for(const k of (cn?[...'一二三四五六日']:['Mo','Tu','We','Th','Fr','Sa','Su']))add(grid,'span','',k)
   const y=+year.value,dates=m.group(rows,r=>r.day)
   for(let j=1;j<=new Date(y,month+1,0).getDate();j++){
    const rr=dates.get(j),b=btn(grid,String(j),()=>selectTime(m.ranked(m.group(rr,r=>r.time))[0][1][0]))
    if(j===1)b.style.setProperty('grid-column',String((new Date(y,month,1).getDay()+6)%7+1))
    b.disabled=!rr
    if(rr)add(b,'small','',String(rr.length))
   }
   const desc=div(pane,'')
   add(desc,'h3','',rows.length?num(rows.length):t('这个月没有存入记录','No saves this month'))
   if(rows.length){
    const [w,rr]=m.ranked(m.group(rows,r=>r.w))[0]
    add(desc,'p','',dates.size+t(' 天有记录，来自 ',' days · ')+authors(rows)+t(' 位创作者。',' creators'))
    btn(desc,title(w)+' · '+num(rr.length)+' ›',()=>inspect(w.title,rr),'bj-return')
   }
  }

  function tastes(){
   const formats=m.ranked(m.group(m.rows,r=>r.p.category||t('其他','Other'))),[key,rr]=formats.find(([k])=>k===format)||formats[0]
   intro(xt(key)+' · '+num(rr.length),t('占今年收藏的 '+Math.round(rr.length*100/m.rows.length)+'%。选择类型，看看它们来自哪里。',Math.round(rr.length*100/m.rows.length)+'% of your collection. Select a format to see sources.'))
   const wrap=div(body,'bj-wall'),grid=div(wrap,'bj-grid'),legend=div(wrap,'bj-legend')
   for(const [k,items] of [['',m.rows],...formats])pill(legend,(k?xt(k):t('全部','All'))+' · '+items.length,format===k,()=>{format=k;show(page)})
   const rows=format?formats.find(([k])=>k===format)[1]:formats.flatMap(([,items])=>items)
   for(const r of rows){
    const b=btn(grid,'',()=>inspect(r.w.title,[r]))
    b.title=byline(r)+' · '+r.p.title;b.setAttribute('aria-label',b.title);cover(b,r)
   }
   div(body,'bj-source',m.ranked(m.group(rows,r=>r.site)).map(([k,rs])=>xsSiteLabel(k)+' × '+rs.length).join('　'))
  }
  function again(){
   const repeat=[...m.authors.values()].filter(a=>a.rows.length>1).sort((a,b)=>b.rows.length-a.rows.length)
   intro(t('翻开收藏夹，又看到了这些名字','Familiar names'),t(m.authors.size+' 位创作者中，有 '+repeat.length+' 位让我收藏了不止一件作品，合计 '+num(new Set(repeat.flatMap(a=>a.rows)).size)+'。',repeat.length+' of '+m.authors.size+' creators appeared more than once.'))
   const grid=div(body,'bj-again')
   for(const a of repeat){
    const b=btn(grid,'',()=>inspect(a.name,a.rows)),stack=div(b,'bj-bundle')
    for(const r of a.rows.slice(0,3))cover(stack,r)
    const info=div(b,'');add(info,'strong','',a.name);add(info,'small','',xsSiteLabel(a.site)+' · '+num(a.rows.length))
   }
  }
  function favorite(){
   const rated=m.rows.filter(r=>r.p.rating),stars=rated.filter(r=>r.p.rating===10)
   const picks=stars.length?stars:m.rows.filter(r=>r.p.review?.trim())
   const r=picks[fav]
   const label=stars.length?t(stars.length+' 件满星作品',stars.length+' five-star picks'):t('写给作品的话','My reviews')
   intro(label+(stars.length>1&&size(stars)===1?t('，都来自',' · ')+title(r.w):''),t('已评分 '+num(rated.length)+'，另有 '+num(m.rows.length-rated.length)+'未评分。',rated.length+' rated · '+(m.rows.length-rated.length)+' unrated'))
   const layout=div(body,'bj-favorite')
   cover(layout,r)
   const info=div(layout,'')
   if(stars.length)add(info,'span','bj-gold','★★★★★')
   add(info,'h3','',r.p.title||r.w.title)
   add(info,'p','',byline(r)+' · '+xsSiteLabel(r.site)+' · '+r.w.title)
   if(r.p.review?.trim())add(info,'blockquote','',r.p.review)
   const strip=div(info,'bj-thumbnails')
   picks.forEach((v,i)=>{
    const b=btn(strip,'',()=>{fav=i;show(page)})
    b.setAttribute('aria-label',(i+1)+' · '+v.p.title);pressed(b,fav===i);cover(b,v)
    if(i===fav)strip.scrollLeft=b.offsetLeft-strip.offsetLeft
   })
  }
  const show=n=>{
   this.observe?.disconnect()
   detail=false;page=n;body.replaceChildren();body.classList.toggle('bj-night-page',false);root.scrollTop=0
   for(const [i,b] of [...tabs.children].entries())pressed(b,i===page)
   back.hidden=!page
   next.textContent=n===chapters.length-1?t('回到收藏','Close'):chapters[n+1][0]+' ›'
   note.textContent=t('按本地存入时间统计，含批量导入。'+(s.unknown?s.unknown+' 件缺少日期。':''),'Local save dates include imports. '+s.unknown+' undated items excluded.')
   if(!m.rows.length)intro(t('这一年还没有带日期的作品','No dated works this year'),t('切换年份，或自选作品做海报。','Try another year or make a poster.'))
   else chapters[n][1]()
  }

  const refresh=()=>{
   s=xsYearData(view.data,+year.value);m=bmChronicle(s)
   book=m.ranked(m.books)[0]?.[0];offset=fav=part=0;format='';time=null
   day=m.rows.length?peakDay():null;month=m.days.get(day)?.[0].month??0
   mode=lateRows().length?'night':m.days.size>1?'calendar':'day'
   chapters=[[t('原作','Titles'),originals]]
   if(m.rows.length){
    chapters.push([t('时间线','Timeline'),timeline],[t('相遇','Creators'),meeting],[t('偏爱','Formats'),tastes])
    if([...m.authors.values()].some(a=>a.rows.length>1))chapters.push([t('再遇','Returns'),again])
    if(s.stars.length||s.reviews.length)chapters.push([s.stars.length?t('满星','Stars'):t('点评','Reviews'),favorite])
   }
   tabs.replaceChildren()
   chapters.forEach(([label],i)=>btn(tabs,label,()=>show(i),'bj-tab'))
   show(0)
  }
  year.onchange=refresh
  root.onkeydown=e=>{
   if(e.target.tagName==='SELECT'||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
   if(e.key==='Escape'&&detail){e.preventDefault();e.stopPropagation();show(page)}
   if(e.key==='ArrowRight'&&page+1<chapters.length)show(page+1)
   if(e.key==='ArrowLeft'&&page>0)show(page-1)
  }
  refresh()
 }
 onClose(){this.observe?.disconnect();this.contentEl.onkeydown=null;this.contentEl.empty()}
}
export { BMJournal }
