/* Pilih banyak token di papan: kotak seleksi, shift+klik, gerak bareng,
   ukuran bareng, hapus bareng. Sekalian mastiin alat gambarnya nggak
   keganggu waktu mode Pilih lagi nyala. */
import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1500,height:980},colorScheme:"dark",acceptDownloads:true});
const p=await ctx.newPage();
const errs=[]; p.on("pageerror",e=>errs.push(String(e)));
p.on("console",m=>{ if(m.type()==="error"&&!/ERR_TUNNEL|Failed to load resource|net::/.test(m.text())) errs.push(m.text()); });
await p.goto("http://127.0.0.1:8731/",{waitUntil:"load"});
await p.waitForTimeout(1300);
await p.click("#tabBoard"); await p.waitForTimeout(500);

/* taro 6 token dengan posisi yang gue tentuin sendiri */
await p.evaluate(()=>{
  curBoard.tokens=[];
  const ids=heroes.slice(0,6).map(h=>h.id);
  ids.forEach((id,i)=>curBoard.tokens.push({id,s:"b",k:1,
    x:0.2+(i%3)*0.12, y:0.3+Math.floor(i/3)*0.18}));
  renderTokens(); saveBoard();
});
await p.waitForTimeout(250);
const sel=()=>p.evaluate(()=>[...selToks].sort());
const pos=()=>p.evaluate(()=>curBoard.tokens.map(t=>[+t.x.toFixed(3),+t.y.toFixed(3)]));
console.log("6 token ditaro.");

/* mode Pilih harus nyala dulu biar kotak seleksi jalan */
await p.click("#toolSelect"); await p.waitForTimeout(200);
console.log("mode Pilih nyala?",await p.evaluate(()=>penMode==="select"));

const wrap=await p.locator("#boardWrap").boundingBox();
const at=(rx,ry)=>[wrap.x+rx*wrap.width, wrap.y+ry*wrap.height];

/* kotak seleksi nutupin baris atas (3 token pertama, y=0.3) */
let [x0,y0]=at(0.12,0.20), [x1,y1]=at(0.52,0.38);
await p.mouse.move(x0,y0); await p.mouse.down();
await p.mouse.move(x1,y1,{steps:12});
const kotakAda=await p.evaluate(()=>!!document.getElementById("marqBox"));
await p.mouse.up(); await p.waitForTimeout(250);
console.log("\nkotak seleksi kelihatan?",kotakAda?"ya":"TIDAK");
console.log("kepilih:",await sel(),"(harus t0,t1,t2)");
console.log("panel  :",await p.evaluate(()=>document.getElementById("tokSizeName").textContent),
            "|",await p.evaluate(()=>document.getElementById("tokSizeVal").textContent));

/* shift+klik nambah token ke-4 */
const t3=await p.locator('.tok[data-i="3"]').boundingBox();
await p.keyboard.down("Shift");
await p.mouse.click(t3.x+t3.width/2,t3.y+t3.height/2);
await p.keyboard.up("Shift");
await p.waitForTimeout(250);
console.log("\nshift+klik token 3 -> kepilih:",await sel(),"(harus t0..t3)");

/* gerak bareng: tarik salah satu yang kepilih */
const before=await pos();
const t0=await p.locator('.tok[data-i="0"]').boundingBox();
await p.mouse.move(t0.x+t0.width/2,t0.y+t0.height/2);
await p.mouse.down();
await p.mouse.move(t0.x+t0.width/2+100,t0.y+t0.height/2+60,{steps:12});
await p.mouse.up(); await p.waitForTimeout(300);
const after=await pos();
const d=before.map((b0,i)=>[+(after[i][0]-b0[0]).toFixed(3),+(after[i][1]-b0[1]).toFixed(3)]);
console.log("\ngerak bareng, pergeseran tiap token:");
d.forEach((v,i)=>console.log("  token "+i+":",v,(i<4?"(kepilih)":"(nggak kepilih)")));
const sama=d.slice(0,4).every(v=>Math.abs(v[0]-d[0][0])<0.002&&Math.abs(v[1]-d[0][1])<0.002);
const diem=d.slice(4).every(v=>v[0]===0&&v[1]===0);
console.log("  4 yang kepilih geser sama?",sama?"ya":"TIDAK");
console.log("  2 sisanya diem?",diem?"ya":"TIDAK");

