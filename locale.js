import { xsHost } from './imports.js'
import { xsCoreLocales } from './languages.js'
import { xsStrings } from './locale-data.js'
// Locale codes aligned with Obsidian translations (Obsidian team, https://github.com/obsidianmd/obsidian-translations).
// Native labels only: never translate stored field values, pasted text, URLs, external pages, titles or reviews.
let xsLanguage='auto',xsLang='zh'
const xsLanguageNames={zh:'简体中文','zh-TW':'繁體中文',en:'English',ja:'日本語',ko:'한국어'}
function xsSetLanguage(value){
 xsLanguage=Object.hasOwn(xsLanguageNames,value)?value:'auto'
 let raw=xsLanguage
 if(raw==='auto'){
  let detected=''
  try{detected=xsHost.getLanguage?.()||activeDocument.documentElement.lang||navigator.language}catch{ /* Fall back to the default language. */ }
  raw=(detected||'en').replace('_','-')
 }
 const lower=raw.toLowerCase(),base=lower.split('-')[0]
 const exact=Object.keys(xsLanguageNames).find(s=>s.toLowerCase()===lower)
 xsLang=exact||(/^zh-(tw|hk|mo|hant)/.test(lower)?'zh-TW':Object.hasOwn(xsLanguageNames,base)?base:base==='tl'?'fil':['nb','nn'].includes(base)?'no':'en')
 return xsLang
}
function xt(message){
 if(xsLang==='zh'||typeof message!=='string')return message
 const key=message.trim(),chosen=xsStrings[xsLang]
 const result=chosen&&Object.hasOwn(chosen,key)?chosen[key]:Object.hasOwn(xsStrings.en,key)?xsStrings.en[key]:null
 if(result===null||!key)return message
 return message.slice(0,message.indexOf(key))+result+message.slice(message.indexOf(key)+key.length)
}
const xsCloudPlaceholder='data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs='
function xsLocalRoot(host){if(!host?.setAttribute)return;host.setAttribute('lang',xsLang);host.setAttribute('dir',['ar','fa','he','ur'].includes(xsLang)?'rtl':'ltr');host.classList?.toggle('xs-wide-text',!['zh','zh-TW'].includes(xsLang))}

function xsUnits(n,key){
 // Label-first counts avoid guessing plural endings for translated nouns.
 if(Object.hasOwn(xsCoreLocales,xsLang)){
  const works=key.trim()==='部原作　·'
  const label=xt(works?'部原作':key.trim())
  return label+' '+n+(works?'　·　':'')
 }
 const word=xt(key)
 return n+(Number(n)===1?word.replace(/\b(works|items|fanworks|tickets)\b/,s=>s.slice(0,-1)):word)
}

export { xsCloudPlaceholder, xsLang, xsLanguage, xsLanguageNames, xsLocalRoot, xsSetLanguage, xsUnits, xt }
