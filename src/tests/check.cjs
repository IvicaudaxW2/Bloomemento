// 自编合成数据与内存界面，禁止连接真实网站、使用真实登录或配置。
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=n=>fs.readFileSync(n,'utf8').replace(/\r/g,'')
const code='const activeDocument=document,window={setTimeout,clearTimeout};const exports=module.exports={};\n'+read('main.js')
const results=[]
function ok(value,name){assert(value,name);results.push(name)}
class E{
 constructor(tag){this.tag=tag;this.children=[];this.ownerDocument=doc;this.classList={toggle(){}};this.style={setProperty(){}};this.dataset={};this.value=''}
 append(...xs){this.children.push(...xs);for(const node of xs)if(node instanceof E)node.parentElement=this}
 get firstElementChild(){return this.children[0]||null}
 replaceChildren(){this.children=[]}
 empty(){this.replaceChildren()}
 getURL(){return this.at||this.src}
 getAttribute(k){return this[k]}
 hasAttribute(k){return this[k]!=null}
 addEventListener(name,fn){this[name]=fn}
 stop(){this.stopped=true}
 remove(){this.removed=true}
 addClass(){} setAttribute(k,v){this[k]=v}
 all(){return [this,...this.children.flatMap(x=>x.all())]}
}
const doc={createElement:s=>new E(s),createTextNode:()=>new E('text')}
class Modal{constructor(){this.contentEl=new E('modal');this.modalEl=new E('window')}open(){this.onOpen()}close(){this.onClose()}}
const expire=[],timers=[]
const api=Function('require','module','document','setTimeout','clearTimeout',code+'\nxsAllowed=true;return {xsSetLanguage,xsFanArt,xsSerial,xsSorted,xsCoverChoices,fanCategories,xsDeckPose,bpPostTitle,bpSession,bpEnd,bpAuth,bpNav,bpEnrich,bpCover,bpDetails,bpMatch,bpSameTab,BrowsePicks,xsVisibleWorks,xsSiteURL,xsBrowseRows,xsSavePicks,xsWorkLink,fanSite,xsCardFace,parse,xsErase,xsFormer,xsScrollRun,visibleLikes,xsProof,xsReturn,xsReadScopes,xsReadOnline,xsRequest,LikeFlow,CloudPanel,CardAdd,likeArchive,deriveRows,commitLikes,xsCloud,xsDirectory,locatePhoto,xsApproved,CardView,xsFresh,collectionCheck,resolve,setMeta:f=>resolve=f}')(
 n=>{if(n==='obsidian')return {ItemView:class{},Modal,Plugin:class{},Notice:class{}}
  if(['node:dns','https','electron','@electron/remote','node:http','node:net','node:os','node:fs/promises','node:path'].includes(n))return {}
  if(['crypto','node:crypto','buffer','zlib'].includes(n))return require(n)
  throw Error('禁止访问外部资源 '+n)
 },{},doc,(cb,t)=>{if(t===500)timers.push(cb);if(t===1200000)expire.push(cb);return cb},()=>{})
