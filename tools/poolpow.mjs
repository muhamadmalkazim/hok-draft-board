import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1700,height:1000}});
const errs=[]; p.on("pageerror",e=>errs.push(e.message));
p.on("console",m=>{const t=m.text(); if(m.type()==="error"&&!/net::ERR/.test(t)) errs.push(t)});
await p.goto("http://localhost:8731/hok-draft.html"); await p.waitForTimeout(2800);
const T=[]; const ok=(n,v,x="")=>{T.push(v);console.log(`${v?"ok  ":"FAIL"} ${n}${x?"   ("+x+")":""}`)};

// a team with two players, each with signature heroes
const fx=await p.evaluate(()=>{
  const t=freshTeam(); t.name="HYVE";
  const jg=heroes.filter(h=>lanesOf(h)[0]==="jungle").slice(0,2);
  const md=heroes.filter(h=>lanesOf(h)[0]==="mid").slice(0,1);
  t.players=[{name:"Jo",role:"jungle",heroes:[jg[0].id,jg[1].id]},
             {name:"Rey",role:"mid",heroes:[md[0].id]}];
  teams.unshift(t); saveTeam(t);
  return {jo1:jg[0].id,jo2:jg[1].id,rey:md[0].id,
          names:{jo1:jg[0].name,rey:md[0].name}};
});

// ---- the roster editor round-trips
await p.evaluate(()=>{setView("team"); renderTeams();});
await p.waitForTimeout(500);
await p.evaluate(()=>{const c=[...document.querySelectorAll(".tgrid [data-id], .tgrid button, .tgrid .tcard")]
  .find(e=>/HYVE/.test(e.textContent)); if(c) c.click();});
await p.waitForTimeout(600);
let st=await p.evaluate(()=>({chips:[...document.querySelectorAll(".hchip")].map(e=>e.textContent.replace("×","").trim()),
  adders:document.querySelectorAll(".hadd").length}));
ok("chip hero andalan kerender", st.chips.length===3, JSON.stringify(st.chips));
ok("tiap pemain punya kotak tambah", st.adders===2, st.adders);

// typing a hero name adds it
await p.evaluate(()=>{
  const a=document.querySelectorAll(".hadd")[1];
  const h=heroes.filter(x=>lanesOf(x)[0]==="mid")[1];
  a.value=h.name; a.dispatchEvent(new Event("change",{bubbles:true}));});
await p.waitForTimeout(500);
ok("ngetik nama hero nambahin chip",
   (await p.evaluate(()=>teams.find(t=>t.name==="HYVE").players[1].heroes.length))===2);
// an unknown name is refused, not silently swallowed
await p.evaluate(()=>{const a=document.querySelectorAll(".hadd")[1];
  a.value="zzzznotahero"; a.dispatchEvent(new Event("change",{bubbles:true}));});
await p.waitForTimeout(400);
ok("nama ngawur ditolak",
   (await p.evaluate(()=>teams.find(t=>t.name==="HYVE").players[1].heroes.length))===2);

// ---- highlight only when the opponent matches, and only in their column
await p.evaluate(()=>{setView("pool"); poolSheet=poolBlank(); poolRender();});
await p.waitForTimeout(500);
const mark=id=>p.evaluate(i=>{
  const q=s=>{const e=document.querySelector(`.poolblk[data-side="${s}"] .pt[data-id="${i}"]`);
    return e?(e.querySelector(".ppow")?e.querySelector(".ppow").textContent:""):"?";};
  return {left:q("mine"),right:q("theirs"),
    title:(document.querySelector(`.poolblk[data-side="theirs"] .pt[data-id="${i}"]`)||{}).title||""};},id);
let m=await mark(fx.jo1);
ok("lawan belum diisi -> ga ada tanda", m.left===""&&m.right==="", JSON.stringify(m));

await p.fill("#poolVs","HYVE"); await p.waitForTimeout(600);
m=await mark(fx.jo1);
ok("isi lawan HYVE -> hero andalan ketandain di kolom lawan", m.right==="J", JSON.stringify(m));
ok("kolom kita ga ketandain", m.left==="", m.left);
ok("tooltip nyebut pemainnya", /andalan Jo \(Jungle\)/i.test(m.title), m.title);
m=await mark(fx.rey);
ok("pemain kedua juga ketandain", m.right==="R", JSON.stringify(m));

// loose matching: lower case + stray spaces are the same team
await p.fill("#poolVs","  hyve "); await p.waitForTimeout(600);
ok("nyocokin nama longgar (huruf besar/kecil, spasi)", (await mark(fx.jo1)).right==="J");
await p.fill("#poolVs","RRQ"); await p.waitForTimeout(600);
ok("tim lain -> tanda ilang", (await mark(fx.jo1)).right==="");

// marks must clear once the hero is gone this game
await p.fill("#poolVs","HYVE"); await p.waitForTimeout(500);
await p.evaluate(id=>{ poolClick("mine",id); },fx.jo1);
await p.waitForTimeout(400);
ok("hero yang udah keban ga ketandain lagi", (await mark(fx.jo1)).right==="");

ok("ga ada error JS", errs.length===0, errs.slice(0,3).join(" | "));
console.log(T.every(Boolean)?"\n>>> SEMUA LULUS":`\n>>> ${T.filter(x=>!x).length} GAGAL`);
await b.close();
