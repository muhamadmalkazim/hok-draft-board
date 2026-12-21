#!/usr/bin/env bash
# Harness butuh build-nya dilayani lewat HTTP, bukan file:// — beberapa API
# browser (storage, fetch) nggak jalan di file://. Jalanin ini di satu
# terminal, biarin idup, terus jalanin harness di terminal lain.
cd "$(dirname "$0")/.." || exit 1
exec python3 -m http.server 8731
