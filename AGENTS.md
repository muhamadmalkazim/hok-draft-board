# AGENTS.md — HOK Draft Board

Papan draft Honor of Kings buat **Dominator**, dipakai pelatihnya sendiri pas
scrim jalan. Bukan produk umum: satu tim, satu pemakai, dan keputusan desainnya
sering diambil dari cara dia kerja, bukan dari praktik umum. Kalau ada yang
kelihatan aneh di sini, kemungkinan besar itu disengaja — baca alasannya dulu
sebelum "dirapikan".

Bahasa kode, komentar, commit, dan UI: **Bahasa Indonesia**. Ikutin.

---

## 1. Aturan pertama: JANGAN edit `index.html`

`index.html` di root itu **hasil build**, 600 KB, dan itu yang dilayani ke
browser. Sumbernya ada di `src/`:

```
src/index.html    template (16 KB) — ada <link> dan <script src> yang nanti diganti
src/styles.css
src/config.js     URL + kunci publik Supabase
src/store.js      lapisan Supabase + fallback lokal
src/app.js        SELURUH logika aplikasi (~4.000 baris)
src/map.webp      map paten papan taktik, dibakar jadi data URI
```

`tools/build.py` nyatuin semuanya jadi satu file dan nulis ke `index.html` root.
Ngedit `index.html` langsung = kehapus di build berikutnya, tanpa peringatan.

```bash
cd tools && npm install     # sekali aja: acorn, acorn-walk, eslint-scope
cd .. && python3 tools/build.py
```

Build **nolak** kalau ada gate yang gagal. Itu fitur, bukan gangguan.

---

## 2. Gate build

Tiap gate lahir dari bug yang beneran lolos review. Jangan dimatiin; kalau satu
gate ngeluh, dia hampir selalu bener.

| gate | nangkep | asal usulnya |
|---|---|---|
| `dupcheck.js` | deklarasi tingkat atas dobel | dua `const` nama sama, yang belakangan diem-diem menang |
| `scopecheck.js` | identifier yang nggak nyambung ke deklarasi mana pun | `const ok` di satu fungsi kepanggil dari fungsi lain — satu tab mati separo tanpa ketahuan |
| `idcheck.js` | `$("x")` tanpa `id="x"` di HTML | satu baris begini bikin SELURUH script mati, bukan cuma fiturnya |
| `tdzcheck.js` | `let`/`const` tingkat atas kepake sebelum baris deklarasinya jalan | modul ditempel di bawah blok boot → halaman nongol kosong, nol error di gate lain |
| (di `build.py`) | nilai berbentuk kunci rahasia Supabase di kode klien | lihat bagian Keamanan |
| (di `build.py`) | `id` dobel di HTML | tombol pernah dikasih id yang sama dengan wadah slot; slotnya kejejelan masuk ke dalam tombol |

`tdzcheck` ngecek DUA pola: panggilan fungsi tingkat atas yang nyentuh binding
yang belum ada, DAN rujukan langsung (`OBJ.x = ...` sebelum `const OBJ`). Pola
kedua pernah lolos dan matiin seluruh halaman.

---

## 3. Harness

18 harness Playwright. Semuanya butuh build yang dilayani lewat HTTP.

```bash
./tools/serve.sh        # terminal 1 — port 8731
./tools/run-tests.sh    # terminal 2 — exit 1 kalau ada yang gagal
```

Butuh Playwright + Chromium. Kalau jalurnya beda di mesin lo, ganti baris
import di atas tiap `.mjs` (sekarang nunjuk ke `/opt/npm-tools/...`).

| harness | nutup apa |
|---|---|
| `smoke2` | boot, pindah tab, render dasar |
| `poolseq` | urutan draft 18 langkah, first pick, GBP lintas game |
| `poolsim` | papan simulasi di bawah pool |
| `poolsug` | saran counter/combo — termasuk **arah relasinya**, yang paling gampang kebalik |
| `poolgbp` | hero kena GBP masih bisa diban (bukan dipick) |
| `poolside` | urutan kolom ngikut sisi draft, tanda power dua kolom |
| `poolpow` | papan POWER/GREAT/TRASH + tandanya di draft |
| `poolv3` | dropdown tab, map paten, papan per game |
| `tierdrag2` | seret tier list |
| `advboard`, `toktest`, `multisel`, `arrowtest`, `fstest`, `shapetest` | papan taktik: token, pilih banyak, panah, fullscreen, bentuk |
| `heroui`, `hlinetest` | tata letak tab Hero |
| `cssclash` | **tabrakan nama class** — baca bagian 5 |

Kalau satu harness nagih perilaku yang emang sengaja diganti, **ubah
harness-nya dan tulis alasannya**. Harness yang bohong lebih bahaya daripada
nggak ada harness.

---

## 4. Keamanan — ini batasan keras

- Yang boleh ada di kode klien cuma **anon / publishable key** Supabase.
- **Jangan pernah** minta, nerima, atau nyimpen `service_role`, `sb_secret_*`,
  atau Database Password. `build.py` nolak build kalau nemu nilai berbentuk
  gitu, dan itu sengaja.
