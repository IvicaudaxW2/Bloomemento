import { xsElectron, xsHttp, xsNodeCrypto } from './imports.js'
import { https } from './legacy.js'
import { thumbnail } from './likes-flow.js'
import { xt } from './locale.js'
import { xsAllowed, xsGuardConnection, xsNeedAccess } from './preferences.js'
// X Corp. OAuth 2.0 PKCE / Get Liked Posts / API pricing. API v2, 独立编写的桌面只读客户端。
// https://docs.x.com/fundamentals/authentication/oauth-2-0/user-access-token
// https://docs.x.com/x-api/users/get-liked-posts   https://docs.x.com/x-api/getting-started/pricing
// IETF RFC 8252 §7.3 https://www.rfc-editor.org/rfc/rfc8252#section-7.3
const xsCallback='http://127.0.0.1:49182/likes/callback'
const xsReadScopes='tweet.read users.read like.read'
function xsProof(client){
 if(!/^[a-zA-Z0-9_-]{8,160}$/.test(client))throw Error('client')
 const crypto=xsNodeCrypto,verifier=crypto.randomBytes(48).toString('base64url')
 const state=crypto.randomBytes(32).toString('hex')
 const params=new URLSearchParams({response_type:'code',client_id:client,redirect_uri:xsCallback,scope:xsReadScopes,state,
   code_challenge_method:'S256',code_challenge:crypto.createHash('sha256').update(verifier).digest('base64url')})
 return {verifier,state,url:'https://x.com/i/oauth2/authorize?'+params}
}
function xsReturn(req,state){
 if(req.method!=='GET'||req.headers.host!=='127.0.0.1:49182'||!req.url.startsWith('/likes/callback?'))return null
 const q=new URL(req.url,xsCallback).searchParams
 if(q.getAll('state').length!==1||q.get('state')!==state)return null
 const code=q.get('code')
 return !q.has('error')&&q.getAll('code').length===1&&code&&code.length<=2048?code:''
}
function xsAuthorize(proof,signal){
 xsNeedAccess()
 return new Promise((ok,fail)=>{
   signal.throwIfAborted()
   let ended=false
   const server=xsHttp.createServer({maxHeaderSize:8192},(req,res)=>{
     const code=xsReturn(req,proof.state)
     res.setHeader('Cache-Control','no-store')
     res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'")
     res.setHeader('Referrer-Policy','no-referrer')
     res.setHeader('Content-Type','text/plain; charset=utf-8')
     if(ended||code===null){res.statusCode=400;res.end(xt('请求无效，请回到 Obsidian。'));return}
     res.end(code?xt('请回到心上生花查看读取进度，可以关闭此页面。'):xt('未授权，可以关闭此页面。'))
     end(code,'denied')
   })
   const stop=()=>end(null,'cancel')
   const timer=window.setTimeout(()=>end(null,'timeout'),120000)
   function end(code,why){
     if(ended)return
     ended=true;window.clearTimeout(timer);signal.removeEventListener('abort',stop)
     server.close();server.closeIdleConnections?.()
     if(code)ok(code);else fail(Error(why))
   }
   server.timeout=6000;server.keepAliveTimeout=500
   signal.addEventListener('abort',stop,{once:true})
   server.on('error',()=>end(null,'port'))
   server.listen({port:49182,host:'127.0.0.1',exclusive:true},async()=>{
     if(ended||!xsAllowed){server.close();return}
     try{await xsElectron.shell.openExternal(proof.url)}catch{end(null,'browser')}
   })
 })
}
// HTTPS 固定域名与路径，无跳转、无浏览器会话，不将响应或请求写入日志。
function xsRequest(path,params,token,signal){
 xsNeedAccess()
 const exchange=path==='/2/oauth2/token'
 if(!exchange&&path!=='/2/users/me'&&!/^\/2\/users\/\d{1,22}\/liked_tweets$/.test(path))throw Error('endpoint')
 const body=new URLSearchParams(params).toString()
 const headers=exchange?{'Content-Type':'application/x-www-form-urlencoded'}:{Authorization:'Bearer '+token}
 return new Promise((ok,fail)=>{
  const req=https.request({hostname:'api.x.com',method:exchange?'POST':'GET',path:path+(!exchange&&body?'?'+body:''),headers,signal,timeout:15000},res=>{
   res.on('error',()=>fail(Error('network')))
   if(res.statusCode!==200){res.destroy();fail(Error('http'+res.statusCode));return}
   const chunks=[];let n=0
   res.on('data',b=>{if((n+=b.length)>4194304){res.destroy();fail(Error('size'))}else chunks.push(b)})
   res.on('end',()=>{try{ok(JSON.parse(Buffer.concat(chunks).toString('utf8')))}catch{fail(Error('format'))}})
  })
  xsGuardConnection(req);req.on('timeout',()=>req.destroy(Error('timeout')))
  req.on('error',()=>fail(Error('network')))
  req.end(exchange?body:undefined)
 })
}
function xsPage(page){
 const authors=new Map((page.includes?.users||[]).map(u=>[u.id,u.username]))
 const media=new Map((page.includes?.media||[]).map(m=>[m.media_key,m]))
 const out=[]
 if(!Array.isArray(page.data)&&page.meta?.result_count!==0)throw Error('format')
 for(const p of page.data||[]){
   if(typeof p.id!=='string'||!/^\d{1,22}$/.test(p.id))continue
   const handle=authors.get(p.author_id)
   const user=typeof handle==='string'&&/^\w{1,15}$/.test(handle)?handle:'i'
   const m=media.get(p.attachments?.media_keys?.[0])
   out.push({url:'https://x.com/'+user+'/status/'+p.id,body:String(p.text||'').slice(0,3200),
    type:m?.type==='photo'?'图片':['video','animated_gif'].includes(m?.type)?'视频':'',media:thumbnail(m?.preview_image_url||m?.url)})
 }
 return out
}
async function xsReadOnline(client,goal,signal,progress,authorize=xsAuthorize,request=xsRequest){
 if(![10,50,100,200].includes(goal))throw Error('limit')
 const proof=xsProof(client)
 const code=await authorize(proof,signal)
 signal.throwIfAborted()
 const auth=await request('/2/oauth2/token',{grant_type:'authorization_code',code,code_verifier:proof.verifier,client_id:client,redirect_uri:xsCallback},null,signal)
 const scopes=String(auth.scope||'').trim().split(/\s+/)
 if(!auth.access_token||auth.refresh_token||scopes.some(x=>!xsReadScopes.split(' ').includes(x))||
    !xsReadScopes.split(' ').every(s=>scopes.includes(s)))throw Error('scope')
 const read=(path,params)=>{signal.throwIfAborted();return request(path,params,auth.access_token,signal)}
 const me=await read('/2/users/me',{})
 const id=me.data?.id
 if(typeof id!=='string'||!/^\d{1,22}$/.test(id))throw Error('account')
 const raw=[],seen=new Set()
 let cursor='',remaining=goal,warning=''
 // 以请求数和请求条数同时限额，遇到部分结果或限流不重试。
 for(let i=0;i<Math.ceil(goal/100)&&remaining>0;i++){
   const size=Math.min(remaining,100)
   progress(xt('正在读取第 ')+(i+1)+xt(' 页，最多 ')+goal+xt(' 条…'))
   let page
   try{
    page=await read('/2/users/'+id+'/liked_tweets',{max_results:String(size),expansions:'author_id,attachments.media_keys',
     'tweet.fields':'author_id,attachments','user.fields':'username','media.fields':'url,preview_image_url,type',...(cursor?{pagination_token:cursor}:{})})
    raw.push(...xsPage(page).slice(0,size))
   }catch(e){if(signal.aborted||!raw.length)throw e;warning=xt('后续读取中断，仅显示已有结果');break}
   remaining-=size
   if(page.errors?.length)warning=xt('部分作者或媒体可能缺失')
   cursor=page.meta?.next_token
   if(!cursor||typeof cursor!=='string'||cursor.length>2048||seen.has(cursor))break
   seen.add(cursor)
 }
 return {raw,warning}
}

export { xsCallback, xsReadOnline }
