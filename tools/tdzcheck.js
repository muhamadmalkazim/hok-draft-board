/* Top-level let/const kepake SEBELUM baris deklarasinya jalan (TDZ).

   Ini kejadian waktu modul Draft Pool ditempel di BAWAH blok boot: boot
   manggil setView() -> poolRender(), dan poolRender nyentuh `let poolSheet`
   yang deklarasinya masih di bawah. Hasilnya "Cannot access 'poolSheet'
   before initialization" — seluruh script mati di situ, dan halaman nongol
   kosong tanpa satu pun gate ngeluh.

   scopecheck.js nggak bisa nangkep ini: namanya MEMANG nyambung ke sebuah
   deklarasi, jadi resolusinya sah. Yang salah urutannya, bukan ruang
   lingkupnya.

   Cara kerjanya: jalanin program dari atas. Tiap panggilan fungsi yang
   kejadian langsung di tingkat atas (bukan di dalem callback, bukan di dalem
   fungsi lain yang belum dipanggil) ditelusuri sampe dalem, terus dicek —
   ada nggak nama let/const tingkat atas yang dia sentuh tapi deklarasinya
   masih di bawah posisi panggilan itu. Kalo ada, build ditolak.

   Yang SENGAJA nggak diitung: badan setTimeout/Promise/addEventListener dan
   semua function expression yang cuma disimpen, karena itu jalannya nanti —
   waktu semua deklarasi udah kelewat. Itu pola yang sah dan dipake di mana-
   mana di app ini. */
