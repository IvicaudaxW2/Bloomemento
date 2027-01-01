// Synthetic inputs only. Exercise the same pure functions as the desktop form.
const test=require('node:test')
const assert=require('node:assert/strict')
const {body}=require('../build/source-graph.cjs')
const runtime=body('legacy.js')+'\n'+body('custom-links.js')
const {parse,key,xsCustomTemplate,xsCustomUrl,xsCustomParse,xsCustomList}=new Function(
 'xsHost','xsHttps','xsZip','xsBuffer',runtime+'\nreturn {parse,key,xsCustomTemplate,xsCustomUrl,xsCustomParse,xsCustomList}'
)({Modal:class{},Plugin:class{}},{},{},{Buffer})
const template={name:'pixiv',domain:'pixiv.net',color:'#3768ac',category:'小说'}
const post='https://www.pixiv.net/novel/show.php?id=17'
test('An imported template accepts only data and canonicalizes its host',()=>{
 for(const domain of ['pixiv.net','www.PIXIV.net',post]){
  assert.deepEqual(xsCustomTemplate({...template,domain,script:'n/a',html:'n/a'}),template)
 }
 for(const v of [null,[],{},'pixiv',true,{...template,color:'url(x)'},{...template,category:'x'}])assert.equal(xsCustomTemplate(v),null)
 for(const name of ['','\t','__proto__','constructor','prototype','hasOwnProperty','toString','LOFTER','Ｘ','biliBILI','ＡＯ３','小红书','老 福 特','B站','本地文件','其他','abc|def','ab\nc','ab\u202ec','a'.repeat(17)])assert.equal(xsCustomTemplate({...template,name}),null,name)
})
test('Domain and name collisions preserve the first saved template',()=>{
 const next={name:'另一站',domain:'other.org',category:'图片',color:'#157763'}
 assert.deepEqual(xsCustomList([null,template,{}, {...template,name:'别名',domain:'www.pixiv.net'}, {...next,name:'PIXIV'},next]),[template,next])
 assert.deepEqual(xsCustomList({}),[])
})
test('Read only the pasted text and exact registered domain. Built-in parsing remains separate',()=>{
 for(const path of ["Da'len","第一章（下）","Tale_(Part_2)","【日记】"]){
   const url='https://story.example/p/'+path
   assert.equal(xsCustomUrl(url).url,new URL(url).href)
 }
 const text='标题：湖畔\n作者：罗雀\n'+post+'。'
 assert.deepEqual(xsCustomUrl(text),{url:post,domain:'pixiv.net',title:'湖畔',author:'罗雀'})
 assert.deepEqual(xsCustomParse(text,[template]),{...xsCustomUrl(text),platform:'pixiv',customPlatform:template})
 assert.equal(xsCustomParse(post,[]),null)
 assert.equal(xsCustomParse(post.replace('www.','m.'),[template]),null)
 assert.equal(xsCustomParse(post.replace('pixiv.net','pixiv.net.fake.org'),[template]),null)
 assert.equal(parse(post),null)
 for(const host of ['x.com','mobile.twitter.com','www.bilibili.com','b23.tv','bili2233.cn','ao3.org','archiveofourown.org','xiaohongshu.com','rednote.com','xhslink.com','a.lofter.com']){
  assert.equal(xsCustomTemplate({...template,domain:host}),null)
  assert.equal(xsCustomUrl('https://'+host+'/post'),null)
 }
})
test('Sharing a post with a title preserves its path and removes only outside punctuation',()=>{
 assert.equal(xsCustomUrl('标题：风\n'+post+'，快来看看！').url,post)
 for(const path of ["Da'len","第一章（下）","Tale_(Part_2)","【日记】","笔记《夏天》","one,two"]){
   const url='https://story.example/p/'+path
   for(const body of [url,'（'+url+'）','('+url+').','「'+url+'」','\''+url+'\'']){
     const row=xsCustomUrl('标题：风\n作者：月亮\n'+body)
     assert.equal(row?.url,new URL(url).href)
     assert.equal(row.title,'风')
     assert.equal(row.author,'月亮')
   }
 }
})
test('Campaign tags do not re-encode unrelated query fields',()=>{
 for(const value of ['%20','%2B','a~b','%2f','a+b']){
   const raw=post+'&story='+value
   assert.equal(key(raw),key(raw+'&UtM_source=demo'))
   assert.equal(key(raw),key(raw.replace('?','?%75tm_source=tag&')))
 }
 assert.notEqual(key(post+'&story=%2B'),key(post+'&story=+'))
})
test('Unsupported schemes, credentials, explicit ports and non-public hostnames are rejected',()=>{
 for(const host of ['me@pixiv.net','a:b@pixiv.net','@pixiv.net','pixiv.net:80','pixiv.net:443','pixiv.net:','127.0.0.1','[::1]','192.168.10.1','0x7f000001','2130706433','localhost','localhost.localdomain','a.local','a.lan','host.internal','a.home.arpa','-name.org','a..org','pixiv.net\\@other.org','pixiv.net%2e']){
  assert.equal(xsCustomTemplate({...template,domain:host}),null,host)
  assert.equal(xsCustomUrl('https://'+host+'/post'),null,host)
 }
 for(const text of ['javascript:alert(1)','http://pixiv.net/post','file:///c:/demo','https:///pixiv.net/post','https://pixiv.net/_a\u202eb',null])assert.equal(xsCustomUrl(text),null,text)
})
test('Unknown sites preserve query IDs, fragments and separate subdomains in duplicate checks',()=>{
 assert.equal(key(post),key(post.replace('www.','')))
 assert.equal(key(post),key(post+'&utm_source=sample'))
 assert.notEqual(key(post),key(post.replace('17','18')))
 assert.notEqual(key(post),key(post.replace('www.','m.')))
 assert.notEqual(key(post+'#/1'),key(post+'#/2'))
 assert.equal(key('https://b23.tv/abc?share=one'),key('https://b23.tv/abc?share=two'))
})
