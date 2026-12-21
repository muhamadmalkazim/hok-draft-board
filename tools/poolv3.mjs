import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1700,height:1000}});
const errs=[]; p.on("pageerror",e=>errs.push(e.message));
p.on("console",m=>{const t=m.text(); if(m.type()==="error"&&!/net::ERR/.test(t)) errs.push(t)});
await p.goto("http://localhost:8731/index.html"); await p.waitForTimeout(2800);
const T=[]; const ok=(n,v,x="")=>{T.push(v);console.log(`${v?"ok  ":"FAIL"} ${n}${x?"   ("+x+")":""}`)};

// ===== 4. tab bar: only Draft + Tim visible, rest in a dropdown =====
let st=await p.evaluate(()=>({
  bar:[...document.querySelectorAll(".tabs > [role=tab]")].map(e=>e.textContent.trim()),
  menu:[...document.querySelectorAll("#moreMenu [role=tab]")].map(e=>e.textContent.trim()),
  hidden:document.getElementById("moreMenu").hidden}));
ok("bar atas cuma Draft + Tim", st.bar.join(",")==="Draft,Tim", st.bar.join(","));
ok("sisanya di dropdown", st.menu.join(",")==="Hero,Relasi,Tier,Papan", st.menu.join(","));
ok("dropdown ketutup pas awal", st.hidden);
await p.click("#moreBtn"); await p.waitForTimeout(200);
ok("ngeklik buka dropdown", !(await p.evaluate(()=>document.getElementById("moreMenu").hidden)));
await p.click("#tabTier"); await p.waitForTimeout(500);
st=await p.evaluate(()=>({view:view, hidden:document.getElementById("moreMenu").hidden,
  lbl:document.getElementById("moreBtn").textContent.trim(),
  on:document.getElementById("moreBtn").classList.contains("on")}));
ok("milih Tier pindah view + nutup menu", st.view==="tier"&&st.hidden, JSON.stringify(st));
ok("tombol dropdown nunjukin halaman aktif", st.on&&/Tier/.test(st.lbl), st.lbl);
await p.evaluate(()=>setView("pool")); await p.waitForTimeout(400);
ok("balik ke Draft, dropdown normal lagi",
   (await p.evaluate(()=>document.getElementById("moreBtn").textContent.trim()))==="Lainnya ▾");

// ===== 1. Dominator identity =====
await p.evaluate(()=>{poolSheet=poolBlank(); poolSetFirst("mine");poolRender();});
let nm=await p.evaluate(()=>[...document.querySelectorAll(".pname")].map(e=>e.textContent));
ok("pool kita bernama Dominator", nm[0]==="Pool Dominator", nm.join(" | "));
ok("lawan default 'Lawan'", nm[1]==="Pool Lawan", nm[1]);
await p.fill("#poolVs","HYVE"); await p.waitForTimeout(500);
nm=await p.evaluate(()=>({pool:[...document.querySelectorAll(".pname")].map(e=>e.textContent),
  sim:[...document.querySelectorAll(".dhd b")].map(e=>e.textContent)}));
ok("ngetik lawan langsung ganti label pool", nm.pool[1]==="Pool HYVE", nm.pool.join(" | "));
ok("simulasi ikut kebawa nama", nm.sim.join(",")==="Dominator,HYVE", nm.sim.join(","));

// ===== 3. one fixed map on every board =====
const map=await p.evaluate(async()=>{
  const b=freshBoard("Tes"); boards.unshift(b); curBoard=b;
  setView("board"); renderWhiteboard();
  await new Promise(r=>setTimeout(r,500));
  const i=document.querySelector("#boardBgEl img");
  return {has:!!i, src:(i&&i.src||"").slice(0,24), ar:+(curBoard.ar||0).toFixed(4), want:+MAP_AR.toFixed(4),
    uploadBtn:!!document.getElementById("boardBg"), fileInput:!!document.getElementById("fileBg")};
});
ok("papan baru langsung ada map-nya", map.has&&/^data:image\/webp/.test(map.src), JSON.stringify(map));
ok("rasio papan ngikut map", Math.abs(map.ar-map.want)<0.001, map.ar+" vs "+map.want);
ok("tombol upload map udah ga ada", !map.uploadBtn&&!map.fileInput, JSON.stringify(map));

// ===== 2. per-game board, auto-filled =====
await p.evaluate(()=>{setView("pool"); poolSheet=poolBlank(); poolSetFirst("mine"); poolSheet.vs="HYVE"; poolRender();
  for(let i=0;i<18;i++){
    const t=document.querySelector('.poolblk[data-side="mine"] .pt:not(:disabled)');
    if(t)t.click();}});
await p.waitForTimeout(600);
ok("tiap game punya ikon papan", (await p.locator(".hboard").count())>=1);
await p.locator(".hboard").first().click(); await p.waitForTimeout(900);
let bd=await p.evaluate(()=>({view:view,name:curBoard.name,id:curBoard.id,
  tokens:curBoard.tokens.length,
  blue:curBoard.tokens.filter(t=>t.s==="b").length,
  red:curBoard.tokens.filter(t=>t.s==="r").length,
  ys:[...new Set(curBoard.tokens.map(t=>t.y.toFixed(2)))].sort()}));
ok("pindah ke papan", bd.view==="board", bd.view);
ok("papannya dinamain per game", bd.name==="HYVE G1", bd.name);
ok("10 hero draft langsung ketaruh", bd.tokens===10, bd.tokens);
ok("5 biru 5 merah", bd.blue===5&&bd.red===5, `${bd.blue}/${bd.red}`);
ok("dua sisi kepisah atas-bawah", bd.ys.length===2, bd.ys.join(" "));

// re-opening must reuse the same board and keep what he moved
await p.evaluate(()=>{ curBoard.tokens[0].x=0.2; curBoard.tokens[0].y=0.5; saveBoard(true); });
await p.evaluate(()=>setView("pool")); await p.waitForTimeout(400);
await p.locator(".hboard").first().click(); await p.waitForTimeout(700);
const again=await p.evaluate(()=>({id:curBoard.id,tokens:curBoard.tokens.length,
  moved:curBoard.tokens[0].x.toFixed(2),
  boards:boards.filter(b=>b.id.startsWith("pb_")).length}));
ok("buka lagi = papan yang sama", again.id===bd.id&&again.boards===1, JSON.stringify(again));
ok("ga nambah token dobel", again.tokens===10, again.tokens);
ok("token yang udah digeser ga balik", again.moved==="0.20", again.moved);

ok("ga ada error JS", errs.length===0, errs.slice(0,3).join(" | "));
console.log(T.every(Boolean)?"\n>>> SEMUA LULUS":`\n>>> ${T.filter(x=>!x).length} GAGAL`);
await b.close();
