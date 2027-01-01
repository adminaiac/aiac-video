#!/usr/bin/env bash
# bash dan/lam.sh : từ viec.json (kịch bản kiểu hỏi đáp) ra video.mp4, hai người dẫn 2D. Bước nào hỏng thì dừng, không nộp phim lỗi. GIA=1: giờ giả để thử hình.
set -euo pipefail
cd "$(dirname "$0")"; PY=${PY:-python}; export PYTHONUTF8=1
$PY sang.py
[ "${GIA:-}" = 1 ] || [ "${SAN:-}" = 1 ] || $PY ../chuyen/doc-chuyen.py loi.json
$PY ghep.py
read -r HET DOI < <(node -e 'const h=JSON.parse(require("fs").readFileSync("hoi.json"));console.log(h.HET,h.kieu.map((k,i)=>["chao","chuyen","tru","cong","viec","cuoi"].includes(k)?Math.max(.5,h.loi[i][0]-.16).toFixed(2):0).filter(Boolean).join(","))')
$PY nhac.py "$HET" nhac.wav "$DOI" & N=$!
T=${PHAN:-4}; P=(); for p in $(seq 0 $((T-1))); do node quay.mjs ra t$p.mp4 $p/$T & P+=($!); done; for x in "${P[@]}" $N; do wait "$x"; done
for p in $(seq 0 $((T-1))); do echo "file 't$p.mp4'"; done > t.txt; ffmpeg -v error -y -f concat -safe 0 -i t.txt -c copy hinh.mp4
ffmpeg -v error -y -i hinh.mp4 -i tieng.wav -i nhac.wav -filter_complex "[1]aresample=48000,aformat=channel_layouts=stereo,apad,asplit[g1][g2];[2]loudnorm=I=-26:TP=-6,aresample=48000[n];[n][g2]sidechaincompress=threshold=0.03:ratio=3:attack=40:release=600[n2];[g1][n2]amix=2:normalize=0,loudnorm=I=-15:TP=-1.5[a]" -map 0:v -map "[a]" -c:v libx264 -preset medium -crf 21 -maxrate 1900k -bufsize 3800k -pix_fmt yuv420p -c:a aac -b:a 160k -ar 48000 -t "$HET" -movflags +faststart video.mp4
node kiem.mjs; bash ../vua.sh video.mp4; cp video.mp4 ../video.mp4
