import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
import fs from "fs";
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1500,height:1000},colorScheme:"dark",acceptDownloads:true});
const p=await ctx.newPage();
const errs=[]; p.on("pageerror",e=>errs.push(String(e)));
p.on("console",m=>{ if(m.type()==="error"&&!/ERR_TUNNEL|Failed to load resource|net::/.test(m.text())) errs.push(m.text()); });
p.on("dialog",d=>d.accept("LORD 2:00"));
await p.goto("http://127.0.0.1:8731/",{waitUntil:"load"}); await p.waitForTimeout(1400);
await p.click("#tabBoard"); await p.waitForTimeout(500);
await p.evaluate(()=>{
  curBoard.tokens=[];
  heroes.slice(0,4).forEach((h,i)=>curBoard.tokens.push(
    {id:h.id,u:uid(),s:i<2?"b":"r",k:1,x:0.22+i*0.18,y:0.35+(i%2)*0.25}));
  renderTokens(); saveBoard();
});
await p.waitForTimeout(250);

/* alat Panah: tarik dari token 0 ke token 3 */
await p.click("#toolArrow"); await p.waitForTimeout(200);
const wrap=await p.locator("#boardWrap").boundingBox();
const tb=async i=>{const r=await p.locator(`.tok[data-i="${i}"]`).boundingBox();return [r.x+r.width/2,r.y+r.height/2];};
let [ax,ay]=await tb(0), [bx,by]=await tb(3);
await p.mouse.move(ax,ay); await p.mouse.down();
await p.mouse.move((ax+bx)/2,(ay+by)/2,{steps:6});
const draft=await p.evaluate(()=>!!arrowDraft);
await p.mouse.move(bx,by,{steps:6}); await p.mouse.up(); await p.waitForTimeout(300);
console.log("pas ditarik ada draft?",draft);
const a0=await p.evaluate(()=>curBoard.arrows.map(a=>({from:a.from,to:a.to})));
console.log("panah:",JSON.stringify(a0));
console.log("  dua ujung nyantol ke token?",a0.length===1&&!!a0[0].from.u&&!!a0[0].to.u?"ya":"TIDAK");

/* panah ke titik kosong */
;[ax,ay]=await tb(1);
await p.mouse.move(ax,ay); await p.mouse.down();
await p.mouse.move(wrap.x+wrap.width*0.85,wrap.y+wrap.height*0.8,{steps:8});
await p.mouse.up(); await p.waitForTimeout(300);
const a1=await p.evaluate(()=>curBoard.arrows.map(a=>({f:!!a.from.u,t:!!a.to.u})));
console.log("panah ke titik kosong:",JSON.stringify(a1[1]),"(f true, t false)");

/* geser token -> panah ikut */
await p.click("#toolSelect"); await p.waitForTimeout(150);
const before=await p.evaluate(()=>arrowEnd(curBoard.arrows[0].from));
const t0=await p.locator('.tok[data-i="0"]').boundingBox();
await p.mouse.move(t0.x+t0.width/2,t0.y+t0.height/2); await p.mouse.down();
await p.mouse.move(t0.x+t0.width/2+120,t0.y+t0.height/2-80,{steps:10}); await p.mouse.up();
await p.waitForTimeout(300);
const after=await p.evaluate(()=>arrowEnd(curBoard.arrows[0].from));
console.log("\ntoken digeser:",before,"->",after,"| panah ikut?",(Math.abs(after[0]-before[0])>0.02)?"ya":"TIDAK");

/* hapus panah pakai penghapus */
await p.click("#toolErase"); await p.waitForTimeout(150);
const mid=await p.evaluate(()=>{
  const A=arrowEnd(curBoard.arrows[1].from), B=arrowEnd(curBoard.arrows[1].to);
  return [(A[0]+B[0])/2,(A[1]+B[1])/2];
});
await p.mouse.click(wrap.x+mid[0]*wrap.width, wrap.y+mid[1]*wrap.height);
await p.waitForTimeout(300);
console.log("hapus pakai penghapus -> sisa panah:",await p.evaluate(()=>curBoard.arrows.length),"(harus 1)");

/* tulisan + langkah lewat keyboard */
await p.click("#boardText"); await p.waitForTimeout(400);
console.log("\ntulisan ditambah:",await p.evaluate(()=>curBoard.labels.map(l=>l.t)));
await p.click("#stepDup"); await p.waitForTimeout(350);
console.log("duplikat langkah -> jumlah:",await p.evaluate(()=>curBoard.steps.length),"| di langkah:",await p.evaluate(()=>curBoard.step+1));
await p.click("#boardWrap"); await p.keyboard.press("ArrowLeft"); await p.waitForTimeout(300);
console.log("panah kiri -> langkah:",await p.evaluate(()=>curBoard.step+1),"(harus 1)");
await p.keyboard.press("ArrowRight"); await p.waitForTimeout(300);
console.log("panah kanan -> langkah:",await p.evaluate(()=>curBoard.step+1),"(harus 2)");

/* Ctrl+Z di papan nggak boleh ngebatalin draft */
await p.evaluate(()=>{ S.draft.started=true; S.draft.step=3; });
const ds=await p.evaluate(()=>S.draft.step);
await p.keyboard.press("Control+z"); await p.waitForTimeout(300);
console.log("\nCtrl+Z di tab Papan: draft.step",ds,"->",await p.evaluate(()=>S.draft.step),"(harus tetap)");

/* PNG */
const dl=p.waitForEvent("download",{timeout:25000});
await p.click("#boardPng");
const f=await dl;
const out="/tmp/claude-0/-home-claude/eb3a6d4e-148f-5a65-9e01-6c0b47c1f132/scratchpad/out/papan-adv.png";
await f.saveAs(out);
console.log("PNG:",f.suggestedFilename(),(fs.statSync(out).size/1024).toFixed(0),"KB");
await p.locator("#viewBoard .pane.left").screenshot({path:"out/papan-adv-ui.png"});
console.log("error:",errs.length?errs.join(" | "):"bersih");
await b.close(); process.exit(0);
