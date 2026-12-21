#!/usr/bin/env bash
# Jalanin semua harness. Butuh: tools/serve.sh lagi idup di port 8731,
# `npm install` udah dijalanin di tools/, dan Playwright + Chromium kepasang.
cd "$(dirname "$0")" || exit 1
fail=0
for t in smoke2 advboard toktest multisel arrowtest fstest shapetest tierdrag2 \
         heroui hlinetest cssclash poolseq poolsim poolsug poolgbp poolside \
         poolpow poolv3; do
  n=$(timeout 300 node "$t.mjs" 2>&1 | grep -ciE '^(FAIL|✗)|GAGAL|TABRAKAN')
  if [ "$n" = "0" ]; then printf '%-10s OK\n' "$t"
  else printf '%-10s GAGAL (%s)\n' "$t" "$n"; fail=1; fi
done
exit $fail
