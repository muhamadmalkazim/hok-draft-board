/* Layar penuh harus tetap bisa dipakai kerja: alatnya ada, hero masih bisa
   diambil lewat laci, dan kliknya nggak nyasar jadi coretan. */
import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
const b=await chromium.launch({args:["--start-maximized"]});
const ctx=await b.newContext({viewport:{width:1512,height:900},colorScheme:"dark"});
const p=await ctx.newPage();
const errs=[]; p.on("pageerror",e=>errs.push(String(e)));
p.on("console",m=>{ if(m.type()==="error"&&!/ERR_TUNNEL|Failed to load resource|net::/.test(m.text())) errs.push(m.text()); });
await p.goto("http://127.0.0.1:8731/",{waitUntil:"load"}); await p.waitForTimeout(1400);
await p.click("#tabBoard"); await p.waitForTimeout(400);
await p.evaluate(()=>{ curBoard.bg="map.png"; curBoard.ar=2244/1424; renderBoardBg(); fitCanvas(); });
await p.waitForTimeout(600);

const where=()=>p.evaluate(()=>({
  tools:document.getElementById("bTools").parentElement.id||document.getElementById("bTools").parentElement.className,
  step:document.getElementById("stepRow").parentElement.id||document.getElementById("stepRow").parentElement.className,
  hero:document.getElementById("bHeroCard").parentElement.id||document.getElementById("bHeroCard").parentElement.className,
  fs:!!document.fullscreenElement}));
console.log("sebelum :",await where());

await p.click("#boardFull"); await p.waitForTimeout(700);
console.log("fullscreen:",await where());
const vis=await p.evaluate(()=>{
  const ids=["toolSelect","toolArrow","boardText","toolErase","boardUndo","boardRedo",
             "stepDup","swatches","widths","boardPng","fsHero"];
  const out={};
  ids.forEach(i=>{const e=document.getElementById(i);
    const r=e?e.getBoundingClientRect():null;
    out[i]=!!(r&&r.width>0&&r.height>0);});
  return out;
});
console.log("alat kelihatan:",Object.entries(vis).filter(([,v])=>!v).map(([k])=>k).join(", ")||"semua ada");
console.log("laci hero ketutup?",await p.evaluate(()=>document.getElementById("bHeroCard").hidden));

/* buka laci, ambil hero */
const n0=await p.evaluate(()=>curBoard.tokens.length);
await p.click("#fsHero"); await p.waitForTimeout(400);
console.log("laci dibuka  :",await p.evaluate(()=>!document.getElementById("bHeroCard").hidden));
await p.locator("#bGrid .hc:not([hidden])").first().click(); await p.waitForTimeout(350);
console.log("ambil hero   :",n0,"->",await p.evaluate(()=>curBoard.tokens.length));
await p.click("#fsHero"); await p.waitForTimeout(300);
console.log("laci ditutup :",await p.evaluate(()=>document.getElementById("bHeroCard").hidden));

/* klik toolbar nggak boleh bikin coretan */
const s0=await p.evaluate(()=>curBoard.strokes.length);
await p.click("#toolArrow"); await p.waitForTimeout(200);
await p.click("#toolSelect"); await p.waitForTimeout(200);
console.log("klik toolbar -> coretan:",s0,"->",await p.evaluate(()=>curBoard.strokes.length),"(harus tetap)");
console.log("mode sekarang:",await p.evaluate(()=>penMode));

/* gambar beneran di atas map masih jalan */
await p.evaluate(()=>setPenMode("pen"));
const box=await p.locator("#boardWrap").boundingBox();
await p.mouse.move(box.x+box.width*0.3,box.y+box.height*0.5); await p.mouse.down();
await p.mouse.move(box.x+box.width*0.6,box.y+box.height*0.6,{steps:10}); await p.mouse.up();
await p.waitForTimeout(300);
console.log("gambar di fullscreen:",s0,"->",await p.evaluate(()=>curBoard.strokes.length),"(harus nambah)");

/* papan ngisi layar dan rasionya tetap */
console.log("papan:",await p.evaluate(()=>{
  const r=document.getElementById("boardWrap").getBoundingClientRect();
  return {px:Math.round(r.width)+"x"+Math.round(r.height),
          rasio:+(r.width/r.height).toFixed(3),
          isiLayarTinggi:Math.round(r.height/window.innerHeight*100)+"%"};
}));
await p.screenshot({path:"out/fs-on.png"});

await p.click("#boardFull"); await p.waitForTimeout(700);
console.log("\nsetelah keluar:",await where());
console.log("laci balik normal?",await p.evaluate(()=>{
  const d=document.getElementById("bHeroCard");
  return !d.hidden&&!d.classList.contains("fsdrawer")&&!d.classList.contains("fsui");
}));
await p.screenshot({path:"out/fs-off.png"});
console.log("error:",errs.length?errs.join(" | "):"bersih");
await b.close(); process.exit(0);
