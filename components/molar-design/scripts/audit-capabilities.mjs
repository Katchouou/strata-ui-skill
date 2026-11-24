import ts from 'typescript';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const config=ts.readConfigFile(join(root,'tsconfig.json'),ts.sys.readFile);
const parsed=ts.parseJsonConfigFileContent(config.config,ts.sys,root);
const program=ts.createProgram(parsed.fileNames,parsed.options);
const checker=program.getTypeChecker();
const entry=program.getSourceFile(join(root,'src/index.ts'));
const exports=checker.getExportsOfModule(checker.getSymbolAtLocation(entry));
function location(declaration){const source=declaration.getSourceFile();return{path:relative(root,source.fileName),line:source.getLineAndCharacterOfPosition(declaration.getStart()).line+1};}
const components=[];
for(const exported of exports){
 const symbol=exported.flags&ts.SymbolFlags.Alias?checker.getAliasedSymbol(exported):exported;
 const declaration=symbol.valueDeclaration;
 if(!declaration||!declaration.getSourceFile().fileName.includes('/src/components/'))continue;
 const signatures=checker.getTypeOfSymbolAtLocation(symbol,declaration).getCallSignatures();
 const propsSymbol=signatures[0]?.parameters[0];
 const props=propsSymbol?checker.getTypeOfSymbolAtLocation(propsSymbol,declaration):null;
 const ownProps=[]; const seen=new Set();
 const branches=props?(props.isUnion()?props.types:[props]):[];
 for(const branch of branches)for(const prop of checker.getPropertiesOfType(branch)){
  if(seen.has(prop.name))continue; seen.add(prop.name);
  const definitions=prop.declarations||[];
  const local=definitions.find(d=>d.getSourceFile().fileName.startsWith(join(root,'src/')));
  if(!local)continue;
  ownProps.push({name:prop.name,type:checker.typeToString(checker.getTypeOfSymbolAtLocation(prop,local)),optional:!!(prop.flags&ts.SymbolFlags.Optional),evidence:location(local)});
 }
 components.push({name:symbol.name,kind:symbol.name==='useFieldContext'?'hook':symbol.name==='toast'?'service':symbol.name==='TOOL_DRAG_TYPE'?'constant':'component',implementation:location(declaration),propsBranches:branches.map(t=>checker.typeToString(t)),customProps:ownProps});
}
const groups=[];
for(const module of [...new Set(components.map(c=>c.implementation.path.split('/')[2]))].sort()){
 const base='src/components/'+module;
 const files=program.getSourceFiles().filter(f=>f.fileName.startsWith(join(root,base))&&!f.isDeclarationFile);
 const implementations=files.map(f=>({path:relative(root,f.fileName),lines:f.text.split('\n').length}));
 const interfaces=files.filter(f=>f.fileName.endsWith('interface.ts')).flatMap(f=>f.statements.filter(s=>ts.isInterfaceDeclaration(s)||ts.isTypeAliasDeclaration(s)).map(s=>({name:s.name.text,evidence:location(s),declaration:s.getText(f)})));
 const docs=await readFile(join(root,base,'index.md'),'utf8');
 const styles=await readFile(join(root,base,module+'.css'),'utf8').catch(()=> '');
 groups.push({module,docs:base+'/index.md',docLines:docs.split('\n').length,implementations,interfaces,styleStates:[...new Set(styles.match(/\.(?:is-[\w-]+)|:(?:hover|focus(?:-within|-visible)?|active|disabled|checked)/g)||[])],components:components.filter(c=>c.implementation.path.startsWith(base+'/')).map(c=>c.name)});
}
const output=process.argv[2]||join(root,'references/audit/capabilities.json');
await mkdir(dirname(output),{recursive:true});
await writeFile(output,JSON.stringify({schemaVersion:1,method:'TypeScript compiler symbol and signature inspection; CSS selectors are observations, not approval or completeness verdicts',scope:'public runtime exports from src/components; icons and type-only exports excluded; native React props inherited separately',components,groups},null,2)+'\n');
console.log(JSON.stringify({output,publicRuntimeExports:components.length,groups:groups.length,customProps:components.reduce((n,c)=>n+c.customProps.length,0)}));
