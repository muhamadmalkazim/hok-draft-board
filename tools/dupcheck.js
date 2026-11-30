/* Deklarasi top-level yang dobel. Dua `function renderX()` di satu scope:
   yang belakangan menang diam-diam, dan yang depan kelihatan masih ada
   waktu dibaca. */
const path=require("path");
/* node_modules bisa ada di sebelah gate ini (repo) atau di cwd (scratchpad) */
for(const d of [__dirname, path.join(__dirname,".."), process.cwd()]){
  const p=path.join(d,"node_modules");
  try{ if(require("fs").existsSync(p)&&!module.paths.includes(p)) module.paths.unshift(p); }catch(e){}
}
const fs=require("fs"), acorn=require("acorn");
const src=fs.readFileSync(process.argv[2],"utf8");
const js=/\.js$/.test(process.argv[2])?src
  :[...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join("\n;\n");
const ast=acorn.parse(js,{ecmaVersion:2022,sourceType:"script",locations:true});
const seen=new Map(), dup=[];
const note=(name,line)=>{ if(seen.has(name)) dup.push([name,seen.get(name),line]); else seen.set(name,line); };
ast.body.forEach(n=>{
  if(n.type==="FunctionDeclaration"&&n.id) note(n.id.name,n.loc.start.line);
  if(n.type==="VariableDeclaration") n.declarations.forEach(d=>{
    if(d.id.type==="Identifier") note(d.id.name,d.loc.start.line); });
  if(n.type==="ClassDeclaration"&&n.id) note(n.id.name,n.loc.start.line);
});
if(dup.length){
  console.log("DEKLARASI TOP-LEVEL DOBEL:");
  dup.forEach(([n,a,b])=>console.log("  "+n+" — baris "+a+" dan "+b));
  process.exit(1);
}
console.log("dup check: nggak ada deklarasi dobel");
