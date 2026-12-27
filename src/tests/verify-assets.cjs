// Local checks based on Obsidian's release instructions:
// https://docs.obsidian.md/plugins/releasing/submit-plugin
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(path.resolve(__dirname,'../..',name))
const info=JSON.parse(read('manifest.json'))
assert.equal(info.id,'xinshangshenghua')
assert.equal(info.isDesktopOnly,true)
assert.match(info.version,/^\d+\.\d+\.\d+$/)
assert.equal(info.version,JSON.parse(read('package.json')).version)
assert.equal(info.version,JSON.parse(read('package-lock.json')).version)
assert(read('main.js').toString().includes('xsReleaseVersion = "'+info.version+'"'))
assert(read('LICENSE').toString().includes('PolyForm Noncommercial License 1.0.0'))
assert.equal(JSON.parse(read('package.json')).license,'PolyForm-Noncommercial-1.0.0')
for(const line of read('NOTICE').toString().split(/\r?\n/).filter(s=>s.startsWith('Required Notice:'))){
 for(const file of ['main.js','styles.css'])assert(read(file).toString().includes(line))
}
for(const file of ['main.js','manifest.json','styles.css']){
 const bytes=read(file)
 assert(bytes.length>0&& !bytes.includes('sourceMappingURL='),file)
 console.log(crypto.createHash('sha256').update(bytes).digest('hex')+'  '+file)
}
