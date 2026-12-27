import { xt } from './locale.js'
// Labels describe existing fields. The same optional edition field follows the selected medium.
// UX reference: Media DB, dsynkd, https://github.com/dsynkd/obsidian-media-db (no code reused).
const xsMediaForms=new Map([
 ['影视',['片名','编剧','原作作者 / 出品公司','季数或版本','如 第二季、导演剪辑版','主角','视频平台、网盘或本地目录']],
 ['小说',['书名','作者','出版社 / 连载平台','卷册或版本','如 第三卷、典藏版、ISBN','角色','阅读平台、书架位置或电子书路径']],
 ['漫画',['漫画名','原作 / 脚本','作画','卷数或话数','如 单行本第 5 卷、第 42 话','角色','漫画平台、书架位置或本地目录']],
 ['动画',['动画名','原作 / 原案','动画制作公司','季度或篇章','如 第二季、剧场版','角色','观看平台、网盘或本地目录']],
 ['游戏',['游戏名','开发商 / 制作团队','发行商','游玩平台或版本','如 PC、主机、移动端','角色','游戏库、安装位置或存档目录']],
 ['广播剧',['剧名','原著作者','制作组 / 出品方','季数或集数','如 第一季、第十二集','角色','收听平台、专辑或本地目录']]
])
function xsMediaForm(medium){
 const [title,writer,credit,edition,example,role,place]=xsMediaForms.get(medium)||['原作名','原作创作者','所属团队 / 机构','版本或补充信息','选填','角色','存放位置或访问方式']
 return {title,writer,credit,edition,example,role,place}
}
function xsCreditLine(w,d){
 const f=xsMediaForm(w.medium)
 return [w.medium&&xt(w.medium),d.writer&&xt(f.writer)+' '+d.writer,d.originalCredit&&xt(f.credit)+' '+d.originalCredit,w.edition&&xt(f.edition)+' '+w.edition].filter(Boolean).join(' · ')
}
export { xsMediaForm, xsCreditLine }
