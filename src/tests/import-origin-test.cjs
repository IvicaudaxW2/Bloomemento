// Offline fixtures. Read the actual import paths without opening any site or vault.
const test=require('node:test')
const assert=require('node:assert/strict')
const {body}=require('../build/source-graph.cjs')
const modules=['legacy.js','collection-bin.js','categories.js','origin.js','original.js','medium-fields.js','likes-flow.js','browse.js']
const code=modules.map(body).join('\n')
const {commitLikes,deriveRows,xsSavePicks,xsBrowseRows}=new Function(
  'xsHost','xsHttps','xsZip','xsBuffer','xt','uid','bpCover',
  code+'\nreturn {commitLikes,deriveRows,xsSavePicks,xsBrowseRows}'
)({Modal:class{},Plugin:class{}},{},{},{Buffer},x=>x,require('node:crypto').randomUUID,()=>'')
const previous={id:'old',title:'旧收藏',rating:7,category:'小说',review:'旧点评'}
const fixture=()=>({version:1,works:[{id:'one',title:'月台以北',items:[structuredClone(previous)]}]})
const sample={title:'无题',category:'小说',serial:'连载中',work:'one',selected:true}
const codes=['fan','extra','official','','invalid',undefined]
const cases=()=>codes.map((origin,i)=>({...sample,url:'https://x.com/Example/status/'+(1000+i),origin}))
function verify(data){
  const [old,...saved]=JSON.parse(JSON.stringify(data)).works[0].items
  assert.deepEqual(old,previous)
  assert.deepEqual(saved.map(item=>item.origin??''),['fan','extra','official','','',''])
  for(const item of saved){
    assert.equal(item.category,'小说')
    assert.equal(item.serial,'连载中')
  }
}
test('X manual review keeps origin independent of media and ignores invalid labels',()=>{
  const data=fixture(),rows=cases()
  assert.equal(commitLikes(data,rows),6)
  assert.equal(commitLikes(data,[{...rows[0],origin:'official'}]),0)
  verify(data)
})
test('Browser review persists each origin through the actual collection write path',async()=>{
  const view={data:fixture(),ui:{ready:async()=>{}},applyData:async data=>{view.data=data}}
  const rows=cases().map((row,i)=>({...row,platform:'AO3',url:'https://archiveofourown.org/works/'+(3000+i)}))
  await xsSavePicks(view,rows,()=>true)
  verify(view.data)
})
test('Candidate detection never guesses origin from titles or accepts a page-provided origin',()=>{
  const title='官方番外 第五章',origin='official'
  const {rows}=deriveRows([{title,origin,url:'https://x.com/Example/status/998'}],fixture())
  const picks=xsBrowseRows('AO3',[{title,origin,url:'https://archiveofourown.org/works/998'}])
  assert.equal(rows.length,1)
  assert.equal(picks.length,1)
  for(const item of [rows[0],picks[0]])assert.equal(item.origin??'','')
})
