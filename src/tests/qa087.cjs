// Standalone filesystem test. No network, user files, or installed Obsidian required.
// Uses Node's built-in fs, os, crypto, assert and path APIs: https://nodejs.org/api/
const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict')
const results=[]
function pass(test,label){assert.ok(test,label);results.push(label)}
async function rejects(test,label){await assert.rejects(test);results.push(label)}
async function main(){
 const code='const exports=module.exports={};\n'+await fs.readFile('main.js','utf8')
 const api=new Function('require','module',code+'\nreturn {xsInitStorage,xsContext,xsSnapshot,xsLoadSnapshot,xsRestoreShelf,xsMoveShelf,xsDaily,xsScanPictures,xsListBackups,xsPathLabel,xsSetConfig,xsNormalize,xsShelfPath,dossier,locations,xsDigest,xsWithShelf,xsSetLanguage,xt}')(n=>n==='obsidian'?{Plugin:class{},ItemView:class{},Modal:class{},Notice:class{}}:['https','electron','@electron/remote'].includes(n)?{}:require(n),{})
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'xin-collection-'))
 const file=rel=>path.join(root,...rel.split('/'))
 const a={getBasePath:()=>root,read:f=>fs.readFile(file(f),'utf8'),readBinary:f=>fs.readFile(file(f)),write:(f,v)=>fs.writeFile(file(f),v),mkdir:f=>fs.mkdir(file(f)),exists:async f=>{try{await fs.stat(file(f));return true}catch{return false}},list:async f=>({files:(await fs.readdir(file(f))).map(name=>f+'/'+name)})}
 const plugin=()=>({manifest:require('../../manifest.json'),app:{vault:{configDir:'.obsidian',adapter:a,getFiles:()=>[]},workspace:{getLeavesOfType:()=>[]}}})
 let pl=plugin()
 const {index,privatePics}=api.locations(pl)
 await fs.mkdir(file(privatePics),{recursive:true})
 const blob=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAF/gL+X2NDWQAAAABJRU5ErkJggg==','base64')
 const pic='local-test.png'
 await a.write(privatePics+'/'+pic,blob)
 const d={version:1,works:[{id:'one',title:'夏日 / été',review:'旅行',cover:pic,items:[{id:'p',title:'视频',cover:pic,author:'删除',review:'喜欢',rating:7,category:'视频',serial:'已完结'},{id:'r',title:'旧文',review:'旧点评'}],aliases:['海边'],leadAliases:[['花'],['月']],leads:['A','B']}],removed:[{parent:'one',ids:['r']}]}
 const initial=JSON.stringify(d)
 await a.write(index,initial)
 await api.xsInitStorage(pl)
 const list=()=>api.xsListBackups(a)
 pass(pl.xsReadyToWrite&&(await list()).length===1,'first version snapshot')
 pass(await a.read(index)===initial,'old file unchanged on load')
 pass(api.dossier(d.works[0]).aliases[0]==='海边','user aliases retained')
 pass(api.dossier({id:'royal'}).aliases.length===0,'no personal defaults')
 const old=await api.xsContext(pl)
 await api.xsDaily(old,initial);await api.xsDaily(old,initial)
 pass((await list()).length===2,'daily snapshot deduplicated')
 await api.xsInitStorage(pl)
 pass((await list()).length===2,'reopen does not repeat upgrade')
 const exportFile=await api.xsSnapshot(old,initial,'export')
 const exported=await a.read(exportFile.file),ready=await api.xsLoadSnapshot(pl,exported)
 pass(ready.images.size===1&&ready.data.works[0].items[0].rating===7,'portable export and shared image')
 pass(ready.data.removed.length===1&&ready.data.works[0].items[1].review==='旧点评','trash preserved')
 await rejects(()=>api.xsLoadSnapshot(pl,exported.replace('旅行','旅程')),'changed data rejected')
 const broken=JSON.parse(exported)
 broken.blobs[Object.keys(broken.blobs)[0]]='aQ=='
 await rejects(()=>api.xsLoadSnapshot(pl,JSON.stringify(broken)),'changed picture rejected')
 await rejects(()=>api.xsRestoreShelf(pl,ready,'stale'),'concurrent modification protected')
 await rejects(()=>api.xsMoveShelf(pl,'../private'),'unsafe relative folder rejected')
 await fs.mkdir(file('occupied'));await a.write('occupied/collection.json','keep')
 await rejects(()=>api.xsMoveShelf(pl,'occupied'),'destination collision refused')
 pass(await a.read('occupied/collection.json')==='keep','destination retained')
 const here=await api.xsMoveShelf(pl,'同人/收藏 🌿')
 pass(await a.read(index)===initial&&here==='同人/收藏 🌿/collection.json','migration preserves source')
 pl=plugin();await api.xsInitStorage(pl)
 const moved=await api.xsContext(pl)
 pass(moved.loc.index===here&&(await api.xsScanPictures(moved,moved.data)).assets.length===1,'reopen new directory with image')
 const partial=structuredClone(d)
 partial.works[0].cover='not-found.jpg';partial.works[0].items[0].cover='https://demo-100.cos.ap-test.myqcloud.com/demo.jpg'
 const check=await api.xsScanPictures(moved,partial)
 pass(check.missing.length===1&&check.remote.length===1,'offline separates missing and unchecked remote covers')
 await a.write(here,'invalid-json')
 await api.xsRestoreShelf(pl,ready,'invalid-json')
 const restored=await api.xsContext(pl),w=restored.data.works[0]
 pass(w.cover===w.items[0].cover&&w.review==='旅行'&&w.items[0].author==='删除','restore original, fanwork and shared photo')
 pass((await a.readBinary(restored.loc.privatePics+'/'+w.cover)).equals(blob),'restored cover byte identical')
 pass((await a.list('.xinshangshenghua-backups')).files.some(f=>f.includes('/damaged-')),'damaged previous file quarantined')
 const saved=(await list()).find(f=>f.includes('/upgrade-'))
 await api.xsRestoreShelf(pl,await api.xsLoadSnapshot(pl,await a.read(saved),true),restored.raw)
 pass((await api.xsContext(pl)).data.works[0].cover===w.cover,'repeat restore reuses verified image')
 pass((await list()).some(n=>n.includes('/restore-')),'restore creates rollback snapshot')
 await api.xsSetConfig(pl,{...pl.xsConfig,automatic:false})
 const nextVersion=pl.manifest.version.replace(/\d+$/,n=>String(Number(n)+1))
 await api.xsInitStorage(pl,nextVersion)
 pass((await list()).filter(n=>n.includes('/upgrade-')).length===2,'version backup independent of daily toggle')
 pass((await api.xsLoadSnapshot(pl,initial)).legacy,'old JSON import')
 await rejects(()=>api.xsLoadSnapshot(pl,'{"version":1234,"works":[]}'),'unsupported schema rejected')
 for(const [base,expected] of [['C:\\Demo','C:\\Demo\\收藏\\a.json'],['/Users/demo','/Users/demo/收藏/a.json'],['/home/demo','/home/demo/收藏/a.json']])pass(api.xsPathLabel(base,'收藏/a.json')===expected,'display path '+base)
 const badRecords=[
  [{parent:'one',ids:['r','r']}],
  [...d.removed,...d.removed],
  [{parent:'wrong',ids:['r']},...d.removed],
  [{parent:null,ids:['absent']}],
  [{parent:'one',ids:['absent']}],
  [{parent:'one',ids:[]}]
 ]
 const clean=await a.read(here)
 for(const removed of badRecords){
  await assert.rejects(api.xsLoadSnapshot(pl,JSON.stringify({...d,removed})),/trash/)
  await assert.rejects(api.xsRestoreShelf(pl,{...ready,data:{...d,removed}},clean),/trash/)
  pass(await a.read(here)===clean,'invalid history refused before replacing data')
 }
 pass((await api.xsLoadSnapshot(pl,JSON.stringify({...d,removed:[{parent:null,ids:['one']},...d.removed]}))).legacy,'deleted parent with child history remains valid')
 const count=async()=> (await a.list('Xinshang-Exports')).files.length
 const n=await count()
 const probe=async x=>{
   const ctx=await api.xsContext(x)
   return api.xsSnapshot(ctx,ctx.raw||JSON.stringify(ctx.data),'export')
 }
 await fs.rename(file(here),file(here+'.paused'))
 const lost=plugin();await api.xsInitStorage(lost)
 await assert.rejects(probe(lost),/missing-index/)
 await assert.rejects(probe(pl),/missing-index/)
 pass(await count()===n&&!lost.xsReadyToWrite,'missing active file blocks export on restart and during use')
 await api.xsRestoreShelf(lost,ready,null)
 pass((await api.xsContext(lost)).data.works.length===1,'known backup restores missing active file')
 const config='.obsidian/plugins/xinshangshenghua/storage.json'
 const savedCfg=await a.read(config)
 for(const text of ['{}','{"folder":null}','{"folder":[]}','{"folder":" "}']){
  await a.write(config,text)
  const invalid=plugin();await api.xsInitStorage(invalid)
  await assert.rejects(probe(invalid),/config-unreadable/)
  pass(await count()===n&&!invalid.xsReadyToWrite,'invalid folder type or missing key cannot fall back')
 }
 await fs.rename(file(config),file(config+'.paused'))
 const gone=plugin();await api.xsInitStorage(gone)
 await assert.rejects(probe(gone),/config-unreadable/)
 pass(await count()===n&&!gone.xsReadyToWrite,'missing configuration after migration blocked on reboot')
 await fs.rename(file(config+'.paused'),file(config))
 await a.write(config,'{')
 const brokenCfg=plugin();await api.xsInitStorage(brokenCfg)
 await assert.rejects(probe(brokenCfg),/config-unreadable/)
 await assert.rejects(probe(lost),/config-unreadable/)
 await assert.rejects(api.xsRestoreShelf(brokenCfg,ready,null),/config-unreadable/)
 pass(await a.read(index)===initial&&await count()===n,'invalid config cannot read old shelf or export')
 await a.write(config,savedCfg)
 const recovered=plugin();await api.xsInitStorage(recovered)
 const ok=await probe(recovered)
 pass(ok.works===1&&ok.items===2&&ok.assets.length===1,'successful export shows totals including trash')
 const empty=plugin()
 empty.manifest.dir='.obsidian/plugins/empty'
 await api.xsInitStorage(empty)
 pass((await api.xsContext(empty)).data.works.length===0&&empty.xsReadyToWrite,'fresh empty vault remains usable')
 console.log(JSON.stringify({os:process.platform,checks:results.length,results},null,2))
}
main().catch(e=>{console.error(e);process.exitCode=1})
