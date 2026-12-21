/* Ukuran token di papan: kepilih, bisa digedein/dikecilin, kesimpen, dan
   token lama (yang nggak punya field ukuran) tetep normal. */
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

/* papan versi lama: tokennya nggak punya k sama sekali */
const db=await openDb();
await put(db,"boards/bLama",{id:"bLama",name:"Papan Lama",bg:null,strokes:[],at:1,
  tokens:[{id:"allain",s:"b",x:0.3,y:0.3},{id:"arke",s:"r",x:0.6,y:0.6,k:"bukan angka"},
          {id:"angela",s:"n",x:0.4,y:0.7,k:99}]});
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
    w.HTMLCanvasElement.prototype.getContext=()=>({clearRect(){},drawImage(){},beginPath(){},moveTo(){},
      lineTo(){},stroke(){},arc(){},fill(){},clip(){},save(){},restore(){},fillRect(){},fillText(){},
      closePath(){},quadraticCurveTo(){},scale(){},measureText:()=>({width:10}),
      createLinearGradient:()=>({addColorStop(){}})});
    w.HTMLElement.prototype.setPointerCapture=function(){};
    w.HTMLElement.prototype.releasePointerCapture=function(){};
  }});
let dom=mk(); let w=dom.window;
await new Promise(r=>setTimeout(r,1200));
const $=id=>w.document.getElementById(id);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const click=el=>el&&el.dispatchEvent(new w.MouseEvent("click",{bubbles:true}));
const pd=(el,x,y)=>el.dispatchEvent(new w.MouseEvent("pointerdown",{bubbles:true,clientX:x||0,clientY:y||0,button:0}));
const pu=(el,x,y)=>el.dispatchEvent(new w.MouseEvent("pointerup",{bubbles:true,clientX:x||0,clientY:y||0}));

click($("tabBoard")); await wait(500);
/* pilih papan lama */
w.eval('setBoard("bLama")'); await wait(400);

const toks=()=>[...$("boardWrap").querySelectorAll(".tok")];
const kOf=i=>w.eval('JSON.stringify(curBoard.tokens['+i+'].k)');
console.log("token di papan:",toks().length);
console.log("k setelah dibersihin: [0]="+kOf(0)+" [1]="+kOf(1)+" [2]="+kOf(2));
console.log("  (nggak ada field -> 1, teks ngaco -> 1, 99 -> dibatasin 3)");

/* klik token = pilih, panel ukuran muncul */
const t0=toks()[0];
pd(t0,10,10); pu(t0,10,10); await wait(200);
console.log("\nsetelah klik token pertama:");
console.log("  panel ukuran:",$("tokSize").hidden?"KETUTUP (salah)":"kebuka");
console.log("  nama        :",$("tokSizeName").textContent);
console.log("  nilai       :",$("tokSizeVal").textContent);
console.log("  ada gagang? :",toks()[0].querySelector(".tokgrip")?"ya":"TIDAK");
console.log("  kelas sel?  :",toks()[0].classList.contains("sel")?"ya":"TIDAK");

/* tombol + dan - */
click($("tokBigger")); await wait(120);
click($("tokBigger")); await wait(120);
console.log("\n2x klik +   : k="+kOf(0),"| label:",$("tokSizeVal").textContent);
const styleK=()=>toks()[0].style.getPropertyValue("--k");
console.log("  --k di DOM:",styleK());
click($("tokSmaller")); await wait(120);
console.log("1x klik -   : k="+kOf(0));
click($("tokReset")); await wait(120);
console.log("reset       : k="+kOf(0));

/* batas atas dan bawah */
for(let i=0;i<30;i++) click($("tokBigger"));
await wait(200);
console.log("\nklik + 30x  : k="+kOf(0),"| tombol + mati?",$("tokBigger").disabled?"ya (benar)":"TIDAK");
for(let i=0;i<40;i++) click($("tokSmaller"));
await wait(200);
console.log("klik - 40x  : k="+kOf(0),"| tombol - mati?",$("tokSmaller").disabled?"ya (benar)":"TIDAK");

/* scroll di atas token */
w.eval('setTokK(0,1,false)'); await wait(100);
toks()[0].dispatchEvent(new w.WheelEvent("wheel",{bubbles:true,deltaY:-100,cancelable:true}));
await wait(150);
console.log("\nscroll ke atas: k="+kOf(0),"(harus naik dari 1)");

/* token baru ngikut ukuran yang terakhir */
w.eval('setTokK(0,2,true)'); await wait(150);
w.eval('curBoard.tokens.forEach((t,i)=>setTokK(i,2,false)); saveBoard()'); await wait(200);
w.eval('addToken("arthur")'); await wait(250);
const n=w.eval('curBoard.tokens.length');
console.log("\ntambah token baru: jumlah="+n+" k terakhir="+w.eval('curBoard.tokens['+(n-1)+'].k'),"(ngikut 2)");

/* klik di luar token = lepas pilihan */
pd($("boardWrap"),5,5); await wait(200);
console.log("klik latar : panel ukuran",$("tokSize").hidden?"ketutup (benar)":"MASIH KEBUKA (salah)");

/* muat ulang: ukuran harus kesimpen */
const before=w.eval('JSON.stringify(curBoard.tokens.map(t=>t.k))');
await wait(800);
dom.window.close(); dom=mk(); w=dom.window;
await new Promise(r=>setTimeout(r,1300));
w.eval('setBoard("bLama")'); await wait(400);
const after=w.eval('JSON.stringify(curBoard.tokens.map(t=>t.k))');
console.log("\nsebelum muat ulang:",before);
console.log("sesudah muat ulang:",after);
console.log("sama?",before===after?"ya (benar)":"BEDA");
console.log("error:",errors.length?errors.join("\n"):"bersih");
process.exit(0);
