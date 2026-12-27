import { xsMediaForm } from './medium-fields.js'
import { xsLang, xt } from './locale.js'
import { xsSerial } from './categories.js'
import { xsOrigin } from './origin.js'
import { collectionBin } from './collection-bin.js'
import { uid } from './desktop.js'
import { norm } from './legacy.js'
// 只解析 X 官方归档的 JSON 数据，不运行文件。https://help.x.com/en/managing-your-account/how-to-download-your-x-archive
// X 归档的后备入口见 https://help.x.com/en/managing-your-account/how-to-download-your-x-archive
const likeKinds=['视频','图片','小说']
function likesURL(raw) {
 try{
  const u=new URL(String(raw).trim())
  if(u.protocol!=='https:'||u.port||u.username||u.password||!/^(?:www\.|mobile\.)?(?:x|twitter)\.com$/.test(u.hostname))return ''
  const p=u.pathname.replace(/\/$/,'')
  if(!/^\/(?:[a-zA-Z0-9_]{1,15}|i\/history)\/likes$/.test(p))return ''
  return 'https://x.com'+p
 }catch{return ''}
}
function statusURL(raw) {
 try{
  const u=new URL(raw)
  if(u.protocol!=='https:'||u.port||u.username||u.password||!/^(?:www\.|mobile\.)?(?:x|twitter)\.com$/.test(u.hostname))return null
  const p=u.pathname.match(/^\/(\w{1,15}|i\/web)\/status\/(\d{1,22})(?:\/(?:photo|video)\/\d+)?\/?$/)
  if(!p)return null
  const handle=p[1].split('/')[0]
  return {id:p[2],url:'https://x.com/'+handle+'/status/'+p[2],author:handle==='i'?'':'@'+handle}
 }catch{return null}
}
function thumbnail(raw){
 try{
   const u=new URL(raw)
   return u.protocol==='https:'&&u.hostname==='pbs.twimg.com'&&!u.port&&!u.username&&!u.password&&u.href.length<1500&&/^\/(?:media|amplify_video_thumb|ext_tw_video_thumb|tweet_video_thumb|card_img|semantic_core_img|ad_img)\//.test(u.pathname)?u.href:''
 }catch{return ''}
}
// 匹配规则只取自本库原作资料。
function wordList(value){
 return [...new Set((Array.isArray(value)?value:String(value||'').split(/[,，、;；\n]+/)).map(x=>norm(x).replace(/^[#＃]/,'').slice(0,128)).filter(Boolean))].slice(0,60)
}
function workLabels(w){return wordList(w.aliases)}
function dossier(w){
 const leads=[norm(w.leads?.[0]),norm(w.leads?.[1])]
 const leadAliases=leads.map((_,i)=>wordList(w.leadAliases?.[i]))
 return {englishTitle:norm(w.englishTitle),leads,leadAliases,aliases:workLabels(w),
  writer:norm(w.writer),originalCredit:norm(w.originalCredit)}
}
const simpleLabel=s=>norm(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\d]/gu,'')
function postTags(text){
 const plain=String(text||'').normalize('NFKC').replace(/https?:\/\/\S+/gi,' ')
 return [...new Set([...plain.matchAll(/#([\p{L}\p{M}\d_]+)/gu)].map(m=>m[1]).filter(x=>x.length<=160))].slice(0,60)
}
function nameForms(v){
 const short=norm(v).normalize('NFKC')
 return [...new Set([simpleLabel(short),simpleLabel(short.replace(/&/g,' and ')),simpleLabel(short.replace(/\band\b/gi,''))].filter(x=>x.length>=2))]
}
function workEvidence(w,tagMap,body){
 const d=dossier(w),strong=[],weak=[]
 const exact=(label,kind,season=false)=>{
  for(const name of nameForms(label)){
   let found=tagMap.get(name)
   if(!found&&season)for(const [id,shown] of tagMap)if(id.startsWith(name)&&/^(?:s|season)\d{1,2}$/.test(id.slice(name.length))){found=shown;break}
   if(found)return kind+' #'+found
  }
  return ''
 }
 const bodyHas=s=>{
  const t=norm(s).normalize('NFKC').toLowerCase()
  if(simpleLabel(t).length<2)return false
  if(/\p{Script=Han}/u.test(t))return body.includes(t)
  const words=t.match(/[\p{L}\p{M}\d]+/gu)
  if(!words)return false
  const pat=words.map(x=>x==='and'?'(?:and|&)':x).join('[^\\p{L}\\p{M}\\d]+')
  return new RegExp('(?:^|[^\\p{L}\\p{M}\\d])'+pat+'(?=$|[^\\p{L}\\p{M}\\d])','u').test(body)
 }
 const pairs=d.leads.map((s,i)=>[...new Set([s,...d.leadAliases[i]].filter(x=>simpleLabel(x).length>1))])
 const matches=pairs.map(names=>names.map(n=>exact(n,'')).find(Boolean))
 const characterKeys=new Set(pairs.flat().map(simpleLabel))
 const writerNames=wordList(d.writer),weakOnly=new Set([...characterKeys,...writerNames.map(simpleLabel)])
 // 在旧版被当成别名的单个角色或编剧，不能单独升格为作品识别词。
 const titles=[[w.title,xsMediaForm(w.medium).title],[d.englishTitle,'英文名'],...d.aliases.filter(x=>!weakOnly.has(simpleLabel(x))).map(x=>[x,'别名'])]
 for(const [t,desc] of titles){
   if(!t)continue
   const why=exact(t,desc,true)
   if(why){strong.push(why);break}
 }
 const both=matches.every(Boolean)&&matches[0]!==matches[1]
 if(both)strong.push('角色'+matches.join(' +'))
 else {
   const one=matches.find(Boolean)
   if(one)weak.push('角色'+one)
   // 比较双方姓名拼成的 CP 标签，支持正逆顺序和中间的 x，避免将任意子串当人名。
   outer:for(const [tag,shown] of tagMap){
    for(const order of [pairs,pairs.slice().reverse()]){
     const left=order[0].map(simpleLabel),right=new Set(order[1].map(simpleLabel))
     for(const a of left){
       if(!tag.startsWith(a))continue
       const tail=tag.slice(a.length)
       if([tail,tail.startsWith('x')?tail.slice(1):''].some(b=>b&&b!==a&&right.has(b))){
        strong.push('双主角 #'+shown);break outer
       }
     }
    }
   }
 }
 const writer=writerNames.map(n=>exact(n,xsMediaForm(w.medium).writer)).find(Boolean)
 if(writer)weak.push(writer)
 if(!strong.length){
  const title=titles.find(([n])=>bodyHas(n))
  if(title)strong.push('原文含作品名或别名「'+title[0]+'」')
  else if(pairs[0].some(a=>bodyHas(a)&&pairs[1].some(b=>simpleLabel(a)!==simpleLabel(b)&&bodyHas(b))))strong.push('原文含两位角色名')
 }
 return {id:w.id,title:w.title,strong:[...new Set(strong)],weak}
}
function pickWork(text,works){
 const input=String(text||'').normalize('NFKC').slice(0,4200).replace(/https?:\/\/\S+/gi,' ')
 const tags=new Map(postTags(input).map(t=>[simpleLabel(t),t]))
 const body=input.replace(/[#@][\p{L}\p{M}\d_]+/gu,' ').toLowerCase()
 const hits=works.map(w=>workEvidence(w,tags,body))
 const strong=hits.filter(m=>m.strong.length)
 if(strong.length===1){
  const hit=strong[0]
  const reasonKey=[...hit.strong,...hit.weak].join(' · ')
  return {work:hit.id,reasonKey,reason:xsMatchText(reasonKey),status:'match'}
 }
 if(strong.length>1)return {work:'',reason:xt('多部匹配，待确认')+' · '+strong.map(m=>m.title).join(' / '),status:'ambiguous'}
 const weak=hits.filter(m=>m.weak.length)
 if(weak.length)return {work:'',reason:xt('待确认')+' · '+weak.map(m=>m.title+' ('+m.weak.map(xsMatchText).join(', ')+')').join(' / '),status:'possible'}
 return {work:'',reason:xt('未匹配原作'),status:'unknown'}
}

function xsLikeTitle(author,category){
 const owner=author||'X',kind=xt(category||'收藏')
 return owner+(xsLang.startsWith('zh')?' 的':' · ')+kind
}
// Old match notes contain UI labels and literal hashtags. Never rewrite a saved work or its tags.
function xsMatchText(reason){
 const message=String(reason)
 // Work titles can themselves contain the separator and words such as “Video”.
 const title=message.match(/^原文含(?:作品名|[剧劇]名)或[別别]名「(.*)」(.*)$/u)
 if(title)return xt('原文含作品名或别名「')+title[1]+xt('」')+xsMatchTags(title[2])
 if(message.startsWith('Post mentions “'))return message
 return xsMatchTags(message)
}
function xsMatchTags(message){
 const legacy={'別名':'别名','雙主角':'双主角','原文含兩位角色名':'原文含两位角色名','書名':'书名','漫畫名':'漫画名','遊戲名':'游戏名','動畫名':'动画名','劇名':'剧名','編劇':'编剧','開發商 / 製作團隊':'开发商 / 制作团队','原作 / 腳本':'原作 / 脚本','原作創作者':'原作创作者'}
 return message.split(' · ').map(part=>{
   const tag=part.indexOf(' #')
   const key=tag>0?part.slice(0,tag):part
   return xt(Object.hasOwn(legacy,key)?legacy[key]:key)+(tag>0?part.slice(tag):'')
 }).join(' · ')
}

function classifyType(r,info){
 const tags=new Set(postTags(info).map(t=>simpleLabel(t)))
 const hints=[['图片',['fanart','同人图','插画']],['视频',['fanvid','视频','剪辑','amv']],['小说',['小说','同人文','fic','fanfic','ao3']]]
   .filter(([,words])=>words.some(w=>tags.has(w))).map(([k])=>k)
 if(hints.length>1)return ''
 if(r.type==='小说'||/(?:archiveofourown\.org|ao3\.org)\/works\/\d+|[#＃](?:同人文|小说|fanfic(?:tion)?|fic|AO3)\b/i.test(info)||/[#＃](?:同人文|小说)/.test(info))return '小说'
 if(hints.length===1)return hints[0]
 if(r.type==='视频'||/\/(?:amplify_video_thumb|ext_tw_video_thumb|tweet_video_thumb)\//.test(r.media||''))return '视频'
 if(r.type==='图片'||r.media&&thumbnail(r.media)&&!['文字','文章'].includes(r.type))return '图片'
 return ''
}
// 只保留像标题的独立小段。没有标题时使用作者和分类，不从正文随意取第一句话。
function shortHeading(body){
 const text=String(body||'')
 const name=text.match(/《([^《》\r\n]{1,48})》/)?.[1]
 if(name)return norm(name)
 for(const segment of text.split(/\r?\n/)){
   let s=norm(segment).replace(/^[^\p{L}\d]+/u,'').trim()
   if(!s||s.length>60||/[#＃@。！？!?]|https?:/i.test(segment))continue
   if(/(?:\bEP(?:ISODE)?[ .#-]*\d{1,4}\b|第[一二三四五六七八九十\d]+[集章话]|(?:^|[\s\p{Script=Han}])AU(?:$|\s|[｜|·]))/iu.test(s)){
     if(s.includes('｜')&&/\p{Script=Han}/u.test(s.split('｜').at(-1)))s=s.split('｜').at(-1).trim()
     return s.replace(/\s*[|｜]\s*/g,' · ').replace(/au(?=\s|$)/ig,'AU')
   }
 }
 return ''
}
function deriveRows(raw,data){
 const bin=collectionBin(data),works=bin.live(),known=new Set(),dupes=new Set()
 for(const w of data.works)for(const p of w.items){const link=statusURL(p.url);if(link)known.add(link.id)}
 const existing=new Map(),audit=[]
 for(const w of works)for(const p of bin.live(w)){
  const id=statusURL(p.url)?.id
  if(id)existing.set(id,{w,p})
 }
 const result=[]
 let skipped=0,invalid=0
 for(const r of raw){
  const link=statusURL(r?.url)
  if(!link){invalid++;continue}
  if(dupes.has(link.id)){skipped++;continue}
  dupes.add(link.id)
  const info=String(r.body||'').slice(0,3200)+' '+String(r.title||'').slice(0,160)
  const match=pickWork(info,works)
  if(known.has(link.id)){
   skipped++
   const current=existing.get(link.id)
   if(current){
    const {w,p}=current
    const suggestion=works.find(a=>a.id===match.work)
    audit.push({title:p.title,work:w.title,reason:match.reason,equal:w.id===match.work,suggestion:suggestion?.title||""})
   }
   continue
  }
  const category=classifyType(r,info)
  // 只以显式标题、书名或作者命名，绝不把原帖第一段塞进「我的点评」。
  const name=shortHeading(r.body)
  const author=link.author||'X'
  const title=norm(r.title||name).slice(0,90)||xsLikeTitle(author,category)
  result.push({...link,title,category,work:match.work,reason:match.reason,reasonKey:match.reasonKey,matchedWork:match.work,media:thumbnail(r.media),
    selected:!!(match.work&&category)})
 }
 return {rows:result,skipped,invalid,audit}
}
function likeArchive(raw){
 const a=JSON.parse(raw.trim().replace(/^window\.YTD\.like\.part\d+\s*=\s*/,'').replace(/;\s*$/,''))
 if(!Array.isArray(a))throw Error('format')
 return a.map(x=>{const r=x?.like||x
   if(!r||typeof r.tweetId!=='string'||!/^\d{1,22}$/.test(r.tweetId))return null
   const ref=statusURL(r.expandedUrl)
   return {url:ref?.id===r.tweetId?ref.url:'https://x.com/i/status/'+r.tweetId,body:String(r.fullText||'').slice(0,3200)}
 }).filter(Boolean)
}
function commitLikes(data,rows){
 const works=collectionBin(data).live(),keys=new Set(data.works.flatMap(w=>w.items.map(p=>statusURL(p.url)?.id)))
 let n=0
 for(const row of rows){
   const work=works.find(w=>w.id===row.work),link=statusURL(row.url)
   if(!row.selected||!link||!work||keys.has(link.id)||!likeKinds.includes(row.category)||!norm(row.title))continue
   const item={id:uid(),addedAt:new Date().toISOString(),title:norm(row.title).slice(0,90),url:link.url,author:link.author,serial:xsSerial(row.serial),category:row.category,review:'',rating:null,cover:row.cover||work.cover||''}
   const origin=xsOrigin(row.origin)
   if(origin)item.origin=origin
   if(row.work===row.matchedWork&&row.reason)item.matchReason=(row.reasonKey||row.reason).slice(0,360)
   if(!row.cover&&thumbnail(row.media))item.pendingPic=thumbnail(row.media)
   work.items.push(item);keys.add(link.id);n++
 }
 return n
}

function xsFresh(raw,data){
 const seen=new Set(data.works.flatMap(w=>w.items.map(p=>statusURL(p.url)?.id)))
 const fresh=[],known=new Set(seen),check=[]
 for(const r of raw){
  const id=statusURL(r.url)?.id
  if(id&&known.delete(id))check.push(r)
  if(!id||seen.has(id))continue
  seen.add(id);fresh.push(r)
 }
 return {fresh,check,skipped:raw.length-fresh.length}
}

export { commitLikes, deriveRows, dossier, likeArchive, likeKinds, likesURL, nameForms, pickWork, postTags, simpleLabel, statusURL, thumbnail, wordList, workLabels, xsFresh, xsLikeTitle, xsMatchText }
