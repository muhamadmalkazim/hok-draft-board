/* Warna bebas, panah yang nggak auto-nempel, dan bentuk bulat/kotak. */
import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
import fs from "fs";
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1512,height:950},colorScheme:"dark",acceptDownloads:true});
const p=await ctx.newPage();
const errs=[]; p.on("pageerror",e=>errs.push(String(e)));
p.on("console",m=>{ if(m.type()==="error"&&!/ERR_TUNNEL|Failed to load resource|net::/.test(m.text())) errs.push(m.text()); });
await p.goto("http://127.0.0.1:8731/",{waitUntil:"load"}); await p.waitForTimeout(1400);
await p.click("#tabBoard"); await p.waitForTimeout(400);
await p.evaluate(()=>{
  curBoard.bg="map.png"; curBoard.ar=2244/1424;
  curBoard.steps=[blankStep()]; curBoard.step=0; bindStep(curBoard);
  heroes.slice(0,2).forEach((h,i)=>curBoard.tokens.push({id:h.id,u:uid(),s:"b",k:1,x:0.3+i*0.25,y:0.5}));
  renderBoardBg(); renderBoardAll(); fitCanvas();
});
await p.waitForTimeout(700);
const box=await p.locator("#boardWrap").boundingBox();
const at=(rx,ry)=>[box.x+rx*box.width, box.y+ry*box.height];
const tb=async i=>{const r=await p.locator(`.tok[data-i="${i}"]`).boundingBox();return [r.x+r.width/2,r.y+r.height/2];};

/* ---- warna bebas ---- */
console.log("warna awal:",await p.evaluate(()=>penColor));
await p.evaluate(()=>{ const i=document.getElementById("penPick");
  i.value="#ff00ea"; i.dispatchEvent(new Event("input",{bubbles:true})); });
await p.waitForTimeout(200);
console.log("setelah pilih #ff00ea:",await p.evaluate(()=>penColor));

/* ganti warna pas lagi mode Panah nggak boleh nendang balik ke pena */
await p.click("#toolArrow"); await p.waitForTimeout(200);
await p.evaluate(()=>{ const i=document.getElementById("penPick");
  i.value="#00ffa2"; i.dispatchEvent(new Event("input",{bubbles:true})); });
await p.waitForTimeout(200);
console.log("mode setelah ganti warna di mode Panah:",await p.evaluate(()=>penMode),"(harus arrow)");
console.log("tombol Nempel kelihatan?",await p.evaluate(()=>!document.getElementById("arrowSnap").hidden));

/* ---- panah: default TIDAK nempel ---- */
let [ax,ay]=await tb(0), [bx,by]=await tb(1);
await p.mouse.move(ax,ay); await p.mouse.down();
await p.mouse.move(bx,by,{steps:10}); await p.mouse.up(); await p.waitForTimeout(300);
let a0=await p.evaluate(()=>curBoard.arrows.map(a=>({f:!!a.from.u,t:!!a.to.u,c:a.c})));
console.log("\npanah hero->hero, Nempel MATI:",JSON.stringify(a0[0]));
console.log("  nempel?",(a0[0].f||a0[0].t)?"NEMPEL (salah)":"nggak (benar)");
console.log("  warnanya ikut pilihan?",a0[0].c==="#00ffa2"?"ya":"TIDAK: "+a0[0].c);

/* nyalain Nempel */
await p.click("#arrowSnap"); await p.waitForTimeout(200);
console.log("\ntombol jadi:",await p.evaluate(()=>document.getElementById("arrowSnap").textContent));
;[ax,ay]=await tb(0); [bx,by]=await tb(1);
await p.mouse.move(ax,ay); await p.mouse.down();
await p.mouse.move(bx,by,{steps:10}); await p.mouse.up(); await p.waitForTimeout(300);
a0=await p.evaluate(()=>curBoard.arrows.map(a=>({f:!!a.from.u,t:!!a.to.u})));
console.log("panah kedua, Nempel NYALA:",JSON.stringify(a0[1]),"(harus dua-duanya true)");

/* Shift ngebalik setelan: lagi nyala + shift = nggak nempel */
await p.keyboard.down("Shift");
;[ax,ay]=await tb(0);
await p.mouse.move(ax,ay); await p.mouse.down();
await p.mouse.move(...at(0.8,0.8),{steps:8}); await p.mouse.up();
await p.keyboard.up("Shift"); await p.waitForTimeout(300);
a0=await p.evaluate(()=>curBoard.arrows.map(a=>({f:!!a.from.u})));
console.log("panah ketiga pakai Shift:",JSON.stringify(a0[2]),"(harus f false)");

/* ---- bentuk ---- */
await p.click("#toolEllipse"); await p.waitForTimeout(200);
await p.mouse.move(...at(0.15,0.15)); await p.mouse.down();
await p.mouse.move(...at(0.45,0.45),{steps:10});
const dr=await p.evaluate(()=>!!shapeDraft);
await p.mouse.up(); await p.waitForTimeout(300);
console.log("\npas ditarik ada draft?",dr);
console.log("bentuk:",await p.evaluate(()=>curBoard.shapes.map(h=>({s:h.s,c:h.c,
  w:+h.w.toFixed(3),h:+h.h.toFixed(3)}))));
await p.click("#toolRect"); await p.waitForTimeout(200);
await p.mouse.move(...at(0.55,0.6)); await p.mouse.down();
await p.mouse.move(...at(0.85,0.85),{steps:10}); await p.mouse.up(); await p.waitForTimeout(300);
console.log("setelah kotak:",await p.evaluate(()=>curBoard.shapes.map(h=>h.s)));

/* bentuk kecil banget dianggap salah klik */
const n=await p.evaluate(()=>curBoard.shapes.length);
await p.mouse.move(...at(0.5,0.5)); await p.mouse.down();
await p.mouse.move(...at(0.505,0.505),{steps:3}); await p.mouse.up(); await p.waitForTimeout(250);
console.log("tarikan kekecilan:",n,"->",await p.evaluate(()=>curBoard.shapes.length),"(harus tetap)");

/* penghapus kena bentuk */
await p.click("#toolErase"); await p.waitForTimeout(200);
await p.mouse.click(...at(0.3,0.3)); await p.waitForTimeout(300);
console.log("hapus bentuk:",await p.evaluate(()=>curBoard.shapes.length),"(harus 1)");

/* undo balikin bentuk */
await p.keyboard.press("Control+z"); await p.waitForTimeout(300);
console.log("undo:",await p.evaluate(()=>curBoard.shapes.length),"(harus 2)");

/* kesimpen abis muat ulang */
await p.waitForTimeout(700);
await p.reload({waitUntil:"load"}); await p.waitForTimeout(1500);
await p.click("#tabBoard"); await p.waitForTimeout(500);
console.log("setelah muat ulang -> bentuk:",await p.evaluate(()=>curBoard.shapes.length),
            "| panah:",await p.evaluate(()=>curBoard.arrows.length));

const dl=p.waitForEvent("download",{timeout:25000});
await p.click("#boardPng"); const f=await dl;
const out="/tmp/claude-0/-home-claude/eb3a6d4e-148f-5a65-9e01-6c0b47c1f132/scratchpad/out/papan-bentuk.png";
await f.saveAs(out);
console.log("PNG:",(fs.statSync(out).size/1024).toFixed(0),"KB");
await p.locator("#boardWrap").screenshot({path:"out/bentuk-ui.png"});
console.log("error:",errs.length?errs.join(" | "):"bersih");
await b.close(); process.exit(0);
