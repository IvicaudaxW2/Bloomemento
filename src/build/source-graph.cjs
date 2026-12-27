// Join in fixed order so the desktop runtime and VM fixtures share the same bindings.
// TypeScript 5.9.3 compiler API, Microsoft (Apache-2.0) https://github.com/microsoft/TypeScript/tree/v5.9.3
const ts=require('typescript')
const fs=require('node:fs'),path=require('node:path')
function inspect(file){
 const raw=fs.readFileSync(path.join(__dirname,'..',file),'utf8')
 const tree=ts.createSourceFile(file,raw,ts.ScriptTarget.ES2022,true,ts.ScriptKind.JS)
 const imports=[],provides=new Set(),edits=[]
 for(const n of tree.statements){
  if(ts.isImportDeclaration(n)&&n.moduleSpecifier.text.startsWith('.')){
   const clause=n.importClause
   if(!clause||clause.name||!ts.isNamedImports(clause.namedBindings))throw Error(file+' needs a named import')
   for(const e of clause.namedBindings.elements){
    if(e.propertyName)throw Error('Shared bindings cannot have aliases in '+file)
    imports.push([n.moduleSpecifier.text.slice(2),e.name.text])
   }
  }else if(ts.isExportDeclaration(n)){
   if(n.moduleSpecifier||!ts.isNamedExports(n.exportClause))throw Error('Unexpected re-export in '+file)
   for(const e of n.exportClause.elements){
    if(e.propertyName)throw Error('Unexpected export alias in '+file)
    provides.add(e.name.text)
   }
  }else continue
  const start=n.getStart(tree)
  const end=n.end+(raw.slice(n.end,n.end+2)==='\r\n'?2:raw[n.end]==='\n'?1:0)
  edits.push([start,end])
 }
 let body=raw
 for(const [a,b] of edits.reverse())body=body.slice(0,a)+body.slice(b)
 return {body,provides,imports}
}
function join(files){
 const modules=new Map(files.map(file=>[file,inspect(file)]))
 for(const [file,{imports}] of modules)for(const [target,key] of imports){
  if(!modules.get(target)?.provides.has(key))throw Error(file+' imports missing '+key+' from '+target)
 }
 return files.map(f=>modules.get(f).body).join('\n')
}
module.exports={join,body:file=>inspect(file).body}
