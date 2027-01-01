#!/usr/bin/env bash
# bash yeu-cau/lam.sh <tin|phim> : yc.json -> video.mp4, nop.json. Mọi thứ in ra nhat-ky.txt, không lên nhật ký công khai.
set -euo pipefail
{
  node yeu-cau/may.mjs buoc 1; node yeu-cau/doc.mjs; node yeu-cau/may.mjs buoc 2
  if [ "$1" = phim ]; then
    node -e 'const f=require("fs"),y=JSON.parse(f.readFileSync("yc.json"));f.writeFileSync("chuyen/viec.json",JSON.stringify({canh:[{kieu:"mo",loi:y.nguon}]}))'
    (cd chuyen; rm -f phim.json; node viet.mjs); node yeu-cau/viet.mjs phim; node yeu-cau/may.mjs buoc 3; (cd chuyen; bash lam.sh); cp chuyen/video.mp4 video.mp4
  else node yeu-cau/viet.mjs tin; node yeu-cau/may.mjs buoc 3; bash congso/lam.sh; fi
} > nhat-ky.txt 2>&1
