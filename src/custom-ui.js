import { xsCustomList, xsCustomParse, xsCustomTemplate, xsCustomUrl } from './custom-links.js'
import { button, element, field, parse, picker } from './legacy.js'
import { xsWord } from './manage.js'
import { xt } from './locale.js'

// Imported files contain display settings, never executable templates or request rules.
// Edits stay in the form until the card and its platform are saved together.
function xsTemplateEditor(fan,tabs,link,data,onChange,hint){
 const say=xsWord,known=xsCustomList(data.platformTemplates)
 const tab=button(tabs,say('＋ 自定义','＋ Custom'),()=>open(true),'pf-tab pt-switch')
 const panel=element(fan,'section','pt-panel')
 const tools=element(panel,'div','pt-tools')
 const heading=element(tools,'strong','',say('平台模板','Platform template'))
 const list=element(tools,'select','pt-list')
 list.setAttribute('aria-label',say('切换模板','Switch template'))
 for(const t of known)element(list,'option','',t.name).value=t.domain
 element(list,'option','',say('＋ 新建模板','＋ New template')).value=''
 list.value=''
 list.hidden=!known.length
 heading.hidden=!!known.length
 const error=text=>{msg.textContent=text;return false}
 const bad=()=>error(say('模板无效。请导入本插件导出的 JSON 文件。','Choose a valid JSON template exported by this plugin.'))
 const conflict=()=>error(say('名称或域名已被占用，请选择已有模板或更改填写内容。','Name or domain already in use. Choose an existing template or edit the fields.'))
 const wrong=()=>error(say('域名和原帖不一致，请检查链接。','Check the link. Its domain does not match this template.'))
 function existing(t){return known.find(i=>i.name.toLowerCase()===t.name.toLowerCase()||i.domain===t.domain)}
 function same(a,b){return a.domain===b.domain&&a.name===b.name&&a.category===b.category&&a.color===b.color}
 picker(tools,say('导入模板','Import'),'.json,application/json',async ([file])=>{
   if(!file||file.size>8192)return bad()
   let t
   try{
     const obj=JSON.parse((await file.text()).replace(/^\uFEFF/,''))
     if(!obj||Object.keys(obj).length!==4)return bad()
     t=xsCustomTemplate(obj)
   }catch{return bad()}
   if(!t)return bad()
   if(!panel.isConnected||panel.hidden||panel.closest('[inert]'))return
   if(link.value.trim()&&!xsCustomParse(link.value,[t]))return wrong()
   const prior=existing(t)
   if(prior&&!same(t,prior))return conflict()
   setForm(t,!!prior);refresh()
 })
 const out=button(tools,say('导出模板','Export'),()=>{
   const t=value()
   if(!t||!validate())return
   const a=panel.ownerDocument.createElement('a')
   a.href=URL.createObjectURL(new Blob([JSON.stringify(t,null,2)],{type:'application/json'}))
   a.download='Bloomemento-'+t.domain+'.json'
   a.click()
   panel.ownerDocument.defaultView.setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 },'xs-plain pt-export')
 const form=element(panel,'div','pt-form')
 const name=field(form,say('平台名','Name'),'pt-name','pixiv')
 name.maxLength=16
 const domain=field(form,say('网站域名','Domain'),'pt-domain','pixiv.net')
 domain.maxLength=253;domain.spellcheck=false
 const def=field(form,say('默认分类','Default format'),'pt-category','','select')
 for(const k of ['图片','小说','视频'])element(def,'option','',xt(k)).value=k
 const palette=element(form,'div','pt-palette')
 element(palette,'span','',say('卡片颜色','Card color'))
 const wells=element(palette,'div','pt-wells'),swatches=[]
 const defaults=['#396ca8','#396d62','#9d526a','#876038','#755893']
 for(const [i,tone] of defaults.entries()){
   const b=button(wells,'',()=>{color.value=tone;refresh()},'pt-dot')
   b.style.setProperty('--swatch',tone)
   b.setAttribute('aria-label',[say('蓝色','Blue'),say('绿色','Green'),say('玫红','Rose'),say('褐色','Brown'),say('紫色','Purple')][i])
   swatches.push(b)
 }
 const color=element(wells,'input','pt-tint')
 color.type='color';color.value=defaults[0];color.setAttribute('aria-label',say('自选颜色','Choose color'))
 const note=element(panel,'small','pt-note')
 const msg=element(panel,'div','pt-message')
 msg.setAttribute('role','alert')
 function value(){
   if(panel.hidden)return null
   return xsCustomTemplate({name:name.value,domain:domain.value,color:color.value,category:def.value})
 }
 let inferredDomain=''
 function setForm(t,stored=false){
   inferredDomain=t&&!t.name?t.domain:''
   list.value=stored?t.domain:''
   form.hidden=stored
   name.value=t?.name||'';domain.value=t?.domain||''
   def.value=t?.category||'图片';color.value=t?.color||defaults[0]
   note.textContent=stored?t.domain+' · '+xt(t.category):say('随作品一起保存。下次粘贴同站链接，自动套用。','Saved with the work. Matching links reuse this template.')
 }
 function sync(){
   msg.textContent=''
   tab.setAttribute('aria-pressed',String(!panel.hidden))
   out.disabled=!value()
   swatches.forEach((b,i)=>b.setAttribute('aria-pressed',String(color.value===defaults[i])))
 }
 function refresh(){sync();onChange()}
 function open(manual=false){
   if(parse(link.value)){
     hint.textContent=say('请先清空或替换内置平台的链接。','Clear the built-in platform link first.');link.focus();return
   }
   const entry=xsCustomUrl(link.value),prior=known.find(t=>t.domain===entry?.domain)
   panel.hidden=false
   if(prior)setForm(prior,true)
   else if(entry&&form.hidden)setForm(entry)
   else if(entry&&(!domain.value.trim()||domain.value===inferredDomain)){
      domain.value=inferredDomain=entry.domain
   }
   else if(manual&&!entry&&!name.value&&known.length)setForm(known[0],true)
   sync()
   if(manual){onChange();(form.hidden?list:name).focus()}
 }
 function validate(){
   if(panel.hidden)return true
   const t=value()
   if(!t){
     const validName=xsCustomTemplate({name:name.value,domain:'demo.example',color:defaults[0],category:'图片'})
     const focus=validName?domain:name
     focus.focus()
     return error(validName?say('请填外部平台的域名，例如 pixiv.net。','Enter a website domain such as pixiv.net.'):say('请用 1–16 个字为平台取名，避开内置平台名。','Use a unique platform name of 1–16 characters.'))
   }
   if(link.value.trim()&&!xsCustomParse(link.value,[t]))return wrong()
   const prior=existing(t)
   if(prior&&!same(t,prior))return conflict()
   return true
 }
 list.onchange=()=>{
   const t=known.find(t=>t.domain===list.value)
   if(link.value.trim()&&(!t||!xsCustomParse(link.value,[t]))){
     list.value=form.hidden?value()?.domain||'':''
     return wrong()
   }
   setForm(t,!!t);refresh()
   if(!t)name.focus()
 }
 domain.oninput=()=>{inferredDomain='';refresh()}
 name.oninput=color.oninput=def.onchange=refresh
 panel.hidden=true;setForm(null);sync()
 return {value,open,validate,get active(){return !panel.hidden},hide(){panel.hidden=true;sync()},
   get category(){return def.value},
   get host(){return xsCustomTemplate({name:'Preview',domain:domain.value,color:defaults[0],category:'图片'})?.domain||''},
   read(){return parse(link.value)||xsCustomParse(link.value,[value(),...known])},
   remember(prefs,t){
     const templates=xsCustomList(prefs.platformTemplates)
     if(!templates.some(t0=>same(t0,t))){
       if(templates.some(a=>a.name.toLowerCase()===t.name.toLowerCase()||a.domain===t.domain))throw Error('template conflict')
       prefs.platformTemplates=[...(prefs.platformTemplates||[]),t]
     }
   }}
}

export { xsTemplateEditor }
