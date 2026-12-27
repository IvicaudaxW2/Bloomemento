const assert=require('node:assert/strict'),fs=require('node:fs')
const api=new Function('require','module','window','const exports=module.exports;'+fs.readFileSync('main.js','utf8')+'\nxsSetLanguage("zh");return {xsYearData,bmChronicle,bmSeason}')(n=>n==='obsidian'?{Plugin:class{},ItemView:class{},Notice:class{},Modal:class{}}:['electron','@electron/remote'].includes(n)?{}:require(n),{exports:{}},globalThis)
const p=(day,name='River',platform='X')=>({addedAt:'2026-'+day,author:name,platform,title:'One',id:day})
const calc=(a,b=[],removed=[])=>{
 const d={works:[{id:'a',title:'A',items:a},{id:'b',title:'B',items:b}],removed}
 const before=JSON.stringify(d),r=api.bmChronicle(api.xsYearData(d,2026))
 assert.equal(JSON.stringify(d),before);return r
}
const none=r=>assert.deepEqual([r.peak,r.streak,r.returning,r.allYear.length,r.across.length],[null,null,null,0,0])
none(calc([p('01-01'),p('01-01'),p('02-30')],[p('01-01')]))
none(calc([p('01-01'),p('01-08')]))
none(calc([p('01-01')],[p('12-01','River','AO3')]))
none(calc([p('01-01','Anonymous','AO3')],[p('12-01','Anonymous','AO3')]))
none(calc([p('01-01'),p('01-02')],[],[{parent:'a',ids:['01-02']}]))
assert.equal(calc([p('01-01'),p('01-03')],[p('01-01')]).across.length,1)
assert.equal(calc([p('01-01')],[p('01-01'),p('01-03')]).across.length,1)
const valid=calc([p('01-31'),p('02-01'),p('02-02'),p('12-02','@RIVER')],[p('02-16')])
assert.equal(valid.peak[0],1);assert.equal(valid.streak.length,3);assert.equal(valid.allYear.length,1);assert.equal(valid.across.length,1)
assert.equal(calc([p('01-01'),p('01-09')]).returning.gap,7)
assert.equal(calc([p('03-07'),p('03-08'),p('03-09')]).streak.length,3)
for(const [d,expect] of [['2026-12-14',null],['2026-12-15',2026],['2027-01-15',2026],['2027-01-16',null]])assert.equal(api.bmSeason(new Date(d+'T09:00:00')),expect)
console.log('PASS five statistics, batch dates, ties, DST, gap limits, trash, identity, anonymous, season, immutable inputs')