- Situsnya publik. Pemiliknya udah tau dan nerima bahwa siapa pun yang punya
  link bisa baca-tulis datanya. Jangan "benerin" ini jadi auth tanpa diminta.
- Akses GitHub buat proyek ini dibatasi ke **satu repo**:
  `muhamadmalkazim/hok-draft-board`. Jangan narik repo lain.

---

## 5. Pelajaran mahal — jangan diulang

**Tabrakan nama class — udah kejadian LIMA kali** (`.tk`, `.gpick`, `.hrow`,
`.px`, `.ban`). Komponen baru pakai nama class pendek yang udah dipakai
komponen lama, terus diam-diam kewarisan ukurannya. Yang terakhir bikin badge
fase kepotong jadi bunder 36×36.
→ Modul Draft Pool semua state-nya diawali `p-`. Jalanin `cssclash` abis nambah
class baru.

**`zoom` bukan `transform`.** Seluruh UI jalan di `zoom: var(--ui, 0.67)`.
- `getBoundingClientRect()` **ikut** zoom → `(clientX-rect.left)/rect.width` aman.
- Elemen `position:fixed` yang diposisikan dari `clientX` **harus** dibagi zoom.
- `vh`/`vw` **nggak** ikut zoom. `100vh` di dalamnya cuma kebaca 67% tinggi
  layar. Bagi `var(--ui)` dulu.

**Jangan render ulang di tengah seretan.** Elemen yang baru dikasih pointer
capture ikut keapus dan seretannya putus. Ubah class di tempat.

**`e.target` waktu pointer di-capture** nunjuk ke elemen yang nangkep, bukan
yang di bawah kursor. Pakai `document.elementFromPoint`.

**Syarat yang sama harus ditulis di dua tempat** — `poolPaint` (petaknya keklik
apa nggak) dan `poolClick` (kliknya diterima apa nggak). Kalau beda: petaknya
kelihatan keklik tapi kliknya nggak ngapa-ngapain, dan draftnya macet tanpa
ngasih tau kenapa. Udah kejadian dua kali.

**`aspect-ratio` + `max-height` berantem.** Batesin lebarnya, bukan tingginya.

**Chrome maksa elemen fullscreen ngisi layar.** Fullscreen-in panggung di
sekitar papannya, terus ukur papannya lewat JS.

**Jangan patok tinggi pakai angka mati.** Tiap nambah tombol, toolbar-nya wrap
dan angkanya meleset. Ukur posisinya.

---

## 6. Bentuk data

Supabase: satu tabel `docs(path text primary key, data jsonb)` + bucket `hok`.
Skemanya di `supabase.sql`.

```js
// pool/<id> — satu lembar = satu seri scrim
{ id, at, date, vs:"NAMA LAWAN", g:0,
  games:[ { first:"mine"|"theirs"|null,          // null = belum ditanya
            log:[ {s:"mine"|"theirs", ph:"b1"|"p1"|"b2"|"p2", id:heroId} ],
            win:"mine"|"theirs"|null } ] }

// teams/<id>
{ id, name, logo, players:[{name, role}],
  power:{ <lane>:{ power:[heroId], great:[heroId], trash:[heroId] } },
  history:[...] }                                 // dipakai scouting

// boards/<id> — papan taktik; "pb_<sheetId>_g<n>" = papan per game
{ id, name, ar, step, steps:[{tokens,strokes,arrows,shapes,labels}] }
```

Aturan draft yang dikodekan di `SEQ` (18 langkah): ban 2+2 → pick 3+3 →
ban 2+2 → pick 2+2.
- **Sisi ditentukan urutan, bukan kolom yang diklik.** Pemakainya mencet
  semuanya dari satu kolom biar nggak pusing.
- **Ban**: cuma game itu, nutup hero di DUA sisi.
- **Pick**: nempel sepanjang seri, tapi cuma buat tim yang make (GBP). Di
  dalam satu game, pick juga nutup buat sisi lawan.
- **GBP ngunci pick, BUKAN ban.** Hero yang kita udah pake masih wajib diban.

---

## 7. Deploy

`index.html` hasil build itu satu-satunya yang dilayani. `netlify.toml` dan
`wrangler.toml` ada dua-duanya. Alur commit:

```bash
python3 tools/build.py      # src/ -> index.html
./tools/run-tests.sh        # harus ijo
git add -A && git commit    # src/ DAN index.html ikut
```

Commit `index.html` hasil build itu disengaja — nggak ada langkah build di
hosting-nya.

---

## 8. `attic/`

Salinan lengkap tab Scrim & Simulasi yang dicabut 30 Nov 2026 (commit
`b4585bb`), plus `attic/README.md` yang nerangin mesin yang paling mahal
dibangun ulang: scouting, room dua pemain, GBP, arah saran. Kalau butuh salah
satunya lagi, **salin dari situ, jangan tulis ulang**.
