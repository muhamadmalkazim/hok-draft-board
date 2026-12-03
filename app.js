"use strict";

"use strict";

/* roster: lanes from HoKStats, damage type from published class listings.
   dmg null = belum terverifikasi; user isi sendiri di tab Hero. */
const ROSTER = [
["Agudo",["jungle"],"physical"],["Alessio",["farm"],"physical"],["Allain",["clash"],"physical"],
["Angela",["mid"],"magic"],["Annette",["roam"],null],["Ao'yin",["farm"],null],
["Arke",["jungle"],null],["Arli",["farm"],"physical"],["Arthur",["clash","jungle"],"physical"],
["Athena",["jungle"],"physical"],["Ata",["clash","jungle"],null],["Augran",["jungle","clash"],"physical"],
["Bai Qi",["clash"],null],["Biron",["clash"],"physical"],["Butterfly",["jungle"],"physical"],
["Cai Yan",["roam"],null],["Chano",["farm","jungle"],null],["Charlotte",["clash","jungle"],"physical"],
["Chicha",["clash","jungle","farm"],null],["Cirrus",["jungle"],"physical"],["Consort Yu",["farm"],"physical"],
["Da Qiao",["roam","mid"],"magic"],["Daji",["mid"],"magic"],["Devara",["clash"],null],
["Dharma",["clash","jungle"],"physical"],["Di Renjie",["farm"],"physical"],["Dian Wei",["jungle"],"physical"],
["Diaochan",["mid","clash"],"magic"],["Dolia",["roam"],null],["Donghuang",["roam","clash"],null],
["Dr Bian",["mid"],"magic"],["Dun",["clash","roam"],"physical"],["Dunshan",[],null],
["Dyadia",["roam"],"magic"],["Erin",["farm"],"physical"],["Fang",["farm","jungle"],"physical"],
["Fatih",["clash","jungle"],null],["Feyd",["jungle"],null],["Florentino",["clash"],null],
["Flowborn Jungle",["jungle"],null],["Flowborn Mage",["mid"],"magic"],["Flowborn Marksman",["farm"],"physical"],
["Flowborn Support",["roam"],null],["Flowborn Tank",["clash"],null],["Fuzi",["clash"],"physical"],
["Gan & Mo",["mid"],"magic"],["Gao",["mid"],"magic"],["Gao Changgong",["jungle"],"physical"],
["Garo",["farm"],"physical"],["Garuda",["mid"],null],["Guan Yu",["clash"],"physical"],
["Guiguzi",["roam"],null],["Han Xin",["jungle"],"physical"],["Haya",["mid"],null],
["Heino",["mid","clash"],"magic"],["Hou Yi",["farm"],"physical"],["Huang Zhong",["farm"],"physical"],
["Jing",["jungle"],"physical"],["Kaizer",["clash","jungle"],"physical"],["Kongming",["mid","jungle"],"magic"],
["Kui",["roam"],"magic"],["Lady Sun",["farm"],"physical"],["Lady Zhen",["mid"],"magic"],
["Lam",["jungle"],"physical"],["Lapu-lapu",["roam"],null],["Li Bai",["jungle"],"physical"],
["Li Xin",["clash"],"physical"],["Lian Po",["clash","roam"],null],["Liang",["mid"],"magic"],
["Liu Bang",["clash","roam"],"magic"],["Liu Bei",["jungle"],"physical"],["Liu Shan",["roam"],null],
["Lorion",["mid"],null],["Lu Bu",["clash"],"physical"],["Luara",["farm"],"physical"],
["Luban No.7",["farm"],"physical"],["Luna",["jungle"],"magic"],["Mai Shiranui",["mid"],"magic"],
["Marco Polo",["farm"],"physical"],["Mayene",["clash","jungle"],"physical"],["Meng Ya",["farm"],"physical"],
["Menki",["jungle","clash"],"magic"],["Mi Yue",["clash","jungle"],"magic"],["Milady",["mid"],"magic"],
["Ming",["roam"],null],["Mozi",["mid","roam"],null],["Mulan",["clash"],"physical"],
["Musashi",["jungle","clash"],"physical"],["Nakoruru",["jungle"],"physical"],["Nezha",["clash"],"physical"],
["Nuwa",["mid"],"magic"],["Pei",["jungle"],"physical"],["Sakeer",["roam"],null],
["Shangguan",["mid"],"magic"],["Shi",["mid"],"magic"],["Shouyue",["farm"],"physical"],
["Sima Yi",["jungle","mid"],"magic"],["Sun Bin",["roam"],"magic"],["Sun Ce",["clash","jungle"],"physical"],
["Ukyo Tachibana",["jungle","clash"],"physical"],["Umbrosa",["clash","jungle"],null],["Wang Wei",["mid"],null],
["Wang Zhaojun",["mid"],null],["Wukong",["jungle"],"physical"],["Wuyan",["clash","jungle"],"physical"],
["Xiang Yu",["roam","clash"],null],["Xiao Qiao",["mid"],"magic"],["Xuan Ce",["jungle"],null],
["Yang Jian",["clash","jungle"],"physical"],["Yango",["clash","jungle"],null],["Yao",["jungle","clash"],"physical"],
["Yaria",["roam"],null],["Ying",["jungle"],"physical"],["Yixing",["mid"],"magic"],
["Yuhuan",["mid","roam"],"magic"],["Zhang Fei",["roam"],null],["Zhou Yu",["mid"],"magic"],
["Zhuangzi",["roam","clash"],null],["Zilong",["jungle"],"physical"],["Ziya",["mid","roam"],"magic"]
];

const LANES=["clash","jungle","mid","farm","roam"];
const LN={clash:"Clash",jungle:"Jungle",mid:"Mid",farm:"Farm",roam:"Roam"};
/* Satu sumber warna lane, dipake papan power sama label lane di pool.
   Ditaruh di sini biar nggak kesebar jadi angka hex di tiga tempat yang
   nanti beda sendiri-sendiri. */
const LANE_COL={clash:"#e0893f",jungle:"#4fb06a",mid:"#4d8fd6",
                farm:"#d9c441",roam:"#b06ad6"};
const DMGN={physical:"Fisik",magic:"Magis"};
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,"");

/* A = first-pick side, B = second */
const SEQ=[
 {p:"ban",s:"A"},{p:"ban",s:"B"},{p:"ban",s:"A"},{p:"ban",s:"B"},
 {p:"pick",s:"A"},{p:"pick",s:"B"},{p:"pick",s:"B"},{p:"pick",s:"A"},{p:"pick",s:"A"},{p:"pick",s:"B"},
 {p:"ban",s:"B"},{p:"ban",s:"A"},{p:"ban",s:"B"},{p:"ban",s:"A"},
 {p:"pick",s:"B"},{p:"pick",s:"A"},{p:"pick",s:"A"},{p:"pick",s:"B"}
];
const PHASES=[{n:"Ban 1",a:0,b:4},{n:"Pick 1",a:4,b:10},{n:"Ban 2",a:10,b:14},{n:"Pick 2",a:14,b:18}];
const FORMATS={bo1:1,bo3:2,bo5:3,bo7:4};

let heroes=[], byId=new Map(), S=null;
let filter="all", query="", lastPlaced=-1;
let hQuery="", hFilter="all";
let saveTimer=null, gridBuilt=false;   /* store + assets come from store.js */
let dirty=false, uploadTarget=null, view="draft";

/* the db capability hands back frozen objects — deep-copy before using them as mutable state */
function mutable(o){
  if(o==null||typeof o!=="object") return o;
  try{ return structuredClone(o); }catch(e){}
  try{ return JSON.parse(JSON.stringify(o)); }catch(e){ return o; }
}
/* Teams persist across the series; sides change per game.
   Blue side always drafts first, so "who is on blue" IS the first-pick question. */
/* ──────────────────────────────────────────────────────────────
   Data yang udah kesimpen nggak selalu sebentuk sama yang ditulis
   versi aplikasi sekarang: ada field yang dulunya angka, ada yang
   dulunya nggak ada sama sekali. Satu baris bengkok cukup buat
   matiin seluruh tab, jadi tiap bentuk dipaksa bener di tiga pintu
   masuknya — buildRoster buat hero, migrate buat seri, fixBoard
   buat papan — bukan di tiap tempat yang make.
   ────────────────────────────────────────────────────────────── */
function arr(v){ return Array.isArray(v)?v:[]; }
function str(v,d){ return typeof v==="string"&&v.trim()?v:(d||""); }

function freshDraft(blueTeam){ return {blueTeam:blueTeam||"t1",started:false,step:0,slots:SEQ.map(()=>null),done:false,target:null}; }
function freshSeries(f,teams,mode,autoSwap){
  return {format:f||"bo5",game:1,mode:mode||"bp",autoSwap:autoSwap!==false,
    sid:"s"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),savedAt:null,
    teams:{t1:(teams&&teams.t1)||"Tim 1",t2:(teams&&teams.t2)||"Tim 2"},
    score:{t1:0,t2:0},gbp:{t1:[],t2:[]},results:[],draft:freshDraft("t1"),over:false};
}
/* archive mode: record old scrims from memory — picks only, no bans, no draft order */
const archive=()=>S.mode==="arsip";
const pickSlots=()=>slotsFor("blue","pick").concat(slotsFor("red","pick"));

const pickCount=()=>pickSlots().filter(i=>S.draft.slots[i]).length;
const sideOf=tag=>tag==="A"?"blue":"red";
const otherTeam=t=>t==="t1"?"t2":"t1";
const teamOnSide=s=>s==="blue"?S.draft.blueTeam:otherTeam(S.draft.blueTeam);
const sideOfTeam=t=>t===S.draft.blueTeam?"blue":"red";
const tName=t=>((S.teams&&S.teams[t])||"").trim()||(t==="t1"?"Tim 1":"Tim 2");
const target=()=>FORMATS[S.format]||3;
const $=id=>document.getElementById(id);

/* older saves keyed score and GBP by side, which mis-assigns both once teams swap */
function migrate(s){
  if(!s||typeof s!=="object"||!s.score||typeof s.score!=="object") return null;
  if("blue" in s.score || !s.teams || typeof s.teams!=="object") return null;
  /* mulai dari sini bentuknya dibenerin, bukan dibuang: isi seri itu mahal */
  s.score={t1:Number(s.score.t1)||0,t2:Number(s.score.t2)||0};
  s.teams={t1:str(s.teams.t1,"Tim 1"),t2:str(s.teams.t2,"Tim 2")};
  const g=(s.gbp&&typeof s.gbp==="object")?s.gbp:{};
  s.gbp={t1:arr(g.t1).filter(x=>typeof x==="string"),t2:arr(g.t2).filter(x=>typeof x==="string")};
  const l=(s.link&&typeof s.link==="object")?s.link:{};
  s.link={t1:typeof l.t1==="string"?l.t1:null,t2:typeof l.t2==="string"?l.t2:null};
  s.results=arr(s.results).filter(r=>r&&typeof r==="object").map(r=>Object.assign({},r,{
    blue:arr(r.blue),red:arr(r.red),blueBans:arr(r.blueBans),redBans:arr(r.redBans)}));
  s.format=FORMATS[s.format]?s.format:"bo5";
  s.mode=s.mode==="arsip"?"arsip":"bp";
  s.game=Number(s.game)||1;
  const d=(s.draft&&typeof s.draft==="object")?s.draft:null;
  if(!d||!Array.isArray(d.slots)||d.slots.length!==SEQ.length){ s.draft=freshDraft(d&&d.blueTeam); }
  else{
    d.slots=d.slots.map(x=>typeof x==="string"&&x?x:null);
    d.step=Math.max(0,Math.min(SEQ.length,Number(d.step)||0));
    d.blueTeam=(d.blueTeam==="t2")?"t2":"t1";
    d.started=!!d.started; d.done=!!d.done;
  }
  return s;
}

function hue(name){ let h=0; for(let i=0;i<name.length;i++) h=(h*31+name.charCodeAt(i))%360; return h; }
function tintStyle(name){ const h=hue(name);
  return "background:linear-gradient(145deg,hsl("+h+" 38% 56%),hsl("+((h+40)%360)+" 42% 40%))"; }
function monogram(n){ return (n.replace(/[^A-Za-z]/g,"").slice(0,2)||"?").toUpperCase(); }

/* ---- persistence ---- */
const LS="hokdraft.v1";
const APP_VER="__APP_VER__";   /* diisi pas build */
/* id ikut ditulis supaya dokumennya bisa dikenali tanpa lihat path-nya */
function heroDoc(h){ return {id:h.id,name:h.name,lanes:h.lanes,dmg:h.dmg,img:h.img||null,prio:!!h.prio,offmeta:!!h.offmeta,
  weak:h.weak||[],combo:h.combo||[],custom:!!h.custom}; }
function overridesOut(){ const o={}; heroes.forEach(h=>{ if(h.custom||h.edited) o[h.id]=heroDoc(h); }); return o; }
function lsSave(){ try{ localStorage.setItem(LS,JSON.stringify(
  {S,ov:overridesOut(),boards:boards.map(boardDoc),teams})); }catch(e){} }
function lsLoad(){ try{ const r=localStorage.getItem(LS); return r?JSON.parse(r):null; }catch(e){ return null; } }
function queueSave(){ dirty=true; lsSave(); clearTimeout(saveTimer);
  saveTimer=setTimeout(()=>{ store.doc("state/series").set(S).catch(()=>{}); },400); }
function pad2(n){ return (n<10?"0":"")+n; }
function markSaved(ok){
  const t=new Date();
  const txt=ok===false ? "Kesimpen di browser ini aja"
                       : "✓ Tersimpan "+pad2(t.getHours())+":"+pad2(t.getMinutes());
  ["savedRel","savedHero","savedTier"].forEach(id=>{
    const el=$(id); if(!el) return;
    el.textContent=txt;
    el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
  });
}
function saveHero(h){ dirty=true; lsSave();
  store.doc("heroes/"+h.id).set(heroDoc(h)).then(()=>markSaved(true)).catch(()=>markSaved(false)); }

function buildRoster(ov){
  heroes=ROSTER.map(([name,lanes,dmg])=>({id:slug(name),name,lanes:lanes.slice(),dmg,img:null,prio:false,offmeta:false,weak:[],combo:[]}));
  const seen=new Set(heroes.map(h=>h.id));
  Object.entries(ov||{}).forEach(([id,o])=>{
    if(!o||typeof o!=="object") return;
    const lanes=arr(o.lanes).filter(l=>LANES.includes(l));
    /* field `counters` dari versi lama artinya kebalik ("kuat lawan"), jadi nggak dipungut */
    const cs=arr(o.weak).filter(x=>typeof x==="string");
    const cb=arr(o.combo).filter(x=>typeof x==="string");
    const img=typeof o.img==="string"&&o.img?o.img:null;
    const dmg=(o.dmg==="physical"||o.dmg==="magic")?o.dmg:null;
    if(seen.has(id)){ const h=heroes.find(x=>x.id===id);
      Object.assign(h,{name:str(o.name,h.name),lanes:lanes.length?lanes:arr(h.lanes).slice(),
        dmg:o.dmg===undefined?h.dmg:dmg,
        img,prio:!!o.prio,offmeta:!!o.offmeta,weak:cs,combo:cb,edited:true});
    }else{ heroes.push({id,name:str(o.name,id),lanes,dmg,img,prio:!!o.prio,offmeta:!!o.offmeta,
        weak:cs,combo:cb,custom:true}); seen.add(id); }
  });
  heroes.sort((a,b)=>a.name.localeCompare(b.name));
  byId=new Map(heroes.map(h=>[h.id,h]));
  /* drop references to heroes that no longer exist, and keep combos mutual */
  heroes.forEach(h=>{
    h.lanes=arr(h.lanes);
    h.weak=arr(h.weak).filter(x=>byId.has(x)&&x!==h.id);
    h.combo=arr(h.combo).filter(x=>byId.has(x)&&x!==h.id);
  });
  heroes.forEach(h=>h.combo.forEach(c=>{ const o=byId.get(c); if(o&&!o.combo.includes(h.id)) o.combo.push(h.id); }));
}

const usedSet=()=>new Set(S.draft.slots.filter(Boolean));

function slotsFor(side,phase){ const o=[]; SEQ.forEach((st,i)=>{ if(st.p===phase && sideOf(st.s)===side) o.push(i); }); return o; }

function portrait(h){
  const d=document.createElement("div"); d.className="ph";
  if(!h) return d;
  if(h.img){ const i=document.createElement("img"); i.src=imgSrc(h.img); i.alt=h.name; i.loading="lazy"; d.appendChild(i); }
  else{ d.setAttribute("style",tintStyle(h.name));
        const m=document.createElement("span"); m.className="mono"; m.textContent=monogram(h.name); d.appendChild(m); }
  return d;
}

/* ---- board ---- */


/* dipakai dua tempat: panel Scrim dan panel Simulasi */


/* ---- spine ---- */
/* Satu baris tipis: siapa yang jalan, langkah ke berapa, dan tombolnya.
   Rel fase yang dulu ngambil satu blok sendiri dibuang — slot yang lagi
   aktif udah kelihatan nyala di panel tim, dan hitungan 12/18 ngasih
   kemajuan yang sama tanpa makan tempat. Teks petunjuk cuma nongol pas
   bener-bener ngarahin, bukan tiap langkah. */


/* Satu baris per game, nempel tanpa kartu sendiri-sendiri, dan kolomnya
   dipatok ke TIM bukan ke sisi — biar sekali lihat ketahuan tiap tim udah
   kepake hero apa aja sepanjang seri. Ban nggak ditulis: yang dicari di
   sini pool pick, dan ban cuma bikin barisnya dua kali lebih panjang. */


/* ---- draft gallery ---- */
const heroOrder=(a,b)=>(a.offmeta?1:0)-(b.offmeta?1:0)
  ||(b.prio?1:0)-(a.prio?1:0)
  ||a.name.localeCompare(b.name);
/* ──────────────────────────────────────────────────────────────
   Galeri hero dibagi per lane.

   Hero multi-lane ditaro di lane pertamanya doang — satu hero muncul
   sekali, biar nggak ada yang keitung dua kali waktu nyari. Di dalam
   tiap lane urutannya tetep: prioritas dulu, gameta paling belakang.

   Judul lane-nya ikut kesaring: kalau semua hero di lane itu kesaring
   sama pencarian atau filter, judulnya ikut ilang, jadi nggak ada
   kepala kosong yang nyangkut.
   ────────────────────────────────────────────────────────────── */
function gallerySections(){
  const byLane=new Map(LANES.map(l=>[l,[]]));
  const none=[];
  heroes.forEach(h=>{
    const l=lanesOf(h)[0];
    if(l&&byLane.has(l)) byLane.get(l).push(h); else none.push(h);
  });
  const out=LANES.map(l=>({lane:l,name:LN[l],list:byLane.get(l)}));
  if(none.length) out.push({lane:"none",name:"Lane belum diisi",list:none});
  return out.filter(s=>s.list.length);
}
/* Tiap lane punya grid-nya sendiri. Awalnya judulnya gue taro sebagai
   item di satu grid besar, tapi barisnya dipatok setinggi kotak hero —
   jadi tiap judul makan ruang setinggi satu hero. Dipisah per bagian,
   judulnya setinggi teks doang. */
function emitGallery(g,tile){
  g.textContent="";
  gallerySections().forEach(s=>{
    const sec=document.createElement("div"); sec.className="gsec"; sec.dataset.lane=s.lane;
    const hd=document.createElement("p"); hd.className="ghead"; hd.textContent=s.name;
    const box=document.createElement("div"); box.className="gtiles";
    s.list.forEach(h=>box.appendChild(tile(h)));
    sec.append(hd,box); g.appendChild(sec);
  });
}
/* hideAll dipakai waktu filter lane lagi nyala: nama filternya udah
   ngasih tau lagi ngeliat apa, dan hero multi-lane bikin judulnya
   kelihatan aneh (hero clash nongol di bawah judul Clash padahal yang
   difilter Jungle) */
/* Galeri draft disusun 5 kolom lane sejajar, bukan satu daftar panjang.
   Pas draft, yang ditanya itu "jungler yang kesisa siapa" — bukan "hero
   huruf A ada apa". Dengan kolom, lima-limanya kelihatan sekaligus dan
   tiap kolom bisa digulung sendiri. */
function syncHeads(g,hideAll){
  if(g.classList.contains("lanecols")) hideAll=false;   /* kolom tanpa judul = nggak kebaca */
  g.querySelectorAll(".gsec").forEach(sec=>{
    const n=[...sec.querySelectorAll(".hc")].filter(e=>!e.hidden).length;
    sec.hidden=!n;
    const hd=sec.querySelector(".ghead");
    if(hd) hd.hidden=hideAll;
  });
}

/* which heroes are counter- or combo-relevant at THIS step.
   Picking: red = beats what they picked, blue = combos with what I picked.
   Banning: red = beats what I picked (threat), blue = combos with what they picked (enabler). */
/* ──────────────────────────────────────────────────────────────
   Lane yang masih kosong buat satu tim.

   Tanpa ini, saran kombo bisa nawarin roam kedua gara-gara dia cocok
   sama farm yang udah kepick — padahal slot roam-nya udah keisi. Hero
   multi-lane diproses duluan yang paling sedikit pilihannya, biar yang
   fleksibel nggak nyerobot lane yang cuma bisa diisi satu hero.

   Hero yang lane-nya belum diisi di tab Hero nggak pernah disaring:
   mendingan kelebihan saran daripada nyembunyiin sesuatu berdasarkan
   data yang emang belum ada.
   ────────────────────────────────────────────────────────────── */
function lanesOf(h){ return h?arr(h.lanes).filter(l=>LANES.includes(l)):[]; }
/* SATU hero ngisi SATU lane, bukan semua lane yang dia bisa — lima pick
   isinya lima lane. Hero yang pilihan lane-nya paling sedikit dikasih jatah
   duluan (dia yang paling nggak bisa geser), terus tiap hero ambil lane
   pertama di daftarnya yang masih kosong.

   Sekarang cuma kepake buat strip lane di simulasi. Dulu kepake juga buat
   ngeredupin lane yang udah keisi di pool — itu dicabut: kalau semua klik
   dilakuin dari satu kolom, satu baris yang menggelap itu ganggu, bukan
   ngebantu. Strip lane ngasih info yang sama tanpa nutupin apa-apa. */
function laneAssign(hs){
  const out=new Map();
  arr(hs).filter(Boolean)
    .map(h=>({h,ls:lanesOf(h)})).filter(x=>x.ls.length)
    .sort((a,b)=>a.ls.length-b.ls.length)
    .forEach(({h,ls})=>{ const f=ls.find(l=>!out.has(l)); if(f) out.set(f,h); });
  return out;
}
/* SATU sumber kebenaran soal "lane mana yang udah keisi".
   Tiap hero cuma ngisi SATU lane, bukan semua lane yang dia bisa — lima pick
   isinya lima lane. Hero yang pilihan lane-nya paling sedikit dikasih jatah
   duluan (dia yang paling nggak bisa geser), terus tiap hero ngambil lane
   pertama di daftarnya yang masih kosong. Lane pertama di data lo itu lane
   utamanya, dan itu juga yang nentuin dia masuk bagian mana di galeri —
   jadi yang dicoret selalu lane yang lo lihat di galeri.
   Hero yang lane-nya belum diisi nggak nyoret apa-apa. */


/* Lane yang udah keisi nggak usah narik mata: heronya diredupin dan cincinnya
   dimatiin. Pas ban, `open` itu lane LAWAN yang masih kosong — hero di lane
   yang udah mereka isi percuma diban. Pas pick, itu lane kita sendiri.
   Hero yang punya dua lane tetep terang selama salah satunya masih kosong. */


/* ---- hero tab ---- */
function heroRow(h){
  const row=document.createElement("div"); row.className="hrow"; row.dataset.id=h.id;

  const thumb=document.createElement("button"); thumb.type="button"; thumb.className="hthumb";
  thumb.title="Upload gambar "+h.name;
  thumb.appendChild(portrait(h));
  const cam=document.createElement("span"); cam.className="cam"; cam.textContent=h.img?"GANTI":"UPLOAD";
  thumb.appendChild(cam);
  thumb.onclick=()=>{ uploadTarget=h.id; $("fileOne").click(); };
  row.appendChild(thumb);

  const name=document.createElement("input"); name.type="text"; name.className="hname"; name.value=h.name;
  name.setAttribute("aria-label","Nama hero");
  let nt=null;
  name.oninput=()=>{ clearTimeout(nt); nt=setTimeout(()=>{
    const v=name.value.trim(); if(!v) return;
    h.name=v; h.edited=true; saveHero(h);
    renderHeroList();
  },420); };
  row.appendChild(name);

  const lanes=document.createElement("div"); lanes.className="hlanes";
  LANES.forEach(l=>{
    const b=document.createElement("button"); b.type="button"; b.textContent=LN[l];
    b.setAttribute("aria-pressed",String(h.lanes.includes(l)));
    b.onclick=()=>{
      const i=h.lanes.indexOf(l);
      if(i>=0) h.lanes.splice(i,1); else h.lanes.push(l);
      h.edited=true; saveHero(h);
      b.setAttribute("aria-pressed",String(h.lanes.includes(l)));
    };
    lanes.appendChild(b);
  });
  row.appendChild(lanes);

  const dmg=document.createElement("select"); dmg.className="hdmg"+(h.dmg?"":" unset");
  dmg.setAttribute("aria-label","Tipe damage");
  [["","Belum diisi"],["physical","Fisik"],["magic","Magis"]].forEach(([v,t])=>{
    const o=document.createElement("option"); o.value=v; o.textContent=t; dmg.appendChild(o); });
  dmg.value=h.dmg||"";
  dmg.onchange=()=>{ h.dmg=dmg.value||null; h.edited=true; saveHero(h);
    dmg.classList.toggle("unset",!h.dmg); renderMeters(); };
  row.appendChild(dmg);

  const meta=document.createElement("button"); meta.type="button"; meta.className="hmeta";
  meta.textContent="\u2193"; meta.setAttribute("aria-pressed",String(!!h.offmeta));
  const metaTip=()=>h.offmeta?h.name+" ditandai gameta \u2014 ditaro paling belakang"
    :"Tandai "+h.name+" gameta, biar turun ke paling belakang";
  meta.title=metaTip();
  meta.onclick=()=>{
    h.offmeta=!h.offmeta; h.edited=true; saveHero(h);
    meta.setAttribute("aria-pressed",String(!!h.offmeta));
    meta.title=metaTip();
    gridBuilt=false; relGridBuilt=false; bGridBuilt=false; simGridBuilt=false;
    renderMeters();
    if(hFilter==="gameta") renderHeroList();
  };
  row.appendChild(meta);

  const star=document.createElement("button"); star.type="button"; star.className="hstar";
  star.textContent="★"; star.setAttribute("aria-pressed",String(!!h.prio));
  star.title=h.prio?h.name+" ditandai prioritas":"Tandai "+h.name+" sebagai prioritas";
  star.onclick=()=>{
    h.prio=!h.prio; h.edited=true; saveHero(h);
    star.setAttribute("aria-pressed",String(!!h.prio));
    star.title=h.prio?h.name+" ditandai prioritas":"Tandai "+h.name+" sebagai prioritas";
    gridBuilt=false; renderMeters();
    if(hFilter==="prio") renderHeroList();
  };
  row.appendChild(star);

  const del=document.createElement("button"); del.type="button"; del.className="hdel"+(h.custom?"":" ghost");
  del.textContent="×"; del.title="Hapus "+h.name;
  if(h.custom) del.onclick=()=>{
    heroes=heroes.filter(x=>x.id!==h.id); byId.delete(h.id);
    store.doc("heroes/"+h.id).delete().catch(()=>{});
    lsSave(); gridBuilt=false; renderHeroList(); renderMeters();
    toast(h.name+" dihapus.");
  };
  row.appendChild(del);

  row.ondragover=e=>{ e.preventDefault(); row.classList.add("drop"); };
  row.ondragleave=()=>row.classList.remove("drop");
  row.ondrop=e=>{ e.preventDefault(); row.classList.remove("drop");
    const f=e.dataTransfer.files[0]; if(f) pickAndCrop(h.id,f); };
  return row;
}

function renderHeroList(){
  const list=$("hlist"); list.textContent="";
  const q=norm(hQuery);
  const shown=heroes.filter(h=>{
    if(q && !norm(h.name).includes(q)) return false;
    if(hFilter==="prio") return !!h.prio;
    if(hFilter==="noimg") return !h.img;
    if(hFilter==="nodmg") return !h.dmg;
    if(hFilter==="gameta") return !!h.offmeta;
    if(hFilter!=="all") return h.lanes.includes(hFilter);
    return true;
  });
  if(!shown.length){
    const e=document.createElement("p"); e.className="hempty"; e.textContent="Nggak ada hero yang cocok.";
    list.appendChild(e); return;
  }
  const frag=document.createDocumentFragment();
  shown.forEach(h=>frag.appendChild(heroRow(h)));
  list.appendChild(frag);
}

function renderMeters(){
  const tot=heroes.length;
  const img=heroes.filter(h=>h.img).length;
  const dmg=heroes.filter(h=>h.dmg).length;
  $("mImgTxt").textContent=img+"/"+tot;
  $("mDmgTxt").textContent=dmg+"/"+tot;
  $("mImgBar").style.width=(tot?img/tot*100:0)+"%";
  $("mDmgBar").style.width=(tot?dmg/tot*100:0)+"%";
  const prio=heroes.filter(h=>h.prio).length;
  const pn=$("prioNote");
  pn.hidden=prio===0;
  if(prio) pn.textContent="★ "+prio+" hero ditandai prioritas. Di tab Draft mereka bakal nyala emas, dan ada filter Prioritas buat liat mereka doang pas fase ban.";
  const missing=tot-dmg;
  const nag=$("nagDmg");
  nag.hidden=missing===0;
  if(missing) nag.textContent=missing+" hero belum ada tipe damage-nya. Itu sengaja gue kosongin — sumber datanya nggak konsisten, "+
    "jadi gue nggak mau nebak. Panel komposisi baru akurat setelah ini keisi. Filter \"Belum ada damage\" buat ngerjain sisanya.";
}

