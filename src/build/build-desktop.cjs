// TypeScript 5.9.3 (Microsoft, Apache-2.0) https://github.com/microsoft/TypeScript/tree/v5.9.3
const ts=require("typescript")
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const root=path.resolve(__dirname,'../..'),at=(...v)=>path.join(root,...v)
const readStyle=file=>fs.readFileSync(at('src','styles',file),'utf8')
const sources=['custom-links.js','public-http.js','public-meta.js','browser-read.js','custom-ui.js','local-files.js','official-tmdb.js','locale-data.js','locale.js','languages.js','pages.js','preferences.js','storage.js','manage.js','signature.js','origin.js','categories.js','collection-bin.js','authors.js','platforms.js','series.js','folder-drop.js','inline-score.js','drafts.js','medium-fields.js','medium.js','binding.js','fitting.js','memories.js','yearbook.js','journal.js','shelf.js','likes-flow.js','x-read.js','privacy.js','x-scroll.js','x-pick.js','cos.js','browse.js','lookup.js','browse-ui.js','import-nav.js','import-ui.js','deck.js','shortmew.js','cover-sources.js','cover-ui.js','original.js','album.js','desktop.js']
const styles=['local-files.css','base.css','petal.css','categories.css','remove.css','leads.css','import.css','catalog.css','album.css','import-nav.css','platforms.css','browse.css','deck.css','series.css','dock.css','inline-score.css','share-mew.css','cover-ui.css','language.css','theme.css','drafts.css','medium.css','yearbook.css','binding.css','fitting.css','journal.css','finishing.css']
const notice='/*\n'+fs.readFileSync(at('NOTICE'),'utf8').trim()+'\n*/\n'
const manifest={id:'xinshangshenghua',name:'Bloomemento',version:'1.0.3',minAppVersion:'1.6.0',description:'Collect fanfiction, art, edits and official extras across platforms. Group them by title, add ratings and notes, and share your favorites.',author:'心上生花',isDesktopOnly:true}
const source=notice+require('./source-graph.cjs').join(['imports.js','legacy.js',...sources])
if(!source.includes('const xsReleaseVersion='+JSON.stringify(manifest.version)))throw Error('Update imports.js to match manifest.version')
fs.mkdirSync(at('.build'),{recursive:true})
fs.writeFileSync(at('.build','entry.js'),source)
const compiled=ts.transpileModule(source,{fileName:'entry.js',reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:false,newLine:ts.NewLineKind.LineFeed}})
if(compiled.diagnostics?.length)throw Error(compiled.diagnostics.map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')).join('\n'))
const code=compiled.outputText
const sheet=[notice,readStyle('legacy.css'),...styles.map(readStyle)].join('\n')
new vm.Script(code,{filename:'main.js'})

fs.writeFileSync(at('main.js'),code)
fs.writeFileSync(at('styles.css'),sheet)
fs.writeFileSync(at('manifest.json'),JSON.stringify(manifest,null,2))
console.log('Bloomemento · 心上生花 '+manifest.version+' '+Buffer.byteLength(code)+' bytes')
