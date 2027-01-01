// Synthetic contract test. No vault, image, browser or network access.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const {test}=require('node:test')
const assert=require('node:assert/strict')
const work={id:'w',title:'月台以北',writer:'编剧'}
const old={title:'旧卡',addedAt:'2026-03-01',platform:'X',category:'小说'}
const cards=[old,{...old,title:'冬至',origin:'extra',rating:10,author:'作者',review:'节日快乐'},
 {...old,title:'幕后花絮',origin:'official',category:'视频'}, {...old,title:'重逢',origin:'fan'}]

function fixture(lang='zh'){
 const cn=lang==='zh',xsWord=(z,e)=>cn?z:e
 const xsOriginLabel=k=>({extra:xsWord('官方番外','Official extra'),official:xsWord('官方内容','Official'),fan:xsWord('同人创作','Fanwork')})[k]||''
 const xsHasOfficial=items=>items.some(p=>['extra','official'].includes(p.origin))
 const canvasText=[]
 const gradient=()=>({addColorStop(){}})
 const context=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,measureText:s=>({width:[...s].length*20}),fillText:s=>canvasText.push(s)},{get:(o,k)=>o[k]||(()=>{})})
 const doc={createElement:()=>({getContext:()=>context}),createTextNode:textContent=>({textContent})}
 function element(p,tag,cls,textContent=''){
   const n={tag,cls,textContent,children:[],ownerDocument:doc,append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},setAttribute(){},addClass(){},style:{setProperty(){}},classList:{toggle(){}}}
   if(p)p.append(n)
   return n
 }
 class Modal{constructor(){this.modalEl=this.contentEl=element()}}
 const button=(p,label,click,c)=>Object.assign(element(p,'button',c,label),{click})
 const group=(rows,key)=>{const m=new Map();for(const r of rows){const k=key(r);if(!m.has(k))m.set(k,[]);m.get(k).push(r)}return m}
 const env={URL,xsSiteLabel:s=>s,xsOriginLabel,xsHasOfficial,xsWord,xsLang:lang,xt:s=>s,wordList:()=>[],norm:s=>String(s||'').trim(),
   stars:n=>n?'★'.repeat(n/2):'',fanSite:p=>p.platform,fanByline:p=>p.author,fanCredits:()=>[],xsFormatName:()=>'',
   xsFanArt:()=>'',xsMediaForm:()=>({}),Modal,element,button,header:m=>m.contentEl,activeDocument:doc,
   collectionBin:data=>({live:w=>w?data:[work]}),
   bmChronicle:s=>{const rows=s.rows.map(r=>({...r,credits:[],site:r.p.platform,ord:r.d.getDate()}));return {rows,books:group(rows,r=>r.w),days:group(rows,r=>r.ord),authors:new Map(),ranked:m=>[...m]}}}
 const src=['signature.js','album.js','yearbook.js','journal.js'].map(file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8').replace(/^(?:import|export) .*$/gm,'')).join('\n')
 const api=vm.runInNewContext(src+'\n;({xsPostText,xsPoster,XSYearbook,BMJournal})',env)
 const tree=n=>[n,...(n.children||[]).flatMap(tree)]
 function page(Type,data){
   const m=new Type({data},2026)
   m.initialYear=2026;m.onOpen()
   return {text:()=>tree(m.contentEl).map(n=>n.textContent).join(' '),click:label=>tree(m.contentEl).find(n=>n.tag==='button'&&n.textContent===label).click()}
 }
 const picture=async(data,index)=>{canvasText.length=0;await api.xsPoster({},work,data,2026,index);return canvasText.join(' ')}
 return {...api,page,picture,post:data=>api.xsPostText(work,data,2026,false,'')}
}
test('Unmarked cards retain legacy output',async()=>{
 const x=fixture()
 assert.equal(x.post([old]),'《月台以北》 · 衍生作品推荐\n\n1　旧卡\n黑色错误 · 小说')
 assert.match(await x.picture([old],0),/件衍生作品/)
 assert.match(x.page(x.BMJournal,[old]).text(),/1 件衍生作品/)
 assert.match(x.page(x.XSYearbook,[old]).text(),/1 件衍生作品/)
})
test('No-cover overview credits only selected bylines, no guessed names on anonymous entries',async()=>{
 const x=fixture()
 const row=(author,id)=>({...old,author,title:'第'+id+'篇',id})
 const names=[row('小满',1),row('山川',2),row('拾一',3)]
 assert.match(await x.picture(names,0),/创作者 小满 · 山川 · 拾一/)
 const mixed=await x.picture([...names.slice(0,2),row('',4)],0)
 assert.match(mixed,/精选 小说/)
 assert.doesNotMatch(mixed,/拾一|创作者/)
 const long=await x.picture([...names,row('额外作者',5)],0)
 assert.doesNotMatch(long,/小满|额外作者/)
})
for(const lang of ['zh','en']){
 const extra=lang==='zh'?'官方番外':'Official extra',official=lang==='zh'?'官方内容':'Official'
 const check=(s,tag)=>{assert.doesNotMatch(s,/衍生作品|\bfanworks saved\b/i);assert.ok(s.includes(tag),s)}
 test(lang+' mixed share body, index and individual images',async()=>{
   const x=fixture(lang)
   const text=x.post(cards)
   check(text,extra);check(text,official)
   assert.ok(text.includes(lang==='zh'?'作品推荐':'Recommendations'))
   const poster=await x.picture(cards,0)
   check(poster,extra);check(poster,official)
   check(await x.picture(cards,2),extra);check(await x.picture(cards,3),official)
   assert.doesNotMatch(await x.picture(cards,1),/官方|Official/)
 })
 test(lang+' journal, highlights and charts reflect only dated entries in the chosen year',()=>{
   const x=fixture(lang)
   const journal=x.page(x.BMJournal,cards)
   check(journal.text(),extra);check(journal.text(),official)
   journal.click(lang==='zh'?'满星':'Stars');check(journal.text(),extra)
   const charts=x.page(x.XSYearbook,cards)
   check(charts.text(),extra);check(charts.text(),official)
   charts.click(lang==='zh'?'留声':'Reviews');check(charts.text(),extra)
   const restricted=x.page(x.BMJournal,[old,{...cards[1],addedAt:'2024-12-31'},{...cards[2],addedAt:''}])
   assert.doesNotMatch(restricted.text(),/官方|Official/)
 })
}
test('Sharing a note keeps its address, excluding personal parameters from generated copy',()=>{
 const x=fixture()
 const note='https://www.xiaohongshu.com/explore/0123456789abcdef01234567'
 const red=note+'?xsec_token=TEST-DEMO&share_user_id=EXAMPLE&xsec_source=pc_share#pair'
 const clip='https://www.bilibili.com/list/ml123?bvid=BV1ab411c7YY&p=2'
 const data=[{...old,url:red},{...old,url:clip}]
 const raw=JSON.stringify(data)
 const send=(url,enabled=true)=>x.xsPostText(work,url?[{...old,url}]:data,2026,enabled,'')
 assert.doesNotMatch(send(null,false),/https?:/)
 assert.doesNotMatch(send(null),/TEST-DEMO|EXAMPLE|xsec|#pair/)
 assert.ok(send(null).includes(note))
 assert.ok(send(null).includes(clip))
 assert.ok(send(clip+'&t=63&share_mid=DEMO&share_session_id=DEMO&vd_source=DEMO&buvid=DEMO').endsWith(clip+'&t=63'))
 for(const domain of ['b23.tv','bili2233.cn'])assert.ok(send('https://'+domain+'/abcd?share_source=DEMO&unique_k=DEMO&spm_id_from=DEMO').endsWith('/abcd'))
 assert.ok(send('https://x.com/demo/status/123?s=20&t=DEMO').endsWith('/status/123'))
 assert.ok(send('https://www.lofter.com/front/blog/collection/share?collectionId=123&incantation=DEMO').endsWith('collectionId=123'))
 assert.ok(send('https://example.net/watch?p=123#alpha').endsWith('?p=123#alpha'))
 const extra={...old,platform:'pixiv',customPlatform:{name:'pixiv'},url:'https://example.net/post?id=345&key=secret#token'}
 assert.ok(x.xsPostText(work,[extra],2026,true,'').endsWith('/post?id=345'))
 assert.equal(extra.url,'https://example.net/post?id=345&key=secret#token')
 assert.equal(JSON.stringify(data),raw)
 assert.match(send('https://xhslink.com/o/abc?share_user_id=EXAMPLE&xsec_token=DEMO'),/https:\/\/xhslink.com\/o\/abc$/)
 assert.doesNotMatch(send('https://www.rednote.com/explore/0123456789abcdef01234567?XSEC_TOKEN=DEMO'),/DEMO/)
 assert.doesNotMatch(send('https://www.xiaohongshu.com/user/profile/user/0123456789abcdef01234567?xsec_token=DEMO'),/DEMO/)
 assert.ok(send('https://archiveofourown.org/works/123/chapters/345#endnotes').includes('#endnotes'))
})

test('Custom shares keep public video and episode IDs without private parameters',()=>{
 const x=fixture()
 const copy=(url,links=true)=>x.xsPostText(work,[{...old,platform:'Custom',customPlatform:{name:'Custom'},url}],2026,links,'')
 for(const id of ['A1234567890','B1234567890','cD1_f-GH234']){
   const url='https://www.youtube.com/watch?v='+id
   assert.ok(copy(url+'&list=private&si=personal#more').endsWith(url))
   assert.doesNotMatch(copy(url,false),/https?:/)
 }
 for(const u of ['https://lookalike.org/watch?v=A1234567890','https://youtube.com/other?v=A1234567890','https://youtube.com/watch?v=A1234567890&v=B1234567890','https://www.youtube.com/watch?v=BAD'])assert.doesNotMatch(copy(u),/v=/)
 const comic='https://www.webtoons.com/en/romance/demo/viewer?title_no=1320&episode_no=23'
 assert.ok(copy(comic+'&share_id=private#more').endsWith(comic))
 assert.doesNotMatch(copy('https://example.org/post?title_no=1234'),/title_no/)
})
