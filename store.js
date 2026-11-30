/* ──────────────────────────────────────────────────────────────
   Storage layer for HOK Draft Board (standalone).

   Two backends behind one interface shaped like the original
   claude.ai db capability, so the app code barely changed:

     store.doc(path).get() / .set(obj) / .delete()
     store.collection(path).get()        -> [{ id, data }]

   The id is the part of the path after the prefix ("heroes/fanny" -> "fanny").
   It has to travel with the row: a hero document stores no id of its own, so
   a collection read that returned bare documents left the caller with no way
   to tell which hero each one belonged to.
     assets.upload(blob)                 -> { id }
     imgSrc(key)                         -> usable <img> src

   Backend A (default): IndexedDB in the browser. Zero setup.
   Backend B: Supabase, switched on by filling in config.js.
   ────────────────────────────────────────────────────────────── */
"use strict";

const IDB_NAME = "hokdraft";
const IDB_VER = 1;
const DOCS = "docs";
const BLOBS = "blobs";

let _idb = null;
function idb() {
  if (_idb) return _idb;
  _idb = new Promise((res, rej) => {
    const r = indexedDB.open(IDB_NAME, IDB_VER);
    r.onupgradeneeded = () => {
      const d = r.result;
      if (!d.objectStoreNames.contains(DOCS)) d.createObjectStore(DOCS);
      if (!d.objectStoreNames.contains(BLOBS)) d.createObjectStore(BLOBS);
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return _idb;
}
function tx(storeName, mode, fn) {
  return idb().then(d => new Promise((res, rej) => {
    const t = d.transaction(storeName, mode);
    const s = t.objectStore(storeName);
    let out;
    try { out = fn(s); } catch (e) { rej(e); return; }
    t.oncomplete = () => res(out && out.result !== undefined ? out.result : out);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error);
  }));
}
const idbGet = (store, k) => tx(store, "readonly", s => s.get(k));
const idbSet = (store, k, v) => tx(store, "readwrite", s => s.put(v, k));
const idbDel = (store, k) => tx(store, "readwrite", s => s.delete(k));
const idbKeys = store => tx(store, "readonly", s => s.getAllKeys());
const idbAll = store => tx(store, "readonly", s => s.getAll());

/* ---------- object-URL cache so render paths stay synchronous ---------- */
const urlCache = new Map();
function imgSrc(key) {
  if (!key) return null;
  if (urlCache.has(key)) return urlCache.get(key);
  /* not a stored blob: treat it as a path to a file shipped with the site */
  return key;
}
async function primeImages() {
  try {
    const keys = await idbKeys(BLOBS);
    const vals = await idbAll(BLOBS);
    keys.forEach((k, i) => {
      const b = vals[i];
      if (b instanceof Blob) {
        const old = urlCache.get(k);
        if (old) URL.revokeObjectURL(old);
        urlCache.set(k, URL.createObjectURL(b));
      }
    });
  } catch (e) { console.warn("gagal menyiapkan gambar", e); }
}
async function putImage(key, blob) {
  await idbSet(BLOBS, key, blob);
  const old = urlCache.get(key);
  if (old) URL.revokeObjectURL(old);
  urlCache.set(key, URL.createObjectURL(blob));
}
async function getImageBlob(key) {
  if (!key) return null;
  const b = await idbGet(BLOBS, key);
  if (b instanceof Blob) return b;
  /* fall back to a file shipped alongside the site */
  try { const r = await fetch(key); if (r.ok) return await r.blob(); } catch (e) {}
  return null;
}

/* ---------- Backend A: IndexedDB ---------- */
const localStore = {
  kind: "lokal",
  doc(path) {
    return {
      get: () => idbGet(DOCS, path),
      set: v => idbSet(DOCS, path, JSON.parse(JSON.stringify(v))),
      delete: () => idbDel(DOCS, path)
    };
  },
  collection(path) {
    const pre = path.endsWith("/") ? path : path + "/";
    return {
      get: async () => {
        const keys = await idbKeys(DOCS);
        const vals = await idbAll(DOCS);
        const out = [];
        keys.forEach((k, i) => {
          const s = String(k);
          if (s.startsWith(pre)) out.push({ id: s.slice(pre.length), data: vals[i] });
        });
        return out;
      }
    };
  }
};
const localAssets = {
  upload: async blob => {
    const id = "a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    await putImage(id, blob);
    return { id };
  }
};

/* ---------- Backend B: Supabase ---------- */
/* Table expected (see supabase.sql):
     create table docs (path text primary key, data jsonb, updated_at timestamptz);
   Storage bucket expected: "hok" (public read). */
/* Supabase accepts both the legacy anon JWT and the newer sb_publishable_ key;
   both go in `apikey`, and both are accepted as a Bearer token. */
function sbAuth(key, extra) {
  return Object.assign({ apikey: key, Authorization: "Bearer " + key }, extra || {});
}
function supabaseStore(cfg) {
  const base = cfg.url.replace(/\/+$/, "");
  const H = sbAuth(cfg.anonKey, { "Content-Type": "application/json" });
  const rest = base + "/rest/v1/docs";
  return {
    kind: "supabase",
    doc(path) {
      const q = rest + "?path=eq." + encodeURIComponent(path);
      return {
        get: async () => {
          const r = await fetch(q + "&select=data", { headers: H });
          if (!r.ok) throw new Error("get " + r.status);
          const rows = await r.json();
          return rows.length ? rows[0].data : undefined;
        },
        set: async v => {
          const r = await fetch(rest, {
            method: "POST",
            headers: Object.assign({}, H, { Prefer: "resolution=merge-duplicates" }),
            body: JSON.stringify({ path, data: v, updated_at: new Date().toISOString() })
          });
          if (!r.ok) throw new Error("set " + r.status);
        },
        delete: async () => {
          const r = await fetch(q, { method: "DELETE", headers: H });
          if (!r.ok) throw new Error("del " + r.status);
        }
      };
    },
    collection(path) {
      const pre = path.endsWith("/") ? path : path + "/";
      return {
        get: async () => {
          const r = await fetch(rest + "?path=like." + encodeURIComponent(pre + "*") + "&select=path,data", { headers: H });
          if (!r.ok) throw new Error("list " + r.status);
          return (await r.json()).map(x => ({ id: String(x.path).slice(pre.length), data: x.data }));
        }
      };
    }
  };
}
function supabaseAssets(cfg) {
  const base = cfg.url.replace(/\/+$/, "");
  const bucket = cfg.bucket || "hok";
  return {
    upload: async blob => {
      const ext = (blob.type.split("/")[1] || "jpg").replace("jpeg", "jpg");
      const id = "a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8) + "." + ext;
      const r = await fetch(base + "/storage/v1/object/" + bucket + "/" + id, {
        method: "POST",
        headers: sbAuth(cfg.anonKey, { "Content-Type": blob.type || "image/jpeg" }),
        body: blob
      });
      if (!r.ok) throw new Error("upload " + r.status + " " + (await r.text().catch(()=>"")).slice(0,120));
      const url = base + "/storage/v1/object/public/" + bucket + "/" + id;
      urlCache.set(url, url);
      return { id: url };          /* the public URL is the key — imgSrc passes it through */
    }
  };
}

/* ---------- pick a backend ---------- */
let store = localStore;
let assets = localAssets;
let storeKind = "lokal";
let storeNote = "Data kesimpen di browser ini.";

function initStore() {
  const cfg = (typeof HOK_CONFIG !== "undefined") ? HOK_CONFIG : null;
  if (cfg && cfg.supabase && cfg.supabase.url && cfg.supabase.anonKey
      && !/YOUR_|xxxx/i.test(cfg.supabase.url + cfg.supabase.anonKey)) {
    if (/sb_secret_|service_role/.test(cfg.supabase.anonKey)) {
      console.error("Kunci rahasia terpasang di config — hapus, ganti pakai publishable/anon key.");
      storeNote = "Kunci salah — jangan pakai secret key.";
      return storeKind;
    }
    try {
      store = supabaseStore(cfg.supabase);
      assets = supabaseAssets(cfg.supabase);
      storeKind = "supabase";
      storeNote = "Tersinkron lewat Supabase.";
    } catch (e) {
      console.warn("Supabase gagal dipakai, balik ke penyimpanan lokal", e);
    }
  }
  return storeKind;
}

/* ---------- plain-browser file save (no artifact sandbox here) ---------- */
async function saveFile(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
