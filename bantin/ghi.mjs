// Nộp xong mới ghi sổ, để số sau không lặp tiêu đề
import fs from 'node:fs'; const v = JSON.parse(fs.readFileSync('viec.json')), f = 'bantin/so.json', s = JSON.parse(fs.readFileSync(f)); s.tin.push({ ngay: v.ma.slice(4), tieu_de: v.tieu_de, bai: v.bai }); fs.writeFileSync(f, JSON.stringify(s, null, 1) + '\n');
