import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:1512,height:900},colorScheme:"dark"})).newPage();
const errs=[]; p.on("pageerror",e=>errs.push(String(e)));
await p.goto("http://127.0.0.1:8731/",{waitUntil:"load"}); await p.waitForTimeout(1500);
await p.click("#tabHero"); await p.waitForTimeout(500);
console.log(await p.evaluate(()=>{
  const z=+getComputedStyle(document.body).zoom;
  const r=document.querySelector("#hlist .hrow");
  const px=e=>e?Math.round(e.getBoundingClientRect().width/z):null;
  const lanes=r.querySelector(".hlanes");
  const btns=[...lanes.querySelectorAll("button")];
  const barisLane=new Set(btns.map(x=>Math.round(x.getBoundingClientRect().top))).size;
  const star=r.querySelector(".hstar"), meta=r.querySelector(".hmeta");
  return {display:getComputedStyle(r).display,
    lebarBaris:px(r), tinggiBaris:Math.round(r.getBoundingClientRect().height/z),
    nama:px(r.querySelector(".hname")), lane:px(lanes),
    damage:px(r.querySelector(".hdmg")),
    gameta:px(meta)+"x"+Math.round(meta.getBoundingClientRect().height/z),
    bintang:px(star)+"x"+Math.round(star.getBoundingClientRect().height/z),
    laneJadiBerapaBaris:barisLane,
    teksLane:btns.map(x=>x.textContent).join(" ")};
}));
await p.locator("#viewHero").screenshot({path:"out/hero-ui.png"});
console.log("error:",errs.length?errs.join(" | "):"bersih");
await b.close(); process.exit(0);
