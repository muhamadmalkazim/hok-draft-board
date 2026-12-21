/* Setelah Scrim dan Simulasi dicabut: lima tab sisanya harus tetap utuh. */
import { JSDOM, VirtualConsole } from "jsdom";
import fs from "fs";
import "fake-indexeddb/auto";
const errors=[];
const vc=new VirtualConsole();
vc.on("jsdomError",e=>errors.push("jsdomError: "+(e.message||e)));
vc.on("error",(...a)=>errors.push("console.error: "+a.join(" ")));
const html=fs.readFileSync("/home/claude/standalone/hok-draft.html","utf8")
  .replace(/<script src="https:\/\/[^"]+"><\/script>/g,"")
  .replace(/<link rel="stylesheet" href="https:\/\/[^"]+">/g,"")
  .replace(/anonKey:\s*"[^"]*"/,'anonKey: ""');
const dom=new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url:"https://example.test/",
  virtualConsole:vc,
  beforeParse(w){
    w.indexedDB=globalThis.indexedDB; w.IDBKeyRange=globalThis.IDBKeyRange;
    w.matchMedia=q=>({matches:false,media:q,addEventListener(){},removeEventListener(){}});
    w.URL.createObjectURL=()=>"blob:stub"; w.URL.revokeObjectURL=()=>{};
    w.prompt=()=>"tes";
    w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:(o,k)=>
      k==="measureText"?()=>({width:10}):k==="createLinearGradient"?()=>({addColorStop(){}}):()=>{}});
    w.HTMLElement.prototype.setPointerCapture=function(){};
  }});
const w=dom.window;
await new Promise(r=>setTimeout(r,1300));
const $=id=>w.document.getElementById(id);
const click=el=>el&&el.dispatchEvent(new w.MouseEvent("click",{bubbles:true}));
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const mark=t=>console.log((errors.length?"ERR ":"ok  ")+t);

console.log("tab yang ada:",[...w.document.querySelectorAll('[role="tab"]')].map(b=>b.textContent).join(" | "));
console.log("tab Scrim ada?",$("tabDraft")?"MASIH ADA (salah)":"nggak (benar)");
console.log("tab Simulasi ada?",$("tabSim")?"MASIH ADA (salah)":"nggak (benar)");
console.log("view awal:",w.eval("view"));
mark("boot | hero: "+w.eval("heroes.length"));

click($("tabHero")); await wait(350);
mark("Hero  : "+w.document.querySelectorAll("#hlist .hrow").length+" baris");
/* edit hero nggak boleh nyentuh render yang udah dihapus */
const row=w.document.querySelector("#hlist .hrow");
const inp=row&&row.querySelector("input[type=text]");
if(inp){ inp.value="Tes Ganti Nama"; inp.dispatchEvent(new w.Event("input",{bubbles:true})); await wait(600); }
mark("Hero  : ganti nama hero");

click($("tabRel")); await wait(400);
const rh=[...$("relGrid").querySelectorAll(".hc")][0]; click(rh); await wait(250);
mark("Relasi: subjek kebuka");

click($("tabTier")); await wait(500);
mark("Tier  : "+$("tierRows").querySelectorAll(".tier").length+" baris, "+$("tierCount").textContent);

click($("tabBoard")); await wait(450);
const bh=[...$("bGrid").querySelectorAll(".hc")][0]; click(bh); await wait(250);
w.eval("setTokK(0,1.6,true)"); await wait(150);
mark("Papan : "+w.eval("curBoard.tokens.length")+" token, ukuran "+w.eval("curBoard.tokens[0].k"));

click($("tabTeam")); await wait(400);
mark("Tim   : "+w.document.querySelectorAll(".tcard").length+" kartu");

/* pindah-pindah tab beberapa kali */
for(const t of ["tabHero","tabRel","tabTier","tabBoard","tabTeam","tabHero"]){ click($(t)); await wait(220); }
mark("keliling semua tab 2x");

console.log("\ntotal error:",errors.length);
errors.slice(0,6).forEach(e=>console.log("  "+e));
process.exit(0);
