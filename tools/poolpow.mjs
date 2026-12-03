import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1700,height:1050}});
const errs=[]; p.on("pageerror",e=>errs.push(e.message));
p.on("console",m=>{const t=m.text(); if(m.type()==="error"&&!/net::ERR/.test(t)) errs.push(t)});
await p.goto("http://localhost:8731/hok-draft.html"); await p.waitForTimeout(2800);
const T=[]; const ok=(n,v,x="")=>{T.push(v);console.log(`${v?"ok  ":"FAIL"} ${n}${x?"   ("+x+")":""}`)};

const fx=await p.evaluate(()=>{
  const t=freshTeam(); t.name="HYVE"; teams.unshift(t); saveTeam(t);
  const jg=heroes.filter(h=>lanesOf(h)[0]==="jungle").slice(0,3).map(h=>h.id);
  const md=heroes.filter(h=>lanesOf(h)[0]==="mid").slice(0,1).map(h=>h.id);
  teamOpen=t.id; teamTab="pow"; setView("team"); renderTeams();
  return {jg,md};
});
await p.waitForTimeout(800);

// ---- the board shape he described: rows = lanes, 3 columns
let st=await p.evaluate(()=>({
  heads:[...document.querySelectorAll(".powh")].map(e=>e.textContent),
  lanes:[...document.querySelectorAll(".powlane")].map(e=>e.textContent),
  cells:document.querySelectorAll(".powcell").length,
  keys:[...document.querySelectorAll(".powcell")].slice(0,3).map(e=>e.dataset.k)}));
ok("tiga kolom POWER/GREAT/TRASH", st.heads.join(",")==="POWER,GREAT,TRASH", st.heads.join(","));
ok("lima baris lane", st.lanes.length===5, st.lanes.join(","));
ok("15 petak", st.cells===15, st.cells);
ok("key petaknya lane:nilai", /^clash:(power|great|trash)$/.test(st.keys[0]), st.keys.join(" "));

// ---- stats and the board are separate sections
await p.evaluate(()=>{teamTab="stats"; renderTeams();}); await p.waitForTimeout(500);
ok("tab Statistik nyembunyiin papan", (await p.locator(".powcell").count())===0);
await p.evaluate(()=>{teamTab="pow"; renderTeams();}); await p.waitForTimeout(600);
ok("tab Hero power nyembunyiin statistik",
   await p.evaluate(()=>{const b=document.querySelector("#teamDetail > div:not(.dtop):not(.tsw)");
     return !!b&&b.hidden;}));

// ---- click-to-place
await p.evaluate(id=>{powPick=id; renderPowBoard();},fx.jg[0]);
await p.evaluate(()=>{const c=document.querySelector('.powcell[data-k="jungle:power"]');
  c.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,clientX:0,clientY:0}));});
await p.waitForTimeout(400);
st=await p.evaluate(id=>({in:teams.find(t=>t.name==="HYVE").power.jungle.power.includes(id),
  chips:document.querySelectorAll('.powcell[data-k="jungle:power"] .hc').length}),fx.jg[0]);
ok("klik hero lalu klik petak = ketaruh", st.in&&st.chips===1, JSON.stringify(st));

// ---- one hero lives in exactly one cell
await p.evaluate(id=>powPut(id,"jungle:trash",null),fx.jg[0]);
await p.waitForTimeout(350);
st=await p.evaluate(id=>{const t=teams.find(x=>x.name==="HYVE");
  let n=0; LANES.forEach(l=>POW_DEF.forEach(([k])=>{ if(t.power[l][k].includes(id)) n++; }));
  return {n,where:JSON.stringify(powWhere(t,id))};},fx.jg[0]);
ok("pindah petak ga ninggalin salinan", st.n===1, st.n+" "+st.where);

// ---- pool hides what is already placed
const pool=await p.evaluate(id=>{
  const e=document.querySelector(`#powPool .hc[data-id="${id}"]`);
  return {hidden:e?e.hidden:"missing"};},fx.jg[0]);
ok("hero yang udah ketaruh ilang dari kolam", pool.hidden===true, JSON.stringify(pool));

