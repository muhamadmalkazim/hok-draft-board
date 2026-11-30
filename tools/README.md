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

`tdzcheck.js` sengaja NGGAK ngitung badan `setTimeout`, `addEventListener`,
`.then()` dan semua function expression yang cuma disimpen — itu jalannya
nanti, waktu semua deklarasi udah kelewat, dan itu pola yang dipake
di mana-mana di app ini.
