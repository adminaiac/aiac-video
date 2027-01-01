#!/usr/bin/env bash
# bash congso/lam.sh : từ viec.json (Bản tin) ra video.mp4, kiểu người công sở. Bước nào hỏng thì dừng, không nộp phim lỗi. GIA=1: giọng giả để thử hình.
set -euo pipefail
cd "$(dirname "$0")"; PY=${PY:-python}
$PY sang.py
if [ "${GIA:-}" = 1 ]; then node gia.mjs; else $PY ../chuyen/doc-chuyen.py loi.json; node can-giong.mjs; fi
node dung.mjs; node quay.mjs hoi > hoi.json; node nhac.mjs hoi.json nhac.wav
T=${PHAN:-4}; P=(); for p in $(seq 0 $((T-1))); do node quay.mjs ra t$p.mp4 $p/$T & P+=($!); done; for x in "${P[@]}"; do wait "$x"; done
for p in $(seq 0 $((T-1))); do echo "file 't$p.mp4'"; done > t.txt; ffmpeg -v error -y -f concat -safe 0 -i t.txt -c copy hinh.mp4
node tron.mjs hinh.mp4 to.mp4 "$(node -e 'console.log(JSON.parse(require("fs").readFileSync("hoi.json")).loi.map(l=>l[0]+":"+l[1]).join(","))')" nhac.wav
ffmpeg -v error -y -i to.mp4 -c:v libx264 -preset medium -crf 21 -maxrate 1900k -bufsize 3800k -pix_fmt yuv420p -c:a copy -movflags +faststart video.mp4
node kiem.mjs; bash ../vua.sh video.mp4; cp video.mp4 ../video.mp4
