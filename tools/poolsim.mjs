import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1512,height:945}});
const errs=[]; p.on("pageerror",e=>errs.push(e.message));
p.on("console",m=>{const t=m.text(); if(m.type()==="error"&&!/net::ERR/.test(t)) errs.push(t)});
await p.goto("http://localhost:8731/hok-draft.html"); await p.waitForTimeout(2800);
const T=[]; const ok=(n,v,x="")=>{T.push(v);console.log(`${v?"ok  ":"FAIL"} ${n}${x?"   ("+x+")":""}`)};
await p.evaluate(()=>{poolSheet=poolBlank();poolRender();});

// --- the page must actually be ~2 screens tall and scroll
const geo=await p.evaluate(()=>{
  const v=document.getElementById("viewPool");
  return {scrollH:v.scrollHeight,clientH:v.clientHeight,
    canScroll:v.scrollHeight>v.clientHeight+40,
    overflow:getComputedStyle(v).overflowY};});
ok("view-nya emang bisa discroll", geo.canScroll&&geo.overflow==="auto", JSON.stringify(geo));
// he chose a compact board over a tall page, so what matters is that the two
// teams fit in ONE page width and the portraits stay modest
const shape=await p.evaluate(()=>{
  const s=[...document.querySelectorAll(".dside")].map(e=>e.getBoundingClientRect());
  const pick=document.querySelector(".dav").getBoundingClientRect();
  return {sideBySide:s.length===2&&Math.abs(s[0].top-s[1].top)<4,
    pickW:+pick.width.toFixed(0), simH:+document.getElementById("poolSimCard")
      .getBoundingClientRect().height.toFixed(0), screen:window.innerHeight};});
ok("dua tim sejajar dalam satu lebar halaman", shape.sideBySide, JSON.stringify(shape));
ok("portret pick ukuran wajar (<140px)", shape.pickW<140, shape.pickW+"px");
ok("kartu simulasi ga makan setengah layar", shape.simH<shape.screen*0.5,
   shape.simH+" dari "+shape.screen);

// --- empty board: 8 ban slots + 10 pick slots, nothing filled
let st=await p.evaluate(()=>({sides:document.querySelectorAll(".dside").length,
  bans:document.querySelectorAll(".drow.p-bans .dslot").length,
  picks:document.querySelectorAll(".dpick").length,
  filled:document.querySelectorAll(".dslot.on,.dpick.on").length,
  lanes:document.querySelectorAll(".dlane").length,
  lanesOn:document.querySelectorAll(".dlane.on").length}));
ok("dua sisi", st.sides===2, st.sides);
ok("4 slot ban + 5 slot pick tiap sisi", st.bans===8&&st.picks===10, `${st.bans}b ${st.picks}p`);
ok("awalnya kosong semua", st.filled===0&&st.lanesOn===0, JSON.stringify(st));
ok("strip lane 5 tiap sisi", st.lanes===10, st.lanes);

// --- click a hero in the pool -> it shows up in the sim immediately
const id=await p.evaluate(()=>{
  const t=document.querySelector('.poolblk[data-side="mine"] .pt:not(:disabled)');
  const id=t.dataset.id; t.click(); return id;});
await p.waitForTimeout(300);
st=await p.evaluate(()=>({filled:document.querySelectorAll(".dslot.on,.dpick.on").length,
  firstBanSide:document.querySelector(".dside.b .drow.p-bans .dslot.on")?"mine":"none",
  fp:document.querySelectorAll(".dfp").length,
  fpSide:document.querySelector(".dside.b .dfp")?"mine":"other"}));
ok("klik di pool langsung nongol di simulasi", st.filled===1, st.filled);
ok("masuk ke slot BAN sisi kita", st.firstBanSide==="mine", st.firstBanSide);
ok("badge FIRST PICK nempel ke yang ngeklik duluan", st.fp===1&&st.fpSide==="mine", JSON.stringify(st));

// --- play a full game, check slots and lane strip
const g=await p.evaluate(()=>{
  for(let i=0;i<20;i++){
    const gm=poolCur(),pi=poolPhase(gm); if(pi>=PPH.length)break;
    const ph=PPH[pi], side=poolCount(gm,ph.k,"mine")<ph.q?"mine":"theirs";
    /* pas fase pick, ambil dari lane yang masih kosong — kalau asal ambil
       tile pertama, lima pick bisa selane semua dan strip lane-nya nggak
       keuji */
    let t=null;
    if(ph.p==="pick"){
      const open=LANES.filter(l=>!laneAssign(poolSideP(gm,side).map(i=>byId.get(i))).has(l));
      t=[...document.querySelectorAll(`.poolblk[data-side="${side}"] .pt:not(:disabled)`)]
        .find(e=>{const l=lanesOf(byId.get(e.dataset.id))[0]; return open.includes(l);});
    }
    if(!t) t=document.querySelector(`.poolblk[data-side="${side}"] .pt:not(:disabled)`);
    if(t)t.click();}
  return {bansOn:document.querySelectorAll(".drow.p-bans .dslot.on").length,
    picksOn:document.querySelectorAll(".dpick.on").length,
    lanesOn:document.querySelectorAll(".dlane.on").length,
    names:[...document.querySelectorAll(".dpick.on .dtx b")].filter(e=>!e.classList.contains("dim")).length};});
ok("8 ban keisi", g.bansOn===8, g.bansOn);
ok("10 pick keisi", g.picksOn===10, g.picksOn);
ok("tiap pick ada namanya", g.names===10, g.names);
ok("5 pick nutup 5 lane tiap sisi", g.lanesOn===10, g.lanesOn);

// --- undo rolls the sim back too
await p.click("#poolUndo"); await p.waitForTimeout(300);
ok("undo ngosongin slot terakhir",
   (await p.evaluate(()=>document.querySelectorAll(".dpick.on").length))===9);

// --- history column holds only games now
ok("kolom kanan cuma riwayat", (await p.locator(".poolside .sugbox").count())===0);
ok("riwayat masih jalan", (await p.locator(".hgame").count())>=1);

ok("ga ada error JS", errs.length===0, errs.slice(0,3).join(" | "));
console.log(T.every(Boolean)?"\n>>> SEMUA LULUS":`\n>>> ${T.filter(x=>!x).length} GAGAL`);
await b.close();
