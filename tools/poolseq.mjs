import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1700,height:1000}});
const errs=[]; p.on("pageerror",e=>errs.push(e.message));
p.on("console",m=>{const t=m.text(); if(m.type()==="error"&&!/net::ERR/.test(t)) errs.push(t)});
await p.goto("http://localhost:8731/hok-draft.html"); await p.waitForTimeout(2800);
const T=[]; const ok=(n,v,x="")=>{T.push(v);console.log(`${v?"ok  ":"FAIL"} ${n}${x?"   ("+x+")":""}`)};
const reset=(fp="mine")=>p.evaluate(f=>{poolSheet=poolBlank();poolSetFirst(f);poolRender();},fp);
/* click n times, ALWAYS in the same column — this is how he actually works */
const spam=(col,n)=>p.evaluate(({col,n})=>{
  for(let i=0;i<n;i++){
    const t=document.querySelector(`.poolblk[data-side="${col}"] .pt:not(:disabled)`);
    if(!t) break; t.click();
  }
  return poolCur().log.map(e=>e.s[0]+":"+e.ph);
},{col,n});

await reset();

// ===== the bug he reported: all clicks on the left must still alternate =====
let log=await spam("mine",4);
ok("4 klik di kolom KIRI doang -> ban gantian 2-2",
   log.join(" ")==="m:b1 t:b1 m:b1 t:b1", log.join(" "));
ok("bukan 4x tim kiri", log.filter(x=>x[0]==="m").length===2, log.join(" "));

log=await spam("mine",6);
ok("lanjut 6 klik kiri -> Pick 1 pola A B B A A B",
   log.slice(4).join(" ")==="m:p1 t:p1 t:p1 m:p1 m:p1 t:p1", log.slice(4).join(" "));

log=await spam("mine",8);
ok("18 langkah: 4 ban + 5 pick TIAP sisi",
   log.filter(x=>x==="m:b1"||x==="m:b2").length===4 &&
   log.filter(x=>x==="t:b1"||x==="t:b2").length===4 &&
   log.filter(x=>x[0]==="m"&&x[2]==="p").length===5 &&
   log.filter(x=>x[0]==="t"&&x[2]==="p").length===5,
   log.join(" "));
ok("urutannya persis SEQ",
   await p.evaluate(()=>poolCur().log.every((e,i)=>e.s===poolSideAt(poolCur(),i))));

// ===== first pick is ASKED, not inferred =====
await p.evaluate(()=>{poolSheet=poolBlank();poolRender();});
await p.waitForTimeout(300);
ok("game baru nanya first pick dulu",
   /first pick atau second/i.test(await p.locator("#poolStatus").textContent()),
   await p.locator("#poolStatus").textContent());
ok("belum dijawab -> ga ada yang keklik",
   (await p.evaluate(()=>document.querySelectorAll(".pt:not(:disabled)").length))===0);
const n0=await p.evaluate(()=>poolCur().log.length);
await p.evaluate(()=>{const t=document.querySelector(".pt"); t.disabled=false; t.click();});
await p.waitForTimeout(300);
ok("klik paksa pun ditolak sebelum dijawab",
   (await p.evaluate(()=>poolCur().log.length))===n0);

await p.locator("#poolStatus button",{hasText:"Second pick"}).click(); await p.waitForTimeout(400);
ok("jawab 'Second pick' -> lawan yang duluan",
   (await p.evaluate(()=>poolFirst(poolCur())))==="theirs");
await spam("mine",4);
log=await p.evaluate(()=>poolCur().log.map(e=>e.s[0]));
ok("urutannya kebalik, walau diklik di kiri semua", log.join("")==="tmtm", log.join(""));

await reset("mine");
ok("jawab 'First pick' -> kita duluan",
   (await p.evaluate(()=>poolFirst(poolCur())))==="mine");
await spam("mine",2);
ok("ban pertama punya kita", (await p.evaluate(()=>poolCur().log[0].s))==="mine");

