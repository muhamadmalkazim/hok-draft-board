/* Lima fitur baru papan sekaligus: langkah, undo/redo, panah nempel,
   tulisan, duplikat + rapihin. Plus mastiin papan lama kebaca normal. */
import { JSDOM, VirtualConsole } from "jsdom";
import fs from "fs";
import "fake-indexeddb/auto";
function openDb(){ return new Promise((res,rej)=>{
  const r=indexedDB.open("hokdraft",1);
  r.onupgradeneeded=()=>{ const d=r.result;
    if(!d.objectStoreNames.contains("docs")) d.createObjectStore("docs");
    if(!d.objectStoreNames.contains("blobs")) d.createObjectStore("blobs"); };
  r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
function put(d,k,v){ return new Promise((res,rej)=>{
  const t=d.transaction("docs","readwrite"); t.objectStore("docs").put(v,k);
  t.oncomplete=res; t.onerror=()=>rej(t.error); }); }

/* papan format LAMA: tokens/strokes langsung di akar, nggak ada steps */
const db=await openDb();
await put(db,"boards/bLama",{id:"bLama",name:"Papan Lama",bg:null,at:1,
  strokes:[{c:"#f00",w:3,pts:[[0.1,0.1],[0.4,0.4]]}],
  tokens:[{id:"allain",s:"b",x:0.3,y:0.3},{id:"arke",s:"r",x:0.6,y:0.6,k:2}]});
db.close();

const errors=[];
const vc=new VirtualConsole();
vc.on("jsdomError",e=>errors.push("jsdomError: "+(e.message||e)));
vc.on("error",(...a)=>errors.push("console.error: "+a.join(" ")));
const html=fs.readFileSync("/home/claude/standalone/hok-draft.html","utf8")
  .replace(/<script src="https:\/\/[^"]+"><\/script>/g,"")
  .replace(/<link rel="stylesheet" href="https:\/\/[^"]+">/g,"")
  .replace(/anonKey:\s*"[^"]*"/,'anonKey: ""');
const mk=()=>new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url:"https://example.test/",
  virtualConsole:vc,
  beforeParse(w){
    w.indexedDB=globalThis.indexedDB; w.IDBKeyRange=globalThis.IDBKeyRange;
    w.matchMedia=q=>({matches:false,media:q,addEventListener(){},removeEventListener(){}});
    w.URL.createObjectURL=()=>"blob:stub"; w.URL.revokeObjectURL=()=>{};
    w.prompt=t=>w.__promptVal;
    w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(o,k)=>{
      if(k==="measureText") return ()=>({width:10});
      if(k==="createLinearGradient") return ()=>({addColorStop(){}});
      if(k==="canvas") return {width:800,height:500};
      return ()=>{};
    }});
    w.HTMLElement.prototype.setPointerCapture=function(){};
    w.HTMLElement.prototype.releasePointerCapture=function(){};
  }});
let dom=mk(); let w=dom.window;
await new Promise(r=>setTimeout(r,1300));
const $=id=>w.document.getElementById(id);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const click=el=>el&&el.dispatchEvent(new w.MouseEvent("click",{bubbles:true}));
const ok=(t,c)=>console.log((c?"ok  ":"BEDA"), t);

click($("tabBoard")); await wait(500);
w.eval('setBoard("bLama")'); await wait(400);

console.log("=== papan format lama ===");
console.log("jumlah langkah :",w.eval("curBoard.steps.length"),"(harus 1)");
console.log("token kebaca   :",w.eval("curBoard.tokens.length"),"| coretan:",w.eval("curBoard.strokes.length"));
console.log("ukuran kejaga  :",w.eval("curBoard.tokens[1].k"),"(harus 2)");
console.log("token dapet ID :",w.eval("curBoard.tokens.every(t=>typeof t.u===\'string\'&&t.u.length>3)"));
console.log("array nyambung :",w.eval("curBoard.tokens===curBoard.steps[0].tokens"),"(harus true)");
console.log("yang disimpen  :",w.eval("Object.keys(boardDoc(curBoard)).sort().join(',')"));

console.log("\n=== langkah ===");
w.eval("addStep(true)"); await wait(300);
console.log("duplikat -> langkah:",w.eval("curBoard.steps.length"),"| lagi di:",w.eval("curBoard.step+1"));
console.log("  token di langkah 2:",w.eval("curBoard.tokens.length"));
console.log("  ID token sama?    :",w.eval("curBoard.steps[0].tokens[0].u===curBoard.steps[1].tokens[0].u"));
w.eval("curBoard.tokens[0].x=0.9; saveBoard()"); await wait(200);
console.log("  geser di langkah 2, langkah 1 ikut?",
  w.eval("curBoard.steps[0].tokens[0].x")===0.9?"IKUT (salah)":"nggak (benar)");
w.eval("gotoStep(0)"); await wait(250);
console.log("  balik ke langkah 1, x:",w.eval("curBoard.tokens[0].x"),"(harus 0.3)");
console.log("  tombol langkah di layar:",[...$("stepBar").querySelectorAll(".stepn")].map(b=>b.textContent).join(" "));

