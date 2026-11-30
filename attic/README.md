# Arsip: tab Scrim & Simulasi

Dicabut dari aplikasi pada 30 Nov 2026 karena UI draft mau dibangun ulang
dari nol. **Tidak ada data yang dihapus** — yang dicabut cuma tampilan dan
kodenya. Isi Supabase (seri, riwayat tim, GBP) masih utuh.

Folder ini isinya salinan **lengkap dan masih jalan** dari sumber terakhir
sebelum dicabut:

| file | isi |
|---|---|
| `app.js` | 4.921 baris — seluruh aplikasi termasuk Scrim + Simulasi |
| `index.html` | markup lengkap, termasuk `#viewDraft` dan `#viewSim` |
| `styles.css` | semua gaya, termasuk yang buat papan draft |

Versi yang sama juga ada di git: commit **`b4585bb`**.

```bash
# lihat versi lengkapnya tanpa ngubah apa-apa
git show b4585bb:index.html > /tmp/lengkap.html

# ambil satu fungsi tertentu
git show b4585bb:index.html | grep -n "function scoutData" -A 30
```

---

## Yang paling mahal dibangun ulang

Urutan ini sengaja dari yang paling makan waktu. Kalau mau dipakai lagi,
salin dari `attic/app.js`, jangan ditulis ulang dari nol.

### 1. Mesin urutan ban/pick (`SEQ`)

```js
const SEQ=[
 {p:"ban",s:"A"},{p:"ban",s:"B"},{p:"ban",s:"A"},{p:"ban",s:"B"},
 {p:"pick",s:"A"},{p:"pick",s:"B"},{p:"pick",s:"B"},{p:"pick",s:"A"},
 {p:"pick",s:"A"},{p:"pick",s:"B"},
 {p:"ban",s:"B"},{p:"ban",s:"A"},{p:"ban",s:"B"},{p:"ban",s:"A"},
 {p:"pick",s:"B"},{p:"pick",s:"A"},{p:"pick",s:"A"},{p:"pick",s:"B"}
];
```

18 langkah. `A` = sisi biru (first pick), `B` = merah. `S.draft.slots`
sejajar dengan `SEQ` — satu slot per langkah.

**`S.draft.step` itu jantungnya.** Hampir semua panel pintar baca
`SEQ[S.draft.step]` buat tau "sekarang fase apa, giliran siapa". Kalau
nanti slot bisa diisi nggak urut, `step` HARUS tetap digeser ke slot kosong
paling awal (`firstEmptyStep()`), bukan dibiarkan. Tanpa itu semua panel
mati diam-diam.

### 2. Scouting lawan (`scoutData`, `scoutMaps`, `scoutTeamOf`)

Baca `teams[].history` → hitung per hero: berapa kali dipakai, berapa menang.
Hero masuk "andalan" kalau **≥4 game DAN winrate ≥60%** (dua-duanya bisa
diatur). Diurutkan berdasar **jumlah menang**, bukan winrate — 6–2 di atas
3–2, karena buktinya lebih banyak.

Yang disaring keluar: hero yang udah kepakai di draft ini, hero yang kena
GBP mereka, dan hero di lane yang udah mereka isi.

### 3. Kesadaran lane (`laneAssign`, `openLanes`, `laneFree`)

Satu hero ngisi SATU lane, bukan semua lane yang dia bisa. Hero yang
pilihan lane-nya paling sedikit dikasih jatah duluan, terus tiap hero
ambil lane pertama di daftarnya yang masih kosong.

Dipakai buat: nyaring saran (jangan nyaranin roam kedua), nyaring scouting,
dan ngeredupin lane yang udah keisi di galeri.

### 4. GBP (global ban pick)

`S.gbp.t1` / `S.gbp.t2` — hero yang udah dipakai tim itu di seri ini nggak
bisa dipakai lagi. Nempel ke **TIM**, bukan ke sisi, karena sisi tukeran
tiap game.

### 5. Saran counter/combo (`glowMaps`, `suggest`)

Arah relasinya: yang diisi user itu "hero ini **lemah lawan** siapa". Jadi
buat nyari counter dari pick musuh X, yang dibaca itu `X.weak`.

Pas **pick**: merah = ngalahin pick musuh, biru = combo sama pick sendiri.
Pas **ban**: kebalik — merah = ngalahin pick kita (ancaman), biru = combo
buat musuh.

### 6. Room dua pemain (`roomPush`, `roomPull`, `roomTick`)

