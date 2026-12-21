/* Kelas .hrow dulu kepakai dua tempat; yang di detail tim diganti jadi
   .hline. Pastiin yang di sana masih sebaris, bukan jadi numpuk. */
import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:1512,height:950},colorScheme:"dark"})).newPage();
const errs=[]; p.on("pageerror",e=>errs.push(String(e)));
p.on("console",m=>{ if(m.type()==="error"&&!/ERR_TUNNEL|Failed to load|net::/.test(m.text())) errs.push(m.text()); });
await p.goto("http://127.0.0.1:8731/",{waitUntil:"load"}); await p.waitForTimeout(1500);
await p.evaluate(()=>{
  const g=[];
  for(let i=0;i<6;i++) g.push({g:i+1,side:i%2?"red":"blue",win:i<4,
    mine:heroes.slice(0,5).map(h=>h.id),theirs:heroes.slice(5,10).map(h=>h.id),
    myBans:null,theirBans:null});
  teams.length=0;
  teams.push({id:"tX",name:"IKIGAI",logo:null,players:[],at:1,
    history:[{sid:"s1",at:1,vs:"DOMINATOR",mode:"bp",win:true,score:"4-2",games:g}]});
  renderTeamList();
});
await p.click("#tabTeam"); await p.waitForTimeout(500);
await p.locator(".tcard.link").first().click(); await p.waitForTimeout(600);
const r=await p.evaluate(()=>{
  const z=+getComputedStyle(document.body).zoom;
  const lines=[...document.querySelectorAll(".hline")];
  if(!lines.length) return {jumlah:0};
  /* dibandingin titik tengahnya, bukan atasnya: tinggi tiap anak beda-beda
     (potret vs teks vs bar), jadi "top" sama itu patokan yang salah */
  const sebaris=l=>{const k=[...l.children].filter(x=>x.offsetHeight);
    const c=k.map(x=>{const r=x.getBoundingClientRect();return r.top+r.height/2;});
    return Math.max(...c)-Math.min(...c)<4;};
  return {jumlah:lines.length,display:getComputedStyle(lines[0]).display,
    semuaSebaris:lines.every(sebaris),
    tinggi:Math.round(lines[0].getBoundingClientRect().height/z),
    bagian:[...document.querySelectorAll("#viewTeam h3")].map(h=>h.textContent).slice(0,6)};
});
console.log(r);
await p.locator("#viewTeam").screenshot({path:"out/tim-detail.png"});
console.log("error:",errs.length?errs.join(" | "):"bersih");
await b.close(); process.exit(0);
