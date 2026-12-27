import { xsWord } from './manage.js'
// Only explicit choices carry provenance. Never infer that a fan-written extra is official.
function xsOrigin(value){
 return value==='extra'||value==='official'||value==='fan'?value:''
}
function xsOriginLabel(value){
 switch(xsOrigin(value)){
  case 'extra': return xsWord('官方番外','Official extra')
  case 'official': return xsWord('官方内容','Official')
  case 'fan': return xsWord('同人创作','Fanwork')
  default: return ''
 }
}
function xsOriginChoices(){
 return [['',xsWord('未标注','Unmarked')],['fan',xsOriginLabel('fan')],['extra',xsOriginLabel('extra')],['official',xsWord('其他官方内容','Other official')]]
}
function xsHasOfficial(cards){
 return cards.some(p=>p.origin==='extra'||p.origin==='official')
}
export { xsOrigin, xsOriginLabel, xsOriginChoices, xsHasOfficial }
