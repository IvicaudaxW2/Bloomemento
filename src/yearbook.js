import { Modal, button, element, header } from './legacy.js'
import { xsLang, xt } from './locale.js'
import { collectionBin } from './collection-bin.js'
import { fanCredits, fanSite, xsSiteLabel } from './authors.js'
import { XSAlbum } from './album.js'
import { xsFormatName } from './medium.js'
import { xsWord } from './manage.js'
import { xsOriginLabel, xsHasOfficial } from './origin.js'
// Interaction references only. Douban Blog, https://blog.douban.com/?p=2630
// Spotify Wrapped, https://newsroom.spotify.com/2025-12-03/wrapped-clubs-overview/
// All metrics use this vault's live collection. An import date is not a reading or viewing date.
function xsYearOrigins(rows){
 const cards=rows.map(r=>r.p)
 if(!xsHasOfficial(cards))return ''
 return ['extra','official'].map(kind=>{
  const count=cards.filter(p=>p.origin===kind).length
  return count?xsOriginLabel(kind)+' × '+count:''
 }).filter(Boolean).join(' · ')
}
function xsYearData(data,year){
 const bin=collectionBin(data),years=new Set([year]),rows=[]
 let unknown=0,newTitles=0
 const dateOf=v=>{
  if(typeof v!=='string'||!/^\d{4}-\d\d-\d\d/.test(v))return null
  const day=new Date(v.slice(0,10)+'T12:00:00Z')
  if(!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==v.slice(0,10))return null
  const d=new Date(v.length===10?v+'T12:00:00':v)
  if(!Number.isFinite(d.getTime()))return null
  years.add(d.getFullYear());return d
 }
 for(const w of bin.live()){
  if(dateOf(w.addedAt)?.getFullYear()===year)newTitles++
  for(const p of bin.live(w)){
   const d=dateOf(p.addedAt)
   if(!d){unknown++;continue}
   if(d.getFullYear()===year)rows.push({w,p,d})
  }
 }
 rows.sort((a,b)=>a.d-b.d)
 const months=Array.from({length:12},()=>[]),works=new Map(),artists=new Map(),days=new Map(),formats=new Map(),sites=new Map()
 const add=(m,key,label,extra='')=>{
  if(!m.has(key))m.set(key,{label,extra,n:0})
  m.get(key).n++
 }
 for(const r of rows){
  const {w,p,d}=r
  months[d.getMonth()].push(r)
  add(days,d.toDateString(),d)
  add(works,w.id,w.title,xsFormatName(w))
  add(formats,p.category||'其他',xt(p.category||'其他'))
  add(sites,fanSite(p),xsSiteLabel(fanSite(p)))
  for(const a of fanCredits(p))if(!a.missing&&!a.anonymous&&!/^(anonymous|匿名|佚名|待补署名)$/i.test(a.name))add(artists,a.id,a.name,xsSiteLabel(a.site))
 }
 const top=m=>[...m.values()].sort((a,b)=>b.n-a.n)
 return {years:[...years].sort((a,b)=>b-a),newTitles,unknown,rows,months,works:top(works),artists:top(artists),days:top(days),formats:top(formats),sites:top(sites),reviews:rows.filter(r=>r.p.review?.trim()),stars:rows.filter(r=>r.p.rating===10)}
}
class XSYearbook extends Modal{
 constructor(view){super(view.app);this.view=view}
 onOpen(){
  const zh=(simple,traditional)=>xsLang==='zh-TW'?traditional:simple
  const view=this.view,cn=xsLang.startsWith('zh'),say=(zh,en)=>cn?zh:en
  this.modalEl.addClass('xf-modal');this.modalEl.addClass('bm-year')
  const root=header(this,xt('年度回顾'),'Bloomemento')
  const bar=element(root,'div','by-bar'),year=element(bar,'select')
  year.setAttribute('aria-label',xt('回顾年份'))
  const now=this.initialYear||new Date().getFullYear()
  let s=xsYearData(view.data,now),page=0
  for(const y of s.years)element(year,'option','',String(y)).value=String(y)
  year.value=String(now)
  const tabs=element(bar,'div','by-tabs')
  const chapter=[say('花期','Months'),say(zh('偏爱','偏愛'),'Favorites'),say('相遇','Creators'),say(zh('留声','留聲'),'Reviews')]
  const choices=chapter.map((name,i)=>button(tabs,name,()=>show(i),'by-tab'))
  const body=element(root,'section','by-body')
  body.setAttribute('aria-live','polite')
  const note=element(root,'small','by-foot')
  const foot=element(root,'footer','by-bar')
  button(foot,say(zh('自选作品做海报','自選作品製作海報'),'Make a custom poster'),()=>{const poster=new XSAlbum(view);poster.posterYear=Number(year.value);poster.open()},'xs-plain')
  const next=button(foot,'',()=>show((page+1)%chapter.length),'mod-cta')
  const date=d=>d.toLocaleDateString(cn?'zh-CN':'en-US',{month:'short',day:'numeric'})
  const month=i=>cn?(i+1)+' 月':new Date(2020,i,1).toLocaleDateString('en-US',{month:'short'})
  function show(i){
   page=i
   choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
   body.replaceChildren()
   const n=s.rows.length,origins=xsYearOrigins(s.rows)
   next.textContent=i===3?say(zh('回到开头','回到開頭'),'Start over'):chapter[i+1]+' →'
   note.textContent=say(zh('按本地存入时间统计，含批量导入。未计入回收站和 ','按本機存入時間統計，含批次匯入。未計入資源回收筒和 ')+s.unknown+zh(' 件无有效日期的作品。',' 件無有效日期的作品。'),'Local save dates include imports. Deleted items and '+s.unknown+' undated items excluded.')
   const heading=(a,b)=>{element(body,'h3','',a);element(body,'p','by-sub',b)}
   const rank=arr=>{
    const list=element(body,'ol','by-rank')
    for(const entry of arr.slice(0,4)){
     const row=element(list,'li')
     const label=element(row,'span','',entry.label)
     if(entry.extra)element(label,'small','',entry.extra)
     const bar=element(row,'i')
     bar.style.setProperty('--share',entry.n/arr[0].n*100+'%')
     element(row,'b','',String(entry.n))
    }
   }
   if(!n){
    heading(say(zh('这一年还没有带日期的作品','這一年還沒有附日期的作品'),'No dated works this year'),say('新增原作 '+s.newTitles+zh(' 部。可以切换年份，或自选作品做海报。',' 部。可以切換年份，或自選作品製作海報。'),'New titles: '+s.newTitles+'. Try another year or make a custom poster.'))
    return
   }
   if(i===0){
    const peak=date(s.days[0].label)
    const single=s.days.length===1
    const caption=single?
      say(zh('来自 ','來自 ')+s.works.length+' 部原作，全部在 '+peak+' 存入。','From '+s.works.length+' titles, all saved on '+peak+'.'):
      say('涉及 '+s.works.length+' 部原作，共 '+s.days.length+zh(' 天有记录。',' 天有紀錄。')+peak+' 收藏最多，共 '+s.days[0].n+' 件。','Across '+s.works.length+' titles and '+s.days.length+' days. Busiest day: '+peak+' ('+s.days[0].n+').')
    const totals=origins?xsWord(zh('这一年，存入了 ','這一年，存入了 ')+n+' 件作品',n+(n===1?' work saved':' works saved')):say(zh('这一年，存入了 ','這一年，存入了 ')+n+' 件衍生作品',n+' fanworks saved')
    heading(totals,origins?caption+' '+origins:caption)
    const groups=new Map()
    for(const row of s.rows){
     if(!groups.has(row.w.id))groups.set(row.w.id,[])
     groups.get(row.w.id).push(row)
    }
    const featured=[...groups.values()].sort((a,b)=>b.length-a.length)
    const modes=element(body,'div','by-tabs by-modes')
    const byWork=button(modes,say('按原作','By title'),()=>garden(true),'by-tab by-title-mode')
    const byMonth=button(modes,say('按月份','By month'),()=>garden(false),'by-tab by-month-mode')
    const chart=element(body,'div','by-garden'),story=element(body,'p','by-story')
    function garden(titles){
     byMonth.setAttribute('aria-pressed',String(!titles))
     byWork.setAttribute('aria-pressed',String(titles))
     const bins=titles?featured:s.months
     const big=Math.max(...bins.map(m=>m.length))
     chart.replaceChildren()
     chart.classList.toggle('by-titles',titles)
     chart.style.setProperty('--count',String(bins.length))
     const buttons=bins.map((m,j)=>{
      const b=button(chart,'',()=>select(j),'by-stem')
      b.disabled=!m.length
      const title=titles?m[0].w.title:month(j)
      b.title=title+' · '+m.length;b.setAttribute('aria-label',b.title)
      if(titles){
       const name=element(b,'small')
       title.split(/(?<=[a-z])(?=[A-Z])/).forEach((part,i)=>{
        if(i)element(name,'wbr')
        name.append(name.ownerDocument.createTextNode(part))
       })
       const axis=element(b,'span','by-axis')
       axis.style.setProperty('--ratio',100*m.length/big+'%')
       element(axis,'span','by-petal','✿').setAttribute('aria-hidden','true')
       element(b,'b','',String(m.length))
      }else{
       if(m.length){
        element(b,'b','',String(m.length))
        const stem=element(b,'i');stem.style.height=(9+m.length/big*79)+'px'
        element(stem,'span','','✿')
       }
       element(b,'small','',cn?String(j+1):month(j))
      }
      return b
     })
     function select(j){
      const m=bins[j],work=m[0].w.title
      buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===j)))
      const people=new Set()
      for(const row of m)for(const a of fanCredits(row.p))if(!a.missing&&!a.anonymous&&!/^(anonymous|匿名|佚名|待补署名)$/i.test(a.name))people.add(a.id)
      const stars=m.filter(r=>r.p.rating===10).length
      const sections=[titles?say('《'+work+'》',work):month(j),say(m.length+' 件',m.length+' works')]
      const labels=xsYearOrigins(m)
      if(labels)sections.push(labels)
      if(people.size)sections.push(say(people.size+' 位'+zh('创作者','創作者'),people.size+' creators'))
      if(stars)sections.push(say(stars+' 件'+zh('满星','滿星'),stars+' five-star picks'))
      story.textContent=sections.join(' · ')
     }
     select(titles?0:bins.findIndex(m=>m.length===big))
    }
    garden(true)
   }else if(i===1){
    const first=s.works[0],share=Math.round(first.n/n*100)
    heading(say('《'+first.label+'》占了 '+share+'%',first.label+' · '+share+'%'),say(n+zh(' 件里有 ',' 件裡有 ')+first.n+zh(' 件与它有关。',' 件與它有關。'),first.n+' of '+n+(origins?' works belong here.':' fanworks belong here.')))
    rank(s.works)
    element(body,'p','by-story',s.formats.map(t=>t.label+' × '+t.n).join('　'))
   }else if(i===2){
    const repeats=s.artists.filter(a=>a.n>1).length
    heading(say('有 '+repeats+zh(' 位创作者，你收藏过不止一次',' 位創作者，你收藏過不只一次'),repeats+' creators you returned to'),say(zh('按平台和署名分别统计。匿名和缺少署名的作品不参与排名。','依平台和署名分別統計。匿名和缺少署名的作品不參與排名。'),'Grouped by platform and credited name. Anonymous and missing bylines are excluded.'))
    rank(s.artists)
    element(body,'p','by-story',s.sites.map(t=>t.label+' × '+t.n).join('　'))
   }else{
    heading(say(zh('给了 ','給了 ')+s.stars.length+zh(' 个五星，写下 ',' 個五星，寫下 ')+s.reviews.length+zh(' 条点评',' 則短評'),s.stars.length+' five-star picks · '+s.reviews.length+' reviews'),say(zh('来自这一年收藏的作品，使用当前评分和点评。','來自這一年收藏的作品，使用目前的評分和短評。'),origins?'Current ratings and reviews for works collected this year.':'Current ratings and reviews for fanworks collected this year.'))
    const picks=s.reviews.length?s.reviews:s.stars.length?s.stars:s.rows
    let pos=picks.length-1
    const quote=element(body,'blockquote','by-quote'),origin=element(body,'p','by-sub')
    const draw=()=>{
     const r=picks[pos]
     quote.textContent=r.p.review?.trim()||r.p.title
     origin.textContent=[date(r.d),r.w.title,xsOriginLabel(r.p.origin),r.p.title].filter(Boolean).join(' · ')
    }
    draw()
    if(picks.length>1)button(body,say(zh('再翻一条','再翻一則'),'Another memory'),()=>{pos=(pos+picks.length-1)%picks.length;draw()},'xs-plain')
   }
  }
  year.onchange=()=>{s=xsYearData(view.data,Number(year.value));show(0)}
  show(0)
 }
 onClose(){this.contentEl.empty()}
}
export { XSYearbook, xsYearData, xsYearOrigins }
