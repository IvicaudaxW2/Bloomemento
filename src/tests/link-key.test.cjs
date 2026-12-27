// Synthetic URLs only. Exercise the same source bindings as a pasted link and a guest page.
const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {body}=require('../build/source-graph.cjs')
const src=['legacy.js','original.js','browse.js'].map(body).join('\n')
const {parse,key,xsDuplicate,xsWorkLink,xsVisibleWorks,xsBrowseRows}=new Function(
  'xsHost','xsHttps','xsZip','xsBuffer','likeKinds','bpCover',
  src+'\nreturn {parse,key,xsDuplicate,xsWorkLink,xsVisibleWorks,xsBrowseRows}'
)({Modal:class{},Plugin:class{}},{},{},{Buffer},['视频'],()=>'')
const base='https://www.bilibili.com',id='BV1ab411c7YY',other='BV1ab411c7ZZ'
const video=base+'/video/'+id,list=base+'/list/ml123?bvid='+id
const canonical=url=>xsWorkLink('B站',url)
test('A saved playlist entry matches a direct paste but not another video in the list',()=>{
  const saved={url:list},data={works:[{items:[saved]}]}
  assert.equal(xsDuplicate(data,null,list.replace(id,other)),false)
  assert.equal(xsDuplicate(data,null,parse('【柳叶渡口-哔哩哔哩】 '+video+'?share_source=demo').url),true)
  assert.equal(xsDuplicate(data,saved,video),false)
  assert.equal(key(video),'bili:/video/'+id+':1')
})
test('Localized video paths and numeric, ml or watch-later playlists agree across both entry points',()=>{
  for(const locale of ['en','zh-Hans','zh-Hant','zh-cn','zh-TW']){
    for(const path of ['list/watchlater?bvid='+id,'video/'+id+'/?p=1','list/ml321?bvid='+id,'list/123/?from=fav&bvid='+id]){
      const url='https://m.bilibili.com/'+locale+'/'+path
      assert.equal(canonical(url),video)
      assert.equal(key(url),key(video))
    }
  }
})
test('Only BV/av prefixes normalize case. The BV payload remains case sensitive',()=>{
  assert.equal(canonical(list.replace('BV','bv')),video)
  assert.equal(key(video.replace('BV','bV')),key(video))
  assert.notEqual(key(list.replace('YY','yy')),key(video))
  assert.equal(canonical(base+'/zh-CN/video/AV123?p=2'),base+'/video/av123?p=2')
})
test('Keep distinct parts even when selected via a serialized guest-page reader',()=>{
  const selected=list+'&p=2&share_source=demo'
  const guest=vm.runInNewContext('('+xsVisibleWorks.toString()+')',{
    URL,location:{href:selected}
  })
  const doc={querySelector:()=>null,querySelectorAll:()=>[]}
  const [detail]=guest(doc,'B站',true)
  assert.equal(canonical(detail.url),video+'?p=2')
  assert.equal(detail.url.includes('demo'),false)
  assert.notEqual(key(selected),key(list))
  assert.equal(key(selected),key(video+'?p=2'))
  const candidates=[video,list,detail.url,video+'?p=2',list.replace(id,other)]
  assert.deepEqual(xsBrowseRows('B站',candidates.map(url=>({url}))).map(row=>row.url),
    [video,video+'?p=2',video.replace(id,other)])
})
test('Do not silently treat an invalid video or ambiguous selection as a real part',()=>{
  for(const bad of [base+'/list/ml123',list+'x',list.replace(id,'BV1ab411c7_Y'),list+'&bvid='+other,
                    video+'/extra',video+'?p=0',list+'&p=-1',list+'&p=1&p=2',video+'?p=100000',
                    list.replace('www.bilibili.com','www.bilibili.com.invalid')]){
    assert.equal(canonical(bad),'',bad)
    assert.notEqual(key(bad),key(video),bad)
  }
})

test('Keep the displayed LOFTER illustration when it coincides with the destination art',()=>{
  const {xsFanArt,prepareMove}=new Function('xsHost','xsHttps','xsZip','xsBuffer','likeKinds','bpCover',
    src+'\n'+body('authors.js')+'\nreturn {xsFanArt,prepareMove}'
  )({Modal:class{},Plugin:class{}},{},{},{Buffer},['视频'],()=>'')
  const source={cover:'first.jpg'},dest={cover:'second.jpg'}
  const image={platform:'老福特',cover:'second.jpg'},plain={platform:'老福特',cover:'first.jpg'}
  prepareMove(source,image)
  prepareMove(source,plain)
  assert.equal(xsFanArt(dest,image),'second.jpg')
  assert.equal(xsFanArt(dest,plain),'')
  assert.equal(xsFanArt(dest,{platform:'老福特',cover:dest.cover}),'')
})