/* ---- board ----
   Default background is an original lane schematic, not game art.
   Strokes and tokens are stored in 0..1 coords so they survive any resize. */
const BLANK_BG="#1d231f";
let boards=[], curBoard=null, penColor="#ff4d4d", penWidth=3, penMode="pen", tokSide="b";
let arrowDraft=null, arrowDash=false, shapeDraft=null;
/* Nempel ke hero itu pilihan, bukan default.
   Dulu tiap ujung panah yang kebetulan jatuh deket hero langsung dikunci
   ke dia. Niatnya nolong, hasilnya panah ke petak kosong di sebelah hero
   nggak bisa dibikin sama sekali. Sekarang mati kecuali dinyalain —
   atau tahan Shift sebentar buat kebalikannya. */
let arrowSnap=false;
let bQuery="", bFilter="all", bGridBuilt=false, boardSaveTimer=null;

/* Tim dari versi lama: `games` kesimpen sebagai jumlah, bukan daftar draft.
   Jumlahnya disimpen ke gameCount biar tetap kebaca di riwayat, drafnya
   emang nggak pernah ditulis jadi nggak bisa dibalikin. */
function fixTeam(t){
  if(!t||typeof t!=="object"||!t.id) return null;
  t.name=str(t.name,"Tim");
  t.logo=typeof t.logo==="string"&&t.logo?t.logo:null;
  t.players=arr(t.players).filter(p=>p&&typeof p==="object").map(p=>({
    name:typeof p.name==="string"?p.name:"",
    role:LANES.includes(p.role)?p.role:null}));
  /* Daftar hero per pemain yang sempet ada dilipat ke petak POWER di lane
     pemain itu — ngetik ulang itu kerjaan, jangan dibuang diem-diem. */
  const legacy=arr(t.players).filter(p=>arr(p.heroes).length);
  t.power=powFix(t.power);
  if(legacy.length){
    legacy.forEach(p=>{
      const lane=LANES.includes(p.role)?p.role:LANES[0];
      arr(p.heroes).forEach(id=>{
        if(typeof id==="string"&&byId.has(id)&&!t.power[lane].power.includes(id))
          t.power[lane].power.push(id);
      });
      delete p.heroes;
    });
    t.power=powFix(t.power);
  }
  t.history=arr(t.history).filter(h=>h&&typeof h==="object").map(h=>{
    const ids=v=>arr(v).filter(x=>typeof x==="string");
    if(typeof h.games==="number"&&h.games>0&&!h.gameCount) h.gameCount=h.games;
    h.games=arr(h.games).filter(g=>g&&typeof g==="object").map(g=>({
      g:Number(g.g)||1,side:g.side==="red"?"red":"blue",win:!!g.win,
      mine:ids(g.mine),theirs:ids(g.theirs),
      myBans:Array.isArray(g.myBans)?ids(g.myBans):null,
      theirBans:Array.isArray(g.theirBans)?ids(g.theirBans):null}));
    h.win=!!h.win; h.at=Number(h.at)||0;
    h.vs=str(h.vs,"—"); h.score=str(h.score,""); h.mode=h.mode==="arsip"?"arsip":"bp";
    return h;
  });
  t.at=Number(t.at)||0;
  return t;
}

/* ──────────────────────────────────────────────────────────────
   Papan sekarang isinya LANGKAH, bukan satu kondisi.

   Satu papan nyimpen deretan langkah; tiap langkah punya token, coretan,
   panah, dan tulisannya sendiri. Buat ngajarin rotasi, itu bedanya antara
   "ini posisinya" sama "ini posisi menit 2:00, ini 2:15, ini pas collapse".

   curBoard.tokens dan kawan-kawan tetap ada sebagai penunjuk ke langkah
   yang lagi dibuka — array-nya sama persis, bukan salinan. Jadi semua kode
   lama yang nulis ke curBoard.tokens otomatis nulis ke langkah yang bener,
   dan nggak ada yang perlu diubah cuma gara-gara ini.
   ────────────────────────────────────────────────────────────── */
let uidN=0;
function uid(){ return "u"+Date.now().toString(36)+(uidN++).toString(36)+Math.random().toString(36).slice(2,5); }

function fixStep(s){
  s=(s&&typeof s==="object")?s:{};
  const tokens=arr(s.tokens).filter(t=>t&&typeof t==="object"&&typeof t.id==="string");
  tokens.forEach(t=>{
    const k=Number(t.k);
    t.k=(isFinite(k)&&k>0)?Math.min(3,Math.max(0.5,k)):1;
    /* ID tetap. Nomor urut nggak bisa dipakai buat nyantolin panah: hapus
       satu token, semua nomor di belakangnya geser, dan panahnya nunjuk
       ke hero yang salah. */
    if(typeof t.u!=="string"||!t.u) t.u=uid();
  });
  const strokes=arr(s.strokes).filter(x=>x&&typeof x==="object"&&Array.isArray(x.pts));
  const ends=v=>v&&typeof v==="object"&&(typeof v.u==="string"||(isFinite(v.x)&&isFinite(v.y)));
  const arrows=arr(s.arrows).filter(a=>a&&typeof a==="object"&&ends(a.from)&&ends(a.to));
  const shapes=arr(s.shapes).filter(h=>h&&typeof h==="object"
    &&(h.s==="ellipse"||h.s==="rect")&&isFinite(h.x)&&isFinite(h.y)&&isFinite(h.w)&&isFinite(h.h));
  const labels=arr(s.labels).filter(l=>l&&typeof l==="object"&&typeof l.t==="string"&&l.t.trim());
  labels.forEach(l=>{
    const k=Number(l.k); l.k=(isFinite(k)&&k>0)?Math.min(4,Math.max(0.5,k)):1;
    l.x=Math.min(1,Math.max(0,Number(l.x)||0.5));
    l.y=Math.min(1,Math.max(0,Number(l.y)||0.5));
  });
  return {tokens,strokes,arrows,shapes,labels};
}
function blankStep(){ return {tokens:[],strokes:[],arrows:[],shapes:[],labels:[]}; }
/* nunjuk field kerja ke langkah yang lagi kebuka */
function bindStep(b){
  const s=b.steps[b.step]||blankStep();
  b.tokens=s.tokens; b.strokes=s.strokes; b.arrows=s.arrows;
  b.shapes=s.shapes; b.labels=s.labels;
}
function fixBoard(b){
  if(!b||typeof b!=="object"||!b.id) return null;
  b.name=str(b.name,"Papan");
  b.bg=null;            /* map per-papan dicabut: sekarang satu map paten */
  /* papan versi lama nyimpen tokens/strokes langsung di akarnya — itu jadi
     langkah pertama, jadi nggak ada papan lama yang kosong mendadak */
  let steps=arr(b.steps);
  if(!steps.length) steps=[{tokens:b.tokens,strokes:b.strokes}];
  b.steps=steps.map(fixStep);
  b.step=Math.min(Math.max(0,Number(b.step)||0),b.steps.length-1);
  bindStep(b);
  b.at=Number(b.at)||0;
  return b;
}
/* yang disimpen cuma langkahnya — field kerja itu penunjuk ke array yang
   sama, kalau ikut ditulis isinya kesimpen dua kali */
function boardDoc(b){
  return {id:b.id,name:b.name,bg:b.bg||null,ar:b.ar||null,at:b.at||0,
          step:b.step||0,steps:b.steps};
}
function freshBoard(name){
  const b={id:"b"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),
    name:name||("Papan "+(boards.length+1)),bg:null,ar:MAP_AR,at:Date.now(),
    steps:[blankStep()],step:0};
  bindStep(b); return b;
}
/* ---- undo/redo papan ----
   Dulu Undo cuma nyopot coretan terakhir. Begitu token bisa digeser,
   diubah ukurannya, dan dipindah sekelompok sekaligus, itu nggak cukup:
   satu tarikan salah bisa mindahin lima token dan nggak ada jalan balik.

   Caranya paling sederhana yang bener: simpen potret seluruh langkah
   SEBELUM tiap perubahan. Potretnya kecil (token itu beberapa angka;
   yang agak berat cuma coretan), dibatasin 40 biar nggak numpuk, dan
   fitur baru apa pun otomatis keikut tanpa perlu ditambahin satu-satu. */
const BUNDO_MAX=40;
let bUndo=[], bRedo=[];
function boardState(){ return JSON.stringify({step:curBoard.step,steps:curBoard.steps}); }
function snapBoard(){
  if(!curBoard) return;
  bUndo.push(boardState());
  if(bUndo.length>BUNDO_MAX) bUndo.shift();
  bRedo.length=0;
  syncUndoBtns();
}
function applyBoardState(json){
  const d=JSON.parse(json);
  curBoard.steps=arr(d.steps).map(fixStep);
  if(!curBoard.steps.length) curBoard.steps=[blankStep()];
  curBoard.step=Math.min(Math.max(0,d.step|0),curBoard.steps.length-1);
  bindStep(curBoard); selToks.clear();
  renderBoardAll(); saveBoard();
}
function boardUndoStep(){
  if(!bUndo.length||!curBoard) return;
  bRedo.push(boardState());
  applyBoardState(bUndo.pop());
  syncUndoBtns();
}
function boardRedoStep(){
  if(!bRedo.length||!curBoard) return;
  bUndo.push(boardState());
  applyBoardState(bRedo.pop());
  syncUndoBtns();
}
function syncUndoBtns(){
  const u=$("boardUndo"), r=$("boardRedo");
  if(u) u.disabled=!bUndo.length||!boards.length;
  if(r) r.disabled=!bRedo.length||!boards.length;
}

function saveBoard(now){
  if(!curBoard) return;
  lsSave();
  clearTimeout(boardSaveTimer);
  const go=()=>store.doc("boards/"+curBoard.id).set(boardDoc(curBoard)).then(()=>markSaved(true)).catch(()=>markSaved(false));
  if(now) go(); else boardSaveTimer=setTimeout(go,500);
}
function boardCanvas(){ return $("boardCv"); }
/* Jatah tinggi papan diukur, bukan ditebak.

   Dulu angkanya dipatok di CSS (100vh - 362px). Tiap kali ada tombol baru,
   toolbar-nya wrap jadi dua baris dan angka itu meleset lagi — udah dua
   kali kejadian. Sekarang diukur dari posisi panggungnya sendiri plus
   tinggi baris langkah di bawahnya, jadi ngikut sendiri. */
function fitBoardBudget(){
  if(document.fullscreenElement) return;
  const st=$("boardStage"); if(!st) return;
  const top=st.getBoundingClientRect().top;          /* px visual */
  if(!top&&!st.offsetParent) return;                 /* tab lagi ketutup */
  const z=uiScale()||1;
  const row=$("stepRow"), note=document.querySelector(".boardnote");
  const below=(row?row.offsetHeight:0)+(note?note.offsetHeight:0)+34;   /* px CSS */
  const avail=(window.innerHeight-top)/z-below;
  $("boardWrap").style.setProperty("--bmax",Math.max(170,avail)+"px");
}
function fitCanvas(){
  fitBoardBudget();
  const cv=boardCanvas(), w=$("boardWrap");
  const r=w.getBoundingClientRect();
  const dpr=Math.min(window.devicePixelRatio||1,2);
  cv.width=Math.max(1,Math.round(r.width*dpr)); cv.height=Math.max(1,Math.round(r.height*dpr));
  drawStrokes();
}
/* ──────────────────────────────────────────────────────────────
   Panah gerakan.

   Ujungnya nyantol ke token lewat ID tetapnya, bukan koordinat. Jadi pas
   tokennya digeser, panahnya ikut — itu bedanya sama garis yang digambar
   pakai pena, yang langsung salah arah begitu heronya pindah.

   Ujung yang nggak nyantol ke token disimpen sebagai titik biasa, jadi
   panah ke lokasi kosong (ward, objektif) tetap bisa.
   ────────────────────────────────────────────────────────────── */
function tokByU(u){
  if(!curBoard) return null;
  /* dibaca dari elemennya kalau lagi diseret, biar panahnya ngikut
     sebelum posisinya kesimpen balik ke data */
  const i=curBoard.tokens.findIndex(t=>t.u===u);
  if(i<0) return null;
  const el=$("boardWrap").querySelector('.tok[data-i="'+i+'"]');
  if(el&&el.style.left&&el.style.top)
    return [parseFloat(el.style.left)/100,parseFloat(el.style.top)/100];
  const t=curBoard.tokens[i]; return [t.x,t.y];
}
function arrowEnd(e){
  if(!e) return null;
  if(typeof e.u==="string") return tokByU(e.u);
  return [e.x,e.y];
}
function drawArrow(ctx,W,H,a,scale){
  const A=arrowEnd(a.from), B=arrowEnd(a.to);
  if(!A||!B) return;
  const x1=A[0]*W, y1=A[1]*H, x2=B[0]*W, y2=B[1]*H;
  const dx=x2-x1, dy=y2-y1, len=Math.hypot(dx,dy);
  if(len<4) return;
  const w=Math.max(1.5,(a.w||4)*scale*1.4);
  ctx.save();
  ctx.strokeStyle=a.c||"#ffd24d"; ctx.fillStyle=a.c||"#ffd24d";
  ctx.lineWidth=w; ctx.lineCap="round"; ctx.lineJoin="round";
  if(a.d) ctx.setLineDash([w*2.4,w*2]);
  /* batang berhenti sebelum kepala, biar ujungnya nggak nebel */
  const head=Math.min(len*0.42,w*4.2);
  const ux=dx/len, uy=dy/len;
  ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2-ux*head*0.9,y2-uy*head*0.9); ctx.stroke();
  ctx.setLineDash([]);
  const px=-uy, py=ux;
  ctx.beginPath();
  ctx.moveTo(x2,y2);
  ctx.lineTo(x2-ux*head+px*head*0.48, y2-uy*head+py*head*0.48);
  ctx.lineTo(x2-ux*head-px*head*0.48, y2-uy*head-py*head*0.48);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
/* Shift nahan sebentar buat ngebalik setelan nempel — kepakai waktu cuma
   satu panah yang mau nyantol, nggak usah bolak-balik ngeklik tombolnya */
function snapOn(e){ return e&&e.shiftKey ? !arrowSnap : arrowSnap; }

/* Bentuk buat nandain area: bulat atau kotak. Isinya dikasih warna tipis,
   bukan cuma garis — di atas map yang ramai, garis doang gampang ilang,
   dan yang dia tandai itu AREA, bukan garisnya. */
function drawShape(ctx,W,H,h,scale){
  const x=h.x*W, y=h.y*H, w=h.w*W, ht=h.h*H;
  ctx.save();
  ctx.strokeStyle=h.c||"#ffd24d";
  ctx.lineWidth=Math.max(1.5,(h.lw||4)*scale*1.5);
  ctx.beginPath();
  if(h.s==="ellipse") ctx.ellipse(x+w/2,y+ht/2,Math.abs(w/2),Math.abs(ht/2),0,0,Math.PI*2);
  else ctx.rect(x,y,w,ht);
  ctx.globalAlpha=0.14; ctx.fillStyle=h.c||"#ffd24d"; ctx.fill();
  ctx.globalAlpha=1; ctx.stroke();
  ctx.restore();
}
function hitShape(p){
  if(!curBoard) return -1;
  for(let i=curBoard.shapes.length-1;i>=0;i--){
    const h=curBoard.shapes[i];
    if(p[0]>=h.x-0.012&&p[0]<=h.x+h.w+0.012&&p[1]>=h.y-0.012&&p[1]<=h.y+h.h+0.012) return i;
  }
  return -1;
}
function drawStrokes(){
  const cv=boardCanvas(); if(!cv||!curBoard) return;
  const ctx=cv.getContext("2d"); const W=cv.width,H=cv.height;
  ctx.clearRect(0,0,W,H);
  ctx.lineCap="round"; ctx.lineJoin="round";
  const scale=W/1550;
  curBoard.strokes.forEach(s=>{
    if(!s.pts||s.pts.length<1) return;
    ctx.strokeStyle=s.c; ctx.lineWidth=Math.max(1,s.w*scale*1.6);
    ctx.beginPath();
    s.pts.forEach((p,i)=>{ const x=p[0]*W,y=p[1]*H; if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); });
    if(s.pts.length===1){ ctx.lineTo(s.pts[0][0]*W+0.1,s.pts[0][1]*H); }
    ctx.stroke();
  });
  arr(curBoard.shapes).forEach(h=>drawShape(ctx,W,H,h,scale));
  if(shapeDraft) drawShape(ctx,W,H,
    {s:shapeDraft.s,x:Math.min(shapeDraft.x0,shapeDraft.x1),y:Math.min(shapeDraft.y0,shapeDraft.y1),
     w:Math.abs(shapeDraft.x1-shapeDraft.x0),h:Math.abs(shapeDraft.y1-shapeDraft.y0),
     c:shapeDraft.c,lw:shapeDraft.lw},scale);
  arr(curBoard.arrows).forEach(a=>drawArrow(ctx,W,H,a,scale));
  if(arrowDraft) drawArrow(ctx,W,H,arrowDraft,scale);
}
/* Ukuran token disimpen sebagai pengali, bukan piksel: papannya ikut lebar
   layar dan diekspor ke PNG 1600px, jadi angka piksel bakal salah di salah
   satu dari dua tempat itu. Token lama nggak punya field ini — dianggep 1,
   jadi papan yang udah ada nggak berubah tampilannya. */
const TOK_MIN=0.5, TOK_MAX=3, TOK_STEP=0.15;
/* ──────────────────────────────────────────────────────────────
   Pilihan di papan.

   Kuncinya string berkode jenis — "t3" token ke-3, "l0" tulisan ke-0 —
   bukan angka. Jadi token dan tulisan bisa kepilih barengan dan digeser,
   diubah ukurannya, atau dihapus dalam satu gerakan. Kalau kuncinya angka
   doang, tulisan bakal jadi warga kelas dua yang harus punya jalur sendiri
   buat tiap aksi.
   ────────────────────────────────────────────────────────────── */
const selToks=new Set();
const tokK=t=>{ const k=+(t&&t.k); return k>=TOK_MIN&&k<=TOK_MAX?k:1; };
const labK=l=>{ const k=+(l&&l.k); return k>=TOK_MIN&&k<=4?k:1; };
const pKey=(kind,i)=>kind+i;
const pKind=k=>k[0];
const pIdx=k=>+k.slice(1);
function pList(key){ return pKind(key)==="t"?(curBoard&&curBoard.tokens):(curBoard&&curBoard.labels); }
function piece(key){ const l=pList(key); return l&&l[pIdx(key)]; }
function pieceK(key){ const o=piece(key); return pKind(key)==="t"?tokK(o):labK(o); }
function pieceMax(key){ return pKind(key)==="t"?TOK_MAX:4; }
function pieceName(key){
  const o=piece(key); if(!o) return "?";
  return pKind(key)==="t" ? (byId.get(o.id)||{name:o.id}).name : '"'+o.t+'"';
}
function pieceEl(key){
  return $("boardWrap").querySelector(
    (pKind(key)==="t"?".tok":".blabel")+'[data-i="'+pIdx(key)+'"]');
}
const selList=()=>[...selToks].filter(k=>piece(k)).sort();

function renderTokens(){
  const w=$("boardWrap");
  [...w.querySelectorAll(".tok")].forEach(n=>n.remove());
  if(!curBoard){ renderTokSize(); return; }
  [...selToks].forEach(k=>{ if(!piece(k)) selToks.delete(k); });
  const one=selToks.size===1;
  curBoard.tokens.forEach((t,i)=>{
    const h=byId.get(t.id);
    const on=selToks.has(pKey("t",i));
    const b=document.createElement("button"); b.type="button";
    b.className="tok "+(t.s||"n")+(on?" sel":""); b.dataset.i=i; b.dataset.kind="t";
    b.style.left=(t.x*100)+"%"; b.style.top=(t.y*100)+"%";
    b.style.setProperty("--k",String(tokK(t)));
    b.title=(h?h.name:t.id)+" — tarik buat mindahin, scroll buat ukuran, "
      +"shift+klik buat nambah ke pilihan, klik kanan buat hapus";
    b.appendChild(portrait(h||{name:t.id,img:null}));
    /* gagang cuma muncul kalau yang kepilih satu: narik gagang buat sekelompok
       nggak jelas mau diukur dari mana — buat kelompok pakai tombol -/+ */
    if(on&&one) b.appendChild(mkGrip("t",i));
    w.appendChild(b);
  });
  renderTokSize();
}
function mkGrip(kind,i){
  const g=document.createElement("span"); g.className="tokgrip";
  g.dataset.i=i; g.dataset.kind=kind; g.title="Tarik buat ngatur ukuran";
  return g;
}
function renderLabels(){
  const w=$("boardWrap");
  [...w.querySelectorAll(".blabel")].forEach(n=>n.remove());
  if(!curBoard) return;
  const one=selToks.size===1;
  curBoard.labels.forEach((l,i)=>{
    const on=selToks.has(pKey("l",i));
    const b=document.createElement("div"); b.className="blabel"+(on?" sel":"");
    b.dataset.i=i; b.dataset.kind="l";
    b.style.left=(l.x*100)+"%"; b.style.top=(l.y*100)+"%";
    b.style.setProperty("--k",String(labK(l)));
    if(l.c) b.style.color=l.c;
    b.textContent=l.t;
    b.title=l.t+" — tarik buat mindahin, klik 2x buat ganti tulisan, klik kanan buat hapus";
    if(on&&one) b.appendChild(mkGrip("l",i));
    w.appendChild(b);
  });
}
function renderTokSize(){
  const box=$("tokSize");
  const sel=selList();
  box.hidden=!sel.length;
  $("boardAlign").hidden=sel.length<2;
  if(!sel.length) return;
  const ks=sel.map(pieceK);
  if(sel.length===1){
    $("tokSizeName").textContent=pieceName(sel[0]);
  }else{
    const nt=sel.filter(k=>pKind(k)==="t").length, nl=sel.length-nt;
    $("tokSizeName").textContent=[nt?nt+" hero":"",nl?nl+" tulisan":""].filter(Boolean).join(" + ");
  }
  const lo=Math.min(...ks), hi=Math.max(...ks);
  $("tokSizeVal").textContent = lo===hi ? Math.round(lo*100)+"%"
    : Math.round(lo*100)+"–"+Math.round(hi*100)+"%";
  $("tokSmaller").disabled=lo<=TOK_MIN+1e-6;
  $("tokBigger").disabled=sel.every(k=>pieceK(k)>=pieceMax(k)-1e-6);
}
function setPieceK(key,k,save){
  const o=piece(key); if(!o) return;
  o.k=Math.min(pieceMax(key),Math.max(TOK_MIN,Math.round(k*100)/100));
  const el=pieceEl(key);
  if(el) el.style.setProperty("--k",String(o.k));
  renderTokSize();
  if(save!==false) saveBoard();
}
/* dipakai tes dan kode lama: ukuran token lewat nomor urutnya */
function setTokK(i,k,save){ setPieceK(pKey("t",i),k,save); }
function bumpTok(step){
  const sel=selList(); if(!sel.length) return;
  snapBoard();
  sel.forEach(k=>setPieceK(k,pieceK(k)+step,false));
  renderTokSize(); saveBoard();
}
/* Pilihan diubah tanpa ngebangun ulang elemennya.

   renderTokens() ngapus semua .tok terus bikin lagi. Kalau itu dipanggil
   pas pointerdown — yang kejadian tiap kali narik token yang belum
   kepilih — elemen yang baru aja dikasih pointer capture ikut keapus,
   capture-nya ilang, dan seretannya putus. Hal yang sama bikin kotak
   seleksi kedip-kedip, soalnya tiap gerakan ngebangun ulang 10 token. */
function syncSelDom(){
  const w=$("boardWrap"), one=selToks.size===1;
  [...w.querySelectorAll(".tok,.blabel")].forEach(el=>{
    const key=pKey(el.dataset.kind,+el.dataset.i), on=selToks.has(key);
    el.classList.toggle("sel",on);
    const g=el.querySelector(".tokgrip");
    if(on&&one&&!g) el.appendChild(mkGrip(el.dataset.kind,+el.dataset.i));
    else if(g&&!(on&&one)) g.remove();
  });
  renderTokSize();
}
function setSel(list){
  selToks.clear(); arr(list).forEach(k=>selToks.add(k));
  syncSelDom();
}
function toggleSel(key){
  if(selToks.has(key)) selToks.delete(key); else selToks.add(key);
  syncSelDom();
}
function delSel(){
  const sel=selList(); if(!sel.length) return;
  snapBoard();
  const label=sel.length===1?pieceName(sel[0])+" diangkat dari papan."
                            :sel.length+" item diangkat dari papan.";
  /* dihapus dari belakang biar nomor urut yang belum kehapus nggak geser */
  const ts=sel.filter(k=>pKind(k)==="t").map(pIdx).sort((a,b)=>b-a);
  const ls=sel.filter(k=>pKind(k)==="l").map(pIdx).sort((a,b)=>b-a);
  /* panah yang nyantol ke token yang kehapus ikut dibuang — kalau nggak,
     panahnya nunjuk ke hero yang nggak ada dan nggak bisa dihapus lagi */
  const gone=new Set(ts.map(i=>curBoard.tokens[i].u));
  curBoard.arrows=curBoard.arrows.filter(a=>
    !(a.from&&gone.has(a.from.u))&&!(a.to&&gone.has(a.to.u)));
  curBoard.steps[curBoard.step].arrows=curBoard.arrows;
  ts.forEach(i=>curBoard.tokens.splice(i,1));
  ls.forEach(i=>curBoard.labels.splice(i,1));
  selToks.clear(); renderBoardAll(); saveBoard();
  toast(label);
}
/* the frame takes the map's own aspect ratio, so nothing is cropped
   and board coordinates land exactly where they do on the map */
function applyAR(){
  $("boardWrap").style.setProperty("--bar",String((curBoard&&curBoard.ar)||1.55));
}
/* Satu map buat semua papan, dibakar ke dalam build. Dulu tiap papan
   nyimpen map-nya sendiri dan tiap bikin papan baru harus upload ulang —
   padahal map-nya emang cuma satu dan nggak pernah ganti. */
const MAP_SRC="__MAP_SRC__";
const MAP_AR=1280/752;
function renderBoardBg(){
  const el=$("boardBgEl");
  const hint=$("boardHint");
  if(curBoard&&!curBoard.ar){ curBoard.ar=MAP_AR; saveBoard(); }
  applyAR();
  if(!el.querySelector("img")){
    el.textContent="";
    const i=document.createElement("img"); i.src=MAP_SRC; i.alt="Map";
    i.onload=()=>{ applyAR(); fitCanvas(); };
    el.appendChild(i);
  }
  el.style.background="";
  hint.hidden=true;
}
function renderBoardSel(){
  const sel=$("boardSel"); sel.textContent="";
  boards.forEach(b=>{ const o=document.createElement("option"); o.value=b.id; o.textContent=b.name; sel.appendChild(o); });
  if(curBoard) sel.value=curBoard.id;
  const none=!boards.length;
  ["boardRename","boardDel","boardPng","boardClear","boardUndo","toolErase"].forEach(id=>$(id).disabled=none);
}
function renderBoardAll(){
  renderSteps(); renderTokens(); renderLabels(); drawStrokes();
}
function renderWhiteboard(){
  renderBoardSel(); renderBoardBg(); renderSteps(); renderTokens(); renderLabels();
  fitCanvas(); syncUndoBtns();
}

/* ---- langkah ----
   Tombol "Duplikat" yang bikin ini kepakai: bikin langkah 1, duplikat,
   geser dikit, jadi langkah 2. Nyusun enam langkah rotasi jadi cepat. */
function renderSteps(){
  const box=$("stepBar"); if(!box) return;
  box.textContent="";
  if(!curBoard){ box.hidden=true; return; }
  box.hidden=false;
  curBoard.steps.forEach((s,i)=>{
    const b=document.createElement("button"); b.type="button"; b.className="stepn";
    b.textContent=String(i+1);
    b.setAttribute("aria-pressed",String(i===curBoard.step));
    const n=s.tokens.length+s.labels.length+s.arrows.length+s.strokes.length;
    b.title="Langkah "+(i+1)+(n?" — "+n+" isi":" — kosong");
    b.onclick=()=>gotoStep(i);
    box.appendChild(b);
  });
  const add=document.createElement("button");
  add.type="button"; add.className="stepn add"; add.textContent="+";
  add.title="Tambah langkah kosong"; add.onclick=()=>addStep(false);
  box.appendChild(add);
  $("stepDup").disabled=false;
  $("stepDel").disabled=curBoard.steps.length<2;
  $("stepInfo").textContent="Langkah "+(curBoard.step+1)+" dari "+curBoard.steps.length;
}
function gotoStep(i){
  if(!curBoard||i<0||i>=curBoard.steps.length||i===curBoard.step) return;
  curBoard.step=i; bindStep(curBoard); selToks.clear();
  renderBoardAll(); saveBoard();
}
function addStep(copy){
  if(!curBoard) return;
  snapBoard();
  const src=curBoard.steps[curBoard.step];
  const s=copy?fixStep(JSON.parse(JSON.stringify(src))):blankStep();
  /* salinan langkah tetap pakai ID token yang sama, biar panah yang
     nyantol ke hero itu kebawa dan masih nunjuk ke token yang bener */
  if(copy) s.tokens.forEach((t,i)=>{ if(src.tokens[i]) t.u=src.tokens[i].u; });
  curBoard.steps.splice(curBoard.step+1,0,s);
  curBoard.step++; bindStep(curBoard); selToks.clear();
  renderBoardAll(); saveBoard();
  toast(copy?"Langkah "+(curBoard.step+1)+" — salinan langkah sebelumnya."
            :"Langkah "+(curBoard.step+1)+" — kosong.");
}
function delStep(){
  if(!curBoard||curBoard.steps.length<2) return;
  snapBoard();
  curBoard.steps.splice(curBoard.step,1);
  curBoard.step=Math.min(curBoard.step,curBoard.steps.length-1);
  bindStep(curBoard); selToks.clear();
  renderBoardAll(); saveBoard(); toast("Langkah dihapus.");
}
function setBoard(id){
  curBoard=boards.find(b=>b.id===id)||boards[0]||null;
  try{ localStorage.setItem("hokdraft.board",curBoard?curBoard.id:""); }catch(e){}
  renderWhiteboard();
}