// ===== ban both sides, pick own side only (GBP), taken blocks everyone =====
await reset();
await spam("mine",18);
const st=await p.evaluate(()=>{
  const gm=poolCur();
  const ban=gm.log.find(e=>e.ph[0]==="b").id;
  const myPick=gm.log.find(e=>e.s==="mine"&&e.ph[0]==="p").id;
  const c=(s,id)=>{const e=document.querySelector(`.poolblk[data-side="${s}"] .pt[data-id="${id}"]`);
    return e?[...e.classList].filter(x=>x!=="pt").sort().join("+"):"?";};
  return {banL:c("mine",ban),banR:c("theirs",ban),pkL:c("mine",myPick),pkR:c("theirs",myPick)};
});
ok("ban nutup dua kolom", /p-ban/.test(st.banL)&&/p-ban/.test(st.banR), st.banL+" / "+st.banR);
ok("pick kita kecoret di kolom kita", /p-pick/.test(st.pkL), st.pkL);
ok("pick kita = redup polos di kolom lawan", /p-gone/.test(st.pkR), st.pkR);
ok("nanya siapa menang", await p.locator(".hask").isVisible());

await p.locator(".hask button",{hasText:"Dominator"}).click(); await p.waitForTimeout(450);
await p.click("#poolNext"); await p.waitForTimeout(500);
ok("game 2 nanya lagi",
   /first pick atau second/i.test(await p.locator("#poolStatus").textContent()),
   await p.locator("#poolStatus").textContent());
const g2=await p.evaluate(()=>({fp:poolFirst(poolCur()),n:poolSheet.games.length,
  step:poolStep(poolCur()),
  gbpL:document.querySelectorAll('.poolblk[data-side="mine"] .pt.p-pick').length,
  gbpR:document.querySelectorAll('.poolblk[data-side="theirs"] .pt.p-pick').length,
  ban:document.querySelectorAll(".pt.p-ban").length}));
ok("game 2 mulai bersih, FP belum dijawab", g2.fp===null&&g2.step===0&&g2.n===2, JSON.stringify(g2));
ok("ban balik normal di game 2", g2.ban===0, g2.ban);
ok("GBP nempel 5 tiap sisi", g2.gbpL===5&&g2.gbpR===5, `${g2.gbpL}/${g2.gbpR}`);

await p.evaluate(()=>poolSetFirst("mine")); await p.waitForTimeout(300);
// ===== a hero we locked by GBP is still clickable when it's THEIR turn =====
await p.evaluate(()=>{                       // make it the enemy's turn
  const t=document.querySelector('.poolblk[data-side="mine"] .pt:not(:disabled)'); t.click();
});
await p.waitForTimeout(300);
const theirTurn=await p.evaluate(()=>{
  const gm=poolCur(), k=poolStep(gm);
  const mine=[...poolPicks("mine")][0];
  const e=document.querySelector(`.poolblk[data-side="mine"] .pt[data-id="${mine}"]`);
  return {act:poolSideAt(gm,k),crossed:e.classList.contains("p-pick"),clickable:!e.disabled};
});
ok("giliran lawan", theirTurn.act==="theirs", theirTurn.act);
ok("hero yang kita coret tetep keklik pas giliran lawan",
   theirTurn.crossed&&theirTurn.clickable, JSON.stringify(theirTurn));

// ===== persistence, incl. the side recomputation on load =====
await p.fill("#poolVs","HYVE"); await p.waitForTimeout(900);
const pre=await p.evaluate(()=>({id:poolSheet.id,n:poolSheet.games.length,
  sides:poolSheet.games[0].log.map(e=>e.s[0]).join("")}));
await p.reload(); await p.waitForTimeout(2800);
const post=await p.evaluate(()=>({id:poolSheet.id,n:poolSheet.games.length,
  sides:poolSheet.games[0].log.map(e=>e.s[0]).join(""),vs:poolSheet.vs}));
ok("selamat dari reload, sisi-sisinya tetep",
   post.id===pre.id&&post.n===pre.n&&post.sides===pre.sides&&post.vs==="HYVE",
   JSON.stringify(post));

ok("ga ada error JS", errs.length===0, errs.slice(0,3).join(" | "));
console.log(T.every(Boolean)?"\n>>> SEMUA LULUS":`\n>>> ${T.filter(x=>!x).length} GAGAL`);
await b.close();
