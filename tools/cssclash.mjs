/* Tabrakan nama class: satu elemen kena ukuran/posisi dari LEBIH DARI SATU
   rule `.x{}` polos. Itu hampir selalu nggak disengaja — komponen baru pake
   nama class pendek yang udah kepake komponen lama, dan diem-diem kewarisan
   ukurannya.

   Udah kejadian lima kali di project ini: .tk, .gpick, .hrow, .px, .ban.
   Yang terakhir bikin badge fase kepotong jadi bunder 36x36, soalnya slot
   draft lama punya `.ban{width:36px;height:36px}`.

   Dicek di DOM beneran, bukan dari teks CSS — jadi nggak ada tebak-tebakan
   soal selector mana yang kena siapa. */
import pw from "/opt/npm-tools/node_modules/playwright/index.js"; const { chromium } = pw;
const GEO=["width","height","position","display","flex","grid-template-columns",
           "aspect-ratio","inset","top","left","right","bottom"];
const b=await chromium.launch();
const p=await (await b.newContext({viewport:{width:1600,height:1000}})).newPage();
await p.goto("http://localhost:8731/hok-draft.html"); await p.waitForTimeout(2800);

const views=["pool","hero","rel","tier","board","team"];
const all=[];
for(const v of views){
  await p.evaluate(x=>setView(x),v); await p.waitForTimeout(600);
  const hits=await p.evaluate(GEO=>{
    const bare=new Map();            /* nama class -> props geometri yang dia set */
    for(const sh of document.styleSheets){
      let rules; try{ rules=sh.cssRules; }catch(e){ continue; }
      for(const r of rules){
        const sel=r.selectorText; if(!sel||!r.style) continue;
        for(const one of sel.split(",")){
          const t=one.trim();
          if(!/^\.[A-Za-z][\w-]*$/.test(t)) continue;       /* HARUS satu class polos */
          const props=GEO.filter(g=>r.style.getPropertyValue(g));
          if(!props.length) continue;
          const k=t.slice(1);
          bare.set(k,[...new Set([...(bare.get(k)||[]),...props])]);
        }
      }
    }
    const out=[];
    document.querySelectorAll("*").forEach(el=>{
      const cs=[...el.classList].filter(c=>bare.has(c));
      if(cs.length<2) return;
      /* cuma lapor kalau dua class itu rebutan properti yang SAMA */
      for(let i=0;i<cs.length;i++) for(let j=i+1;j<cs.length;j++){
        const shared=bare.get(cs[i]).filter(x=>bare.get(cs[j]).includes(x));
        if(shared.length) out.push({el:el.tagName.toLowerCase()+"."+[...el.classList].join("."),
          a:cs[i],b:cs[j],props:shared.join(",")});
      }
    });
    return out;
  },GEO);
  hits.forEach(h=>all.push({view:v,...h}));
}
const seen=new Set(), uniq=[];
all.forEach(h=>{ const k=h.a+"|"+h.b+"|"+h.props; if(!seen.has(k)){seen.add(k);uniq.push(h);} });
if(uniq.length){
  console.log("TABRAKAN CLASS — satu elemen kena geometri dari dua rule polos:\n");
  uniq.forEach(h=>console.log(`  [${h.view}] .${h.a} vs .${h.b}  (rebutan: ${h.props})\n      ${h.el}`));
  console.log(`\n  ${uniq.length} tabrakan. Kasih prefix ke class yang lebih baru.`);
}else console.log("cssclash ok — nggak ada rule polos yang rebutan geometri");
await b.close();
process.exit(uniq.length?1:0);
