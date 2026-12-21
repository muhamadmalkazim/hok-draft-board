#!/usr/bin/env python3
"""Inline styles.css / config.js / store.js / app.js into one hok-draft.html.

The gates below exist because each one caught a real bug that shipped past
review earlier: a duplicate DOM id that silently stole a container, a
variable used outside the function that declared it, and a Supabase secret
key that must never reach client code.
"""
import hashlib, pathlib, re, subprocess, sys

HERE = pathlib.Path(__file__).parent
ROOT = HERE.parent
SRC = ROOT / "src"          # sumber: template + css + js + map
OUT = ROOT / "index.html"   # hasil build — INI yang dilayani ke browser


def die(msg):
    print("BUILD GAGAL:", msg)
    sys.exit(1)


for f in ["index.html", "styles.css", "config.js", "store.js", "app.js"]:
    if not (SRC / f).exists():
        die("file hilang: " + f)

html = (SRC / "index.html").read_text(encoding="utf8")
css = (SRC / "styles.css").read_text(encoding="utf8")
js = "".join((SRC / f).read_text(encoding="utf8")
             for f in ["config.js", "store.js", "app.js"])

# A secret key in client code is readable by anyone with the link. Match on
# key VALUES, not on the words: store.js names these patterns in its own
# guard, and flagging that guard would just teach us to ignore the gate.
import base64, json as _json

def looks_secret(val):
    if re.match(r"^sb_secret_[A-Za-z0-9_\-]{10,}$", val):
        return "sb_secret_ key"
    if val.count(".") == 2 and len(val) > 60:          # JWT
        body = val.split(".")[1]
        try:
            pad = body + "=" * (-len(body) % 4)
            claims = _json.loads(base64.urlsafe_b64decode(pad))
        except Exception:
            return None
        if claims.get("role") == "service_role":
            return "JWT service_role"
    return None

for lit in re.findall(r'["\']([A-Za-z0-9_\-.]{20,})["\']', js):
    why = looks_secret(lit)
    if why:
        die("kunci rahasia (%s) kedetek di kode klien — hapus dulu" % why)

# Map paten dibakar ke dalam build sebagai data URI. Satu map buat semua
# papan — nggak ada lagi upload per papan. Ganti map = timpa map.webp, build
# ulang. Ditaruh di sini (bukan di app.js) biar file sumbernya tetep teks.
import base64 as _b64
_map = SRC / "map.webp"
if not _map.exists():
    die("map.webp nggak ada — itu map paten papan")
_uri = "data:image/webp;base64," + _b64.b64encode(_map.read_bytes()).decode("ascii")
if "__MAP_SRC__" not in js:
    die("__MAP_SRC__ nggak kepake di JS — map paten nggak kepasang")
js = js.replace("__MAP_SRC__", _uri)

ver = hashlib.sha1((css + js).encode("utf8")).hexdigest()[:8]
js = js.replace("__APP_VER__", ver)

html = html.replace('<link rel="stylesheet" href="styles.css">',
                    "<style>\n" + css + "\n</style>")
# each file keeps its own <script> block: a syntax error then names the file
# it came from instead of one giant merged blob
for f in ["config.js", "store.js", "app.js"]:
    body = (SRC / f).read_text(encoding="utf8").replace("__APP_VER__", ver)
    body = body.replace("__MAP_SRC__", _uri)
    html = html.replace('<script src="%s"></script>' % f,
                        "<script>\n" + body + "\n</script>")

# duplicate ids: two elements answering to one getElementById
ids = re.findall(r'\bid="([^"]+)"', html)
dup = sorted({i for i in ids if ids.count(i) > 1})
if dup:
    die("id dobel di HTML: " + ", ".join(dup))

OUT.write_text(html, encoding="utf8")

for gate in ["dupcheck.js", "scopecheck.js", "idcheck.js", "tdzcheck.js"]:
    p = HERE / gate
    if not p.exists():
        print("lewat:", gate, "(nggak ada)")
        continue
    r = subprocess.run(["node", str(p), str(OUT)], capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stdout + r.stderr)
        die(gate + " nolak build ini")

print("built index.html %.1f KB | versi %s" % (OUT.stat().st_size / 1024, ver))
