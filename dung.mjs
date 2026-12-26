// Dựng video dọc 1080x1920 từ viec.json và loi_*.wav: vẽ trong Chrome bằng hh.js, nv.js, canh.js rồi ghép bằng ffmpeg.
// Xem thử: XEM=0,3,9 node dung.mjs (chỉ chụp khung). THU=1 khi chưa có giọng: ước độ dài theo số chữ.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import http from 'node:http'; import { spawn, execFileSync } from 'node:child_process';
const V = JSON.parse(fs.readFileSync(process.env.VIEC || 'viec.json', 'utf8')), SR = 48000, H = {}; vm.createContext(H); vm.runInContext(fs.readFileSync('khop.js', 'utf8'), H);
const am = V.canh.map((c, i) => { if (process.env.THU) return Float32Array.from({ length: Math.round(c.loi.split(' ').length * .285 * SR) }, (_, j) => Math.sin(j / 40) * (.02 + .3 * Math.abs(Math.sin(j / SR * 11))) * (j < SR * .1 ? 0 : 1)); const b = execFileSync('ffmpeg', ['-v', 'error', '-i', `loi_${i}.wav`, '-f', 'f32le', '-ac', '1', '-ar', '' + SR, '-'], { maxBuffer: 1e9 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); });
const mieng = d => { const n = SR / 30, r = []; for (let i = 0; i < d.length; i += n) { let s = 0; for (let j = i; j < i + n && j < d.length; j += 8) s += d[j] * d[j]; r.push(Math.sqrt(s * 8 / n)); } const m = Math.max(...r) * .7 || 1; return r.map((x, i) => +Math.min(1, ((r[i - 1] || 0) + 2 * x + (r[i + 1] || 0)) / 4 / m).toFixed(2)); };
// mỗi tuần một kiểu hình khác tuần trước; kiểu Tết (1) chỉ dùng khi bài nói chuyện Tết. Chọn riêng: ghi "hinh" trong viec.json hoặc đặt HINH
const chonHinh = (w, tet) => tet && w % 2 === 0 ? 1 : [0, 2, 3, 4][w % 4];
const KH = +(process.env.HINH ?? V.hinh ?? chonHinh(Math.floor(Date.now() / 6048e5), /tết/i.test(V.canh.map(c => c.loi).join(' ')))); console.log('Kiểu hình', KH);
let t = .25; const Y = V.canh.map((c, i) => { const d = am[i], p = Array.from(H.vdCum(c.loi)), L = H.vdLang(d, SR), k = p.map(s => s.replace(/[\d.,/%]+/g, 'xxxxxxxxx').length + 3), x = { c, p, m: mieng(d), s: t, q: [t + L.dau, ...Array.from(H.vdKhop(k, L.dau, L.cuoi, L.nghi)).map(x => x + t), t + L.cuoi + .1] }; t += d.length / SR + .34; x.e = t; return x; });
const T = Y.at(-1).e + .8, n = Math.ceil(T * 30); console.log('Dài', T.toFixed(1), 'giây'); if (T < 15 || T > 88) throw Error('Độ dài ngoài khoảng cho phép.');
const loai = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png' }, sv = http.createServer((q, s) => { const f = path.basename(new URL(q.url, 'http://x').pathname) || 'trang.html', l = loai[path.extname(f)]; if (!l || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader('content-type', l); s.end(fs.readFileSync(f)); }); await new Promise(r => sv.listen(0, '127.0.0.1', r));
const tam = fs.mkdtempSync(process.cwd() + '/tam-'), nghi = ms => new Promise(r => setTimeout(r, ms)), cp = spawn(process.env.CHROME || 'google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--remote-debugging-port=0', '--user-data-dir=' + tam, 'about:blank'], { stdio: 'ignore' });
try {
  let j; for (let i = 0; i < 150 && !j; i++) { try { const c = fs.readFileSync(tam + '/DevToolsActivePort', 'utf8').split('\n')[0]; j = await (await fetch(`http://127.0.0.1:${c}/json/new?http://127.0.0.1:${sv.address().port}/`, { method: 'PUT' })).json(); } catch { await nghi(200); } }
  const ws = new WebSocket(j.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; }); let id = 0; const cho = {}; ws.onmessage = m => { const o = JSON.parse(m.data); if (cho[o.id]) { cho[o.id](o); delete cho[o.id]; } };
  const ev = s => new Promise((ok, ko) => { const h = setTimeout(() => ko(Error('Chrome không trả lời.')), 60000); cho[++id] = o => { clearTimeout(h); const e = o.error || o.result.exceptionDetails; e ? ko(Error(JSON.stringify(e).slice(0, 600))) : ok(o.result.result.value); }; ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: s, awaitPromise: true, returnByValue: true } })); });
  for (let i = 0; i < 50 && await ev('typeof chonKieu') !== 'function'; i++) await nghi(100);
  console.log(await ev(`mo_([]).then(()=>{if(![500,700,800].every(w=>document.fonts.check(w+' 40px BV','Aaệđ0')))throw Error('Thiếu phông chữ');chonKieu(${KH});return JSON.stringify(nap(${JSON.stringify(Y)}))})`));
  const anh = async (a, b) => (await ev(`(()=>{const r=[];for(let i=${a};i<${b};i++){ve(i/30);r.push(C.toDataURL('image/jpeg',.93).slice(23))}return r})()`)).map(x => Buffer.from(x, 'base64'));
  if (process.env.XEM) { for (const s of process.env.XEM.split(',')) fs.writeFileSync(`xem_${s}.jpg`, (await anh(Math.round(s * 30), Math.round(s * 30) + 1))[0]); }
  else {
    const tong = new Float32Array(Math.ceil(T * SR)); Y.forEach((x, i) => tong.set(am[i], Math.round(x.s * SR))); fs.writeFileSync('am.f32', Buffer.from(tong.buffer));
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-f', 'f32le', '-ar', '' + SR, '-ac', '1', '-i', 'am.f32', '-af', 'highpass=f=70,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,alimiter=limit=0.89', '-c:v', 'libx264', '-crf', '21', '-preset', 'medium', '-g', '60', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-ac', '2', '-t', T.toFixed(3), '-movflags', '+faststart', 'video.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] }), xong = new Promise(r => ff.on('close', r));
    for (let k = 0; k < n; k += 10) for (const b of await anh(k, Math.min(n, k + 10))) if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r));
    ff.stdin.end(); if (await xong) throw Error('ffmpeg lỗi.'); console.log('Xong video', (fs.statSync('video.mp4').size / 1e6).toFixed(1), 'MB');
  }
} finally { cp.kill(); sv.close(); }
process.exit(0);