/* pointer drawing */
let drawing=false, cur=null;
function relPos(e){
  const r=$("boardWrap").getBoundingClientRect();
  return [Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),
          Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))];
}
function hitStroke(p){
  if(!curBoard) return -1;
  const tol=0.022;
  for(let i=curBoard.strokes.length-1;i>=0;i--){
    const s=curBoard.strokes[i];
    for(const q of (s.pts||[])){
      const dx=(q[0]-p[0])*1.55, dy=q[1]-p[1];
      if(Math.hypot(dx,dy)<tol) return i;
    }
  }
  return -1;
}
function boardDown(e){
  if(!curBoard||e.button===2) return;
  if(penMode==="select") return;      /* kotak seleksi yang ngurus, bukan pena */
  const p=relPos(e);
  /* panah dan bentuk ditangani di boardWrap: dia yang ngeliat klik di atas
     token juga, canvas nggak */
  if(penMode==="arrow"||penMode==="ellipse"||penMode==="rect") return;
  if(penMode==="erase"){
    const ai=hitArrow(p);
    if(ai>=0){ snapBoard(); curBoard.arrows.splice(ai,1); drawStrokes(); saveBoard(); return; }
    const si=hitShape(p);
    if(si>=0){ snapBoard(); curBoard.shapes.splice(si,1); drawStrokes(); saveBoard(); return; }
    const i=hitStroke(p);
    if(i>=0){ snapBoard(); curBoard.strokes.splice(i,1); drawStrokes(); saveBoard(); }
    return;
  }
  snapBoard();
  drawing=true; cur={c:penColor,w:penWidth,pts:[p]};
  curBoard.strokes.push(cur);
  boardCanvas().setPointerCapture(e.pointerId);
  drawStrokes();
}
function boardMove(e){
  if(!drawing||!cur) return;
  const p=relPos(e), last=cur.pts[cur.pts.length-1];
  if(Math.hypot(p[0]-last[0],p[1]-last[1])<0.002) return;
  cur.pts.push(p); drawStrokes();
}
function boardUp(){
  if(!drawing) return; drawing=false; cur=null; saveBoard();
}
/* token terdekat dalam jangkauan sentuh — dipakai buat nyantolin panah */
function tokNear(p){
  if(!curBoard) return null;
  let best=null,bd=0.045;
  curBoard.tokens.forEach(t=>{
    const d=Math.hypot(t.x-p[0],t.y-p[1]);
    const reach=0.028*tokK(t)+0.012;
    if(d<Math.max(bd,reach)&&(!best||d<bd)){ best=t; bd=d; }
  });
  return best;
}
function hitArrow(p){
  if(!curBoard) return -1;
  for(let i=curBoard.arrows.length-1;i>=0;i--){
    const a=curBoard.arrows[i];
    const A=arrowEnd(a.from), B=arrowEnd(a.to); if(!A||!B) continue;
    const dx=B[0]-A[0], dy=B[1]-A[1], L2=dx*dx+dy*dy; if(!L2) continue;
    let t=((p[0]-A[0])*dx+(p[1]-A[1])*dy)/L2; t=Math.max(0,Math.min(1,t));
    const d=Math.hypot(p[0]-(A[0]+t*dx),p[1]-(A[1]+t*dy));
    if(d<0.018) return i;
  }
  return -1;
}

/* token drag + resize.
   Satu pointerdown bisa jadi tiga hal: narik gagang = ubah ukuran, geser
   token = pindah, lepas tanpa geser = pilih. Yang ketiga ini yang bikin
   gagang ukurannya muncul, jadi klik biasa nggak kehilangan fungsi lamanya. */
let dragTok=null, sizeTok=null, marq=null;
const PIECE_SEL=".tok,.blabel";
function keyOfEl(el){ return pKey(el.dataset.kind||"t",+el.dataset.i); }

$("boardWrap").addEventListener("pointerdown",e=>{
  if(e.button===2) return;
  /* pas layar penuh, toolbar ada DI DALAM papan — kliknya nggak boleh
     dianggap nggambar atau ngelepas pilihan */
  if(e.target.closest(".fsui")) return;
  /* Mode Panah dicek paling awal: token itu elemen DOM di atas canvas, jadi
     kalau ini ditaruh di handler canvas, narik panah DARI hero nggak pernah
     kebaca — yang kejadian malah tokennya keseret. */
  if(penMode==="arrow"){
    const p=relPos(e), t=snapOn(e)?tokNear(p):null;
    arrowDraft={from:t?{u:t.u}:{x:p[0],y:p[1]},to:{x:p[0],y:p[1]},
      c:penColor,w:penWidth,d:arrowDash};
    $("boardWrap").setPointerCapture(e.pointerId);
    e.preventDefault(); return;
  }
  if(penMode==="ellipse"||penMode==="rect"){
    const p=relPos(e);
    shapeDraft={s:penMode,x0:p[0],y0:p[1],x1:p[0],y1:p[1],c:penColor,lw:penWidth};
    $("boardWrap").setPointerCapture(e.pointerId);
    e.preventDefault(); return;
  }
  const g=e.target.closest(".tokgrip");
  if(g){
    const key=pKey(g.dataset.kind||"t",+g.dataset.i), o=piece(key); if(!o) return;
    const r=$("boardWrap").getBoundingClientRect();
    const cx=r.left+o.x*r.width, cy=r.top+o.y*r.height;
    snapBoard();
    sizeTok={key,cx,cy,d0:Math.hypot(e.clientX-cx,e.clientY-cy)||1,k0:pieceK(key)};
    g.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation();
    return;
  }
  const el=e.target.closest(PIECE_SEL);
  if(el){
    const key=keyOfEl(el);
    if(e.shiftKey){ toggleSel(key); e.preventDefault(); return; }
    /* narik yang udah ikut kepilih = narik satu kelompok; narik yang di
       luar pilihan = pilihan lama dilepas, cuma dia yang kebawa */
    if(!selToks.has(key)) setSel([key]);
    const sel=selList();
    dragTok={key,moved:false,x0:e.clientX,y0:e.clientY,
      start:sel.map(k=>({k,x:piece(k).x,y:piece(k).y})),
      p0:relPos(e)};
    el.setPointerCapture(e.pointerId); e.preventDefault();
    return;
  }
  /* latar kosong: mode Pilih bikin kotak seleksi, mode lain biar digambar */
  if(penMode==="select"){
    const p=relPos(e);
    marq={x0:p[0],y0:p[1],x1:p[0],y1:p[1],add:e.shiftKey,
      base:e.shiftKey?selList():[]};
    const box=document.createElement("div"); box.className="marq"; box.id="marqBox";
    $("boardWrap").appendChild(box);
    $("boardWrap").setPointerCapture(e.pointerId);
    e.preventDefault();
  }
});
$("boardWrap").addEventListener("pointermove",e=>{
  if(arrowDraft){
    const p=relPos(e), t=snapOn(e)?tokNear(p):null;
    arrowDraft.to=t?{u:t.u}:{x:p[0],y:p[1]};
    drawStrokes(); return;
  }
  if(shapeDraft){
    const p=relPos(e); shapeDraft.x1=p[0]; shapeDraft.y1=p[1];
    drawStrokes(); return;
  }
  if(sizeTok){
    const d=Math.hypot(e.clientX-sizeTok.cx,e.clientY-sizeTok.cy);
    setPieceK(sizeTok.key,sizeTok.k0*(d/sizeTok.d0),false);
    return;
  }
  if(marq){
    const p=relPos(e); marq.x1=p[0]; marq.y1=p[1];
    const b=$("marqBox"); if(b){
      b.style.left=(Math.min(marq.x0,marq.x1)*100)+"%";
      b.style.top=(Math.min(marq.y0,marq.y1)*100)+"%";
      b.style.width=(Math.abs(marq.x1-marq.x0)*100)+"%";
      b.style.height=(Math.abs(marq.y1-marq.y0)*100)+"%";
    }
    setSel(marqHits());
    return;
  }
  if(!dragTok) return;
  if(!dragTok.moved){
    if(Math.abs(e.clientX-dragTok.x0)+Math.abs(e.clientY-dragTok.y0)<5) return;
    dragTok.moved=true; snapBoard();
    dragTok.start.forEach(s=>{ const el=pieceEl(s.k); if(el) el.classList.add("drag"); });
  }
  const p=relPos(e), dx=p[0]-dragTok.p0[0], dy=p[1]-dragTok.p0[1];
  dragTok.start.forEach(s=>{
    const el=pieceEl(s.k); if(!el) return;
    el.style.left=(Math.min(1,Math.max(0,s.x+dx))*100)+"%";
    el.style.top=(Math.min(1,Math.max(0,s.y+dy))*100)+"%";
  });
  drawStrokes();                      /* panah ikut pindah sambil ditarik */
});
function marqHits(){
  if(!marq||!curBoard) return [];
  const lo=[Math.min(marq.x0,marq.x1),Math.min(marq.y0,marq.y1)];
  const hi=[Math.max(marq.x0,marq.x1),Math.max(marq.y0,marq.y1)];
  const inside=o=>o.x>=lo[0]&&o.x<=hi[0]&&o.y>=lo[1]&&o.y<=hi[1];
  const hit=[];
  curBoard.tokens.forEach((t,i)=>{ if(inside(t)) hit.push(pKey("t",i)); });
  curBoard.labels.forEach((l,i)=>{ if(inside(l)) hit.push(pKey("l",i)); });
  return marq.add?[...new Set(marq.base.concat(hit))]:hit;
}
$("boardWrap").addEventListener("pointerup",e=>{
  if(shapeDraft){
    const d=shapeDraft; shapeDraft=null;
    const w=Math.abs(d.x1-d.x0), h=Math.abs(d.y1-d.y0);
    if(w>0.015&&h>0.015){
      snapBoard();
      curBoard.shapes.push({s:d.s,x:Math.min(d.x0,d.x1),y:Math.min(d.y0,d.y1),
        w,h,c:d.c,lw:d.lw});
      saveBoard();
    }
    drawStrokes(); return;
  }
  if(arrowDraft){
    const a=arrowDraft; arrowDraft=null;
    const A=arrowEnd(a.from), B=arrowEnd(a.to);
    /* panah sependek ini biasanya salah klik, bukan niat */
    if(A&&B&&Math.hypot(B[0]-A[0],B[1]-A[1])>0.02){
      snapBoard(); curBoard.arrows.push(a); saveBoard();
      const src=a.from.u&&curBoard.tokens.find(t=>t.u===a.from.u);
      toast(src?"Panah nyantol ke "+(byId.get(src.id)||{name:"hero"}).name:"Panah ditaruh.");
    }
    drawStrokes(); return;
  }
  if(sizeTok){ const key=sizeTok.key; sizeTok=null; saveBoard();
    if(piece(key)) toast(pieceName(key)+" — "+Math.round(pieceK(key)*100)+"%");
    return; }
  if(marq){
    const hits=marqHits(); marq=null;
    const b=$("marqBox"); if(b) b.remove();
    setSel(hits);
    if(hits.length) toast(hits.length+" item kepilih — tarik buat gerakin bareng.");
    return;
  }
  if(!dragTok) return;
  const d=dragTok; dragTok=null;
  if(!d.moved){ setSel([d.key]); return; }   /* klik tanpa geser = pilih dia doang */
  const p=relPos(e), dx=p[0]-d.p0[0], dy=p[1]-d.p0[1];
  d.start.forEach(s=>{
    const o=piece(s.k); if(!o) return;
    o.x=Math.min(1,Math.max(0,s.x+dx)); o.y=Math.min(1,Math.max(0,s.y+dy));
  });
  renderTokens(); renderLabels(); drawStrokes(); saveBoard();
});
$("boardWrap").addEventListener("wheel",e=>{
  if(e.target.closest(".fsui")) return;
  const el=e.target.closest(PIECE_SEL); if(!el) return;
  e.preventDefault();
  const key=keyOfEl(el); if(!piece(key)) return;
  /* scroll di atas salah satu yang kepilih = sekelompok ikut berubah */
  if(selToks.has(key)) bumpTok(e.deltaY<0?TOK_STEP:-TOK_STEP);
  else { setSel([key]); snapBoard(); setPieceK(key,pieceK(key)+(e.deltaY<0?TOK_STEP:-TOK_STEP)); }
},{passive:false});
/* klik di latar kosong = lepas pilihan (kecuali lagi nambah pakai shift) */
$("boardWrap").addEventListener("pointerdown",e=>{
  if(penMode==="arrow"||e.target.closest(".fsui")) return;
  if(selToks.size&&!e.target.closest(PIECE_SEL)&&!e.shiftKey) setSel([]);
});
$("boardWrap").addEventListener("contextmenu",e=>{
  if(e.target.closest(".fsui")) return;
  const el=e.target.closest(PIECE_SEL); if(!el) return;
  e.preventDefault();
  const key=keyOfEl(el); if(!piece(key)) return;
  /* klik kanan di salah satu yang kepilih ngangkat semuanya sekalian */
  if(selToks.has(key)&&selToks.size>1){ delSel(); return; }
  setSel([key]); delSel();
});
/* klik 2x tulisan buat ganti isinya */
$("boardWrap").addEventListener("dblclick",e=>{
  const el=e.target.closest(".blabel"); if(!el) return;
  const key=keyOfEl(el), l=piece(key); if(!l) return;
  const v=prompt("Tulisan:",l.t);
  if(v===null) return;
  snapBoard();
  if(!v.trim()){ setSel([key]); delSel(); return; }
  l.t=v.trim(); renderLabels(); saveBoard();
});
function addLabel(){
  if(!curBoard){ toast("Bikin papan dulu."); return; }
  const v=prompt("Tulisan apa?","");
  if(v===null||!v.trim()) return;
  snapBoard();
  curBoard.labels.push({t:v.trim(),x:0.5,y:0.12+curBoard.labels.length*0.05,k:1,c:null});
  renderLabels(); saveBoard();
  setSel([pKey("l",curBoard.labels.length-1)]);
  toast("Tulisan ditaruh — tarik buat mindahin, klik 2x buat ganti.");
}
function addToken(id){
  if(!curBoard){ toast("Bikin papan dulu."); return; }
  const n=curBoard.tokens.length;
  /* token baru ngikut ukuran token terakhir: biasanya lagi nyusun satu
     kelompok yang ukurannya sama, jadi nggak perlu diatur satu-satu */
  const last=curBoard.tokens[n-1];
  snapBoard();
  curBoard.tokens.push({id,u:uid(),s:tokSide,k:last?tokK(last):1,
    x:0.5+((n%5)-2)*0.06,y:0.5+Math.floor(n/5)*0.07});
  renderTokens(); saveBoard();
  toast((byId.get(id)||{name:id}).name+" ditaruh — tarik buat mindahin, klik buat atur ukuran.");
}
async function boardToPng(){
  if(!curBoard) return;
  const ar=curBoard.ar||1.55;
  const W=1600, H=Math.round(W/ar);
  const out=document.createElement("canvas"); out.width=W; out.height=H;
  const ctx=out.getContext("2d");
  const img=$("boardBgEl").querySelector("img");
  await new Promise(res=>{
    if(!img){ ctx.fillStyle=BLANK_BG; ctx.fillRect(0,0,W,H); return res(); }
    const i2=new Image();
    i2.onload=()=>{ ctx.drawImage(i2,0,0,W,H); res(); };
    i2.onerror=()=>{ ctx.fillStyle=BLANK_BG; ctx.fillRect(0,0,W,H); res(); };
    i2.src=img.src;
  });
  ctx.lineCap="round"; ctx.lineJoin="round";
  const kw=W/1550;
  curBoard.strokes.forEach(s=>{
    if(!s.pts||!s.pts.length) return;
    ctx.strokeStyle=s.c; ctx.lineWidth=Math.max(1,s.w*kw*1.6);
    ctx.beginPath();
    s.pts.forEach((p,i)=>{ const x=p[0]*W,y=p[1]*H; if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); });
    if(s.pts.length===1) ctx.lineTo(s.pts[0][0]*W+0.1,s.pts[0][1]*H);
    ctx.stroke();
  });
  /* panah digambar sebelum token biar ujungnya ketutup bulatan heronya,
     sama kayak di layar */
  arr(curBoard.shapes).forEach(h=>drawShape(ctx,W,H,h,kw));
  arr(curBoard.arrows).forEach(a=>drawArrow(ctx,W,H,a,kw));
  const RING={b:"#4d92d9",r:"#e0645c",n:"#f0ead8"};
  for(const t of curBoard.tokens){
    const h=byId.get(t.id); const R=Math.round(34*kw*tokK(t)), x=t.x*W, y=t.y*H;
    ctx.save(); ctx.beginPath(); ctx.arc(x,y,R,0,Math.PI*2); ctx.closePath();
    if(h&&h.img){
      const im=await new Promise(res=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=()=>res(null); i.crossOrigin="anonymous"; i.src=imgSrc(h.img); });
      if(im){ ctx.clip(); ctx.drawImage(im,x-R,y-R,R*2,R*2); }
      else { ctx.fillStyle="#44504a"; ctx.fill(); }
    }else{
      ctx.fillStyle="#44504a"; ctx.fill(); ctx.clip();
      ctx.fillStyle="#fff"; ctx.font="700 "+Math.round(24*tokK(t))+"px sans-serif";
      ctx.textAlign="center"; ctx.textBaseline="middle";
      ctx.fillText(monogram((h||{name:t.id}).name),x,y);
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(x,y,R,0,Math.PI*2);
    ctx.strokeStyle=RING[t.s]||RING.n; ctx.lineWidth=Math.max(2,5*kw); ctx.stroke();
  }
  arr(curBoard.labels).forEach(l=>{
    ctx.save();
    ctx.font="800 "+Math.round(21*kw*labK(l))+"px system-ui,sans-serif";
    ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.lineWidth=Math.max(2,5*kw*labK(l)); ctx.strokeStyle="rgba(0,0,0,.72)";
    ctx.lineJoin="round";
    ctx.strokeText(l.t,l.x*W,l.y*H);
    ctx.fillStyle=l.c||"#ffffff";
    ctx.fillText(l.t,l.x*W,l.y*H);
    ctx.restore();
  });
  const blob=await new Promise(r=>out.toBlob(r,"image/png"));
  const nm=(curBoard.name||"papan").replace(/[^\w\-]+/g,"_")
    +(curBoard.steps.length>1?"-langkah"+(curBoard.step+1):"");
  await saveFile(nm+".png",blob);
  toast("PNG kesimpen.");
}

/* ---- full backup: data + every referenced image, as one zip ---- */
const EXT={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif","image/svg+xml":"svg"};
async function exportAll(){
  if(typeof JSZip==="undefined"){ toast("Modul zip belum kemuat, coba lagi sebentar."); return; }
  const zip=new JSZip();
  const want=new Map();                       /* assetId -> path inside the zip, minus extension */
  const heroesOut=heroes.map(h=>{
    const o={id:h.id,name:h.name,lanes:h.lanes||[],dmg:h.dmg||null,prio:!!h.prio,
      offmeta:!!h.offmeta,weak:h.weak||[],combo:h.combo||[],custom:!!h.custom,img:null};
    if(h.img){ o.img="images/heroes/"+h.id; want.set(h.img,"images/heroes/"+h.id); }
    return o;
  });
  const teamsOut=teams.map(t=>{
    const o=JSON.parse(JSON.stringify(t));
    if(t.logo){ o.logo="images/teams/"+t.id; want.set(t.logo,"images/teams/"+t.id); }
    return o;
  });
  /* map nggak ikut dibackup lagi: satu map paten, udah nempel di build */
  const boardsOut=boards.map(b=>JSON.parse(JSON.stringify(boardDoc(b))));
  /* tier list ikut dibackup: role yang belum pernah dibuka diambil dari
     store dulu, biar backup-nya lengkap walau tab-nya belum disentuh */
  await Promise.all(TIER_ROLES.map(([r])=>tierLoad(r).catch(()=>{})));
  const tiersOut={};
  TIER_ROLES.forEach(([r])=>{
    const d=tierBook[r];
    if(d&&TIER_DEF.some(([k])=>arr(d[k]).length)) tiersOut[r]=d;
  });

  zip.file("data.json",JSON.stringify({
    version:1,exportedAt:new Date().toISOString(),
    heroes:heroesOut,teams:teamsOut,boards:boardsOut,series:S,tiers:tiersOut
  },null,1));

  let ok=0,fail=0,i=0;
  const total=want.size;
  for(const [id,base] of want){
    i++;
    if(i%10===0||i===1) toast("Ngambil gambar "+i+"/"+total+"…");
    try{
      const blob=await getImageBlob(id);
      if(!blob) throw new Error("tidak ada");
      const ext=EXT[blob.type]||"jpg";
      zip.file(base+"."+ext,blob);
      ok++;
    }catch(e){ fail++; console.warn("gagal ambil",id,base,e); }
  }
  toast("Bikin ZIP…");
  const out=await zip.generateAsync({type:"blob",compression:"STORE"});
  const name="hok-draft-backup-"+new Date().toISOString().slice(0,10)+".zip";
  await saveFile(name,out);
  toast(ok+" gambar + data kesimpen"+(fail?" · "+fail+" gagal":"")+" ("+Math.round(out.size/1048576)+" MB)");
}

function buildBGrid(){
  const g=$("bGrid");
  emitGallery(g,h=>{
    const b=document.createElement("button"); b.type="button"; b.className="hc"; b.dataset.id=h.id;
    b.appendChild(portrait(h));
    const mk=document.createElement("span"); mk.className="marks";
    if(h.prio){ const s=document.createElement("span"); s.className="mk p"; s.textContent="★"; mk.appendChild(s); }
    b.appendChild(mk);
    const n=document.createElement("span"); n.className="cn"; n.textContent=h.name; b.appendChild(n);
    return b;
  });
  const e=document.createElement("p"); e.className="gridempty"; e.id="bEmpty"; e.hidden=true;
  e.textContent="Nggak ada hero yang cocok."; g.appendChild(e);
  bGridBuilt=true;
}
function renderBGrid(){
  if(!bGridBuilt) buildBGrid();
  const q=norm(bQuery); let shown=0;
  [...$("bGrid").querySelectorAll(".hc")].forEach(b=>{
    if(!b.dataset.id) return;
    const h=byId.get(b.dataset.id); if(!h){ b.hidden=true; return; }
    const passF = bFilter==="all" ? true : bFilter==="prio" ? !!h.prio : h.lanes.includes(bFilter);
    b.hidden=!(passF && (!q||norm(h.name).includes(q)));
    if(!b.hidden) shown++;
    b.classList.toggle("glow",!!h.prio); b.classList.toggle("gl-prio",!!h.prio);
    b.title="Taruh "+h.name+" di papan";
    const old=b.querySelector(".ph"), fresh=portrait(h);
    if(old.innerHTML!==fresh.innerHTML||old.getAttribute("style")!==fresh.getAttribute("style")) b.replaceChild(fresh,old);
    b.querySelector(".cn").textContent=h.name;
  });
  $("bEmpty").hidden=shown>0;
  syncHeads($("bGrid"),LANES.includes(bFilter));
}

/* ---- teams ---- */
let teams=[], logoTarget=null, teamOpen=null, laneOpen=null, teamTab="stats";

/* Everything here is counted from what was actually recorded in each series.
   Percentages always travel with their sample size — a 100% winrate on two
   games is noise, and a coaching tool must not dress it up as a finding. */
/* ──────────────────────────────────────────────────────────────
   Everything below is counted from what was actually recorded in
   each series. Nothing is estimated and nothing is imported from
   outside. Two rules hold throughout:

   1. `w` always means OUR win. For enemy heroes that means our
      winrate when they had that hero — not the hero's own winrate.
      One convention everywhere, so the renderer can't flip a sign.
   2. Every percentage travels with its sample size. A 100% winrate
      on two games is noise; a coaching tool that dresses that up as
      a finding is worse than one that stays quiet.
   ────────────────────────────────────────────────────────────── */
const gcount=h=>arr(h.games).length||Number(h.gameCount)||0;
function teamStats(t){
  const hist=arr(t.history).slice().sort((a,b)=>(a.at||0)-(b.at||0));
  const S={
    series:{w:0,l:0}, games:{w:0,l:0},
    side:{blue:{g:0,w:0},red:{g:0,w:0}},
    mine:new Map(),        /* hero kami: p = dipake, w = kami menang */
    foes:new Map(),        /* per lawan */
    roles:new Map(),       /* lane -> Map(heroId -> {p,w}) */
    /* Satu kotak = satu seri, bukan satu game. Lawan HYVE 1–3 itu SATU
       kekalahan, bukan tiga merah satu ijo — rincian per game-nya udah
       ada di blue/red side dan di riwayat. */
    form:[],               /* hasil per seri, paling lama dulu */
    picks:0, lastAt:0
  };
  hist.forEach(h=>{
    h.win?S.series.w++:S.series.l++;
    if(h.at>S.lastAt) S.lastAt=h.at;
    const key=(h.vs||"—");
    const f=S.foes.get(key)||{sw:0,sl:0,gw:0,gl:0,lastAt:0};
    h.win?f.sw++:f.sl++; if(h.at>f.lastAt) f.lastAt=h.at;
    S.foes.set(key,f);
    S.form.push({win:!!h.win,vs:key,at:h.at,score:h.score||""});
    arr(h.games).forEach(g=>{
      g.win?S.games.w++:S.games.l++;
      g.win?f.gw++:f.gl++;
      const sd=S.side[g.side]; if(sd){ sd.g++; if(g.win) sd.w++; }
      arr(g.mine).forEach(id=>{
        const e=S.mine.get(id)||{p:0,w:0}; e.p++; if(g.win) e.w++; S.mine.set(id,e);
        S.picks++;
        const hh=byId.get(id); if(!hh) return;
        const lane=arr(hh.lanes)[0]; if(!lane) return;
        const m=S.roles.get(lane)||new Map(); const le=m.get(id)||{p:0,w:0};
        le.p++; if(g.win) le.w++; m.set(id,le); S.roles.set(lane,m);
      });
    });
  });
  return S;
}
const pct=(w,n)=>n?Math.round(w/n*100):0;
const MIN_SAMPLE=5;                 /* di bawah ini persentasenya ditandai tipis */
/* sort by games played, then by our winrate, then by name — stable and readable */
function rank(m){
  return [...m].sort((a,b)=>(b[1].p-a[1].p)
    ||(b[1].w/Math.max(1,b[1].p)-a[1].w/Math.max(1,a[1].p))
    ||hName(a[0]).localeCompare(hName(b[0])));
}
function hName(id){ const h=byId.get(id); return h?h.name:String(id); }
/* ══════════════════ PAPAN HERO POWER PER TIM ══════════════════
   Baris = lane, kolom = seberapa jago tim itu makenya. Sumbu tegaknya
   BUKAN peringkat — clash nggak lebih bagus dari roam, itu cuma posisi.
   Yang diperingkat cuma sumbu datarnya: POWER / GREAT / TRASH.

   Seretnya pake mesin yang sama persis kayak tier list (DRAG_HOST), bukan
   salinan — biar bug seretan yang dulu udah dibenerin nggak balik lagi di
   papan kedua.                                                            */
const POW_DEF=[["power","POWER","#8b5cf6"],["great","GREAT","#3b86d6"],
               ["trash","TRASH","#6b7280"]];
let powTeam=null, powPick=null, powQuery="";

function powBlank(){
  const o={}; LANES.forEach(l=>{ o[l]={}; POW_DEF.forEach(([k])=>o[l][k]=[]); });
  return o;
}
function powFix(v){
  const o=powBlank();
  if(v&&typeof v==="object") LANES.forEach(l=>{
    const src=v[l]; if(!src||typeof src!=="object") return;
    POW_DEF.forEach(([k])=>{
      o[l][k]=arr(src[k]).filter(x=>typeof x==="string"&&byId.has(x));
    });
  });
  /* satu hero cuma boleh nempel di SATU petak — kalau data lama punya dobel,
     yang pertama yang dipake, sisanya dibuang. Tanpa ini hero bisa kelihatan
     POWER sekaligus TRASH dan highlight-nya nggak ketebak. */
  const seen=new Set();
  LANES.forEach(l=>POW_DEF.forEach(([k])=>{
    o[l][k]=o[l][k].filter(id=>!seen.has(id)&&seen.add(id));
  }));
  return o;
}
const powOf=t=>{ if(!t.power) t.power=powBlank(); return t.power; };
function powWhere(t,id){
  const d=powOf(t);
  for(const l of LANES) for(const [k] of POW_DEF) if(d[l][k].includes(id)) return {lane:l,k:k};
  return null;
}
function powRemove(t,id){
  const d=powOf(t);
  LANES.forEach(l=>POW_DEF.forEach(([k])=>{
    const i=d[l][k].indexOf(id); if(i>=0) d[l][k].splice(i,1);
  }));
}
/* key petaknya "<lane>:<grade>" — satu string, biar muat di dataset.k dan
   mesin seretnya nggak usah tau soal dua sumbu */
function powPut(id,key,at){
  const t=powTeam; if(!t||!byId.has(id)) return;
  const [lane,k]=String(key).split(":");
  if(!LANES.includes(lane)||!POW_DEF.some(([x])=>x===k)) return;
  powRemove(t,id);
  const row=powOf(t)[lane][k];
  const i=(at==null||at<0||at>row.length)?row.length:at;
  row.splice(i,0,id);
  powPick=null; saveTeam(t); renderPowBoard();
}
function powToPool(id){
  const t=powTeam; if(!t) return;
  powRemove(t,id); saveTeam(t); renderPowBoard();
}
function powChip(h){
  const b=document.createElement("button"); b.type="button"; b.className="hc tchip"; b.dataset.id=h.id;
  b.appendChild(portrait(h));
  const n=document.createElement("span"); n.className="cn"; n.textContent=h.name; b.appendChild(n);
  b.title=h.name+" — klik buat balikin ke kolam, atau seret ke petak lain";
  return b;
}
function renderPowGrid(){
  const box=$("powGrid"); box.textContent="";
  const d=powOf(powTeam);
  const head=document.createElement("div"); head.className="powrow powhead";
  head.appendChild(document.createElement("span"));
  POW_DEF.forEach(([k,label])=>{
    const c=document.createElement("span"); c.className="powh ph-"+k;
    c.textContent=label; head.appendChild(c);
  });
  box.appendChild(head);
  LANES.forEach(l=>{
    const row=document.createElement("div"); row.className="powrow";
    const lab=document.createElement("div"); lab.className="powlane"; lab.textContent=LN[l];
    lab.style.setProperty("--lc",LANE_COL[l]||"var(--ink-dim)");
    row.appendChild(lab);
    POW_DEF.forEach(([k,label,col])=>{
      const cell=document.createElement("div"); cell.className="tdrop powcell pc-"+k;
      cell.dataset.k=l+":"+k; cell.style.setProperty("--pc",col);
      cell.style.setProperty("--lc",LANE_COL[l]||col);
      arr(d[l][k]).forEach(id=>{ const h=byId.get(id); if(h) cell.appendChild(powChip(h)); });
      if(!cell.children.length){
        const e=document.createElement("span"); e.className="tempty";
        e.textContent=powPick?"Taro "+(byId.get(powPick)||{name:"hero"}).name+" di sini":"—";
        cell.appendChild(e);
      }
      row.appendChild(cell);
    });
    box.appendChild(row);
  });
}
function buildPowPool(){
  emitGallery($("powPool"),h=>{
    const b=document.createElement("button"); b.type="button"; b.className="hc"; b.dataset.id=h.id;
    b.appendChild(portrait(h));
    const n=document.createElement("span"); n.className="cn"; n.textContent=h.name; b.appendChild(n);
    return b;
  });
  const e=document.createElement("p"); e.className="gridempty"; e.id="powEmpty"; e.hidden=true;
  e.textContent="Semua hero udah ketaro.";
  $("powPool").appendChild(e);
}
function renderPowPool(){
  /* Dicek ke DOM-nya, bukan ke flag. Section-nya dibangun ulang tiap kali
     tab Tim dirender, jadi flag yang kebawa dari render sebelumnya bikin
     galerinya nggak pernah keisi dan $("powEmpty") jadi null. */
  const box=$("powPool"); if(!box) return;
  if(!box.querySelector(".hc")) buildPowPool();
  const q=norm(powQuery); let shown=0;
  [...$("powPool").querySelectorAll(".hc")].forEach(b=>{
    const h=byId.get(b.dataset.id);
    if(!h){ b.hidden=true; return; }
    const hide=!!powWhere(powTeam,h.id)||(q&&!norm(h.name).includes(q));
    b.hidden=hide; if(!hide) shown++;
    b.classList.toggle("picked",powPick===h.id);
  });
  const em=$("powEmpty"); if(em) em.hidden=shown>0;
  [...$("powPool").querySelectorAll(".gsec")].forEach(sec=>{
    sec.hidden=![...sec.querySelectorAll(".hc")].some(c=>!c.hidden);
  });
}
function renderPowBoard(){
  if(!powTeam) return;
  renderPowGrid(); renderPowPool();
  const d=powOf(powTeam);
  let n=0; LANES.forEach(l=>POW_DEF.forEach(([k])=>n+=d[l][k].length));
  $("powCount").textContent=n?n+" hero ketandain":"belum ada yang ditandain";
}
/* Section papan power — dibikin pas dibuka, bukan pas tim dirender, biar
   galeri 119 hero nggak kebangun tiap kali orang cuma mau liat statistik. */
function renderPowSection(d,t){
  powTeam=t;
  const sec=document.createElement("section"); sec.className="dsec full powsec";
  const hd=document.createElement("div"); hd.className="dsech";
  const h=document.createElement("h4"); h.textContent="Hero power "+t.name;
  const note=document.createElement("p"); note.className="note sm";
  note.textContent="Baris = lane, kolom = seberapa jago mereka makenya. Seret dari kolam di bawah, atau klik hero terus klik petaknya.";
  hd.append(h,note); sec.appendChild(hd);

  const bar=document.createElement("div"); bar.className="galbar";
  const cnt=document.createElement("span"); cnt.className="poolcount"; cnt.id="powCount";
  const sp=document.createElement("span"); sp.className="sp";
  const q=document.createElement("input"); q.type="text"; q.placeholder="Cari hero…";
  q.className="powq"; q.value=powQuery;
  q.oninput=()=>{ powQuery=q.value; renderPowPool(); };
  const clr=document.createElement("button"); clr.className="pill danger sm"; clr.textContent="Kosongin";
  let arm=0;
  clr.onclick=()=>{
    if(Date.now()>arm){ arm=Date.now()+3000; clr.textContent="Yakin? Klik lagi"; return; }
    arm=0; t.power=powBlank(); powPick=null; saveTeam(t); renderPowBoard(); toast("Papan power dikosongin.");
  };
  bar.append(cnt,sp,q,clr); sec.appendChild(bar);

  const grid=document.createElement("div"); grid.className="powgrid"; grid.id="powGrid";
  sec.appendChild(grid);
  const pl=document.createElement("div"); pl.className="grid lanecols powpool"; pl.id="powPool";
  sec.appendChild(pl);
  d.appendChild(sec);

  grid.addEventListener("pointerdown",e=>{
    const b=e.target.closest(".hc");
    if(b){ tierDragStart(e,b.dataset.id,"grid",b,"pow"); return; }
    const cell=e.target.closest(".powcell");
    if(cell&&powPick){ const id=powPick; powPick=null; powPut(id,cell.dataset.k,null); }
  });
  pl.addEventListener("pointerdown",e=>{
    const b=e.target.closest(".hc"); if(!b||b.hidden) return;
    tierDragStart(e,b.dataset.id,"pool",b,"pow");
  });
  renderPowBoard();
}

function freshTeam(){
  return {id:"t"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),
    name:"Tim baru",logo:null,players:[],power:powBlank(),history:[],at:Date.now()};
}
function saveTeam(t){
  lsSave();
  store.doc("teams/"+t.id).set(t).then(()=>markSaved(true)).catch(()=>markSaved(false));
}
/* ──────────────────────────────────────────────────────────────
   Tab Tim punya dua lapis:
     lapis 1  kartu — logo + nama + rekap singkat
     lapis 2  satu tim dibuka penuh — roster, statistik, riwayat
   `teamOpen` yang nentuin lapis mana yang kelihatan.
   ────────────────────────────────────────────────────────────── */
