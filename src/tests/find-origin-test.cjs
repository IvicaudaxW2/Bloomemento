const {test}=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs')
const {body}=require('../build/source-graph.cjs')
const fixture=()=>[{category:'图片',title:'番外！',platform:'X'},{category:'小说',title:'旅行',origin:'extra',platform:'AO3'},{category:'图片',title:'雨夜',origin:'fan',platform:'X'},{category:'图片',title:'海报',origin:'official',platform:'X'}]
const init=()=>{
 const full=['origin.js','authors.js','categories.js'].filter(f=>fs.existsSync('src/'+f)).map(f=>body(f)).join('\n')
 return Function('xsWord','norm','address','statusURL','dossier','simpleLabel','nameForms',full+'\nreturn {fanCategories,matchesLibrary}')(c=>c,x=>String(x||'').trim().replace(/\s+/g,' '),()=>null,()=>null,()=>({leads:[],leadAliases:[],aliases:[]}),x=>x,()=>[])
}
test('仅显示连载中，忽略已完结的旧追更标记，可与类型、作者、系列及搜索交叉筛选',()=>{
 const cards=fixture()
 Object.assign(cards[0],{serial:'已完结',following:true})
 Object.assign(cards[1],{serial:'连载中',author:'Nami',seriesId:'a'})
 Object.assign(cards[2],{serial:'连载中',author:'小满',seriesId:'b'})
 const m=init().fanCategories({items:cards},new Map())
 assert.equal(m.ongoing,false)
 assert.equal(m.ongoingCount(),2)
 m.selectAll();m.byOngoing(true)
 assert.deepEqual(m.stats(),[2,0,1,1])
 assert.deepEqual([...m.marked],cards.slice(1,3))
 m.select('小说');assert.deepEqual(m.visible(),[cards[1]])
 m.bySeries('b');assert.equal(m.ongoingCount(),0)
 m.select('');m.byCreator('X|小满');m.byPlatform('X')
 assert.deepEqual(m.visible(),[cards[2]])
 m.search('旅行');assert.equal(m.visible().length,0)
 m.search('雨夜');assert.equal(m.ongoingCount(),1)
 m.byOrigin('extra');assert.equal(m.visible().length,0)
 m.byOrigin('');m.byCreator('');m.bySeries('');m.byPlatform('');m.search('')
 m.byOngoing(false)
 assert.deepEqual(m.visible(),cards)
})
test('完结、取消状态和已移除的卡片不计入连载，保留旧收藏信息',()=>{
 const cards=fixture(),m=init().fanCategories({items:cards},new Map(),()=>cards.slice(0,3))
 Object.assign(cards[0],{rating:9,serial:'连载中',review:'想再看一遍'})
 cards[3].serial='连载中'
 cards[1].following=true
 m.byOngoing(true)
 assert.deepEqual(m.visible(),[cards[0]])
 cards[0].serial='已完结'
 assert.equal(m.ongoingCount(),0)
 cards[0].serial=''
 assert.deepEqual(m.visible(),[])
 assert.equal(cards[1].following,true)
 assert.equal(cards[0].rating,9)
 assert.equal(cards[0].review,'想再看一遍')
})
test('作品性质和媒体分类可交叉筛选，切换时不保留隐藏的勾选',()=>{
 const cards=fixture(),m=init().fanCategories({items:cards},new Map())
 m.selectAll()
 if(m.byOrigin)m.byOrigin('extra')
 assert.deepEqual(m.visible().map(p=>p.title),['旅行'])
 assert.deepEqual([...m.marked],[cards[1]])
 assert.deepEqual(m.stats(),[1,0,0,1])
 m.select('图片');assert.deepEqual(m.visible(),[])
 m.byOrigin('fan');assert.deepEqual(m.visible(),[cards[2]])
 m.byOrigin('official');assert.deepEqual(m.visible(),[cards[3]])
 m.byPlatform('AO3');assert.deepEqual(m.visible(),[])
})
test('不按旧卡的标题或平台推断官方身份',()=>{
 const cards=fixture(),m=init().fanCategories({items:cards},new Map())
 if(m.byOrigin)m.byOrigin('unknown')
 assert.deepEqual(m.visible(),[cards[0]])
 assert.deepEqual(cards,fixture())
 m.byOrigin('');assert.equal(m.visible().length,4)
})
test('在原作里凭官方番外标记能找到对应的卡，不能把同人混进来',()=>{
 const cards=fixture(),m=init().fanCategories({items:cards},new Map())
 m.search('官方番外');assert.deepEqual(m.visible(),[cards[1]])
 const {matchesLibrary}=init()
 assert.equal(matchesLibrary({title:'夏日'},cards,'官方番外'),true)
})
for(const term of ['小说','连载中','星星 海边']){
 test('首页与原作中的搜索命中同一张卡 · '+term,()=>{
  const {matchesLibrary,fanCategories}=init()
  const cards=[{title:'雨',author:'晴',category:'小说',serial:'连载中',summary:'星星\n海边'}, {title:'风',category:'视频'}]
  assert(matchesLibrary({title:'夏日'},cards,term))
  const m=fanCategories({items:cards},new Map());m.search(term)
  assert.deepEqual(m.visible(),[cards[0]])
 })
}

test('按自建系列名找回，只显示该原作下尚存的成员，改名后马上生效',()=>{
 const {matchesLibrary,fanCategories}=init()
 const cards=fixture()
 cards[0].seriesId=cards[1].seriesId='s'
 const w={title:'夏日',items:cards,series:[{id:'s',name:'来信 ＡＢＣ'}]}
 const model=fanCategories(w,new Map())
 assert.equal(matchesLibrary(w,cards,'来信 abc'),true)
 assert.equal(matchesLibrary(w,cards.slice(2),'来信'),false)
 assert.equal(matchesLibrary({...w,series:[{id:'s',name:'晚风'}]},cards,'来信'),false)
 model.search('来信 abc');assert.deepEqual(model.visible(),cards.slice(0,2))
 model.byOrigin('extra');assert.deepEqual(model.visible(),[cards[1]])
 w.series[0].name='月光'
 assert.deepEqual(model.visible(),[])
 model.search('月光');assert.deepEqual(model.visible(),[cards[1]])
 w.series=[];assert.deepEqual(model.visible(),[])
})

test('多条线索按同一卡片匹配，整句加双引号时须相邻',()=>{
 const {matchesLibrary,fanCategories}=init()
 const cards=[{title:'雨夜',author:'@初夏',summary:'借伞',review:'末班车',seriesId:'a'},{title:'初冬',author:'白露',summary:'雨夜 末班车'}]
 const w={title:'月台',items:cards,series:[{id:'a',name:'春日'}]}
 const m=fanCategories(w,new Map())
 for(const [query,expected] of [['雨夜 末班车',cards],['"雨夜 末班车"',[cards[1]]],['春日　@初夏 末班车',[cards[0]]],['白露 "雨夜 末班车"',[cards[1]]],['@初夏 "雨夜 末班车"',[]],['白露 “雨夜 末班车”',[cards[1]]],['白露 借伞',[]],['初冬 春日',[]]]){
  m.search(query);assert.deepEqual(m.visible(),expected)
  assert.equal(matchesLibrary(w,cards,query),!!expected.length)
 }
})
