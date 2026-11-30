/* Tiap $("x") harus punya elemen id="x" di HTML.

   Ini kelas bug yang paling sering kejadian waktu ngerombak UI: markup-nya
   dicabut, wiring-nya ketinggalan, dan halamannya mati total di baris
   pertama yang kena — bukan cuma fitur itu yang rusak, SEMUA script
   setelahnya nggak kejalan. Gampang kelewat karena diem-diem. */
const path=require("path");
/* node_modules bisa ada di sebelah gate ini (repo) atau di cwd (scratchpad) */
for(const d of [__dirname, path.join(__dirname,".."), process.cwd()]){
  const p=path.join(d,"node_modules");
  try{ if(require("fs").existsSync(p)&&!module.paths.includes(p)) module.paths.unshift(p); }catch(e){}
}
const fs=require("fs");
const src=fs.readFileSync(process.argv[2],"utf8");
const ids=new Set([...src.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
const js=[...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join("\n");
/* yang dicek cuma $("literal") — yang dinamis nggak bisa diperiksa statis */
const used=[...js.matchAll(/\$\(\s*"([A-Za-z][\w-]*)"\s*\)/g)].map(m=>m[1]);
const miss=new Map();
used.forEach(u=>{ if(!ids.has(u)&&!miss.has(u)) miss.set(u,
  (js.slice(0,js.indexOf('$("'+u+'")')).split("\n").length)); });
if(miss.size){
  console.log("ID DIPANGGIL TAPI NGGAK ADA DI HTML:");
  [...miss].sort((a,b)=>a[1]-b[1]).forEach(([n,l])=>console.log("  baris",l,"->",n));
  process.exit(1);
}
console.log("id check: semua $(\"...\") ketemu elemennya");