function renderTeams(){
  const open=teamOpen?teams.find(x=>x.id===teamOpen):null;
  if(teamOpen&&!open) teamOpen=null;
  const idx=$("teamIndex"), det=$("teamDetail");
  if(idx) idx.hidden=!!open;
  if(det) det.hidden=!open;
  if(open) renderTeamDetail(open); else renderTeamGrid();
}

/* ---------- lapis 1 ---------- */
function renderTeamGrid(){
  const g=$("tgrid"); g.textContent="";
  if(!teams.length){
    const e=document.createElement("p"); e.className="hempty";
    e.textContent="Belum ada tim. Tekan + Tim baru, atau tulis nama tim baru di tab Draft — otomatis kedaftar di sini.";
    g.appendChild(e); return;
  }
  const st=new Map(teams.map(t=>[t.id,teamStats(t)]));
  teams.slice().sort((a,b)=>(st.get(b.id).lastAt-st.get(a.id).lastAt)||a.name.localeCompare(b.name))
  .forEach(t=>{
    const s=st.get(t.id);
    const c=document.createElement("button"); c.type="button"; c.className="tcard link";
    c.setAttribute("aria-label","Buka "+t.name);
    const lg=document.createElement("span"); lg.className="tlogo static";
    lg.appendChild(portrait({name:t.name,img:t.logo}));
    const mid=document.createElement("span"); mid.className="tcmid";
    const nm=document.createElement("b"); nm.className="tcn"; nm.textContent=t.name;
    const np=arr(t.players).filter(p=>p&&p.name&&p.name.trim()).length;
    const mt=document.createElement("span"); mt.className="tmeta";
    const mt2=document.createElement("span"); mt2.className="tmeta dim";
    if(s.series.w+s.series.l){
      mt.textContent="Seri "+s.series.w+"–"+s.series.l+" · Game "+s.games.w+"–"+s.games.l;
      mt2.textContent=(np?np+" pemain · ":"")+"terakhir "
        +new Date(s.lastAt).toLocaleDateString("id-ID",{day:"2-digit",month:"short"});
    }else{
      mt.textContent=np?np+" pemain":"Belum ada data";
      mt2.textContent=np?"belum ada seri":"";
    }
    mid.append(nm,mt);
    if(mt2.textContent) mid.appendChild(mt2);
    if(s.form.length) mid.appendChild(formStrip(s.form,6));
    const cv=document.createElement("span"); cv.className="chev"; cv.textContent="›";
    c.append(lg,mid,cv);
    c.onclick=()=>{ teamOpen=t.id; teamTab="stats"; renderTeams();
      const v=$("viewTeam"); if(v) v.scrollTop=0; };
    g.appendChild(c);
  });
}

/* kotak W/L buat liat tren terakhir; paling kanan = paling baru */
function formStrip(form,n){
  const d=document.createElement("span"); d.className="formstrip";
  form.slice(-n).forEach(f=>{
    const b=document.createElement("i"); b.className=f.win?"w":"l";
    b.title=(f.win?"Menang":"Kalah")+" · G"+f.g+" vs "+f.vs;
    d.appendChild(b);
  });
  return d;
}

/* ---------- komponen statistik ---------- */
function wrBar(w,n){
  const row=document.createElement("div"); row.className="wrb";
  const bar=document.createElement("span"); bar.className="wrt";
  const fill=document.createElement("i");
  fill.style.width=(n?pct(w,n):0)+"%";
  fill.className=n?(w*2>=n?"good":"bad"):"";
  bar.appendChild(fill);
  const num=document.createElement("span"); num.className="wrn"+(n&&n<MIN_SAMPLE?" thin":"");
  num.textContent=n?pct(w,n)+"%":"—";
  row.append(bar,num);
  return row;
}
function statTile(label,big,sub,tone){
  const d=document.createElement("div"); d.className="tile"+(tone?" "+tone:"");
  const k=document.createElement("span"); k.className="tlk"; k.textContent=label;
  const v=document.createElement("b"); v.className="tnum"; v.textContent=big;
  d.append(k,v);
  if(sub){ const s=document.createElement("span"); s.className="tsub"; s.textContent=sub; d.appendChild(s); }
  return d;
}
function dsec(title,note){
  const s=document.createElement("div"); s.className="dsec";
  const h=document.createElement("div"); h.className="dsh";
  const b=document.createElement("b"); b.textContent=title; h.appendChild(b);
  s.appendChild(h);
  if(note){ const p=document.createElement("p"); p.className="dsn"; p.textContent=note; s.appendChild(p); }
  return s;
}
function heroStatRow(id,e,opt){
  opt=opt||{};
  const hh=byId.get(id)||{name:String(id),img:null};
  const r=document.createElement("div"); r.className="hsr";
  r.title=opt.countOnly?(e.p+"×"):(e.w+" menang, "+(e.p-e.w)+" kalah dari "+e.p+" game");
  const th=document.createElement("div"); th.className="gth"+(opt.ban?" ban":"");
  th.appendChild(portrait(hh));
  const nm=document.createElement("span"); nm.className="hsn"; nm.textContent=hh.name;
  const ct=document.createElement("span"); ct.className="hsc"; ct.textContent=e.p+"×";
  r.append(th,nm,ct);
  if(opt.countOnly){
    const t=document.createElement("span"); t.className="hswl"; t.textContent=opt.tail||"";
    r.appendChild(t);
  }else{
    if(!opt.noWL){
      const t=document.createElement("span"); t.className="hswl";
      t.textContent=e.w+"–"+(e.p-e.w);
      r.appendChild(t);
    }
    r.appendChild(wrBar(e.w,e.p));
  }
  return r;
}
function heroList(pairs,limit,opt){
  const box=document.createElement("div"); box.className="hsl";
  if(!pairs.length){
    const e=document.createElement("p"); e.className="gnone"; e.textContent="Belum ada catatan.";
    box.appendChild(e); return box;
  }
  pairs.slice(0,limit||10).forEach(([id,e])=>box.appendChild(heroStatRow(id,e,opt)));
  if(pairs.length>(limit||10)){
    const m=document.createElement("p"); m.className="dsn";
    m.textContent="+"+(pairs.length-(limit||10))+" hero lain";
    box.appendChild(m);
  }
  return box;
}

/* ---------- lapis 2 ---------- */
/* ──────────────────────────────────────────────────────────────
   Halaman satu tim.

   Tata letaknya sengaja melebar, bukan manjang ke bawah: kotak
   angka nempel di sebelah kepala, sisanya dua kolom. Tiap bagian
   yang nggak kepake buat ngambil keputusan udah dibuang — hero
   lawan, ban, tipe damage, dan catatan otomatis — karena tiap
   lawan beda pendekatan dan angkanya nggak kebawa ke mana-mana.
   ────────────────────────────────────────────────────────────── */
function renderTeamDetail(t){
  const d=$("teamDetail"); d.textContent="";
  const s=teamStats(t);
  const G=s.games.w+s.games.l, SR=s.series.w+s.series.l;

  const back=document.createElement("button"); back.type="button"; back.className="pill sm ghost dback";
  back.textContent="‹ Semua tim";
  back.onclick=()=>{ teamOpen=null; renderTeams(); };
  d.appendChild(back);

  /* -- kepala + kotak angka, satu baris -- */
  const top=document.createElement("div"); top.className="dtop";
  const idb=document.createElement("div"); idb.className="dhrow";
  const lg=document.createElement("button"); lg.type="button"; lg.className="tlogo lg";
  lg.title="Upload logo "+t.name;
  lg.appendChild(portrait({name:t.name,img:t.logo}));
  const cam=document.createElement("span"); cam.className="cam"; cam.textContent=t.logo?"GANTI":"LOGO";
  lg.appendChild(cam);
  lg.onclick=()=>{ logoTarget=t.id; $("fileLogo").click(); };
  const nmw=document.createElement("div"); nmw.className="dhname";
  const nm=document.createElement("input"); nm.type="text"; nm.className="tcname big"; nm.value=t.name; nm.maxLength=28;
  nm.setAttribute("aria-label","Nama tim");
  let nt=null;
  nm.oninput=()=>{ clearTimeout(nt); nt=setTimeout(()=>{
    t.name=nm.value.trim()||"Tim baru"; saveTeam(t); renderTeamList();
    /* nama tim juga nempel di seri yang kesimpen; dulu ini micu render
       ulang papan draft, sekarang cukup disimpen */
    let touched=false;
    ["t1","t2"].forEach(k=>{ if(S.link&&S.link[k]===t.id){ S.teams[k]=t.name; touched=true; } });
    if(touched) queueSave();
  },380); };
  const sub=document.createElement("div"); sub.className="dhsub";
  if(SR){
    const r1=document.createElement("span");
    r1.textContent="Seri "+s.series.w+"–"+s.series.l+" · Game "+s.games.w+"–"+s.games.l;
    sub.appendChild(r1);
    if(s.form.length) sub.appendChild(formStrip(s.form,8));
    if(s.lastAt){
      const dd=document.createElement("span"); dd.className="dim";
      dd.textContent=new Date(s.lastAt).toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"});
      sub.appendChild(dd);
    }
  }else{
    const r1=document.createElement("span"); r1.className="dim";
    r1.textContent="Belum ada seri yang kecatat.";
    sub.appendChild(r1);
  }
  nmw.append(nm,sub);
  idb.append(lg,nmw);

  const tiles=document.createElement("div"); tiles.className="tiles";
  const thin=n=>n&&n<MIN_SAMPLE?" · tipis":"";
  tiles.appendChild(statTile("Seri",SR?s.series.w+"–"+s.series.l:"—",SR?pct(s.series.w,SR)+"% · "+SR+" seri":"—"));
  tiles.appendChild(statTile("Game",G?s.games.w+"–"+s.games.l:"—",G?pct(s.games.w,G)+"% · "+G+" game":"—"));
  const bs=s.side.blue, rs=s.side.red;
  tiles.appendChild(statTile("Blue side",bs.g?pct(bs.w,bs.g)+"%":"—",
    bs.g?bs.w+"–"+(bs.g-bs.w)+" · "+bs.g+"g"+thin(bs.g):"—","blue"));
  tiles.appendChild(statTile("Red side",rs.g?pct(rs.w,rs.g)+"%":"—",
    rs.g?rs.w+"–"+(rs.g-rs.w)+" · "+rs.g+"g"+thin(rs.g):"—","red"));
  tiles.appendChild(statTile("Pool",s.mine.size?String(s.mine.size):"—",
    s.picks?s.picks+" pick":"—"));
  top.append(idb,tiles);
  d.appendChild(top);

  const tsw=document.createElement("div"); tsw.className="tsw";
  [["stats","Statistik"],["pow","Hero power"]].forEach(([k,label])=>{
    const b=document.createElement("button"); b.type="button"; b.className="pill sm";
    if(teamTab===k) b.classList.add("on");
    b.textContent=label;
    b.onclick=()=>{ teamTab=k; renderTeams(); };
    tsw.appendChild(b);
  });
  d.appendChild(tsw);
  const dbody=document.createElement("div");

  /* -- dua kolom -- */
  const cols=document.createElement("div"); cols.className="dcols";

  /* roster */
  const rs2=dsec("Roster","Role dipake buat nyambungin pick per lane.");
  const pl=document.createElement("div"); pl.className="plist";
  arr(t.players).forEach((p,i)=>{
    const r=document.createElement("div"); r.className="prow";
    const pn=document.createElement("input"); pn.type="text"; pn.value=p.name||""; pn.placeholder="Nama pemain";
    pn.setAttribute("aria-label","Nama pemain");
    let ptm=null;
    pn.oninput=()=>{ clearTimeout(ptm); ptm=setTimeout(()=>{ p.name=pn.value; saveTeam(t); },380); };
    const rl=document.createElement("select"); rl.setAttribute("aria-label","Role pemain");
    [["","Role"],...LANES.map(l=>[l,LN[l]])].forEach(([v,x])=>{
      const o=document.createElement("option"); o.value=v; o.textContent=x; rl.appendChild(o); });
    rl.value=p.role||"";
    rl.onchange=()=>{ p.role=rl.value||null; saveTeam(t); renderTeams(); };
    const x=document.createElement("button"); x.type="button"; x.className="px"; x.textContent="×";
    x.title="Hapus pemain";
    x.onclick=()=>{ t.players=arr(t.players); t.players.splice(i,1); saveTeam(t); renderTeams(); };
    r.append(pn,rl,x); pl.appendChild(r);

  });
  if(!arr(t.players).length){
    const e=document.createElement("p"); e.className="gnone"; e.textContent="Belum ada pemain.";
    pl.appendChild(e);
  }
  rs2.appendChild(pl);
  const ap=document.createElement("button"); ap.className="pill sm"; ap.textContent="+ Pemain";
  ap.onclick=()=>{ t.players=arr(t.players); if(t.players.length>=8){ toast("Maks 8 pemain."); return; }
    t.players.push({name:"",role:null}); saveTeam(t); renderTeams(); };
  const apw=document.createElement("div"); apw.className="dsa"; apw.appendChild(ap);
  rs2.appendChild(apw);
  cols.appendChild(rs2);

  /* lawan */
  if(s.foes.size){
    const sf=dsec("Lawan","Diurut dari yang paling baru ketemu.");
    const box=document.createElement("div"); box.className="hsl";
    [...s.foes].sort((a,b)=>(b[1].lastAt-a[1].lastAt)).forEach(([name,f])=>{
      const r=document.createElement("div"); r.className="hsr foe";
      const nm2=document.createElement("span"); nm2.className="hsn"; nm2.textContent=name;
      const ct=document.createElement("span"); ct.className="hsc"; ct.textContent=(f.sw+f.sl)+" seri";
      const wl=document.createElement("span"); wl.className="hswl"; wl.textContent=f.gw+"–"+f.gl;
      r.append(nm2,ct,wl,wrBar(f.gw,f.gw+f.gl));
      r.title=f.sw+"–"+f.sl+" seri, "+f.gw+"–"+f.gl+" game";
      box.appendChild(r);
    });
    sf.appendChild(box);
    cols.appendChild(sf);
  }

  /* hero kami */
  const mine=rank(s.mine);
  if(mine.length){
    const sh=dsec("Hero kami","Angka menang–kalah ikut ditulis supaya persentase di bawah "+MIN_SAMPLE+" game nggak kebaca kayak fakta.");
    sh.appendChild(heroList(mine,14));
    cols.appendChild(sh);
  }

  /* pick per lane — satu daftar, lane-nya dipilih dari chip di atas */
  if(s.roles.size){
    const lanes=LANES.filter(l=>s.roles.get(l)&&s.roles.get(l).size);
    if(!lanes.includes(laneOpen)) laneOpen=lanes[0];
    const byRole=new Map();
    arr(t.players).forEach(p=>{ if(p&&p.role&&p.name&&p.name.trim()){
      byRole.set(p.role,(byRole.get(p.role)?byRole.get(p.role)+", ":"")+p.name.trim()); } });
    const sr=dsec("Pick per lane","Turunan dari lane utama tiap hero, bukan catatan siapa yang megang.");
    const chips=document.createElement("div"); chips.className="lanechips";
    lanes.forEach(l=>{
      const b=document.createElement("button"); b.type="button"; b.className="pill sm";
      b.setAttribute("aria-pressed",String(l===laneOpen));
      b.textContent=LN[l];
      const who=byRole.get(l);
      if(who){ const w=document.createElement("em"); w.textContent=who; b.appendChild(w); }
      b.onclick=()=>{ laneOpen=l; renderTeams(); };
      chips.appendChild(b);
    });
    sr.appendChild(chips);
    sr.appendChild(heroList(rank(s.roles.get(laneOpen)),8));
    cols.appendChild(sr);
  }

  dbody.appendChild(cols);

  /* -- riwayat seri -- */
  if(arr(t.history).length){
    const shx=dsec("Riwayat seri","Klik satu seri buat liat draft tiap game dari sudut pandang tim ini.");
    shx.classList.add("full");
    const hist=document.createElement("div"); hist.className="plist";
    /* Satu game = satu baris: kita di kiri, lawan di kanan, pick nempel
       sama ban-nya. Dulu tiap kelompok turun baris sendiri — enam baris
       buat satu game, dan buat liat dua game harus gulir. */
    const mkHead=()=>{
      const d2=document.createElement("div"); d2.className="hgh2";
      const a1=document.createElement("span"); a1.textContent="";
      const a2=document.createElement("span"); a2.textContent="Kita";
      const a3=document.createElement("span"); a3.textContent="Lawan";
      d2.append(a1,a2,a3); return d2;
    };

    arr(t.history).slice().reverse().forEach(h=>{
      const wrap=document.createElement("div"); wrap.className="hitem";
      const line=document.createElement("div"); line.className="hline";
      const r=document.createElement("button"); r.type="button"; r.className="srow";
      const res=document.createElement("b"); res.className=h.win?"wn":"ls";
      res.textContent=h.win?"Menang":"Kalah";
      const sp2=document.createElement("span"); sp2.className="st";
      sp2.textContent=h.score+" vs "+(h.vs||"\u2014")
        +(gcount(h)?" \u00b7 "+gcount(h)+" game":"")+(h.mode==="arsip"?" \u00b7 arsip":"");
      const dt=document.createElement("span"); dt.className="d";
      dt.textContent=new Date(h.at).toLocaleDateString("id-ID",{day:"2-digit",month:"short"});
      const cv=document.createElement("span"); cv.className="chev"; cv.textContent="\u203a";
      r.append(res,sp2,dt,cv);

      const body=document.createElement("div"); body.className="hbody"; body.hidden=true;
      if(arr(h.games).length){
        body.appendChild(mkHead());
        arr(h.games).forEach(g=>{
          const gr=document.createElement("div"); gr.className="hg";
          const lab=document.createElement("div"); lab.className="hgl";
          const gl=document.createElement("b"); gl.textContent="G"+g.g;
          const sc=document.createElement("span");
          sc.className="sidechip "+(g.side==="blue"?"b":"r"); sc.textContent=g.side==="blue"?"Biru":"Merah";
          const wl=document.createElement("span"); wl.className="wl "+(g.win?"wn":"ls");
          wl.textContent=g.win?"menang":"kalah";
          lab.append(gl,sc,wl); gr.appendChild(lab);
          const side=(picks,bans)=>{
            const c=document.createElement("div"); c.className="hgs";
            arr(picks).forEach(id=>{
              const hh=byId.get(id)||{name:id,img:null};
              const th=document.createElement("div"); th.className="gth"; th.title=hh.name;
              th.appendChild(portrait(hh)); c.appendChild(th);
            });
            if(arr(bans).length){
              const sep=document.createElement("span"); sep.className="hgsep"; c.appendChild(sep);
              arr(bans).forEach(id=>{
                const hh=byId.get(id)||{name:id,img:null};
                const th=document.createElement("div"); th.className="gth ban"; th.title="Ban: "+hh.name;
                th.appendChild(portrait(hh)); c.appendChild(th);
              });
            }
            if(!arr(picks).length&&!arr(bans).length){
              const e=document.createElement("span"); e.className="gnone"; e.textContent="\u2014"; c.appendChild(e); }
            return c;
          };
          gr.appendChild(side(g.mine,g.myBans));
          gr.appendChild(side(g.theirs,g.theirBans));
          body.appendChild(gr);
        });
      }else{
        const e=document.createElement("p"); e.className="gnone";
        e.textContent="Seri ini disimpan sebelum draft per game ikut tercatat.";
        body.appendChild(e);
      }
      r.onclick=()=>{ body.hidden=!body.hidden; r.classList.toggle("open",!body.hidden); };

      /* Seri salah catat itu kejadian biasa — tes, salah pencet, salah tim.
         Dua klik, dan kalau serinya punya sid dia dihapus dari semua tim
         yang nyimpen seri yang sama, bukan cuma dari tim yang lagi kebuka. */
      const del=document.createElement("button"); del.type="button"; del.className="px hdel";
      del.textContent="\u00d7"; del.title="Hapus seri ini";
      let armed=null;
      del.onclick=()=>{
        if(!armed){
          del.textContent="?"; del.classList.add("armed");
          armed=setTimeout(()=>{ armed=null; del.textContent="\u00d7"; del.classList.remove("armed"); },4000);
          return;
        }
        clearTimeout(armed); armed=null;
        let n=0;
        if(h.sid){
          teams.forEach(x=>{
            const before=arr(x.history).length;
            x.history=arr(x.history).filter(e=>e.sid!==h.sid);
            if(x.history.length!==before){ saveTeam(x); n++; }
          });
        }else{
          t.history=arr(t.history).filter(e=>e!==h); saveTeam(t); n=1;
        }
        renderTeams();
        toast(n>1?"Seri dihapus dari "+n+" tim.":"Seri dihapus.");
      };
      line.append(r,del);
      wrap.append(line,body); hist.appendChild(wrap);
    });
    shx.appendChild(hist);
    dbody.appendChild(shx);
  }

  /* -- kaki -- */
  const f=document.createElement("div"); f.className="tfoot";
  const sp=document.createElement("span"); sp.className="sp";
  const del=document.createElement("button"); del.className="pill sm danger"; del.textContent="Hapus tim";
  /* dua klik, bukan dialog: riwayat seri nggak bisa dibalikin kalau kepencet */
  let armed=null;
  del.onclick=()=>{
    if(!armed){
      del.textContent="Yakin? Klik lagi";
      del.classList.add("armed");
      armed=setTimeout(()=>{ armed=null; del.textContent="Hapus tim"; del.classList.remove("armed"); },4000);
      return;
    }
    clearTimeout(armed); armed=null;
    teams=teams.filter(x=>x.id!==t.id);
    store.doc("teams/"+t.id).delete().catch(()=>{});
    if(S.link){ if(S.link.t1===t.id) S.link.t1=null; if(S.link.t2===t.id) S.link.t2=null; queueSave(); }
    teamOpen=null; lsSave(); renderTeamList(); renderTeams(); toast(t.name+" dihapus.");
  };
  f.append(sp,del); dbody.appendChild(f);

  /* Statistik sama papan hero power dipisah jadi dua section — dijadiin satu
     halaman itu kepanjangan, dan dua-duanya dibuka buat alasan yang beda:
     statistik pas lagi nyiapin, papan power pas lagi nyatet scouting. */
  d.appendChild(dbody);
  if(teamTab==="pow") renderPowSection(d,t);
  dbody.hidden=teamTab!=="stats";
}

function renderTeamList(){
  const dl=$("teamList"); if(!dl) return;
  dl.textContent="";
  teams.forEach(t=>{ const o=document.createElement("option"); o.value=t.name; dl.appendChild(o); });
}
/* typing a name in the draft either picks a registered team or registers a new one */

/* store the full drafts, not just the score — the picks are the point of archiving.
   Each team keeps its own perspective so "what do they always pick" is a direct read. */


/* ---- relasi ----
   Yang dicatat user: "hero ini LEMAH lawan siapa" (h.weak). Arah ini dipilih
   karena jauh lebih gampang diisi — orang hafal hero andalannya susah lawan
   apa, bukan daftar panjang hero yang dia kalahin. Daftar "kuat lawan"
   dihitung balik otomatis, jadi nggak ada yang diketik dua kali.
   Combo tetap dua arah. */
let relSubject=null, relArm="subject", relQuery="", relFilter="all", relGridBuilt=false;

