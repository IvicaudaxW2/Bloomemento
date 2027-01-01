import { xsAdjust } from './fitting.js'
import { xsEdition, xsSetFit } from './binding.js'
import { xsWord } from './manage.js'
import { xsMediaForm } from './medium-fields.js'
import { xsFormatsByMedium } from './medium.js'
import { fanSite, xsSiteLabel } from './authors.js'
import { collectionBin } from './collection-bin.js'
import { cosURL, goodLocal, withCover } from './cos.js'
import { xsShortMew } from './cover-ui.js'
import { uid } from './desktop.js'
import { Modal, button, element, field, format, header, key, norm, picker } from './legacy.js'
import { dossier, pickWork, wordList } from './likes-flow.js'
import { xt } from './locale.js'
// 新建、导入中补录和资料编辑共用表单。仅主动保存原作时写入，不把候选帖当收藏。
function xsExisting(data,own,url){
 if(!url)return null
 const k=key(url)
 for(const w of data.works){
   const p=w.items.find(item=>item!==own&&item.url&&key(item.url)===k)
   if(p)return {w,p}
 }
 return null
}
function xsDuplicate(data,own,url){return !!xsExisting(data,own,url)}
function xsGrade(parent,initial=null,onChange=null){
 let value=initial
 const bar=element(parent,'div','xp-grade'),stars=element(bar,'div','xp-stars')
 const word=element(bar,'span'),picks=[]
 bar.setAttribute('role','group');bar.setAttribute('aria-label',xt('我的评分'))
 const set=n=>{
  const changed=value!==n
  value=n;word.textContent=n?n/2+xt(' 星 · ')+n+'/10':xt('未评')
  for(const [i,s] of [...stars.children].entries())s.style.setProperty('--lit',Math.max(0,Math.min(100,(n-i*2)*50))+'%')
  picks.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===n)))
  if(changed)onChange?.(value)
 }
 for(let i=0;i<5;i++){
  const star=element(stars,'span','','★')
  for(let j=1;j<=2;j++){
    const n=i*2+j
    const choice=button(star,'',()=>set(n))
    choice.setAttribute('aria-label',n/2+xt(' 星'))
    picks.push(choice)
  }
 }
 button(bar,xt('清空'),()=>set(null),'xs-plain')
 set(initial)
 return ()=>value
}
async function xsReadPhoto(file){
 if(!file||file.size>4194304)throw Error('size')
 const bytes=Buffer.from(await file.arrayBuffer()),ext=format(bytes)
 return {bytes,ext}
}
function xsAddOriginal(data,old,info){
 if(!info.title||data.works.some(w=>w.id!==old?.id&&norm(w.title)===info.title))throw Error('duplicate')
 const row=old?data.works.find(w=>w.id===old.id):{id:uid(),items:[],addedAt:new Date().toISOString()}
 if(!row)throw Error('missing')
 if(row.medium!==info.medium)delete row.openAs
 Object.assign(row,info)
 if(!old)data.works.push(row)
 return row
}
// 复用已保存的图片引用，不复制文件，也不重新上传到 PicGo。
function xsCoverChoices(data,workId){
 const bin=collectionBin(data),all=bin.live(),seen=new Set(),out=[]
 const works=workId?all.filter(w=>w.id===workId):all
 for(const w of works)for(const p of bin.live(w)){
   if(!p.cover||p.cover===w.cover||seen.has(p.cover)||(!goodLocal(p.cover)&&!cosURL(p.cover)))continue
   seen.add(p.cover);out.push({work:w.title,title:p.title,cover:p.cover,site:fanSite(p)})
 }
 return out
}
class XSArtChooser extends Modal{
 constructor(view,w,choose){super(view.app);Object.assign(this,{view,w,choose})}
 onOpen(){
   const {w,view}=this,c=header(this,xt('选择作品封面'),xt('沿用已保存的图片'))
   this.modalEl.addClass('xf-modal')
   const grid=element(c,'div','xp-library')
   const draw=id=>{
     grid.replaceChildren()
     for(const x of xsCoverChoices(view.data,id)){
       const tile=button(grid,'',()=>{this.choose(x.cover);this.close()},'xp-choice')
       const img=element(tile,'img');img.alt=x.title;img.loading='lazy';img.referrerPolicy='no-referrer'
       img.onerror=()=>{tile.disabled=true;img.alt=xt('图片不可用')}
       img.src=view.sourceFor(x.cover)
       element(tile,'strong','',x.title)
       element(tile,'small','',xsSiteLabel(x.site)+' · '+x.work)
     }
     if(!grid.children.length)element(grid,'p','xf-help',xt('暂无可用的独立作品封面。可先上传图片，或从其他原作选择。'))
   }
   draw(w.id)
   if(w.id)button(c,xt('查看全部原作的衍生作品'),()=>draw(null),'xs-plain')
   button(c,xt('取消'),()=>this.close(),'xs-plain')
 }
 onClose(){this.contentEl.empty()}
}
class OriginalForm extends Modal{
 constructor(view,saved,old=null){super(view.app);Object.assign(this,{view,saved,old})}
 onOpen(){
  const {view,old}=this,w=old||{},d=dossier(w)
  const c=header(this,old?xt('编辑原作'):xt('新增原作'),this.saved?xt('保存后返回选择'):xt('我的收藏'))
  this.modalEl.addClass('xf-modal');this.modalEl.addClass('xp-original')
  const pair=()=>element(c,'div','xs-pair')
  const add=(parent,label,k,val,hint,tag='input')=>{
    const f=field(parent,label,k,hint,tag);f.value=val||'';f.maxLength=tag==='textarea'?1500:500;return f
  }
  const main=pair(),title=add(main,xt('原作名'),'original',w.title,xt('必填')),en=add(main,xt('英文名'),'english',d.englishTitle,xt('用于匹配英文标签'))
  const formatRow=pair()
  main.before(formatRow)
  const medium=field(formatRow,xt('原作类型'),'medium','','select')
  const edition=add(formatRow,xt('版本或补充信息'),'edition',w.edition,xt('选填'))
  for(const name of ['',...xsFormatsByMedium.keys()]){
   element(medium,'option','',xt(name||'未指定')).value=name
  }
  medium.value=w.medium||''
  const art=element(c,'div','xp-art xp-cover-box'),im=element(art,'img')
  const empty=element(art,'span','xp-missing',xt('封面'))
  im.alt=xt('原作封面');if(w.cover){im.src=view.sourceFor(w.cover);empty.hidden=true}else im.hidden=true
  im.onerror=()=>{im.hidden=true;empty.hidden=false}
  let jacket=w.jacket,lastMedium=medium.value,photo=null,version=0,reuse='',removed=false
  const fits=new Map()
  const choose=loaded=>{
    if(this.closed||this.busy)return
    if(this.url)URL.revokeObjectURL(this.url)
    fits.clear();jacket=undefined;adjust.disabled=false;removed=false;reuse='';photo=loaded;this.url=URL.createObjectURL(new Blob([photo.bytes]));im.src=this.url;im.hidden=false;empty.hidden=true
  }
  const buttons=element(art,'div','xp-options')
  picker(buttons,xt('上传封面'),'.jpg,.jpeg,.png,.webp',async([file])=>{
    const v=++version
    const loaded=await xsReadPhoto(file)
    if(v===version){clearMew();choose(loaded)}
  })
  button(buttons,xt('选作品封面'),()=>{
    version++
    new XSArtChooser(view,w,cover=>{
      if(this.closed||this.busy)return
      if(this.url)URL.revokeObjectURL(this.url)
      fits.clear();jacket=undefined;adjust.disabled=false;clearMew();removed=false;this.url='';photo=null;reuse=cover
      im.src=view.sourceFor(cover);im.hidden=false;empty.hidden=true
    }).open()
  },'xs-plain')
  const adjust=button(buttons,xsWord('调整封面','Adjust cover'),()=>{
    if(!im.getAttribute('src')||this.closed||this.busy)return
    const baseVersion=version
    const draft={...w,jacket,medium:medium.value,title:title.value||xsWord('新原作','New title'),cover:reuse||(!photo&&w.cover)||''}
    this.tuner=xsAdjust(c,[{w:draft,src:im.src,index:Math.max(0,view.data.works.indexOf(w))}],view,async ([change])=>{
      if(this.closed||baseVersion!==version)throw Error('changed')
      jacket=change.settings;paintArt()
    },true)
  },'xs-plain tu-edit')
  adjust.disabled=!w.cover
  medium.addEventListener('change',()=>{fits.set(lastMedium,jacket);lastMedium=medium.value;jacket=fits.get(lastMedium)})
  button(buttons,xt('删除封面'),()=>{
    if(this.busy||this.closed)return
    fits.clear();jacket=undefined;adjust.disabled=true;clearMew();version++;removed=true;reuse='';photo=null
    if(this.url)URL.revokeObjectURL(this.url)
    this.url='';im.removeAttribute('src');im.hidden=true;empty.hidden=false;paintArt()
  },'xs-plain xs-remove-cover')
  const rating=xsGrade(art,w.rating)
  const clearMew=xsShortMew(this,c,title,en,loaded=>{version++;choose(loaded)},medium)
  const leads=pair(),names=pair()
  const lead=d.leads.map((v,i)=>add(leads,xt('主角'+'一二'[i]),'lead'+i,v,xt('姓名或昵称')))
  const aka=d.leadAliases.map((v,i)=>add(names,xt('主角'+'一二'[i]+'的别名'),'aka'+i,v.join('、'),xt('全名、译名，用顿号分开')))
  const by=pair(),writer=add(by,xt('编剧'),'writer',d.writer,xt('多个用顿号分开')),credit=add(by,xt('原作作者 / 出品公司'),'credit',d.originalCredit,xt('与创作者分开'))
  main.after(by)
  const labels=pair(),aliases=add(labels,xt('作品别名与 CP 标签'),'aliases',d.aliases.join('、'),xt('缩写、别名或 CP 名')),test=add(labels,xt('试一下标签'),'test','',xt('#角色一 #角色二，不保存'))
  const reason=element(c,'div','xp-check')
  const details=pair(),place=add(details,xt('存放位置 · 分享时隐藏'),'place',w.place,xt('百度网盘 / 剧集 / …\n夸克 / 花絮 / …'),'textarea')
  const review=add(details,xt('我的点评'),'review',w.review,xt('写下你喜欢的地方'),'textarea')
  const relabel=(input,label)=>{input.parentElement.querySelector('span').textContent=label}
  function adapt(){
    const f=xsMediaForm(medium.value)
    relabel(title,xt(f.title));relabel(writer,xt(f.writer));relabel(credit,xt(f.credit));relabel(edition,xt(f.edition))
    edition.placeholder=xt(f.example);place.placeholder=xt(f.place)
    writer.placeholder=xt('多个用顿号分开');credit.placeholder=xt('选填')
    for(let i=0;i<2;i++){
      const label=f.role+'一二'[i]
      relabel(lead[i],xt(label));relabel(aka[i],xt(label+'的别名'))
    }
  }
  medium.addEventListener('change',adapt);adapt()
  const read=()=>({medium:medium.value,...(w.edition||edition.value.trim()?{edition:edition.value.trim()}:{}),title:norm(title.value),englishTitle:norm(en.value),leads:lead.map(t=>norm(t.value)),leadAliases:aka.map(t=>wordList(t.value)),
    aliases:wordList(aliases.value),writer:norm(writer.value),originalCredit:norm(credit.value),place:place.value.trim(),review:review.value.trim(),rating:rating()})
  c.oninput=()=>{
    if(!test.value.trim()){reason.textContent=xt('原作名或两位角色同时命中可匹配。单个角色或主创仅提示候选。');return}
    const all=[...collectionBin(view.data).live().filter(x=>x.id!==w.id),{id:w.id||'draft',...read()}]
    const match=pickWork(test.value,all)
    reason.textContent=match.work?xt('匹配《')+(all.find(x=>x.id===match.work).title||xt('未命名'))+'》 · '+match.reason:match.reason
  }
  c.oninput()
  const scroll=element(c,'div','bm-scroll')
  const spread=element(scroll,'section','bm-entry')
  const mainFields=element(spread,'div','bm-metadata')
  mainFields.append(formatRow,main,by)
  const plate=element(art,'div','bm-artboard')
  plate.append(im,empty);art.prepend(plate)
  const paintArt=()=>{
   const snapshot={medium:medium.value,jacket,cover:reuse||(!photo&&w.cover)||''}
   xsEdition(plate,snapshot,im.hidden?null:im,view,im.hidden?null:plate)
   art.classList.toggle('bm-empty',im.hidden)
  }
  im.addEventListener('load',paintArt);im.addEventListener('error',paintArt)
  medium.addEventListener('change',paintArt)
  paintArt()
  spread.prepend(art)
  scroll.append(c.querySelector('.sm-box'))
  element(scroll,'h3','bm-heading',xsWord('角色与标签','Characters and tags'))
  scroll.append(leads,names,labels,reason)
  element(scroll,'h3','bm-heading',xsWord('私藏笔记','Personal notes'))
  scroll.append(details)
  const actions=element(c,'div','xs-actions'),hint=element(actions,'span','xp-message')
  hint.setAttribute('role','status')
  const storageHint=view.data.useCos?xt('新图将通过 PicGo 上传，选作品封面不会重复上传'):''
  title.addEventListener('input',()=>{if(title.hasAttribute('aria-invalid')){title.removeAttribute('aria-invalid');hint.textContent=storageHint}})
  hint.textContent=storageHint
  button(actions,xt('取消'),()=>{if(!this.busy)this.close()},'xs-plain')
  const ok=button(actions,old?xt('保存'):this.saved?xt('保存并返回'):xt('存入收藏架'),async()=>{
   if(this.busy||this.closed)return
   let row
   try{
    ok.disabled=this.busy=true
    const info=read()
    if(!info.title){hint.textContent=xt('请填写标题。');title.setAttribute('aria-invalid','true');title.focus();return}
    await view.ui.ready()
    const next=structuredClone(view.data)
    row=xsAddOriginal(next,old,info)
    if(removed){row.cover='';delete row.usesFanCover}
    else if(reuse){row.cover=reuse;row.usesFanCover=true}
    else if(photo){row.cover=await withCover(view,uid(),photo,next);delete row.usesFanCover}
    if(!row.cover)row.cover=''
    xsSetFit(row,row.cover?jacket:null)
    if(this.closed)return
    await view.applyData(next)
   }catch(e){if(e.message==='duplicate')title.setAttribute('aria-invalid','true');hint.textContent=e.message==='duplicate'?xt('请填写未用过的原作名，含最近删除。'):xt('未保存，请核对文件。');title.focus();return}
   finally{ok.disabled=this.busy=false}
   this.close()
   if(this.saved)this.saved(row)
   else view.ui.reveal(row)
  },'mod-cta')
  title.focus({preventScroll:true})
 }
 onClose(){this.tuner?.close();this.closed=true;this.stopMew?.();if(this.url)URL.revokeObjectURL(this.url);this.contentEl.empty()}
}

export { OriginalForm, xsExisting, xsDuplicate, xsGrade, xsReadPhoto }
