import { XSBrowserRead, xsBrowserPlan, xsBrowserMerge } from './browser-read.js'
import { collectionBin } from './collection-bin.js'
import { xsCustomUrl } from './custom-links.js'
import { xsTemplateEditor } from './custom-ui.js'
import { xsOrigin, xsOriginChoices } from './origin.js'
import { xsFileField, xsFileError } from './local-files.js'
import { authorChoices, fanSite, xsFanArt } from './authors.js'
import { BrowsePicks, bpEnd } from './browse-ui.js'
import { xsBrowseSites } from './browse.js'
import { xsSerial, xsSerialOptions } from './categories.js'
import { cloudPlan, cosURL, goodLocal, locatePhoto, withCover, xsCanReadCloud, xsDirectory } from './cos.js'
import { XSCoverBatch } from './cover-ui.js'
import { CloudPanel, LikeFlow, choices, optBox, setFolderVisibility, workChoices } from './import-ui.js'
import { xsFiles, xsHost, xsNodeCrypto, xsNodePath } from './imports.js'
import { LikeList, Modal, Notice, Plugin, Shelf, address, button, element, field, format, header, norm, parse, picker } from './legacy.js'
import { likesURL } from './likes-flow.js'
import { xsCloudPlaceholder, xsLang, xt } from './locale.js'
import { bpAllowedEntry, bpEnrich, bpMatch } from './lookup.js'
import { xsOpenBackup, xsWord } from './manage.js'
import { OriginalForm, xsExisting, xsGrade } from './original.js'
import { xsCardFace } from './platforms.js'
import { xsPublicDetails, xsPublicPlan } from './public-meta.js'
import { xsAccess, xsAllowed, xsBoot, xsDecision, xsPublicListeners, xsPublicSites, xsSetPublicSite } from './preferences.js'
import { xsSettings } from './privacy.js'
import { shelfUI } from './shelf.js'
import { xsCheckLocation, xsContext, xsDaily, xsInitStorage, xsIssueText, xsReplace, xsShelfPath } from './storage.js'
// 心上生花 0.7.8。Obsidian 团队 https://docs.obsidian.md/plugins/ui/views
// 普通库只在用户选择打开时展示，不抢占启动页。数据留在插件的 data.json，已选封面仍由库提供。
const {ItemView}=xsHost
const TYPE='xin-card-screen'
function locations(plugin,folder=plugin.xsConfig?.folder){
 const demo=plugin.manifest.id==='xs-preview'
 const dir=plugin.manifest.dir||plugin.app.vault.configDir+'/plugins/'+plugin.manifest.id
 if(folder&&!demo){const root=xsShelfPath(folder);return {demo:false,index:root+'/collection.json',pics:root+'/covers',privatePics:root+'/covers',hidden:new Set(),paths:new Map()}}
 return {demo,index:demo?'我的收藏/收藏.json':dir+'/data.json',
  pics:demo?'我的收藏/封面':dir+'/covers',privatePics:dir+'/covers',hidden:new Set(),paths:new Map()}
}
// Resolve previously stored basenames only inside a single legacy cover directory.
function xsLegacyCovers(loc,vault,data){
 if(loc.demo||!Array.isArray(data?.works)||!vault.getFiles)return
 const wanted=new Set(cloudPlan(data).filter(name=>!name.startsWith('local-')&&!loc.paths.has(name)&&!loc.hidden.has(name)))
 if(!wanted.size)return
 const files=vault.getFiles().filter(f=>wanted.has(f.name)&&f.parent?.name==='封面')
 const dirs=new Set(files.map(f=>f.parent.path))
 if(dirs.size!==1)return
 const folder=files[0].parent
 loc.pics=folder.path
 if(folder.children?.length&&folder.children.every(f=>wanted.has(f.name)))loc.legacyFolder=folder.path
}
function sourceLink(raw){
 try{const a=address(raw||'');return !!a&&a.u.protocol==='https:'&&a.m[0]===raw}catch{return false}
}
function collectionCheck(d){
 if(!d||d.version!==1||!Array.isArray(d.works))throw Error('format')
 const used=new Set()
 for(const w of d.works){
  if(!w.id||used.has(w.id)||!Array.isArray(w.items))throw Error('duplicate')
  used.add(w.id)
  const ids=new Set()
  for(const p of w.items){
   if(!p.id||ids.has(p.id))throw Error('duplicate')
   ids.add(p.id)
  }
  for(const a of [w,...w.items]){
   if(typeof a.title!=='string'||typeof a.review!=='string'||(a.rating!=null&&(!Number.isInteger(a.rating)||a.rating<1||a.rating>10)))throw Error('fields')
   if(a.cover&&!goodLocal(a.cover)&&!cosURL(a.cover))throw Error('cover')
  }
 }
}
const uid=()=>xsNodeCrypto.randomUUID()
class CardAdd extends Modal{
 constructor(view,w){super(view.app);this.view=view;this.work=w}
 onOpen(){
  const view=this.view,w=this.work,s=header(this,xt('添加作品'),'')
  this.modalEl.addClass('xf-modal');this.modalEl.addClass('pf-add')
  const works=workChoices(view.data)
  if(!works.length){
    this.close()
    new OriginalForm(view,row=>{
      if(!view.disposed){view.ui.reveal(row);new CardAdd(view,row).open()}
    }).open()
    return
  }
  const entries=()=>[['',xt('选择原作')],['+',xt('＋ 新增原作')],...workChoices(view.data)]
  let currentId=w?.id||''
  const scroll=element(s,'div','bm-scroll')
  const layout=element(scroll,'div','pf-layout'),fan=element(layout,'div','pf-fields'),side=element(layout,'div','pf-right')
  let site='B站',photo=null,saving=false,photoMode='',assigned=!!w,detected=false
  const tabs=element(fan,'div','pf-tabs'),buttons=new Map()
  tabs.setAttribute('role','group');tabs.setAttribute('aria-label',xt('衍生作品平台'))
  for(const name of ['B站','老福特','小红书','AO3','X']){
   const b=button(tabs,xt(name),()=>{
     const d=parse(link.value)
     if((d&&fanSite(d)!==name)||xsCustomUrl(link.value)){
       hint.textContent=xt('链接属于')+(xsLang.startsWith('zh')?'':' ')+(d?xt(fanSite(d)):xsCustomUrl(link.value).domain)+xt('，请先清空或替换链接。');link.focus();return
     }
     hint.textContent='';custom.hide();select(name)
   },'pf-tab')
   buttons.set(name,b)
  }
  const customSlot=element(tabs,'span','pt-slot')
  const browse=button(tabs,xt('浏览并选中'),()=>{
    if(!xsBrowseSites[site]||saving||this.closed)return
    if(link.value.trim()){hint.textContent=xt('请先清空链接，再从网页选择作品。');return}
    new BrowsePicks(view,site,{single:item=>{
      if(this.closed||saving)return
      link.value=item.url
      stopLookup();hint.textContent='';leaveConfirmed=false
      if(showSaved(item.url))return
      if(!title.dataset.manual)title.value=item.title
      if(!author.dataset.manual)author.value=item.author
      if(!kind.dataset.fixed)kind.value=item.category
      hint.textContent='';paint();fetchCard(item)
    }}).open()
  },'bp-one')
  const link=field(fan,xt('原帖链接（选填）'),'link',xt('粘贴链接或分享文字，自动识别平台'),'textarea')
  link.rows=2
  const reminder=element(fan,'p','bm-existing')
  const replaceLink=button(fan,xsWord('换个链接','Use another link'),()=>{
    link.value='';link.dispatchEvent(new link.ownerDocument.defaultView.Event('input',{bubbles:true}));link.focus()
  },'bm-other-link')
  replaceLink.hidden=true
  const customHost=element(fan,'div','pt-host')
  const local=xsFileField(fan,view,null,(name,type)=>{
    if(!link.value.trim()&&!custom.active)select(name?'本地文件':'B站')
    if(!title.dataset.manual&&!link.value.trim()){title.value=name.slice(0,90);matchTitle({})}
    if(type&&!kind.dataset.fixed)kind.value=type
    hint.textContent='';paint()
  })
  const title=field(fan,xt('作品标题'),'title',xt('给这份收藏起个名字'))
  title.maxLength=90
  const pair=element(fan,'div','pf-pair')
  const author=field(pair,xt('创作者'),'author'),authorList=authorChoices(author,view.data,{})
  pair.append(authorList.list);author.maxLength=180
  const kind=field(pair,xt('分类'),'kind','','select')
  for(const k of ['视频','图片','小说'])element(kind,'option','',xt(k)).value=k
  const ownership=element(fan,'div','pf-owner')
  const dest=choices(field(ownership,xt('所属原作'),'work','','select'),entries(),currentId)
  const meta=element(fan,'div','pf-pair pf-meta')
  const origin=choices(field(meta,xsWord('作品性质','Work origin'),'origin','','select'),xsOriginChoices(),'')
  origin.onchange=()=>paint()
  const serial=choices(field(meta,xt('连载状态'),'serial','','select'),xsSerialOptions,'')
  serial.onchange=()=>paint()
  dest.onchange=()=>{
   hint.textContent='';dest.removeAttribute('aria-invalid')
   if(dest.value!=='+'){assigned=!!dest.value;detected=false;currentId=dest.value;paint();return}
   dest.value=currentId
   new OriginalForm(view,row=>{if(!this.closed){assigned=true;detected=false;choices(dest,entries(),currentId=row.id);paint()}}).open()
  }
  const summary=field(fan,xt('内容概述'),'summary',xsWord('写下记得的画面，比如「雨夜借伞」，以后可以搜到','Describe a moment you will remember. Search for it later.'),'textarea')
  const opinion=field(fan,xt('我的点评'),'review',xt('喜欢它的理由'),'textarea')
  element(side,'h3','bm-heading',xsWord('卡片预览','Card preview'))
  const card=element(side,'div','pf-card')
  const tools=element(side,'div','pf-art-tools')
  const clearArt=button(tools,xt('删除封面'),()=>{photoMode='none';photo=null;if(this.uri)URL.revokeObjectURL(this.uri);this.uri='';paint()},'xs-plain xs-remove-cover')
  const reset=button(tools,xt('用原作封面'),()=>{photoMode='manual';photo=null;if(this.uri)URL.revokeObjectURL(this.uri);this.uri='';paint()},'xs-plain')
  picker(tools,xt('上传封面'),'.jpg,.jpeg,.png,.webp',async ([file])=>{
    if(file.size>4194304)throw Error('size')
    const bytes=Buffer.from(await file.arrayBuffer()),ext=format(bytes)
    if(this.closed||saving)return
    if(this.uri)URL.revokeObjectURL(this.uri)
    photoMode='manual';this.uri=URL.createObjectURL(new Blob([bytes]));photo={bytes,ext};paint()
  })
  const rate=xsGrade(side,null,()=>paint())
  const caption=element(side,'p','xf-help')
  const actions=element(s,'div','xs-actions')
  const hint=element(actions,'div','xs-hint')
  hint.setAttribute('role','status')
  const custom=xsTemplateEditor(customHost,customSlot,link,view.data,()=>{
    // Editing a swatch or a display name must not restart a request or lose its cover.
    const host=customDomain()
    if(host!==currentDomain){stopLookup();hint.textContent=''}
    select(custom.value()?.name||'其他')
    maybeFetchCustom()
  },hint)
  const autoLabel=element(customHost,'label','xf-tick pt-auto')
  const autoSite=element(autoLabel,'input')
  autoSite.type='checkbox'
  const siteNote=element(autoLabel,'span')
  let currentDomain='',requested='',inferredKind=''
  const customDomain=()=>{
    if(!custom.active)return ''
    const d=xsCustomUrl(link.value),template=custom.value()
    if(!link.value.trim())return template?.domain||''
    if(!d||custom.host!==d.domain||template&&d.domain!==template.domain)return ''
    return d.domain
  }
  function syncSite(){
    currentDomain=customDomain()
    autoLabel.hidden=!custom.active
    autoSite.disabled=!currentDomain
    autoSite.checked=xsAllowed&&xsPublicSites.has(currentDomain)
    siteNote.textContent=xsWord('自动补全公开信息','Auto-fill public details')+(currentDomain?' · '+currentDomain:'')
  }
  this.siteChange=()=>{
    if(!custom.active||saving||this.closed)return
    syncSite()
    if(!autoSite.checked&&requested){stopLookup(true);hint.textContent=''}
    paint()
  }
  xsPublicListeners.add(this.siteChange)
  autoSite.onchange=async()=>{
    const host=customDomain(),enabled=autoSite.checked
    if(!host||host!==currentDomain||saving||this.closed)return
    if(enabled&&!xsAllowed){
      autoSite.disabled=true
      const ok=await xsAccess(true)
      if(this.closed||saving||host!==customDomain())return
      if(!ok){syncSite();paint();return}
    }
    xsSetPublicSite(host,enabled)
    if(!enabled)stopLookup(true)
    hint.textContent='';syncSite();paint();maybeFetchCustom()
  }
  function maybeFetchCustom(){
    if(!custom.active||!currentDomain||saved||!xsAllowed||!xsPublicSites.has(currentDomain))return
    const d=xsCustomUrl(link.value)
    if(!d||d.domain!==currentDomain||requested===d.url)return
    if(!xsBrowserPlan(d.url,currentDomain)){hint.textContent=xsWord('此链接只可手填，请使用公开作品链接。','Use a public work link or fill in the fields manually.');return}
    fetchCard({...d,external:true,platform:site})
  }
  // Keep the template under the preview on desktop and beside the link on narrow panes.
  const wide=layout.ownerDocument.defaultView?.matchMedia?.('(min-width:761px)')
  if(wide){
    const place=()=>wide.matches?caption.before(customHost):replaceLink.after(customHost)
    place();wide.addEventListener('change',place)
    this.detachTemplate=()=>wide.removeEventListener('change',place)
  }
  button(actions,xt('取消'),()=>this.close(),'xs-plain')
  const ok=button(actions,xt('存入收藏'),async()=>{
    if(saving||this.closed)return
    const d=custom.read(),name=norm(title.value)
    const hit=showSaved(d?.url)
    if(hit){
      if(hasInput&&!leaveConfirmed){
        leaveConfirmed=true
        hint.textContent=xsWord('离开会放弃这次填写，再点一次继续。','Your new edits will be discarded. Click again to continue.')
        return
      }
      this.close();view.ui.locateSaved(hit.w,hit.p);return
    }
    if(!custom.validate())return
    if(!name){title.focus();hint.textContent=xt('请填写标题。');return}
    if(link.value.trim()&&(!d||(!sourceLink(d.url)&&!d.customPlatform)||likesURL(d.url))){hint.textContent=xt('请填写支持的 HTTPS 原帖链接，或留空。');link.focus();return}
    const template=custom.value()
    if(!dest.value||dest.value==='+'){
      hint.textContent=xsWord('请选择所属原作，或在列表里新增原作。','Choose an original or create one from the list.')
      dest.setAttribute('aria-invalid','true');dest.focus();return
    }
    saving=ok.disabled=layout.inert=true
    try{
      const id=uid()
      await view.ui.ready()
      const prefs=structuredClone(view.data)
      const current=prefs.works.find(a=>a.id===dest.value)
      if(!current||this.closed)throw Error('missing')
      await local.validate(prefs,null)
      const cover=photo?await withCover(view,id,photo,prefs):(site==='老福特'||photoMode==='none'?'':current.cover||'')
      if(photo&&prefs.useCos&&goodLocal(cover))new Notice(xt('未能核验图床封面，已保存在本机。'))
      const row={id,title:name,cover,noCover:photoMode==='none',review:opinion.value.trim(),summary:summary.value.trim(),rating:rate(),addedAt:new Date().toISOString(),
        url:d?.url||'',platform:d?fanSite(d):local.active()?'本地文件':site,serial:xsSerial(serial.value),category:kind.value,author:norm(author.value)}
      if(xsOrigin(origin.value))row.origin=origin.value
      if(template){
        custom.remember(prefs,template)
        row.platform=template.name;row.customPlatform=template
      }
      current.items.push(row)
      if(this.closed)return
      await local.save(row,prefs,()=>view.applyData(prefs))
      this.close();view.ui.reveal(current)
    }catch(e){hint.textContent=xsFileError(e)||xt('未能保存，检查数据文件是否被改动或只读。')}
    finally{saving=ok.disabled=layout.inert=false}
  },'mod-cta')
  let hasInput=false,leaveConfirmed=false,saved=null
  reminder.setAttribute('role','status');reminder.hidden=true
  function showSaved(url){
    const hit=xsExisting(view.data,null,url)
    if(!hit&&!saved)return null
    const bin=collectionBin(view.data)
    const removed=hit&&(!bin.live().includes(hit.w)||!bin.live(hit.w).includes(hit.p))
    ok.classList.toggle('bm-existing-open',!!hit)
    ok.textContent=!hit?xt('存入收藏'):removed?xt('最近删除'):xsWord('查看已有卡片','View saved card')
    saved=hit
    layout.classList.toggle('bm-recall',!!hit)
    reminder.hidden=replaceLink.hidden=!hit
    reminder.textContent=hit?(removed?xsWord('在最近删除里','Recently deleted'):xsWord('已收藏','Already saved'))+' · '+hit.w.title+' / '+hit.p.title:''
    if(hit)paint()
    return hit
  }
  function markInput(e){leaveConfirmed=false;if(e.target!==link)hasInput=true}
  layout.addEventListener('input',markInput)
  layout.addEventListener('change',markInput)
  layout.addEventListener('click',e=>{if(e.target.closest?.('.xp-grade,.pf-art-tools,.xs-file-field .xs-plain'))markInput(e)})
  let refreshBrowser=null
  const paint=()=>{
    refreshBrowser?.()
    if(saved){
      card.replaceChildren()
      const photo=xsFanArt(saved.w,saved.p)
      // Avoid new cloud requests when checking for a saved link.
      xsCardFace(card,saved.p,photo&&!cosURL(photo)?view.sourceFor?.(photo):'')
      return
    }
    const orig=view.data.works.find(x=>x.id===dest.value)
    card.replaceChildren();reset.hidden=site==='老福特'||(!photo&&photoMode!=='none')
    clearArt.hidden=!photo&&(photoMode==='none'||site==='老福特'||!orig?.cover)
    reset.textContent=site==='老福特'?xt('不使用封面'):xt('用原作封面')
    const isLocal=!link.value.trim()&&local.active()
    const coverHint=photoMode==='none'?xt('保存后不显示封面。'):
      photo?'':site==='老福特'?xt('没有配图时使用纯文字卡片。'):
      orig?.cover?xsWord('缺图时沿用原作封面。','If no image is available, the original cover is used.'):''
    const sourceHint=custom.active?(autoSite.checked?xsWord('只读取公开信息和预览图，可手动修改。','Public details and thumbnails only. You can edit all fields.'):xsWord('可手填。勾选后记住此网站，联网读取公开信息和预览图。','Enter details manually or allow public previews for this site on this device.')):isLocal?xt('可同时保留原帖链接。'):
      site==='X'?xsWord('X 链接仅在本地识别，标题和作者可补填。','X links are parsed locally. Fill in the title and creator if needed.'):
      optBoxRef.checked&&xsAllowed?xsWord('粘贴链接后读取公开信息。','Public details are fetched when you paste a link.'):
      xsWord('可手动填写作品信息。','You can enter the details manually.')
    caption.textContent=[sourceHint,coverHint,view.data.useCos?xt('上传的新封面会通过 PicGo 保存。'):''].filter(Boolean).join(xsLang.startsWith('zh')?'':' ')
    xsCardFace(card,{customPlatform:custom.value(),origin:origin.value,platform:isLocal?'本地文件':site,title:title.value.trim(),author:author.value.trim(),summary:summary.value.trim(),review:opinion.value.trim(),rating:rate(),serial:xsSerial(serial.value),category:kind.value},this.uri||(photoMode!=='none'&&site!=='老福特'&&orig?.cover?view.sourceFor?.(orig.cover):''))
  }
  const select=name=>{
    site=name;syncSite();browse.hidden=custom.active||!xsBrowseSites[site]
    optBoxRef.parentElement.hidden=custom.active||site==='X'
    for(const [key,b] of buttons)b.setAttribute('aria-pressed',String(key===site))
    if(!kind.dataset.fixed)kind.value=local.kind()||(custom.active?inferredKind||custom.category:({'B站':'视频','老福特':'小说','AO3':'小说'})[site])||'图片'
    authorList.update({platform:site,customPlatform:custom.value()});paint()
  }
  const matchTitle=row=>{
    if(assigned)return
    const id=bpMatch({...row,title:title.value},view.data)
    if(id){dest.value=currentId=id;dest.removeAttribute('aria-invalid');detected=true}
    else if(detected){dest.value=currentId='';detected=false}
  }
  const readerButton=button(customHost,xsWord('通过内嵌浏览器读取','Read in browser'),()=>{},'pt-browser-open')
  readerButton.hidden=true
  const offerBrowser=(row,live,host)=>{
   const plan=xsBrowserPlan(row.url,host)
   const needPhoto=()=>!photo&&!photoMode
   const missing=()=>!title.value.trim()&&!title.dataset.manual||!author.value.trim()&&!author.dataset.manual||needPhoto()
   const valid=key=>live()&&custom.active&&!saved&&xsAllowed&&xsPublicSites.has(host)&&customDomain()===host&&(key!=='needPhoto'||needPhoto())&&
    (key!=='fill-title'||!title.value.trim())&&(key!=='fill-author'||!author.value.trim())&&(key!=='fill-photo'||needPhoto())&&
    (key!=='pick-title'||!title.dataset.manual)&&(key!=='pick-author'||!author.dataset.manual)&&(key!=='pick-photo'||!['manual','none'].includes(photoMode))
   if(!plan||plan.site!==host||!valid())return
   refreshBrowser=()=>{readerButton.hidden=!valid()||!missing()}
   refreshBrowser()
   readerButton.onclick=()=>{
    if(!valid()||this.reader||!missing())return
    const apply=(data,picked=new Set())=>{
     if(!valid())return false
     const patch=xsBrowserMerge(data,{
       title:picked.has('title')?'':title.value.trim(),author:picked.has('author')?'':author.value.trim(),
       manualTitle:title.dataset.manual,manualAuthor:author.dataset.manual,
       noPhoto:!needPhoto()&&!(picked.has('photo')&&photoMode==='auto')
     })
     if(!Object.keys(patch).length)return false
     if(patch.title)title.value=patch.title
     if(patch.author)author.value=patch.author
     if(patch.photo){
      if(this.uri)URL.revokeObjectURL(this.uri)
      photo=patch.photo;photoMode='auto'
      this.uri=URL.createObjectURL(new Blob([photo.bytes],{type:'image/jpeg'}))
     }
     matchTitle({title:title.value,author:author.value});paint()
     readerButton.hidden=!missing()
     hint.textContent=missing()?xsWord('已补全部分信息，还可以重试或手填。','Some details filled. Retry or fill in the rest manually.'):xsWord('已补齐，请核对后再保存。','Details filled. Review before saving.')
     return true
    }
    this.reader=new XSBrowserRead(view.app,plan,valid,apply,()=>{this.reader=null})
    this.reader.open()
   }
  }
  const stopLookup=(keepDraft=false)=>{
    this.reader?.close();refreshBrowser=null;readerButton.hidden=true;readerButton.onclick=null
    window.clearTimeout(this.waitMeta);this.lookup?.abort();this.lookup=null;requested='';if(!keepDraft)inferredKind=''
    if(!saving)ok.disabled=false
    if(!keepDraft&&photoMode==='auto'){
      if(this.uri)URL.revokeObjectURL(this.uri)
      this.uri='';photo=null;photoMode=''
    }
  }
  const fetchCard=row=>{
    stopLookup(row.external===true)
    const external=row.external===true,host=external&&customDomain()
    if(external?(!host||!xsAllowed||!xsPublicSites.has(host)||xsCustomUrl(row.url)?.domain!==host):!bpAllowedEntry(row.platform,row.url))return
    if(external)requested=row.url
    const c=this.lookup=new AbortController()
    const live=()=>this.lookup===c&&!this.closed&&!saving&&link.value===start
    const start=link.value
    const auto=external?autoSite.checked:optBoxRef.checked
    matchTitle(row);paint()
    if(!auto)return
    if(external&&!xsPublicPlan(row.url)){offerBrowser(row,live,host);return}
    if(!xsAllowed){if(xsDecision===null)xsAccess().then(ok=>{if(!ok){optBoxRef.checked=false;if(!this.closed)paint()}else if(live())fetchCard(row)});hint.textContent=xt('离线模式，可手动填写。');return}
    hint.textContent=xt('正在读取公开信息…');ok.disabled=true
    this.waitMeta=window.setTimeout(async()=>{
      if(!live())return
      const timeout=window.setTimeout(()=>c.abort(),15000)
      try{
        const permitted=()=>!external||(xsAllowed&&xsPublicSites.has(host)&&customDomain()===host)
        if(!permitted())return
        const data=external?await xsPublicDetails(row.url,c.signal):await bpEnrich(row,c.signal)
        if(!live()||!permitted())return
        if(external&&data.category)inferredKind=data.category
        if(!title.dataset.manual&&data.title&&(!external||!row.title&&!title.value.trim()))title.value=data.title
        if(!author.dataset.manual&&data.author&&(!external||!row.author&&!author.value.trim()))author.value=data.author
        if(!kind.dataset.fixed&&data.category)kind.value=data.category
        if(data.photo&&(!external||!photo)&&!['manual','none'].includes(photoMode)){
          photo=data.photo;photoMode='auto'
          this.uri=URL.createObjectURL(new Blob([photo.bytes]))
        }
        matchTitle(data);paint()
        if(external&&!data.title&&!data.author&&!data.photo){hint.textContent=xsWord('自动补全未成功，可从网页点选或手填。','No public details found. Pick from the page or enter manually.');return}
        hint.textContent=[detected?xt('已匹配原作'):'',!title.value?xt('标题待补'):'',!author.value?(site==='AO3'?xt('匿名'):xt('作者待补')):'',photoMode==='none'?xt('不使用封面'):photoMode==='auto'?xt('已读取封面'):!photo?(site==='老福特'?xt('纯文字卡片'):xt('沿用原作封面')):''].filter(Boolean).join(' · ')
      }catch{if(live())hint.textContent=xt('未能补全，可手动填写。')}
      finally{window.clearTimeout(timeout);if(live()){ok.disabled=false;if(external)offerBrowser(row,live,host)}}
    },480)
  }
  const optBoxRef=optBox(side,xsWord('自动补全公开信息','Fill in public details automatically'),xsDecision!==false)
  optBoxRef.onchange=()=>{if(!optBoxRef.checked){stopLookup();hint.textContent='';paint()}else if(!xsAllowed)xsAccess(true).then(ok=>{optBoxRef.checked=ok;if(!this.closed){if(ok)link.oninput();else paint()}});else link.oninput()}
  // A deliberately cleared field stays empty for this link, even when a late preview arrives.
  let clearedFor=''
  const manualValue=field=>{
    if(field.value||field===author&&site==='AO3')return '1'
    if(custom.active&&link.value.trim()){clearedFor=link.value;return 'empty'}
    return ''
  }
  title.oninput=()=>{title.dataset.manual=manualValue(title);matchTitle({});paint()}
  author.oninput=()=>{author.dataset.manual=manualValue(author);paint()}
  kind.onchange=()=>{kind.dataset.fixed='1';paint()}
  summary.oninput=opinion.oninput=paint
  link.oninput=()=>{
    if(clearedFor&&clearedFor!==link.value){
      for(const field of [title,author])if(field.dataset.manual==='empty')field.dataset.manual=''
      clearedFor=''
    }
    stopLookup();hint.textContent=''
    const likes=likesURL(link.value)
    const standard=likes?null:parse(link.value)
    const external=!likes&&!standard&&xsCustomUrl(link.value)
    const d=standard||external
    // A duplicate is only a lookup. It must not change the draft platform or its default category.
    if(showSaved(d?.url))return
    if(likes||standard)custom.hide()
    else if(external)custom.open()
    if(likes){
      if(!title.dataset.manual)title.value=''
      if(!author.dataset.manual)author.value=''
      matchTitle({});paint();hint.textContent=xt('这是喜欢页，批量导入请用首页「导入喜欢」。');return
    }
    if(!title.dataset.manual)title.value=d?.title||local.name().slice(0,90)
    if(!author.dataset.manual)author.value=d?.author||''
    select(custom.active?custom.value()?.name||'其他':standard?fanSite(standard):local.active()?'本地文件':site)
    matchTitle({});paint()
    if(external)maybeFetchCustom()
    if(standard&&site!=='X')fetchCard({url:d.url,platform:site,title:d.title,author:d.author,serial:xsSerial(serial.value),category:kind.value,pasted:true})
  }
  select(site)
 }
 onClose(){this.closed=true;this.reader?.close();xsPublicListeners.delete(this.siteChange);this.detachTemplate?.();window.clearTimeout(this.waitMeta);this.lookup?.abort();if(this.uri)URL.revokeObjectURL(this.uri);this.contentEl.empty()}
}
class CardView extends ItemView{
 constructor(leaf,plugin){super(leaf);this.navigation=true;this.plugin=plugin;this.loc=locations(plugin)}
 getViewType(){return TYPE}
 // Obsidian 团队 ViewStateResult.history https://github.com/obsidianmd/obsidian-api/blob/master/obsidian.d.ts
 getState(){return {workId:this.ui?.current?.()||''}}
 async setState(state,result){
   await super.setState(state,result)
   const id=typeof state?.workId==='string'?state.workId:''
   if(this.ui&&id!==this.ui.current()){
     const before=this.ui.current()
     this.ui.navigate(id)
     if(result&&before!==this.ui.current())result.history=true
   }
 }
 getDisplayText(){return xt('心上生花')}
 getIcon(){return 'disc-3'}
 async storePicture(id,photo,settings){
  const adapter=this.app.vault.adapter,folder=xsDirectory(settings.coverFolder)
  const dir=folder||this.loc.privatePics
  if(folder){
   const fs=xsFiles,path=xsNodePath
   const root=await fs.realpath(adapter.getBasePath())
   let current=''
   for(const part of folder.split('/')){
    current=current?current+'/'+part:part
    const absolute=path.join(root,...current.split('/'))
    if(!await adapter.exists(current))await adapter.mkdir(current)
    const stat=await fs.lstat(absolute)
    if(!stat.isDirectory()||stat.isSymbolicLink()||await fs.realpath(absolute)!==absolute)throw Error('folder')
   }
  }else if(!await adapter.exists(dir))await adapter.mkdir(dir)
  const k='local-'+id+'.'+photo.ext
  if(!/^local-[0-9a-f-]+\.(?:jpg|png|webp)$/.test(k))throw Error('name')
  if(await adapter.exists(dir+'/'+k))throw Error('exists')
  await adapter.writeBinary(dir+'/'+k,Uint8Array.from(photo.bytes).buffer)
  if(folder){
   ;(settings.coverLocations??={})[k]=folder
   this.loc.paths.set(k,folder)
  }
  return k
 }
 async onOpen(){
  await this.plugin.xsStorage
  this.loc=locations(this.plugin)
  const {adapter}=this.app.vault,{index}=this.loc
  try{
    const ctx=await xsContext(this.plugin,this.loc)
    let original=ctx.raw
    const data=ctx.data
    collectionCheck(data);this.data=data
    this.disposed=false;this.approvedCloud=null;data.useCos=false
    const src=file=>cosURL(file)?(xsAllowed&&xsCanReadCloud(file)?cosURL(file):xsCloudPlaceholder):adapter.getResourcePath(locatePhoto(this.loc,file))
    const save=async next=>{
      collectionCheck(JSON.parse(next))
      if(!this.loc.demo&&(!this.plugin.xsReadyToWrite||this.plugin.xsLocked||this.loc.index!==locations(this.plugin).index))throw Error('readonly')
      await xsCheckLocation(this.plugin)
      await xsDaily(this,original||next)
      await xsReplace(adapter,index,original,next)
      original=next;this.plugin.xsHadIndex=true
    }
    this.persist=save
    this.sourceFor=src
    setFolderVisibility(data.hideCovers!==false,this.loc.legacyFolder,this.app.workspace)
    this.showCards()
  }catch(e){this.contentEl.setText(xsIssueText(this.plugin,e.message)||xsWord('无法读取收藏。请保留原文件，在设置中选择完整备份恢复。','Cannot read the collection. Keep the original file and restore a complete backup in settings.'))}
 }
 showCards(){
  this.ui=shelfUI(this.contentEl,this.data,this.sourceFor,this.persist,{view:this,rereadShelf:async()=>{
    const old=this.ui
    this.contentEl.inert=true
    try{
      await xsContext(this.plugin)
      if(this.disposed||this.ui!==old)return false
      old.close();this.ui=null;await this.onOpen()
      return !!this.ui
    }catch{return false}finally{this.contentEl.inert=false}
  },navigate:id=>{
    const ui=this.ui
    this.leaf.setViewState({type:TYPE,state:{workId:id}}).catch(()=>{if(this.ui===ui&&!this.disposed)ui.navigate(id)})
  },isSource:sourceLink,original:w=>new OriginalForm(this,null,w).open(),add:w=>new CardAdd(this,w).open(),likes:url=>new LikeFlow(this,url).open(),cloud:()=>new CloudPanel(this).open()})
 }
 async applyData(data,afterSave){
  if(this.disposed)throw Error('closed')
  await this.ui.ready()
  await this.persist(JSON.stringify(data,null,2))
  afterSave?.()
  this.ui.close();this.data=data;this.showCards()
 }
 async onClose(){this.disposed=true;this.approvedCloud=null;for(const m of this.imports||[])m.close();await Promise.all([...(this.bpSessions||[])].map(([key,s])=>bpEnd(this,key,s)));if(this.ui){this.ui.protect?.();await this.ui.flush();this.ui.close()}}
}
export default class Folio extends Plugin{
 onload(){
  xsBoot(this)
  this.xsStorage=xsInitStorage(this)
  let stopped=false
  this.register(()=>{stopped=true;setFolderVisibility(false)})
  this.app.workspace.onLayoutReady(async()=>{
    try{
      await this.xsStorage
      if(this.xsConfigBroken)return
      const loc=locations(this),a=this.app.vault.adapter
      const d=await a.exists(loc.index)?JSON.parse(await a.read(loc.index)):{}
      if(!stopped){xsLegacyCovers(loc,this.app.vault,d);setFolderVisibility(d.hideCovers!==false,loc.legacyFolder,this.app.workspace)}
    }catch{ /* Folder visibility is optional. */ }
  })
  this.registerView(TYPE,leaf=>new CardView(leaf,this))
  const show=async(add=false)=>{
    await this.xsStorage
    const work=this.app.workspace
    const leaf=work.getLeavesOfType(TYPE)[0]||work.getLeaf('tab')
    if(!leaf)return
    if(leaf.getViewState().type!==TYPE)await leaf.setViewState({type:TYPE,active:true})
    if(work.revealLeaf)await work.revealLeaf(leaf)
    else work.setActiveLeaf(leaf,{focus:true})
    if(leaf.view.ui){if(add==='covers')new XSCoverBatch(leaf.view).open();else if(add==='likes')new LikeFlow(leaf.view).open();else if(add==='cos')new CloudPanel(leaf.view).open();else if(add)new CardAdd(leaf.view,null).open()}
  }
  xsSettings(this,show)
  this.addCommand({id:'backup',name:xsWord('备份与恢复','Backup and restore'),callback:()=>xsOpenBackup(this)})
  this.addRibbonIcon('disc-3',xt('心上生花'),()=>show())
  this.addCommand({id:'covers',name:xt('批量补齐原作封面'),callback:()=>show('covers')})
  this.addCommand({id:'shelf',name:xt('打开我的收藏'),callback:()=>show()})
  this.addCommand({id:'add',name:xt('添加作品'),callback:()=>show(true)})
  this.addCommand({id:'x-import',name:xt('导入 X 喜欢（归档或内嵌浏览）'),callback:()=>show('likes')})
  this.addCommand({id:'cos',name:xt('封面保存与 PicGo'),callback:()=>show('cos')})
  this.addCommand({id:'likes',name:xt('旧版 · 导入 X 喜欢到笔记清单'),callback:()=>new LikeList(this.app).open()})
  this.addCommand({id:'legacy',name:xt('旧版 · 查看独立笔记'),callback:()=>new Shelf(this.app).open()})
  if(locations(this).demo)this.app.workspace.onLayoutReady(()=>show().catch(()=>new Notice(xt('点左侧的光碟打开收藏。'))))
 }
}

export { TYPE, collectionCheck, locations, uid, xsLegacyCovers }
