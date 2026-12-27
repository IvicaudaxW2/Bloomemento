// Run actual UI dictionaries and locale resolution without a vault or a network.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test')
function host(lang){
 const files=['locale-data','locale','languages','pages','manage']
 return vm.runInNewContext(files.map(f=>require('../build/source-graph.cjs').body(f+'.js')).join('\n')+'\n;({xt,xsWord,xsUnits,xsLocalRoot,xsSetLanguage,xsLanguageNames,xsStrings,rows:xsActionRows,keys:xsActionKeys})',{xsHost:{getLanguage:()=>lang}})
}
for(const [input,code,title,dir] of [['hi-IN','hi','मेरा संग्रह','ltr'],['fil-PH','fil','Koleksiyon ko','ltr'],['tl','fil','Koleksiyon ko','ltr'],['ur_PK','ur','میرا مجموعہ','rtl'],['zh-Hant-HK','zh-TW','我的收藏','ltr'],['en-GB','en-GB','My collection','ltr']]){
 test('Host '+input,()=>{
 const app=host(input),attrs={}
 assert.equal(app.xsSetLanguage('auto'),code)
 assert.equal(app.xt('我的收藏'),title)
 app.xsLocalRoot({setAttribute:(k,v)=>attrs[k]=v})
 assert.equal(attrs.dir,dir)
 assert.equal(app.xt('心上生花'),code==='zh-TW'?'心上生花':'Bloomemento')
 })
}
test('Spanish navigation, sorting, backups and unknown messages',()=>{
 const app=host('en')
 app.xsSetLanguage('es')
 assert.equal(app.xt('年度回顾'),'Resumen anual')
 assert.equal(app.xt('按二创作者筛选'),'Autor')
 assert.match(app.xt('＋ 添加收藏'),/^＋ Añadir/)
 assert.equal(app.xt('评分从高到低'),'Mayor puntuación')
 assert.equal(app.xsWord('导出完整收藏','Export collection'),'Exportar colección')
 assert.equal(app.xt('  🌙  '),'  🌙  ')
 assert.equal(app.xt('  继续浏览 '),'  Seguir explorando ')
 assert.equal(app.xsWord('没有词条','Unknown setting'),'Unknown setting')
 assert.equal(app.xsSetLanguage('auto'),'en')
 assert.equal(app.xt('继续浏览'),'Keep browsing')
})
test('Every locale offers localized actions including restore, import and sort',()=>{
 const app=host('en')
 for(const code of Object.keys(app.xsLanguageNames)){
  app.xsSetLanguage(code)
  if(['zh','en','en-GB'].includes(code))continue
  for(const key of ['从文件恢复','检测缺图','备份与恢复','导出完整收藏','年度回顾','普通','交叠','继续浏览','原帖链接','内容概述','评分从低到高','评分从高到低','最早收藏','背景风格','退出管理','已收藏','选择 like.js 文件，无需登录','手选帖子，或滚动浏览并识别']){
   assert.ok(app.xsStrings[code][key]?.trim(),code+' '+key)
  }
  assert.ok(app.xt('选择 like.js 文件，无需登录').includes('like.js'))
  for(const key of ['删除票根','清空'])assert.ok(app.xsStrings[code][key]?.trim(),code+' '+key)
  assert.ok(!app.xsUnits(2,' 篇二创').includes('undefined'))
 }
})
test('Desktop name and existing plugin ID',()=>{
 const manifest=require('../../manifest.json')
 assert.equal(manifest.id,'xinshangshenghua')
 // Obsidian directory name rules https://docs.obsidian.md/Reference/Manifest#name
 assert.equal(manifest.name,'Bloomemento')
 const app=host('zh')
 app.xsSetLanguage('zh')
 assert.equal(app.xt('心上生花'),'心上生花')
})
test('Common actions stay aligned when translators edit a row',()=>{
 const app=host('en')
 for(const [code,row] of Object.entries(app.rows)){
  assert.equal(row.split('|').length,app.keys.length,code)
  for(const key of app.keys)assert.ok(app.xsStrings[code][key]?.trim(),code+' '+key)
 }
})

// Exercise the real poster and caption functions. Only the canvas and host are stubs.
function albumHost(){
 const files=['locale-data','locale','languages','pages','manage','legacy','origin','likes-flow','authors','medium-fields','signature','album']
 const code=files.map(f=>require('../build/source-graph.cjs').body(f+'.js')).join('\n')
 const labels=[]
 const gradient=()=>({addColorStop(){}})
 const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,measureText:s=>({width:[...s].length*8}),fillText:s=>labels.push(s)},{get:(obj,key)=>obj[key]??(()=>{})})
 const api=vm.runInNewContext(code+'\n;({xsSetLanguage,xsLanguageNames,xsPoster,xsPostText,xt})',{
   URL,xsHost:{Modal:class{}},xsHttps:{},xsZip:{},xsBuffer:{},activeDocument:{createElement:()=>({getContext:()=>ctx})}
 })
 return {...api,labels}
}
test('Share images and captions use the chosen locale, including no-art and annual layouts',async()=>{
 const app=albumHost(),failures=[]
 const source={title:'Northbound',writer:'Jo',originalCredit:'River',rating:8,review:'Lovely'}
 const cards=['B站','小红书','老福特','X','AO3','本地文件','其他'].map((platform,i)=>({
   platform,category:['视频','图片','小说'][i%3],origin:['fan','extra','official',''][i%4],rating:i===2?9:null,
   title:'Platform '+i,author:i===4?'':'Ada',summary:i===0?'Last train':'',review:i===0?'Again':''
 }))
 const data=JSON.stringify([source,cards])
 for(const lang of Object.keys(app.xsLanguageNames)){
   app.xsSetLanguage(lang)
   app.labels.length=0
   const batch=async(w,items)=>{
     for(let i=0;i<=(w?items.length:0);i++)await app.xsPoster({},w,items,2026,i)
     app.labels.push(app.xsPostText(w,items,2026,false,'Train'))
   }
   await batch(source,cards)
   await batch({title:'Away'},[cards[0]])
   await batch(null,[source,{title:'Sea',rating:null}])
   const lines=app.labels.join('\n')
   const unexpected=['zh','zh-TW'].includes(lang)?null:lang==='ja'
     ?lines.match(/收录|推荐清单|我的点评|原作票根|年度票根|黑色错误|老福特|小红书|未评|内容概述|衍生作品推荐|件作品|原作角色|本地文件/)
     :lines.match(/\p{Script=Han}+/u)
   if(unexpected)failures.push(lang+' '+unexpected[0])
   assert.ok(lines.includes(app.xt('内容概述'))&&lines.includes(app.xt('我的点评')),lang)
   assert.ok(lines.includes(app.xt('未评')),lang)
 }
 assert.deepEqual(failures,[])
 assert.equal(JSON.stringify([source,cards]),data)
 app.xsSetLanguage('en')
 const user={...cards[0],title:'心上生花',author:'作者',review:'我的点评',summary:'没有寄出去'}
 const caption=app.xsPostText(source,[user],null,false,'收藏')
 assert.match(caption,/Bilibili · Video · 作者/)
 for(const s of ['心上生花','我的点评','没有寄出去','#收藏'])assert.ok(caption.includes(s))
 app.labels.length=0
 await app.xsPoster({},source,[user],2026,1)
 for(const s of ['心上生花','我的点评','没有寄出去'])assert.ok(app.labels.includes(s))
})
