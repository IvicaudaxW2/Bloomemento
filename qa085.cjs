// Synthetic regression tests. Microsoft Playwright https://github.com/microsoft/playwright (Apache-2.0)
const fs=require('fs'),{chromium}=require('playwright-core')
require('./layout-qa.cjs')
;(async()=>{
 const b=await chromium.launch()
 try{
  const p=await b.newPage({viewport:{width:1180,height:840}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.setContent(fs.readFileSync('layout-qa.html','utf8').replace('img-src data:','img-src data: blob:'))
  const proof=await p.evaluate(async()=>{
    const check=(v,m)=>{if(!v)throw Error(m)}
    flow.close();xsAllowed=true;if(!crypto.randomUUID)crypto.randomUUID=()=>String(Math.random())
    const signal=new AbortController().signal
    const w=(id,cover)=>({id,medium:'影视',title:'剧目'+id,items:[],cover,review:'旧点评'})
    const data={version:1,works:[w('A','exists'),w('B'),w('C'),w('D'),w('E')],removed:[{parent:null,ids:['D']}]}
    const calls=[],writes=[]
    const view={...testView,data,storePicture:async(id,x)=>{writes.push(x);return 'added'},async applyData(v){this.data=v}}
    const form=new XSCoverBatch(view);form.open()
    const canvas=document.createElement('canvas');canvas.width=110;canvas.height=160
    const bytes=await new Promise(r=>canvas.toBlob(r))
    xsCoverFetch=async(name,q)=>{
     calls.push(q)
     return {rows:Array.from({length:q==='剧目C'?2:1},(_,i)=>({source:name,url:'https://www.tvmaze.com/shows/'+i,title:q,bytes}))}
    }
    xsCoverPhoto=async x=>({bytes:x.bytes,ext:'png'})
    const q=s=>[...form.contentEl.querySelectorAll(s)]
    const btn=t=>q('button').find(x=>x.textContent.startsWith(t))
    await btn('开始搜索').onclick()
    check(calls.join(',')==='剧目B,剧目C,剧目E','skip')
    check(q('.sm-cover').length===4,'images')
    btn('选中唯一同名图').click()
    check(q('[aria-pressed=true]').length===2,'ambiguous')
    q('.sm-cover')[2].click()
    check(q('[aria-pressed=true]').length===3,'pick')
    view.data.works[4].cover='late'
    await btn('保存所选').onclick()
    check(view.data.works.map(x=>x.cover).join(',')==='exists,added,added,,late'&&writes.length===2,'save')
    check(xsCoverTerms({title:'BigSkywithMyFriend'})[0]==='Big Sky with My Friend','split')
    check(xsCoverTerms({title:'爱',aliases:['隐私']}).length===1,'privacy')
    check(xsCoverCatalog('TMDB',{results:[{id:7,media_type:'movie',title:'花',poster_path:'/flower.jpg'}]})[0].image.endsWith('/flower.jpg'),'tmdb')
    check(xsCoverPageMeta('<meta property="og:image" content="/x.jpg">',new URL('https://www.tvmaze.com/shows/1')).image==='https://www.tvmaze.com/x.jpg','og')
    for(const url of ['https://tvmaze.com.example.org','http://www.tvmaze.com','https://localhost','https://a@www.tvmaze.com']){
      let ok=false;try{xsCoverVerifiedLink(url)}catch{ok=true}check(ok,'origin')
    }
    const edit=new OriginalForm(view,null,view.data.works[0]);view.sourceFor=()=>canvas.toDataURL();edit.open()
    const search=edit.contentEl.querySelector('.sm-bar button');check(!!search,'search button')
    search.click();await new Promise(r=>setTimeout(r,60))
    check(!!edit.contentEl.querySelector('.sm-cover'),'single search')
    edit.contentEl.querySelector('.sm-cover').click();edit.close()
    check(view.data.works[0].cover==='exists','cancel-edit')
    return {calls,writes:writes.length,existing:true,trash:true,late:true,ambiguous:true,manual:true,tmdbFixture:true,ogFixture:true}
  })
  console.log(proof,errors)
  if(errors.length)throw Error('page')
 }finally{await b.close()}
})()