function relAvatar(h,cls){
  const s=document.createElement("span"); s.className=cls;
  s.appendChild(portrait(h)); return s;
}
function relChip(id,onRemove){
  const h=byId.get(id)||{name:id,img:null};
  const c=document.createElement("span"); c.className="rchip"+(onRemove?"":" ro"); c.title=h.name;
  c.appendChild(relAvatar(h,"cav"));
  const n=document.createElement("span"); n.className="nm2"; n.textContent=h.name; c.appendChild(n);
  if(onRemove){
    const x=document.createElement("button"); x.type="button"; x.className="x"; x.textContent="×";
    x.title="Hapus "+h.name; x.onclick=onRemove; c.appendChild(x);
  }
  return c;
}
function fillChips(el,ids,onRemove){
  el.textContent="";
  if(!ids.length){ const e=document.createElement("span"); e.className="none"; e.textContent="Belum ada"; el.appendChild(e); return; }
  ids.forEach(id=>el.appendChild(relChip(id,onRemove?()=>onRemove(id):null)));
}
function setArm(mode){
  relArm=mode;
  $("armCounters").classList.toggle("on",mode==="counters");
  $("armCombo").classList.toggle("on",mode==="combo");
  const note=$("armNote");
  note.classList.toggle("on",mode!=="subject");
  note.textContent = mode==="subject"
    ? (relSubject?"Klik hero buat ganti hero yang lagi diatur.":"Klik hero di kanan buat mulai.")
    : mode==="counters"
      ? "Klik hero yang NGALAHIN "+tn(relSubject)+". Klik lagi buat batal."
      : "Klik hero yang COMBO sama "+tn(relSubject)+". Klik lagi buat batal.";
  relGridBuilt=false; renderRelGrid();
}
const tn=id=>(byId.get(id)||{name:"?"}).name;

function renderRel(){
  const box=$("subj"); box.textContent="";
  if(!relSubject){
    box.className="subj empty";
    box.textContent="Pilih hero dulu dari panel kanan.";
    fillChips($("listCounters"),[]); fillChips($("listCombo"),[]); fillChips($("listBy"),[]);
    $("armCounters").disabled=true; $("armCombo").disabled=true;
    setArmNoteOnly(); return;
  }
  const h=byId.get(relSubject);
  if(!h){ relSubject=null; return renderRel(); }
  box.className="subj";
  box.appendChild(relAvatar(h,"sav"));
  const m=document.createElement("div"); m.className="meta2";
  const b=document.createElement("b"); b.textContent=h.name;
  const s=document.createElement("span");
  s.textContent=(h.lanes.length?h.lanes.map(l=>LN[l]).join(", "):"Lane belum diisi")
    +(h.dmg?" · "+(h.dmg==="magic"?"Magis":"Fisik"):"");
  m.append(b,s); box.appendChild(m);
  const chg=document.createElement("button"); chg.className="pill sm chg"; chg.textContent="Ganti hero";
  chg.onclick=()=>setArm("subject"); box.appendChild(chg);

  $("armCounters").disabled=false; $("armCombo").disabled=false;
  fillChips($("listCounters"),h.weak,id=>{
    h.weak=h.weak.filter(x=>x!==id); h.edited=true; saveHero(h); renderRel();
  });
  fillChips($("listCombo"),h.combo,id=>{
    h.combo=h.combo.filter(x=>x!==id); h.edited=true; saveHero(h);
    const o=byId.get(id); if(o){ o.combo=(o.combo||[]).filter(x=>x!==h.id); o.edited=true; saveHero(o); }
    renderRel();
  });
  fillChips($("listBy"),heroes.filter(x=>arr(x.weak).includes(h.id)).map(x=>x.id),null);
  setArmNoteOnly();
  renderRelGrid();
}
function setArmNoteOnly(){
  const note=$("armNote");
  note.classList.toggle("on",relArm!=="subject"&&!!relSubject);
  note.textContent = (relArm==="subject"||!relSubject)
    ? (relSubject?"Klik hero buat ganti hero yang lagi diatur.":"Klik hero di kanan buat mulai.")
    : relArm==="counters"
      ? "Klik hero yang NGALAHIN "+tn(relSubject)+". Klik lagi buat batal."
      : "Klik hero yang COMBO sama "+tn(relSubject)+". Klik lagi buat batal.";
}
function buildRelGrid(){
  const g=$("relGrid");
  emitGallery(g,h=>{
    const b=document.createElement("button"); b.type="button"; b.className="hc"; b.dataset.id=h.id;
    b.appendChild(portrait(h));
    const mk=document.createElement("span"); mk.className="marks";
    if(h.prio){ const s=document.createElement("span"); s.className="mk p"; s.textContent="★"; mk.appendChild(s); }
    b.appendChild(mk);
    const n=document.createElement("span"); n.className="cn"; n.textContent=h.name; b.appendChild(n);
    return b;
  });
  const e=document.createElement("p"); e.className="gridempty"; e.id="relEmpty"; e.hidden=true;
  e.textContent="Nggak ada hero yang cocok."; g.appendChild(e);
  relGridBuilt=true;
}
function renderRelGrid(){
  if(!relGridBuilt) buildRelGrid();
  const q=norm(relQuery); let shown=0;
  const subj=relSubject?byId.get(relSubject):null;
  const armed=subj&&relArm!=="subject"?(subj[relArm]||[]):[];
  [...$("relGrid").querySelectorAll(".hc")].forEach(b=>{
    if(!b.dataset.id) return;
    const h=byId.get(b.dataset.id); if(!h){ b.hidden=true; return; }
    const passF = relFilter==="all" ? true : relFilter==="prio" ? !!h.prio : h.lanes.includes(relFilter);
    b.hidden=!(passF && (!q||norm(h.name).includes(q)));
    if(!b.hidden) shown++;
    b.classList.remove("off","locked","waste");
    b.classList.toggle("glow",!!h.prio);
    b.classList.toggle("gl-prio",!!h.prio);
    b.classList.toggle("inlist",armed.includes(h.id));
    b.classList.toggle("subjnow",!!subj&&relArm!=="subject"&&h.id===subj.id);
    b.title = relArm==="subject" ? "Atur "+h.name
            : h.id===relSubject ? "Hero ini lagi diatur"
            : (armed.includes(h.id)?"Hapus ":"Tambah ")+h.name;
    const old=b.querySelector(".ph"), fresh=portrait(h);
    if(old.innerHTML!==fresh.innerHTML||old.getAttribute("style")!==fresh.getAttribute("style")) b.replaceChild(fresh,old);
    b.querySelector(".cn").textContent=h.name;
  });
  $("relEmpty").hidden=shown>0;
  syncHeads($("relGrid"),LANES.includes(relFilter));
  $("relCount").textContent=shown+" hero";
}
function relClick(id){
  if(relArm==="subject"||!relSubject){ relSubject=id; setArm("counters"); renderRel(); return; }
  const subj=byId.get(relSubject); if(!subj||id===subj.id){ toast("Nggak bisa relasi ke diri sendiri."); return; }
  const list=relArm==="counters"?"weak":"combo";
  subj[list]=subj[list]||[];
  const at=subj[list].indexOf(id);
  if(at>=0){
    subj[list].splice(at,1);
    if(list==="combo"){ const o=byId.get(id); if(o){ o.combo=(o.combo||[]).filter(x=>x!==subj.id); o.edited=true; saveHero(o); } }
    toast(tn(id)+" dihapus.");
  }else{
    subj[list].push(id);
    if(list==="combo"){ const o=byId.get(id); if(o){ o.combo=o.combo||[]; if(!o.combo.includes(subj.id)) o.combo.push(subj.id); o.edited=true; saveHero(o); } }
    toast(list==="weak"?subj.name+" lemah lawan "+tn(id):subj.name+" combo sama "+tn(id));
  }
  subj.edited=true; saveHero(subj); renderRel();
}

/* ---- draft suggestions, built only from what the user entered ---- */


/* ---- view switching ---- */
const VIEWS=["pool","hero","rel","tier","board","team"];
const MORE_LABEL={hero:"Hero",rel:"Relasi",tier:"Tier",board:"Papan"};
function moreClose(){ $("moreMenu").hidden=true; $("moreBtn").setAttribute("aria-expanded","false"); }
function moreToggle(){
  const open=$("moreMenu").hidden;
  $("moreMenu").hidden=!open;
  $("moreBtn").setAttribute("aria-expanded",String(open));
}
function setView(v){
  if(!VIEWS.includes(v)) v=VIEWS[0];
  view=v;
  VIEWS.forEach(k=>{
    const vw=$("view"+k[0].toUpperCase()+k.slice(1));
    if(vw) vw.hidden=k!==v;
    const tb=$("tab"+k[0].toUpperCase()+k.slice(1));
    if(tb) tb.setAttribute("aria-selected",String(k===v));
  });
  /* Hero/Relasi/Tier/Papan nyelip di dropdown. Kalau salah satunya lagi
     kebuka, tombol dropdown-nya ikut nyala — tanpa itu bar-nya kelihatan
     nggak ada yang aktif dan orang bingung lagi di halaman apa. */
  const tucked=["hero","rel","tier","board"];
  $("moreBtn").classList.toggle("on",tucked.includes(v));
  $("moreBtn").textContent=(tucked.includes(v)?MORE_LABEL[v]:"Lainnya")+" ▾";
  moreClose();
  try{ if(location.hash.replace("#","")!==v) history.replaceState(null,"","#"+v); }catch(e){}
  if(v==="pool"){ poolRender(); }
  if(v==="hero"){ renderHeroList(); renderMeters(); }
  if(v==="rel"){ relGridBuilt=false; renderRel(); renderRelGrid(); }
  if(v==="tier"){ openTier(); }
  if(v==="board"){ bGridBuilt=false; renderWhiteboard(); renderBGrid(); }
  if(v==="team"){ renderTeams(); }
}

/* ---- actions ---- */
function toast(msg){ const t=document.createElement("div"); t.className="toast"; t.textContent=msg;
  document.body.appendChild(t); setTimeout(()=>t.remove(),2600); }


/* ──────────────────────────────────────────────────────────────
   Naro hero ke SLOT TERTENTU, bukan ke langkah berikutnya.

   pickHero() cuma tau "slot setelah ini"; itu bener buat alur klik yang
   dituntun, tapi nggak cukup buat seret-taro — yang seluruh gunanya justru
   nentuin sendiri mau masuk ke mana.

   Yang dijaga: setelah slotnya keisi, d.step digeser ke slot kosong PALING
   AWAL. Itu yang bikin panel scouting, saran counter/combo, dan kunci GBP
   tetap tau konteksnya — semuanya baca SEQ[d.step]. Tanpa ini, ngisi nggak
   urut bakal matiin semua panel itu.
   ────────────────────────────────────────────────────────────── */


/* always available: it only relabels which team sits on which side,
   so a draft already in progress keeps its picks and just gets the right owners */

/* sides alternate every game regardless of result; use Tukar sisi to override */


function render(){
  if(view==="hero"){ renderHeroList(); renderMeters(); }
  if(view==="rel"){ renderRel(); renderRelGrid(); }
  if(view==="tier"){ renderTier(); }
  if(view==="board"){ renderWhiteboard(); renderBGrid(); }
  if(view==="team"){ renderTeams(); } }

/* ---- crop ---- */
const OUT=512;                       /* stored square size */
let cropImg=null, cropFit=1, cropZoom=1, cropX=0, cropY=0, cropFor=null, cropDone=null;

function loadImage(file){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(file), im=new Image();
    im.onload=()=>{ URL.revokeObjectURL(url); res(im); };
    im.onerror=()=>{ URL.revokeObjectURL(url); rej(new Error("file bukan gambar yang kebaca")); };
    im.src=url;
  });
}
function cropClamp(){
  const c=$("cropCanvas"), D=c.width;
  const s=cropFit*cropZoom, w=cropImg.naturalWidth*s, h=cropImg.naturalHeight*s;
  cropX=Math.min(0,Math.max(D-w,cropX));
  cropY=Math.min(0,Math.max(D-h,cropY));
}
function cropDraw(){
  if(!cropImg) return;
  const c=$("cropCanvas"), ctx=c.getContext("2d"), D=c.width;
  const s=cropFit*cropZoom;
  cropClamp();
  ctx.clearRect(0,0,D,D);
  ctx.imageSmoothingQuality="high";
  ctx.drawImage(cropImg,cropX,cropY,cropImg.naturalWidth*s,cropImg.naturalHeight*s);
}
function openCrop(name,img,onDone){
  cropImg=img; cropFor=name; cropDone=onDone; cropZoom=1;
  const box=$("cropBox"), c=$("cropCanvas");
  const D=Math.round(Math.min(box.clientWidth||340,420));
  c.width=D; c.height=D;
  cropFit=D/Math.min(img.naturalWidth,img.naturalHeight);   /* smallest scale that still covers */
  cropX=(D-img.naturalWidth*cropFit)/2;
  cropY=(D-img.naturalHeight*cropFit)/2;
  $("cropZoom").value="1";
  $("cropTitle").textContent="Atur gambar "+name;
  $("cropModal").hidden=false;
  cropDraw();
}
function closeCrop(){ $("cropModal").hidden=true; cropImg=null; cropDone=null; }
function cropToBlob(){
  return new Promise(res=>{
    const c=$("cropCanvas"), D=c.width, k=OUT/D;
    const out=document.createElement("canvas"); out.width=OUT; out.height=OUT;
    const ctx=out.getContext("2d");
    ctx.imageSmoothingQuality="high";
    const s=cropFit*cropZoom*k;
    ctx.drawImage(cropImg,cropX*k,cropY*k,cropImg.naturalWidth*s,cropImg.naturalHeight*s);
    out.toBlob(b=>res(b),"image/jpeg",0.92);
  });
}
/* centre-cover square, used for bulk where cropping 120 by hand is not realistic */
function autoSquare(img){
  return new Promise(res=>{
    const out=document.createElement("canvas"); out.width=OUT; out.height=OUT;
    const ctx=out.getContext("2d"); ctx.imageSmoothingQuality="high";
    const s=OUT/Math.min(img.naturalWidth,img.naturalHeight);
    const w=img.naturalWidth*s, h=img.naturalHeight*s;
    ctx.drawImage(img,(OUT-w)/2,(OUT-h)/2,w,h);
    out.toBlob(b=>res(b),"image/jpeg",0.92);
  });
}

let cropDrag=false, dragX=0, dragY=0;
$("cropBox").addEventListener("pointerdown",e=>{
  if(!cropImg) return;
  cropDrag=true; dragX=e.clientX; dragY=e.clientY;
  $("cropBox").setPointerCapture(e.pointerId);
});
$("cropBox").addEventListener("pointermove",e=>{
  if(!cropDrag||!cropImg) return;
  const c=$("cropCanvas"), k=c.width/$("cropBox").clientWidth;
  cropX+=(e.clientX-dragX)*k; cropY+=(e.clientY-dragY)*k;
  dragX=e.clientX; dragY=e.clientY; cropDraw();
});
["pointerup","pointercancel"].forEach(ev=>$("cropBox").addEventListener(ev,()=>{ cropDrag=false; }));
$("cropBox").addEventListener("wheel",e=>{
  if(!cropImg) return;
  e.preventDefault();
  const z=Math.min(5,Math.max(1,cropZoom*(e.deltaY<0?1.08:0.926)));
  zoomTo(z);
},{passive:false});
function zoomTo(z){
  const c=$("cropCanvas"), D=c.width;
  const cx=D/2, cy=D/2;
  const old=cropFit*cropZoom, next=cropFit*z;
  cropX=cx-(cx-cropX)*(next/old);
  cropY=cy-(cy-cropY)*(next/old);
  cropZoom=z; $("cropZoom").value=String(z); cropDraw();
}
$("cropZoom").oninput=e=>zoomTo(parseFloat(e.target.value));
$("cropCancel").onclick=closeCrop;
$("cropOk").onclick=async()=>{
  const fn=cropDone; const blob=await cropToBlob();
  closeCrop();
  if(fn&&blob) fn(blob);
};
$("cropModal").onclick=e=>{ if(e.target===$("cropModal")) closeCrop(); };
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&!$("cropModal").hidden) closeCrop(); });

/* ---- uploads ---- */
async function pickAndCrop(id,file){
  const h=byId.get(id); if(!h) return;
  
  let img;
  try{ img=await loadImage(file); }
  catch(e){ toast("Gagal baca file: "+e.message); return; }
  openCrop(h.name,img,blob=>{ uploadFor(id,blob); });
}
async function uploadFor(id,file){
  
  const h=byId.get(id); if(!h) return;
  try{
    toast("Upload "+h.name+"…");
    const res=await assets.upload(file);
    h.img=res.id; h.edited=true; saveHero(h);
    if(view==="hero"){ renderHeroList(); renderMeters(); }
    toast("Gambar "+h.name+" kesimpen.");
  }catch(e){ toast("Upload gagal: "+(e&&e.code?e.code:"error")); }
}
async function bulkUpload(files){
  
  const list=[...files]; let ok=0; const miss=[];
  toast("Mencocokkan "+list.length+" file…");
  for(const f of list){
    const key=norm(f.name.replace(/\.[^.]+$/,""));
    const h=heroes.find(x=>norm(x.name)===key)||heroes.find(x=>norm(x.id)===key);
    if(!h){ miss.push(f.name); continue; }
    try{
      const img=await loadImage(f);          /* squared from the centre — re-crop one by one after */
      const blob=await autoSquare(img);
      const res=await assets.upload(blob||f);
      h.img=res.id; h.edited=true; saveHero(h); ok++;
    }catch(e){ miss.push(f.name); }
  }
  gridBuilt=false; render();
  toast(ok+" gambar kepasang"+(miss.length?" · "+miss.length+" nggak cocok":""));
  if(miss.length) console.log("Nggak cocok sama nama hero mana pun:",miss);
}
function addHero(){
  let n=1, name="Hero baru";
  while(heroes.some(h=>h.name===name)){ n++; name="Hero baru "+n; }
  const id=slug(name)+"-"+Date.now().toString(36).slice(-4);
  const h={id,name,lanes:[],dmg:null,img:null,prio:false,offmeta:false,weak:[],combo:[],custom:true};
  heroes.push(h); heroes.sort((a,b)=>a.name.localeCompare(b.name)); byId.set(id,h);
  saveHero(h); gridBuilt=false; hQuery=""; $("hq").value=""; hFilter="all";
  [...$("hFilters").children].forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v==="all")));
  renderHeroList(); renderMeters();
  const row=$("hlist").querySelector('[data-id="'+id+'"]');
  if(row){ row.scrollIntoView({block:"center",behavior:"smooth"});
    const inp=row.querySelector(".hname"); if(inp){ inp.focus(); inp.select(); } }
}


function readBytes(file){
  if(file.arrayBuffer) return file.arrayBuffer();
  return new Promise((res,rej)=>{
    const r=new FileReader();
    r.onload=()=>res(r.result);
    r.onerror=()=>rej(r.error||new Error("gagal baca file"));
    r.readAsArrayBuffer(file);
  });
}
/* ---- restore a backup zip produced by Export semua ---- */
async function importZip(file){
  if(typeof JSZip==="undefined"){ toast("Modul zip belum kemuat."); return; }
  let zip;
  try{
    /* read the bytes first — more reliable across browsers than handing JSZip a File */
    const buf=await readBytes(file);
    zip=await JSZip.loadAsync(buf);
  }
  catch(e){ console.error("gagal buka zip",e); toast("File itu bukan ZIP yang valid."); return; }
  const dataFile=zip.file("data.json");
  if(!dataFile){ toast("ZIP-nya nggak ada data.json."); return; }
  let d;
  try{ d=JSON.parse(await dataFile.async("string")); }
  catch(e){ toast("data.json rusak."); return; }

  /* With Supabase on, images must go to its storage too — otherwise other
     devices would sync the data but show no portraits. */
  const toCloud = storeKind==="supabase";
  toast(toCloud?"Upload gambar ke Supabase…":"Masukin gambar…");
  const imgs=Object.keys(zip.files).filter(p=>/^images\//.test(p)&&!zip.files[p].dir);
  const remap=new Map();
  let n=0,imgFail=0;
  for(const p of imgs){
    const blob=await zip.files[p].async("blob");
    const key=p.replace(/\.[^.]+$/,"");          /* images/heroes/mulan.jpg -> images/heroes/mulan */
    const typed=new Blob([blob],{type:guessType(p)});
    try{
      if(toCloud){ const r=await assets.upload(typed); remap.set(key,r.id); }
      else await putImage(key,typed);
      n++;
    }catch(e){ imgFail++; console.error("gagal simpan gambar",key,e); }
    if(n%20===0) toast((toCloud?"Upload":"Masukin")+" gambar "+n+"/"+imgs.length+"…");
  }
  if(imgFail) toast(imgFail+" gambar gagal — cek console.");
  const fixImg=k=>(k&&remap.has(k))?remap.get(k):k;

  toast("Nulis data…");
  if(Array.isArray(d.heroes)){
    const ov={};
    for(const h of d.heroes){
      if(!h||!h.id) continue;
      ov[h.id]={name:h.name,lanes:h.lanes||[],dmg:h.dmg??null,img:fixImg(h.img)||null,
        prio:!!h.prio,offmeta:!!h.offmeta,weak:h.weak||[],combo:h.combo||[],custom:!!h.custom};
      await store.doc("heroes/"+h.id).set(ov[h.id]);
    }
    buildRoster(ov); gridBuilt=false; relGridBuilt=false; bGridBuilt=false;
  }
  if(Array.isArray(d.teams)){
    teams=d.teams.map(fixTeam).filter(Boolean);
    for(const t of teams){ t.logo=fixImg(t.logo)||null; await store.doc("teams/"+t.id).set(t); }
  }
  if(Array.isArray(d.boards)&&d.boards.length){
    boards=d.boards.map(fixBoard).filter(Boolean);
    for(const b of boards){ b.bg=fixImg(b.bg)||null; await store.doc("boards/"+b.id).set(b); }
    curBoard=boards[0];
  }
  if(d.tiers&&typeof d.tiers==="object"){
    for(const [r] of TIER_ROLES){
      if(!d.tiers[r]) continue;
      tierBook[r]=tierFix(d.tiers[r]);
      try{ localStorage.setItem("hokdraft.tier."+r,JSON.stringify(tierBook[r])); }catch(e){}
      await store.doc("tier/"+r).set(tierBook[r]);
    }
    tierPoolBuilt=false;
  }
  const imported=migrate(d.series);
  if(imported){
    S=imported;
    if(S.autoSwap===undefined) S.autoSwap=true;
    await store.doc("state/series").set(S);
  }
  lsSave(); renderTeamList(); render();
  if(view==="tier") openTier();
  toast("Beres — "+n+" gambar, "+(d.heroes||[]).length+" hero, "+(d.teams||[]).length+" tim.");
}
function guessType(p){
  const e=(p.split(".").pop()||"").toLowerCase();
  return e==="png"?"image/png":e==="webp"?"image/webp":e==="gif"?"image/gif":
         e==="svg"?"image/svg+xml":"image/jpeg";
}

/* ──────────────────────────────────────────────────────────────
   SIMULASI — ruang latihan draft, sendirian atau berdua.

   Modelnya sama kayak Scrim dalam satu hal penting: yang nempel ke
   TIM itu nama dan GBP, bukan sisi. Sisi tukeran tiap game, jadi
   kalau GBP dikunci per sisi, hero yang dipake tim A di game 1
   malah bakal ngunci tim B di game 2. Makanya dua tim di sini
   dipanggil "a" dan "b", dan `blueIs` nentuin siapa yang lagi biru.

   Bedanya sama Scrim:
     · nggak ada skor dan nggak ada pemenang — ini latihan
     · tiap slot bisa diganti dan dikosongin kapan aja (di luar room)
     · nggak nyentuh penyimpanan sama sekali pas main sendirian

   Bentuk SIM sengaja rata dan gampang di-JSON-in, karena dokumen
   room isinya persis ini.
   ────────────────────────────────────────────────────────────── */
let SIM=null, simQuery="", simFilter="all", simGridBuilt=false, simAt=-1, simGbpOpen=null;
/* tombolnya bisa kepencet sebelum tab-nya pernah kebuka */


/* peta sisi <-> tim buat game yang lagi jalan */
const simTeamOn=side=>side==="blue"?SIM.blueIs:(SIM.blueIs==="a"?"b":"a");
const simSideOf=team=>team===SIM.blueIs?"blue":"red";
const simName=team=>team==="a"?SIM.nameA:SIM.nameB;


const simPicksOf=side=>SIM?slotsFor(side,"pick").map(i=>SIM.slots[i]).filter(Boolean):[];

/* status hero buat langkah yang lagi dituju — kembaran statusOf di Scrim */


/* Game kelar: pick masuk GBP tim masing-masing, sisi tukeran, papan kosong.
   Nggak ada skor — siapa yang menang bukan urusan ruang latihan. */


/* glow counter/combo buat langkah yang lagi dituju */


/* ---- wiring simulasi ---- */


/* ──────────────────────────────────────────────────────────────
   ROOM — adu draft berdua lewat satu dokumen bersama.

   Satu baris di tabel `docs` dengan path `sim/<KODE>`, dua browser
   sama-sama baca tiap detik dan nulis tiap ada langkah. Nggak ada
   websocket, nggak ada library tambahan.

   Yang perlu jujur disebut: selama room nyala, papannya MEMANG
   kesimpen di Supabase. Itu harga biar dua orang lihat papan yang
   sama. Dokumennya dihapus pas room ditutup, dan nggak pernah
   masuk riwayat tim mana pun.
   ────────────────────────────────────────────────────────────── */
const ROOM_ALPHA="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";   /* tanpa O/0/I/1 */
const ROOM_POLL=1200;
let room=null, roomTimer=null, roomBusy=false;
/* Tiap browser punya tanda tangan sendiri. Dulu sinkronnya pakai nomor
   revisi yang dinaikin masing-masing sisi — begitu dua sisi sama-sama
   nulis (ganti nama, undo, lanjut game), nomornya ketemu di angka yang
   sama dan dua-duanya berhenti nerima update lawan. Hasilnya papan beda
   diem-diem: satu ngira dia biru, satunya ngira hal yang sama, dan grid
   dua-duanya kekunci. Sekarang yang dipakai: siapa penulis terakhir plus
   isi papannya. Kalau yang nulis bukan aku dan isinya beda, ya ambil. */
const ROOM_ME="w"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
/* Dua HP bisa kebuka di versi aplikasi yang beda kalau salah satunya masih
   nge-cache build lama. Bentuk dokumen room-nya beda, dan akibatnya papan
   diem-diem nggak nyambung. Lebih baik ditolak terang-terangan. */
let roomVerWarned=false;


/* Kehadiran tamu ditaruh di dokumen terpisah, bukan di dokumen papan.
   Dua-duanya nulis papan utuh-utuhan, jadi flag yang nebeng di situ pasti
   ketimpa sama sisi yang lagi jalan — dan nulis ulang buat negesin bikin
   nomor revisinya balapan sampai papannya nggak nyambung sama sekali. */


/* Toast gampang kelewat kalau lagi ngeliatin grid hero, jadi kabar masuknya
   lawan dikasih tiga jalan: bunyi, judul tab yang kedip, dan status menetap. */


/* host nanyain dokumen kehadiran sampai tamunya muncul, terus berhenti */


/* ---- wiring room ---- */


/* ──────────────────────────────────────────────────────────────
   Kabar versi baru.

   Seluruh aplikasi ada di satu file HTML, jadi ngecek versinya cukup
   ngambil halamannya sendiri tanpa cache terus baca cap versi di
   dalemnya. Dicek pas tab dibuka lagi, tiap beberapa menit, dan pas
   room nemu lawan yang versinya beda.

   Muat ulang otomatis cuma dilakukan kalau nggak ada yang bakal
   ilang: papan simulasi sendirian itu di memori doang, dan orang
   yang lagi ngetik nggak pantes diputus di tengah. Selain itu,
   tombolnya yang muncul, biar dia yang mutusin kapan.
   ────────────────────────────────────────────────────────────── */
/* Sekali cek pakai HEAD doang — yang dibandingin cuma cap file dari
   server (ETag / Last-Modified). Ngambil seluruh halaman tiap menit itu
   200-an KB sekali, dan itu nggak sopan buat yang lagi pakai kuota.
   Halaman penuhnya baru diambil kalau capnya emang berubah. */
const VER_POLL=60000;
let verLatest=null, verTimer=null, verBusy=false, verTag=null;

function verSafeToReload(){
  const el=document.activeElement;
  if(el&&/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return false;
  if(room) return true;                      /* papan room ada di server */
  if(SIM&&SIM.slots.some(Boolean)) return false;
  return true;
}
function verShowBanner(){ const b=$("newVer"); if(b) b.hidden=false; }
function verApply(){
  try{ sessionStorage.setItem("hokdraft.reload",verLatest||""); }catch(e){}
  location.reload();
}
function verFound(v){
  let tried=null; try{ tried=sessionStorage.getItem("hokdraft.reload"); }catch(e){}
  verLatest=v;
  if(tried===v){ verShowBanner(); return; }   /* udah coba, jangan muter-muter */
  if(verSafeToReload()){ toast("Versi baru \u2014 memuat ulang\u2026"); setTimeout(verApply,650); }
  else verShowBanner();
}
async function verCheck(){
  if(verBusy||verLatest) return;
  verBusy=true;
  try{
    const url=location.pathname+"?v="+Date.now();
    /* Cek pertama ambil halaman penuh: capnya belum kita tau, tapi APP_VER
       di halaman sendiri udah jadi pembanding yang pasti. Cek berikutnya
       cukup HEAD, dan baru ngambil halaman penuh kalau capnya berubah. */
    if(verTag!==null){
      try{
        const head=await fetch(url,{method:"HEAD",cache:"no-store"});
        if(head.ok){
          const tag=head.headers.get("etag")||head.headers.get("last-modified")||"";
          if(tag&&tag===verTag) return;
          if(tag) verTag=tag;
        }
      }catch(e){}                              /* HEAD ditolak? langsung GET */
    }
    const r=await fetch(url,{cache:"no-store"});
    if(!r.ok) return;
    if(verTag===null)
      verTag=r.headers.get("etag")||r.headers.get("last-modified")||"";
    const m=/APP_VER="([a-z0-9]+)"/i.exec(await r.text());
    if(m&&m[1]!==APP_VER) verFound(m[1]);
  }catch(e){}
  finally{ verBusy=false; }
}
/* Biar gampang mastiin lagi jalan di build mana tanpa nebak-nebak */
function verStamp(){
  try{ console.log("HOK Draft Board build "+APP_VER); }catch(e){}
  const b=$("storeBadge");
  if(b) b.title="Build "+APP_VER;
}
function verStart(){
  verStamp();
  clearInterval(verTimer);
  verTimer=setInterval(verCheck,VER_POLL);
  document.addEventListener("visibilitychange",()=>{ if(!document.hidden) verCheck(); });
  window.addEventListener("focus",verCheck);
  setTimeout(verCheck,8000);
}
$("newVerGo").onclick=verApply;
$("newVerNo").onclick=()=>{ $("newVer").hidden=true; };

/* ──────────────────────────────────────────────────────────────
   SCOUTING LAWAN

   Ini bukan model yang nebak. Semuanya dihitung dari seri yang kamu
   catet sendiri di tab Tim, dibaca dari sudut pandang LAWAN: di
   catatan tim mereka, `mine` itu pick mereka dan `win` itu kemenangan
   mereka. Jadi kalau IKIGAI baru kecatat dua seri, hasilnya ya tipis —
   nggak ada yang bisa nambal catatan yang belum ada.

   Tiga sinyal, dan ambangnya bisa diatur sendiri:
     andalan  dipake >= min game DAN menang >= ambang  -> kandidat ban
     lemah    dipake >= min game DAN menang <= (100-ambang) -> biarin
     comfort  muncul di >= setengah game mereka -> ganggu rencananya

   Diurutin dari JUMLAH MENANG, bukan persentase. 6 menang dari 8 game
   itu bukti jauh lebih kuat daripada 3 dari 5, walau persentasenya
   lebih kecil. Angka mentahnya selalu ikut ditulis supaya nggak ada
   yang kebaca lebih pasti dari yang sebenarnya.
   ────────────────────────────────────────────────────────────── */
let scoutMin=4, scoutWr=60, scoutCache=null, scoutPick=null;


/* Tim yang dipantau dipilih sekali dan nggak goyang sepanjang draft.
   Dulu ini diikat ke "lawan dari tim yang lagi jalan", jadi panelnya
   tukeran tiap langkah — padahal yang mau dipantau ya tim lawan yang itu
   terus. Default-nya tim yang catatannya paling banyak, karena itu yang
   paling ada isinya buat discouting. */


/* ---- wiring ---- */
/* team names are editable in two places: the scoreboard (fixed team slots)
   and each board header (whichever team currently sits on that side) */

/* ---- pemilih tim terdaftar ----
   Dropdown bawaan browser cuma nampilin pilihan yang cocok sama apa yang
   lagi diketik, jadi tim lain kelihatan kayak nggak ada. Ini daftar penuh
   yang kebuka dari tombolnya sendiri. */
let teamMenu=null;
function closeTeamMenu(){ if(teamMenu){ teamMenu.remove(); teamMenu=null;
  document.removeEventListener("mousedown",onTeamMenuOut,true);
  document.removeEventListener("keydown",onTeamMenuKey,true); } }
function onTeamMenuOut(e){ if(teamMenu&&!teamMenu.contains(e.target)) closeTeamMenu(); }
function onTeamMenuKey(e){ if(e.key==="Escape") closeTeamMenu(); }

window.addEventListener("resize",closeTeamMenu);




[["all","Semua"],["prio","★ Prioritas"],["gameta","↓ Gameta"],["noimg","Belum ada gambar"],["nodmg","Belum ada damage"],...LANES.map(l=>[l,LN[l]])].forEach(([v,t])=>{
  const b=document.createElement("button"); b.dataset.v=v; b.textContent=t; b.setAttribute("aria-pressed",String(v==="all"));
  b.onclick=()=>{ hFilter=v; [...$("hFilters").children].forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v===v))); renderHeroList(); };
  $("hFilters").appendChild(b);
});
$("hq").oninput=e=>{ hQuery=e.target.value; renderHeroList(); };

