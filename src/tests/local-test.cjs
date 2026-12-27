// Real files in a temporary directory, fake OS handler. No shell is launched.
const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path')
const assert=require('node:assert/strict')
const calls=[]
const electron={shell:{openPath:async p=>{calls.push(p);return ''}}}
let raw=JSON.stringify({works:[]})
const storage=new Map()
const app={vault:{adapter:{read:async()=>raw}},saveLocalStorage:(k,v)=>v===null?storage.delete(k):storage.set(k,v),loadLocalStorage:k=>storage.get(k)}
const tag=()=>({files:[],setAttribute(){},click(){}})
const api=new Function('xsFiles','xsNodePath','xsElectron','xt','uid','element','button',
 require('../build/source-graph.cjs').body('local-files.js')+'\nreturn {xsCheckFile,xsOpenFile,xsFileField}')(
 fs,path,electron,s=>s,require('node:crypto').randomUUID,root=>{const el=tag();(root.children??=[]).push(el);return el},tag)
async function test(){
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'bloomemento-test-'))
 const file=path.join(dir,'无声 01 #2.txt')
 try{
  await fs.writeFile(file,'test',{flag:'wx'})
  const real=await fs.realpath(file)
  assert.equal(await api.xsCheckFile(real),real)
  const card={},data={works:[{items:[card]}]}
  const pick=()=>{
   const parent={},field=api.xsFileField(parent,{app,loc:{index:"items"}},null,()=>{})
   const picker=parent.children[0].children[0]
   picker.files=[{path:real}];picker.onchange()
   return field
  }
  await assert.rejects(pick().save({},data,async()=>{throw Error('readonly')}),/readonly/)
  assert.equal(storage.size,0)
  const partial={};const committed={works:[{items:[partial]}]}
  await assert.rejects(pick().save(partial,committed,async()=>{raw=JSON.stringify(committed);throw Error('after-write')}),/local-uncertain/)
  assert.equal(storage.size,1)
  assert.equal(await api.xsOpenFile(app,JSON.parse(raw).works[0].items[0].localRef),'')
  storage.clear();calls.length=0
  raw='incomplete'
  await assert.rejects(pick().save({},data,async()=>{throw Error('readback')}),/local-uncertain/)
  assert.equal(storage.size,1)
  storage.clear()
  await pick().save(card,data,async()=>{})
  await assert.rejects(pick().validate(data,null),/linked/)
  assert.equal(storage.size,1)
  await assert.rejects(pick().save({},data,async()=>{}),/linked/)
  assert.equal(await api.xsOpenFile(app,card.localRef),'')
  assert.deepEqual(calls,[real])
  assert(await api.xsOpenFile({},card.localRef))
  assert(await api.xsOpenFile(app,real))
  assert(!JSON.stringify(data).includes(dir))
  await fs.unlink(file)
  assert(await api.xsOpenFile(app,card.localRef))
  assert.deepEqual(calls,[real])
  console.log('PASS real Unicode file, rollback, duplicate, offline device, moved file, fake OS handler')
 }finally{
  await fs.unlink(file).catch(e=>{if(e.code!=='ENOENT')throw e})
  await fs.rmdir(dir)
 }
}
test().catch(e=>{console.error(e);process.exitCode=1})