// ---- drag uses the shared engine, not a copy
ok("papan power kedaftar di mesin seret yang sama",
   await p.evaluate(()=>!!DRAG_HOST.pow&&!!DRAG_HOST.tier&&DRAG_HOST.pow.sel===".powcell"));

// ---- highlight in the draft, graded
await p.evaluate(fx=>{
  const t=teams.find(x=>x.name==="HYVE");
  t.power=powBlank();
  t.power.jungle.power=[fx.jg[0]]; t.power.jungle.great=[fx.jg[1]];
  t.power.jungle.trash=[fx.jg[2]]; saveTeam(t);
  setView("pool"); poolSheet=poolBlank(); poolSetFirst("mine"); poolSheet.vs="HYVE"; poolRender();},fx);
await p.waitForTimeout(700);
const mark=id=>p.evaluate(i=>{
  const q=s=>{const e=document.querySelector(`.poolblk[data-side="${s}"] .pt[data-id="${i}"]`);
    if(!e) return "?"; const t=e.querySelector(".ppow");
    return t?t.textContent+":"+[...t.classList].filter(c=>c.startsWith("pg-")).join(""):"";};
  return {left:q("mine"),right:q("theirs"),
    title:(document.querySelector(`.poolblk[data-side="theirs"] .pt[data-id="${i}"]`)||{}).title||""};},id);
let m=await mark(fx.jg[0]);
ok("POWER ketandain P ungu di kolom lawan", m.right==="P:pg-power", JSON.stringify(m));
// the three grades must look different, not just carry different letters
const look=await p.evaluate(fx=>{
  const c=(i)=>{const e=document.querySelector(`.poolblk[data-side="theirs"] .pt[data-id="${i}"]`);
    return e?[...e.classList].filter(x=>x.startsWith("pw-")).join(""):"?";};
  /* GREAT animasinya di lapisan ::after, bukan di petaknya — portretnya
     nutup seluruh petak jadi warnanya harus ditaruh di atas dia */
  const anim=i=>{const e=document.querySelector(`.poolblk[data-side="theirs"] .pt[data-id="${i}"]`);
    if(!e) return "?";
    const own=getComputedStyle(e).animationName, aft=getComputedStyle(e,"::after").animationName;
    return [own,aft].filter(x=>x&&x!=="none").join("+")||"none";};
  return {p:c(fx.jg[0]),g:c(fx.jg[1]),t:c(fx.jg[2]),
          animP:anim(fx.jg[0]),animG:anim(fx.jg[1]),animT:anim(fx.jg[2])};},fx);
ok("tiga nilai tiga kelas beda",
   look.p==="pw-power"&&look.g==="pw-great"&&look.t==="pw-trash", JSON.stringify(look));
/* dua-duanya gerak, tapi geraknya HARUS beda — itu yang bikin nggak ketuker */
ok("POWER berkobar + berkedip", /powblaze/.test(look.animP)&&/powflick/.test(look.animP), look.animP);
ok("GREAT bernapas, bukan berkobar",
   look.animG==="greatbreath"&&!/blaze|flick/.test(look.animG), look.animG);
ok("gerak POWER beda dari gerak GREAT", look.animP!==look.animG);
ok("TRASH diem", look.animT==="none", look.animT);
ok("prioritas ga ditandain lagi di pool",
   (await p.evaluate(()=>document.querySelectorAll(".pt.p-prio").length))===0);
ok("kolom kita bersih", m.left==="", m.left);
ok("tooltip jelasin artinya", /Hero power mereka/.test(m.title), m.title);
ok("GREAT ketandain G", (await mark(fx.jg[1])).right==="G:pg-great");
m=await mark(fx.jg[2]);
ok("TRASH ketandain T", m.right==="T:pg-trash", m.right);
ok("TRASH tooltip bilang mereka lemah", /lemah/.test(m.title), m.title);
await p.fill("#poolVs","RRQ"); await p.waitForTimeout(600);
ok("tim lain -> tanda ilang", (await mark(fx.jg[0])).right==="");

ok("ga ada error JS", errs.length===0, errs.slice(0,3).join(" | "));
console.log(T.every(Boolean)?"\n>>> SEMUA LULUS":`\n>>> ${T.filter(x=>!x).length} GAGAL`);
await b.close();
