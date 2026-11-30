/* Identifier yang nggak ada deklarasinya — bakal jadi ReferenceError pas jalan.

   Versi pertama gate ini ngumpulin semua nama yang dideklarasiin di mana aja
   jadi satu set, tanpa peduli scope. Akibatnya `const ok` di dalem glowMaps()
   bikin `ok` keitung "ada" waktu dipanggil di dalem simGlow() — padahal di
   sana dia nggak kejangkau, dan simGlow() ngelempar error tiap dipanggil.
   Grid Simulasi mati separo dan gate-nya bilang aman.

   Sekarang pake eslint-scope: pohon scope beneran, jadi referensi yang nggak
   nyambung ke deklarasi mana pun ketangkep persis kayak no-undef. */
const path=require("path");
/* node_modules bisa ada di sebelah gate ini (repo) atau di cwd (scratchpad) */
for(const d of [__dirname, path.join(__dirname,".."), process.cwd()]){
  const p=path.join(d,"node_modules");
  try{ if(require("fs").existsSync(p)&&!module.paths.includes(p)) module.paths.unshift(p); }catch(e){}
}
const fs=require("fs"), acorn=require("acorn"), eslintScope=require("eslint-scope");
const src=fs.readFileSync(process.argv[2],"utf8");
const js=/\.js$/.test(process.argv[2])?src
  :[...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join("\n;\n");
const ast=acorn.parse(js,{ecmaVersion:2022,sourceType:"script",locations:true,ranges:true});

const GLOBALS=new Set(["window","document","console","Math","JSON","Object","Array","String","Number","Boolean",
"Date","Set","Map","Promise","Error","TypeError","RegExp","Image","Blob","File","FileReader","URL","Infinity",
"NaN","undefined","setTimeout","clearTimeout","setInterval","clearInterval","localStorage","sessionStorage",
"navigator","location","history","matchMedia","requestAnimationFrame","structuredClone","addEventListener",
"removeEventListener","fetch","HTMLElement","Node","Event","CustomEvent","DOMParser","JSZip","indexedDB",
"IDBKeyRange","HOK_CONFIG","performance","crypto","devicePixelRatio","innerWidth","innerHeight","parseInt",
"parseFloat","isNaN","encodeURIComponent","decodeURIComponent","Symbol","Reflect","Proxy","WeakMap","WeakSet",
"Int8Array","Uint8Array","Float32Array","globalThis","alert","confirm","prompt","FormData","AbortController",
"TextEncoder","TextDecoder","btoa","atob","queueMicrotask","MutationObserver","ResizeObserver",
"getComputedStyle","scrollTo","open","close","print","self","top","parent","PointerEvent","MouseEvent",
"isFinite","BigInt","Function","eval","Uint8ClampedArray","Uint16Array","Uint32Array","Int16Array","Int32Array",
"Float64Array","ArrayBuffer","DataView","Headers","Request","Response","URLSearchParams","AbortSignal",
"TouchEvent","KeyboardEvent","OffscreenCanvas","createImageBitmap","ImageData","Intl","escape","unescape"]);

const sm=eslintScope.analyze(ast,{ecmaVersion:2022,sourceType:"script",nodejsScope:false});
const bad=new Map();
sm.globalScope.through.forEach(ref=>{
  const n=ref.identifier.name;
  if(GLOBALS.has(n)) return;
  if(!bad.has(n)) bad.set(n,ref.identifier.loc.start.line);
});
if(bad.size){
  console.log("IDENTIFIER NGGAK KEJANGKAU (bakal ReferenceError pas jalan):");
  [...bad].sort((a,b)=>a[1]-b[1]).forEach(([n,l])=>console.log("  baris",l,"->",n));
  process.exit(1);
}
console.log("scope check: semua identifier kejangkau");
