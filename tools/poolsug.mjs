import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1700,height:1000}});
const errs=[]; p.on("pageerror",e=>errs.push(e.message));
p.on("console",m=>{const t=m.text(); if(m.type()==="error"&&!/net::ERR/.test(t)) errs.push(t)});
await p.goto("http://localhost:8731/hok-draft.html"); await p.waitForTimeout(2800);
const T=[]; const ok=(n,v,x="")=>{T.push(v);console.log(`${v?"ok  ":"FAIL"} ${n}${x?"   ("+x+")":""}`)};

// Build a controlled relation set. VICTIM is weak against SLAYER (so SLAYER
// beats VICTIM); ALLY combos with PARTNER. Two different lanes so the lane
// filter can be tested separately.
const ids=await p.evaluate(()=>{
  const mid=heroes.filter(h=>lanesOf(h)[0]==="mid").slice(0,3).map(h=>h.id);
  const jg=heroes.filter(h=>lanesOf(h)[0]==="jungle").slice(0,3).map(h=>h.id);
  const [victim,slayer,other]=mid, [ally,partner]=jg;
  heroes.forEach(h=>{ h.weak=[]; h.combo=[]; h.prio=false; });
  byId.get(victim).weak=[slayer];            // "victim LEMAH lawan slayer"
  byId.get(ally).combo=[partner];
  byId.get(partner).combo=[ally];
  byId.get(other).prio=true;
  poolSheet=poolBlank(); poolRender();
  const nm=i=>byId.get(i).name;
  return {victim,slayer,other,ally,partner,
          names:{victim:nm(victim),slayer:nm(slayer),ally:nm(ally),partner:nm(partner)}};
});

// burn through the ban phase so we reach Pick 1
const ban=()=>p.evaluate(()=>{
  for(let i=0;i<8;i++){
    const gm=poolCur(),pi=poolPhase(gm); if(pi>=PPH.length||PPH[pi].p!=="ban") break;
    const ph=PPH[pi], side=poolCount(gm,ph.k,"mine")<ph.q?"mine":"theirs";
    const t=[...document.querySelectorAll(`.poolblk[data-side="${side}"] .pt:not(:disabled)`)]
      .filter(e=>!["victim","slayer","other","ally","partner"].length||true);
    // avoid banning our fixtures
    const skip=window.__fx||[];
    const pick=t.find(e=>!skip.includes(e.dataset.id)); if(!pick) break; pick.click();
  }
});
await p.evaluate(x=>{window.__fx=[x.victim,x.slayer,x.other,x.ally,x.partner];},ids);
await ban();
ok("sampe fase Pick 1", (await p.evaluate(()=>PPH[poolPhase(poolCur())].k))==="p1");

// --- relation direction: enemy picks VICTIM -> SLAYER must be suggested to us
await p.evaluate(v=>poolClick("theirs",v),ids.victim);
await p.waitForTimeout(300);
const tag=await p.evaluate(s=>{
  const e=document.querySelector(`.poolblk[data-side="mine"] .pt[data-id="${s}"] .ptag`);
  return e?e.className+"|"+e.textContent:"none";},ids.slayer);
ok("lawan pick VICTIM -> SLAYER dapet badge C di kolom kita", /p-tc/.test(tag), tag);
const back=await p.evaluate(v=>{
  const e=document.querySelector(`.poolblk[data-side="mine"] .pt[data-id="${v}"] .ptag`);
  return e?e.textContent:"none";},ids.victim);
ok("arah relasi ga kebalik (VICTIM sendiri ga dapet C)", back==="none", back);

const tip=await p.evaluate(s=>{
  const e=document.querySelector(`.poolblk[data-side="mine"] .pt[data-id="${s}"]`);
  return e?e.title:"none";},ids.slayer);
ok("alasannya kebaca di tooltip petaknya", tip.includes(ids.names.victim)&&/ngalahin/.test(tip), tip);
ok("ga ada lagi panel saran di kanan", (await p.locator(".sugitem").count())===0);

// --- combo direction: we pick ALLY -> PARTNER gets K
await p.evaluate(a=>poolClick("mine",a),ids.ally);
await p.waitForTimeout(300);
const ktag=await p.evaluate(x=>{
  const e=document.querySelector(`.poolblk[data-side="mine"] .pt[data-id="${x}"] .ptag`);
  return e?e.className+"|"+e.textContent:"none";},ids.partner);
