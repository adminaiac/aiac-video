#!/usr/bin/env bash
# bash vua.sh video.mp4 : Facebook chỉ nhận video đăng tự động từ 3 đến 90 giây. Dài hơn 88 giây thì đọc nhanh lên chút cho vừa, quá 1,2 lần thì dừng.
set -euo pipefail
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1")
K=$(awk -v d="$D" 'BEGIN{ if (d<=88.5) print 1; else if (d/88>1.2) print 0; else printf "%.4f", d/88 }')
[ "$K" = 1 ] && { echo "Dài $D giây, vừa."; exit 0; }
[ "$K" = 0 ] && { echo "CHƯA ĐẠT: dài $D giây, quá 90 giây"; exit 1; }
ffmpeg -v error -y -i "$1" -filter_complex "[0:v]setpts=PTS/$K,fps=30[v];[0:a]atempo=$K[a]" -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 20 -maxrate 1900k -bufsize 3800k -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$1.vua.mp4"
mv "$1.vua.mp4" "$1"; echo "Đã thu từ $D giây còn $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1") giây."
