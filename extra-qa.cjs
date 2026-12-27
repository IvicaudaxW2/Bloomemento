const {chromium}=require('playwright-core'),fs=require('fs')
require('./layout-qa.cjs')
;(async()=>{
const b=await chromium.launch()
try{
 const p=await b.newPage({viewport:{width:1070,height:820}})
 p.on('pageerror',e=>console.log(e.message))
 await p.setContent(fs.readFileSync('layout-qa.html','utf8'))
 await p.evaluate(()=>{
 flow.close()
 if(!crypto.randomUUID)crypto.randomUUID=()=>String(Math.random())
 xsSetLanguage('en')
 window.work={id:'story',title:'Moonlight',review:'Another look at the same sky.',rating:9,items:[{id:'one',title:'Waves',author:'Moon',category:'视频',platform:'X',url:'https://x.com/demo/status/123',review:'Great edit',rating:8}]}
 testView.data.works=[work]
 const root=document.createElement('main')
 root.style='height:100vh'
 document.body.append(root)
 window.s=shelfUI(root,testView.data,()=>'',async()=>{}, {view:testView,add(){},original(){},cloud(){},likes(){}})
 })
 for(const phase of ['home','work','add','original']){
 if(phase==='work')await p.evaluate(()=>s.reveal(work))
 if(phase==='add')await p.evaluate(()=>{window.m=new CardAdd(testView,work);m.open()})
 if(phase==='original')await p.evaluate(()=>{m.close();window.m=new OriginalForm(testView,null,work);m.open()})
 console.log(phase,await p.evaluate(()=>[...(document.querySelector('.modal')||document.body).innerText.split('\n'),...Array.from(document.querySelectorAll('input,textarea'),i=>i.placeholder)].filter(s=>/[\u4e00-\u9fff]/.test(s)).slice(0,40)))
 await p.evaluate(()=>Promise.all(document.getAnimations().filter(x=>x.effect.getTiming().iterations===1).map(x=>x.finish())))
 await p.screenshot({path:'screen-'+phase+'.png'})
 }
}finally{await b.close()}
})()
