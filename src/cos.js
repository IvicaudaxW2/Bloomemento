import { uid } from './desktop.js'
import { xsFiles, xsHttp, xsNet, xsNodePath, xsOs } from './imports.js'
import { format, https, Notice } from './legacy.js'
import { xt } from './locale.js'
import { xsAllowed, xsGuardConnection, xsNeedAccess } from './preferences.js'
// Molunerfinn / PicGo Server 2.4.1 https://picgo.github.io/PicGo-Doc/zh/guide/advance.html
// Tencent COS https://cloud.tencent.com/document/product/436/74373
// 密钥由 PicGo 管理。只检查当前服务、目标桶域名等非敏感设置，不打印配置、图库链接或错误响应。
// Keep URL validation independent of device consent so an offline restore can preserve links.
const xsTrustedImages=new Set()
function xsTencentHost(h){return /^[a-z0-9-]+-\d+\.cos\.[a-z\d-]+\.myqcloud\.com$/.test(h)}
function xsPicHost(h){
 return xsTencentHost(h)||/^(?:[a-z0-9][a-z0-9-]{0,62}\.(?:oss-[a-z0-9-]+\.aliyuncs\.com|upaiyun\.com|qiniucdn\.com)|pub-[a-z0-9-]+\.r2\.dev|raw\.githubusercontent\.com|i\.imgur\.com)$/.test(h)
}
function xsCanReadCloud(value){
 const url=cosURL(value)
 if(!url)return false
 const host=new URL(url).hostname
 return xsTencentHost(host)||xsTrustedImages.has(host)
}
function cosURL(raw,expected=''){
 try{
  const u=new URL(raw)
  if(!/^https?:$/.test(u.protocol)||u.username||u.password||u.port||u.search||u.hash||u.pathname==='/'||raw.length>1800)return ''
  if(!xsPicHost(u.hostname)||expected&&u.hostname!==expected)return ''
  if(!xsTencentHost(u.hostname)&&u.protocol!=='https:')return ''
  u.protocol='https:'
  return u.href
 }catch{return ''}
}
// 配置由本机用户直接确认。不会打开 PicGo 配置文件，不接收密钥。
function xsDirectory(value){
 const dir=String(value??'').trim().normalize('NFC')
 if(!dir)return ''
 if(dir.length>180||dir.split('/').some(s=>!s||s.startsWith('.')||s!==s.trim()||s.endsWith('.')||[...s].some(c=>c.charCodeAt(0)<32)||
   /[\\:<>"|?*]/.test(s)||/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(s)))throw Error('directory')
 return dir
}
function xsCloud(d){
 const host=String(d.cosHost||'').trim().toLowerCase()
 const port=Number(d.picPort)
 if(!Number.isInteger(port)||port<1024||port>65535||!cosURL('https://'+host+'/ping',host))throw Error('config')
 return {host,port}
}
function xsApproved(view,d){
 const prefs=xsCloud(d)
 if(!view.approvedCloud||prefs.host!==view.approvedCloud.host||prefs.port!==view.approvedCloud.port)throw Error('permission')
 return prefs
}
function picReady(port){
 if(!xsAllowed)return Promise.resolve(false)
 return new Promise(ok=>{
  const socket=xsNet.createConnection({host:'127.0.0.1',port})
  xsGuardConnection(socket)
  let done=false
  const finish=v=>{if(done)return;done=true;socket.destroy();ok(v)}
  socket.setTimeout(1100,()=>finish(false))
  socket.once('error',()=>finish(false))
  socket.once('connect',()=>finish(true))
 })
}
function sendPicGo(file,expected,port){
 xsNeedAccess()
 return new Promise((ok,fail)=>{
   const data=Buffer.from(JSON.stringify({list:[file]}))
   const req=xsHttp.request({host:'127.0.0.1',port,method:'POST',path:'/upload',
     headers:{'Content-Type':'application/json','Content-Length':data.length},timeout:35000},res=>{
     let raw=''
     res.setEncoding('utf8')
     res.on('data',part=>{raw+=part;if(raw.length>32768)res.destroy(Error('response'))})
     res.on('error',fail)
     res.on('end',()=>{
       try{
         const r=JSON.parse(raw)
         const link=cosURL(r?.result?.[0],expected)
         if(res.statusCode!==200||r.success!==true||r.result.length!==1||!link)throw Error('target')
         ok(link)
       }catch{fail(Error('upload'))}
     })
   })
   req.on('timeout',()=>req.destroy(Error('timeout')))
   xsGuardConnection(req);req.on('error',fail);req.end(data)
 })
}
function checkPic(link,bytes){
 xsNeedAccess()
 if(!xsCanReadCloud(link))throw Error('address')
 return new Promise((ok,fail)=>{
   const req=https.get(link,{timeout:12000},res=>{
     if(res.statusCode!==200){res.destroy();fail(Error('readback'));return}
     const chunks=[];let n=0
     res.on('data',chunk=>{n+=chunk.length;if(n>bytes.length)res.destroy(Error('mismatch'));else chunks.push(chunk)})
     res.on('error',fail)
     res.on('end',()=>Buffer.concat(chunks).equals(bytes)?ok(true):fail(Error('mismatch')))
   })
   xsGuardConnection(req);req.on('error',fail);req.on('timeout',()=>req.destroy(Error('timeout')))
 })
}
// Only remove the file created by this request. A scanner can briefly hold it on Windows.
async function xsPicCleanup(remove){
 for(let attempt=0;attempt<3;attempt++){
   try{await remove();return true}
   catch(e){
     if(e?.code==='ENOENT')return true
     if(attempt===2||!['EBUSY','EPERM','EACCES'].includes(e?.code))return false
     await new Promise(resolve=>window.setTimeout(resolve,80*(attempt+1)))
   }
 }
 return false
}
async function cloudPicture(photo,{host,port}){
 const os=xsOs,path=xsNodePath,fs=xsFiles
 const {bytes}=photo,ext=format(bytes)
 if(bytes.length>4194304)throw Error('size')
 if(!await picReady(port))throw Error('offline')
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'xsh-pic-'))
 let file
 try{
   const target=path.join(dir,uid()+'.'+ext)
   const handle=await fs.open(target,'wx',0o600)
   file=target
   try{await handle.writeFile(bytes)}finally{await handle.close()}
   const url=await sendPicGo(file,host,port)
   try{await checkPic(url,bytes)}catch{const e=Error('readback');e.candidate=url;throw e}
   return url
 }finally{
   const cleaned=!file||await xsPicCleanup(()=>fs.unlink(file))
   const empty=await xsPicCleanup(()=>fs.rmdir(dir))
   if(!cleaned||!empty)new Notice(xt('无法清理 PicGo 临时文件夹。请关闭占用图片的程序，再检查系统临时目录中的文件夹。')+' '+path.basename(dir),13000)
 }
}
function goodLocal(file){return typeof file==='string'&&/^[\w-]+\.(?:webp|jpg|png)$/.test(file)}
function locatePhoto(loc,file){
 if(!goodLocal(file))throw Error('cover')
 if(loc.paths?.has(file))return xsDirectory(loc.paths.get(file))+'/'+file
 return (file.startsWith('local-')||loc.hidden?.has(file)?loc.privatePics:loc.pics)+'/'+file
}
async function withCover(view,id,photo,settings){
 if(settings.useCos){
   try{return await cloudPicture(photo,xsApproved(view,settings))}
   catch(error){
     const key=await view.storePicture(id,photo,settings)
     if(error.candidate)(settings.waitingCos??={})[key]=error.candidate
     return key
   }
 }
 return view.storePicture(id,photo,settings)
}
async function savedImage(view,name){
 const bytes=Buffer.from(await view.app.vault.adapter.readBinary(locatePhoto(view.loc,name)))
 if(bytes.length>4194304)throw Error('size')
 return {bytes,ext:format(bytes)}
}
function cloudPlan(data){
 const arr=[]
 for(const w of data.works)for(const obj of [w,...w.items])if(goodLocal(obj.cover))arr.push(obj.cover)
 return [...new Set(arr)]
}
async function copyCovers(view,status,stopped,retry=false){
 const data=structuredClone(view.data)
 let n=0,errors=0
 const prefs=xsApproved(view,data)
 const local=cloudPlan(data)
 for(const name of local){
   if(stopped())break
   status('正在验证第 '+(n+errors+1)+' / '+local.length+' 张封面')
   try{
    const photo=await savedImage(view,name)
    let link=cosURL(data.waitingCos?.[name]||'',prefs.host)
    if(link){
     try{await checkPic(link,photo.bytes)}
     catch(e){
      if(!retry||stopped())throw e
      link=''
     }
    }
    if(!link)link=await cloudPicture(photo,xsApproved(view,data))
    for(const w of data.works)for(const obj of [w,...w.items])if(obj.cover===name)obj.cover=link
    if(data.waitingCos)delete data.waitingCos[name]
    n++
   }catch(e){if(e.candidate)(data.waitingCos??={})[name]=e.candidate;errors++}
 }
 return {data,n,errors}
}

export { cloudPlan, copyCovers, cosURL, goodLocal, locatePhoto, picReady, savedImage, withCover, xsCanReadCloud, xsCloud, xsDirectory, xsPicHost, xsTencentHost, xsTrustedImages }
