import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1700,height:1000}});
const errs=[]; p.on("pageerror",e=>errs.push(e.message));
p.on("console",m=>{const t=m.text(); if(m.type()==="error"&&!/net::ERR/.test(t)) errs.push(t)});
await p.goto("http://localhost:8731/hok-draft.html"); await p.waitForTimeout(2800);
const T=[]; const ok=(n,v,x="")=>{T.push(v);console.log(`${v?"ok  ":"FAIL"} ${n}${x?"   ("+x+")":""}`)};
const reset=()=>p.evaluate(()=>{poolSheet=poolBlank();poolRender();});
// click the Nth still-clickable tile on a side
const hit=(side,n=0)=>p.evaluate(({side,n})=>{
  const t=[...document.querySelectorAll(`.poolblk[data-side="${side}"] .pt:not(:disabled)`)][n];
  if(!t) return null; const id=t.dataset.id; t.click(); return id;
},{side,n});
const open=side=>p.evaluate(s=>
  document.querySelectorAll(`.poolblk[data-side="${s}"] .pt:not(:disabled)`).length,side);
const cls=(side,id)=>p.evaluate(({side,id})=>{
  const e=document.querySelector(`.poolblk[data-side="${side}"] .pt[data-id="${id}"]`);
  return e?[...e.classList].filter(c=>c!=="pt").sort().join("+")||"(plain)":"missing";},{side,id});

await reset();

// --- quotas add up to the sequence he described
const q=await p.evaluate(()=>PPH.map(x=>x.k+":"+x.p+":"+x.q).join(" "));
ok("fase = ban2 pick3 ban2 pick2", q==="b1:ban:2 p1:pick:3 b2:ban:2 p2:pick:2", q);
ok("total 4 ban + 5 pick per sisi",
   await p.evaluate(()=>{const b=PPH.filter(x=>x.p==="ban").reduce((a,x)=>a+x.q,0),
     k=PPH.filter(x=>x.p==="pick").reduce((a,x)=>a+x.q,0); return b===4&&k===5;}));

// --- no dimming: BOTH columns clickable from the very start
ok("dua kolom kebuka dari awal", (await open("mine"))>100 && (await open("theirs"))>100,
   `mine=${await open("mine")} theirs=${await open("theirs")}`);

// --- first pick = whoever clicks first
await hit("theirs");
ok("lawan klik duluan -> FP lawan", (await p.evaluate(()=>poolFirst(poolCur())))==="theirs");
await p.click("#poolUndo"); await p.waitForTimeout(250);
ok("undo ngosongin FP lagi", (await p.evaluate(()=>poolFirst(poolCur())))===null);
await hit("mine");
ok("kita klik duluan -> FP kita", (await p.evaluate(()=>poolFirst(poolCur())))==="mine");
ok("kolom lawan tetep kebuka abis kita klik", (await open("theirs"))>100, await open("theirs"));

// --- quota enforcement, free order: finish ALL my bans before they start
await hit("mine");
let st=await p.evaluate(()=>({ph:PPH[poolPhase(poolCur())].k,
  m:poolCount(poolCur(),"b1","mine"),t:poolCount(poolCur(),"b1","theirs")}));
ok("boleh ngabisin jatah sendiri duluan", st.m===2&&st.t===0&&st.ph==="b1", JSON.stringify(st));
const before=await p.evaluate(()=>poolCur().log.length);
await hit("mine");                                     // 3rd ban on my side -> ditolak
ok("klik lewat jatah ditolak", (await p.evaluate(()=>poolCur().log.length))===before);
ok("fase belum maju sebelum dua sisi penuh",
   (await p.evaluate(()=>PPH[poolPhase(poolCur())].k))==="b1");
await hit("theirs"); await hit("theirs");
ok("fase maju pas dua sisi penuh",
   (await p.evaluate(()=>PPH[poolPhase(poolCur())].k))==="p1");

// --- ban blocks both columns
const banId=await p.evaluate(()=>poolCur().log[0].id);
ok("ban = kotak merah di kolom sendiri", /p-ban/.test(await cls("mine",banId)), await cls("mine",banId));
ok("ban nutup kolom lawan juga", /p-ban/.test(await cls("theirs",banId)), await cls("theirs",banId));