const TILE={s:60,m:94,l:124};
$("btnAdd").onclick=addHero;
$("btnBulk").onclick=()=>$("fileMany").click();
$("btnExport").onclick=()=>{ $("btnExport").disabled=true; $("btnExport").textContent="Ngemas…";
  exportAll().finally(()=>{ $("btnExport").disabled=false; $("btnExport").textContent="Export semua"; }); };
$("btnImport").onclick=()=>$("fileZip").click();
$("fileZip").onchange=e=>{ const f=e.target.files[0]; e.target.value=""; if(!f) return;
  $("btnImport").disabled=true; $("btnImport").textContent="Masukin…";
  importZip(f).finally(()=>{ $("btnImport").disabled=false; $("btnImport").textContent="Import backup"; }); };
$("fileOne").onchange=e=>{ const f=e.target.files[0]; if(f&&uploadTarget) pickAndCrop(uploadTarget,f); uploadTarget=null; e.target.value=""; };
$("fileMany").onchange=e=>{ if(e.target.files.length) bulkUpload(e.target.files); e.target.value=""; };
$("moreBtn").onclick=e=>{ e.stopPropagation(); moreToggle(); };
document.addEventListener("click",e=>{ if(!e.target.closest("#moreWrap")) moreClose(); });
document.addEventListener("keydown",e=>{ if(e.key==="Escape") moreClose(); });
$("tabPool").onclick=()=>setView("pool");
$("tabHero").onclick=()=>setView("hero");
$("tabRel").onclick=()=>setView("rel");
$("tabTier").onclick=()=>setView("tier");
$("tabBoard").onclick=()=>setView("board");
$("tabTeam").onclick=()=>setView("team");

/* ══════════════════════════ TIER LIST ══════════════════════════
   Satu tier list per role, kesimpen kepisah (tier/jungle, tier/mid, …),
   jadi ganti role bukan nyaring daftar yang sama — tiap role emang punya
   urutan sendiri. Hero yang udah ketaro ilang dari kolam di kanan biar
   nggak kepasang dua kali.                                               */
const TIER_DEF=[["ss","SS","#e8558c"],["s","S","#e0484d"],["a","A","#e0893f"],
                ["b","B","#d9c441"],["c","C","#67b85c"],["d","D","#4d8fd6"]];
const TIER_ROLES=[["all","Semua"],...LANES.map(l=>[l,LN[l]])];
let tierRole="all", tierQuery="", tierPick=null, tierPoolBuilt=false;
const tierBook={};                    /* role -> {s:[],a:[],b:[],c:[],d:[]} */
let tierTimer=null;

function tierBlank(){ const o={}; TIER_DEF.forEach(([k])=>o[k]=[]); return o; }
function tierOf(role){ return tierBook[role]||(tierBook[role]=tierBlank()); }
function tierFix(v){
  const o=tierBlank();
  if(v&&typeof v==="object") TIER_DEF.forEach(([k])=>{
    o[k]=arr(v[k]).filter(id=>typeof id==="string"&&byId.has(id));
  });
  /* hero yang kedobel antar baris cuma dipegang baris pertama */
  const seen=new Set();
  TIER_DEF.forEach(([k])=>{ o[k]=o[k].filter(id=>!seen.has(id)&&seen.add(id)); });
  return o;
}
function tierSave(){
  const role=tierRole, snap=JSON.parse(JSON.stringify(tierOf(role)));
  try{ localStorage.setItem("hokdraft.tier."+role,JSON.stringify(snap)); }catch(e){}
  clearTimeout(tierTimer);
  tierTimer=setTimeout(()=>{
    store.doc("tier/"+role).set(snap).then(()=>markSaved(true)).catch(()=>markSaved(false));
  },400);
}
async function tierLoad(role){
  if(tierBook[role]) return;
  let v=null;
  try{ const r=localStorage.getItem("hokdraft.tier."+role); if(r) v=JSON.parse(r); }catch(e){}
  try{
    const d=await store.doc("tier/"+role).get();
    const data=d&&(d.data!==undefined?d.data:d);
    if(data&&typeof data==="object") v=data;
  }catch(e){}
  tierBook[role]=tierFix(v);
}

/* hero yang muat di tier list role ini */
function tierEligible(h){ return tierRole==="all" ? true : lanesOf(h).includes(tierRole); }
function tierPlaced(){
  const m=new Map(); const d=tierOf(tierRole);
  TIER_DEF.forEach(([k])=>arr(d[k]).forEach(id=>m.set(id,k)));
  return m;
}
function tierRemove(id){
  const d=tierOf(tierRole);
  TIER_DEF.forEach(([k])=>{ const i=d[k].indexOf(id); if(i>=0) d[k].splice(i,1); });
}
function tierPut(id,key,at){
  const h=byId.get(id); if(!h||!tierEligible(h)) return;
  tierRemove(id);
  const row=tierOf(tierRole)[key]; if(!row) return;
  const i=(at==null||at<0||at>row.length)?row.length:at;
  row.splice(i,0,id);
  tierSave(); renderTier();
}
function tierToPool(id){ tierRemove(id); tierSave(); renderTier(); }

function tierChip(h){
  const b=document.createElement("button"); b.type="button"; b.className="hc tchip"; b.dataset.id=h.id;
  b.appendChild(portrait(h));
  const n=document.createElement("span"); n.className="cn"; n.textContent=h.name; b.appendChild(n);
  b.title=h.name+" — klik buat balikin ke kolam, atau seret ke baris lain";
  return b;
}
function renderTierRows(){
  const box=$("tierRows"); box.textContent="";
  const d=tierOf(tierRole);
  TIER_DEF.forEach(([k,label,col])=>{
    const row=document.createElement("div"); row.className="tier"; row.dataset.k=k;
    const lab=document.createElement("div"); lab.className="tlab"; lab.style.background=col;
    lab.textContent=label; row.appendChild(lab);
    const drop=document.createElement("div"); drop.className="tdrop"; drop.dataset.k=k;
    arr(d[k]).forEach(id=>{ const h=byId.get(id); if(h) drop.appendChild(tierChip(h)); });
    if(!drop.children.length){
      const e=document.createElement("span"); e.className="tempty";
      e.textContent=tierPick?"Klik di sini buat naro "+(byId.get(tierPick)||{name:"hero"}).name:"Kosong";
      drop.appendChild(e);
    }
    row.appendChild(drop); box.appendChild(row);
  });
}
function buildTierPool(){
  emitGallery($("tierPool"),h=>{
    const b=document.createElement("button"); b.type="button"; b.className="hc"; b.dataset.id=h.id;
    b.appendChild(portrait(h));
    const mk=document.createElement("span"); mk.className="marks"; b.appendChild(mk);
    const n=document.createElement("span"); n.className="cn"; n.textContent=h.name; b.appendChild(n);
    return b;
  });
  const e=document.createElement("p"); e.className="gridempty"; e.id="tierEmpty"; e.hidden=true;
  e.textContent="Semua hero role ini udah ketaro.";
  $("tierPool").appendChild(e);
  tierPoolBuilt=true;
}
function renderTierPool(){
  if(!tierPoolBuilt) buildTierPool();
  const q=norm(tierQuery), placed=tierPlaced(); let shown=0;
  [...$("tierPool").querySelectorAll(".hc")].forEach(b=>{
    const h=byId.get(b.dataset.id); if(!h){ b.hidden=true; return; }
    const ok=tierEligible(h)&&!placed.has(h.id)&&(!q||norm(h.name).includes(q));
    b.hidden=!ok; if(ok) shown++;
    b.classList.toggle("tsel",tierPick===h.id);
  });
  $("tierEmpty").hidden=shown>0;
  syncHeads($("tierPool"),tierRole!=="all");
  $("tierCount").textContent=shown+" hero";
}
function renderTier(){
  [...$("tierRoles").children].forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===tierRole)));
  renderTierRows(); renderTierPool();
  const n=TIER_DEF.reduce((a,[k])=>a+arr(tierOf(tierRole)[k]).length,0);
  $("tierHint").textContent = tierPick
    ? "→ Sekarang klik baris tujuannya."
    : n ? n+" hero ketaro. Klik hero di baris buat balikin ke kolam."
        : "Seret hero dari kanan, atau klik heronya dulu baru klik barisnya.";
}
async function openTier(){
  await tierLoad(tierRole);
  tierPoolBuilt=false; tierPick=null;
  renderTier();
}

/* ---- seret-taro: satu jalur buat mouse dan sentuh ---- */
let tdrag=null;
/* Mesin seret ini dipake DUA papan: tier list sama papan hero power punya
   tim. Sengaja satu mesin, bukan dua salinan — bug yang dulu makan waktu di
   sini (kartu yang diseret ikut kehitung, pointer capture, hantu yang
   nggak nempel di kursor gara-gara zoom) kalau disalin bakal muncul lagi
   satu-satu di salinan keduanya.

   Tiap papan nyetor empat hal lewat DRAG_HOST: selector petak jatuhnya,
   cara naro, cara balikin ke kolam, sama cara gambar ulang. */
const DRAG_HOST={
  tier:{sel:".tdrop", put:(id,k,at)=>tierPut(id,k,at),
        toPool:id=>tierToPool(id), render:()=>renderTier(),
        pick:id=>{ tierPick = tierPick===id ? null : id; renderTier(); }},
  /* Didaftarin di sini, bukan dari modul papan power di atas. Modulnya
     jalan duluan, jadi `DRAG_HOST.pow=...` di sana kena TDZ dan seluruh
     script mati di situ. */
  pow:{sel:".powcell", put:(id,k,at)=>powPut(id,k,at),
       toPool:id=>powToPool(id), render:()=>renderPowBoard(),
       pick:id=>{ powPick = powPick===id ? null : id; renderPowBoard(); }},
};
const dhost=()=>DRAG_HOST[(tdrag&&tdrag.host)||"tier"];
function tierRowAt(x,y){
  const el=document.elementFromPoint(x,y);
  return el?el.closest(dhost().sel):null;
}
/* Di mana hero yang lagi diseret bakal mendarat.

   Dua hal yang dulu bikin "A-2 pindah ke A-4" gagal:

   1. Kartu yang lagi diseret masih kehitung waktu nyari posisi. Padahal
      tierPut ngeluarin dia dari daftar DULU baru nyelipin — jadi indeksnya
      meleset satu, dan kartunya balik ke tempat semula kayak nolak.
   2. Posisinya cuma dihitung dari X. Begitu satu baris isinya udah lebih
      dari satu larik, kartu di larik bawah dibandingin sama kartu di larik
      atas, dan hasilnya ngawur.

   Sekarang kartu yang diseret dikecualiin, dan urutannya dibaca kayak baca
   tulisan: turun dulu ke lariknya, baru kiri-kanan. */
function tierInsertIndex(drop,x,y,skipEl){
  const kids=[...drop.querySelectorAll(".hc")].filter(e=>e!==skipEl);
  for(let i=0;i<kids.length;i++){
    const r=kids[i].getBoundingClientRect();
    if(y<r.top) return i;                              /* masih di atas larik ini */
    if(y<=r.bottom&&x<r.left+r.width/2) return i;      /* se-larik, di kiri tengahnya */
  }
  return kids.length;
}
/* Penanda yang kelihatan: tanpa ini lo cuma bisa nebak hasilnya di mana. */
let tmark=null;
function clearMarker(){ if(tmark&&tmark.parentNode) tmark.remove(); }
function placeMarker(drop,x,y){
  if(!tmark){ tmark=document.createElement("span"); tmark.className="tmark"; }
  const kids=[...drop.querySelectorAll(".hc")].filter(e=>e!==(tdrag&&tdrag.src));
  const i=tierInsertIndex(drop,x,y,tdrag&&tdrag.src);
  const empty=drop.querySelector(".tempty"); if(empty) empty.hidden=true;
  if(i>=kids.length) drop.appendChild(tmark);
  else drop.insertBefore(tmark,kids[i]);
}
function tierDragStart(e,id,from,el,host){
  if(e.button!==undefined&&e.button!==0) return;
  /* src harus kartunya sendiri, bukan wadahnya — dulu kepasang currentTarget
     (kolam atau daftar baris), jadi kartu yang diseret nggak pernah
     kekecualiin pas ngitung posisi, dan hantu-nya ngeklon seluruh kolam. */
  tdrag={id,from,x0:e.clientX,y0:e.clientY,live:false,ghost:null,src:el,host:host||"tier"};
  /* tangkep pointernya: kalau nggak, geser cepat bikin pointer keluar dari
     elemen dan sisa gerakannya ilang — seretan berasa "nolak" */
  try{ el.setPointerCapture(e.pointerId); }catch(_){}
}
function tierDragMove(e){
  if(!tdrag) return;
  if(!tdrag.live){
    if(Math.abs(e.clientX-tdrag.x0)+Math.abs(e.clientY-tdrag.y0)<6) return;
    tdrag.live=true;
    const g=tdrag.src.cloneNode(true);
    g.className="hc tghost"; g.style.width="64px";
    document.body.appendChild(g); tdrag.ghost=g;
    tdrag.src.classList.add("tdragging");
    document.body.classList.add("tdragon");
  }
  e.preventDefault();
  /* hantu-nya position:fixed di dalam body yang kezoom, jadi px-nya ikut
     mengecil — clientX harus dibagi skalanya dulu biar nempel di kursor */
  const z=uiScale();
  tdrag.ghost.style.left=(e.clientX/z-32)+"px";
  tdrag.ghost.style.top=(e.clientY/z-32)+"px";
  const drop=tierRowAt(e.clientX,e.clientY);
  document.querySelectorAll(".tdrop.over").forEach(d=>d.classList.remove("over"));
  if(drop){ drop.classList.add("over"); placeMarker(drop,e.clientX,e.clientY); }
  else clearMarker();
}
function tierDragEnd(e){
  if(!tdrag) return;
  const d=tdrag; tdrag=null;
  document.querySelectorAll(".tdrop.over").forEach(x=>x.classList.remove("over"));
  document.body.classList.remove("tdragon");
  if(d.ghost) d.ghost.remove();
  if(d.src) d.src.classList.remove("tdragging");
  const H=DRAG_HOST[d.host]||DRAG_HOST.tier;
  if(!d.live){                       /* nggak digeser = klik biasa */
    if(d.from==="pool") H.pick(d.id); else H.toPool(d.id);
    return;
  }
  const el=document.elementFromPoint(e.clientX,e.clientY);
  const drop=el?el.closest(H.sel):null;
  const at=drop?tierInsertIndex(drop,e.clientX,e.clientY,d.src):-1;
  clearMarker();
  if(drop) H.put(d.id,drop.dataset.k,at);
  else if(d.from!=="pool") H.toPool(d.id);     /* dilepas di luar petak = balik ke kolam */
  else H.render();
}
document.addEventListener("pointermove",tierDragMove,{passive:false});
document.addEventListener("pointerup",tierDragEnd);
document.addEventListener("pointercancel",e=>{ if(tdrag) tierDragEnd(e); });

$("tierPool").addEventListener("pointerdown",e=>{
  const b=e.target.closest(".hc"); if(!b||b.hidden) return;
  tierDragStart(e,b.dataset.id,"pool",b);
});
$("tierRows").addEventListener("pointerdown",e=>{
  const b=e.target.closest(".hc");
  if(b){ tierDragStart(e,b.dataset.id,"tier",b); return; }
  const drop=e.target.closest(".tdrop");
  if(drop&&tierPick){ const id=tierPick; tierPick=null; tierPut(id,drop.dataset.k,null); }
});

TIER_ROLES.forEach(([v,t])=>{
  const b=document.createElement("button"); b.type="button"; b.dataset.v=v; b.textContent=t;
  b.setAttribute("aria-pressed",String(v==="all"));
  b.onclick=async()=>{ tierRole=v; tierPick=null; await tierLoad(v); renderTier(); };
  $("tierRoles").appendChild(b);
});
$("tq").oninput=e=>{ tierQuery=e.target.value; renderTierPool(); };
let tierArm=0;
$("tierClear").onclick=()=>{
  if(Date.now()>tierArm){ tierArm=Date.now()+3000; $("tierClear").textContent="Yakin? Klik lagi"; return; }
  tierArm=0; $("tierClear").textContent="Kosongin";
  tierBook[tierRole]=tierBlank(); tierPick=null; tierSave(); renderTier();
  toast("Tier list "+(TIER_ROLES.find(r=>r[0]===tierRole)||[,""])[1]+" dikosongin.");
};

/* ---- simpan jadi gambar ----
   Gambar hero-nya diambil lewat getImageBlob dulu, bukan langsung dari URL
   Supabase: canvas yang kena gambar lintas-domain jadi "tainted" dan toBlob
   bakal ngelempar error. Lewat blob, sumbernya jadi satu domain. Hero yang
   gambarnya gagal diambil digambar pake inisial, bukan bikin gagal semua. */
function rrect(c,x,y,w,h,r){
  c.beginPath();
  c.moveTo(x+r,y); c.lineTo(x+w-r,y); c.quadraticCurveTo(x+w,y,x+w,y+r);
  c.lineTo(x+w,y+h-r); c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  c.lineTo(x+r,y+h); c.quadraticCurveTo(x,y+h,x,y+h-r);
  c.lineTo(x,y+r); c.quadraticCurveTo(x,y,x+r,y); c.closePath();
}
function cssVar(n,d){
  const v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  return v||d;
}
async function tierImage(){
  const d=tierOf(tierRole);
  const ids=TIER_DEF.reduce((a,[k])=>a.concat(arr(d[k])),[]);
  const pics=new Map();
  await Promise.all(ids.map(async id=>{
    const h=byId.get(id); if(!h||!h.img) return;
    try{
      const b=await getImageBlob(h.img); if(!b) return;
      const url=URL.createObjectURL(b);
      const im=new Image(); im.src=url;
      await (im.decode?im.decode():new Promise(r=>{ im.onload=r; im.onerror=r; }));
      pics.set(id,{im,url});
    }catch(e){}
  }));

  const S2=2, PAD=26, LAB=104, GAP=10, CH=96, NAME=20, W=1180;
  const inner=W-PAD*2-LAB-GAP;
  const per=Math.max(1,Math.floor((inner+GAP)/(CH+GAP)));
  const head=86;
  const rowH=k=>{
    const n=arr(d[k]).length;
    const lines=Math.max(1,Math.ceil(n/per));
    return lines*(CH+NAME)+(lines-1)*GAP+GAP*2;
  };
  const H=head+TIER_DEF.reduce((a,[k])=>a+rowH(k)+GAP,0)+PAD;

  const cv=document.createElement("canvas");
  cv.width=W*S2; cv.height=H*S2;
  const c=cv.getContext("2d"); c.scale(S2,S2);
  const bg=cssVar("--bg","#101214"), panel=cssVar("--panel","#191c1f");
  const ink=cssVar("--ink","#e9edf0"), dim=cssVar("--ink-dim","#8b949c");
  c.fillStyle=bg; c.fillRect(0,0,W,H);

  const roleName=(TIER_ROLES.find(r=>r[0]===tierRole)||[,"Semua"])[1];
  c.fillStyle=ink; c.font="800 30px system-ui,sans-serif"; c.textBaseline="top";
  c.fillText("TIER LIST · "+roleName.toUpperCase(),PAD,PAD);
  const t=new Date();
  c.fillStyle=dim; c.font="600 14px system-ui,sans-serif";
  c.fillText(t.getDate()+" "+["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"][t.getMonth()]
    +" "+t.getFullYear()+" · HOK Draft Board",PAD,PAD+38);

  let y=head;
  TIER_DEF.forEach(([k,label,col])=>{
    const h=rowH(k);
    c.fillStyle=panel; rrect(c,PAD,y,W-PAD*2,h,14); c.fill();
    c.fillStyle=col; rrect(c,PAD,y,LAB,h,14); c.fill();
    c.fillStyle="#12141600";
    c.fillStyle="rgba(0,0,0,.72)"; c.font="800 40px system-ui,sans-serif";
    c.textAlign="center"; c.textBaseline="middle";
    c.fillText(label,PAD+LAB/2,y+h/2);
    c.textAlign="left"; c.textBaseline="top";

    arr(d[k]).forEach((id,i)=>{
      const hh=byId.get(id); if(!hh) return;
      const cx=PAD+LAB+GAP+(i%per)*(CH+GAP);
      const cy=y+GAP+Math.floor(i/per)*(CH+NAME+GAP);
      c.save(); rrect(c,cx,cy,CH,CH,14); c.clip();
      const p=pics.get(id);
      if(p&&p.im.naturalWidth){
        const r=Math.max(CH/p.im.naturalWidth,CH/p.im.naturalHeight);
        const w=p.im.naturalWidth*r, hgt=p.im.naturalHeight*r;
        c.drawImage(p.im,cx+(CH-w)/2,cy+(CH-hgt)/2,w,hgt);
      }else{
        const hu=hue(hh.name);
        const g=c.createLinearGradient(cx,cy,cx+CH,cy+CH);
        g.addColorStop(0,"hsl("+hu+" 38% 56%)");
        g.addColorStop(1,"hsl("+((hu+40)%360)+" 42% 40%)");
        c.fillStyle=g; c.fillRect(cx,cy,CH,CH);
        c.fillStyle="#fff"; c.font="800 30px system-ui,sans-serif";
        c.textAlign="center"; c.textBaseline="middle";
        c.fillText(monogram(hh.name),cx+CH/2,cy+CH/2);
        c.textAlign="left"; c.textBaseline="top";
      }
      c.restore();
      c.fillStyle=ink; c.font="700 12px system-ui,sans-serif";
      c.textAlign="center";
      let nm=hh.name;
      while(c.measureText(nm).width>CH+6&&nm.length>3) nm=nm.slice(0,-1);
      if(nm!==hh.name) nm=nm.slice(0,-1)+"…";
      c.fillText(nm,cx+CH/2,cy+CH+5);
      c.textAlign="left";
    });
    y+=h+GAP;
  });
  pics.forEach(p=>URL.revokeObjectURL(p.url));
  return new Promise(res=>cv.toBlob(res,"image/png"));
}
$("tierShot").onclick=async()=>{
  const btn=$("tierShot"); btn.disabled=true; btn.textContent="Ngegambar…";
  try{
    const blob=await tierImage();
    if(!blob) throw new Error("kosong");
    const role=(TIER_ROLES.find(r=>r[0]===tierRole)||[,"semua"])[1].toLowerCase();
    await saveFile("tierlist-"+role+".png",blob);
    toast("Gambar kesimpen.");
  }catch(e){
    console.error("gagal bikin gambar tier list",e);
    toast("Gagal bikin gambar — cek console.");
  }
  btn.disabled=false; btn.textContent="Simpan gambar";
};

/* board wiring */
["#ff4d4d","#4d9bff","#ffd24d","#4ddb8a","#ffffff","#15181a"].forEach((c,i)=>{
  const b=document.createElement("button"); b.type="button"; b.className="sw"; b.dataset.v=c;
  b.style.background=c; b.setAttribute("aria-pressed",String(i===0)); b.title="Warna";
  b.onclick=()=>{ penColor=c; $("penPick").value=c;
    if(penMode==="erase"||penMode==="select") setPenMode("pen");
    [...$("swatches").children].forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v===c))); };
  $("swatches").appendChild(b);
});
$("widths").onclick=e=>{ const b=e.target.closest("button"); if(!b) return;
  penWidth=+b.dataset.v;
  [...$("widths").children].forEach(x=>x.setAttribute("aria-pressed",String(x===b))); };
$("toolErase").onclick=()=>setPenMode(penMode==="erase"?"pen":"erase");
$("boardUndo").onclick=boardUndoStep;
$("boardClear").onclick=()=>{ if(!curBoard) return;
  snapBoard();
  curBoard.steps[curBoard.step]=blankStep(); bindStep(curBoard); selToks.clear();
  renderBoardAll(); saveBoard(true); toast("Langkah ini dibersihin."); };

/* ---- alat papan ---- */
const TOOL_BTN={pen:"toolPen",select:"toolSelect",arrow:"toolArrow",
                ellipse:"toolEllipse",rect:"toolRect",erase:"toolErase"};
function setPenMode(m){
  penMode=m;
  Object.entries(TOOL_BTN).forEach(([k,id])=>{
    const b=$(id); if(b) b.classList.toggle("on",k===m);
  });
  const cur=(m==="erase")?"erase":(m==="select")?"sel":
            (m==="arrow"||m==="ellipse"||m==="rect")?"arrow":"pen";
  boardCanvas().className="boardcv "+cur;
  $("arrowSnap").hidden=m!=="arrow";
  if(m!=="select") setSel([]);
}
const toggleTool=m=>()=>setPenMode(penMode===m?"pen":m);
$("toolPen").onclick=()=>setPenMode("pen");
$("toolSelect").onclick=toggleTool("select");
$("toolArrow").onclick=toggleTool("arrow");
$("toolEllipse").onclick=toggleTool("ellipse");
$("toolRect").onclick=toggleTool("rect");
$("arrowSnap").onclick=()=>{
  arrowSnap=!arrowSnap;
  $("arrowSnap").textContent="Nempel: "+(arrowSnap?"nyala":"mati");
  $("arrowSnap").classList.toggle("on",arrowSnap);
  try{ localStorage.setItem("hokdraft.snap",arrowSnap?"1":"0"); }catch(e){}
};
try{ if(localStorage.getItem("hokdraft.snap")==="1") $("arrowSnap").onclick(); }catch(e){}
setPenMode("pen");    /* samain tampilan tombol sama keadaan awal */

/* ---- warna bebas ----
   Enam warna tetap nggak cukup: di atas map yang ijo-biru, yang kelihatan
   cuma sebagian. Yang dipilih di sini kesimpen, dan nggak nendang mode
   yang lagi aktif — ganti warna panah nggak bikin balik ke pena. */
