import { xsOrigin, xsOriginChoices, xsOriginLabel, xsHasOfficial } from './origin.js'
import { xsEdition, xsFitSettings, xsFace, xsSetFit } from './binding.js'
import { xsAdjust } from './fitting.js'
import { xsCreditLine } from './medium-fields.js'
import { BMJournal } from './journal.js'
import { bmSeason } from './memories.js'
import { xsDevices, xsShape, xsFormatName, xsFormatsByMedium, xsMedium, xsObject } from './medium.js'
import { xsFileField, xsFileError, xsFileMapped, xsOpenFile } from './local-files.js'
import { XSAlbum, xsAlbumFanLimit } from './album.js'
import { authorChoices, authorGroups, fanByline, fanCredits, fanSite, matchesLibrary, prepareMove, xsFanArt, xsBylineMatch, xsMatchesCard, xsSeriesHits, xsSearchText, xsCardTemplate, xsSiteLabel } from './authors.js'
import { fanCategories, xsOngoing, xsOrders, xsSorted } from './categories.js'
import { collectionBin } from './collection-bin.js'
import { withCover } from './cos.js'
import { XSCoverBatch } from './cover-ui.js'
import { xsMakeDeck } from './deck.js'
import { uid } from './desktop.js'
import { xsDrafts } from './drafts.js'
import { xsFolderDrop } from './folder-drop.js'
import { choices, workChoices } from './import-ui.js'
import { xsInlineRating } from './inline-score.js'
import { initialCategories, key, norm, parse } from './legacy.js'
import { xsCustomParse } from './custom-links.js'
import { dossier, likesURL, xsMatchText } from './likes-flow.js'
import { xsLang, xsLocalRoot, xsUnits, xt } from './locale.js'
import { xsWord } from './manage.js'
import { xsDuplicate, xsReadPhoto } from './original.js'
import { xsSerialIcon, xsCardFace, xsSkins, xsSmallPhoto, xsSourceMark } from './platforms.js'
import { xsSeriesUI } from './series.js'
import { glint, lettering, queen } from './signature.js'
// 自编的共享卡片界面。来源、图片署名与官方文档在本项目的 README.md。
function shelfUI(root, data, imageURL, persist,bridge={}) {
  const doc=root.ownerDocument
  const el=(tag,cls,text)=>{
    const n=doc.createElement(tag)
    if(cls)n.className=cls
    if(text!=null)n.textContent=text
    return n
  }
  // Keep the current results and manual selection until the user commits an IME candidate.
  // MDN contributors: https://developer.mozilla.org/en-US/docs/Web/API/InputEvent/isComposing
  // https://developer.mozilla.org/en-US/docs/Web/API/Element/compositionend_event
  function bindSearch(field,refresh){
    let before=null
    field.addEventListener('compositionstart',()=>{before=field.value})
    field.addEventListener('compositionend',()=>{
      const changed=field.value!==before
      before=null
      if(changed&&field.isConnected)refresh()
    })
    field.oninput=e=>{if(!e?.isComposing&&before===null)refresh()}
  }
  const div=(c,t)=>el('div',c,t)
  const btn=(c,label,click)=>{
    const n=el('button',c,label)
    n.type='button';n.onclick=click;return n
  }
  const paths={

    photo:'M3 4H21V20H3ZM3 16L9 10L14 15L17 12L21 16M16 8a1 1 0 1 1-2 0a1 1 0 1 1 2 0',
    novel:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
    spines:'M4 3v18M9 3v18M14 4l5 16M2 21h20',
    back:'M14 5l-7 7 7 7',next:'M10 5l7 7-7 7',close:'M6 6l12 12M18 6L6 18',
    external:'M14 4h6v6M20 4L10 14M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5',
    search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
    pen:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',stack:'M4 7h15v12H4zM7 4h15v12',
    star:'M12 2.4l2.9 6.1 6.8.9-4.9 4.8 1.2 6.7-6-3.2-6 3.2 1.2-6.7-4.9-4.8 6.8-.9Z',
    play:'M8 5L19 12 8 19Z',check:'M5 12l5 5L20 6'
  }
  const svg=(tag,a)=>{
    const v=doc.createElementNS('http://www.w3.org/2000/svg',tag)
    for(const [k,val] of Object.entries(a))v.setAttribute(k,String(val))
    return v
  }
  function icon(name){
    const v=svg('svg',{viewBox:'0 0 24 24','aria-hidden':true,fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round','stroke-linejoin':'round'})
    v.append(svg('path',{d:paths[name]}));return v
  }
  const image=(file,alt='',cls='')=>{
    if(!file)return el('span','cv-missing',xt('封面暂缺'))
    const i=el('img',cls);i.referrerPolicy='no-referrer';i.alt=alt;i.draggable=false;i.src=imageURL(file)
    i.onerror=()=>{i.replaceWith(el('span','cv-missing',xt('封面暂缺')))}
    return i
  }
  const named=(name,label,fn)=>{
    const b=btn('cv-icon','',fn);b.title=label;b.setAttribute('aria-label',label);b.append(icon(name));return b
  }
  let pending=null,writing=false,problem=false,seq=0,notices=new Set(),showing=null
  const bin=collectionBin(data)
  // 旧版只有二创评分。升级时不从二创均分推断原作分数。
  for(const w of data.works){
    if(!Array.isArray(w.leads))w.leads=['','']
    if(w.rating===undefined)w.rating=null
  }
  const sortBy=bridge.view?(bridge.view.xsOrder??={works:'',cards:''}):{works:'',cards:''}
  function sortField(k,update){
    const select=choices(el('select','xp-order'),xsOrders,sortBy[k])
    select.setAttribute('aria-label',k==='works'?xt('原作排序'):xt('衍生作品排序'))
    select.title=xt('按评分或收藏时间排序，未评分或无日期的排在最后')
    select.onchange=()=>{sortBy[k]=select.value;update()}
    return select
  }
  const groups=new Map(data.works.map(w=>[w,fanCategories(w,initialCategories,()=>xsSorted(bin.live(w),sortBy.cards))]))
  function report(status){
    for(const n of notices){
      if(!root.contains(n))notices.delete(n)
      else {n.textContent=status;n.hidden=!status;n.classList.toggle('cv-error',problem)}
    }
  }
  const conflictDetected=()=>['changed','config-changed'].includes(issue)
  const warning=()=>conflictDetected()?xsWord('未保存，查看提示','Unsaved. See details'):xt('保存失败，点此重试')
  const drafts=xsDrafts(bridge.view),say=xsWord
  const banners=[div('xs-save-warning'),div('xs-save-warning')]
  let issue='',protectedNow=false
  function redrawWarning(){
    const saved=drafts.previous(),current=drafts.text()
    const text=[...saved.map(r=>r.text),current].filter(Boolean).join('\n\n')
    app.classList.toggle('xs-warning-visible',problem||saved.length>0)
    for(const box of banners){
      box.replaceChildren()
      box.hidden=!problem&&!saved.length
      if(box.hidden)continue
      const conflict=conflictDetected()
      const title=problem?(conflict?say('收藏已在别处修改，本次更改未保存。','Collection changed elsewhere. Edits not saved.'):say('更改未保存。','Edits not saved.')):say('找到了上次未保存的点评或评分。','Unsaved review or rating found.')
      const help=problem?(current?(protectedNow?say('点评和评分已留在本机。请先复制，核对最新收藏后再填写。','Reviews and ratings kept locally. Copy them, then check the latest collection.'):say('本机草稿写入失败，关闭前请复制。','Draft storage failed. Copy before closing.')):say('请先检查同步和文件写入权限。','Check sync and write access.')):say('请复制核对后手动填回。','Copy and reapply after checking the latest version.')
      box.setAttribute('role','alert')
      box.append(el('strong','',title),el('span','',' '+help))
      const row=div('xs-draft-controls')
      if(text){
        const details=el('details'),field=el('textarea')
        field.readOnly=true;field.value=text;field.rows=3
        field.setAttribute('aria-label',say('未保存的草稿','Unsaved draft'))
        details.append(el('summary','',say('查看草稿','View draft')),field)
        box.append(details)
        const copy=btn('',say('复制草稿','Copy draft'),async()=>{
          try{await doc.defaultView.navigator.clipboard.writeText(text);copy.textContent=say('已复制','Copied')}
          catch{details.open=true;field.focus();field.select();copy.textContent=say('请手动复制','Copy manually')}
        })
        row.append(copy)
      }
      if(problem){
        if(!conflict)row.append(btn('',say('重试保存','Retry save'),()=>flush()))
        if(protectedNow&&bridge.rereadShelf){
          const reload=btn('',say('重新读取','Reload'),async()=>{
            if(writing||!drafts.protect())return
            reload.disabled=true
            if(!await bridge.rereadShelf()){reload.disabled=false;reload.textContent=say('读取失败，请检查同步后重试','Check sync and retry')}
          })
          row.append(reload)
        }
      }else if(saved.length){
        const discard=btn('',say('清除草稿','Clear draft'),()=>{
          if(discard.dataset.confirm!=='yes'){discard.dataset.confirm='yes';discard.textContent=say('确认清除草稿','Confirm clear');return}
          try{drafts.remove(saved.map(r=>r.id));redrawWarning()}catch{discard.textContent=say('清除失败，请重试','Failed. Retry')}
        })
        row.append(discard)
      }
      box.append(row)
    }
  }
  function flush(){
    if(writing)return writing
    if(pending===null)return Promise.resolve()
    writing=drain().finally(()=>{writing=null;if(!problem&&pending!==null)flush()})
    return writing
  }
  async function drain(){
    problem=false
    try{
      while(pending!==null){
        const snap=pending
        await persist(snap)
        if(snap===pending)pending=null
      }
      drafts.clear();issue='';protectedNow=false
      report(xt('已保存'));redrawWarning()
    }catch(e){issue=e.message;problem=true;protectedNow=drafts.protect();report(warning());redrawWarning()}
  }
  function mark(owner){
    drafts.track(owner,showing)
    pending=JSON.stringify(data,null,2);problem=false
    report(xt('正在保存…'));flush()
  }
  function signal(){
    for(const n of notices)if(!root.contains(n))notices.delete(n)
    const b=btn('cv-signal',problem?warning():pending?xt('正在保存…'):'',()=>{if(!problem)return;if(!conflictDetected()){flush();return}const box=banners[modal.open?1:0];box.scrollIntoView({block:'nearest'});box.querySelector('summary,button')?.focus()})
    b.hidden=!b.textContent;b.setAttribute('aria-live','polite');b.classList.toggle('cv-error',problem);notices.add(b);return b
  }
  const app=div('cv-app'),page=div('cv-page'),modal=el('dialog','cv-dialog'),panel=div('cv-panel')
  xsLocalRoot(app);app.setAttribute?.("data-xs-look",bridge.view?.plugin?.xsLook||"host");root.replaceChildren(app);app.append(flowerShade(),page,modal);app.insertBefore(banners[0],page);modal.append(banners[1],panel);redrawWarning()
  // 删除和恢复只有在清单写入成功后才重绘。分类或点评尚未保存时先等待。
  const ask=el('dialog','cv-ask'),toast=div('cv-removed')
  function showToast(visible){
    toast.hidden=!visible
    app.classList.toggle('cv-toast-visible',visible)
  }
  showToast(false);toast.setAttribute('aria-live','polite');app.append(ask,toast)
  let busy=false,homeTop=0,railLeft=0
  ask.oncancel=e=>{if(busy)e.preventDefault()}
  ask.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();if(busy)e.preventDefault()}}
  function showAsk(title,confirming=false){
    ask.classList.remove('xf-catalog');ask.replaceChildren()
    ask.setAttribute('aria-label',title)
    ask.setAttribute('role',confirming?'alertdialog':'dialog')
    const heading=el('h2','',title),alert=div('cv-write-error')
    alert.setAttribute('role','alert');ask.append(heading,alert)
    ask.removeAttribute('aria-describedby')
  }
  async function commit(change,after,rollback){
    if(busy)return
    busy=true
    const before=data.removed,alert=ask.querySelector('.cv-write-error')
    const controls=[...ask.querySelectorAll('button:not(:disabled)')]
    controls.forEach(b=>b.disabled=true)
    try{
      await flush()
      if(problem||pending!==null)throw Error('pending')
      change()
      await persist(JSON.stringify(data,null,2))
    }catch{
      rollback?.()
      if(before)data.removed=before
      else delete data.removed
      alert.textContent=xt('保存失败，未更改收藏。请检查清单是否在另一个窗口被修改。')
      controls.forEach(b=>b.disabled=false)
      return
    }finally{busy=false}
    ask.close();after()
  }
  function refreshCollection(){
    showToast(false)
    if(showing&&bin.live().includes(showing))openWork(showing)
    else home()
  }
  function history(restoreNow=null,highlight=null){
    const records=bin.events()
    if(!records.length)return
    showAsk(xt('最近删除'))
    const list=div('cv-history')
    for(const entry of records){
      const {parent,items,blocked}=bin.describe(entry)
      const row=div('cv-event'),copy=div('cv-log')
      copy.append(el('strong','',parent?'《'+parent.title+'》 · '+items.length+xt(' 件衍生作品'):items.length+xt(' 部原作')),
        el('span','',items.map(p=>p.title).join('、')))
      const recover=btn('cv-recover',blocked?xt('先恢复原作'):xt('恢复'),()=>restore(entry))
      recover.disabled=blocked
      recover.setAttribute('aria-label',(blocked?xt('先恢复原作 '):xt('恢复 '))+items.map(p=>p.title).join('、'))
      row.append(copy,recover);list.append(row)
      if(entry===highlight){row.classList.add('bm-target');row.tabIndex=-1}
    }
    const foot=div('cv-ask-actions')
    foot.append(btn('cv-neutral',xt('关闭'),()=>ask.close()))
    ask.append(list,foot);ask.showModal()
    if(highlight)list.querySelector('.bm-target')?.focus()
    function restore(entry){
      commit(()=>bin.restore(entry),refreshCollection)
    }
    if(restoreNow&&records.includes(restoreNow))restore(restoreNow)
  }
  function requestRemove(parent,items){
    if(!items.length||ask.open)return
    const n=items.length,what=parent?n+xt(' 件衍生作品'):n+xt(' 部原作')
    showAsk(xt('删除这 ')+what+'？',true)
    const names=div('cv-delete-list')
    for(const item of items)names.append(el('p','',item.title))
    const associated=parent?0:countOf(items)
    const detail=el('p','cv-warning',parent?xt('只从《')+parent.title+xt('》移除所选衍生作品，保留原作和原帖。'):
      (associated?xt('同时移除关联的 ')+associated+xt(' 件衍生作品。'):'')+xt('不会删除原帖或封面文件。'))
    detail.id='cv-consequence';ask.setAttribute('aria-describedby',detail.id)
    const options=div('cv-ask-actions')
    const cancel=btn('cv-neutral',xt('取消'),()=>ask.close())
    const confirm=btn('cv-confirm',xt('确认删除'),()=>{
      let event
      commit(()=>{event=bin.remove(parent,items)},()=>{
        if(modal.open){modal.onclose=null;modal.close();panel.replaceChildren()}
        if(!parent)query=''
        refreshCollection()
        toast.replaceChildren(el('span','',xt('已删除 ')+what),btn('cv-undo',xt('撤销'),()=>history(event)),named('close',xt('关闭删除提示'),()=>{showToast(false)}))
        showToast(true)
      })
    })
    options.append(cancel,confirm)
    ask.append(names,detail,el('p','cv-hint',xt('可在首页「最近删除」中恢复。')),options)
    ask.showModal();cancel.focus()
  }
  const pairText=w=>w.leads.filter(Boolean).join(' × ')
  // Only translate generated placeholders. A creator's chosen name may itself match a UI label.
  const creditLabel=g=>g.anonymous?xt('匿名'):g.missing?xt('待补署名'):g.name
  function creatorBook(){
    showAsk(xt('创作者'))
    ask.classList.add('xf-catalog')
    const groups=authorGroups(bin),filters=div('xc-tools'),q=el('input')
    q.type='search';q.placeholder=say('搜作者、作品或概述','Search creators, works or summaries');q.title=say('搜创作者、作品、系列或概述。多个线索用空格隔开','Search creators, works, series or summaries. Separate clues with spaces');q.setAttribute('aria-label',q.title)
    const sites=[...new Set(groups.map(g=>g.site))]
    const site=choices(el('select'),[['',xt('全部平台')],...sites.map(x=>[x,xsSiteLabel(x)])],'')
    site.setAttribute('aria-label',xt('作者平台'))
    const close=named('close',xt('关闭作者簿'),()=>ask.close())
    filters.append(q,site,close)
    const stats=div('xc-sum'),list=div('xc-directory')
    ask.append(filters,stats,list)
    function paint(){
     const term=norm(q.value).normalize('NFKC').toLowerCase()
     const folders=new Map(bin.live().map(w=>[w,xsSeriesHits(w,term)]))
     const shown=groups.filter(g=>!site.value||site.value===g.site).map(g=>{
       if(!term||xsBylineMatch(creditLabel(g),term)||xsSearchText(g.site).includes(term)||xsSearchText(xsSiteLabel(g.site)).includes(term))return g
       const entries=g.entries.filter(({w,p})=>[w.title,dossier(w).englishTitle].some(s=>xsSearchText(s).includes(term))||xsMatchesCard(p,term,folders.get(w)))
       return {...g,entries}
     }).filter(g=>g.entries.length)
     const all=new Set(shown.flatMap(g=>g.entries.map(a=>a.p)))
     stats.textContent=shown.filter(g=>!g.missing&&!g.anonymous).length+xt(' 位作者  ·  ')+all.size+xt(' 篇收藏')+(shown.some(g=>g.missing)?xt('  ·  含待补署名'):'')
     list.replaceChildren()
     if(!shown.length)list.append(div('xc-quiet',groups.length?xt('没有匹配的作者或作品'):xt('添加作品后，署名会出现在这里。')))
     for(const g of shown){
       const box=el('details','xc-group'),head=el('summary')
       head.append(el('span','xc-name',creditLabel(g)),el('span','xc-site',xsSiteLabel(g.site)),el('span','xc-count',xsUnits(g.entries.length,' 篇')))
       box.append(head)
       box.open=!!term||shown.length<=4||g===shown[0]
       for(const {w,p} of g.entries){
         const jump=btn('xc-item','',()=>{
           ask.close();groupsForAuthor(w,g.id,p)
         })
         const line=div('xc-text')
         line.append(el('b','',p.title),el('small','',[w.title,xsOriginLabel(p.origin),xt(p.category)].filter(Boolean).join(' · ')))
         jump.append(image(xsFanArt(w,p),'','xc-thumb'),line,icon('next'))
         jump.setAttribute('aria-label',xt('打开 ')+creditLabel(g)+' · '+p.title)
         box.append(jump)
       }
       list.append(box)
     }
    }
    bindSearch(q,paint);site.onchange=paint;paint();ask.showModal();q.focus()
  }
  function groupsForAuthor(w,id,p){
    groups.get(w).select('')
    openWork(w,id,p)
  }
  function editDossier(w){bridge.original(w)}
  function pairControl(w){
    const b=btn('cv-leads','',()=>editDossier(w))
    const names=pairText(w)
    b.append(el('span','',names||xt('添加主角')),icon('pen'))
    b.setAttribute('aria-label',xt('编辑原作资料 ')+names);b.title=[names,xt('编辑原作资料')].filter(Boolean).join(' · ')
    return b
  }

  function review(owner,workView,inlay,medium){
    const d=div('cv-review cv-scorebox'),top=div('cv-row'),id='cv-note-'+(++seq)
    const label=workView?xt('我的原作点评'):xt('我的衍生作品点评')
    const field=el('textarea','cv-input');field.id=id
    field.setAttribute('aria-label',label);field.value=owner.review;field.rows=workView?2:3
    field.placeholder=workView?xt('写下原作点评…'):xt('写下衍生作品点评…')
    const pen=named('pen',workView?xt('写原作点评'):xt('写衍生作品点评'),()=>{
      field.hidden=false;field.focus();field.setSelectionRange(field.value.length,field.value.length)
    })
    field.hidden=!owner.review.trim()
    field.onblur=()=>{if(!field.value.trim())field.hidden=true}
    field.oninput=()=>{owner.review=field.value;mark(owner)}
    const rating=div('cv-rating'),number=el('span','cv-number')
    const clear=btn('cv-clear',xt('清空'),()=>set(null))
    clear.setAttribute('aria-label',xt('清空')+' · '+xt('我的评分'))
    pen.setAttribute('aria-controls',id)
    const expanded=()=>{
      pen.setAttribute('aria-expanded',String(!field.hidden))
      inlay?.classList.toggle('cv-writing',!field.hidden)
    }
    expanded();pen.addEventListener('click',expanded);field.addEventListener('blur',expanded)
    const scale=stars(owner.rating,n=>set(n))
    scale.setAttribute('role','group');scale.setAttribute('aria-label',workView?xt('原作评分'):xt('衍生作品评分'))
    function update(){
      number.textContent=owner.rating==null?'':owner.rating/2+xt(' 星')
      clear.hidden=number.hidden=owner.rating==null
      scale.showScore(owner.rating)
    }
    function set(n){owner.rating=n;update();mark(owner)}
    update()
    const controls=medium==='tv'||medium==='controller'?d:top
    controls.append(el('span','cv-label',xt('我的评分')),signal(),pen)
    if(controls===top)d.append(top)
    rating.append(scale,number,clear);d.append(rating,field)
    return d
  }
  function frame(p){
    const box=div('cv-frame')
    const main=image(p.cover,p.title,'cv-main-img')
    main.addEventListener('load',()=>{
      if(!xsSmallPhoto(main))return
      box.classList.add('cv-thumbnail')
      if(box.parentElement===panel)panel.classList.add('cv-small-photo')
      box.append(el('span','cv-dimensions',main.naturalWidth+' × '+main.naturalHeight+' px'))
    },{once:true})
    box.append(image(p.cover,'','cv-blur'),main)
    return box
  }
  function signature(n,small=false){
    const c=el('canvas',small?'cv-logo cv-small':'cv-logo')
    c.width=1160;c.height=460
    const chinese=xsLang==='zh'||xsLang==='zh-TW'
    c.setAttribute('role','img');c.setAttribute('aria-label',chinese?'心上生花 · Bloomemento':'Bloomemento')
    const ctx=c.getContext('2d')
    ctx.scale(2,2)
    ctx.direction='ltr'
    ctx.textAlign='center'
    ctx.fillStyle='#335b5b'
    if(chinese){
      ctx.save();ctx.translate(27,0);ctx.scale(.89,.84)
      lettering(ctx,n,'#335b5b','#739994','#79a6af','#cd7e75');ctx.restore()
      ctx.font='italic 38px Georgia, serif';ctx.letterSpacing='3px'
      ctx.fillText('Bloomemento',285,218)
    }else{
      ctx.font='italic 83px Georgia, serif'
      ctx.fillText('Bloomemento',253,147,486)
      queen(ctx,515,74,46,-.44,true)
      ctx.strokeStyle='#779e92';ctx.lineWidth=2;ctx.beginPath()
      ctx.moveTo(81,168);ctx.bezierCurveTo(366,198,528,168,519,92);ctx.stroke()
      glint(ctx,500,151,9)
    }
    return c
  }
  function flowerShade(){
    const a=el('canvas','cv-petals')
    a.width=980;a.height=980;a.setAttribute('aria-hidden','true')
    const ctx=a.getContext('2d')
    queen(ctx,490,490,394,-.42,true)
    return a
  }
  function countOf(all){return all.reduce((n,w)=>n+bin.live(w).length,0)}
  function plate(w,wrap){
    const shape=xsShape(w,true)
    if(shape!=='film'){
      const hand=div('bm-exhibit')
      const art=image(w.cover,'','bm-img')
      if(shape==='game'||shape==='tape'){
        hand.classList.add('bm-insert')
        xsFace(hand,w,art,data.works.indexOf(w),bridge.view)
      }else{
        const model=xsObject(hand,w,art,shape)
        const picture=model.querySelector('.bm-picture')
        const paper=shape==='book'
        if(paper)wrap.style.setProperty('--plate-size',String(xsFitSettings('book',w.jacket).size||76.4))
        xsEdition(wrap,w,art,bridge.view,picture)
      }
      return hand
    }
    const bed=div('cv-bed'),disc=div('cv-dvd')
    disc.append(image(w.cover,'','cv-art'));bed.append(disc)
    return bed
  }
  let query='',pendingSearch=null,mode='ticket',homeOngoing=false
  function ongoingFilter(cls,click){
    const b=btn('bm-ongoing-only '+cls,'',click)
    b.append(xsSerialIcon(b),el('span','',xt('连载中')),el('small'))
    return b
  }
  const smallCount=n=>String(n).padStart(2,'0')
  const pref='xinshang.card.mode.v3',fanPref='xinshang.card.display'
  let deck=false
  try{deck=doc.defaultView.localStorage.getItem(fanPref)==='deck'}catch{ /* Layout preferences are optional. */ }
  try{if(doc.defaultView.localStorage.getItem(pref)==='spine')mode='spine'}catch{ /* Layout preferences are optional. */ }
  function itemCount(w){
    const cards=bin.live(w)
    return xsHasOfficial(cards)?cards.length+say(' 件收藏',' saved'):xsUnits(cards.length,' 件衍生作品')
  }
  function ticket(w,index,select){
    const b=btn('cv-movie','',select)
    b.setAttribute('aria-label',w.title+'，'+itemCount(w))
    b.dataset.medium=xsMedium(w)
    b.title=w.title+' · '+xsFormatName(w)
    const text=div('cv-caption'),meta=div('cv-castline')
    meta.append(el('span','',pairText(w)),stars(w.rating))
    text.append(el('h2','',w.title))
    const english=dossier(w).englishTitle
    if(english){const line=el('span','xc-en',english);line.title=english;text.append(line)}
    const info=div('bm-info'),heading=div('bm-key')
    info.append(heading,text,meta)
    if(w.review.trim()){const note=div('cv-excerpt');note.append(el('span','',w.review.trim()));info.append(note)}
    const count=div('cv-amount')
    count.append(icon('stack'),el('span','',itemCount(w)))
    xsFace(b,w,image(w.cover,'','bm-img'),index,bridge.view)
    if(b.dataset.medium==='film'){
      const h=text.querySelector('h2')
      const words=w.title.split(/(?<=[a-z])(?=[A-Z])/)
      if(words.length>1){h.replaceChildren();words.forEach((v,i)=>{if(i)h.append(el('wbr'));h.append(doc.createTextNode(v))})}
    }
    heading.append(el('span','',xsFormatName(w)),count)
    b.append(info)
    return b
  }
  function spine(w,index,select){
    const b=btn('cv-spine','',select)
    b.setAttribute('aria-label',w.title+'，'+itemCount(w))
    b.dataset.medium=xsMedium(w)
    b.title=w.title+' · '+xsFormatName(w)
    const strip=div('cv-edge')
    if(b.dataset.medium!=='film')strip.append(el('b','bm-badge',xsFormatName(w)))
    strip.append(image(w.cover,'','cv-spine-img'),el('h2','',w.title),el('span','',w.rating?w.rating/2+' ★':smallCount(bin.live(w).length)+xt(' 篇')))
    b.append(strip)
    if(['book','game','tape'].includes(b.dataset.medium))xsEdition(strip,w,strip.querySelector('img'),bridge.view)
    return b
  }
  let watchObjects=null,dismissedYear=null
  function home(focusId){
    watchObjects?.disconnect()
    const Observer=doc.defaultView?.ResizeObserver
    watchObjects=Observer?new Observer(entries=>{
      for(const {target} of entries){
        const card=target.closest('.cv-movie')
        if(!card?.isConnected||!target.offsetWidth)continue
        const caption=card.querySelector('.bm-info')
        const x=target.getBoundingClientRect().left-caption.getBoundingClientRect().left
        if(Math.abs(x)>.05)caption.style.setProperty('--bm-shift',((parseFloat(doc.defaultView.getComputedStyle(caption).marginLeft)||0)+x)+'px')
      }
    }):null
    showing=null
    const bar=div('cv-bar'),brand=el('h1','cv-brand'),search=el('label','cv-search'),q=el('input')
    brand.append(signature(countOf(bin.live())));brand.setAttribute('aria-label',brand.firstChild.getAttribute('aria-label'))
    q.type='search';q.value=query;q.placeholder=say('搜原作、作者、概述或点评','Find titles, creators, summaries or notes');q.title=say('搜原作或收藏。多个线索用空格隔开，如 雨夜 末班车','Search titles or saved works. Separate clues with spaces');q.setAttribute('aria-label',q.title)
    const right=div('cv-toptools')
    search.append(icon('search'),q);right.append(search)
    if(bridge.add)right.append(btn('xf-link xp-add',xt('＋ 新增原作'),()=>bridge.original(null)))
    if(bridge.likes){
      const imp=btn('xf-link',xt('导入喜欢'),()=>bridge.likes(''))
      const cloud=btn('xf-link xf-gear',xt('封面设置'),bridge.cloud)
      right.insertBefore(imp,search.nextSibling);right.insertBefore(cloud,imp.nextSibling)
      q.addEventListener('paste',e=>{const u=likesURL(e.clipboardData?.getData('text')||'');if(u){e.preventDefault();bridge.likes(u)}})
    }
    if(bridge.add)right.append(btn('xf-link xf-gear',xt('添加作品'),()=>bridge.add(null)))
    bar.append(brand,right)
    const header=div('cv-shelf-head'),title=div('cv-shelf-title'),grid=div('cv-books'),stats=el('span','cv-stats')
    const subject=el('h2','',xt('我的收藏'))
    title.append(subject,stats)
    const views=div('cv-views')
    const modes=['ticket','spine'].map((m,i)=>{
      const b=btn('cv-switch','',()=>{
        mode=m
        try{doc.defaultView.localStorage.setItem(pref,m)}catch{ /* Layout preferences are optional. */ }
        show()
      })
      b.append(icon(i?'spines':'stack'),el('span','',i?xt('竖排'):xt('陈列')))
      views.append(b);return b
    })
    const selected=new Set(),recent=btn('cv-recent',xt('最近删除'),()=>history())
    recent.hidden=!bin.events().length
    let removing=false,shown=[]
    const remove=btn('cv-remove',xt('删除'),()=>{removing=!removing;selected.clear();show()})
    remove.hidden=!bin.live().length
    const tools=div('cv-delete-tools')
    const authors=btn('xc-authors',xt('创作者'),creatorBook)
    const gaps=bin.live().filter(w=>!w.cover).length
    const medium=el('select','bm-medium')
    medium.setAttribute('aria-label',xt('筛选原作类型'))
    medium.title=xt('筛选原作类型')
    const live=bin.live()
    const valueOf=w=>xsFormatsByMedium.has(w.medium)?w.medium:'?'
    const totals=new Map()
    for(const w of live)totals.set(valueOf(w),(totals.get(valueOf(w))||0)+1)
    for(const key of ['',...xsFormatsByMedium.keys(),'?']){
      const label=xt(!key?'全部类型':key==='?'?'未指定':key)
      const option=el('option','',label+' · '+(key?(totals.get(key)||0):live.length))
      option.value=key;medium.append(option)
    }
    medium.value=sortBy.medium||''
    medium.onchange=()=>{sortBy.medium=medium.value;show()}
    const fit=btn('xc-authors tu-trigger',say('调整封面','Adjust covers'),()=>{
      const rows=shown.filter(w=>w.cover).map(w=>({w,src:imageURL(w.cover),index:data.works.indexOf(w)}))
      const owner=bridge.view?.ui
      if(!owner)return
      xsAdjust(app,rows,bridge.view,async changes=>{
        if(bridge.view.ui!==owner||!app.isConnected)throw Error('closed')
        await owner.ready()
        const next=structuredClone(data)
        for(const {w,settings} of changes){
          const dest=next.works.find(a=>a.id===w.id)
          if(!dest||dest.cover!==w.cover)throw Error('missing')
          xsSetFit(dest,settings)
        }
        await persist(JSON.stringify(next,null,2))
        for(const {w,settings} of changes)xsSetFit(w,settings)
        if(app.isConnected)show()
      })
    })
    const ongoing=ongoingFilter('bm-home-ongoing',()=>{homeOngoing=!homeOngoing;selected.clear();show()})
    tools.append(ongoing,medium,sortField('works',()=>show()),fit,...(gaps?[btn('xc-authors',xt('补齐封面 · ')+gaps,()=>new XSCoverBatch(bridge.view).open())]:[]),authors,recent,remove)
    const spotlight=bmSeason(new Date()),chinese=xsLang.startsWith('zh')
    const openYear=y=>new BMJournal(bridge.view,y).open()
    const more=btn('xc-authors bj-more','•••',()=>{menu.hidden=!menu.hidden;more.setAttribute('aria-expanded',String(!menu.hidden))})
    more.title=chinese?'更多':'More';more.setAttribute('aria-label',more.title);more.setAttribute('aria-expanded','false')
    const wrap=div('bj-wrap'),menu=div('bj-menu')
    menu.hidden=true
    const hide=()=>{menu.hidden=true;more.setAttribute('aria-expanded','false')}
    menu.append(btn('xc-authors',xt('年度回顾'),()=>{hide();openYear(null)}))
    wrap.append(more,menu);tools.append(wrap)
    wrap.onfocusout=e=>{if(!wrap.contains(e.relatedTarget))hide()}
    wrap.onkeydown=e=>{if(e.key==='Escape'){hide();more.focus()}}
    if(spotlight&&dismissedYear!==spotlight&&countOf(bin.live())){
      const gift=div('bj-gift'),dismiss=btn('xc-authors','×',()=>{dismissedYear=spotlight;gift.remove()})
      dismiss.title=chinese?'收起年度提醒':'Dismiss annual reminder';dismiss.setAttribute('aria-label',dismiss.title)
      gift.append(btn('xc-authors','✉  '+spotlight+' '+xt('年度回顾'),()=>openYear(spotlight)),dismiss)
      tools.insertBefore(gift,authors)
    }
    header.append(title,div('cv-line'),tools,views)
    const action=div('cv-batch cv-batch-works'),all=btn('cv-all',xt('全选'),()=>{
      if(selected.size===shown.length)selected.clear()
      else for(const work of shown)selected.add(work)
      sync()
    })
    const count=el('span','cv-chosen'),apply=btn('cv-remove-selected',xt('删除所选'),()=>requestRemove(null,shown.filter(w=>selected.has(w))))
    action.append(all,count,apply)
    const body=div('cv-library')
    body.append(header,action,grid);page.replaceChildren(bar,body)
    const cards=new Map()
    function sync(){
      all.textContent=shown.length&&selected.size===shown.length?xt('取消全选'):xt('全选');all.disabled=!shown.length
      apply.disabled=!selected.size
      count.textContent=xt('已选 ')+selected.size+xt(' 张')
      for(const [w,b] of cards)if(removing)b.setAttribute('aria-pressed',String(selected.has(w)))
    }
    function show(){
      const term=xsSearchText(query),hits=new Map()
      let totalOngoing=0
      const byTitle=new Set()
      const works=xsSorted(bin.live().filter(w=>{
        if(medium.value&&valueOf(w)!==medium.value)return false
        const folders=term?xsSeriesHits(w,term):null
        const matchWork=!term||matchesLibrary(w,[],term)||(w.medium&&xsFormatName(w).toLowerCase().includes(term))
        let count=0,serialCount=0
        for(const p of bin.live(w)){
          const hit=term&&xsMatchesCard(p,term,folders)
          if(xsOngoing(p)&&(matchWork||hit))serialCount++
          if(hit&&(!homeOngoing||xsOngoing(p)))count++
        }
        if(matchWork)byTitle.add(w)
        totalOngoing+=serialCount
        if(homeOngoing&&!serialCount)return false
        if(count||homeOngoing)hits.set(w,homeOngoing?serialCount:count)
        return count||matchWork
      }),sortBy.works)
      ongoing.hidden=removing||(!totalOngoing&&!homeOngoing)
      ongoing.setAttribute('aria-pressed',String(homeOngoing))
      ongoing.lastChild.textContent=totalOngoing
      fit.hidden=mode==='spine'||removing||!bridge.view||!works.some(w=>w.cover)
      authors.hidden=removing
      watchObjects?.disconnect()
      shown=works;cards.clear()
      for(const w of selected)if(!works.includes(w))selected.delete(w)
      remove.textContent=removing?xt('取消'):xt('删除')
      action.hidden=!removing;grid.classList.toggle('cv-picking',removing)
      subject.textContent=term?xt('搜索结果'):xt('我的收藏')
      stats.textContent=xsUnits(works.length,' 部原作　·　')+(works.some(w=>xsHasOfficial(bin.live(w)))?countOf(works)+say(' 件收藏',' saved'):xsUnits(countOf(works),' 件衍生作品'))
      if(homeOngoing&&!removing)stats.textContent=xsUnits(works.length,' 部原作　·　')+xt('连载中')+' '+totalOngoing
      else if(hits.size&&!removing){
        const matched=[...hits.values()].reduce((sum,n)=>sum+n,0)
        stats.textContent=xsUnits(works.length,' 部原作　·　')+say('命中 '+matched+' 件收藏',matched+(matched===1?' matching item':' matching items'))
      }
      modes.forEach((v,i)=>v.setAttribute('aria-pressed',String(i===Number(mode==='spine'))))
      grid.classList.toggle('bm-mixed',works.length>=3&&works.some(w=>xsMedium(w)!=='film'))
      grid.classList.toggle('cv-upright',mode==='spine')
      grid.replaceChildren()
      const shelf=mode==='spine'&&works.length?div('cv-rail'):grid
      if(shelf!==grid)grid.append(shelf)
      for(const w of works){
        const index=data.works.indexOf(w)
        const b=(mode==='spine'?spine:ticket)(w,index,()=>{
          if(!removing){
            pendingSearch={id:w.id,text:homeOngoing&&byTitle.has(w)?'':query.trim(),ongoing:homeOngoing}
            homeTop=page.scrollTop;railLeft=shelf.scrollLeft
            if(bridge.navigate)bridge.navigate(w.id)
            else openWork(w)
            return
          }
          if(selected.has(w))selected.delete(w)
          else selected.add(w)
          sync()
        })
        b.setAttribute('aria-label',xsFormatName(w)+' · '+b.getAttribute('aria-label'))
        const count=hits.get(w),total=bin.live(w).length
        if(!removing&&count&&(mode==='spine'||count<total)){
          const line=say('匹配 '+count+' / 共 '+total+' 件',count+' of '+total+' match')
          const amount=b.querySelector('.cv-amount span')
          if(amount)amount.textContent=line
          const edge=b.querySelector('.cv-edge>span:last-child')
          if(edge){
            // Preserve a single readable line on narrow spines. Full counts remain in the title.
            const ratio=count+'/'+total
            edge.textContent=ratio.length<=5?ratio:String(count)
            edge.classList.add('bm-match-count')
          }
          b.title+=' · '+line
          b.setAttribute('aria-label',xsFormatName(w)+' · '+w.title+' · '+line)
        }
        if(removing){
          const check=div('cv-tick');check.append(icon('check'));b.append(check)
          b.setAttribute('aria-label',xt('选择原作 ')+w.title)
        }
        cards.set(w,b)
        b.style.setProperty('--tone',['#527f7d','#956b70','#727795','#8f764e'][index%4])
        shelf.append(b)
        const object=b.querySelector('.bm-object')
        if(object)watchObjects?.observe(object)
        if(w.id===focusId)b.focus({preventScroll:true})
      }
      sync()
      if(!works.length){
        const empty=div('cv-empty',homeOngoing?say('没有符合条件的连载作品','No ongoing works match'):term||medium.value?xt('没有符合条件的原作。'):xt('暂无原作，可从「最近删除」恢复。'))
        if(!homeOngoing&&!term&&!medium.value&&recent.hidden&&bridge.add){
          empty.classList.add('bm-welcome')
          empty.replaceChildren(el('strong','',say('把同一部原作的图、文和剪辑放在一起','Keep art, stories and edits together by original')),
            el('span','',say('先选一部喜欢的原作，再贴链接或关联本地文件。','Start with an original. Then add a link or a local file.')),
            btn('bm-begin',say('收藏第一篇','Save your first item'),()=>bridge.add(null)))
          if(bridge.likes)empty.append(btn('bm-import',say('已有收藏？批量导入','Import existing favorites'),()=>bridge.likes('')))
        }
        if(term||medium.value||homeOngoing)empty.append(btn('bm-reset',xt('清除筛选'),()=>{query=q.value='';sortBy.medium=medium.value='';homeOngoing=false;show()}))
        grid.append(empty)
      }
    }
    body.onkeydown=e=>{if(e.key==='Escape'&&removing){e.stopPropagation();removing=false;selected.clear();show()}}
    bindSearch(q,()=>{query=q.value;show()});show()
    page.scrollTop=focusId?homeTop:0
    if(focusId&&mode==='spine'&&grid.firstChild)grid.firstChild.scrollLeft=railLeft
  }
  function workHead(w){
    const bar=div('cv-bar cv-inside')
    const back=btn('cv-return','',()=>home(w.id));back.append(icon('back'),el('span','',xt('我的收藏')))
    const removeWork=btn('cv-remove',xt('删除原作'),()=>requestRemove(null,[w]))
    bar.append(back,signature(bin.live(w).length,true),removeWork)
    const body=div('cv-collection')
    const wrap=div('cv-box')
    const devices=xsDevices(w)
    function displayObject(){
      wrap.replaceChildren()
      const inlay=div('cv-inlay')
      wrap.dataset.medium=xsShape(w,true)
      const fit=xsFitSettings(xsMedium(w),w.jacket)
      wrap.style.setProperty('--turn',fit.turn*90+'deg')
      wrap.style.setProperty('--crop',fit.x*100+'% '+fit.y*100+'%')
      if(wrap.dataset.medium==='film'&&w.cover){
        const cover=image(w.cover,'','bm-sleeve')
        cover.onerror=()=>cover.remove()
        cover.setAttribute('aria-hidden','true')
        inlay.append(cover)
      }
      inlay.append(pairControl(w),review(w,true,inlay,wrap.dataset.medium));wrap.append(inlay,plate(w,wrap))
      if(wrap.dataset.medium==='game'){
        for(const grip of ['left','right']){
          const pad=div('bm-pad bm-'+grip)
          pad.setAttribute('aria-hidden','true')
          pad.append(div('bm-stick'),div('bm-keys'))
          wrap.append(pad)
        }
      }
      if(wrap.dataset.medium==='tape'){
        const dials=div('bm-meters')
        dials.setAttribute('aria-hidden','true')
        dials.append(div('bm-vu'),div('bm-vu'))
        inlay.prepend(dials)
      }
    }
    displayObject()
    const row=div('cv-shelf-head'),title=div('cv-shelf-title')
    title.append(el('h2','',xsHasOfficial(bin.live(w))?say('收藏作品','Saved works'):xt('衍生作品')),el('span','cv-stats',xsUnits(bin.live(w).length,' 篇')))
    row.append(title,div('cv-line'))
    const toolbar=div('cv-filterbar'),tabs=div('cv-categories'),lookup=el('label','cv-search cv-find'),search=el('input')
    search.type='search';search.placeholder=xt('搜作者、衍生作品或点评');search.setAttribute('aria-label',search.placeholder)
    lookup.append(icon('search'),search)
    tabs.setAttribute('role','group');tabs.setAttribute('aria-label',xt('衍生作品分类'))
    const person=el('select','xc-author-filter');person.setAttribute('aria-label',xt('按创作者筛选'))
    const platform=el('select','xc-author-filter xc-platform')
    platform.setAttribute('aria-label',xt('按衍生作品平台筛选'))
    const origin=el('select','xc-author-filter bm-origin-filter')
    origin.setAttribute('aria-label',say('按作品性质筛选','Filter by origin'))
    const side=div('xc-side');side.append(origin,platform,person,lookup);toolbar.append(tabs,side)
    const grid=div('cv-fans'),batch=div('cv-batch'),notice=div('cv-note')
    notice.setAttribute('aria-live','polite');notice.hidden=true;batch.hidden=true
    const intro=div('xc-original'),d=dossier(w)
    intro.append(el('h1','cv-name',w.title))
    if(d.englishTitle)intro.append(el('span','xc-english',d.englishTitle))
    const credit=xsCreditLine(w,d)
    if(credit)intro.append(el('small','xc-credit',credit))
    if(w.place){
     const details=el('details','xp-place')
     details.append(el('summary','',xt('存放位置')),div('',w.place));intro.append(details)
    }
    const actions=div('xc-work-actions')
    const edit=btn('xc-adjust',xt('编辑原作'),()=>editDossier(w))
    edit.prepend(icon('pen'))
    actions.append(edit)
    if(!w.cover)actions.append(btn('xc-adjust',xt('补封面'),()=>{editDossier(w);doc.querySelector('.xp-original .xp-options button')?.focus()}))
    if(devices.size>1){
      const label=el('label','bm-choice',xt('打开样式'))
      const menu=el('select','bm-device')
      for(const [id,name] of devices)menu.append(Object.assign(el('option','',xt(name)),{value:id}))
      menu.value=xsShape(w,true)
      menu.onchange=()=>{
        if(!devices.has(menu.value))return
        w.openAs=menu.value
        displayObject()
        mark(w)
      }
      label.append(menu);intro.append(label)
    }
    intro.append(actions)
    const dock=div('sf-dock')
    dock.append(row,toolbar,batch,notice)
    body.append(intro,wrap,dock,grid)
    page.replaceChildren(bar,body);page.scrollTop=0
    return {grid,row,tabs,search,batch,notice,body,person,platform,origin}
  }

  function stars(value,interactive){
    const row=div('cv-stars')
    const picks=[]
    for(let i=0;i<5;i++){
      const star=div('cv-star'),fill=div('cv-fill')
      fill.append(icon('star'));star.append(icon('star'),fill);row.append(star)
      if(interactive)for(let k=1;k<=2;k++){
        const units=2*i+k,half=btn('cv-half','',()=>interactive(units))
        half.setAttribute('aria-label',(units/2)+xt(' 星'));half.title=(units/2)+xt(' 星')
        picks.push(half);star.append(half)
        half.onmouseenter=()=>paint(units,false)
      }
    }
    function paint(n,chosen=true){
      Array.from(row.children).forEach((el,i)=>el.children[1].style.width=Math.min(100,Math.max(0,((n||0)-2*i)*50))+'%')
      if(chosen)picks.forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i+1)))
    }
    paint(value);row.onmouseleave=()=>paint(value)
    row.showScore=n=>{value=n;paint(n)}
    return row
  }
  function openWork(w,creator='',focusPost=null){
    watchObjects?.disconnect()
    showing=w
    const {grid,row,tabs,search,batch,notice,body,person,platform,origin}=workHead(w)
    const model=groups.get(w),selected=model.marked
    model.bySeries('');model.search('');model.byOrigin('');model.byPlatform('');model.byCreator(creator);selected.clear()
    const term=pendingSearch?.id===w.id?pendingSearch.text:''
    model.byOngoing(pendingSearch?.id===w.id&&pendingSearch.ongoing)
    if(model.ongoing)model.select('')
    pendingSearch=null
    if(term&&!creator&&!focusPost){
      model.select('');model.search(term)
      if(model.visible().length){search.value=term;body.classList.add('bm-filters-visible')}
      else model.search('')
    }
    origin.onchange=()=>{model.byOrigin(origin.value);selected.clear();notice.hidden=true;render()}
    platform.onchange=()=>{model.byPlatform(platform.value);selected.clear();notice.hidden=true;render()}
    person.onchange=()=>{model.byCreator(person.value);selected.clear();notice.hidden=true;render()}
    let managing=false
    const manager=btn('cv-manager',xt('管理'),()=>setManage(!managing))
    manager.setAttribute('aria-label',xt('管理衍生作品'))
    const direct=btn('cv-remove',xt('删除'),()=>setManage(true))
    direct.setAttribute('aria-label',xt('删除衍生作品'))
    const layout=div('cv-views xd-modes')
    layout.setAttribute('role','group');layout.setAttribute('aria-label',xt('衍生作品排列'))
    const nav=div('xd-nav')
    grid.before(nav)

    const setLayout=value=>{
      if(managing||deck===value)return
      deck=value
      try{doc.defaultView.localStorage.setItem(fanPref,deck?'deck':'grid')}catch{ /* Layout preferences are optional. */ }
      control.set(deck,true)
      syncMode()
    }
    const normal=btn('cv-switch',xt('普通'),()=>setLayout(false)),stack=btn('cv-switch',xt('交叠'),()=>setLayout(true))
    layout.append(normal,stack)
    function syncMode(){
      normal.setAttribute('aria-pressed',String(!deck||managing))
      stack.setAttribute('aria-pressed',String(deck&&!managing))
      layout.hidden=managing
    }
    origin.before(sortField('cards',()=>render()))
    row.append(layout,btn('xc-authors',xt('多图分享'),()=>new XSAlbum(bridge.view,w,
      model.ongoing||model.origin||model.filter||model.series||model.needle||model.creator||model.site
        ?xsSorted(model.visible(),'high').slice(0,xsAlbumFanLimit):null).open()),manager,direct)
    if(bridge.add)row.append(btn('cv-new-fan',xt('＋ 添加作品'),()=>bridge.add(w)))
    manager.hidden=direct.hidden=!bin.live(w).length
    const del=btn('cv-remove-selected',xt('删除所选'),()=>requestRemove(w,model.visible().filter(p=>selected.has(p))))
    const chips=['',...model.kinds].map((kind,i)=>{
      const b=btn('cv-filter','',()=>{model.select(kind);render()})
      b.append(el('span','',xt(kind)||xt('全部')),el('small'));tabs.append(b);return b
    })
    const ongoing=ongoingFilter('bm-ongoing-filter',()=>{
      model.byOngoing(!model.ongoing)
      selected.clear();notice.hidden=true;render()
    })
    function syncOngoing(){
      ongoing.setAttribute('aria-pressed',String(model.ongoing))
      const count=model.ongoingCount()
      ongoing.lastChild.textContent=count
      ongoing.hidden=!count&&!model.ongoing
    }
    tabs.after(ongoing)
    const bulk=btn('cv-all',xt('全选'),()=>{model.selectAll();syncBatch()})
    const total=el('span','cv-chosen'),destinations=model.kinds.map(kind=>{
      const b=btn('cv-assign',xt(kind),()=>{
        const n=model.move(kind)
        if(!n)return
        mark();setManage(false);notify(xt('已将 ')+n+xt(' 篇归到「')+xt(kind)+(xsLang.startsWith('zh')?'」':'”'))
      })
      b.setAttribute('aria-label',xt('移到 ')+xt(kind));return b
    })
    batch.append(bulk,total)
    const seriesBar=div('sf-strip')
    row.querySelector('.cv-shelf-title').after(seriesBar)
    const refine=btn('bm-refine',say('筛选','Filters'),()=>{
      const open=body.classList.toggle('bm-filters-visible')
      refine.setAttribute('aria-expanded',String(open))
    })
    refine.setAttribute('aria-expanded',String(body.classList.contains('bm-filters-visible')))
    refine.setAttribute('aria-controls','bm-filters-'+(++seq))
    platform.parentElement.id=refine.getAttribute('aria-controls')
    ongoing.after(refine)
    const series=xsSeriesUI({w,bin,model,root:seriesBar,collection:body,ask,showAsk,commit,controls:batch,
      thumb:src=>image(src,'','sf-thumb'),
      created:(id,name)=>{
        series.render()
        const tab=Array.from(seriesBar.children).find(b=>b.dataset.folder===id)
        tab?.classList.add('sf-new')
        tab?.scrollIntoView({block:'nearest',inline:'nearest'})
        feedback(xt('拖动卡片到「')+name+xt('」即可加入'))
      },
      assign:id=>{model.bySeries(id);selected.clear();notice.hidden=true;render()},
      refresh:id=>{
        search.value='';model.search('');model.byPlatform('');model.byCreator('');model.byOrigin('');model.select('')
        model.byOngoing(false);model.bySeries(id);notice.hidden=true;setManage(false)
      }})
    const transfer=btn('sf-transfer',xt('移动到其他原作'),()=>moveOriginal(w,model.visible().filter(p=>selected.has(p))))
    const shareMany=btn('xs-share-many',xt('分享所选'),()=>{
      const picked=model.visible().filter(p=>selected.has(p))
      if(!picked.length)return
      if(picked.length>xsAlbumFanLimit){feedback(xt('一次最多分享 ')+xsAlbumFanLimit+xt(' 篇，请减少勾选'));return}
      new XSAlbum(bridge.view,w,picked).open()
    })
    batch.append(shareMany,transfer,el('span','cv-to',xt('分类')),...destinations,del)
    function feedback(text,undo){
      notice.classList.remove('bm-relink-note')
      notice.replaceChildren(el('span','',text))
      if(undo)notice.append(btn('cv-undo',xt('撤销'),undo))
      notice.append(named('close',xt('关闭提示'),()=>{notice.hidden=true}))
      notice.hidden=false
    }
    function fileCards(card,id){
      const p=bin.live(w).find(p=>p.id===card.dataset.entry)
      const folder=w.series?.find(f=>f.id===id)
      if(!p||(!folder&&id!=='-')||busy)return
      const picked=selected.has(p)?[...selected]:[p]
      const target=folder?.id||''
      const edits=picked.filter(item=>(item.seriesId||'')!==target).map(item=>[item,item.seriesId])
      if(!edits.length){feedback(folder?xt('已在「')+folder.name+xt('」中'):xt('这篇还没有加入系列'));return}
      for(const [item] of edits){if(target)item.seriesId=target;else delete item.seriesId}
      selected.clear();mark();render()
      feedback(xt('已将 ')+edits.length+xt(' 篇')+(folder?xt('移入「')+folder.name+'」':xt('移出系列')),()=>{
        for(const [item,old] of edits){if(old)item.seriesId=old;else delete item.seriesId}
        mark();notice.hidden=true;render()
      })
    }
    const control=xsMakeDeck(grid,nav,xsFolderDrop(grid,seriesBar,fileCards,model))

    const buttons=new Map()
    function setManage(on){
      managing=on;selected.clear()
      direct.hidden=on
      manager.textContent=on?xt('退出管理'):xt('管理');manager.setAttribute('aria-label',on?xt('退出管理'):xt('管理衍生作品'))
      manager.setAttribute('aria-pressed',String(on))
      if(on)notice.hidden=true
      body.classList.toggle('cv-managing',on);batch.hidden=!on;render()
    }
    function syncBatch(){
      if(!managing)return
      const all=buttons.size>0&&selected.size===buttons.size
      bulk.textContent=all?xt('取消全选'):xt('全选');bulk.disabled=!buttons.size
      total.textContent=xt('已选 ')+selected.size+xt(' 篇')
      series.sync()
      shareMany.disabled=!selected.size
      transfer.disabled=del.disabled=!selected.size
      for(const [p,b] of buttons)b.setAttribute('aria-pressed',String(selected.has(p)))
      destinations.forEach((b,i)=>b.disabled=![...selected].some(p=>p.category!==model.kinds[i]))
    }
    function notify(message){
      const undo=btn('cv-undo',xt('撤销'),()=>{
        if(model.undo()){mark();notice.hidden=true;render()}
      })
      notice.classList.remove('bm-relink-note')
      notice.replaceChildren(el('span','',message),undo,named('close',xt('关闭提示'),()=>{notice.hidden=true}))
      notice.hidden=false
    }
    // MDN contributors https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus
    function anchor(card){
      return {scroll:page.scrollTop,top:card.offsetTop,index:[...grid.children].indexOf(card),strip:seriesBar.scrollLeft}
    }
    function restore(p,where){
      if(!grid.isConnected)return
      render(p)
      const active=buttons.get(p)
      const position=()=>{
        seriesBar.scrollLeft=where.strip
        page.scrollTop=where.scroll+(active&&!deck&&where.scroll&&grid.children[where.index]!==active?active.offsetTop-where.top:0)
      }
      position()
      const current=page.scrollTop
      doc.defaultView.requestAnimationFrame(()=>{
        if(grid.isConnected&&!modal.open&&(!active||active.isConnected)&&Math.abs(page.scrollTop-current)<2)position()
      })
    }
    function render(focus){
      if(notice.classList.contains('bm-relink-note')){notice.hidden=true;notice.classList.remove('bm-relink-note');notice.replaceChildren()}
      series.render()
      const countsBySite=new Map()
      for(const post of bin.live(w))countsBySite.set(fanSite(post),(countsBySite.get(fanSite(post))||0)+1)
      if(!countsBySite.has(model.site))model.byPlatform('')
      choices(platform,[['',xt('全部平台')],...[...countsBySite].map(([key,n])=>[key,xsSiteLabel(key)+' · '+n])],model.site)
      platform.classList.toggle('has-writer',!!model.site)
      choices(origin,[['',say('全部性质','All origins')],...xsOriginChoices().map(([k,v])=>[k||'unknown',v])],model.origin)
      origin.title=origin.selectedOptions[0]?.textContent||''
      origin.classList.toggle('has-writer',!!model.origin)
      row.querySelector('.cv-shelf-title h2').textContent=xsHasOfficial(bin.live(w))?say('收藏作品','Saved works'):xt('衍生作品')
      const n=[model.site,model.creator,model.origin,search.value,sortBy.cards].filter(Boolean).length
      refine.textContent=say('筛选','Filters')+(n?' · '+n:'')
      const authors=authorGroups(bin,w).filter(a=>!model.site||a.site===model.site)
      if(model.creator&&!authors.some(g=>g.id===model.creator))model.byCreator('')
      choices(person,[['',xt('全部作者')],...authors.map(g=>[g.id,creditLabel(g)+' · '+xsSiteLabel(g.site)+' ('+g.entries.length+')'])],model.creator)
      person.title=person.selectedOptions[0]?.textContent||xt('全部作者')
      person.classList.toggle('has-writer',!!model.creator)
      const items=model.visible(),counts=model.stats()
      syncOngoing()
      chips.forEach((b,i)=>{
        const kind=model.kinds[i-1]||''
        b.lastChild.textContent=counts[i]
        b.setAttribute('aria-label',(xt(kind)||xt('全部'))+' '+counts[i]+xt(' 条'))
        b.setAttribute('aria-pressed',String(kind===model.filter))
      })
      row.querySelector('.cv-stats').textContent=xsUnits(items.length,' 篇')
      const fragment=doc.createDocumentFragment();buttons.clear()
      for(const p of items){
        const card=btn('cv-fan','',()=>{
          if(managing){model.toggle(p);syncBatch();return}
          const where=anchor(card)
          let changed=false
          popup(w,p,model,(kind=true)=>{changed=changed||kind},last=>{
            if(changed)notify(xt('已更新衍生作品分类'))
            restore(last,where)
          })
        })
        buttons.set(p,card)
        card.setAttribute('aria-label',(managing?xt('选择 '):xsHasOfficial([p])?say('查看作品 ','View item '):xt('查看衍生作品 '))+p.title)
        card.classList.add('pf-card');card.dataset.entry=p.id
        const photo=xsFanArt(w,p)
        const sheet=xsCardFace(card,p,photo?imageURL(photo):'')
        if(xsOngoing(p))card.setAttribute('aria-label',card.getAttribute('aria-label')+' · '+xt('连载中'))
        if(!managing&&p.localRef){
          const mapped=xsFileMapped(bridge.view?.app,p.localRef)
          const open=el('span',mapped?'xs-file-jump':'xs-file-relink',mapped?xt('打开文件')+' ↗':xsWord('重新关联','Relink'))
          open.title=mapped?xt('打开本地文件'):xsWord('在本机重新关联','Relink on this device')
          open.tabIndex=0
          open.setAttribute('role','button');open.setAttribute('aria-label',open.title+' · '+p.title)
          sheet.classList.add('xs-with-file')
          sheet.querySelector('.pf-base').append(open)
          open.onpointerdown=e=>e.stopPropagation()
          open.onkeydown=e=>{
            if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();if(!e.repeat)open.click()}
          }
          const reconnect=()=>{
            if(!card.isConnected||managing||modal.open||ask.open)return
            notice.hidden=true
            card.click()
            panel.querySelector('.xs-file-link')?.click()
          }
          open.onclick=async e=>{
            e.stopPropagation()
            if(!mapped){reconnect();return}
            if(notice.querySelector('.bm-reconnect'))notice.hidden=true
            const message=await xsOpenFile(bridge.view?.app,p.localRef)
            if(!message||!card.isConnected||managing||modal.open||ask.open)return
            const action=btn('bm-reconnect',xsWord('重新关联','Relink'),reconnect)
            action.setAttribute('aria-label',action.textContent+' · '+p.title)
            notice.classList.add('bm-relink-note')
            notice.replaceChildren(el('span','',message),action,named('close',xt('关闭提示'),()=>{notice.hidden=true}))
            notice.hidden=false
          }
        }
        if(managing){const check=div('cv-tick');check.append(icon('check'));card.append(check)}
        if(!managing)xsInlineRating(card,p,()=>{
          mark(p)
          if(['low','high'].includes(sortBy.cards))restore(p,anchor(card))
        })
        fragment.append(card)
      }
      grid.replaceChildren(fragment)
      if(!items.length){
        const empty=div('cv-empty',model.ongoing?say('当前筛选下没有连载中的作品。','No ongoing works match these filters.'):model.origin?say('没有符合筛选条件的作品','No works match these filters'):model.needle?xt('没找到匹配的衍生作品'):model.filter?xt('还没有收藏')+(xsLang.startsWith('zh')?'':' · ')+xt(model.filter):model.series?xt('这个分组中没有匹配的衍生作品'):xt('还没有收藏衍生作品'))
        if(model.ongoing||model.needle||model.filter||model.creator||model.site||model.series||model.origin)empty.append(btn('cv-back-all',xt('查看全部'),()=>{
          search.value='';model.byOngoing(false);model.bySeries('');model.search('');model.byCreator('');model.byPlatform('');model.byOrigin('');model.select('');render()
        }))
        grid.append(empty)
      }
      control.set(deck&&!managing,false,focus?.id)
      syncMode()
      syncBatch()
      if(focus)(buttons.get(focus)||chips.find(b=>b.getAttribute('aria-pressed')==='true')).focus({preventScroll:true})
    }
    bindSearch(search,()=>{model.search(search.value);render()})
    body.onkeydown=e=>{
      if(e.isComposing||e.defaultPrevented)return
      if(e.key==='Escape'&&(managing||search.value)){
        e.preventDefault();e.stopPropagation()
        if(managing){setManage(false);manager.focus()}
        else {search.value='';model.search('');render()}
      }
    }
    render()
    if(search.value&&!focusPost){
      const ensureVisible=()=>{
        if(!grid.isConnected||!search.value)return
        const first=grid.querySelector('.cv-fan'),dock=body.querySelector('.sf-dock')
        if(first&&dock&&first.getBoundingClientRect().bottom>page.getBoundingClientRect().bottom){
          page.scrollTop+=Math.max(0,dock.getBoundingClientRect().top-page.getBoundingClientRect().top-6)
        }
      }
      doc.defaultView.requestAnimationFrame(ensureVisible)
    }
    if(focusPost)buttons.get(focusPost)?.click()
    else page.querySelector('.cv-return')?.focus({preventScroll:true})
  }
  function moveOriginal(w,posts){
    if(ask.open||busy||!posts.length)return
    showAsk(xt('移动到其他原作'))
    const options=bin.live().filter(x=>x!==w)
    const box=div('sf-editor')
    box.append(el('strong','',posts.length===1?posts[0].title:xt('已选 ')+posts.length+xt(' 件衍生作品')))
    const target=choices(el('select','sf-destination'),[['',xt('选择目标原作')],...options.map(x=>[x.id,x.title])],'')
    target.setAttribute('aria-label',xt('选择目标原作'))
    const note=el('small','',options.length?xt('保留封面、原帖、评分和点评。移出原系列，原作保持不变。'):xt('需先添加另一部原作。'))
    box.append(target,note)
    const actions=div('cv-ask-actions')
    const move=btn('cv-done',xt('确认移动'),()=>{
      const dest=bin.live().find(t=>t!==w&&t.id===target.value)
      if(!dest)return
      const source=w.items,other=dest.items,picked=new Set(posts),available=new Set(bin.live(w))
      if(posts.some(p=>!available.has(p)||other.some(item=>p.id===item.id||(p.url&&item.url&&key(p.url)===key(item.url))))){
        note.textContent=xt('目标里已存在相同卡片，或所选卡片已变动。本次没有移动。');return
      }
      const moved=posts.map(p=>{
        const item={...p}
        prepareMove(w,item)
        return item
      })
      commit(()=>{
        w.items=source.filter(p=>!picked.has(p))
        dest.items=other.concat(moved)
      },()=>{
        if(modal.open){modal.onclose=null;modal.close();panel.replaceChildren()}
        groups.get(w).marked.clear()
        openWork(w)
        toast.replaceChildren(el('span','',posts.length+xt(' 篇已移至《')+dest.title+'》'),btn('cv-undo',xt('查看'),()=>{
          showToast(false);groups.get(dest).select('');openWork(dest,'',moved[0])
        }),named('close',xt('关闭提示'),()=>{showToast(false)}))
        showToast(true)
      },()=>{w.items=source;dest.items=other})
    })
    move.disabled=true
    target.onchange=()=>{move.disabled=!target.value;move.textContent=xt('确认移动 ')+posts.length+xt(' 篇')}
    actions.append(btn('cv-neutral',xt('取消'),()=>ask.close()),move)
    ask.append(box,actions);ask.showModal();target.focus()
  }
  function popup(w,start,model,changed,finish){
    let entries=model.visible(),idx=entries.indexOf(start)
    if(idx<0)return
    function step(by){
      if(panel.querySelector('.xf-edit')||idx+by<0||idx+by>=entries.length)return
      const target=entries[idx+by]
      if(model.ongoing&&!xsOngoing(entries[idx])){
        entries=model.visible()
        idx=entries.indexOf(target)
        if(idx<0){exit();return}
      }else idx+=by
      draw()
    }
    const exit=()=>{if(!modal.inert)modal.close()}
    function draw(){
      const p=entries[idx]
      const art=xsFanArt(w,p),figure=art?frame({...p,cover:art}):null,body=div('cv-story'),top=div('cv-reader-top')
      const template=xsCardTemplate(p)
      const readPost=text=>parse(text)||xsCustomParse(text,[template,...(Array.isArray(data.platformTemplates)?data.platformTemplates:[])])
      body.dataset.skin=template?'custom':xsSkins[fanSite(p)][0]
      if(template)body.style.setProperty('--pt-ink',template.color)
      const close=named('close',xt('关闭卡片'),exit)
      top.append(el('span','',w.title),close)
      const foot=div('cv-footer'),link=el('a','cv-link',xt('查看原帖'))
      if(/^https:\/\/x\.com\/[a-zA-Z0-9_]+\/status\/\d+$/.test(p.url)||bridge.isSource?.(p.url)||(template&&p.url&&xsCustomParse(p.url,[template])?.url===p.url)){
        if(template){link.title=template.domain;link.textContent+=' · '+template.domain}
        link.href=p.url;link.target='_blank';link.rel='noopener noreferrer';link.append(icon('external'));foot.append(link)
      }
      const linkFile=btn('xs-file-link',p.localRef?xsWord('在本机重新关联','Relink on this device'):xt('关联本地文件'),()=>{
        edit.click()
        const choose=body.querySelector('.xs-file-pick')
        choose?.focus({preventScroll:true})
        choose?.scrollIntoView({block:'center',inline:'nearest'})
      })
      if(xsFileMapped(bridge.view?.app,p.localRef)){
        const issue=div('xs-file-issue');issue.setAttribute('role','status')
        const open=btn('xs-file-open',xt('打开本地文件'),async()=>{
          open.disabled=true
          try{issue.textContent=await xsOpenFile(bridge.view?.app,p.localRef);linkFile.hidden=!issue.textContent}finally{open.disabled=false}
        })
        linkFile.hidden=true
        foot.append(open,linkFile,issue)
      }else foot.append(linkFile)
      foot.append(btn('cv-remove',xsHasOfficial([p])?say('删除作品','Delete item'):xt('删除衍生作品'),()=>requestRemove(w,[p])),btn('cv-done',xt('完成'),exit))
      const heading=el('h2','',p.title);heading.id='cv-ttl';modal.setAttribute('aria-labelledby',heading.id)
      const picker=div('cv-picker')
      picker.setAttribute('role','group');picker.setAttribute('aria-label',xt('衍生作品分类'))
      picker.append(el('span','cv-label',xsHasOfficial([p])?say('作品分类','Format'):xt('衍生作品分类')))
      for(const name of model.kinds){
        const choice=btn('cv-assign',xt(name),()=>{
          if(p.category===name||!model.move(name,p))return
          mark();changed()
          entries=model.visible()
          if(!entries.includes(p))entries=[p]
          idx=entries.indexOf(p);draw()
          panel.querySelector('.cv-picker [aria-pressed="true"]').focus({preventScroll:true})
        })
        choice.setAttribute('aria-pressed',String(name===p.category));picker.append(choice)
      }
      const shift=btn('xf-adjust sf-transfer',xt('移动到其他原作'),()=>moveOriginal(w,[p]))
      shift.hidden=bin.live().length<2
      top.insertBefore(shift,close)
      const edit=btn('xf-adjust',xt('编辑卡片'),()=>{
        shift.hidden=true
        if(body.querySelector('.xf-edit'))return
        const form=div('xf-edit'),title=el('input');title.value=p.title;title.maxLength=90;title.setAttribute('aria-label',xt('作品标题'))
        edit.hidden=true
        const by=el('input');by.dataset.field='author';by.type='text';by.maxLength=180;by.value=fanByline(p);const options=authorChoices(by,data,p)
        const nature=choices(el('select'),xsOriginChoices(),xsOrigin(p.origin));nature.dataset.field='origin'
        nature.setAttribute('aria-label',say('作品性质','Work origin'))
        const select=choices(el('select'),workChoices(data),w.id);select.setAttribute('aria-label',xt('所属原作'))
        const url=el('input');url.value=p.url||'';url.setAttribute('aria-label',xt('原帖链接'))
        url.oninput=()=>options.update(readPost(url.value)||{platform:fanSite(p),customPlatform:template})
        const summary=el('textarea');summary.value=p.summary||'';summary.setAttribute('aria-label',xt('内容概述'))
        const cover=div('xp-art'),preview=el('img'),tip=div('xp-message')
        preview.hidden=true;cover.append(preview)
        let photo=null,noCover=false
        const choose=el('input');choose.type='file';choose.accept='.jpg,.jpeg,.png,.webp';choose.hidden=true
        choose.onchange=async()=>{
          if(!choose.files.length)return
          try{
           const next=await xsReadPhoto(choose.files[0])
           noCover=false;photo=next;preview.src='data:image/'+next.ext+';base64,'+next.bytes.toString('base64')
           preview.hidden=false;tip.textContent=data.useCos?xt('保存后将通过 PicGo 上传'):xt('保存后更新封面')
          }catch{tip.textContent=xt('请选择 4 MB 以内的 JPG、PNG 或 WebP 图片。')}
        }
        cover.append(choose,btn('xf-adjust',xt('上传封面'),()=>choose.click()))
        cover.append(btn('xf-adjust xs-remove-cover',xt('删除封面'),()=>{
          photo=null;noCover=true;preview.hidden=true;tip.textContent=xt('保存后显示纯文字卡片')
        }))
        if(fanSite(p)!=='老福特'&&w.cover)cover.append(btn('xf-adjust',xt('用原作封面'),()=>{photo=null;noCover='inherit';preview.hidden=true;tip.textContent=xt('保存后沿用原作封面')}))
        const localHost=div('xs-file-host')
        const local=xsFileField(localHost,bridge.view,p.localRef,name=>{
          if(name&&!title.value.trim())title.value=name.slice(0,90)
        })
        const submit=btn('cv-done',xt('保存'),async()=>{
          const to=bin.live().find(t=>t.id===select.value)
          if(!to||!title.value.trim()){title.focus();return}
          const address=url.value.trim()?readPost(url.value.trim()):{url:'',customPlatform:template},index=w.items.indexOf(p)
          if(!address||(address.url&&!address.customPlatform&&!bridge.isSource(address.url))||likesURL(address.url)){tip.textContent=xt('请填写支持的 HTTPS 原帖链接。');url.focus();return}
          if(index<0||to!==w&&to.items.some(x=>x.id===p.id)||xsDuplicate(data,p,address.url)){tip.textContent=xt('该链接已收藏，请检查最近删除。');return}
          submit.disabled=true;modal.inert=true
          try{
           await bridge.view.ui.ready()
           const next=structuredClone(data),src=next.works.find(a=>a.id===w.id),dst=next.works.find(a=>a.id===to.id)
           const row=src.items[index];if(xsOrigin(nature.value))row.origin=nature.value;else delete row.origin
           row.title=title.value.trim();row.author=norm(by.value);row.summary=summary.value.trim()
           await local.validate(next,row)
           if(noCover){row.cover='';row.noCover=noCover===true}
           else if(photo){row.cover=await withCover(bridge.view,uid(),photo,next);row.noCover=false}
           if(to!==w)prepareMove(w,row,!noCover&&!photo)
           else if(address.url!==row.url)delete row.matchReason
           if(noCover||photo)delete row.keepFanArt
           if(noCover||photo||address.url!==row.url)delete row.pendingPic
           if(address.customPlatform)row.customPlatform=address.customPlatform
           else delete row.customPlatform
           row.platform=address.customPlatform?.name||(address.url?fanSite(address):local.active()?'本地文件':fanSite(p)==='本地文件'?'其他':fanSite(p));row.url=address.url
           if(to!==w){src.items.splice(index,1);dst.items.push(row)}
           await local.save(row,next,()=>persist(JSON.stringify(next,null,2)))
           if(next.waitingCos)data.waitingCos=next.waitingCos
           if(next.coverLocations)data.coverLocations=next.coverLocations
           delete p.keepFanArt;delete p.matchReason;delete p.pendingPic;delete p.localRef;delete p.origin;delete p.customPlatform;Object.assign(p,row)
           if(to===w){changed(false);entries=model.visible();if(!entries.includes(p))entries=[p];idx=entries.indexOf(p);draw()}else{delete p.matchReason;delete p.seriesId;w.items.splice(index,1);to.items.push(p);modal.onclose=null;modal.close();panel.replaceChildren();groups.get(to).select('');openWork(to)}
          }catch(e){submit.disabled=false;tip.textContent=xsFileError(e)||xt('请检查存档')}finally{modal.inert=false}
        })
        for(const [label,input] of [[xt('作品标题'),title],[xt('创作者'),by],[xt('原帖链接'),url],[xt('内容概述'),summary],[xt('所属原作'),select],[say('作品性质','Work origin'),nature]]){
          const part=el('label');part.append(el('span','',label),input);form.append(part)
          if(input===url)form.append(localHost)
        }
        body.querySelector('.xp-summary')?.remove()
        const actions=div('bm-card-actions')
        actions.append(tip,btn('cv-remove',xt('取消'),draw),submit)
        tip.setAttribute('role','status')
        const caption=el('h2','bm-edit-title',xt('编辑卡片'));caption.id=heading.id
        form.append(options.list,cover,actions)
        heading.replaceWith(caption,form);body.querySelector('.xc-byline')?.remove()
        panel.classList.add('cv-editing')
        title.focus()
      })
      edit.prepend(icon('pen'));top.insertBefore(edit,close)
      const credits=div('xc-byline')
      xsSourceMark(credits,fanSite(p),template)
      if(xsOriginLabel(p.origin))credits.append(el('span','bm-origin',xsOriginLabel(p.origin)))
      for(const author of fanCredits(p))credits.append(btn('xc-jump',creditLabel(author),()=>{
        if(author.missing){edit.click();body.querySelector('[data-field=author]')?.focus();return}
        modal.onclose=null;modal.close();panel.replaceChildren();groups.get(w).select('');openWork(w,author.id)
      }))
      if(p.matchReason){const note=xsMatchText(p.matchReason),why=el('small','xc-match',note);why.title=note;credits.append(why)}
      body.append(top,heading,credits)
      if(p.summary)body.append(div('xp-summary',p.summary))
      const progress=div('cv-picker')
      progress.setAttribute('role','group');progress.setAttribute('aria-label',xt('连载状态'))
      progress.append(el('span','cv-label',xt('连载状态')))
      for(const value of ['连载中','已完结']){
        const toggle=btn('cv-assign',xt(value),()=>{
          p.serial=p.serial===value?'':value;mark();syncPosition();changed(false)
          for(const b of progress.querySelectorAll('button[data-serial]'))b.setAttribute('aria-pressed',String(b.dataset.serial===p.serial))
        })
        toggle.dataset.serial=value;toggle.setAttribute('aria-pressed',String(value===p.serial));progress.append(toggle)
      }
      const position=el('span')
      function syncPosition(){
        position.textContent=model.ongoing&&!xsOngoing(p)?xt(p.serial||'进度未标'):smallCount(idx+1)+' / '+smallCount(entries.length)
      }
      syncPosition()

      body.append(picker,progress,review(p,false),foot)
      const controls=div('cv-turn')
      const prev=named('back',xt('上一张'),()=>step(-1)),next=named('next',xt('下一张'),()=>step(1))
      prev.disabled=idx===0;next.disabled=idx===entries.length-1
      controls.append(prev,position,next)
      panel.classList.remove('cv-editing','cv-small-photo')
      modal.classList.toggle('xd-text-only',!figure)
      panel.classList.toggle('xd-text',!figure)
      if(entries.length>1)(figure||body).append(controls)
      if(figure)panel.replaceChildren(figure,body)
      else panel.replaceChildren(body)
      modal.scrollTop=0
      if(modal.open)close.focus({preventScroll:true})
    }
    modal.onkeydown=e=>{
      if(e.key==='Escape'&&!e.isComposing){
        e.preventDefault();e.stopPropagation()
        if(panel.querySelector('.xf-edit'))draw()
        else exit()
      }
      else if(!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
    }
    modal.onclick=e=>{if(e.target===modal)exit()}
    modal.onclose=()=>{
      panel.replaceChildren()
      const p=entries[idx]
      finish(model.ongoing&&!xsOngoing(p)?entries[idx+1]||entries[idx-1]||p:p)
    }
    draw();modal.showModal()
  }
  const backKey=e=>{
    if(!showing||e.defaultPrevented||e.isComposing||e.repeat||e.ctrlKey||e.shiftKey||e.metaKey||ask.open||busy)return
    if(!((e.key==='Backspace'&&!e.altKey)||e.key==='BrowserBack'||(e.key==='ArrowLeft'&&e.altKey)))return
    const target=e.target
    if(!app.contains(target)){
      if(target!==doc.body||bridge.view?.app?.workspace?.activeLeaf?.view!==bridge.view||doc.querySelector('.modal-container'))return
    }
    if(target.closest?.('input,textarea,select,[contenteditable],webview,.xf-edit')||target.isContentEditable)return
    e.preventDefault();e.stopPropagation()
    if(modal.open){if(!modal.inert&&!panel.querySelector('.xf-edit'))modal.close()}
    else if(groups.get(showing)?.series){const filter=app.querySelector('.sf-tab');filter?.click()}
    else home(showing.id)
  }
  doc.addEventListener('keydown',backKey,true)
  app.onkeydown=e=>{if(!e.isComposing&&!e.defaultPrevented&&e.key==='Escape'&&!modal.open&&!ask.open&&showing){e.stopPropagation();home(showing.id)}}
  home()
  return {current:()=>showing?.id||'',locateSaved(w,p){
      if(!bin.live().includes(w)||!bin.live(w).includes(p)){
        const target=bin.events().find(e=>e.parent===null&&e.ids.includes(w.id))||
          bin.events().find(e=>e.parent===w.id&&e.ids.includes(p.id))
        history(null,target)
        return
      }
      groups.get(w).select('')
      openWork(w,'',p)
    },navigate(id){
      if(ask.open||modal.inert||panel.querySelector('.xf-edit')&&modal.open)return
      if(modal.open){modal.onclose=null;modal.close();panel.replaceChildren()}
      const w=bin.live().find(w=>w.id===id)
      if(w)openWork(w)
      else if(showing)home(showing.id)
    },flush,protect:()=>pending!==null&&drafts.protect(), async ready(){await flush();if(problem||pending!==null)throw Error('save')},
    reveal(w){
      if(!groups.has(w))groups.set(w,fanCategories(w,initialCategories,()=>xsSorted(bin.live(w),sortBy.cards)))
      query='';groups.get(w).select('');openWork(w)
    },close:()=>{watchObjects?.disconnect();doc.removeEventListener('keydown',backKey,true);app.querySelector?.('dialog.xs-tuner')?.close();if(ask.open)ask.close();if(modal.open){modal.onclose=null;modal.close()}root.replaceChildren()}}
}

export { shelfUI }