// --- finish game 1
const play=async()=>p.evaluate(()=>{
  for(let i=0;i<60;i++){
    const gm=poolCur(), pi=poolPhase(gm); if(pi>=PPH.length) break;
    const ph=PPH[pi];
    const side=poolCount(gm,ph.k,"mine")<ph.q?"mine":"theirs";
    const t=document.querySelector(`.poolblk[data-side="${side}"] .pt:not(:disabled)`);
    if(!t) break; t.click();
  }
  const gm=poolCur();
  return {done:poolDone(gm),n:gm.log.length,
    mine:gm.log.filter(e=>e.s==="mine"&&e.ph[0]==="p").map(e=>e.id),
    theirs:gm.log.filter(e=>e.s==="theirs"&&e.ph[0]==="p").map(e=>e.id),
    bans:gm.log.filter(e=>e.ph[0]==="b").map(e=>e.id)};
});
const g1=await play();
ok("game komplit di 18 langkah", g1.done&&g1.n===18, `${g1.n} langkah`);
ok("8 ban, 5 pick tiap sisi", g1.bans.length===8&&g1.mine.length===5&&g1.theirs.length===5,
   `${g1.bans.length}b ${g1.mine.length}/${g1.theirs.length}p`);
ok("18 hero beda semua", new Set([...g1.bans,...g1.mine,...g1.theirs]).size===18);
ok("pick kita kecoret di kolom kita", /p-pick/.test(await cls("mine",g1.mine[0])), await cls("mine",g1.mine[0]));
ok("pick kita = redup polos di kolom lawan", /p-gone/.test(await cls("theirs",g1.mine[0])), await cls("theirs",g1.mine[0]));
ok("nanya siapa menang", await p.locator(".hask").isVisible());

await p.locator(".hask button",{hasText:"Kita"}).click(); await p.waitForTimeout(500);
ok("skor 1-0", (await p.locator("#poolScore").textContent()).replace(/\s/g,"")==="1–0");

// --- game 2: bans reset, picks stay, FP free again
await p.click("#poolNext"); await p.waitForTimeout(600);
const g2=await p.evaluate(({bans,mine,theirs})=>{
  const c=(s,id)=>{const e=document.querySelector(`.poolblk[data-side="${s}"] .pt[data-id="${id}"]`);
    return e?[...e.classList].filter(x=>x!=="pt").sort().join("+"):"?";};
  return {fp:poolFirst(poolCur()),n:poolSheet.games.length,
    ban:bans.map(id=>c("mine",id)).join("|"),
    myPick:mine.map(id=>c("mine",id)).join("|"),
    foePickMine:theirs.map(id=>c("mine",id)).join("|")};
},g1);
ok("game 2 FP kosong lagi (ga ada tuker otomatis)", g2.fp===null&&g2.n===2, JSON.stringify({fp:g2.fp,n:g2.n}));
ok("BAN balik normal di game 2", g2.ban.split("|").every(c=>c===""), g2.ban);
ok("PICK kita tetep kekunci (GBP)", g2.myPick.split("|").every(c=>c==="p-pick"), g2.myPick);
ok("pick LAWAN bebas lagi buat kita", g2.foePickMine.split("|").every(c=>c===""), g2.foePickMine);

// --- persistence
await p.fill("#poolVs","HYVE"); await p.waitForTimeout(900);
const pre=await p.evaluate(()=>({id:poolSheet.id,n:poolSheet.games.length,
  log:poolSheet.games[0].log.length,win:poolSheet.games[0].win}));
await p.reload(); await p.waitForTimeout(2800);
const post=await p.evaluate(()=>({id:poolSheet.id,n:poolSheet.games.length,
  log:poolSheet.games[0].log.length,win:poolSheet.games[0].win,vs:poolSheet.vs,
  cm:document.querySelectorAll('.poolblk[data-side="mine"] .pt.p-pick').length,
  ct:document.querySelectorAll('.poolblk[data-side="theirs"] .pt.p-pick').length}));
ok("selamat dari reload",
   post.id===pre.id&&post.n===pre.n&&post.log===pre.log&&post.win===pre.win&&post.vs==="HYVE",
   JSON.stringify(post));
ok("coretan GBP kegambar lagi, 5 tiap kolom", post.cm===5&&post.ct===5, `mine=${post.cm} theirs=${post.ct}`);

ok("ga ada error JS", errs.length===0, errs.slice(0,3).join(" | "));
console.log(T.every(Boolean)?"\n>>> SEMUA LULUS":`\n>>> ${T.filter(x=>!x).length} GAGAL`);
await b.close();