$("penPick").oninput=e=>{
  penColor=e.target.value;
  [...$("swatches").children].forEach(x=>x.setAttribute("aria-pressed","false"));
  if(penMode==="erase"||penMode==="select") setPenMode("pen");
  try{ localStorage.setItem("hokdraft.pencolor",penColor); }catch(e2){}
};
try{
  const c=localStorage.getItem("hokdraft.pencolor");
  if(/^#[0-9a-f]{6}$/i.test(c||"")){ penColor=c; $("penPick").value=c; }
}catch(e){}
$("boardText").onclick=addLabel;
$("boardRedo").onclick=boardRedoStep;
$("stepDup").onclick=()=>addStep(true);
$("stepDel").onclick=delStep;

/* ---- rapihin posisi ----
   Nyusun formasi 5 orang berjajar itu nggak mungkin rapi kalau manual. */
$("boardAlign").onclick=e=>{
  const b=e.target.closest("button"); if(!b) return;
  const sel=selList(); if(sel.length<2) return;
  snapBoard();
  const os=sel.map(piece);
  const a=b.dataset.a;
  if(a==="l"){ const v=Math.min(...os.map(o=>o.x)); os.forEach(o=>o.x=v); }
  else if(a==="r"){ const v=Math.max(...os.map(o=>o.x)); os.forEach(o=>o.x=v); }
  else if(a==="cx"){ const v=os.reduce((s2,o)=>s2+o.x,0)/os.length; os.forEach(o=>o.x=v); }
  else if(a==="t"){ const v=Math.min(...os.map(o=>o.y)); os.forEach(o=>o.y=v); }
  else if(a==="b"){ const v=Math.max(...os.map(o=>o.y)); os.forEach(o=>o.y=v); }
  else if(a==="cy"){ const v=os.reduce((s2,o)=>s2+o.y,0)/os.length; os.forEach(o=>o.y=v); }
  else if(a==="dx"||a==="dy"){
    const ax=a==="dx"?"x":"y";
    const sorted=os.slice().sort((p1,p2)=>p1[ax]-p2[ax]);
    const lo=sorted[0][ax], hi=sorted[sorted.length-1][ax];
    const gap=(hi-lo)/(sorted.length-1);
    sorted.forEach((o,i)=>o[ax]=lo+gap*i);
  }
  renderTokens(); renderLabels(); drawStrokes(); saveBoard();
};
function dupSel(){
  const sel=selList(); if(!sel.length) return;
  snapBoard();
  const keys=[];
  sel.filter(k=>pKind(k)==="t").forEach(k=>{
    const t=piece(k);
    curBoard.tokens.push(Object.assign({},t,{u:uid(),
      x:Math.min(1,t.x+0.04),y:Math.min(1,t.y+0.04)}));
    keys.push(pKey("t",curBoard.tokens.length-1));
  });
  sel.filter(k=>pKind(k)==="l").forEach(k=>{
    const l=piece(k);
    curBoard.labels.push(Object.assign({},l,{x:Math.min(1,l.x+0.04),y:Math.min(1,l.y+0.04)}));
    keys.push(pKey("l",curBoard.labels.length-1));
  });
  renderTokens(); renderLabels(); saveBoard(); setSel(keys);
  toast(keys.length+" digandain.");
}

/* ---- ukuran token ---- */
$("tokSmaller").onclick=()=>bumpTok(-TOK_STEP);
$("tokBigger").onclick=()=>bumpTok(TOK_STEP);
$("tokReset").onclick=()=>{ const s=selList(); if(!s.length) return;
  s.forEach(i=>setTokK(i,1,false)); renderTokSize(); saveBoard(); };
/* keyboard: cepet waktu lagi nyusun formasi, dan nggak ganggu waktu lagi
   ngetik di kolom mana pun */
document.addEventListener("keydown",e=>{
  if(view!=="board") return;
  const el=document.activeElement;
  if(el&&/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
  const mod=e.ctrlKey||e.metaKey;
  if(mod&&e.key.toLowerCase()==="z"){
    e.preventDefault(); e.stopPropagation();
    if(e.shiftKey) boardRedoStep(); else boardUndoStep();
    return;
  }
  if(mod&&e.key.toLowerCase()==="d"){ e.preventDefault(); dupSel(); return; }
  if(!mod&&(e.key==="ArrowLeft"||e.key==="ArrowRight")&&curBoard){
    e.preventDefault();
    gotoStep(curBoard.step+(e.key==="ArrowRight"?1:-1));
    return;
  }
  if(mod&&e.key==="a"){
    e.preventDefault();
    if(curBoard){
      /* kuncinya berkode jenis sekarang — nomor urut doang bikin
         pIdx/pKind meledak waktu dipakai */
      const all=curBoard.tokens.map((_,i)=>pKey("t",i))
        .concat(curBoard.labels.map((_,i)=>pKey("l",i)));
      setSel(all); setPenMode("select");
      if(all.length) toast(all.length+" item kepilih.");
    }
    return;
  }
  if(!selToks.size) return;
  if(e.key==="+"||e.key==="="){ e.preventDefault(); bumpTok(TOK_STEP); }
  else if(e.key==="-"||e.key==="_"){ e.preventDefault(); bumpTok(-TOK_STEP); }
  else if(e.key==="0"){ e.preventDefault(); $("tokReset").onclick(); }
  else if(e.key==="Escape"){ setSel([]); }
  else if(e.key==="Delete"||e.key==="Backspace"){ e.preventDefault(); delSel(); }
});
$("boardNew").onclick=()=>{ const b=freshBoard(); boards.push(b); curBoard=b; saveBoard(true); renderWhiteboard(); toast(b.name+" dibikin."); };
$("boardRename").onclick=()=>{ if(!curBoard) return;
  const sel=$("boardSel"); const inp=document.createElement("input");
  inp.type="text"; inp.value=curBoard.name; inp.className="tcname"; inp.style.minWidth="150px";
  sel.replaceWith(inp); inp.focus(); inp.select();
  const done=()=>{ curBoard.name=inp.value.trim()||curBoard.name; inp.replaceWith(sel); saveBoard(true); renderBoardSel(); };
  inp.onblur=done; inp.onkeydown=e=>{ if(e.key==="Enter"){ e.preventDefault(); inp.blur(); } };
};
$("boardDel").onclick=()=>{ if(!curBoard) return;
  const gone=curBoard;
  boards=boards.filter(b=>b.id!==gone.id);
  store.doc("boards/"+gone.id).delete().catch(()=>{});
  curBoard=boards[0]||null; lsSave(); renderWhiteboard(); toast(gone.name+" dihapus."); };
$("boardSel").onchange=e=>setBoard(e.target.value);
/* ──────────────────────────────────────────────────────────────
   Layar penuh yang masih bisa dipakai kerja.

   Yang di-fullscreen itu #boardWrap doang, jadi semua alat di luarnya
   ilang — papannya jadi gede tapi berubah cuma bisa dilihat, nggak bisa
   diapa-apain. Padahal di ukuran default gambarnya kekecilan: dua-duanya
   setengah kepakai.

   Jadi pas masuk fullscreen, toolbar, baris langkah, dan galeri heronya
   DIPINDAH ke dalam #boardWrap jadi lapisan ngambang, terus dibalikin ke
   tempat semula pas keluar. Elemennya dipindah, bukan diduplikat — jadi
   nggak ada id dobel dan semua handler-nya kebawa apa adanya. */
const fsHome=new Map();
function fsPark(id){
  const el=$(id); if(!el||fsHome.has(id)) return;
  fsHome.set(id,{parent:el.parentNode,next:el.nextSibling});
  el.classList.add("fsui");
  $("boardStage").appendChild(el);
}
function fsRestore(id){
  const el=$(id), h=fsHome.get(id); if(!el||!h) return;
  el.classList.remove("fsui");
  h.parent.insertBefore(el,h.next);
  fsHome.delete(id);
}
function fsEnter(){
  ["bTools","stepRow","bHeroCard"].forEach(fsPark);
  $("bHeroCard").classList.add("fsdrawer");
  $("bHeroCard").hidden=true;
  $("fsHero").hidden=false;
  $("fsHero").classList.remove("on");
  document.body.classList.add("fsboard");
}
function fsLeave(){
  $("bHeroCard").classList.remove("fsdrawer");
  $("bHeroCard").hidden=false;
  ["bTools","stepRow","bHeroCard"].forEach(fsRestore);
  $("fsHero").hidden=true;
  document.body.classList.remove("fsboard");
}
$("fsHero").onclick=()=>{
  const d=$("bHeroCard");
  d.hidden=!d.hidden;
  $("fsHero").classList.toggle("on",!d.hidden);
  if(!d.hidden) renderBGrid();
};
$("boardFull").onclick=async()=>{
  /* yang di-fullscreen panggungnya, bukan papannya: Chrome maksa elemen
     fullscreen ngisi layar penuh, jadi kalau papannya sendiri yang
     di-fullscreen rasionya dipaksa jadi rasio layar dan mapnya ketarik */
  const w=$("boardStage");
  try{
    if(document.fullscreenElement){ await document.exitFullscreen(); }
    else if(w.requestFullscreen){ await w.requestFullscreen(); }
    else { toast("Layar penuh nggak didukung di tampilan ini."); return; }
  }catch(e){ toast("Layar penuh ditolak browser."); }
};
document.addEventListener("fullscreenchange",()=>{
  const on=!!document.fullscreenElement;
  if(on) fsEnter(); else fsLeave();
  $("boardFull").textContent=on?"Keluar layar penuh":"Layar penuh";
  setTimeout(()=>{ fitStage(); fitCanvas(); renderBoardAll(); },120);
});
/* Ukuran papan di layar penuh dihitung di JS, bukan CSS: aspect-ratio plus
   max-width/max-height saling tabrak begitu dua-duanya kena batas, dan yang
   kalah selalu rasionya. Di sini rasionya yang dipegang, sisanya ngikut. */
function fitStage(){
  const w=$("boardWrap"), st=$("boardStage");
  if(!document.fullscreenElement){ w.style.width=""; w.style.height=""; return; }
  const r=st.getBoundingClientRect();
  const z=uiScale()||1;
  const ar=(curBoard&&curBoard.ar)||1.55;
  const padX=20, padTop=78, padBot=70;           /* ruang toolbar & baris langkah */
  let W=Math.max(80,r.width-padX*2), H=Math.max(60,r.height-padTop-padBot);
  if(W/H>ar) W=H*ar; else H=W/ar;
  /* r.* itu px visual; style.width dibaca sebagai px DI DALAM konteks yang
     kezoom, jadi harus dibagi skalanya dulu */
  w.style.width=(W/z)+"px"; w.style.height=(H/z)+"px";
}
window.addEventListener("resize",()=>{ if(document.fullscreenElement){ fitStage(); fitCanvas(); } });
$("boardPng").onclick=boardToPng;
$("bq").oninput=e=>{ bQuery=e.target.value; renderBGrid(); };
$("bGrid").onclick=e=>{ const b=e.target.closest(".hc"); if(b) addToken(b.dataset.id); };
$("tokSide").onclick=e=>{ const b=e.target.closest("button"); if(!b) return;
  tokSide=b.dataset.v;
  [...$("tokSide").children].forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v===tokSide))); };
[["all","Semua"],["prio","★ Prioritas"],...LANES.map(l=>[l,LN[l]])].forEach(([v,t])=>{
  const b=document.createElement("button"); b.dataset.v=v; b.textContent=t; b.setAttribute("aria-pressed",String(v==="all"));
  b.onclick=()=>{ bFilter=v; [...$("bFilters").children].forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v===v))); renderBGrid(); };
  $("bFilters").appendChild(b);
});
boardCanvas().addEventListener("pointerdown",boardDown);
boardCanvas().addEventListener("pointermove",boardMove);
["pointerup","pointercancel"].forEach(ev=>boardCanvas().addEventListener(ev,boardUp));
addEventListener("resize",()=>{ if(view==="board") fitCanvas(); });

/* tim baru langsung kebuka, biar roster-nya bisa diisi saat itu juga */
$("teamNew").onclick=()=>{ const t=freshTeam(); teams.push(t); saveTeam(t); renderTeamList();
  teamOpen=t.id; renderTeams(); const v=$("viewTeam"); if(v) v.scrollTop=0;
  toast("Tim baru dibikin."); };
$("fileLogo").onchange=async e=>{
  const f=e.target.files[0]; e.target.value=""; const t=teams.find(x=>x.id===logoTarget); logoTarget=null;
  if(!f||!t) return;
  
  try{ toast("Upload logo…"); const res=await assets.upload(f);
    t.logo=res.id; saveTeam(t); renderTeams(); toast("Logo kepasang."); }
  catch(err){ toast("Upload gagal: "+(err&&err.code?err.code:"error")); }
};
$("relGrid").onclick=e=>{ const b=e.target.closest(".hc"); if(b) relClick(b.dataset.id); };
$("rq").oninput=e=>{ relQuery=e.target.value; renderRelGrid(); };
$("armCounters").onclick=()=>{ if(relSubject) setArm("counters"); };
$("armCombo").onclick=()=>{ if(relSubject) setArm("combo"); };
[["all","Semua"],["prio","★ Prioritas"],...LANES.map(l=>[l,LN[l]])].forEach(([v,t])=>{
  const b=document.createElement("button"); b.dataset.v=v; b.textContent=t; b.setAttribute("aria-pressed",String(v==="all"));
  b.onclick=()=>{ relFilter=v; [...$("relFilters").children].forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.v===v))); renderRelGrid(); };
  $("relFilters").appendChild(b);
});

function syncThemeLabel(){
  const r=document.documentElement, cur=r.getAttribute("data-theme");
  const dark=cur?cur==="dark":matchMedia("(prefers-color-scheme: dark)").matches;
  $("btnTheme").textContent=dark?"Mode terang":"Mode gelap";
  return dark;
}
/* ---- ukuran tampilan ----
   Default 67% karena itu yang kepakai sehari-hari; angkanya disimpen biar
   nggak perlu diatur ulang tiap buka. Kalau browsernya sendiri masih
   dizoom, dua-duanya ketumpuk — makanya zoom browser balikin ke 100%. */
const UI_STEPS=[50,58,67,75,85,100,115];
let uiIdx=UI_STEPS.indexOf(67);
function uiScale(){ return UI_STEPS[uiIdx]/100; }
function applyUi(save){
  document.documentElement.style.setProperty("--ui",String(uiScale()));
  $("uiVal").textContent=UI_STEPS[uiIdx]+"%";
  $("uiDown").disabled=uiIdx<=0;
  $("uiUp").disabled=uiIdx>=UI_STEPS.length-1;
  if(save!==false){ try{ localStorage.setItem("hokdraft.ui",String(UI_STEPS[uiIdx])); }catch(e){} }
  if(view==="board") fitCanvas();
}
$("uiDown").onclick=()=>{ if(uiIdx>0){ uiIdx--; applyUi(); } };
$("uiUp").onclick=()=>{ if(uiIdx<UI_STEPS.length-1){ uiIdx++; applyUi(); } };
try{
  const v=parseInt(localStorage.getItem("hokdraft.ui"),10);
  const i=UI_STEPS.indexOf(v);
  if(i>=0) uiIdx=i;
}catch(e){}
applyUi(false);

$("btnTheme").onclick=()=>{
  const dark=syncThemeLabel();
  document.documentElement.setAttribute("data-theme",dark?"light":"dark");
  try{ localStorage.setItem("hokdraft.theme",dark?"light":"dark"); }catch(e){}
  syncThemeLabel();
};
document.addEventListener("keydown",e=>{
  if(e.target.matches("input,select,textarea")) return;
  if(e.key==="/"){ e.preventDefault();
    const box=view==="hero"?$("hq"):view==="rel"?$("rq"):view==="tier"?$("tq")
             :view==="board"?$("bq"):null;
    if(box) box.focus(); }
});

/* surface failures instead of letting handlers die silently */
let lastErr="";
window.addEventListener("error",e=>{
  const m=(e&&e.message)||"error";
  if(m===lastErr) return; lastErr=m;
  try{ toast("Error: "+m); }catch(_){}
});

/* ══════════════════════════ DRAFT POOL ══════════════════════════
   Tiga kolom: pool kita, pool lawan, riwayat. Bentuknya niru lembar kertas
   yang emang dipakai pas scrim — tiap sisi kebagi lima baris lane.

   Yang diikutin cuma FASE-nya, bukan giliran per langkah: ban 2+2, pick 3+3,
   ban 2+2, pick 2+2. Siapa yang jalan duluan ditentuin dari kolom mana yang
   diklik duluan, bukan dari aturan. Dua kolom selalu kebuka — pas lagi
   milih pick, yang paling perlu dilihat justru apa yang udah keambil di
   sebelah, jadi ngeredupin kolom lawan malah nutupin info.

   First pick = siapa pun yang ngeklik pertama di game itu. Nggak ada tuker
   sisi otomatis.

   Tiga jenis tanda:
     BAN    kotak merah, cuma game ini, nutup hero di KEDUA kolom.
     PICK   abu-abu + silang merah, nempel SEPANJANG SERI, tapi cuma di kolom
            tim yang make (GBP: lawan masih boleh make hero yang kita pake).
     kepake nggak ada tanda, cuma redup — hero yang udah keambil sisi lain
            di game ini. Balik normal game depan.

   Catatan nama class: semua state di modul ini dikasih awalan `p-`. Tanpa
   itu `ban` nabrak `.ban{width:36px;height:36px}` punya slot draft lama, dan
   badge-nya kepotong jadi bunder. Ini tabrakan nama class kelima di project
   ini, makanya sekarang dinamespace.                                      */
/* Web ini punya Dominator, jadi sisi kita selalu bernama. Sisi lawan ikut
   nama tim yang lagi diisi di toolbar — pas ngeliat lagi lembar lama, "Pool
   HYVE" jauh lebih kebaca daripada "Pool lawan". */
const US="Dominator";
const THEM=()=>(poolSheet&&poolSheet.vs&&poolSheet.vs.trim())||"Lawan";
const SIDE_NAME=s=>s==="mine"?US:THEM();
const POOL_SIDES=[["mine"],["theirs"]];
const OTHER=s=>s==="mine"?"theirs":"mine";
let poolSheet=null, poolTimer=null, poolListOpen=false, poolTouched=false;

const poolGame=()=>({first:null,log:[],win:null});
function poolBlank(){
  const d=new Date();
  return {id:"p"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),
    at:Date.now(),
    date:d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate()),
    vs:"", g:0, games:[poolGame()]};
}
function poolFix(v){
  const b=poolBlank();
  if(!v||typeof v!=="object") return b;
  const hid=x=>(typeof x==="string"&&byId.has(x))?x:null;
  let games=arr(v.games).map(gm=>{
    const g=poolGame();
    g.first=(gm&&(gm.first==="mine"||gm.first==="theirs"))?gm.first:null;
    const put=id=>{ if(!id||g.log.length>=SEQ.length) return;
      const k=g.log.length;
      if(!g.first) g.first="mine";
      g.log.push({s:poolSideAt(g,k),ph:poolPhAt(k).k,id:id}); };
    /* bentuk sekarang: log berurutan. Sisinya dihitung ulang dari posisi,
       bukan dipercaya apa adanya — lembar yang kecatet waktu sisinya masih
       nurut kolom klik bakal salah, dan ini yang mbenerin. */
    arr(gm&&gm.log).forEach(e=>put(hid(e&&e.id)));
    /* bentuk paling lama: 18 slot sejajar SEQ */
    if(!g.log.length) arr(gm&&gm.slots).forEach(id=>put(hid(id)));
    if(!g.log.length) g.first=(gm&&(gm.first==="mine"||gm.first==="theirs"))?gm.first:null;
    g.win=(gm&&(gm.win==="mine"||gm.win==="theirs"))?gm.win:null;
    return g;
  });
  if(!games.length) games=[poolGame()];
  const g=Math.min(Math.max(0,Number(v.g)||0),games.length-1);
  return {id:str(v.id,b.id),at:Number(v.at)||b.at,date:str(v.date,b.date),
          vs:str(v.vs,""),g:g,games:games};
}

/* ---- baca keadaan ----
   Urutan 18 langkah itu yang megang kendali, BUKAN kolom mana yang diklik.
   Pas scrim beneran orang cuma mantau satu sisi biar nggak pusing — klik
   semuanya di kolom kiri — jadi kalau sisi diambil dari kolom, satu tim
   kecatet nge-ban empat kali berturut-turut. Draft nggak gitu: ban sama
   pick emang ganti-ganti, dan SEQ udah tau pola gantiannya.

   Siapa first pick DITANYA di awal tiap game, nggak ditebak dari klik
   pertama. Dulu ditebak, dan itu salah buat cara kerjanya: kalau semua
   klik dilakuin dari kolom kiri, tebakannya selalu "kita duluan". Sekali
   dijawab, 18 langkahnya ngikut urutan. */
const poolCur=()=>poolSheet.games[poolSheet.g];
/* Tata letaknya ngikut SISI DRAFT, bukan siapa yang punya. First pick di
   kiri/atas, second pick di kanan/bawah — sama kayak layar draft beneran.
   Dulu Dominator dipatok selalu di kiri, dan pas Dominator second pick
   layarnya jadi kebalik dari yang dilihat di game. */
function poolOrder(gm){
  const f=(gm&&gm.first)||"mine";
  return [f,OTHER(f)];
}
const poolSlot=(gm,side)=>poolOrder(gm).indexOf(side);   /* 0 = first pick */
const poolStep=gm=>Math.min(gm.log.length,SEQ.length);
const poolDone=gm=>poolStep(gm)>=SEQ.length;
const poolFirst=gm=>gm.first||null;
function poolSideAt(gm,k){
  const f=gm.first||"mine";
  return SEQ[k].s==="A"?f:OTHER(f);
}
function poolPhAt(k){
  const i=PHASES.findIndex(x=>k>=x.a&&k<x.b);
  const ph=PHASES[Math.max(0,i)];
  return {k:(ph.n[0]==="B"?"b":"p")+(ph.n.slice(-1)),n:ph.n,
          p:ph.n[0]==="B"?"ban":"pick"};
}
function poolPhase(gm){
  const k=poolStep(gm);
  return k>=SEQ.length?PHASES.length:PHASES.findIndex(x=>k>=x.a&&k<x.b);
}
const poolCount=(gm,phk,side)=>gm.log.filter(e=>e.ph===phk&&e.s===side).length;
/* GBP: pick nempel sepanjang seri, tapi cuma buat sisi yang make */
function poolPicks(side){
  const out=new Set();
  poolSheet.games.forEach(gm=>gm.log.forEach(e=>{
    if(e.s===side&&e.ph[0]==="p") out.add(e.id);
  }));
  return out;
}
function poolBans(gm){
  const out=new Set();
  gm.log.forEach(e=>{ if(e.ph[0]==="b") out.add(e.id); });
  return out;
}
function poolTaken(gm){
  const out=new Set(); gm.log.forEach(e=>out.add(e.id)); return out;
}
function poolScore(){
  let m=0,t=0;
  poolSheet.games.forEach(gm=>{ if(gm.win==="mine")m++; else if(gm.win==="theirs")t++; });
  return [m,t];
}

/* ---- nyimpen ----
   Dua tempat: Supabase (biar kebaca dari laptop lain) dan localStorage (biar
   kebaca pas wifi venue mati). Yang lokal bukan cache — dia sumber yang sah
   waktu server nggak kejangkau, dan daftar lembar selalu gabungan dua-duanya. */
const POOL_KEEP=60;
function poolIndex(){
  try{ const v=JSON.parse(localStorage.getItem("hokdraft.pools")||"[]");
       return Array.isArray(v)?v:[]; }catch(e){ return []; }
}
function poolIndexPut(sh){
  try{
    const all=poolIndex().filter(x=>x&&x.id!==sh.id);
    all.unshift(JSON.parse(JSON.stringify(sh)));
    all.sort((a,b)=>(b.at||0)-(a.at||0));
    localStorage.setItem("hokdraft.pools",JSON.stringify(all.slice(0,POOL_KEEP)));
  }catch(e){}
}
function poolSave(now){
  if(!poolSheet) return;
  poolTouched=true; poolSheet.at=Date.now();
  try{ localStorage.setItem("hokdraft.pool",JSON.stringify(poolSheet)); }catch(e){}
  poolIndexPut(poolSheet);
  clearTimeout(poolTimer);
  const go=()=>store.doc("pool/"+poolSheet.id).set(poolSheet)
    .then(()=>markSaved(true)).catch(()=>markSaved(false));
  if(now) go(); else poolTimer=setTimeout(go,450);
}

/* ---- gambar kolom pool ---- */
/* heroOrder: prioritas naik ke depan, gameta turun ke belakang. Jadi hero
   yang paling sering kepake selalu di kiri baris lane-nya. */
function poolLane(lane){ return heroes.filter(h=>lanesOf(h)[0]===lane).sort(heroOrder); }
function poolBuild(){
  const box=$("poolBoard"); box.textContent="";
  POOL_SIDES.forEach(([side])=>{
    const blk=document.createElement("section");
    blk.className="poolblk"; blk.dataset.side=side;
    const hd=document.createElement("div"); hd.className="poolhd";
    const t=document.createElement("b"); t.className="pname"; t.dataset.side=side;
    t.textContent="Pool "+SIDE_NAME(side);
    const turn=document.createElement("span"); turn.className="pturn"; turn.dataset.side=side;
    const n=document.createElement("span"); n.className="pn"; n.dataset.side=side;
    hd.append(t,turn,n); blk.appendChild(hd);
    LANES.forEach(l=>{
      const row=document.createElement("div"); row.className="poolrow";
      const lab=document.createElement("span"); lab.className="plane"; lab.textContent=LN[l];
      lab.style.setProperty("--lc",LANE_COL[l]||"var(--ink-dim)");
      const wrap=document.createElement("div"); wrap.className="ptiles";
      poolLane(l).forEach(h=>{
        const b=document.createElement("button"); b.type="button"; b.className="pt";
        b.dataset.id=h.id; b.dataset.side=side;
        b.appendChild(portrait(h));
        const x=document.createElement("span"); x.className="pstrike"; b.appendChild(x);
        wrap.appendChild(b);
      });
      row.append(lab,wrap); blk.appendChild(row);
    });
    box.appendChild(blk);
  });
}
/* Dicat ulang tanpa dibangun ulang: 240 tombol kalau dibikin ulang tiap klik
   bakal kerasa patah-patah. */
