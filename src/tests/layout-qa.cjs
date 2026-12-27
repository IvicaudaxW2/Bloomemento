// 仅供布局回归检查，使用插件本身的构造函数与样式，无真实账号、网络和持久化。
const fs=require('node:fs')
const code=fs.readFileSync('main.js','utf8'),styles=fs.readFileSync('styles.css','utf8')
const head=`<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:;"><style>
body{margin:0;font:14px 'Microsoft YaHei',sans-serif;background:#e8efe8}
*{box-sizing:border-box}
[hidden]{display:none!important}.frame{position:fixed;inset:0;display:grid;place-items:center;background:rgba(222,232,224,.8)}
.modal{position:relative;display:flex;flex-direction:column;background:#fff;box-shadow:0 12px 38px #24362825}
.modal-close-button{position:absolute;top:10px;right:12px;cursor:pointer}
input,select,button{font:inherit;border:1px solid #d5ded5;border-radius:8px;color:#294a41;min-height:32px;background:#fff}
button.mod-cta{background:#366857;color:white;border:0;padding:0 15px}
button{cursor:pointer}
${styles}</style><body><script>
const activeDocument=document;const module={exports:{}},exports=module.exports,require=n=>n==='node:crypto'?crypto:n==='obsidian'?ob:{}
HTMLElement.prototype.addClass=function(s){this.classList.add(s)}
HTMLElement.prototype.empty=function(){this.replaceChildren()}
const ob={TFile:class{},ItemView:class{},Plugin:class{},Notice:class{},Modal:class{
 constructor(app){this.app=app;this.frame=document.createElement('div');this.frame.className='frame';this.modalEl=document.createElement('main');this.modalEl.className='modal';this.frame.append(this.modalEl);this.contentEl=document.createElement('div');this.contentEl.className='modal-content';const b=document.createElement('div');b.className='modal-close-button';b.textContent='×';b.onclick=()=>this.close();this.modalEl.append(this.contentEl,b)}
 open(){document.body.append(this.frame);this.onOpen()}
 close(){this.onClose?.();this.frame.remove()}
}}
${code.replaceAll("</script","<\\/script")}
const testView={data:{version:1,works:[{id:'one',title:'月下书',items:[],review:''}]},ui:{ready:async()=>{},reveal(){}},applyData:async()=>{}}
const flow=new LikeFlow(testView);flow.open()
if(location.hash==='#dom'){
 flow.close()
 const sample=[
 ['B站','<div class="bili-video-card"><h3>初夏</h3><span class="bili-video-card__info--author">甲</span><a href="https://www.bilibili.com/list/ml123?bvid=BV1ab411c7YY&from=fav">播放</a></div>'],
 ['小红书','<section class="note-item"><a href="https://www.xiaohongshu.com/explore/1234567890abcdefabcdef12?xsec_token=example">打开</a><div class="footer"><div class="title">雨天</div></div><div class="author"><span class="name">乙</span></div></section>'],
 ['老福特','<article class="m-post"><a href="https://test.lofter.com/post/765daa_bbffe?incantation=example">打开</a><h2>秋意</h2><div class="author"><a>丙</a></div></article>'],
 ['AO3','<li class="work blurb"><h4 class="heading"><a href="https://archiveofourown.org/works/74654">冬夜</a><a rel="author">丁</a></h4></li>']]
 const report=[]
 for(const [i,[site,body]] of sample.entries()){
   const el=document.createElement('section');document.body.append(el)
   el.innerHTML=body+'<a style="display:none" href="https://archiveofourown.org/works/987">隐藏</a><a style="position:absolute;top:200vh" href="https://archiveofourown.org/works/654">视区外</a>'
   const found=xsBrowseRows(site,xsVisibleWorks(document,site,false))
   if(found.length!==1||found[0].title!==['初夏','雨天','秋意','冬夜'][i]||found[0].author!=='甲乙丙丁'[i])throw Error(site)
   report.push(site+'   '+found[0].title+'   '+found[0].author+'   '+found[0].category)
   el.remove()
 }
 const a=document.createElement('ul');document.body.append(a)
 a.innerHTML=Array.from({length:20},(_,i)=>'<li style="height:240px" class="work blurb"><h4 class="heading"><a href="https://archiveofourown.org/works/'+(300+i)+'">夜行 '+i+'</a> <a rel="author">佚名</a></h4><a href="https://archiveofourown.org/works/'+(300+i)+'/chapters/12">章节</a></li>').join('')
 const selected=xsBrowseRows('AO3',xsVisibleWorks(document,'AO3',false));a.remove()
 if(selected.length!==20||selected.some(x=>x.url.includes('/chapters/')))throw Error('AO3')
 report.push('AO3  20 篇 + 20 条章节链接 → '+selected.length+' 篇')
 const out=document.createElement('pre');out.style='font:18px/2.1 Microsoft YaHei;padding:28px;color:#245445';out.textContent=['四站可见链接测试通过 · 自编页面样本',...report].join('\\n');document.body.append(out)
}
if(location.hash==='#pick')flow.nav.other.children[1].click()
if(location.hash==='#edit'){
 const m=new BrowsePicks(testView,'AO3');m.open()
 const find=s=>Array.from(m.contentEl.querySelectorAll('button')).find(b=>b.textContent.startsWith(s))
 for(let i=1;i<=3;i++){
  m.contentEl.querySelector('input[type=url]').value='https://archiveofourown.org/works/'+(1230+i)
  find('选此链接').click()
 }
 find('整理已选').click()
}
</script></body></html>`
fs.writeFileSync('layout-qa.html',head)