console.log("\n=== undo / redo ===");
w.eval("gotoStep(1)"); await wait(200);
const x0=w.eval("curBoard.tokens[0].x");
w.eval("snapBoard(); curBoard.tokens[0].x=0.1; renderTokens(); saveBoard()"); await wait(200);
console.log("geser  :",x0,"->",w.eval("curBoard.tokens[0].x"));
click($("boardUndo")); await wait(300);
console.log("undo   :",w.eval("curBoard.tokens[0].x"),"(harus balik ke "+x0+")");
click($("boardRedo")); await wait(300);
console.log("redo   :",w.eval("curBoard.tokens[0].x"),"(harus 0.1 lagi)");
w.eval("delStep()"); await wait(300);
console.log("hapus langkah -> sisa:",w.eval("curBoard.steps.length"));
click($("boardUndo")); await wait(300);
console.log("undo hapus langkah -> sisa:",w.eval("curBoard.steps.length"),"(harus 2)");

console.log("\n=== panah ===");
w.eval("gotoStep(0)"); await wait(200);
w.eval(`
  const a=curBoard.tokens[0], b=curBoard.tokens[1];
  snapBoard();
  curBoard.arrows.push({from:{u:a.u},to:{u:b.u},c:"#ffd24d",w:4,d:false});
  curBoard.arrows.push({from:{u:a.u},to:{x:0.8,y:0.2},c:"#4d9bff",w:4,d:true});
  saveBoard();
`); await wait(200);
console.log("panah kesimpen:",w.eval("curBoard.arrows.length"));
console.log("ujung nempel  :",w.eval("JSON.stringify(arrowEnd(curBoard.arrows[0].from))"),
  "= posisi token 0:",w.eval("JSON.stringify([curBoard.tokens[0].x,curBoard.tokens[0].y])"));
w.eval("curBoard.tokens[0].x=0.05; curBoard.tokens[0].y=0.05; renderTokens()"); await wait(150);
console.log("token digeser -> ujung panah:",w.eval("JSON.stringify(arrowEnd(curBoard.arrows[0].from))"),"(harus ikut)");
console.log("hapus token -> panahnya:");
w.eval("setSel(['t0']); delSel()"); await wait(250);
console.log("  sisa panah:",w.eval("curBoard.arrows.length"),"(harus 0, dua-duanya nyantol ke token itu)");

console.log("\n=== tulisan ===");
w.__promptVal="LORD 2:00";
w.eval("addLabel()"); await wait(250);
console.log("tulisan:",w.eval("JSON.stringify(curBoard.labels.map(l=>l.t))"));
console.log("di DOM :",$("boardWrap").querySelectorAll(".blabel").length);
console.log("kepilih:",w.eval("JSON.stringify([...selToks])"));
console.log("panel  :",$("tokSizeName").textContent,"|",$("tokSizeVal").textContent);
click($("tokBigger")); await wait(200);
console.log("klik + -> ukuran tulisan:",w.eval("curBoard.labels[0].k"));

console.log("\n=== pilihan campuran + rapihin ===");
w.eval(`
  curBoard.tokens.push({id:"angela",u:uid(),s:"b",k:1,x:0.2,y:0.9});
  curBoard.tokens.push({id:"arke",u:uid(),s:"b",k:1,x:0.5,y:0.5});
  curBoard.labels[0].x=0.8; curBoard.labels[0].y=0.2;
  renderTokens(); renderLabels();
  setSel(["t0","t1","l0"]);
`); await wait(250);
console.log("kepilih campuran:",w.eval("JSON.stringify(selList())"));
console.log("label panel     :",$("tokSizeName").textContent);
console.log("tombol rapihin  :",$("boardAlign").hidden?"KETUTUP (salah)":"kebuka");
click([...$("boardAlign").querySelectorAll("button")].find(b=>b.dataset.a==="l")); await wait(250);
console.log("rata kiri -> x  :",w.eval("JSON.stringify([curBoard.tokens[0].x,curBoard.tokens[1].x,curBoard.labels[0].x])"),
  "(harus sama semua)");
w.eval("setSel(['t0','t1']); dupSel()"); await wait(250);
console.log("Ctrl+D -> token :",w.eval("curBoard.tokens.length"),"| ID unik semua:",
  w.eval("new Set(curBoard.tokens.map(t=>t.u)).size===curBoard.tokens.length"));

console.log("\n=== muat ulang ===");
const before=w.eval("JSON.stringify({n:curBoard.steps.length,lab:curBoard.labels.map(l=>l.t),tok:curBoard.tokens.length})");
await wait(800);
dom.window.close(); dom=mk(); w=dom.window;
await new Promise(r=>setTimeout(r,1400));
w.eval('setBoard("bLama")'); await wait(400);
const after=w.eval("JSON.stringify({n:curBoard.steps.length,lab:curBoard.labels.map(l=>l.t),tok:curBoard.tokens.length})");
console.log("sebelum:",before);
console.log("sesudah:",after);
console.log("sama?",before===after?"ya (benar)":"BEDA");
console.log("\nerror:",errors.length?errors.join("\n  "):"bersih");
process.exit(0);
