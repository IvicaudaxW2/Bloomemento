// 回收记录只存本地对象 ID，封面、原链接和点评都留在原位置。列表和搜索都先按同一套规则排除已删除项。
// 确认和撤销参照小红书版 folio-organize.js 的删除操作。多次删除可按批次恢复。
function collectionBin(data){
  const events=()=>data.removed||[]
  function all(parent){return parent?parent.items:data.works}
  function live(parent=null){
    const hidden=new Set(events().filter(e=>e.parent===(parent?.id??null)).flatMap(e=>e.ids))
    return all(parent).filter(x=>!hidden.has(x.id))
  }
  function remove(parent,selection){
    if(parent&&!live().includes(parent))throw Error('missing parent')
    const picked=new Set(selection)
    const ids=live(parent).filter(x=>picked.has(x)).map(x=>x.id)
    if(!ids.length||ids.length!==picked.size)throw Error('stale selection')
    const event={parent:parent?.id??null,ids}
    data.removed=[event,...events()]
    return event
  }
  function describe(event){
    const parent=event.parent===null?null:data.works.find(w=>w.id===event.parent)
    if(event.parent!==null&&!parent)throw Error('missing work')
    const items=all(parent).filter(p=>event.ids.includes(p.id))
    return {parent,items,blocked:!!parent&&!live().includes(parent)}
  }
  function restore(event){
    if(!events().includes(event)||describe(event).blocked)throw Error('restore parent first')
    data.removed=events().filter(e=>e!==event)
    if(!data.removed.length)delete data.removed
  }
  return {live,remove,restore,events,describe}
}

export { collectionBin }
