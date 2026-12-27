import { fanCredits, fanSite } from './authors.js'
// Derive all dates from the local calendar. Ordinals avoid daylight-saving shifts.
function bmChronicle(s){
 const group=(rows,key)=>{
  const m=new Map()
  for(const row of rows){
   const k=key(row)
   if(!m.has(k))m.set(k,[])
   m.get(k).push(row)
  }
  return m
 }
 const pad=n=>String(n).padStart(2,'0')
 const rows=s.rows.map(({w,p,d})=>{
  const month=d.getMonth(),day=d.getDate(),ord=Date.UTC(d.getFullYear(),month,day)/86400000
  const time=p.addedAt.length===10?'':pad(d.getHours())+':'+pad(d.getMinutes())
  const credits=fanCredits(p).filter(c=>!c.anonymous&&!c.missing&&!/^(anonymous|匿名|佚名|待补署名)$/i.test(c.name))
  return {w,p,d,day,month,ord,time,credits,site:fanSite(p)}
 })
 const books=group(rows,r=>r.w),days=group(rows,r=>r.ord),authors=new Map()
 for(const r of rows)for(const credit of r.credits){
  if(!authors.has(credit.id))authors.set(credit.id,{...credit,rows:[]})
  authors.get(credit.id).rows.push(r)
 }
 const ranked=m=>[...m].sort((a,b)=>b[1].length-a[1].length)
 const months=ranked(group(rows,r=>r.month))
 const peak=months.length>=2&&months[0][1].length>months[1][1].length?months[0]:null
 let streak=null,returning=null
 for(const [w,rr] of books){
  let first,prev
  for(const [ord,items] of group(rr,r=>r.ord)){
   const r=items[0]
   if(!prev||ord!==prev.ord+1)first=r
   const length=ord-first.ord+1
   if(length>=2&&length>(streak?.length||0))streak={w,first,last:r,length}
   const gap=prev?ord-prev.ord-1:0
   if(gap>=7&&gap>(returning?.gap||0))returning={w,first:prev,last:r,gap}
   prev=r
  }
 }
 const across=[],allYear=[]
 for(const a of authors.values()){
  if(a.rows[0].month===0&&a.rows.at(-1).month===11)allYear.push(a)
  // Pair distinct titles and calendar days, even if the first batch spans several titles.
  const initial=a.rows[0]
  const alternative=a.rows.find(r=>r.w!==initial.w&&r.ord===initial.ord)
  const second=a.rows.find(r=>r.ord>initial.ord&&(r.w!==initial.w||alternative))
  if(second)across.push({a,first:second.w===initial.w?alternative:initial,second})
 }
 return {rows,books,days,authors,peak,streak,returning,allYear,across,group,ranked}
}
function bmSeason(d){
 const m=d.getMonth(),day=d.getDate()
 if(m===11&&day>=15)return d.getFullYear()
 if(m===0&&day<=15)return d.getFullYear()-1
 return null
}
export { bmChronicle,bmSeason }
