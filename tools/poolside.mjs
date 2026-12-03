/* Yang dilaporin: Dominator dipilih SECOND pick, tapi layarnya masih naro
   Dominator di kiri/atas. Harusnya ngikut sisi draft — first pick kiri. */
import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1700,height:1050}});
const errs=[]; p.on("pageerror",e=>errs.push(e.message));
p.on("console",m=>{const t=m.text(); if(m.type()==="error"&&!/net::ERR/.test(t)) errs.push(t)});
await p.goto("http://localhost:8731/hok-draft.html"); await p.waitForTimeout(2800);
const T=[]; const ok=(n,v,x="")=>{T.push(v);console.log(`${v?"ok  ":"FAIL"} ${n}${x?"   ("+x+")":""}`)};

const layout=()=>p.evaluate(()=>{
  const by=s=>document.querySelector(`.poolblk[data-side="${s}"]`);
  const ord=s=>{const e=by(s); return e?+getComputedStyle(e).order:null;};
  const tone=s=>{const e=by(s); return e?(e.classList.contains("b")?"biru":e.classList.contains("r")?"merah":"-"):"?";};
  const sim=s=>{const e=[...document.querySelectorAll(".dside")]
      .find(x=>x.querySelector("b")&&x.querySelector("b").textContent===(s==="mine"?US:THEM()));
    return e?+getComputedStyle(e).order:null;};
  const hist=[...document.querySelectorAll(".hgame.on .hlab")].map(e=>e.textContent);
  return {ordMine:ord("mine"),ordTheirs:ord("theirs"),
          toneMine:tone("mine"),toneTheirs:tone("theirs"),
          simMine:sim("mine"),simTheirs:sim("theirs"),hist};
});

// ---- Dominator FIRST pick: kita di kiri
await p.evaluate(()=>{poolSheet=poolBlank(); poolSheet.vs="HYVE"; poolSetFirst("mine"); poolRender();});
await p.waitForTimeout(500);
let L=await layout();
ok("FP kita -> Dominator di kiri", L.ordMine===0&&L.ordTheirs===1, JSON.stringify(L));
ok("first pick dapet warna biru", L.toneMine==="biru"&&L.toneTheirs==="merah",
   L.toneMine+"/"+L.toneTheirs);
ok("simulasi ikut urutannya", L.simMine===0&&L.simTheirs===1, `${L.simMine}/${L.simTheirs}`);

// ---- Dominator SECOND pick: kita pindah ke kanan
await p.evaluate(()=>{poolSheet=poolBlank(); poolSheet.vs="HYVE"; poolSetFirst("theirs"); poolRender();});
await p.waitForTimeout(500);
L=await layout();
ok("FP lawan -> Dominator pindah ke KANAN", L.ordMine===1&&L.ordTheirs===0, JSON.stringify(L));
ok("warnanya ikut sisi, bukan tim", L.toneTheirs==="biru"&&L.toneMine==="merah",
   L.toneMine+"/"+L.toneTheirs);
ok("simulasi ikut kebalik", L.simMine===1&&L.simTheirs===0, `${L.simMine}/${L.simTheirs}`);

// ---- history: first pick di baris atas
await p.evaluate(()=>{
  const t=document.querySelector('.poolblk[data-side="mine"] .pt:not(:disabled)'); t.click();});
await p.waitForTimeout(500);
L=await layout();
ok("ban pertama kecatet buat HYVE (first pick)",
   (await p.evaluate(()=>poolCur().log[0].s))==="theirs");
ok("history naro HYVE di baris ATAS", L.hist[0]==="HYVE"&&L.hist[1]==="Dominator",
   JSON.stringify(L.hist));

