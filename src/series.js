import { xsFanArt } from './authors.js'
import { uid } from './desktop.js'
import { choices } from './import-ui.js'
import { button, element, norm } from './legacy.js'
import { xt } from './locale.js'
// 每部原作独立分组。卡片只保存系列 ID，移出或解散不会删除二创。
// 分组交互参考 Raindrop.io 团队 https://help.raindrop.io/collections
function xsSeriesUI({w,bin,model,root,collection,ask,showAsk,commit,controls,refresh,assign,thumb,created}){
 const folders=()=>w.series||[]
 const cards=()=>bin.live(w)
 const find=id=>folders().find(f=>f.id===id)
 const make=(parent,label,fn,cls='sf-tab')=>button(parent,label,fn,cls)
 function editor(folder=null,initial=[]){
   showAsk(folder?xt('编辑系列'):xt('新建系列文件夹'))
   const box=element(ask,'div','sf-editor')
   const name=element(box,'input');name.type='text';name.placeholder=xt('系列名，例如 雨季来信');name.maxLength=48
   name.setAttribute('aria-label',xt('系列名称'));name.value=folder?.name||''
   const selected=new Set(initial)
   const hint=element(box,'small','',folder?xt('仅修改系列名称，不改变已有卡片。'):selected.size?xt('将选中的 ')+selected.size+xt(' 篇移入新系列。'):xt('建好后，直接把卡片拖进上方的文件夹。'))
   const actions=element(ask,'div','cv-ask-actions sf-actions')
   if(folder)make(actions,xt('解散系列'),()=>{
     showAsk(xt('解散「')+folder.name+'」？',true)
     element(ask,'p','cv-warning',xt('保留所有衍生作品，只移除这个系列文件夹。'))
     const foot=element(ask,'div','cv-ask-actions')
     make(foot,xt('取消'),()=>ask.close(),'cv-neutral')
     make(foot,xt('确认解散'),()=>apply(folder.id,null,new Set()),'cv-confirm')
   },'cv-remove')
   make(actions,xt('取消'),()=>ask.close(),'cv-neutral')
   const save=make(actions,folder?xt('保存'):xt('创建系列'),()=>{
     const value=norm(name.value)
     if(!value||folders().some(f=>f.id!==folder?.id&&norm(f.name).normalize('NFKC').toLowerCase()===value.normalize('NFKC').toLowerCase())){
       hint.textContent=!value?xt('请填写系列名'):xt('这部原作已有同名系列')
       name.focus();return
     }
     apply(folder?.id||uid(),value,selected)
   },'cv-done')
   name.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();save.click()}}
   ask.showModal();name.focus()
 }
 function apply(id,name,selected){
   const newEmpty=name!=null&&!find(id)&&!selected.size
   const before=w.series,refs=w.items.map(p=>[p,p.seriesId])
   commit(()=>{
     if(name===null)w.series=folders().filter(f=>f.id!==id)
     else if(name!==undefined){
       w.series=find(id)?folders().map(f=>f.id===id?{id,name}:f):[...folders(),{id,name}]
     }
     for(const p of w.items){
       if(selected.has(p)){if(id)p.seriesId=id;else delete p.seriesId}
       else if(name===null&&p.seriesId===id)delete p.seriesId
     }
   },()=>newEmpty?created(id,name):refresh(name===null?'':id),()=>{
     if(before)w.series=before;else delete w.series
     for(const [p,old] of refs){if(old)p.seriesId=old;else delete p.seriesId}
   })

 }
 const picker=element(controls,'select','sf-move')
 picker.setAttribute('aria-label',xt('所选衍生作品移入系列'))
 picker.onchange=()=>{
   const id=picker.value;picker.value=''
   const selected=new Set(model.marked)
   if(!selected.size||!id)return
   if(id==='+'){editor(null,selected);return}
   const target=find(id)
   if(!target&&id!=='-')return
   showAsk(target?xt('移入「')+target.name+'」？':xt('移出系列？'))
   element(ask,'p','cv-warning',xt('已选 ')+selected.size+xt(' 篇。')+(target?xt('每篇只能属于一个系列。'):xt('衍生作品仍会留在原作里。')))
   const actions=element(ask,'div','cv-ask-actions')
   make(actions,xt('取消'),()=>ask.close(),'cv-neutral')
   make(actions,xt('确认'),()=>apply(target?id:'',undefined,selected),'cv-done')
   ask.showModal()
 }
 function render(){
   const all=cards(),records=folders(),offset=root.scrollLeft
   collection.classList.toggle('sf-populated',records.length>0)
   root.replaceChildren()
   const groups=new Map()
   for(const p of all){
     const key=p.seriesId||'-'
     if(!groups.has(key))groups.set(key,[])
     groups.get(key).push(p)
   }
   choices(picker,[['',xt('移入系列…')],['+',xt('＋ 新建系列')],...records.map(f=>[f.id,f.name]),['-',xt('移出系列')]],'')
   if(records.length){
     for(const f of [{id:'',name:xt('全部衍生作品')},...records,{id:'-',name:xt('未分组')}]){
       const entries=f.id?groups.get(f.id)||[]:all
       const b=make(root,'',()=>assign(f.id))
       if(f.id)b.dataset.folder=f.id
       b.setAttribute('aria-pressed',String(f.id===model.series))
       if(f.id&&f.id!=='-'){
         const art=entries.map(p=>xsFanArt(w,p)).find(Boolean)
         const tab=element(b,'span','sf-icon')
         if(art)tab.append(thumb(art))
       }
       element(b,'span','sf-name',f.name);element(b,'small','',String(entries.length));b.title=f.name+(f.id?(f.id==='-'?xt(' · 拖到这里移出系列'):xt(' · 拖到这里加入系列')):'')
     }
     if(find(model.series))make(root,xt('编辑系列'),()=>editor(find(model.series)),'sf-action')
   }
   make(root,xt('＋ 新建系列'),()=>editor(null),'sf-action sf-create')
   root.scrollLeft=offset
 }
 return {render,sync(){picker.disabled=!model.marked.size}}
}

export { xsSeriesUI }
