import { xsDns, xsHttps, xsNet, xsZip, xsBuffer } from './imports.js'
import { xsCustomUrl } from './custom-links.js'
import { xsGuardConnection, xsNeedAccess, xsPublicSites } from './preferences.js'

// Requests use Node's own TLS validation and the addresses selected in its lookup callback.
// Node.js maintainers: https://nodejs.org/api/dns.html#dnslookuphostname-options-callback
// IANA IPv4 Special-Purpose Address Registry, https://www.iana.org/assignments/iana-ipv4-special-registry/
const xsSiteAssets=new Map([
 ['pixiv.net',['embed.pixiv.net']],['youtube.com',['i.ytimg.com']],['youtu.be',['www.youtube.com','i.ytimg.com']],
 ['vimeo.com',['i.vimeocdn.com']],['flickr.com',['live.staticflickr.com']],
 ['deviantart.com',['backend.deviantart.com','images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com']],
 ['jjwxc.net',['i9-static.jjwxc.net','image.jjwxc.net','static.jjwxc.net','s1.jjwxc.net','s2.jjwxc.net']],
 ['missevan.com',['static.maoercdn.com','static.missevan.com']],
 ['taptap.cn',['img2-tc.tapimg.com','img.tapimg.com','img3.tapimg.com']],
 ['book.douban.com',['img1.doubanio.com','img2.doubanio.com','img3.doubanio.com','img9.doubanio.com']],
 ['acfun.cn',['tx-free-imgs.acfun.cn','imgs.aixifan.com','ali-imgs.acfun.cn','tx-imgs.acfun.cn','ks-imgs.acfun.cn']],
 ['zcool.com.cn',['img.zcool.cn']],['zhuanlan.zhihu.com',['pic1.zhimg.com','pic2.zhimg.com','pic3.zhimg.com','pic4.zhimg.com','picx.zhimg.com','picx1.zhimg.com','pica.zhimg.com']],['artstation.com',['cdna.artstation.com','cdnb.artstation.com']],
 ['behance.net',['mir-s3-cdn-cf.behance.net']],['unsplash.com',['images.unsplash.com']],
 ['medibang.com',['dthezntil550i.cloudfront.net']],['fanfiction.net',[]]
])
function xsPublicIP(ip,site,host){
 if(xsNet.isIP(ip)!==4)return false
 const [a,b,c]=ip.split('.').map(Number)
 if(a===0||a===10||a===127||a>=224||a===169&&b===254||a===100&&b>=64&&b<=127||
    a===172&&b>=16&&b<=31||a===192&&(b===168||b===0||b===88&&c===99)||
    a===198&&b===51&&c===100||a===203&&b===0&&c===113)return false
 // Some desktop DNS proxies use benchmark addresses. Only exact, built-in HTTPS destinations
 // may use these routes. A template, redirect or page cannot add a host to this list.
 if(a===198&&(b===18||b===19)){
   const assets=xsSiteAssets.get(site)
   return !!assets&&(host===site||host==='www.'+site||assets.includes(host))
 }
 return true
}
function xsPublicAddress(raw,site,kind){
 const entry=xsCustomUrl(raw)
 if(!entry||entry.url!==raw)return null
 const u=new URL(raw)
 if(u.hash||!['page','json','image'].includes(kind))return null
 if(entry.domain!==site&&!xsSiteAssets.get(site)?.includes(u.hostname))return null
 return u
}
function xsPublicRedirect(base,next,site,kind){
 const u=new URL(next,base)
 // Canonical www/trailing-slash redirects only. A login page or a different work is not a preview.
 if(u.pathname.replace(/\/$/,'')!==base.pathname.replace(/\/$/,'')||u.search!==base.search)throw Error('different work')
 if(!xsPublicAddress(u.href,site,kind)||u.hostname.replace(/^www\./,'')!==base.hostname.replace(/^www\./,''))throw Error('redirect')
 return u.href
}
function xsPublicRead(raw,site,kind,signal,depth=0){
 xsNeedAccess()
 if(!xsPublicSites.has(site))throw Error('permission')
 const u=xsPublicAddress(raw,site,kind)
 if(!u||depth>2||signal.aborted)throw Error('address')
 const media=kind==='image',limit=media?4194304:kind==='json'?262144:3145728
 const lookup=(name,opts,done)=>{
   xsDns.lookup(name,{family:4,all:true},(err,ips)=>{
     if(signal.aborted||!xsPublicSites.has(site)||err||!ips?.length||name!==u.hostname||!ips.every(x=>xsPublicIP(x.address,site,name)))return done(Error('unavailable address'))
     if(opts.all)done(null,ips)
     else done(null,ips[0].address,4)
   })
 }
 return new Promise((resolve,reject)=>{
   const headers={'User-Agent':'FolioArchivePreview/1.0','Accept-Encoding':'identity',
     Accept:media?'image/png,image/jpeg,image/webp':kind==='json'?'application/json':'text/html,application/xhtml+xml'}
   const req=xsHttps.get(u,{headers,signal,agent:false,family:4,lookup,timeout:8500,rejectUnauthorized:true},r=>{
     r.on('error',reject)
     try{
       if([301,302,303,307,308].includes(r.statusCode)&&r.headers.location){
         const url=xsPublicRedirect(u,r.headers.location,site,kind)
         r.destroy();resolve(xsPublicRead(url,site,kind,signal,depth+1));return
       }
       if(r.statusCode!==200)throw Error('HTTP '+r.statusCode)
       const type=r.headers['content-type']||''
       if(!(media?/^image\/(?:jpeg|png|webp|avif)\b/i:kind==='json'?/^(?:application|text)\/(?:[\w.-]+\+)?json\b/i:/^(?:text\/html|application\/xhtml\+xml)\b/i).test(type))throw Error('type')
       if(Number(r.headers['content-length'])>limit)throw Error('size')
       const enc=r.headers['content-encoding']||'identity'
       if(!['gzip','br','deflate','identity'].includes(enc))throw Error('compression')
       const stream=enc==='identity'?r:r.pipe(enc==='gzip'?xsZip.createGunzip():enc==='br'?xsZip.createBrotliDecompress():xsZip.createInflate())
       const chunks=[]
       let length=0,rawLength=0
       if(stream!==r)r.on('data',chunk=>{if((rawLength+=chunk.length)>limit)r.destroy(Error('size'))})
       stream.on('error',err=>{r.destroy();reject(err)})
       stream.on('data',chunk=>{
         if((length+=chunk.length)>limit){stream.destroy(Error('size'));r.destroy();return}
         chunks.push(chunk)
       })
       stream.on('end',()=>resolve({bytes:xsBuffer.Buffer.concat(chunks),type,url:u.href}))
     }catch(e){r.destroy();reject(e)}
   })
   req.on('error',reject)
   req.on('timeout',()=>req.destroy(Error('timeout')))
   xsGuardConnection(req)
 })
}
export { xsPublicAddress, xsPublicIP, xsPublicRead, xsPublicRedirect }
