import { xsOrigin } from './origin.js'
import { fanCredits, fanSite, xsMatchesCard, xsSeriesHits, xsSearchText } from './authors.js'
// 小红书版 folio-organize.js 的三类、仅选可见项、移动后展示目标分类和撤销。
// 直接保存分类。旧版四张卡由本项目当时的本地记录补齐，平台或图片后缀不能用来猜类型。
const xsOrders=[['','默认排序'],['high','评分从高到低'],['low','评分从低到高'],['new','最近收藏'],['old','最早收藏']]
function xsSorted(items,order){
 if(!order)return items.slice()
 const byTime=order==='new'||order==='old',dir=order==='low'||order==='old'?1:-1
 const val=x=>byTime?Date.parse(x.addedAt):x.rating||NaN
 return items.slice().sort((a,b)=>{
   const x=val(a),y=val(b)
   if(!Number.isFinite(x)||!Number.isFinite(y))return Number.isFinite(y)-Number.isFinite(x)
   return (x-y)*dir
 })
}
const xsSerialOptions=[['','进度未标'],['连载中','连载中'],['已完结','已完结']]
function xsSerial(value){return xsSerialOptions.some(([k])=>k===value)?value:''}
function xsOngoing(p){return p?.serial==='连载中'}
function fanCategories(work,initial,active=()=>work.items){
  const kinds=['视频','图片','小说']
  for(const p of work.items){
    const fromImport=initial.get(p.id)
    if(!kinds.includes(p.category)&&kinds.includes(fromImport))p.category=fromImport
  }
  let filter='',needle='',creator='',site='',series='',origin='',last=null,ongoing=false
  const marked=new Set()
  function entries(onlyOngoing=ongoing){
    const folders=xsSeriesHits(work,needle)
    return active().filter(p=>(!onlyOngoing||xsOngoing(p))&&(!origin||(xsOrigin(p.origin)||'unknown')===origin)&&(!series||(series==='-'?!p.seriesId:p.seriesId===series))&&(!site||fanSite(p)===site)&&(!creator||fanCredits(p).some(c=>c.id===creator))&&xsMatchesCard(p,needle,folders))
  }
  function inCategory(p){return !filter||p.category===filter}
  function visible(){return entries().filter(inCategory)}
  function ongoingCount(){return entries(true).filter(inCategory).length}
  function byOngoing(on){ongoing=on===true;limit()}
  function stats(){
    const items=entries()
    return ['',...kinds].map(name=>name?items.filter(p=>p.category===name).length:items.length)
  }
  function limit(){
    const live=new Set(visible())
    for(const entry of marked)if(!live.has(entry))marked.delete(entry)
  }
  function select(kind){
    if(kind!==''&&!kinds.includes(kind))return
    filter=kind;limit()
  }
  function byPlatform(platform){
    site=platform||''
    if(site&&creator&&!creator.startsWith(site+'|'))creator=''
    limit()
  }
  function byCreator(id){creator=id||'';limit()}
  function search(s){needle=xsSearchText(s);limit()}
  function toggle(p){
    if(marked.has(p))marked.delete(p)
    else if(visible().includes(p))marked.add(p)
  }
  function selectAll(){
    const items=visible(),off=items.length===marked.size
    marked.clear()
    if(!off)for(const p of items)marked.add(p)
  }
  function move(kind,one=null){
    if(!kinds.includes(kind))return 0
    const affected=(one?active():visible()).filter(p=>(one?p===one:marked.has(p))&&p.category!==kind)
    if(!affected.length)return 0
    last={filter,before:affected.map(p=>({p,category:p.category}))}
    for(const p of affected)p.category=kind
    if(!one||filter)filter=kind
    marked.clear()
    return affected.length
  }
  function undo(){
    if(!last)return false
    for(const {p,category} of last.before){
      if(category==null)delete p.category
      else p.category=category
    }
    filter=last.filter;last=null;marked.clear();return true
  }
  return {kinds,marked,select,byOrigin(value){origin=value==='unknown'?value:xsOrigin(value);limit()},get origin(){return origin},bySeries(id){series=id||'';limit()},get series(){return series},search,byCreator,byPlatform,get site(){return site},get creator(){return creator},visible,stats,toggle,selectAll,move,undo,
    byOngoing,ongoingCount,get ongoing(){return ongoing},
    get filter(){return filter},get needle(){return needle},get canUndo(){return !!last}}
}

export { fanCategories, xsOngoing, xsOrders, xsSerial, xsSerialOptions, xsSorted }
