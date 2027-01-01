import { xsOriginLabel } from './origin.js'
import { xsCustomTemplate, xsCustomParse } from './custom-links.js'
import { collectionBin } from './collection-bin.js'
import { uid } from './desktop.js'
import { address, norm } from './legacy.js'
import { dossier, nameForms, simpleLabel, statusURL } from './likes-flow.js'
import { xt } from './locale.js'
// 沿用本项目小红书版 folio-fan-authors.js 的按平台统计与多署名规则。无网络查询。
function xsCardTemplate(p){
 if(!p?.customPlatform)return null
 return p.url?xsCustomParse(p.url,[p.customPlatform])?.customPlatform:xsCustomTemplate(p.customPlatform)
}
function xsSiteLabel(site){
 return ['B站','老福特','小红书','AO3','X','其他','本地文件'].includes(site)?xt(site):site
}
function fanSite(p){
 const t=xsCardTemplate(p)
 if(t)return t.name
 if(!p.url&&p.localRef)return '本地文件'
 const tag=address(String(p.url||''))?.tag
 return tag==='黑色错误'?'X':tag||(['B站','老福特','小红书','AO3','X','本地文件'].includes(p.platform)?p.platform:'其他')
}
function xsFanArt(w,p){
 if(!p)return w.cover||''
 if(p.noCover)return ''
 if(fanSite(p)==='老福特')return p.cover&&(p.cover!==w.cover||w.usesFanCover||p.keepFanArt===true)?p.cover:''
 return p.cover||w.cover||''
}
function prepareMove(w,row,keepArt=true){
  delete row.seriesId;delete row.matchReason
  // Resolve against the source before moving. Legacy LOFTER entries can have
  // a stored parent cover while the card itself is intentionally text-only.
  if(!keepArt||row.noCover)return
  row.cover=xsFanArt(w,row)
  if(!row.cover)row.noCover=true
  else if(fanSite(row)==='老福特')row.keepFanArt=true
}
function fanByline(p){
 if(typeof p.author==='string')return norm(p.author)
 return statusURL(p.url)?.author||''
}
function fanCredits(p){
 const site=fanSite(p)
 const src=fanByline(p).normalize('NFKC').split(/[、,;；\n]|\s+[&/]\s+/).map(norm).filter(Boolean)
 const all=new Map()
 for(const name of src.length?src:['']){
   const uid=name.replace(/^@/,'').trim().toLowerCase()
   const anonymous=site==='AO3'&&(!uid||['anonymous','匿名','佚名'].includes(uid))
   const id=site+'|'+(anonymous?'':uid)
   if(!all.has(id))all.set(id,{id,site,name:anonymous?'匿名':name||'待补署名',anonymous,missing:!uid&&!anonymous})
 }
 return [...all.values()]
}
function authorGroups(bin,original=null){
 const index=new Map()
 for(const w of bin.live()){
   if(original&&original!==w)continue
   for(const p of bin.live(w))for(const credit of fanCredits(p)){
     if(!index.has(credit.id))index.set(credit.id,{...credit,entries:[]})
     index.get(credit.id).entries.push({w,p})
   }
 }
 return [...index.values()].sort((a,b)=>a.missing-b.missing||b.entries.length-a.entries.length||a.name.localeCompare(b.name,'zh-CN')||a.site.localeCompare(b.site))
}
function authorChoices(input,data,post){
 const doc=input.ownerDocument,list=doc.createElement('datalist')
 list.id='xf-writers-'+uid()
 input.setAttribute('list',list.id);input.autocomplete='off'
 input.setAttribute('aria-label',xt('创作者'))
 input.placeholder=xt('输入或选择作者，多位用顿号分隔')
 function update(p){
   input.placeholder=fanSite(p)==='AO3'?xt('可留空，按匿名收藏'):xt('输入或选择作者，多位用顿号分隔')
   const site=fanSite(p),seen=new Set();list.replaceChildren()
   for(const g of authorGroups(collectionBin(data))){
    if(g.anonymous||g.missing||site!=='其他'&&g.site!==site||seen.has(g.name))continue
    seen.add(g.name)
    const opt=doc.createElement('option');opt.value=g.name;opt.label=xsSiteLabel(g.site)+' · '+g.entries.length+xt(' 篇');list.append(opt)
   }
   input.dataset.xsSuggest=seen.size?'yes':'no'
 }
 update(post)
 return {list,update}
}
function workTerms(w){
 const d=dossier(w)
 return [w.title,d.englishTitle,...d.leads,...d.leadAliases.flat(),...d.aliases,d.writer,d.originalCredit].filter(Boolean)
}
function xsSearchText(text){return norm(text).normalize('NFKC').toLowerCase()}
export { xsCardTemplate, xsSiteLabel }
function xsBylineMatch(name,term){
 const t=xsSearchText(term).replace(/^@/,'')
 return !!t&&xsSearchText(name).replace(/^@/,'').includes(t)
}
// Test each clue against one card, including only that card's own series.
function xsSeriesHits(w,needle){
 if(!needle||!Array.isArray(w.series))return null
 const names=new Map()
 for(const f of w.series)if(f?.id)names.set(f.id,xsSearchText(f.name))
 return names
}
function xsMatchesCard(p,needle,folders=null){
 if(!needle)return true
 const folder=folders?.get(p.seriesId)
 if(folder?.includes(needle)||xsBylineMatch(fanByline(p),needle))return true
 const fields=[p.title,p.summary,p.review,p.category,p.serial,xsOriginLabel(p.origin),fanSite(p)]
 if(!needle.includes(' ')&&!needle.includes('"')&&!needle.includes('“'))return fields.some(field=>xsSearchText(field).includes(needle))
 const text=fields.map(xsSearchText)
 if(folder)text.push(folder)
 // Obsidian Help, search terms and quoted phrases: https://help.obsidian.md/plugins/search
 const clues=(needle.match(/"[^"]+"|“[^”]+”|\S+/gu)||[needle]).map(word=>{
   const quoted=word.startsWith('"')&&word.endsWith('"')||word.startsWith('“')&&word.endsWith('”')
   return quoted&&word.length>2?word.slice(1,-1):word
 })
 const author=fanByline(p)
 return clues.every(clue=>xsBylineMatch(author,clue)||text.some(field=>field.includes(clue)))
}
function matchesLibrary(w,cards,term){
 const t=xsSearchText(term)
 if(!t)return true
 const terms=workTerms(w),folders=xsSeriesHits(w,t)
 if([...terms,w.review,w.place].some(x=>xsSearchText(x).includes(t))||cards.some(p=>xsMatchesCard(p,t,folders)))return true
 const token=simpleLabel(t)
 return token.length>=2&&[...terms,...nameForms(dossier(w).englishTitle),dossier(w).leads.join(' ')].some(v=>simpleLabel(v).includes(token))
}

export { prepareMove, authorChoices, authorGroups, fanByline, fanCredits, fanSite, matchesLibrary, xsFanArt, xsMatchesCard, xsSeriesHits, xsSearchText, xsBylineMatch }