ok("kita pick ALLY -> PARTNER dapet badge K", /p-tk/.test(ktag), ktag);

// --- lane awareness: ALLY took jungle, so jungle heroes drop out of suggestions
const laneOut=await p.evaluate(x=>{
  const e=document.querySelector(`.poolblk[data-side="mine"] .pt[data-id="${x}"]`);
  return {cls:[...e.classList].join("+"),
    open:LANES.filter(l=>!laneAssign(poolSideP(poolCur(),'mine').map(i=>byId.get(i))).has(l)).join(","),
    inRank:false};},ids.partner);
ok("jungle ilang dari lane kosong", !laneOut.open.includes("jungle"), laneOut.open);

ok("tapi tetep keklik, cuma diturunin", /p-nolane/.test(laneOut.cls), laneOut.cls);

// --- priority
const prio=await p.evaluate(x=>{
  const e=document.querySelector(`.poolblk[data-side="mine"] .pt[data-id="${x}"]`);
  return [...e.classList].join("+");},ids.other);
ok("hero prioritas ketandain di petaknya", /p-prio/.test(prio), prio);



// --- ban phase flips to threats
await p.evaluate(()=>{            // finish Pick 1 both sides
  for(let i=0;i<12;i++){
    const gm=poolCur(),pi=poolPhase(gm); if(pi>=PPH.length||PPH[pi].k!=="p1") break;
    const ph=PPH[pi], side=poolCount(gm,ph.k,"mine")<ph.q?"mine":"theirs";
    const t=document.querySelector(`.poolblk[data-side="${side}"] .pt:not(:disabled)`);
    if(t)t.click();}
});
await p.waitForTimeout(400);
ok("masuk fase Ban 2", (await p.evaluate(()=>PPH[poolPhase(poolCur())].k))==="b2");
ok("fase keliatan di header simulasi",
   /Ban 2/.test(await p.locator("#simPhase").textContent()),
   await p.locator("#simPhase").textContent());

// --- empty-relation honesty
await p.evaluate(()=>{ heroes.forEach(h=>{h.weak=[];h.combo=[];h.prio=false;});
  poolSheet=poolBlank(); poolRender(); });


// lane dimming must NOT apply during ban phases
await p.evaluate(()=>{ heroes.forEach(h=>{h.weak=[];h.combo=[];h.prio=false;});
  poolSheet=poolBlank(); poolRender();
  for(let i=0;i<8;i++){                       // bans done, 3 picks each -> Ban 2
    const gm=poolCur(),pi=poolPhase(gm); if(pi>=PPH.length)break;
    const ph=PPH[pi],side=poolCount(gm,ph.k,"mine")<ph.q?"mine":"theirs";
    const t=document.querySelector(`.poolblk[data-side="${side}"] .pt:not(:disabled)`);
    if(t)t.click();}
  for(let i=0;i<6;i++){
    const gm=poolCur(),pi=poolPhase(gm); if(pi>=PPH.length||PPH[pi].k!=="p1")break;
    const ph=PPH[pi],side=poolCount(gm,ph.k,"mine")<ph.q?"mine":"theirs";
    const t=document.querySelector(`.poolblk[data-side="${side}"] .pt:not(:disabled)`);
    if(t)t.click();}
});
await p.waitForTimeout(400);
const bphase=await p.evaluate(()=>({ph:PPH[poolPhase(poolCur())].k,
  dim:document.querySelectorAll('.poolblk[data-side="mine"] .pt.p-nolane').length,
  open:LANES.filter(l=>!laneAssign(poolSideP(poolCur(),'mine').map(i=>byId.get(i))).has(l)).length}));
ok("di fase Ban 2, lane udah kepake sebagian", bphase.ph==="b2"&&bphase.open<5, JSON.stringify(bphase));
ok("tapi ga ada yang diredupin gara-gara lane pas nge-ban", bphase.dim===0, bphase.dim);

ok("ga ada error JS", errs.length===0, errs.slice(0,3).join(" | "));
console.log(T.every(Boolean)?"\n>>> SEMUA LULUS":`\n>>> ${T.filter(x=>!x).length} GAGAL`);
await b.close();
