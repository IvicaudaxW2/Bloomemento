// No network. Verify permission boundaries and fallback with synthetic metadata.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
function app(){
 const code=fs.readFileSync('main.js','utf8'),made=[]
 const api=Function('require','module','const exports=module.exports={};\n'+code+'\nxsAllowed=true;return {xsPublicSites,xsPublicPlan,xsPublicRead,xsPublicDetails,xsPublicAddress,xsPublicRedirect,xsPublicIP,xsPublicDecode,xsPublicImage,xsSetPublicSite,xsShutdownNet,format}')(
  n=>n==='obsidian'?{Plugin:class{},ItemView:class{},Modal:class{},Notice:class{}}:n==='electron'?{}:n==='https'?{get(){made.push(1);throw Error('network')}}:require(n),{})
 return {...api,made}
}
const url='https://www.pixiv.net/artworks/51',signal=()=>new AbortController().signal
test('a removed site cannot open another connection',async()=>{
 const x=app()
 x.xsSetPublicSite('pixiv.net',true)
 x.xsSetPublicSite('pixiv.net',false)
 await assert.rejects(async()=>x.xsPublicRead(url,'pixiv.net','page',signal()))
 assert.equal(x.made.length,0)
})
test('unavailable HTML preserves usable oEmbed fields',async()=>{
 const x=app()
 const result=await x.xsPublicDetails(url,signal(),async(u,s,k)=>{
   if(k==='json')return {bytes:Buffer.from(JSON.stringify({type:'rich',author_name:'Hanako'}))}
   throw Error('HTTP 403')
 })
 assert.equal(result.author,'Hanako')
})
test('redirects must not lead to other domains, login pages, private links or credentials',()=>{
 const x=app(),u=new URL('https://story.example/p/a')
 for(const v of ['https://elsewhere.example/p/a','http://story.example/a','/login','/secret?token=hidden','https://user@story.example/'])assert.throws(()=>x.xsPublicRedirect(u,v,'story.example','page'),v)
 assert.throws(()=>x.xsPublicRedirect(u,'/p/b','story.example','page'))
 assert.equal(x.xsPublicRedirect(u,'/p/a/','story.example','page'),'https://story.example/p/a/')
 assert.equal(x.xsPublicPlan('https://story.example/#/p/1'),null)
 assert.equal(x.xsPublicPlan('https://story.example/?share_id=1').url,'https://story.example/?share_id=1')
})
test('local and reserved destinations do not become custom preview hosts',()=>{
 const x=app()
 for(const v of ['10.0.0.3','127.0.0.1','169.254.169.254','198.18.1.1','192.168.1.1','::1','0.0.0.0','224.1.2.3','100.95.0.1','172.16.0.1','::ffff:127.0.0.1'])assert.equal(x.xsPublicIP(v,'new.example','new.example'),false)
 assert.equal(x.xsPublicIP('198.18.1.2','pixiv.net','other.example'),false)
 assert.equal(x.xsPublicIP('127.0.0.1','pixiv.net','www.pixiv.net'),false)
 assert.equal(x.xsPublicIP('1.1.1.1','public.example','public.example'),true)
})
test('Pixiv uses work IDs only, no share parameters and no unrelated image',()=>{
 const x=app(),plan=x.xsPublicPlan(url+'?utm_source=abc#hello')
 assert.equal(decodeURIComponent(plan.json),'https://embed.pixiv.net/oembed.php?url='+url)
 assert.equal(plan.category,'图片')
 assert.equal(x.xsPublicPlan('https://www.pixiv.net/novel/show.php?id=199').category,'小说')
 assert.equal(x.xsPublicImage('https://embed.pixiv.net/decorate.php?illust_id=53',plan),'')
 for(const s of ['https://www.pixiv.net/artworks/unlisted/abc','https://site.example/a?token=private','http://site.example/a','https://127.0.0.1/','https://site.example:123/'])assert.equal(x.xsPublicPlan(s),null)
})
test('image and metadata hosts use the correct site and reject avatar or third-party injection',()=>{
 const x=app(),plan=x.xsPublicPlan('https://post.example/p/4')
 assert.equal(x.xsPublicImage('/cover.jpg',plan),'https://post.example/cover.jpg')
 for(const raw of ['http://post.example/a.png','https://post.example.evil.example/a.png','https://img.example/a.png','/avatar.jpg','data:text/plain,x','javascript:alert(1)'])assert.equal(x.xsPublicImage(raw,plan),'')
})
test('GBK fallback honors page encoding',()=>{
 assert.equal(app().xsPublicDecode({type:'text/html; charset=gb2312',bytes:Buffer.from([0xd6,0xd0,0xce,0xc4])}),'中文')
})
test('a failed cover keeps title, author and type',async()=>{
 const result=await app().xsPublicDetails(url,signal(),async(u,s,k)=>{
   if(k==='json')return {bytes:Buffer.from(JSON.stringify({type:'rich',author_name:'A',title:'B',thumbnail_url:'https://embed.pixiv.net/decorate.php?illust_id=51'}))}
   throw Error('blocked')
 })
 assert.equal(result.title,'B');assert.equal(result.author,'A');assert.equal(result.category,'图片')
 assert.equal(result.photo,undefined)
})