const fs=require("fs"), acorn=require("acorn"), walk=require("acorn-walk");
const file=process.argv[2];
const src=fs.readFileSync(file,"utf8");
const js=/\.js$/.test(file)?src
  :[...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join("\n;\n");
const ast=acorn.parse(js,{ecmaVersion:2022,sourceType:"script",locations:true,ranges:true});
const lineOf=i=>js.slice(0,i).split("\n").length;

/* ---- tingkat atas: let/const (posisinya) + function declaration (badannya) ---- */
const tdz=new Map();      /* nama -> start deklarasi */
const fns=new Map();      /* nama -> node fungsi */
for(const st of ast.body){
  if(st.type==="VariableDeclaration"&&st.kind!=="var"){
    for(const d of st.declarations)
      walk.full(d.id,n=>{ if(n.type==="Identifier") tdz.set(n.name,st.start); });
  }
  if(st.type==="FunctionDeclaration"&&st.id) fns.set(st.id.name,st);
}

/* nama tingkat atas yang disentuh fungsi ini, + fungsi lain yang dia panggil.
   Yang dibayangi parameter atau deklarasi lokal dibuang: itu nama lain. */
const memo=new Map();
function scan(fn){
  if(memo.has(fn)) return memo.get(fn);
  const out={reads:new Map(),calls:new Set()}; memo.set(fn,out);
  const shadow=new Set();
  (fn.params||[]).forEach(p=>walk.full(p,n=>{ if(n.type==="Identifier") shadow.add(n.name); }));
  walk.full(fn.body,n=>{
    if(n.type==="VariableDeclaration") n.declarations.forEach(d=>
      walk.full(d.id,x=>{ if(x.type==="Identifier") shadow.add(x.name); }));
    if(n.type==="FunctionDeclaration"&&n.id) shadow.add(n.id.name);
  });
  walk.full(fn.body,(n,_s,_a)=>{
    if(n.type==="Identifier"&&!shadow.has(n.name)){
      if(tdz.has(n.name)&&!out.reads.has(n.name)) out.reads.set(n.name,n);
    }
    if(n.type==="CallExpression"&&n.callee.type==="Identifier"
       &&!shadow.has(n.callee.name)&&fns.has(n.callee.name)) out.calls.add(n.callee.name);
  });
  return out;
}
/* semua nama tingkat atas yang kesentuh kalau fungsi ini dipanggil sekarang */
function reach(name,seen=new Set()){
  if(seen.has(name)) return [];
  seen.add(name);
  const fn=fns.get(name); if(!fn) return [];
  const s=scan(fn);
  let out=[...s.reads.entries()].map(([n,node])=>({name:n,node,via:name}));
  for(const c of s.calls) out=out.concat(reach(c,seen));
  return out;
}

/* ---- panggilan langsung di tingkat atas, dari atas ke bawah ---- */
const DEFER=new Set(["setTimeout","setInterval","requestAnimationFrame","queueMicrotask",
  "addEventListener","then","catch","finally"]);
const FNODE=new Set(["FunctionExpression","ArrowFunctionExpression","FunctionDeclaration"]);
/* jalan sendiri, biar badan fungsi yang cuma DISIMPEN bisa dilewatin: itu
   jalannya nanti, waktu semua deklarasi udah kelewat. acorn-walk.full nggak
   punya cara buat mangkas cabang. */
function eachSyncCall(node,hit){
  if(!node||typeof node.type!=="string") return;
  if(FNODE.has(node.type)) return;                 /* nanti, bukan sekarang */
  if(node.type==="CallExpression") hit(node);
  for(const k in node){
    if(k==="loc"||k==="range"||k==="start"||k==="end"||k==="type") continue;
    const v=node[k];
    if(Array.isArray(v)) v.forEach(c=>c&&typeof c.type==="string"&&eachSyncCall(c,hit));
    else if(v&&typeof v.type==="string") eachSyncCall(v,hit);
  }
}
const bad=[];
/* Rujukan LANGSUNG ke binding yang deklarasinya masih di bawah — nggak lewat
   panggilan fungsi sama sekali. Ini yang kelewat waktu `DRAG_HOST.pow={...}`
   ditaruh di modul yang jalan sebelum `const DRAG_HOST` dideklarasiin:
   seluruh script mati di baris itu, dan gate ini diem aja karena dia cuma
   ngikutin panggilan fungsi. */
function eachSyncRef(node,hit){
  if(!node||typeof node.type!=="string") return;
  if(FNODE.has(node.type)) return;                 /* badannya jalan nanti */
  if(node.type==="Identifier"){ hit(node); return; }
  if(node.type==="MemberExpression"&&!node.computed){ eachSyncRef(node.object,hit); return; }
  if(node.type==="Property"&&!node.computed){ eachSyncRef(node.value,hit); return; }
  for(const k in node){
    if(k==="loc"||k==="range"||k==="start"||k==="end"||k==="type") continue;
    const v=node[k];
    if(Array.isArray(v)) v.forEach(c=>c&&typeof c.type==="string"&&eachSyncRef(c,hit));
    else if(v&&typeof v.type==="string") eachSyncRef(v,hit);
  }
}
for(const st of ast.body){
  /* deklarasinya sendiri nggak diitung: `const A=1, B=A` itu sah */
  if(st.type!=="VariableDeclaration"&&st.type!=="FunctionDeclaration"){
    eachSyncRef(st,n=>{
      const decl=tdz.get(n.name);
      if(decl!==undefined&&decl>n.start)
        bad.push({call:"(langsung)",name:n.name,via:"(tingkat atas)",
          at:lineOf(n.start),declAt:lineOf(decl)});
    });
  }
  eachSyncCall(st,n=>{
    if(n.callee.type!=="Identifier") return;
    if(DEFER.has(n.callee.name)) return;
    if(!fns.has(n.callee.name)) return;
    for(const h of reach(n.callee.name)){
      const decl=tdz.get(h.name);
      if(decl>n.start) bad.push({call:n.callee.name,name:h.name,via:h.via,
        at:lineOf(n.start),declAt:lineOf(decl)});
    }
  });
}

if(bad.length){
  const seen=new Set();
  console.log("TDZ: let/const tingkat atas kepake sebelum deklarasinya jalan\n");
  for(const b of bad){
    const k=b.name+"@"+b.at; if(seen.has(k)) continue; seen.add(k);
    console.log(b.call==="(langsung)"
      ? `  baris ${b.at}: '${b.name}' kepake langsung, padahal deklarasinya baru di baris ${b.declAt}`
      : `  baris ${b.at}: ${b.call}() -> ${b.via}() nyentuh '${b.name}', `
        +`padahal deklarasinya baru di baris ${b.declAt}`);
  }
  console.log("\n  Pindahin deklarasinya ke ATAS panggilan itu.");
  process.exit(1);
}
console.log("tdzcheck ok ("+tdz.size+" binding tingkat atas dicek)");