const {xsProof,xsReturn,xsReadScopes,xsReadOnline,xsRequest,LikeFlow,CloudPanel,CardAdd,likeArchive,deriveRows,commitLikes,xsCloud,xsDirectory,locatePhoto,xsApproved,CardView,xsFresh,collectionCheck}=api
const work={id:'w',title:'月下书',englishTitle:'MoonField',leads:['南风','星雨'],items:[],review:'',cover:'book.webp'}
const view=()=>({app:{},loc:{},data:{version:1,works:[structuredClone(work)]},ui:{ready:async()=>{}},async applyData(d){collectionCheck(d);this.data=d}})
const raw=Array.from({length:220},(_,i)=>({like:{tweetId:String(1000+i),expandedUrl:'https://x.com/blue/status/'+(1000+i),fullText:'#MoonField #fanart 《图集》\n原文不保存 '+i}}))
const archive='window.YTD.like.part0 = '+JSON.stringify(raw)+';'
async function main(){
 api.xsSetLanguage('en')
 const review=new LikeFlow(view());review.open()
 await review.startRows([{url:'https://x.com/demo/status/321',body:'#fanart'},{url:'https://x.com/demo/status/322',body:'#fanart',media:'https://pbs.twimg.com/media/example.jpg'}],'X')
 const photos=review.body.all().filter(n=>n.className==='xf-photo')
 const kinds=review.body.all().filter(n=>n.className==='xs-status').map(n=>n.children[0])
 ok(photos[0].textContent==='Image','Missing covers use the UI language')
 for(const kind of kinds){kind.value='视频';kind.onchange()}
 ok(photos[0].textContent==='Video'&&photos[1].firstElementChild?.tag==='img','Category changes update placeholders and preserve pending images')
 photos[1].firstElementChild.onerror()
 ok(photos[1].textContent==='Video','A failed image uses the most recent category')
 review.close()
 api.xsSetLanguage('zh')
 ok(!/insertCSS|sendInputEvent|\.reload\(|readFileSync|offline\.access|refresh_token\s*:|document\.cookie/i.test(code)&&code.match(/\.executeJavaScript\(/g)?.length===5&&code.includes('xsBrowserFields.toString()')&&code.includes('xsMewRead.toString()')&&!code.includes("setAttribute('partition','persist:"),'只保留 X 自动读取、同站跳转、手动选取、短喵公开搜索和自定义平台公开作品读取与点选五处脚本入口，无自动刷新、持久登录、密钥文件读取或长期令牌申请')
 const v=view(),f=new LikeFlow(v);f.open()
 ok(f.screen==='home'&&f.nav.home.children.length===2&&f.foot.hidden&&f.option.hidden&&f.line.hidden&&f.nav.panel.hidden,'首屏保留 X 两种来源，不出现高级设置或完成按钮')
 f.nav.settings.onclick()
 ok(f.screen==='settings'&&!f.option.hidden&&!f.nav.panel.hidden&&f.nav.home.hidden,'设置中可管理自动存入、识别词和登录')
 f.online();ok(f.screen==='api'&&f.nav.home.hidden&&f.nav.panel.hidden,'官方接口单独展示')
 f.nav.back.onclick();f.nav.back.onclick()
 f.nav.home.children[1].onclick()
 ok(f.screen==='browse'&&!f.nav.modes.hidden&&f.nav.modes.children.length===3&&!f.source.children.length,'浏览选择前不会请求登录')
 f.nav.back.onclick();f.nav.home.children[0].onclick()
 ok(f.screen==='archive'&&!f.line.hidden&&f.foot.hidden&&f.nav.modes.hidden,'归档页只显示选文件与导出说明')
 ok(!f.auto.checked&&f.save.hidden&&!f.contentEl.all().some(e=>e.textContent==='读取喜欢'),'默认不自动写入')
 assert.throws(()=>likeArchive('window.YTD.like.part0 = [];fetch("fake")'))
 ok(likeArchive(archive).length===220,'归档只解析 JSON，拒绝追加脚本')
 f.auto.checked=true
 const file=f.line.all().find(n=>n.type==='file')
 file.files=[{size:archive.length,text:async()=>archive},{size:archive.length,text:async()=>archive}]
 await file.onchange()
 ok(f.screen==='review'&&!f.foot.hidden&&f.nav.home.hidden,'整理时显示保存工具栏')
 ok(v.data.works[0].items.length===200&&f.queue.length===20,'两卷 440 条先去重，首批自动存入 200')
 await f.advance()
 const saved=JSON.parse(JSON.stringify(v.data)),items=saved.works[0].items
 ok(items.length===220&&items.every(x=>x.category==='图片'&&x.author==='@blue'&&x.cover==='book.webp')&&!JSON.stringify(saved).includes('原文不保存'),'第二批 20 条，重读时作者分类封面保留且无正文')
 await file.onchange()
 ok(!f.rows.length&&v.data.works[0].items.length===220&&f.audit.length===200,'重复导入不新增，保留核对功能')
 await f.startRows([{url:'https://x.com/user/status/4',body:'#fanart'},{url:'https://x.com/user/status/5',body:'#MoonField #fanart #视频'}],'本地')
 ok(f.rows.length===2&&!f.rows.some(x=>x.selected),'无归属或分类冲突留待手选')
 f.close()
 const bv=view(),online=new LikeFlow(bv);online.open();online.online()
 ok(online.source.all().some(e=>e.textContent==='授权并读取'&&e.disabled),'未确认费用无法读取')
 const client='testClientOnly',proof=xsProof(client),url=new URL(proof.url)
 const q=url.searchParams
 ok(url.origin==='https://x.com'&&q.get('scope')==='tweet.read users.read like.read'&&q.get('code_challenge_method')==='S256'&&!proof.url.includes(proof.verifier)&&proof.state!==xsProof(client).state,'只读授权，每次更换校验值')
 const reply={method:'GET',headers:{host:'127.0.0.1:49182'},url:'/likes/callback?state='+proof.state+'&code=demo'}
 ok(xsReturn(reply,proof.state)==='demo'&&xsReturn(reply,'wrong')===null&&xsReturn({...reply,url:reply.url+'&state=x'},proof.state)===null&&xsReturn({...reply,headers:{host:'external'}},proof.state)===null,'错误来源、重复或错误 state 被拒绝')
 const calls=[],sig=new AbortController().signal,allow=async()=> 'demo'
 const issue={scope:xsReadScopes,access_token:'fake-permission'}
 const request=async(path,p,t)=>{
  calls.push({path,p})
  if(path==='/2/oauth2/token')return issue
  assert.equal(t,issue.access_token)
  if(path==='/2/users/me')return {data:{id:'888'}}
  assert.equal(path,'/2/users/888/liked_tweets')
  return {data:Array.from({length:100},(_,i)=>({id:String((p.pagination_token?500:100)+i),author_id:'4',text:'#MoonField',attachments:{media_keys:['a']}})),includes:{users:[{id:'4',username:'author'}],media:[{media_key:'a',type:'video',preview_image_url:'https://pbs.twimg.com/media/fake.jpg'}]},meta:{next_token:'next'}}
 }
 const run=(ask=request,permit=allow,signal=sig)=>xsReadOnline(client,200,signal,()=>{},permit,ask)
 const result=await run()
 ok(calls.length===4&&calls[3].p.pagination_token==='next'&&result.raw.length===200&&result.raw[0].type==='视频'&&result.raw[0].media&&result.raw[0].url.includes('/author/'),'模拟官方接口分页 100 + 100，带视频封面和作者')
 ok(!JSON.stringify(result).includes(issue.access_token),'候选卡不携带令牌')
 await assert.rejects(run(async()=>({...issue,scope:xsReadScopes+' tweet.write'})),/scope/)
 await assert.rejects(run(async()=>({...issue,refresh_token:'x'})),/scope/)
 ok(true,'拒绝额外写权限及意外长期令牌')
 await assert.rejects(run(request,async()=>{throw Error('denied')}),/denied/)
 const stop=new AbortController();stop.abort();await assert.rejects(run(request,allow,stop.signal))
 ok(calls.length===4,'拒绝授权或取消不继续发请求')
 let hits=0
 const partial=await run((p,q,t)=>{if(q.pagination_token){hits++;throw Error('http429')}return request(p,q,t)})
 ok(partial.raw.length===100&&partial.warning&&hits===1,'第二页限流保留前 100 条，不重试')
 assert.throws(()=>xsRequest('/2/tweets',{},'x',sig),/endpoint/)
 ok(true,'拒绝非白名单接口')
 bv.data.useCos=true;online.auto.checked=true
 await online.startRows(result.raw.slice(0,2),'官方接口')
 ok(bv.data.works[0].items.length===0&&online.rows.length===2,'图床开启时先确认，禁止自动上传')
 online.close()
 const p=view(),panel=new CloudPanel(p);panel.open()
 const el=(m,k)=>m.contentEl.all().find(n=>n.dataset.field===k)
 el(panel,'folder').value='素材/封面'
 await panel.contentEl.all().find(e=>e.textContent==='保存设置').onclick()
 ok(!p.data.useCos&&p.data.coverFolder==='素材/封面'&&locatePhoto({paths:new Map([['local-a.jpg','素材/封面']])},'local-a.jpg')==='素材/封面/local-a.jpg','本机文件夹设置与旧图路径映射')
 for(const d of ['../foo','D:/secret','.obsidian/plugins','a/../b','/root','a\\b','con'])assert.throws(()=>xsDirectory(d))
 assert.throws(()=>xsCloud({picPort:80,cosHost:'example.org'}))
 assert.throws(()=>xsApproved({}, {picPort:36677,cosHost:'a-123.cos.ap-demo.myqcloud.com'}))
 ok(true,'拒绝越界路径、无效图床和无确认上传')
 const a=new CardAdd(view(),work);a.open()
 const link=el(a,'link'),title=el(a,'title'),author=el(a,'author')
 api.setMeta(async()=>{throw Error('手动档案不应请求网页')})
 function paste(name,by,url){link.value='标题：'+name+'\n作者：'+by+'\n'+url;link.oninput()}
 paste('旧标题','甲','https://www.bilibili.com/video/first')
 assert.equal(title.value,'旧标题')
 paste('新标题','乙','https://www.bilibili.com/video/second')
 ok(!timers.length&&title.value==='新标题'&&author.value==='乙','本地替换链接和分享文字，不安排网络请求')
 title.value='我的标题';title.oninput();paste('第三条','丙','https://www.bilibili.com/video/third')
 ok(title.value==='我的标题','手写标题不会被覆盖')
 link.value='https://x.com/fake/status/29';link.oninput()
 ok(author.value==='@fake'&&!timers.length,'X 单链只提取账号，不请求页面')
 const note=()=>a.contentEl.all().find(n=>n.className==='xf-help'&&n.tag==='p')?.textContent
 const metaSwitch=a.contentEl.all().find(n=>n.className==='xf-tick')
 ok(metaSwitch.hidden&&note()?.includes('本地识别')&&!note().includes('自动读取'),'X 单链只显示本地识别说明')
 paste('恢复标题','创作者','https://www.bilibili.com/video/third')
 ok(!metaSwitch.hidden&&!note()?.includes('X 链接'),'切回其他平台后恢复公开信息选项')
 for(const [site,skin] of [['B站','bili'],['小红书','red'],['老福特','lof'],['AO3','ao'],['X','tw']]){
   const vv=view();vv.ui.reveal=()=>{}
   const add=new CardAdd(vv,work);add.open()
   const find=t=>add.contentEl.all().find(n=>n.textContent===t&&n.tag==='button')
   find(site).onclick()
   const title=el(add,'title');title.value='测试';title.oninput()
   const preview=add.contentEl.all().find(n=>n.className==='pf-card')
   assert.equal(preview.dataset.skin,skin)
   add.contentEl.all().find(n=>n['aria-label']==='4.5 星').onclick()
   assert(preview.all().some(n=>n.textContent==='4.5 星'))
   await find('存入收藏').onclick()
   const card=JSON.parse(JSON.stringify(vv.data)).works[0].items[0]
   ok(card?.platform===site&&card.rating===9&&card.url===''&&api.fanSite(card)===site,site+' 无链接录入、切换样式、半星及持久化')
 }
 const demo=view(),flow=new LikeFlow(demo);flow.open()
 const find=t=>flow.contentEl.all().find(n=>n.textContent===t)
 const launch=()=>find('打开 X 喜欢页').onclick()
 const browser=()=>flow.contentEl.all().find(n=>n.tag==='webview'&&!n.removed)
 flow.nav.modes.children[0].onclick()
 ok(!browser(),'默认不连接 X，需主动打开')
 launch();const guest=browser();guest['dom-ready']()
 ok(guest.partition.startsWith('xinshang-once-')&&guest.webpreferences.includes('sandbox=yes')&&!guest.allowpopups&&!guest.preload,'模拟访客启用临时分区和沙箱，不开放弹窗')
 const menus=flow.source.all().filter(n=>n.tag==='select')
 menus[0].value='w';menus[1].value='图片'
 guest.at='https://x.com/demo/status/1212/photo/1?s=20'
 guest['did-navigate-in-page']({url:guest.at})
 ok(find('下一步 · 整理 0 条')&&demo.data.works[0].items.length===0,'浏览过程中不自动取帖或写入')
 find('收下这条').onclick();find('收下这条').onclick()
 ok(find('下一步 · 整理 1 条')&&flow.notice.textContent.includes('已选过'),'手动选择同帖自动去重')
 guest['did-start-navigation']({url:'https://x.com.example.org/test',isMainFrame:true})
 ok(guest.removed&&guest.stopped&&find('下一步 · 整理 1 条'),'检测到站外导航时关闭网页，保留已选')
 launch();const again=browser()
 ok(again.partition!==guest.partition,'重开时分区不同')
 again.at='https://x.com/blue/status/1213';again['dom-ready']()
 find('收下这条').onclick()
 expire.at(-1)()
 ok(again.removed&&find('下一步 · 整理 2 条'),'模拟 20 分钟结束，保留手选')
 await find('下一步 · 整理 2 条').onclick()
 ok(flow.rows.length===2&&flow.rows[0].author==='@demo'&&flow.rows[0].url==='https://x.com/demo/status/1212'&&flow.rows.every(x=>x.selected)&&!demo.data.works[0].items.length,'去除跟踪参数，沿用手选分类，保存前不写入')
 await flow.store()
 ok(demo.data.works[0].items.length===2&&demo.data.works[0].items[0].cover==='book.webp','批量确认后才入库，沿用原作封面')
 flow.nav.modes.children[0].onclick();launch()
 const last=browser();flow.close()
 ok(last.removed&&last.stopped&&!flow.endPicker,'关窗口后临时页面销毁')
 const aa=view(),b=new LikeFlow(aa);b.open()
 const ctrl=t=>b.contentEl.all().find(n=>n.textContent===t)
 b.nav.modes.children[2].onclick()
 ctrl('打开 X 喜欢页').onclick()
 const wg=b.source.all().find(x=>x.tag==='webview')
 const checkbox=b.source.all().find(x=>x.type==='checkbox')
 wg['dom-ready']()
 ok(ctrl('请确认已登录并看到喜欢列表')&&!ctrl('已进入喜欢页'),'未把网址加载误判为已经登录 X')
 const startBtn=ctrl('开始读取')
 let pages=0
 const demoPage=(n,offset=0)=>Array.from({length:n},(_,i)=>({url:'https://x.com/demo/status/'+(10000+i+offset),type:'图片',body:'#MoonField #fanart',media:'https://pbs.twimg.com/media/fake.jpg'}))
 wg.executeJavaScript=async()=>{pages++;return {rows:demoPage(12)}}
 await startBtn.onclick()
 ok(pages===0&&startBtn.disabled,'未接受警告不能开始')
 checkbox.checked=true;checkbox.onchange()
 wg.at='https://x.com/i/flow/login'
 await startBtn.onclick()
 ok(pages===0,'登录页禁止执行采集脚本')
 wg.at='https://x.com/i/history/likes'
 await startBtn.onclick()
 ok(pages===1&&ctrl('下一步 · 整理 10 条'),'确认后只读取所选上限')
 await ctrl('下一步 · 整理 10 条').onclick()
 ok(wg.removed&&b.rows.length===10&&b.rows.every(r=>r.author==='@demo'&&r.media&&r.selected)&&!aa.data.works[0].items.length,'先关闭内嵌页，保留图片来源和账号，默认不写入')
 b.close()
 const watchDemo=view(),wf=new LikeFlow(watchDemo);wf.open()
 wf.nav.home.children[1].onclick();wf.nav.modes.children[1].onclick()
 const pick=s=>wf.source.all().find(n=>n.textContent===s)
 ok(wf.screen==='watch'&&!wf.source.all().some(n=>n.tag==='webview'),'手动滚动独立入口，未主动打开不连接')
 pick('打开 X 喜欢页').onclick()
 const wb=wf.source.all().find(n=>n.tag==='webview')
 const consent=wf.source.all().find(n=>n.type==='checkbox')
 const runWatch=pick('开始识别')
 let seen=0
 wb.at='https://x.com/i/history/likes'
 wb.executeJavaScript=async src=>{seen++;assert(src.endsWith('(false)'));return {rows:demoPage(12),retry:true}}
 await runWatch.onclick();ok(seen===0,'手动滚动未经同意不识别')
 consent.checked=true;consent.onchange();await runWatch.onclick()
 ok(seen===1&&pick('下一步 · 整理 12 条')&&!watchDemo.data.works[0].items.length,'手动滚动不套用自动十条上限，遇到重试停止，未整理前不写入')
 await pick('下一步 · 整理 12 条').onclick()
 ok(wb.removed&&wf.rows.length===12&&wf.rows.every(r=>r.author==='@demo'&&r.work==='w'&&r.category==='图片'),'手动识别复用自动分类和匹配，结束浏览后才整理')
 wf.close()
 let loops=0
 const passiveCache=new Map(),passiveGuest={getURL:()=>wb.at,executeJavaScript:async src=>{
  assert(src.endsWith('(false)'));loops++;return {rows:demoPage(3,loops<40?0:2)}
 }}
 await api.xsScrollRun(passiveGuest,passiveCache,Infinity,()=>loops<41,()=>{},async()=>{},true)
 ok(loops===41&&passiveCache.size===5,'停留超过自动空闲阈值仍能继续识别，回滚去重')
 const collected=new Map()
 let i=0
 const guest2={getURL:()=>wg.at,executeJavaScript:async()=>({rows:demoPage(55,50*i++)})}
 await api.xsScrollRun(guest2,collected,200,()=>true,()=>{},async()=>{})
 ok(collected.size===200&&i===4,'连续滚动跨页去重至 200 条')
 i=0;collected.clear()
 guest2.executeJavaScript=async()=>({rows:demoPage(2,2*i++),retry:i===3})
 const why=await api.xsScrollRun(guest2,collected,Infinity,()=>true,()=>{},async()=>{})
 ok(i===3&&collected.size===6&&why.includes('重试'),'不限条数模式遇到平台重试提示立即停，不丢已读')
 i=0;collected.clear()
 guest2.executeJavaScript=async()=>({rows:demoPage(1),bottom:true})
 await api.xsScrollRun(guest2,collected,Infinity,()=>true,()=>{},async()=>{i++})
 ok(i===24&&collected.size===1,'列表无新增后停止，不把卡住误报为读完')
 let active=true;collected.clear()
 guest2.executeJavaScript=async()=>{active=false;return {rows:demoPage(1)}}
 await api.xsScrollRun(guest2,collected,200,()=>active,()=>{},async()=>{})
 ok(!collected.size,'关闭后迟到的页面返回值会被丢弃')
 const pane={scrollTop:0,scrollHeight:1000,clientHeight:250,scrollBy({top}){this.scrollTop+=top}}
 const runDom=require('vm').runInNewContext('('+api.visibleLikes.toString()+').bind(null,document)',{
  location:{origin:'https://x.com',pathname:'/i/history/likes'},NodeFilter:{SHOW_TEXT:4},
  document:{scrollingElement:pane,querySelector:()=>null,querySelectorAll:()=>[]}})
 runDom(true)
 ok(pane.scrollTop===215,'实际页面函数对模拟滚动区移动 86% 高度')
 let wipe=[]
 const stub={storagePath:'D:/demo/Partitions/xinshang-likes-web',isPersistent:()=>true,clearData:async()=>wipe.push('data'),clearCache:async()=>wipe.push('cache'),clearAuthCache:async()=>wipe.push('auth')}
 const session={fromPartition:()=>stub}
 ok(await api.xsErase('',false,session)==='blocked'&&await api.xsErase('persist:other',true,session)==='blocked'&&wipe.length===0,'拒绝默认和第三方会话')
 ok(await api.xsErase(api.xsFormer,true,{...session,defaultSession:stub})==='blocked','拒绝误指向系统默认会话')
 ok(await api.xsErase(api.xsFormer,true,session)==='cleared'&&wipe.join(',')==='data,cache,auth','模拟旧版专属分区清理三类数据')
 stub.storagePath='D:/other'
 ok(await api.xsErase(api.xsFormer,true,session)==='blocked','旧版路径不一致时中止')
 stub.isPersistent=()=>false
 ok(await api.xsErase(wg.partition,false,session)==='cleared','检查临时分区并请求清理')
 stub.clearCache=async()=>{throw Error('fail')}
 ok(await api.xsErase(wg.partition,false,session)==='failed'&&await api.xsErase(wg.partition,false,null)==='unsupported','清理失败或没有接口不显示成功')
 const examples=[
 ['小红书','3 阿树 发布了一篇小红书笔记，快来看吧！\n灯下\nhttps://xhslink.com/o/demo','灯下','阿树'],
 ['老福特','来自 @知南《溪桥》 https://test.lofter.com/post/123_456','溪桥','知南'],
 ['B站','【试剪-哔哩哔哩】 https://bili2233.cn/demo\nUP主：同学','试剪','同学'],
 ['AO3','Sunset by Thorn https://archiveofourown.org/works/123','Sunset','Thorn'],
 ['X','标题：花开\nhttps://x.com/blue/status/1212','花开','@blue']]
 for(const [name,text,title,author] of examples){
   const info=api.parse(text)
   ok(info.title===title&&info.author===author,name+' 分享文字解析（自编）')
 }
 await (async()=>{
// 本地构造的网站链接与临时网页替身，无真实账号
 const urls=[
  ['B站','https://www.bilibili.com/video/BV1ab411c7YY/?p=2&share_source=example','https://www.bilibili.com/video/BV1ab411c7YY?p=2','视频'],
  ['小红书','https://www.xiaohongshu.com/user/profile/123456789012345678901234/1234567890abcdefabcdef12?xsec_token=example','https://www.xiaohongshu.com/explore/1234567890abcdefabcdef12','图片'],
  ['老福特','https://test.lofter.com/post/765daa_bbffe?incantation=example','https://test.lofter.com/post/765daa_bbffe','小说'],
  ['AO3','https://archiveofourown.org/collections/book/works/745231/chapters/731?view_adult=true#part','https://archiveofourown.org/works/745231/chapters/731','小说']
 ]
 const btn=(m,k)=>m.contentEl.all().find(n=>n.tag==='button'&&n.textContent===k)
 const item=(m,cls)=>m.contentEl.all().find(n=>n.className===cls)
 const vm=require('vm')
 ok(f.nav.other.children.length===5&&f.nav.other.children.slice(1).every(b=>b['aria-label']),'四平台入口有独立的可访问名称')
 const rawUI=read('src/browse-ui.js')+read('src/browse.js')
 ok(!/scroll(?:To|By|IntoView)|setInterval|fetch\(|requestUrl|\.cookie|localStorage|sessionStorage|\.click\(|MutationObserver/.test(rawUI),'四站不带自动翻页、自动滚动、后台读取或请求')
 for(const [site,url,clean,category] of urls){
   const vv=view();vv.ui.reveal=()=>{}
   const itemLink={href:url,getBoundingClientRect:()=>({width:200,height:200,top:15,left:8,right:208,bottom:215}),getAttribute:()=>site+'标题',closest:()=>({querySelector:sel=>/author|up-name/.test(sel)?{innerText:'署名'}:null}),querySelector:()=>null}
   const mock={location:{href:url},innerHeight:740,innerWidth:890,URL,document:{title:'标题',querySelector:()=>null,querySelectorAll:sel=>sel!=='a[href]'?[]:[itemLink,{...itemLink,href:url.replace('745231','33556'),getBoundingClientRect:()=>({width:100,height:10,top:980,bottom:990,right:220,left:120})}]}}
   const result=vm.runInNewContext('('+api.xsVisibleWorks.toString()+').bind(null,document)('+JSON.stringify(site)+',false)',mock)
   ok(result.length===(site==='AO3'?2:1)&&!result[0].url.includes('example')&&api.xsWorkLink(site,result[0].url)===(site==='AO3'?clean.split('/chapters')[0]:clean),site+' 按屏或整页选取，移除分享参数')
   const m=new api.BrowsePicks(vv,site);m.open()
   const allNodes=()=>m.contentEl.all()
   ok(!allNodes().some(n=>n.tag==='webview')&&!btn(m,'开始读取'),site+' 打开说明时没有网络页面或自动读取')
   allNodes().find(n=>n.tag==='button'&&n.textContent.startsWith('打开 ')).onclick()
   const g=allNodes().find(n=>n.tag==='webview')
   assert(g.partition.startsWith('xinshang-once-')&&g.webpreferences.includes('sandbox=yes')&&!g.allowpopups)
   g['dom-ready']()
   await btn(m,'选中当前作品').onclick()
   ok(!!btn(m,'整理已选 · 0'),site+' 不误收平台首页')
   g.executeJavaScript=async source=>vm.runInNewContext(source,mock)
   await btn(m,site==='AO3'?'选这一页':'选这一屏').onclick()
   const c=item(m,'bp-candidate').children[0]
   c.checked=true;c.onchange();btn(m,'继续浏览').onclick()
   g.at=site==='AO3'?clean.split('/chapters')[0]:url;await btn(m,'选中当前作品').onclick()
   ok(!!btn(m,'整理已选 · 1')&&!vv.data.works[0].items.length,site+' 已选不重复，未确认不写库')
   btn(m,'关闭并清理登录').onclick()
   await m.lastErase
   ok(g.removed&&g.stopped&&!!btn(m,'整理已选 · 1'),site+' 关闭网页仍可整理')
   btn(m,'整理已选 · 1').onclick()
   await new Promise(resolve=>setImmediate(resolve))
   m.close()
   ok(!m.closed&&!!btn(m,'整理已选 · 1')&&!btn(m,'整理已选 · 1').hidden,site+' 回退到浏览时保留已选')
   btn(m,'整理已选 · 1').onclick()
   const dest=m.contentEl.all().find(n=>n['aria-label']==='所属原作')
   ok(dest.children.some(c=>c.value==='+'),site+' 每一行都能新增原作')
   dest.value='w';dest.onchange()
   await btn(m,'确认存入 1 篇').onclick()
   const saved=vv.data.works[0].items[0]
   ok(saved?.url===(site==='AO3'?clean.split('/chapters')[0]:clean)&&saved.platform===site&&saved.author==='署名'&&saved.title===site+'标题'&&saved.category===category&&saved.cover===(site==='老福特'?'':work.cover)&&!saved.review&&saved.rating===null,site+' 确认归档的标题、署名、封面、原作和分类正确')
   const m2=new api.BrowsePicks(vv,site);m2.open()
   m2.contentEl.all().find(n=>n.tag==='button'&&n.textContent.startsWith('打开 ')).onclick()
   const guest=m2.contentEl.all().find(n=>n.tag==='webview')
   guest['dom-ready']();guest.at=url
   const late={}
   guest.executeJavaScript=()=>new Promise(resolve=>late.send=resolve)
   const task=btn(m2,'选中当前作品').onclick()
   guest['did-navigate-in-page']({url:guest.src})
   late.send([{url,title:'过期'}]);await task
   guest['did-start-navigation']({url:'https://example.org/'})
   ok(guest.removed&&guest.partition!==g.partition&&!!btn(m2,'整理已选 · 0'),site+' 切页丢弃过期结果，跨站停止，会话隔离')
   m2.close()
   const m3=new api.BrowsePicks(view(),site,{single:x=>{m3.picked=x}});m3.open()
   m3.contentEl.all().find(n=>n.tag==='button'&&n.textContent.startsWith('打开 ')).onclick()
   const guest3=m3.contentEl.all().find(n=>n.tag==='webview')
   guest3.at=url;guest3['dom-ready']()
   guest3.executeJavaScript=async source=>vm.runInNewContext(source,mock)
   await btn(m3,'选中当前作品').onclick()
   ok(m3.picked?.url===clean&&m3.closed&&guest3.removed,site+' 从详情页回填单条编辑并关闭临时页面')
 }
 ok(!api.xsSiteURL('B站','https://bilibili.com.example.org/video/av1')&&!api.xsSiteURL('AO3','https://a@archiveofourown.org/')&&!api.xsSiteURL('小红书','https://www.xiaohongshu.com:8989/')&&!api.xsSiteURL('老福特','http://test.lofter.com/'),'拒绝相似域名、账号字段、异常端口、非 HTTPS')
 ok(api.xsWorkLink('老福特','https://www.lofter.com/front/blog/collection/share?collectionId=123&incantation=abc')==='https://www.lofter.com/front/blog/collection/share?collectionId=123'&&api.xsWorkLink('AO3','https://archiveofourown.org/series/492')&&!api.xsWorkLink('AO3','https://archiveofourown.org/users/a/bookmarks'),'可选合集与系列，不把整个书签目录当作作品')
 ok(api.xsWorkLink('B站','https://www.bilibili.com/list/ml123?bvid=BV1ab411c7YY&from=fav')==='https://www.bilibili.com/video/BV1ab411c7YY'&&!api.xsWorkLink('B站','https://www.bilibili.com/list/ml123'),'B站收藏列表只保存明确指向的单个视频')
 const more=view();more.data.works.push({...structuredClone(work),id:'w2'})
 const gallery=urls.map(([site,url],i)=>({...api.xsBrowseRows(site,[{url,title:'标题'+i}])[0],work:i%2?'w2':'w'}))
 await assert.rejects(api.xsSavePicks(more,[...gallery,gallery[0]],()=>true))
 ok(!more.data.works.some(w=>w.items.length),'批次冲突不会部分写入')
 await api.xsSavePicks(more,gallery,()=>true)
 ok(more.data.works.every(w=>w.items.length===2),'批量落入两个不同原作')

 })()
 await (async()=>{
   const baseURL='https://www.bilibili.com/video/BV1ab411c7YY'
   ok(['en','zh-Hans','zh-Hant'].every(lang=>api.xsWorkLink('B站','https://www.bilibili.com/'+lang+'/video/BV1ab411c7YY?trackid=example')===baseURL),'B站带语言前缀的真实首页、搜索和空间链接归一化')
   const ctrl=new AbortController(),cover=Buffer.from('89504e470d0a1a0a','hex')
   const response=async(u,site,img)=>img?{bytes:cover}:{bytes:Buffer.from(JSON.stringify({code:0,data:{bvid:'BV1ab411c7YY',owner:{name:'星星'},pic:'//i0.hdslb.com/bfs/archive/a.png',title:'【月下书】剪辑'}}))}
   const got=await api.bpEnrich({url:baseURL,platform:'B站',category:'视频'},ctrl.signal,response)
   ok(got.author==='星星'&&got.photo.ext==='png'&&api.bpMatch(got,view().data)==='w','B站未署名补全，封面和原作匹配')
   const saved=view()
   saved.storePicture=async(id,p)=>{assert(p.bytes.equals(cover));return 'local-'+id+'.png'}
   await api.xsSavePicks(saved,[{...got,platform:'B站',url:baseURL,work:'w'}],()=>true)
   const card=saved.data.works[0].items[0]
   ok(card.cover.startsWith('local-')&&!JSON.stringify(card).includes('hdslb')&&!card.photo&&card.author==='星星','确认后独立保存封面，不把临时图链写入卡片')
   ok(!api.bpCover('小红书','https://xhscdn.com.example.org/p.png')&&!api.bpCover('B站','https://i0.hdslb.com/bfs/face/user.jpg'),'拒绝外站图和头像')
   const red={platform:'小红书',url:'https://www.xiaohongshu.com/explore/1234567890abcdefabcdef12',coverURL:'https://img.xhscdn.com/abc',author:'小满',title:'月下书',category:'视频'}
   const xd=await api.bpEnrich(red,ctrl.signal,async(u,site,img)=>{assert(img);return {bytes:cover}})
   ok(xd.photo?.ext==='png'&&xd.author===red.author&&xd.category==='视频','小红书页面署名、封面和视频标记优先沿用')
   ok(api.bpMatch({title:'夏日',tags:'#MoonField'},saved.data)==='w'&&!api.bpMatch({title:'陌生作品'},saved.data),'按标签匹配，未匹配不强选')
   ok(api.bpNav('老福特','#月下书')==='https://www.lofter.com/tag/'+encodeURIComponent('月下书')&&api.bpNav('B站','a & b').endsWith('a%20%26%20b'),'标签、搜索参数仅作为本站搜索词')
   const win={},nav=[],doc={addEventListener:(name,fn)=>doc.event=fn}
   require('vm').runInNewContext('('+api.bpSameTab.toString()+').bind(null,document)("lofter.com")',{window:win,document:doc,location:{assign:u=>nav.push(u)},URL})
   for(const href of ['https://www.lofter.com/tag/test','https://example.org/tag/test','https://www.lofter.com/login'])doc.event({button:0,isTrusted:true,target:{closest:()=>({target:'_blank',hasAttribute:()=>false,href})},preventDefault(){},stopPropagation(){}})
   ok(nav.length===1&&nav[0].endsWith('tag/test'),'只在原窗口接管同站内容链接')
 })()
 {
   const vm=require('vm'),win={},loc={href:'https://www.lofter.com/'},events={},nav=[]
   const host={getBoundingClientRect:()=>({width:200,height:400,top:15,left:8,right:208,bottom:415}),querySelectorAll:()=>[],querySelector:s=>s.includes('.tit')?{innerText:'冬日花园'}:s.includes('.author')?{innerText:'纸船'}:null}
   const anchor={href:'http://demo.lofter.com/post/765daa_bbffe?other=1',innerText:'查看全文 - 12/18 15:17',getAttribute:()=>null,closest:()=>host,getBoundingClientRect:()=>({width:60,height:18,top:950,left:0,right:60,bottom:968})}
   const ctx={URL,window:win,innerHeight:740,innerWidth:890,location:{...loc,assign:u=>nav.push(u)},document:{querySelectorAll:()=>[anchor],addEventListener:(k,fn)=>events[k]=fn}}
   const result=vm.runInNewContext('('+api.xsVisibleWorks.toString()+').bind(null,document)("老福特",false)',ctx)
   const [post]=api.xsBrowseRows('老福特',result)
   ok(post.title==='冬日花园'&&post.url==='https://demo.lofter.com/post/765daa_bbffe'&&post.author==='纸船','老福特卡片可见，时间原文链接位于屏幕外时仍识别原文和署名')
   vm.runInNewContext('('+api.bpSameTab.toString()+').bind(null,document)("lofter.com")',ctx)
   const link={target:'_blank',hasAttribute:()=>false,href:post.url,innerText:'展开'}
   events.click({button:0,isTrusted:true,target:{closest:()=>link},preventDefault(){throw Error('不应拦截展开')}})
   ok(!nav.length,'老福特展开按钮交回站内处理')
   const avatar={src:'https://img.lf127.net/thumbnail.jpg',closest:()=>null,getBoundingClientRect:()=>({width:64,height:64})}
   const illustration={src:'https://img.lf127.net/art.jpg',closest:()=>null,getBoundingClientRect:()=>({width:480,height:240})}
   const scanArtwork=(...imgs)=>{
      host.querySelectorAll=sel=>sel.includes('img')?imgs:[]
      return vm.runInNewContext('('+api.xsVisibleWorks.toString()+').bind(null,document)("老福特",false)',ctx)[0]
   }
   const novel=scanArtwork(avatar),art=scanArtwork(avatar,illustration)
   ok(!novel.cover&&novel.category==='小说','只有小头像的老福特文章识别为小说，无封面')
   ok(art.cover===illustration.src&&art.category==='图片','保留作品配图，不取作者头像')
   ok(!api.xsFanArt(work,{platform:'老福特',cover:''})&&!api.xsFanArt(work,{platform:'老福特',cover:work.cover})&&api.xsFanArt(work,{platform:'老福特',cover:'other.jpg'})==='other.jpg','老福特无图不沿用原作，有独立图则保留')
   ok(api.xsFanArt({...work,usesFanCover:true},{platform:'老福特',cover:work.cover})===work.cover,'原作使用二创封面后仍保留该二创的配图')
   host.querySelectorAll=()=>[]
   const hosts=Array.from({length:11},(_,i)=>({...host,getBoundingClientRect:()=>({width:200,height:360,top:i*380,left:8,right:208,bottom:i*380+360})}))
   const links=hosts.map((h,i)=>({...anchor,href:'https://demo.lofter.com/post/765daa_bb'+i,closest:()=>h}))
   ctx.document.querySelectorAll=()=>links.concat(links)
   const scan=mode=>vm.runInNewContext('('+api.xsVisibleWorks.toString()+').bind(null,document)("老福特",'+JSON.stringify(mode)+')',ctx)
   ok(scan(false).length===2&&scan('loaded').length===11,'同一订阅页两篇在屏内，已加载模式找到十一篇去重文章')
   ok(scan('focus').length===2,'多篇可见时不擅自选中')
   events.pointerdown({button:0,isTrusted:true,target:links[1]})
   const selected=scan('focus')
   ok(selected.length===1&&selected[0].url===links[1].href,'老福特地址不变时可识别刚点过的文章')
   ctx.window.__xsPostFocus=null
   hosts[0].querySelector=s=>s.includes('aria-expanded')?{}:host.querySelector(s)
   ok(scan('focus')[0].url===links[0].href&&scan('focus').length===1,'识别唯一展开文章')
   const vv=view(),m=new api.BrowsePicks(vv,'老福特');m.open()
   const b=t=>m.contentEl.all().find(n=>n.tag==='button'&&n.textContent.startsWith(t))
   b('打开 ').onclick()
   const guest=m.contentEl.all().find(n=>n.tag==='webview')
   guest['dom-ready']();guest.executeJavaScript=async src=>vm.runInNewContext(src,ctx)
   await b('选已加载文章').onclick()
   ok(m.contentEl.all().filter(n=>n.className==='bp-candidate').length===11,'真实选择器调用已加载分支并生成十一行候选')
   b('继续浏览').onclick()
   await b('选中当前作品').onclick()
   ok(!!b('整理已选 · 1')&&!vv.data.works[0].items.length,'在订阅页面点当前作品可进入已选，不直接入库')
   m.finish()
 }
 const temp=view()
 for(const site of ['老福特','B站','小红书','AO3']){
   const open=()=>{
     const m=new api.BrowsePicks(temp,site);m.open()
     const b=t=>m.contentEl.all().find(n=>n.tag==='button'&&n.textContent.startsWith(t))
     b('打开 ').onclick()
     const g=m.contentEl.all().find(n=>n.tag==='webview')
     g['dom-ready']()
     return {m,g,b}
   }
   const a=open(),timer=expire.at(-1),until=temp.bpSessions.get(site).until
   a.m.close()
   const second=open()
   ok(second.g.partition===a.g.partition&&temp.bpSessions.get(site).until===until&&expire.at(-1)===timer,site+' 正常关窗复用临时会话，不续时')
   if(site==='老福特'){
     second.g.loadURL=async u=>{second.g.at=u}
     second.g['will-navigate']({url:'https://graph.qq.com/oauth2.0/authorize'})
     ok(!second.g.removed&&second.b('选这一屏').disabled,'授权跳转不关窗，停用读取')
     second.g['will-navigate']({url:'https://graph.qq.com.other.example/login'})
     ok(!second.g.removed&&second.g.at==='https://www.lofter.com/','拒绝仿冒域名，退回本站')
   }
   timer()
   ok(second.g.removed&&!temp.bpSessions.has(site),site+' 计时到期清理')
   const third=open()
   third.b('关闭并清理登录').onclick()
   ok(third.g.partition!==a.g.partition&&!temp.bpSessions.has(site),site+' 分区重建及立即清理')
   second.m.close();third.m.close()
 }
 ok(api.bpAuth('老福特','https://open.weixin.qq.com/connect/qrconnect')&&!api.bpAuth('AO3','https://open.weixin.qq.com/')&&!api.bpAuth('老福特','weixin://example'),'官方网页登录只对老福特开放')
 ok(!api.bpPostTitle('4ba2fdf5_3f96f7f91')&&!api.bpPostTitle('查看全文 - 12/18 15:17')&&api.bpPostTitle('冬日花园')==='冬日花园','老福特过滤哈希和时间操作标签')
 const records=[{rating:null,id:'u'},{rating:1,addedAt:'2025-01-03',id:'a'},{rating:8,addedAt:'2024-12-01',id:'b'}]
 for(const [k,expect] of [['high','bau'],['low','abu'],['new','abu'],['old','bau'],['','uab']])ok(api.xsSorted(records,k).map(x=>x.id).join('')===expect&&records[0].id==='u','排序不改底层记录：'+k)
 ok(api.xsSerial('已完结')&&api.xsSerial('连载中')&&!api.xsSerial('其他')&&!api.xsSerial(undefined),'连载状态兼容旧收藏')
 {
   const v=view(),m=new api.BrowsePicks(v,'AO3');m.open()
   const b=t=>m.contentEl.all().find(n=>n.tag==='button'&&n.textContent.startsWith(t))
   b('打开 ').onclick()
   const g=m.contentEl.all().find(n=>n.tag==='webview')
   g.at='https://archiveofourown.org/works/654';g.executeJavaScript=async()=>[{url:g.at,title:'月下书',author:'甲'}]
   g['dom-ready']()
   await b('选中当前作品').onclick();await new Promise(r=>setImmediate(r))
   b('整理已选').onclick()
   const find=k=>m.contentEl.all().find(n=>n['aria-label']===k)
   for(const [k,value] of [['所属原作','w'],['连载状态','连载中']]){const n=find(k);n.value=value;n.onchange()}
   const anon=find('创作者');anon.value='';anon.oninput()
   await b('存入并继续浏览').onclick()
   ok(v.data.works[0].items[0]?.author==='','AO3 允许匿名存入，用户清空作者后不恢复署名')
   ok(!m.closed&&!g.removed&&v.data.works[0].items[0]?.serial==='连载中'&&!!b('整理已选 · 0')&&!b('选这一页').disabled,'存入并继续浏览保持同一个网页，清空选择，保存进度')
   m.close()
 }
 {
   const w={...work,items:['X','B站','小红书','老福特','AO3','X'].map((platform,i)=>({id:String(i),title:'书'+i,platform,author:'甲',category:i===0?'视频':'图片',cover:['shared.jpg','shared.jpg','old.png',work.cover,'', 'local-123.webp'][i]}))}
   const categories=api.fanCategories(w,new Map())
   categories.byPlatform('X')
   ok(categories.visible().length===2&&categories.stats().join(',')==='2,1,1,0','平台筛选和分类计数联动')
   categories.select('图片');categories.search('书5');categories.selectAll()
   ok(categories.marked.size===1&&categories.marked.has(w.items[5]),'平台、分类、搜索与可见项全选组合')
   categories.byCreator('X|甲');categories.byPlatform('AO3')
   ok(!categories.creator&&!categories.marked.size,'切换平台清除无效作者和勾选')
   const d={works:[w],removed:[{parent:w.id,ids:['2']}]}
   ok(api.xsCoverChoices(d,w.id).map(a=>a.cover).join(',')==='shared.jpg,local-123.webp','从二创挑图去重，排除已删除、沿用原作和缺图项')
   ok(!code.includes('网上找封面')&&!code.includes('xsPosterGet')&&!code.includes('api.bgm.tv/search/subject/')&&code.includes('api.bgm.tv/v0/search/subjects?limit=8'),'短喵按需搜索，Bangumi 只接入分类检索 v0')
   for(const n of [1,2,3,4,5,6,17,200]){
     const pos=2
     const visible=Array.from({length:n},(_,i)=>api.xsDeckPose(i,pos,n)).filter(o=>o.opacity>0)
     ok(visible.length===Math.min(n,5)&&new Set(visible.map(o=>o.y)).size===visible.length,'交叠窗口位置不重合，共 '+n+' 张')
   }
 }
 const evidence={source:'自编合成数据，内存界面与模拟 X 接口。没有发出网络请求。',passed:results.length,results}
 fs.writeFileSync('checks.json',JSON.stringify(evidence,null,2))
 console.log(results.length+' checks passed')
}
main().catch(e=>{console.error(e);process.exitCode=1})
