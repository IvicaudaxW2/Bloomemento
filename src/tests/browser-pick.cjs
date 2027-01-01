// Input paths from public pages of the listed platforms, 2026-12-31. Offline only.
const {test}=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs')
const api=Function('require','module','const exports=module.exports={};\n'+fs.readFileSync('main.js','utf8')+'\nreturn {xsBrowserPlan,xsBrowserHere,xsBrowserNavigate}')(
 n=>n==='obsidian'?{Plugin:class{},ItemView:class{},Modal:class{},Notice:class{}}:n==='electron'?{}:require(n),{})
const all=[
  "https://book.douban.com/subject/26974262/",
  "https://www.deviantart.com/amundaypi/art/Landscape-mountain-art-867374032",
  "https://www.fanfiction.net/s/9411400/1/Rome-meets-her-best-friend-One-Shot-short",
  "https://fanqienovel.com/page/6982529841564224526",
  "https://tuchong.com/2406990/117328248/",
  "https://www.webtoons.com/en/romance/lore-olympus/list?title_no=1320",
  "https://kakuyomu.jp/works/16818792440239154792",
  "https://ncode.syosetu.com/n4830bu/",
  "https://piapro.jp/t/uVlW",
  "https://note.com/mitsui_chikako/n/n8485ff910761",
  "https://dribbble.com/shots/26689290-Stylized-Sunset-Solitary-Tree-Landscape",
  "https://sketchfab.com/3d-models/sketchfab-hand-painting-challengesummer-cottage-e4548772148c45a280f8d8136569c192",
  "https://adamgryu.itch.io/a-short-hike"
]
test('custom templates allow only their own public work in a temporary page',()=>{
 for(const url of [...all,'https://www.pixiv.net/novel/show.php?id=7985765','https://creator.example.org/post/flower?id=2']){
  const domain=new URL(url).hostname.replace(/^www\./,'')
  const plan=api.xsBrowserPlan(url,domain)
  A(plan,domain);A(api.xsBrowserHere(plan,url),domain)
  A(!api.xsBrowserHere(plan,url.replace(new URL(url).hostname,'other.example.org')))
  A(!api.xsBrowserNavigate(plan,url+'2'))
  A(!api.xsBrowserPlan(url,'other.example.org'))
 }
})
test('untrusted destinations, authentication, and different work IDs do not qualify',()=>{
 for(const url of ['https://127.0.0.1/local','https://localhost/a','https://intranet.local/work','https://[::1]/a','http://site.org/art','https://foo:pass@site.org/art','https://site.org/login','https://site.org/auth/login','https://site.org/settings/profile','https://site.org/work?token=abc','https://site.org/work#access_token=secret','https://site.org/checkout','https://site.org/%6cogin','https://site.org/a?password=abc','https://site.org/oauth2/authorize'])A(!api.xsBrowserPlan(url,new URL(url).hostname),url)
 const a='https://www.pixiv.net/novel/show.php?id=7985765'
 const p=api.xsBrowserPlan(a,'pixiv.net')
 A(p);A(!api.xsBrowserNavigate(p,a+'9'));A(!api.xsBrowserNavigate(p,a+'&extra=value'))
 A(api.xsBrowserHere(p,a+'&utm_source=link'))
})

test('dedicated fragment and generic URL remain isolated from oEmbed canonicalization',()=>{
 A(!api.xsBrowserPlan('https://www.behance.net/gallery/123456/Garden#access_token=example','behance.net'))
 A(api.xsBrowserPlan('https://www.pixiv.net/zh/artworks/123','pixiv.net'))
 A(api.xsBrowserPlan('https://www.youtube.com/live/ABCDEFGHIjk','youtube.com'))
})
test('Decoded control characters cannot enter public work paths',()=>{
 for(const code of ['%00','%1f','%250a','%5C'])A(!api.xsBrowserPlan('https://foo.org/work/'+code+'a','foo.org'))
})
