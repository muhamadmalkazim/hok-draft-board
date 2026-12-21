/* Yang dikeluhin: "di papan A mau pindahin hero posisi A-2 jadi A-4 sering
   gagal". Tes ini naro 5 hero di satu baris terus mindahin yang ke-2 ke
   beberapa posisi, dan ngecek urutannya persis seperti yang diminta. */
import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1500,height:950},colorScheme:"dark"});
const p=await ctx.newPage();
const errs=[]; p.on("pageerror",e=>errs.push(String(e)));
p.on("console",m=>{ if(m.type()==="error"&&!/ERR_TUNNEL|Failed to load resource|net::/.test(m.text())) errs.push(m.text()); });
await p.goto("http://127.0.0.1:8731/",{waitUntil:"load"});
await p.waitForTimeout(1300);
console.log("versi:",await p.evaluate(()=>APP_VER),
            "| skala UI:",await p.evaluate(()=>getComputedStyle(document.body).zoom));

await p.click("#tabTier"); await p.waitForTimeout(500);
console.log("baris tier:",await p.evaluate(()=>
  [...document.querySelectorAll("#tierRows .tlab")].map(e=>e.textContent).join(" ")));

/* taro 5 hero ke baris A */
await p.evaluate(()=>{
  const ids=heroes.slice(0,5).map(h=>h.id);
  ids.forEach(id=>tierPut(id,"a",null));
});
await p.waitForTimeout(300);
const rowA=()=>p.evaluate(()=>tierOf(tierRole).a.slice());
console.log("awal baris A:",await rowA());

/* geser kartu ke-n ke posisi kartu ke-m (ngelepasnya di kanan kartu m) */
async function geser(from,toRight){
  const src=await p.locator('.tdrop[data-k="a"] .hc').nth(from).boundingBox();
  const dst=await p.locator('.tdrop[data-k="a"] .hc').nth(toRight).boundingBox();
  await p.mouse.move(src.x+src.width/2,src.y+src.height/2);
  await p.mouse.down();
  await p.mouse.move(src.x+src.width/2+20,src.y+src.height/2,{steps:4});
  await p.mouse.move(dst.x+dst.width-3,dst.y+dst.height/2,{steps:10});
  const mark=await p.evaluate(()=>!!document.querySelector(".tmark"));
  await p.mouse.up(); await p.waitForTimeout(250);
  return mark;
}

const a0=await rowA();
const mark1=await geser(1,3);
const a1=await rowA();
console.log("\nA-2 -> setelah A-4   penanda muncul?",mark1?"ya":"TIDAK");
console.log("  sebelum:",a0.join(" "));
console.log("  sesudah:",a1.join(" "));
const want1=[a0[0],a0[2],a0[3],a0[1],a0[4]];
console.log("  benar?",JSON.stringify(a1)===JSON.stringify(want1)?"ya":"SALAH, harusnya "+want1.join(" "));

/* geser kartu terakhir ke paling depan */
const a2=await rowA();
const row=await p.locator('.tdrop[data-k="a"]').boundingBox();
const last=await p.locator('.tdrop[data-k="a"] .hc').last().boundingBox();
await p.mouse.move(last.x+last.width/2,last.y+last.height/2);
await p.mouse.down();
await p.mouse.move(last.x-30,last.y+5,{steps:5});
await p.mouse.move(row.x+4,row.y+row.height/2,{steps:10});
await p.mouse.up(); await p.waitForTimeout(250);
const a3=await rowA();
console.log("\nterakhir -> paling depan:");
console.log("  sebelum:",a2.join(" "));
console.log("  sesudah:",a3.join(" "));
console.log("  benar?",a3[0]===a2[a2.length-1]&&a3.length===a2.length?"ya":"SALAH");

/* pindah antar baris: dari A ke SS */
const a4=await rowA();
const src=await p.locator('.tdrop[data-k="a"] .hc').nth(2).boundingBox();
const ss=await p.locator('.tdrop[data-k="ss"]').boundingBox();
await p.mouse.move(src.x+src.width/2,src.y+src.height/2);
await p.mouse.down();
await p.mouse.move(src.x+40,src.y-20,{steps:5});
await p.mouse.move(ss.x+ss.width/2,ss.y+ss.height/2,{steps:10});
await p.mouse.up(); await p.waitForTimeout(250);
console.log("\nA -> SS:");
console.log("  baris SS:",await p.evaluate(()=>tierOf(tierRole).ss.slice()));
console.log("  baris A :",await rowA(),"(dari",a4.length,"jadi",(await rowA()).length+")");

/* seret keluar baris = balik ke kolam */
const nPool0=await p.evaluate(()=>document.getElementById("tierCount").textContent);
const ssTile=await p.locator('.tdrop[data-k="ss"] .hc').first().boundingBox();
await p.mouse.move(ssTile.x+ssTile.width/2,ssTile.y+ssTile.height/2);
await p.mouse.down();
await p.mouse.move(ssTile.x+60,ssTile.y+40,{steps:5});
await p.mouse.move(1300,500,{steps:10});          /* ke area kolam */
await p.mouse.up(); await p.waitForTimeout(250);
console.log("\nseret keluar baris: SS jadi",await p.evaluate(()=>tierOf(tierRole).ss.slice()),
            "| kolam",nPool0,"->",await p.evaluate(()=>document.getElementById("tierCount").textContent));

/* nggak ada penanda nyangkut */
console.log("penanda nyangkut?",await p.evaluate(()=>document.querySelectorAll(".tmark").length),"(harus 0)");
await p.locator("#viewTier .pane.left").screenshot({path:"out/tier2.png"});
console.log("error:",errs.length?errs.join(" | "):"bersih");
await b.close();
process.exit(0);