Dokumen `sim/<KODE>` di-poll tiap 1,2 detik; kehadiran lawan di
`sim/<KODE>-g` terpisah. Sinkronnya pakai **writer-id + tanda-tangan isi**,
bukan nomor revisi.

> Nomor revisi yang dinaikkan dua sisi itu tabrakan, dan hasilnya kedua
> sisi kekunci. Ini pernah kejadian dan makan waktu lama buat ketemu.

---

## Bentuk data yang masih ada di Supabase

Jangan diubah kalau nggak perlu — data scrim lama kebaca pakai bentuk ini.

### `state/series` — satu dokumen, seri yang lagi jalan

```js
{
  format:"bo5", game:1, mode:"bp"|"arsip", autoSwap:true,
  sid:"s...", savedAt:null,
  teams:{t1:"NAMA", t2:"NAMA"},
  link:{t1:"<id tim>", t2:"<id tim>"},
  score:{t1:0, t2:0},
  gbp:{t1:[heroId], t2:[heroId]},
  results:[{game:1, win:"t1", ...}],
  draft:{ blueTeam:"t1", started:false, step:0,
          slots:[18 heroId|null], done:false, target:null },
  over:false
}
```

### `teams/<id>` — ini yang dibaca tab Tim dan scouting

```js
{
  id, name, logo, players:[],
  history:[{
    sid, at, vs:"NAMA LAWAN", mode:"bp",
    win:true, score:"2-1",
    games:[{ g:1, side:"blue"|"red", win:true,
             mine:[heroId], theirs:[heroId],
             myBans:[heroId]|null, theirBans:[heroId]|null }]
  }]
}
```

**Penting:** fungsi yang nulis ke sini (`recordWinner`, `archiveSeries`,
`saveSeriesNow`) ikut kecabut. Jadi sampai Scrim yang baru jadi, **nggak
ada scrim baru yang kerekam** — tab Tim tetap nampilin data lama, dan
scouting tetap jalan dari data lama, tapi nggak nambah.

---

## Pelajaran yang jangan diulang

Ini bug yang beneran kejadian dan makan waktu. Kalau UI-nya dibangun ulang,
hal-hal ini gampang muncul lagi.

1. **`id` dobel di HTML.** Tombol pemilih tim pernah dikasih `id="pickB"`,
   sama kayak wadah slot pick — hasilnya slot draft kejejelan ke dalam
   tombol. Gate `idcheck.js` + cek id dobel di `build.py` sekarang nangkep
   ini.

2. **`$("x")` ke elemen yang nggak ada.** Satu baris kayak gini bikin
   SELURUH script setelahnya mati, bukan cuma fitur itu. Gate `idcheck.js`
   dibikin persis buat ini waktu Scrim dicabut.

3. **Variabel kepakai di luar fungsi yang bikin dia.** `const ok` di
   `glowMaps()` kepanggil di `simGlow()` — grid Simulasi mati separo tanpa
   ketahuan. Gate `scopecheck.js` sekarang pakai pohon scope beneran.

4. **Render ulang di tengah seretan.** Ganti pilihan manggil render yang
   ngapus-dan-bikin-ulang elemen; elemen yang baru dikasih pointer capture
   ikut keapus dan seretannya putus. Ubah kelas di tempat, jangan bangun
   ulang.

5. **`e.target` waktu pointer lagi di-capture** nunjuk ke elemen yang
   nangkep, bukan yang di bawah kursor. Pakai `document.elementFromPoint`.

6. **Kartu yang lagi diseret ikut kehitung** waktu nyari posisi jatuh,
   padahal dia dikeluarin dari daftar duluan — indeksnya meleset satu dan
   kelihatan kayak seretannya ditolak.

7. **`vh` dan `vw` nggak ikut `zoom`.** Seluruh UI jalan di `zoom:0.67`;
   `100vh` di dalamnya cuma kebaca 67% dari tinggi layar beneran. Bagi
   `var(--ui)` dulu.

8. **Jangan patok tinggi papan pakai angka mati.** Tiap nambah tombol,
   toolbar wrap dan angkanya meleset. Ukur posisinya.

---

## Cara balikin

```bash
# balikin semuanya persis kayak sebelum dicabut
git checkout b4585bb -- index.html

# atau tarik satu bagian dari salinan di folder ini,
# lalu pasang lagi markup #viewDraft / #viewSim-nya
```

Kalau cuma mau satu fitur (misalnya scouting doang), ambil fungsinya dari
`attic/app.js` plus markup panel yang dipakainya dari `attic/index.html` —
nama id-nya sama persis.
