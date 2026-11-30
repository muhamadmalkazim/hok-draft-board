# Gate build

`build.py` nyatuin `styles.css` + `config.js` + `store.js` + `app.js` ke dalam
`index.html` jadi satu file. Jalanin dari mana aja:

```bash
python3 tools/build.py        # hasilnya ke standalone/hok-draft.html
```

Tiap gate di sini lahir dari bug yang beneran lolos review:

| gate | yang ditangkep | asal usulnya |
|---|---|---|
| `dupcheck.js` | deklarasi tingkat atas dobel | dua `const` nama sama, yang belakangan diem-diem menang |
| `scopecheck.js` | identifier yang nggak nyambung ke deklarasi mana pun | `const ok` di `glowMaps()` kepanggil dari `simGlow()` — grid Simulasi mati separo |
| `idcheck.js` | `$("x")` tanpa `id="x"` di HTML | satu baris kayak gini bikin SELURUH script mati, bukan cuma fiturnya |
| `tdzcheck.js` | `let`/`const` tingkat atas kepake sebelum baris deklarasinya jalan | modul Draft Pool ditempel di bawah blok boot; `setView()` manggil `poolRender()` yang nyentuh `poolSheet` yang belum ada → halaman kosong |

`build.py` sendiri juga nolak build kalau ada nilai yang bentuknya kunci
rahasia Supabase (`sb_secret_*` atau JWT `service_role`) nyangkut di kode
klien, dan kalau ada `id` dobel di HTML.

## Harness yang butuh browser

`tools/cssclash.mjs` bukan gate build — dia butuh halaman yang beneran
kerender, jadi dijalanin kepisah:

```bash
node tools/cssclash.mjs        # perlu preview server di :8731
```

Dia keliling semua tab dan nyari elemen yang kena ukuran/posisi dari LEBIH
DARI SATU rule `.x{}` polos. Itu pola tabrakan nama class yang udah kejadian
**lima kali** di project ini: `.tk`, `.gpick`, `.hrow`, `.px`, dan terakhir
`.ban` — slot draft lama punya `.ban{width:36px;height:36px}`, dan waktu
modul Draft Pool pake `ban` sebagai nama state, badge fase-nya kepotong jadi
bunder. Makanya semua state di modul pool sekarang diawali `p-`.

Dicek di DOM beneran, bukan dari teks CSS, jadi nggak ada tebak-tebakan soal
selector mana yang kena siapa.

---

`tdzcheck.js` sengaja NGGAK ngitung badan `setTimeout`, `addEventListener`,
`.then()` dan semua function expression yang cuma disimpen — itu jalannya
nanti, waktu semua deklarasi udah kelewat, dan itu pola yang dipake
di mana-mana di app ini.
