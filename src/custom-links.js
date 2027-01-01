import { address } from './legacy.js'

// Parsing is local. Template import never grants permission to fetch a URL.
function xsCustomAddress(value){
 if(!/^https:\/\/[^/?#:@\\%]+(?:[/?#]|$)/i.test(value)||value.length>4096||/[\s\\\p{Cc}\p{Cf}]/u.test(value))return null
 let u
 try{u=new URL(value)}catch{return null}
 if(u.protocol!=='https:'||u.port||u.username||u.password||u.href.length>4096||address(u.href))return null
 const domain=u.hostname.replace(/^www\./,'')
 // Do not guess parent domains or treat unrelated subdomains as interchangeable.
 if(domain.length>253||domain.startsWith('www.')||!domain.includes('.')||!/[a-z]$/.test(domain))return null
 if(domain.split('.').some(s=>!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s)))return null
 if(/(?:^|\.)(?:localhost|localdomain|local|internal|intranet|lan|home|corp|arpa|onion)$/.test(domain))return null
 return {url:u.href,domain}
}
const xsReservedSites=new Set([
 ...Object.getOwnPropertyNames(Object.prototype).map(k=>k.toLowerCase()),'prototype',
 'b站','哔哩哔哩','嗶哩嗶哩','bilibili','lofter','老福特','小红书','小紅書','xiaohongshu','rednote','xhs',
 'ao3','archiveofourown','x','twitter','推特','黑色错误','黑色錯誤','本地文件','本機檔案','localfile','其他','other','收藏','全部平台'
])
function xsCustomTemplate(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return null
 if(!['name','domain','color','category'].every(k=>Object.prototype.hasOwnProperty.call(raw,k)&&typeof raw[k]==='string'))return null
 if(/[\p{Cc}\p{Cf}]/u.test(raw.name+raw.domain))return null
 const name=raw.name.normalize('NFKC').trim().replace(/\s+/g,' ')
 if(!/^[\p{L}\p{N}][\p{L}\p{N}\p{M} ._+&-]{0,15}$/u.test(name)||xsReservedSites.has(name.replace(/\s+/g,'').toLowerCase()))return null
 if(!/^#[a-f\d]{6}$/i.test(raw.color)||!['视频','图片','小说'].includes(raw.category))return null
 const domain=raw.domain.trim()
 const resolved=xsCustomAddress(/^https:\/\//i.test(domain)?domain:'https://'+domain)
 if(!resolved)return null
 return {name,domain:resolved.domain,color:raw.color.toLowerCase(),category:raw.category}
}
function xsCustomList(input){
 const names=new Set(),domains=new Set(),result=[]
 if(Array.isArray(input))for(const raw of input){
  const item=xsCustomTemplate(raw)
  if(!item||domains.has(item.domain)||names.has(item.name.toLowerCase()))continue
  domains.add(item.domain);names.add(item.name.toLowerCase());result.push(item)
 }
 return result
}
function xsCustomUrl(text){
 if(typeof text!=='string')return null
 // Preserve literal punctuation in a full URL. Only extract a substring from share text.
 const standalone=text.trim()
 if(/^https?:\/\/\S+$/i.test(standalone)){
   const entry=xsCustomAddress(standalone)
   return entry?{...entry,title:'',author:''}:null
 }
 const m=text.match(/https?:\/\/[^\s<>"。，、！？；]+/i)
 if(!m)return null
 // A work's own brackets and apostrophes belong to its URL, even in a share message.
 const opening=text[m.index-1],closing={'(':')','（':'）','【':'】','[':']','{':'}','「':'」','《':'》','‘':'’','“':'”',"'":"'"}[opening]
 let raw=m[0].replace(/[。，、！？；.,!?;]+$/u,'')
 if(closing&&raw.endsWith(closing))raw=raw.slice(0,-1)
 const entry=xsCustomAddress(raw)
 if(!entry)return null
 const lines=(text.slice(0,m.index-(closing?1:0))+'\n'+text.slice(m.index+m[0].length)).split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
 const by=/^(?:作者|博主|署名|创作者|author|by)\s*[:：]\s*(.+)$/i
 const head=/^(?:标题|篇名|作品名|title)\s*[:：]\s*(.+)$/i
 const title=lines.find(s=>head.test(s))?.match(head)?.[1]||lines.find(s=>!by.test(s)&&!/https?:\/\//i.test(s))||''
 const author=lines.find(s=>by.test(s))?.match(by)?.[1]||''
 return {...entry,title:title.trim().slice(0,90),author:author.trim().slice(0,180)}
}
function xsCustomParse(text,templates){
 const entry=xsCustomUrl(text)
 if(!entry)return null
 const customPlatform=xsCustomList(templates).find(item=>item.domain===entry.domain)
 return customPlatform?{...entry,customPlatform,platform:customPlatform.name}:null
}
export { xsCustomTemplate, xsCustomUrl, xsCustomParse, xsCustomList }