// ---- power marks on BOTH columns, each from its own team
const fx=await p.evaluate(()=>{
  const mk=(nm,ids)=>{const t=freshTeam(); t.name=nm; t.power=powBlank();
    t.power.jungle.power=[ids[0]]; t.power.jungle.great=[ids[1]];
    teams.unshift(t); saveTeam(t); return t;};
  const jg=heroes.filter(h=>lanesOf(h)[0]==="jungle").map(h=>h.id);
  mk("Dominator",[jg[0],jg[1]]); mk("HYVE",[jg[4],jg[5]]);
  poolSheet=poolBlank(); poolSheet.vs="HYVE"; poolSetFirst("mine"); poolRender();
  return {usP:jg[0],usG:jg[1],foeP:jg[4],foeG:jg[5]};
});
await p.waitForTimeout(700);
const badge=(side,id)=>p.evaluate(({side,id})=>{
  const e=document.querySelector(`.poolblk[data-side="${side}"] .pt[data-id="${id}"]`);
  if(!e) return "?"; const t=e.querySelector(".ppow");
  return (t?t.textContent:"")+"|"+(e.title.split("·").pop()||"").trim();},{side,id});
ok("power Dominator nyala di kolom KITA", (await badge("mine",fx.usP)).startsWith("P"),
   await badge("mine",fx.usP));
ok("tooltipnya bilang 'kita'", /kita/i.test(await badge("mine",fx.usP)), await badge("mine",fx.usP));
ok("power HYVE nyala di kolom LAWAN", (await badge("theirs",fx.foeP)).startsWith("P"),
   await badge("theirs",fx.foeP));
ok("tooltipnya bilang 'mereka'", /mereka/i.test(await badge("theirs",fx.foeP)),
   await badge("theirs",fx.foeP));
ok("power kita ga bocor ke kolom lawan", (await badge("theirs",fx.usP)).startsWith("|"),
   await badge("theirs",fx.usP));
ok("power lawan ga bocor ke kolom kita", (await badge("mine",fx.foeP)).startsWith("|"),
   await badge("mine",fx.foeP));

// ---- GREAT must actually be visible, not just a letter
const vis=await p.evaluate(id=>{
  const e=document.querySelector(`.poolblk[data-side="mine"] .pt[data-id="${id}"]`);
  const a=getComputedStyle(e,"::after");
  return {anim:a.animationName,bg:a.backgroundColor,content:a.content};},fx.usG);
/* dua hal yang diminta: pendar POWER nggak boleh nyiprat jauh, dan merah
   GREAT harus di PINGGIR — bukan diguyur ke portretnya, biar nggak nyaru
   sama hero keban yang kotaknya merah penuh */
const look2=await p.evaluate(({g,pz})=>{
  /* cuma token yang berakhiran px — kalau nggak, angka di rgb() ikut
     kebaca sebagai ukuran dan hasilnya ngaco */
  const px=s=>[...s.matchAll(/(-?[\d.]+)px/g)].map(m=>Math.abs(parseFloat(m[1])));
  const gel=document.querySelector(`.poolblk[data-side="mine"] .pt[data-id="${g}"]`);
  const pel=document.querySelector(`.poolblk[data-side="mine"] .pt[data-id="${pz}"]`);
  const ban=document.createElement("div");
  return {gAnim:getComputedStyle(gel).animationName,
    gAfter:getComputedStyle(gel,"::after").content,
    gHero:getComputedStyle(gel.querySelector(".ph")).filter,
    pShadow:getComputedStyle(pel).boxShadow,
    pSpread:Math.max(0,...px(getComputedStyle(pel).boxShadow))};},{g:fx.usG,pz:fx.usP});
ok("GREAT masih bernapas", look2.gAnim==="greatbreath", look2.gAnim);
ok("GREAT ga nutupin portret lagi", look2.gAfter==="none", look2.gAfter);
ok("pendar POWER ga nyiprat jauh (<=24px)", look2.pSpread<=24, look2.pSpread+"px");

ok("ga ada error JS", errs.length===0, errs.slice(0,3).join(" | "));
console.log(T.every(Boolean)?"\n>>> SEMUA LULUS":`\n>>> ${T.filter(x=>!x).length} GAGAL`);
await b.close();
