// Isolated QA, no web calls. Run against compiled files.
const {test}=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs')
const api=Function('require','module','const exports=module.exports={},getComputedStyle=()=>({visibility:"visible"});\n'+fs.readFileSync('main.js','utf8')+'\nreturn {xsBrowserPlan,xsBrowserHere,xsBrowserMerge,xsBrowserPhoto,xsBrowserNavigate,xsPublicBadTitle,xsPublicText,xsBrowserFields}')(
 n=>n==='obsidian'?{Plugin:class{},ItemView:class{},Modal:class{},Notice:class{}}:n==='electron'?{}:require(n),{})
const all=[
  {
    "name": "站酷",
    "url": "https://www.zcool.com.cn/work/ZNjQ5NjA2ODQ%3D.html"
  },
  {
    "name": "知乎",
    "url": "https://zhuanlan.zhihu.com/p/2015000140658803324"
  },
  {
    "name": "ArtStation",
    "url": "https://www.artstation.com/artwork/KeQlyr"
  },
  {
    "name": "Behance",
    "url": "https://www.behance.net/gallery/206431259/Garden"
  },
  {
    "name": "ART street",
    "url": "https://medibang.com/picture/472307022236054530024452797/"
  },
  {
    "name": "Unsplash",
    "url": "https://unsplash.com/photos/mountains-with-snow-SAB5Y1HS7NY"
  }
]
test('six public works pass identity, mismatched work, credentials, other hosts and tokens do not',()=>{
 for(const t of all){
  const plan=api.xsBrowserPlan(t.url)
  A(plan,t.name);A(api.xsBrowserHere(plan,t.url))
  for(const u of ['https://elsewhere.org/page','http://10.0.0.1/','https://'+plan.site+'/signin',t.url.replace('https://','https://someone@'),t.url+'?token=secret',t.url+'2'])A(!api.xsBrowserHere(plan,u),u)
 }
 for(const v of ['https://intranet.example/path','https://www.behance.net/login','https://unsplash.com/account','https://www.artstation.com/artwork/123?auth=kk','https://evil.zcool.com.cn/work/abc.html','https://zhuanlan.zhihu.com/p/98765#/user'])A(!api.xsBrowserPlan(v))
})
test('unverified navigation cannot be imported',()=>{
 const t=api.xsBrowserPlan(all[5].url)
 A(!api.xsBrowserHere(t,'https://unsplash.com/.within.website?redir='+encodeURIComponent(new URL(t.url).pathname)))
 A(!api.xsBrowserHere(t,'https://unsplash.com/photos/other-SAB5Y1HS7NY'))
 A(api.xsBrowserHere(api.xsBrowserPlan(all[0].url),all[0].url.replace('%3D','=')))
})
test('fill blanks only, including a cleared author and a manually removed photo',()=>{
 const b={title:'wrong',author:'wrong',photo:{},category:'图片'}
 A.deepEqual(api.xsBrowserMerge(b,{title:'My title',author:'',manualAuthor:true,noPhoto:true,fixed:true}),{})
 A.deepEqual(api.xsBrowserMerge(b,{title:'',author:'My name',fixed:true,noPhoto:true}),{title:'wrong'})
})
test('reject off-site images and private request parameters',()=>{
 const p=api.xsBrowserPlan(all[0].url)
 A(api.xsBrowserPhoto(p,'https://img.zcool.cn/post.jpeg'))
 for(const url of ['https://img.zcool.cn.evil.org/a.jpg','https://img.zcool.cn/author/avatar.png','http://img.zcool.cn/b.png','https://img.zcool.cn/one.jpg?token=abc','http://127.0.0.1/'])A(!api.xsBrowserPhoto(p,url))
})

test('only the same photo can return from an intermediate page',()=>{
 const plan=api.xsBrowserPlan(all[5].url)
 const gate='https://unsplash.com/.within.website?redir='
 A(api.xsBrowserNavigate(plan,gate+encodeURIComponent(plan.key)))
 A(api.xsBrowserNavigate(plan,'https://unsplash.com/.within.website/check?redir='+encodeURIComponent(plan.url)))
 A(!api.xsBrowserNavigate(plan,'https://unsplash.com/.within.website/check?redir=https://example.com/any'))
 A(!api.xsBrowserHere(plan,'https://unsplash.com/.within.website/check'))
 const next='https://unsplash.com/.within.website/check?redir='
 A(api.xsBrowserNavigate(plan,next+encodeURIComponent(gate+encodeURIComponent(plan.key))))
 A(!api.xsBrowserNavigate(plan,next+encodeURIComponent(gate+encodeURIComponent('/photos/other-id'))))
 A(!api.xsBrowserNavigate(plan,next+encodeURIComponent(gate+encodeURIComponent('https://example.net/example'))))
 A(!api.xsBrowserNavigate(plan,gate+encodeURIComponent('/photos/other-id')))
 A(!api.xsBrowserNavigate(plan,gate.replace('unsplash.com','example.net')+encodeURIComponent(plan.key)))
 A(!api.xsBrowserHere(plan,gate+encodeURIComponent(plan.key)))
})
test('browser data uses the field limits and rejects verification pages',()=>{
 A(api.xsPublicBadTitle('404 Not Found'))
 A(api.xsPublicBadTitle('Just a moment…'))
 A(api.xsPublicBadTitle('知乎 - 安全中心'))
 A.equal(api.xsPublicText('A'.repeat(999)).length,90)
 A.equal(api.xsPublicText('B'.repeat(999),180).length,180)
})

test('works keep a PRO suffix when it belongs to the actual profile name',()=>{
 const profile={innerText:'StudioPRO',href:'https://www.artstation.com/studio',getBoundingClientRect:()=>({width:100,height:20}),querySelectorAll:()=>[]}
 const doc={title:'ArtStation - Train',querySelectorAll:s=>s==='h3 a'?[profile]:[]}
 A.equal(api.xsBrowserFields(doc,'artstation.com').author,'StudioPRO')
 profile.querySelectorAll=()=>[{innerText:'PRO',getBoundingClientRect:()=>({width:20,height:10})}]
 A.equal(api.xsBrowserFields(doc,'artstation.com').author,'Studio')
 doc.title='Just a moment...'
 A.deepEqual(api.xsBrowserFields(doc,'artstation.com'),{})
})
