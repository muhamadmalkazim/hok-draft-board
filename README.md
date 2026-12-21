# HOK Draft Board

Papan draft Honor of Kings buat tim **Dominator** — pelacak draft pool, papan
hero power per tim lawan, papan taktik, dan arsip scrim.

**Mau ngoprek kodenya? Baca [`AGENTS.md`](AGENTS.md) dulu.** Di situ semua
aturan yang nggak kelihatan dari kodenya: kenapa `index.html` nggak boleh
diedit langsung, gate build, harness, dan bug yang udah kejadian berkali-kali.

---

## Bentuknya

Satu file HTML yang dilayani ke browser, dibangun dari sumber di `src/`.

```
src/              sumber: template, css, js, map
index.html        HASIL BUILD — ini yang diupload. Jangan diedit tangan.
tools/            build.py, gate, harness
attic/            tab Scrim & Simulasi yang dicabut, plus catatannya
supabase.sql      dijalankan sekali kalau mau sync antar perangkat
```

## Build

```bash
cd tools && npm install      # sekali aja
cd .. && python3 tools/build.py
```

Build berhenti kalau ada gate yang gagal — itu disengaja.

## Tes

```bash
./tools/serve.sh       # terminal 1
./tools/run-tests.sh   # terminal 2
```

## Upload

Upload `index.html` ke hosting mana pun — Netlify, Cloudflare Pages, cPanel,
GitHub Pages. Nggak ada langkah build di sisi hosting; file itu udah utuh.

Jalan tanpa Supabase (data disimpan di browser). Kalau mau sync antar
perangkat: bikin proyek Supabase, jalanin `supabase.sql`, isi URL + **anon
key** di `src/config.js`, build ulang.

> Anon key artinya siapa pun yang punya link situsnya bisa baca-tulis datanya.
> Itu pilihan yang disengaja buat satu tim. Jangan pernah taruh `service_role`
> atau `sb_secret_*` di sini — build bakal nolak.
