/* Skenario yang dilaporin: tim kita udah pake Lapu di game sebelumnya, jadi
   kecoret. Di game berikutnya kita mau NGE-BAN Lapu biar lawan nggak dapet —
   karena buat lawan dia masih kebuka. GBP ngunci pick, bukan ban. */
import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1700,height:1000}});
const errs=[]; p.on("pageerror",e=>errs.push(e.message));
p.on("console",m=>{const t=m.text(); if(m.type()==="error"&&!/net::ERR/.test(t)) errs.push(t)});
await p.goto("http://localhost:8731/hok-draft.html"); await p.waitForTimeout(2800);
const T=[]; const ok=(n,v,x="")=>{T.push(v);console.log(`${v?"ok  ":"FAIL"} ${n}${x?"   ("+x+")":""}`)};

// game 1: play it out with every click on the LEFT column, then we win
const g1=await p.evaluate(()=>{
  poolSheet=poolBlank(); poolRender();
  for(let i=0;i<18;i++){
    const t=document.querySelector('.poolblk[data-side="mine"] .pt:not(:disabled)');
    if(t)t.click();}
  poolWin(0,"mine"); poolNextGame();
  const gm=poolSheet.games[0];
  return {lapu:gm.log.find(e=>e.s==="mine"&&e.ph[0]==="p").id,
          theirs:gm.log.find(e=>e.s==="theirs"&&e.ph[0]==="p").id};
});
await p.waitForTimeout(500);
const lapu=g1.lapu;

// game 2, Ban 1 -> the hero we used must be crossed but STILL bannable
let st=await p.evaluate(id=>{
  const e=document.querySelector(`.poolblk[data-side="mine"] .pt[data-id="${id}"]`);
  const gm=poolCur();
  return {ph:poolPhAt(poolStep(gm)).p, cls:[...e.classList].filter(c=>c!=="pt").join("+"),
          disabled:e.disabled, title:e.title};},lapu);
ok("game 2 mulai di fase ban", st.ph==="ban", st.ph);
ok("hero yang pernah kita pake kecoret", /p-pick/.test(st.cls), st.cls);
ok("TAPI tetep bisa diklik buat diban", !st.disabled, "disabled="+st.disabled);
ok("tooltip bilang masih bisa diban", /masih bisa diban|nge-ban/.test(st.title), st.title);

// actually ban it
await p.evaluate(id=>{
  document.querySelector(`.poolblk[data-side="mine"] .pt[data-id="${id}"]`).click();},lapu);
await p.waitForTimeout(350);
st=await p.evaluate(id=>{
  const gm=poolCur();
  const L=document.querySelector(`.poolblk[data-side="mine"] .pt[data-id="${id}"]`);
  const R=document.querySelector(`.poolblk[data-side="theirs"] .pt[data-id="${id}"]`);
  return {logged:gm.log.some(e=>e.id===id&&e.ph[0]==="b"),
          left:[...L.classList].filter(c=>c!=="pt").join("+"),
          right:[...R.classList].filter(c=>c!=="pt").join("+"),
          title:L.title};},lapu);
ok("ban-nya kecatet", st.logged);
ok("kolom kita: ban menang atas coretan", /p-ban/.test(st.left)&&!/p-pick/.test(st.left), st.left);
ok("kolom lawan juga ketutup", /p-ban/.test(st.right), st.right);
ok("tooltip nyebut dua-duanya", /keban/.test(st.title)&&/pernah kita pake/.test(st.title), st.title);

// ---- pick phase: the same hero must be locked for US but open for THEM
await p.evaluate(()=>{                       // finish Ban 1
  for(let i=0;i<4;i++){
    const gm=poolCur(); if(poolPhAt(poolStep(gm)).p!=="ban") break;
    const t=document.querySelector('.poolblk[data-side="mine"] .pt:not(:disabled)');
    if(t)t.click();}
});
await p.waitForTimeout(350);
// use a hero we picked in g1 that is NOT banned this game
const other=await p.evaluate(()=>{
  const bans=poolBans(poolCur());
  return [...poolPicks("mine")].find(id=>!bans.has(id));});
st=await p.evaluate(id=>{
  const gm=poolCur(), k=poolStep(gm);
  const e=document.querySelector(`.poolblk[data-side="mine"] .pt[data-id="${id}"]`);
  return {ph:poolPhAt(k).p, act:poolSideAt(gm,k),
          cls:[...e.classList].filter(c=>c!=="pt").join("+"), disabled:e.disabled};},other);
ok("sekarang fase pick", st.ph==="pick", st.ph);
const forUs=st.act==="mine";
ok("pas giliran KITA, hero GBP kita kekunci", !forUs||st.disabled,
   `act=${st.act} disabled=${st.disabled}`);
// step forward until it's their turn, then it must be open again
await p.evaluate(()=>{
  const gm=poolCur();
  if(poolSideAt(gm,poolStep(gm))==="mine"){
    const t=document.querySelector('.poolblk[data-side="mine"] .pt:not(:disabled)');
    if(t)t.click();}});
await p.waitForTimeout(350);
st=await p.evaluate(id=>{
  const gm=poolCur(), k=poolStep(gm);
  const e=document.querySelector(`.poolblk[data-side="mine"] .pt[data-id="${id}"]`);
  return {act:poolSideAt(gm,k),disabled:e.disabled,
          cls:[...e.classList].filter(c=>c!=="pt").join("+")};},other);
ok("pas giliran LAWAN, hero itu kebuka lagi (GBP cuma per-tim)",
   st.act!=="theirs"||!st.disabled, JSON.stringify(st));

ok("ga ada error JS", errs.length===0, errs.slice(0,3).join(" | "));
console.log(T.every(Boolean)?"\n>>> SEMUA LULUS":`\n>>> ${T.filter(x=>!x).length} GAGAL`);
await b.close();