function poolPaint(){
  if(!poolSheet) return;
  const gm=poolCur(), k=poolStep(gm), fin=poolDone(gm);
  const ph=fin?null:poolPhAt(k), act=fin?null:poolSideAt(gm,k);
  const bans=poolBans(gm), taken=poolTaken(gm);
  const picks={mine:poolPicks("mine"),theirs:poolPicks("theirs")};

  const mk={mine:poolMarks("mine"),theirs:poolMarks("theirs")};
  const pw={mine:teamPower(usTeam()),theirs:teamPower(foeTeam())};
  [...$("poolBoard").querySelectorAll(".pt")].forEach(b=>{
    const side=b.dataset.side, id=b.dataset.id;
    /* Urutan ini sengaja: ban menang atas coretan seri. Hero bisa dua-duanya
       sekaligus (kita pernah pake DAN keban game ini), dan yang lebih perlu
       kebaca sekarang itu ban-nya — dia yang berlaku di game yang lagi jalan.
       Coretannya balik lagi game depan pas ban-nya lepas. */
    const isBan=bans.has(id);                        /* merah, game ini */
    const isPick=!isBan&&picks[side].has(id);        /* kekunci sepanjang seri */
    const isGone=!isPick&&!isBan&&taken.has(id);     /* keambil sisi lain, game ini */
    b.classList.toggle("p-pick",isPick);
    b.classList.toggle("p-ban",isBan);
    b.classList.toggle("p-gone",isGone);
    /* Yang ngunci itu ketersediaan buat sisi yang LAGI JALAN, bukan kolom
       tempat petaknya nongol. Klik di kolom mana pun nyatet buat sisi itu,
       jadi hero yang kita coret di G1 tetep keklik waktu giliran lawan. */
    /* GBP ngunci PICK, bukan BAN. Hero yang tim kita udah pake di game
       sebelumnya emang nggak bisa kita pick lagi — tapi lawan MASIH bisa,
       jadi hero itu justru sering wajib diban. Dulu dikunci rata dan
       akibatnya hero kayak gitu nggak bisa diban sama sekali. */
    const actGbp=act&&ph&&ph.p==="pick"?picks[act].has(id):false;
    /* `taken` nutup SEMUA yang udah keambil game ini — ban maupun pick, sisi
       mana pun. Tanpa itu petak yang udah kepick masih kebuka tapi klik-nya
       nggak ngapa-ngapain, dan draftnya macet tanpa ngasih tau kenapa. */
    const locked=fin||!gm.first||taken.has(id)||actGbp;
    b.disabled=locked;
    const h=byId.get(id), nm=h?h.name:id;
    const who=act?SIDE_NAME(act):"";
    const mine=picks[side].has(id);
    b.title=fin?nm+" — game udah komplit"
      :isBan?nm+" — keban game ini"+(mine?", dan udah pernah kita pake":"")
      :isGone?nm+" — udah keambil di game ini"
      :actGbp?nm+" — "+who+" udah pernah pake, nggak bisa dipick lagi (masih bisa diban)"
      :nm+" — klik buat "+(ph.p==="ban"?"nge-ban":"nge-pick")+" ("+who+")"
         +(mine?" · udah pernah kita pake":"");

    /* Badge, bukan cincin nyala: sudut kanan atas aja biar nggak warna-warni.
       C = ngalahin sekian pick sisi seberang, K = combo sama sekian pick sisi
       ini, bintang = hero prioritas. Dihitung per kolom, jadi badge di kolom
       lawan kebaca sebagai ancaman buat kita. */
    const m=mk[side], c=locked?0:(m.beats.get(id)||0), kk=locked?0:(m.syn.get(id)||0);
    /* alasannya nempel di tooltip: panel kanan sekarang cuma buat riwayat,
       jadi ini satu-satunya tempat "kenapa" masih kebaca */
    if(c||kk) b.title+=" · "+poolWhy({h:byId.get(id),c:c,k:kk,p:false},side);
    /* Lane cuma relevan pas MILIH pick. Pas nge-ban, yang diban itu yang
       bahaya — lane-nya nggak ngaruh, jadi jangan diredupin. */
    let tag=b.querySelector(".ptag");
    if(c||kk){
      if(!tag){ tag=document.createElement("span"); tag.className="ptag"; b.appendChild(tag); }
      tag.textContent=c?"C"+(c>1?c:""):"K"+(kk>1?kk:"");
      tag.className="ptag "+(c?"p-tc":"p-tk");
    }else if(tag) tag.remove();
    b.classList.toggle("p-c",!!c);
    b.classList.toggle("p-k",!c&&!!kk);
    /* Tanda hero andalan cuma ditaruh di kolom LAWAN. Di kolom kita nggak
       ada artinya — yang mau dijawab itu "hero ini bahaya kalau kebuka buat
       mereka", bukan "kita bisa pake ini". */
    /* Tiap kolom baca papan power TIM-nya sendiri. Di kolom lawan artinya
       "hero ini bahaya kalau kebuka buat mereka"; di kolom kita artinya
       "ini yang kita jago". Dua-duanya kepake pas draft. */
    const grade=locked?null:(pw[side].get(id)||null);
    let pb=b.querySelector(".ppow");
    if(grade&&POW_MARK[grade]){
      if(!pb){ pb=document.createElement("span"); pb.className="ppow"; b.appendChild(pb); }
      pb.textContent=POW_MARK[grade][0];
      pb.className="ppow pg-"+grade;
      b.title+=" · "+(side==="mine"?POW_MARK[grade][2]:POW_MARK[grade][1]);
    }else if(pb) pb.remove();
    POW_DEF.forEach(([k])=>b.classList.toggle("pw-"+k,grade===k));
  });
  POOL_SIDES.forEach(([side])=>{
    const blk0=$("poolBoard").querySelector('.poolblk[data-side="'+side+'"]');
    if(blk0){
      const slot=poolSlot(gm,side);
      blk0.style.order=slot;
      /* biru = first pick, merah = second — warnanya nandain SISI, bukan tim */
      blk0.classList.toggle("b",slot===0);
      blk0.classList.toggle("r",slot===1);
    }
    const nm2=$("poolBoard").querySelector('.pname[data-side="'+side+'"]');
    if(nm2) nm2.textContent="Pool "+SIDE_NAME(side);
    const el=$("poolBoard").querySelector('.pn[data-side="'+side+'"]');
    if(el) el.textContent=picks[side].size+" kepick";
    const tn=$("poolBoard").querySelector('.pturn[data-side="'+side+'"]');
    if(tn){
      const on=!fin&&side===act;
      tn.textContent=on?(ph.p==="ban"?"GILIRAN BAN":"GILIRAN PICK"):"";
      tn.className="pturn"+(on?" on "+(ph.p==="ban"?"p-isban":"p-ispick"):"");
      tn.dataset.side=side;
    }
  });
  poolStatus(); poolHist(); poolSim();
}
function poolSetFirst(who){
  const gm=poolCur();
  if(gm.log.length) return;              /* udah jalan, jangan diubah diem-diem */
  gm.first=who;
  poolPaint(); poolSave(true);
  toast("Game "+(poolSheet.g+1)+": "+(who==="mine"?US+" first pick":US+" second pick")+".");
}
function poolStatus(){
  const gm=poolCur(), k=poolStep(gm), fin=poolDone(gm);
  const el=$("poolStatus");
  /* Sebelum first pick ditentuin, bar status berubah jadi pertanyaan. Ini
     ditanya tiap game, soalnya sisi emang tuker-tukeran antar game. */
  if(!fin&&!gm.first){
    el.textContent=""; el.className="poolstatus p-ask";
    const q=document.createElement("span");
    q.textContent="Game "+(poolSheet.g+1)+" — "+US+" first pick atau second?";
    const a=document.createElement("button"); a.type="button"; a.className="pill sm";
    a.textContent="First pick"; a.onclick=()=>poolSetFirst("mine");
    const b2=document.createElement("button"); b2.type="button"; b2.className="pill sm";
    b2.textContent="Second pick"; b2.onclick=()=>poolSetFirst("theirs");
    el.append(q,a,b2);
    $("poolUndo").disabled=poolSheet.g===0;
    const [m0,t0]=poolScore(); $("poolScore").textContent=m0+" – "+t0;
    return;
  }
  if(fin){
    el.textContent=gm.win
      ?"Game "+(poolSheet.g+1)+" selesai — "+SIDE_NAME(gm.win)+" menang"
      :"Game "+(poolSheet.g+1)+" komplit. Siapa yang menang?";
    el.className="poolstatus"+(gm.win?"":" p-ask");
  }else{
    const ph=poolPhAt(k);
    el.textContent="Game "+(poolSheet.g+1)+" · "+ph.n+" · langkah "+(k+1)+"/"+SEQ.length
      +" · "+(ph.p==="ban"?"BAN":"PICK")+" giliran "
      +SIDE_NAME(poolSideAt(gm,k)).toUpperCase();
    el.className="poolstatus "+(ph.p==="ban"?"p-isban":"p-ispick");
  }
  $("poolUndo").disabled=!gm.log.length&&!gm.win&&poolSheet.g===0;
  const [m,t]=poolScore();
  $("poolScore").textContent=m+" – "+t;
}

/* ---- saran: counter / combo / prioritas ----
   Arah relasinya gampang kebalik, jadi ditulis sekali di sini: yang diisi
   user itu "hero ini LEMAH lawan siapa" (h.weak). Makanya buat nyari counter
   dari pick musuh E, yang dibaca `E.weak` — itu justru daftar hero yang
   NGALAHIN E. Combo dua arah, udah disimetrisin waktu roster dibangun.

   Skornya nggak dibikin rumus rahasia. Yang diurutin cuma jumlah bukti:
   berapa pick lawan yang dia kalahin, terus berapa pick kita yang dia
   dukung, baru prioritas sebagai pemecah seri. Alasannya ikut ditampilin
   mentah-mentah, biar kelihatan kalau datanya emang tipis. */
/* ---- hero andalan lawan ----
   Nyocokin nama lawan di toolbar sama tim di tab Tim, terus narik hero
   andalan tiap pemainnya. Dicocokin longgar (huruf besar-kecil sama spasi
   diabaikan) soalnya nama diketik tangan tiap scrim dan "HYVE " sama "hyve"
   itu tim yang sama. */
const teamKey=x=>String(x||"").trim().toLowerCase().replace(/\s+/g," ");
function teamByName(q0){
  const q=teamKey(q0);
  if(!q) return null;
  return teams.find(t=>teamKey(t.name)===q)
      || teams.find(t=>teamKey(t.name).startsWith(q)&&q.length>=3)
      || null;
}
const foeTeam=()=>teamByName(poolSheet&&poolSheet.vs);
/* Papan power kita sendiri, kalau Dominator kedaftar sebagai tim di tab Tim.
   Dulu tanda power cuma dipasang di kolom lawan — keliru: pas lagi milih
   pick, "hero apa yang KITA jago" itu pertanyaan yang sama pentingnya. */
const usTeam=()=>teamByName(US);
/* heroId -> nilai dari papan power tim itu ("power" / "great" / "trash") */
const POW_MARK={power:["P","Hero power mereka","Hero power kita"],
                great:["G","Mereka bagus pake ini","Kita bagus pake ini"],
                trash:["T","Mereka lemah pake ini","Kita lemah pake ini"]};
function teamPower(t){
  const out=new Map();
  if(!t||!t.power) return out;
  LANES.forEach(l=>POW_DEF.forEach(([k])=>{
    arr(t.power[l]&&t.power[l][k]).forEach(id=>out.set(id,k));
  }));
  return out;
}
const foePower=()=>teamPower(foeTeam());
function poolSideP(gm,side){ return gm.log.filter(e=>e.s===side&&e.ph[0]==="p").map(e=>e.id); }
function poolMarks(side){
  const gm=poolCur();
  const own=poolSideP(gm,side), foe=poolSideP(gm,OTHER(side));
  const beats=new Map(), syn=new Map();
  foe.forEach(id=>{                     /* hero yang ngalahin pick lawan */
    const e=byId.get(id); if(!e) return;
    arr(e.weak).forEach(c=>beats.set(c,(beats.get(c)||0)+1));
  });
  own.forEach(id=>{                     /* hero yang nyambung sama pick kita */
    const o=byId.get(id); if(!o) return;
    arr(o.combo).forEach(c=>syn.set(c,(syn.get(c)||0)+1));
  });
  return {beats:beats,syn:syn};
}
function poolWhy(x,side){
  const gm=poolCur(), bits=[];
  if(x.c){
    const foe=poolSideP(gm,OTHER(side))
      .filter(id=>arr((byId.get(id)||{}).weak).includes(x.h.id))
      .map(id=>(byId.get(id)||{}).name).filter(Boolean);
    bits.push("ngalahin "+foe.join(", "));
  }
  if(x.k){
    const own=poolSideP(gm,side)
      .filter(id=>arr((byId.get(id)||{}).combo).includes(x.h.id))
      .map(id=>(byId.get(id)||{}).name).filter(Boolean);
    bits.push("combo sama "+own.join(", "));
  }
  if(!bits.length&&x.p) bits.push("hero prioritas");
  return bits.join(" · ");
}
/* ---- simulasi draft ----
   Papan draft beneran, dibaca langsung dari log lembar di atas. Sengaja
   nggak ngidupin lagi mesin seri Scrim yang lama (format, mode, tombol
   mulai) — state-nya udah dipegang lembar pool, dua sumber kebenaran buat
   hal yang sama itu yang dulu bikin ribet.

   Strip lane di bawah tiap sisi itu tambahan: satu-satunya pertanyaan yang
   nggak kejawab dari deretan portrait adalah "posisi apa yang belum keisi",
   dan laneAssign udah bisa jawab itu. */
const SIM_SIDES=[["mine"],["theirs"]];
function simSlot(h,big,lane){
  const d=document.createElement("div");
  d.className="dslot"+(big?" big":"")+(h?" on":"");
  if(h){
    const ph=portrait(h); ph.className="ph"; d.appendChild(ph);
    if(big){
      const n=document.createElement("span"); n.className="dnm"; n.textContent=h.name;
      d.appendChild(n);
    }
    d.title=h.name+(lane?" — "+LN[lane]:"");
  }else if(big){
    const n=document.createElement("span"); n.className="dnm dim"; n.textContent="—";
    d.appendChild(n);
  }
  return d;
}
function poolSim(){
  const box=$("poolSim"); box.textContent="";
  const gm=poolCur(), k=poolStep(gm), fin=poolDone(gm), ph=fin?null:poolPhAt(k);
  $("simPhase").textContent="Game "+(poolSheet.g+1)+" · "
    +(fin?(gm.win?SIDE_NAME(gm.win)+" menang":"komplit"):ph.n);
  $("simPhase").className="simphase"+(fin?"":" "+(ph.p==="ban"?"p-isban":"p-ispick"));

  SIM_SIDES.forEach(([side])=>{
    const slot=poolSlot(gm,side);
    const col=document.createElement("section");
    col.className="dside "+(slot===0?"b":"r"); col.style.order=slot;
    const hd=document.createElement("div"); hd.className="dhd";
    const t=document.createElement("b"); t.textContent=SIDE_NAME(side);
    const f=poolFirst(gm);
    if(f===side){ const fp=document.createElement("span"); fp.className="dfp";
      fp.textContent="FIRST PICK"; hd.appendChild(t); hd.appendChild(fp); }
    else hd.appendChild(t);
    const picks=gm.log.filter(e=>e.s===side&&e.ph[0]==="p").map(e=>e.id);
    const bans=gm.log.filter(e=>e.s===side&&e.ph[0]==="b").map(e=>e.id);
    const cnt=document.createElement("span"); cnt.className="dcnt";
    cnt.textContent=picks.length+"/5 pick · "+bans.length+"/4 ban";
    hd.appendChild(cnt); col.appendChild(hd);

    const brow=document.createElement("div"); brow.className="drow p-bans";
    const bl=document.createElement("span"); bl.className="dlab"; bl.textContent="BAN";
    const bw=document.createElement("div"); bw.className="dslots";
    for(let i=0;i<4;i++) bw.appendChild(simSlot(byId.get(bans[i])||null,false));
    brow.append(bl,bw); col.appendChild(brow);

    const lanes=laneAssign(picks.map(id=>byId.get(id)));
    const byHero=new Map(); lanes.forEach((h,l)=>byHero.set(h.id,l));
    /* pick ditumpuk vertikal, bukan berjejer — ini yang bikin papannya
       kebaca kayak draft beneran, dan ngasih ruang buat nama sama lane
       tanpa nimpa portretnya */
    const prow=document.createElement("div"); prow.className="drow stack";
    const pl=document.createElement("span"); pl.className="dlab"; pl.textContent="PICK";
    const pw=document.createElement("div"); pw.className="dpicks";
    for(let i=0;i<5;i++){
      const h=byId.get(picks[i])||null;
      const r=document.createElement("div"); r.className="dpick"+(h?" on":"");
      const n=document.createElement("span"); n.className="dnum"; n.textContent=i+1;
      r.appendChild(n);
      const av=document.createElement("div"); av.className="dav";
      if(h){ const ph=portrait(h); ph.className="ph"; av.appendChild(ph); }
      r.appendChild(av);
      const tx=document.createElement("span"); tx.className="dtx";
      const nm=document.createElement("b"); nm.textContent=h?h.name:"belum kepick";
      if(!h) nm.className="dim";
      const ln=document.createElement("span"); ln.className="dln";
      const l=h?byHero.get(h.id):null;
      ln.textContent=h?(l?LN[l]:"lane bentrok"):"";
      if(h&&!l) ln.classList.add("warn");
      tx.append(nm,ln); r.appendChild(tx);
      if(h) r.title=h.name+(l?" — "+LN[l]:" — lane-nya bentrok sama pick lain");
      pw.appendChild(r);
    }
    prow.append(pl,pw); col.appendChild(prow);

    const lrow=document.createElement("div"); lrow.className="drow";
    const ll=document.createElement("span"); ll.className="dlab"; ll.textContent="LANE";
    const lw=document.createElement("div"); lw.className="dlanes";
    LANES.forEach(l=>{
      const c=document.createElement("span");
      const got=lanes.get(l);
      c.className="dlane"+(got?" on":"");
      c.textContent=LN[l];
      c.title=got?LN[l]+": "+got.name:LN[l]+" belum keisi";
      lw.appendChild(c);
    });
    lrow.append(ll,lw); col.appendChild(lrow);
    box.appendChild(col);
  });
}

/* ---- riwayat ---- */
function poolHist(){
  const box=$("poolHist"); box.textContent="";
  poolSheet.games.forEach((gm,gi)=>{
    const c=document.createElement("div");
    c.className="hgame"+(gi===poolSheet.g?" on":"")+(gm.win?" p-win-"+gm.win:"");
    const hd=document.createElement("div"); hd.className="hgh";
    const t=document.createElement("b"); t.textContent="Game "+(gi+1);
    const r=document.createElement("span"); r.className="hres";
    r.textContent=gm.win?(gm.win==="mine"?"Menang":"Kalah"):(poolDone(gm)?"—":"jalan");
    const fp=document.createElement("span"); fp.className="hfp";
    const f=poolFirst(gm);
    fp.textContent=f?"FP: "+SIDE_NAME(f):"";
    const bb=document.createElement("button"); bb.type="button"; bb.className="hboard";
    bb.textContent="▦"; bb.title="Buka papan buat game ini";
    bb.onclick=e=>{ e.stopPropagation(); openGameBoard(gi); };
    hd.append(t,r,fp,bb); c.appendChild(hd);

    poolOrder(gm).forEach((side,slot)=>{
      const row=document.createElement("div"); row.className="hside "+(slot===0?"b":"r");
      const lab=document.createElement("span"); lab.className="hlab";
      lab.textContent=SIDE_NAME(side);
      const pk=document.createElement("div"); pk.className="hicons";
      gm.log.forEach(e=>{
        if(e.s!==side) return;
        const h=byId.get(e.id); if(!h) return;
        const d=portrait(h); d.className="ph hi"+(e.ph[0]==="b"?" p-hban":"");
        d.title=h.name+(e.ph[0]==="b"?" (ban)":"");
        pk.appendChild(d);
      });
      row.append(lab,pk); c.appendChild(row);
    });

    if(poolDone(gm)&&!gm.win){
      const ask=document.createElement("div"); ask.className="hask";
      const q=document.createElement("span"); q.textContent="Siapa yang menang?";
      const a=document.createElement("button"); a.type="button"; a.className="pill sm"; a.textContent=US;
      const b2=document.createElement("button"); b2.type="button"; b2.className="pill sm"; b2.textContent=THEM();
      a.onclick=()=>poolWin(gi,"mine"); b2.onclick=()=>poolWin(gi,"theirs");
      ask.append(q,a,b2); c.appendChild(ask);
    }
    if(gi!==poolSheet.g){
      c.onclick=e=>{ if(e.target.closest("button")) return;
        poolSheet.g=gi; poolPaint(); poolSave(); };
    }
    box.appendChild(c);
  });
  const gm=poolCur();
  $("poolNext").hidden=!(poolDone(gm)&&gm.win&&poolSheet.g===poolSheet.games.length-1);
}
/* ---- papan per game ----
   Tiap game di riwayat punya papannya sendiri, dan hero yang kedraft
   langsung ketaruh di situ — nggak usah dimasukin satu-satu lagi.

   ID papannya diturunin dari id lembar + nomor game, jadi mbuka game yang
   sama dua kali itu papan yang sama, bukan papan baru. Tanpa itu tiap klik
   bikin papan kosong dan coretan evaluasi kemarin ketinggalan di papan yang
   nggak ketemu lagi.

   Hero ditaruh cuma kalau belum ada di papan itu. Jadi kalau papannya dibuka
   pas pick baru tiga, terus balik lagi setelah lima, dua yang baru nyusul —
   dan yang udah digeser-geser nggak balik ke tempat semula. */
const gameBoardId=(sid,gi)=>"pb_"+sid+"_g"+(gi+1);
function gameBoardName(gi){
  const vs=(poolSheet&&poolSheet.vs&&poolSheet.vs.trim())||"Tanpa lawan";
  return vs+" G"+(gi+1);
}
function openGameBoard(gi){
  const gm=poolSheet.games[gi]; if(!gm) return;
  const bid=gameBoardId(poolSheet.id,gi);
  let b=boards.find(x=>x.id===bid);
  if(!b){
    b={id:bid,name:gameBoardName(gi),bg:null,ar:MAP_AR,at:Date.now(),
       steps:[blankStep()],step:0};
    bindStep(b); boards.unshift(b);
  }
  b.name=gameBoardName(gi);
  curBoard=b; bindStep(b);

  /* taruh yang belum ada; sisi kita biru, lawan merah */
  const here=new Set(arr(b.tokens).map(t=>t.id));
  const put=(ids,side,y)=>{
    const miss=ids.filter(id=>!here.has(id));
    ids.forEach((id,i)=>{
      if(!miss.includes(id)) return;
      const n=ids.length||1;
      b.tokens.push({id:id,u:uid(),s:side,k:1,
        x:0.5+(i-(n-1)/2)*0.135, y:y});
      here.add(id);
    });
  };
  put(poolSideP(gm,"mine"),"b",0.86);
  put(poolSideP(gm,"theirs"),"r",0.14);

  saveBoard(true);
  setView("board");
  renderBGrid(); renderBoardSel(); renderWhiteboard();
  toast(b.name+" kebuka — hero draft-nya udah ketaruh.");
}

function poolWin(gi,who){
  poolSheet.games[gi].win=who;
  poolPaint(); poolSave(true);
  toast("Game "+(gi+1)+": "+SIDE_NAME(who)+" menang.");
}
function poolNextGame(){
  poolSheet.games.push(poolGame());
  poolSheet.g=poolSheet.games.length-1;
  poolPaint(); poolSave(true);
  toast("Game "+poolSheet.games.length+" dimulai. Ban balik normal, pick tetep kekunci.");
}
function poolUndo(){
  const gm=poolCur();
  if(gm.win){ gm.win=null; poolPaint(); poolSave(); return; }
  if(gm.log.length){ gm.log.pop(); if(!gm.log.length) gm.first=null;
    poolPaint(); poolSave(); return; }
  /* game kosong: buang, balik ke game sebelumnya */
  if(poolSheet.g>0&&poolSheet.games.length>1){
    poolSheet.games.pop(); poolSheet.g=poolSheet.games.length-1;
    poolCur().win=null; poolPaint(); poolSave();
  }
}
function poolClick(col,id){
  const gm=poolCur(), k=poolStep(gm);
  if(k>=SEQ.length) return;
  if(!gm.first){ toast("Pilih dulu Dominator first pick apa second."); return; }
  const side=poolSideAt(gm,k), ph=poolPhAt(k);
  if(poolTaken(gm).has(id)) return;
  /* GBP cuma ngalangin PICK. Hero yang tim ini udah pake di game sebelumnya
     masih boleh diban — malah justru itu yang perlu, soalnya buat lawan dia
     masih kebuka. Syarat ini harus sama persis sama yang di poolPaint;
     kalau beda, petaknya kelihatan keklik tapi kliknya nggak ngapa-ngapain. */
  if(ph.p==="pick"&&poolPicks(side).has(id)) return;
  gm.log.push({s:side,ph:ph.k,id:id});
  poolPaint(); poolSave();
}

/* ---- muat ----
   Dua tahap, dan urutannya penting. Yang lokal dibaca SEBELUM layar digambar,
   jadi habis refresh lembarnya langsung ada — nggak kedip kosong dulu
   nungguin jaringan. Yang dari server nyusul dan cuma dipakai kalau memang
   lebih baru DAN user belum nyentuh apa-apa. */
function poolLoadLocal(){
  let v=null;
  try{ const r=localStorage.getItem("hokdraft.pool"); if(r) v=JSON.parse(r); }catch(e){}
  poolSheet=poolFix(v);
}
async function poolSyncRemote(){
  if(!poolSheet) return;
  const id=poolSheet.id;
  try{
    const d=await store.doc("pool/"+id).get();
    const data=d&&(d.data!==undefined?d.data:d);
    if(!data||typeof data!=="object") return;
    const f=poolFix(data);
    if(f.id!==id||poolTouched||(f.at||0)<=(poolSheet.at||0)) return;
    poolSheet=f; poolIndexPut(f);
    if(view==="pool") poolRender();
  }catch(e){}
}
function poolRender(){
  if(!poolSheet) poolSheet=poolBlank();
  if(document.activeElement!==$("poolVs")) $("poolVs").value=poolSheet.vs;
  $("poolDate").value=poolSheet.date;
  const dl=$("poolTeams"); dl.textContent="";
  teams.forEach(t=>{ const o=document.createElement("option"); o.value=t.name; dl.appendChild(o); });
  if(!$("poolBoard").children.length) poolBuild();
  poolPaint();
}
async function poolSheets(){
  const m=new Map();
  poolIndex().forEach(v=>{ const f=poolFix(v); m.set(f.id,f); });
  let off=true;
  try{
    const rows=await store.collection("pool").get();
    off=false;
    (rows||[]).forEach(e=>{
      const v=mutable(e&&(e.data!==undefined?e.data:e));
      if(v&&!v.id&&e&&e.id) v.id=e.id;
      const f=poolFix(v), cur=m.get(f.id);
      if(!cur||(f.at||0)>=(cur.at||0)) m.set(f.id,f);   /* yang terbaru menang */
    });
  }catch(e){}
  const out=[...m.values()].sort((a,b)=>b.at-a.at);
  out.offline=off;
  return out;
}
async function poolShowList(){
  const box=$("poolList");
  poolListOpen=!poolListOpen;
  box.hidden=!poolListOpen;
  $("poolOpen").classList.toggle("on",poolListOpen);
  if(!poolListOpen) return;
  box.textContent="Ngambil…";
  const all=await poolSheets();
  box.textContent="";
  if(all.offline){
    const w=document.createElement("p"); w.className="poolwarn";
    w.textContent="Server nggak kejangkau — ini lembar yang kesimpen di laptop ini aja.";
    box.appendChild(w);
  }
  if(!all.length){ box.appendChild(document.createTextNode("Belum ada lembar tersimpan.")); return; }
  all.forEach(s=>{
    const b=document.createElement("button"); b.type="button"; b.className="poolitem";
    if(s.id===poolSheet.id) b.classList.add("on");
    let m=0,t=0; s.games.forEach(g=>{ if(g.win==="mine")m++; else if(g.win==="theirs")t++; });
    const t1=document.createElement("b"); t1.textContent=s.vs||"Tanpa nama lawan";
    const d=document.createElement("span"); d.className="pd"; d.textContent=s.date;
    const n=document.createElement("span"); n.className="pc";
    n.textContent=s.games.length+" game · "+m+"–"+t;
    b.append(t1,d,n);
    b.onclick=()=>{ poolSheet=s; poolTouched=true; poolRender(); poolShowList();
                    toast("Lembar "+(s.vs||s.date)+" kebuka."); };
    box.appendChild(b);
  });
}

$("poolBoard").addEventListener("click",e=>{
  const b=e.target.closest(".pt"); if(!b||b.disabled) return;
  poolClick(b.dataset.side,b.dataset.id);
});
$("poolVs").oninput=e=>{ poolSheet.vs=e.target.value; poolPaint(); poolSave(); };
$("poolDate").onchange=e=>{ poolSheet.date=e.target.value; poolSave(); };
$("poolUndo").onclick=poolUndo;
$("poolNext").onclick=poolNextGame;
$("poolNew").onclick=()=>{
  poolSheet=poolBlank(); poolRender(); poolSave(true);
  toast("Lembar baru. Yang lama tetep kesimpen.");
};
$("poolOpen").onclick=poolShowList;
let poolArm=0;
$("poolClear").onclick=()=>{
  if(Date.now()>poolArm){ poolArm=Date.now()+3000; $("poolClear").textContent="Yakin? Klik lagi"; return; }
  poolArm=0; $("poolClear").textContent="Kosongin";
  poolSheet.g=0; poolSheet.games=[poolGame()];
  poolPaint(); poolSave(); toast("Semua game dikosongin.");
};

/* ---- boot ---- */
try{ const t=localStorage.getItem("hokdraft.theme"); if(t) document.documentElement.setAttribute("data-theme",t); }catch(e){}
syncThemeLabel();
initStore();
{ const b=$("storeBadge"); if(b){ b.textContent=storeNote; b.className="saved "+(storeKind==="supabase"?"":"warnstore"); } }
const cached=lsLoad();
buildRoster(cached&&cached.ov);
boards=arr(cached&&cached.boards).map(fixBoard).filter(Boolean);
teams=arr(cached&&cached.teams).map(fixTeam).filter(Boolean);
if(!boards.length) boards=[freshBoard("Papan 1")];
let lastB=null; try{ lastB=localStorage.getItem("hokdraft.board"); }catch(e){}
curBoard=boards.find(b=>b.id===lastB)||boards[0];
const restored=cached&&migrate(cached.S);
S=restored||freshSeries("bo5");
if(!S.draft||!Array.isArray(S.draft.slots)||S.draft.slots.length!==SEQ.length) S.draft=freshDraft("t1");
if(!S.draft.blueTeam) S.draft.blueTeam="t1";
if(S.mode!=="arsip") S.mode="bp";
if(S.autoSwap===undefined) S.autoSwap=true;
renderTeamList();
if(cached&&cached.S&&!restored) setTimeout(()=>toast("Model tim diperbarui — seri direset sekali."),400);
verStart();
poolLoadLocal();
const h0=location.hash.replace("#","");
setView(h0);

(async()=>{
  try{
    initStore();
    await primeImages();
    /* The hero id lives in the row path, not inside the document — the store
       hands it back as `id`. Reading the document alone loses it, and losing
       it means every edit (gambar, prioritas, relasi) silently disappears on
       any device whose localStorage cache is empty. */
    const ov={};
    try{
      const rows=await store.collection("heroes").get();
      (rows||[]).forEach(e=>{
        const id=e&&(e.id||(e.data&&e.data.id));
        const data=e&&(e.data!==undefined?e.data:e);
        if(id&&data) ov[id]=mutable(data);
      });
    }catch(e){}
    /* anything the user already changed this session wins over the stored copy */
    if(Object.keys(ov).length){ buildRoster(Object.assign({},ov,overridesOut())); gridBuilt=false; relGridBuilt=false; bGridBuilt=false; }

    /* boards dan teams nyimpen id-nya sendiri di dalam dokumen; kalau nggak
       ada, pakai id dari path biar barisnya nggak kebuang */
    const grab=async(coll)=>{
      try{
        const rows=await store.collection(coll).get();
        return (rows||[]).map(e=>{
          const v=mutable(e&&(e.data!==undefined?e.data:e));
          if(v&&!v.id&&e&&e.id) v.id=e.id;
          return v;
        }).filter(Boolean);
      }catch(e){}
      return [];
    };
    const [sb,st]=await Promise.all([grab("boards"),grab("teams")]);
    if(sb.length){
      const have=new Set(boards.map(b=>b.id));
      sb.forEach(b=>{ const f=fixBoard(b); if(f&&!have.has(f.id)) boards.push(f); });
      boards=boards.filter(b=>b&&b.id&&(b.strokes||b.tokens||b.bg||sb.some(x=>x.id===b.id)));
      if(!boards.length) boards=[freshBoard("Papan 1")];
      boards.sort((a,b)=>(a.at||0)-(b.at||0));
      if(!boards.find(b=>b.id===(curBoard&&curBoard.id))) curBoard=boards[0];
    }
    if(st.length){
      const have=new Set(teams.map(t=>t.id));
      st.forEach(t=>{ const f=fixTeam(t); if(f&&!have.has(f.id)) teams.push(f); });
      teams.sort((a,b)=>(a.at||0)-(b.at||0));
    }
    poolSyncRemote();
    renderTeamList();
    if(!dirty){
      try{
        const doc=await store.doc("state/series").get();
        const data=migrate(mutable(doc&&(doc.data?doc.data():doc)));
        if(data&&data.draft&&Array.isArray(data.draft.slots)&&data.draft.slots.length===SEQ.length&&data.draft.blueTeam) S=data;
      }catch(e){}
    }
    render();
  }catch(e){}
})();