/* ukuran bareng */
await p.click("#tokBigger"); await p.click("#tokBigger"); await p.waitForTimeout(250);
console.log("\n2x klik + -> k tiap token:",await p.evaluate(()=>curBoard.tokens.map(t=>t.k)));
console.log("  label:",await p.evaluate(()=>document.getElementById("tokSizeVal").textContent));

/* ctrl+A pilih semua, lalu Delete */
await p.keyboard.press("Control+a"); await p.waitForTimeout(250);
console.log("\nCtrl+A -> kepilih:",(await sel()).length,"dari",await p.evaluate(()=>curBoard.tokens.length));
await p.keyboard.press("Delete"); await p.waitForTimeout(300);
console.log("Delete -> sisa token:",await p.evaluate(()=>curBoard.tokens.length),"(harus 0)");

/* mode gambar harus balik normal */
await p.click("#toolSelect"); await p.waitForTimeout(150);
console.log("\nmode setelah Pilih dimatiin:",await p.evaluate(()=>penMode));
const n0=await p.evaluate(()=>curBoard.strokes.length);
let [gx,gy]=at(0.3,0.5), [gx2,gy2]=at(0.6,0.7);
await p.mouse.move(gx,gy); await p.mouse.down();
await p.mouse.move(gx2,gy2,{steps:10}); await p.mouse.up(); await p.waitForTimeout(250);
console.log("gambar coretan:",n0,"->",await p.evaluate(()=>curBoard.strokes.length),"(harus nambah)");

/* dan pas mode Pilih, nggak boleh bikin coretan */
await p.click("#toolSelect"); await p.waitForTimeout(150);
const n1=await p.evaluate(()=>curBoard.strokes.length);
await p.mouse.move(gx,gy); await p.mouse.down();
await p.mouse.move(gx2,gy2,{steps:10}); await p.mouse.up(); await p.waitForTimeout(250);
console.log("pas mode Pilih:",n1,"->",await p.evaluate(()=>curBoard.strokes.length),"(harus tetap)");

/* kasus yang kelewat tadi: narik token yang BELUM kepilih. Dulu ini
   ngebangun ulang elemennya pas pointerdown, pointer capture-nya ilang,
   dan token yang ditarik nggak gerak sama sekali. */
await p.evaluate(()=>{
  curBoard.tokens=[]; curBoard.strokes=[];
  heroes.slice(0,3).forEach((h,i)=>curBoard.tokens.push({id:h.id,s:"b",k:1,x:0.25+i*0.15,y:0.4}));
  setSel(["t0"]); renderTokens(); saveBoard();
});
await p.waitForTimeout(250);
console.log("\nnarik token yang BELUM kepilih (token 2, yang kepilih token 0):");
const pre=await pos();
const t2=await p.locator('.tok[data-i="2"]').boundingBox();
await p.mouse.move(t2.x+t2.width/2,t2.y+t2.height/2);
await p.mouse.down();
await p.mouse.move(t2.x+t2.width/2-90,t2.y+t2.height/2+70,{steps:12});
await p.mouse.up(); await p.waitForTimeout(300);
const post=await pos();
console.log("  token 2:",pre[2],"->",post[2]);
console.log("  pindah?",(Math.abs(post[2][0]-pre[2][0])>0.02)?"ya (benar)":"TIDAK GERAK (bug)");
console.log("  token 0 ikut kebawa?",(Math.abs(post[0][0]-pre[0][0])>0.002)?"IKUT (salah)":"nggak (benar)");
console.log("  kepilih sekarang:",await sel(),"(harus cuma t2)");

await p.locator("#boardWrap").screenshot({path:"out/papan-multi.png"});
console.log("error:",errs.length?errs.join(" | "):"bersih");
await b.close();
process.exit(0);
