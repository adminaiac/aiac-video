// Bài 28 (Tập 28) – 25 cảnh người que theo bộ prompt của chủ kênh (Techcom 2026).
// Nền trắng, nét đen; nhân vật đầu tròn, áo xanh, quần đen, giày đỏ không logo. Đau = tia đỏ, thành công = xanh lá.
// Một hàm dựng nhân vật dùng chung (khớp tay chân, chu kỳ chạy/đi), mỗi cảnh đổi biên độ, tốc độ, nét mặt. Hình đau và bàn chân nở là minh hoạ.
const W = 1080, H = 1920, cv = document.getElementById('c'), g = cv.getContext('2d');
const K = { ink: '#1c1c22', blue: '#2f6fd6', blueD: '#1f4f9e', shorts: '#15151a', shoe: '#e23b32', red: '#e23b32', green: '#22a352', mute: '#9a9aa2', tint: '#eef1f6', sky: '#f4f8ff', gold: '#e8b43a', road: '#d9dce3' };
const F = 'BVP';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a)), ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const back = t => { t = clamp(t); const c = 1.7; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
const pulse = (t, f = 6) => .5 + .5 * Math.sin(t * f);
function rnd(seed) { let a = seed | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- vẽ cơ bản ----------
function line(pts, col = K.ink, w = 8) { g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.restore(); }
function circle(x, y, r, fill, stroke = K.ink, w = 6) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(); } }
function rrect(x, y, w, h, r, fill, stroke = K.ink, lw = 6) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
function text(s, x, y, size = 60, col = K.ink, w = 700, align = 'center', a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= clamp(a); g.font = `${w} ${size}px ${F}`; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); g.restore(); }
function textBox(s, x, y, size, fg, bg, a = 1, rot = 0, sc = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= clamp(a); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.font = `700 ${size}px ${F}`; const w = g.measureText(s).width + size * .9, h = size * 1.45;
  rrect(-w / 2, -h / 2, w, h, size * .3, bg, null); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, size * .05); g.restore(); }
function bolt(x, y, ang, len, a, w = 7) { if (a <= 0) return; const d = [Math.cos(ang), Math.sin(ang)], n = [-d[1], d[0]], s = len / 4;
  const pts = [[x, y], [x + d[0] * s + n[0] * 12, y + d[1] * s + n[1] * 12], [x + d[0] * 2 * s - n[0] * 10, y + d[1] * 2 * s - n[1] * 10], [x + d[0] * 3 * s + n[0] * 12, y + d[1] * 3 * s + n[1] * 12], [x + d[0] * len, y + d[1] * len]];
  g.save(); g.globalAlpha *= a; line(pts, K.red, w); g.restore(); }
function bolts(x, y, t, a, n = 7, r0 = 34, len = 70, seed = 1) { const R = rnd(seed); for (let i = 0; i < n; i++) { const an = -Math.PI * .95 + i / (n - 1) * Math.PI * 1.1 + R() * .2, fl = pulse(t * 3 + i * 1.3, 9) > .35 ? 1 : .35;
  bolt(x + Math.cos(an) * r0, y + Math.sin(an) * r0, an, len * (.8 + .4 * R()), a * fl); } }
function painRing(x, y, t, a, r = 30) { if (a <= 0) return; for (let i = 0; i < 2; i++) { const k = (t * 1.5 + i * .5) % 1; g.save(); g.globalAlpha *= a * (1 - k); circle(x, y, r + 50 * k, null, K.red, 6); g.restore(); } g.save(); g.globalAlpha *= a; circle(x, y, 11, K.red, null); g.restore(); }
function sweat(x, y, t, a, s = 1) { if (a <= 0) return; for (let i = 0; i < 3; i++) { const ph = (t * 1.3 + i * .33) % 1, hx = x + [-30, 32, 8][i] * s, hy = y + ph * 80 * s; g.save(); g.globalAlpha *= a * (1 - ph); g.fillStyle = '#7fb2e5';
  g.beginPath(); g.moveTo(hx, hy - 12 * s); g.quadraticCurveTo(hx + 9 * s, hy + 3 * s, hx, hy + 8 * s); g.quadraticCurveTo(hx - 9 * s, hy + 3 * s, hx, hy - 12 * s); g.fill(); g.restore(); } }
function check(x, y, s, a, col = K.green) { if (a <= 0) return; const k = ss(a); const p = [[x - 30 * s, y], [x - 8 * s, y + 24 * s], [x + 36 * s, y - 30 * s]]; const L1 = .35;
  const pts = k < L1 ? [p[0], [lerp(p[0][0], p[1][0], k / L1), lerp(p[0][1], p[1][1], k / L1)]] : [p[0], p[1], [lerp(p[1][0], p[2][0], (k - L1) / (1 - L1)), lerp(p[1][1], p[2][1], (k - L1) / (1 - L1))]]; line(pts, col, 12 * s); }
function cross(x, y, s, a, col = K.red) { if (a <= 0) return; const k = ss(a); line([[x - 30 * s, y - 30 * s], [x - 30 * s + 60 * s * clamp(k * 2), y - 30 * s + 60 * s * clamp(k * 2)]], col, 12 * s); if (k > .5) line([[x + 30 * s, y - 30 * s], [x + 30 * s - 60 * s * clamp(k * 2 - 1), y - 30 * s + 60 * s * clamp(k * 2 - 1)]], col, 12 * s); }
function confetti(t, a, seed = 3, n = 60, y0 = 0) { if (a <= 0) return; const R = rnd(seed), cols = [K.green, K.blue, K.gold, K.red]; for (let i = 0; i < n; i++) { const x = R() * W, sp = 160 + R() * 220, y = y0 - 80 + ((t * sp + R() * 900) % 1300), r = t * 4 + i;
  g.save(); g.globalAlpha *= a; g.translate(x + Math.sin(t * 2 + i) * 20, y); g.rotate(r); g.fillStyle = cols[i % 4]; g.fillRect(-8, -4, 16, 8); g.restore(); } }
function sparkle(x, y, t, a, col = K.green, n = 5, r = 110) { if (a <= 0) return; for (let i = 0; i < n; i++) { const an = i / n * 6.28 + .3, k = pulse(t * 2 + i * 1.7, 5), px = x + Math.cos(an) * r, py = y + Math.sin(an) * r * .8, s = 14 * k;
  g.save(); g.globalAlpha *= a * k; line([[px - s, py], [px + s, py]], col, 5); line([[px, py - s], [px, py + s]], col, 5); g.restore(); } }
function speedLines(x, y, t, a, n = 5, len = 120) { if (a <= 0) return; for (let i = 0; i < n; i++) { const yy = y + (i - n / 2) * 34, o = (t * 900 + i * 97) % 240; g.save(); g.globalAlpha *= a * .7; line([[x - o, yy], [x - o - len, yy]], K.mute, 6); g.restore(); } }
const G = (ph, s, amp) => ph * 162 * s * amp;   // quãng mặt đất đi được theo pha bước: đường trôi đúng tốc độ bàn chân, không trượt
function road(off, gy, a = 1, dash = true) { g.save(); g.globalAlpha *= a; g.fillStyle = K.road; g.fillRect(-200, gy, W + 400, 70); line([[-200, gy], [W + 200, gy]], K.ink, 6); if (dash) { const o = ((off % 160) + 160) % 160; for (let x = -o - 160; x < W + 160; x += 160) line([[x, gy + 36], [x + 80, gy + 36]], '#fff', 8); } g.restore(); }
function kmPost(x, gy, km, a = 1, s = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; line([[x, gy], [x, gy - 230 * s]], K.ink, 9 * s); rrect(x - 90 * s, gy - 330 * s, 180 * s, 110 * s, 16 * s, '#fff', K.ink, 7 * s); text('KM ' + km, x, gy - 255 * s, 52 * s); g.restore(); }
function flag(x, y, col, t, a = 1) { g.save(); g.globalAlpha *= a; line([[x, y], [x, y - 120]], K.ink, 5); const w = Math.sin(t * 6 + x) * 10; g.fillStyle = col; g.beginPath(); g.moveTo(x, y - 120); g.quadraticCurveTo(x + 40, y - 130 + w, x + 80, y - 115 + w); g.lineTo(x + 80, y - 75 + w); g.quadraticCurveTo(x + 40, y - 90 + w, x, y - 80); g.fill(); g.restore(); }
function arch(x, gy, w, h, label, a = 1, col = K.blue) { if (a <= 0) return; g.save(); g.globalAlpha *= a; line([[x - w / 2, gy], [x - w / 2, gy - h]], K.ink, 14); line([[x + w / 2, gy], [x + w / 2, gy - h]], K.ink, 14); rrect(x - w / 2 - 20, gy - h - 90, w + 40, 100, 20, col, K.ink, 7);
  text(label, x, gy - h - 22, 58, '#fff'); g.restore(); }
function medal(x, y, s, a, label, col = K.gold) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); line([[-28, -120], [0, -40]], K.blue, 16); line([[28, -120], [0, -40]], K.red, 16); circle(0, 0, 48, col, K.ink, 7); circle(0, 0, 30, null, '#fff', 5);
  if (label) text(label, 0, 12, 30, K.ink); g.restore(); }
function shoe(x, y, s, a = 1, col = K.shoe, rot = 0) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = col; g.strokeStyle = K.ink; g.lineWidth = 6 / s * s;
  g.beginPath(); g.moveTo(-120, 30); g.quadraticCurveTo(-125, -40, -70, -50); g.lineTo(-10, -55); g.quadraticCurveTo(20, -85, 60, -50); g.quadraticCurveTo(125, -35, 125, 20); g.lineTo(125, 30); g.closePath(); g.fill(); g.lineWidth = 7; g.stroke();
  rrect(-126, 26, 254, 22, 10, '#fff', K.ink, 6); line([[-40, -50], [-20, -28]], '#fff', 6); line([[-15, -55], [5, -32]], '#fff', 6); g.restore(); }

// ---------- nhân vật dùng chung ----------
// o: x, gy (mặt đất), s (tỉ lệ), ph (pha bước), amp (0 đứng – 1 chạy), walk, lean, face, arms (ghi đè [[trên, dưới], [trên, dưới]]), legs (ghi đè), painFoot, tired
function runner(o) {
  const s = o.s || 1, x = o.x, gy = o.gy, ph = o.ph || 0, amp = o.amp ?? 1, walk = !!o.walk, fat = o.fat || 0, mus = o.muscle || 0, sl = o.slouch || 0, lean = (o.lean ?? (walk ? .05 : .16 * amp)) + .32 * sl;
  const TH = 108 * s, SH = 108 * s, TO = 150 * s, HR = 38 * s, UA = 76 * s, FA = 70 * s;
  const legs = [0, 1].map(k => { if (o.legs) return o.legs[k]; const p = ph + k * Math.PI, a = amp * (walk ? .42 : .75) * Math.sin(p), b = walk ? amp * .35 * Math.max(0, Math.sin(p - .35)) + .1 : amp * (.18 + 1.55 * Math.max(0, Math.cos(p)) ** 1.3) + .05; return [a, b]; });
  const rel = legs.map(([a, b]) => { const kn = [Math.sin(a) * TH, Math.cos(a) * TH]; return [kn, [kn[0] + Math.sin(a - b) * SH, kn[1] + Math.cos(a - b) * SH]]; });
  const drop = Math.max(rel[0][1][1], rel[1][1][1]), lift = walk ? 0 : amp * 20 * s * Math.sin(ph) ** 2; const hip = [x, gy - 12 * s - drop - lift];
  const dir = [Math.sin(lean), -Math.cos(lean)], neck = [hip[0] + dir[0] * TO, hip[1] + dir[1] * TO], hd = [Math.sin(lean + .5 * sl), -Math.cos(lean + .5 * sl)], head = [neck[0] + hd[0] * (HR + 8 * s), neck[1] + hd[1] * (HR + 8 * s)];
  const sh = [hip[0] + dir[0] * (TO - 14 * s), hip[1] + dir[1] * (TO - 14 * s)];
  const arms = [0, 1].map(k => { if (o.arms) return o.arms[k]; const u = (walk ? -.45 : -.95) * amp * Math.sin(ph + k * Math.PI) + .12 * amp; return [u, u + (walk ? .5 : 1.75) * amp + .1]; });
  const armPts = arms.map(([u, f]) => { const el = [sh[0] + Math.sin(u) * UA, sh[1] + Math.cos(u) * UA]; return [el, [el[0] + Math.sin(f) * FA, el[1] + Math.cos(f) * FA]]; });
  const lw = 10 * s, legP = k => [hip, [hip[0] + rel[k][0][0], hip[1] + rel[k][0][1]], [hip[0] + rel[k][1][0], hip[1] + rel[k][1][1]]];
  const drawLeg = k => { const p = legP(k); line(p, K.ink, lw * (1 + 1.3 * fat)); if (mus > .02) { const kn = p[1], an = p[2]; line([[lerp(kn[0], an[0], .18), lerp(kn[1], an[1], .18)], [lerp(kn[0], an[0], .62), lerp(kn[1], an[1], .62)]], K.ink, lw * (1 + 1.5 * mus)); line([[lerp(p[0][0], kn[0], .3), lerp(p[0][1], kn[1], .3)], [lerp(p[0][0], kn[0], .8), lerp(p[0][1], kn[1], .8)]], K.ink, lw * (1 + 1.1 * mus)); } const an = p[2], kn = p[1], ang = Math.atan2(an[1] - kn[1], an[0] - kn[0]) - Math.PI / 2;
    g.save(); g.translate(an[0], an[1]); g.rotate(ang * .5); g.fillStyle = K.shoe; g.strokeStyle = K.ink; g.lineWidth = 4 * s; g.beginPath(); g.ellipse(14 * s, 4 * s, 26 * s, 12 * s, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); };
  const drawArm = k => line([sh, armPts[k][0], armPts[k][1]], K.ink, lw * .9 * (1 + 1.2 * fat));
  drawLeg(1); drawArm(1);
  line([[lerp(hip[0], neck[0], .02), lerp(hip[1], neck[1], .02)], [lerp(hip[0], neck[0], .92), lerp(hip[1], neck[1], .92)]], K.blue, 44 * s * (1 + 1.05 * fat));
  if (fat > .02) { const c = [lerp(hip[0], neck[0], .42) + (8 + 18 * fat) * s, lerp(hip[1], neck[1], .42)]; g.save(); g.translate(c[0], c[1]); g.rotate(lean); g.fillStyle = K.blue; g.strokeStyle = K.ink; g.lineWidth = 5 * s; g.beginPath(); g.ellipse(0, 0, (22 + 26 * fat) * s, (54 + 14 * fat) * s, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); }
  line([[lerp(hip[0], neck[0], .5), lerp(hip[1], neck[1], .5)], [lerp(hip[0], neck[0], .62), lerp(hip[1], neck[1], .62)]], K.blueD, 44 * s);
  line([hip, neck], K.ink, lw * .7);
  for (const k of [1, 0]) { const p = legP(k); line([hip, [lerp(hip[0], p[1][0], .55), lerp(hip[1], p[1][1], .55)]], o.shortsCol || K.shorts, 34 * s * (1 + .9 * fat)); }
  drawLeg(0); drawArm(0);
  circle(head[0], head[1], HR * (1 + .2 * fat), '#fff', K.ink, 8 * s);
  face(head, HR, o.face || 'happy', s, o.t || 0);
  return { hip, neck, head, sh, hand: armPts.map(a => a[1]), foot: [0, 1].map(k => legP(k)[2]), HR };
}
function face(h, r, f, s, t) {
  const ex = h[0] + r * .28, ey = h[1] - r * .12, sz = 5.5 * s; g.fillStyle = K.ink;
  const big = f === 'shock'; circle(ex, ey, big ? sz * 1.4 : sz, K.ink, null); circle(ex + r * .42, ey, big ? sz * 1.4 : sz, K.ink, null);
  const mx = h[0] + r * .48, my = h[1] + r * .38;
  if (f === 'happy') { g.save(); g.strokeStyle = K.ink; g.lineWidth = 5 * s; g.lineCap = 'round'; g.beginPath(); g.arc(mx, my - r * .18, r * .3, .3, Math.PI - .5); g.stroke(); g.restore(); }
  else if (f === 'shock') { circle(mx, my, r * .16, K.ink, null); line([[ex - 10 * s, ey - 16 * s], [ex + 8 * s, ey - 22 * s]], K.ink, 4 * s); }
  else if (f === 'worried' || f === 'pain') { g.save(); g.strokeStyle = K.ink; g.lineWidth = 5 * s; g.lineCap = 'round'; g.beginPath(); g.arc(mx, my + r * .2, r * .26, Math.PI + .5, -.4); g.stroke(); g.restore();
    line([[ex - 10 * s, ey - 20 * s], [ex + 8 * s, ey - 14 * s]], K.ink, 4 * s); line([[ex + r * .42 - 6 * s, ey - 14 * s], [ex + r * .42 + 10 * s, ey - 20 * s]], K.ink, 4 * s); }
  else if (f === 'tired') { line([[mx - r * .25, my], [mx + r * .2, my + 2 * s]], K.ink, 5 * s); line([[ex - 8 * s, ey - 4 * s], [ex + 8 * s, ey - 4 * s]], '#fff', 6 * s); }
  else { line([[mx - r * .22, my], [mx + r * .2, my]], K.ink, 5 * s); }
}

// ---------- khung cảnh ----------
function head(s, t, a = 1, sub, col = K.ink) { const k = back(seg(t, 0, .45)); text(s, W / 2, 250, 76, col, 700, 'center', a * k); if (sub) text(sub, W / 2, 330, 46, K.mute, 500, 'center', a * ss(seg(t, .3, .7))); }
function label(s, x, y, t, t0, bg = K.red, size = 58) { const k = seg(t, t0, t0 + .35); textBox(s, x, y, size, '#fff', bg, k, -.04, back(k)); }

// ---------- đạo cụ (từ Tập 27) ----------
function bathScale(x, gy, w, disp, a = 1, col = '#7dff9e', needle = 0) { if (a <= 0) return; g.save(); g.globalAlpha *= a; const h = 130;   // cân sức khoẻ nhìn chính diện: mặt cân, kim quay, ô số
  g.fillStyle = 'rgba(0,0,0,.08)'; g.beginPath(); g.ellipse(x, gy + h + 8, w * .55, 14, 0, 0, Math.PI * 2); g.fill();
  rrect(x - w / 2, gy, w, h, 30, '#e9edf3', K.ink, 7); rrect(x - w / 2 + 16, gy + 8, w - 32, 12, 6, '#ffffff', null);
  const cx = x - w * .2, cy = gy + 72; circle(cx, cy, 46, '#fff', K.ink, 6); for (let i = 0; i <= 10; i++) { const an = Math.PI * (1.15 + .7 * i / 10); line([[cx + Math.cos(an) * 38, cy + Math.sin(an) * 38], [cx + Math.cos(an) * 46, cy + Math.sin(an) * 46]], K.ink, 3); }
  const an = Math.PI * (1.5 + needle * .35); line([[cx, cy], [cx + Math.cos(an) * 38, cy + Math.sin(an) * 38]], K.red, 6); circle(cx, cy, 7, K.ink, null);
  rrect(x + w * .02, gy + 48, w * .4, 46, 10, '#11151d', null); text(disp, x + w * .22, gy + 81, 26, col, 700); g.restore(); }
function treadmill(x, gy, t, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; const L = 560;
  g.fillStyle = 'rgba(0,0,0,.08)'; g.beginPath(); g.ellipse(x, gy + 70, L * .62, 18, 0, 0, Math.PI * 2); g.fill();
  rrect(x - L / 2, gy, L, 64, 32, '#4a4a4f', K.ink, 6); rrect(x - L / 2 + 40, gy - 8, L - 120, 12, 6, '#8a8a90', K.ink, 3);
  for (let i = 0; i < 7; i++) { const xx = x - L / 2 + 50 + ((t * 420 + i * 70) % (L - 140)); line([[xx, gy - 2], [xx + 22, gy - 2]], '#c9c9cf', 4); }
  g.fillStyle = '#4a4a4f'; g.strokeStyle = K.ink; g.lineWidth = 6; g.beginPath(); g.moveTo(x + L / 2 - 70, gy + 4); g.lineTo(x + L / 2 - 20, gy + 4); g.lineTo(x + L / 2 - 90, gy - 420); g.lineTo(x + L / 2 - 130, gy - 420); g.closePath(); g.fill(); g.stroke();
  rrect(x + L / 2 - 300, gy - 300, 230, 34, 17, '#4a4a4f', K.ink, 6);
  g.save(); g.translate(x + L / 2 - 110, gy - 430); g.rotate(-.75); rrect(-30, -24, 200, 48, 22, '#4a4a4f', K.ink, 6); rrect(10, -14, 120, 28, 6, '#11151d', null); g.restore(); g.restore(); }
function drop(x, y, r, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = '#5aa9e6'; g.strokeStyle = K.ink; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - r * 1.5); g.quadraticCurveTo(x + r * 1.1, y - r * .1, x, y + r); g.quadraticCurveTo(x - r * 1.1, y - r * .1, x, y - r * 1.5); g.fill(); g.stroke(); g.restore(); }
function blob(x, y, r, a, lab = 'mỡ') { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = '#ffd36b'; g.strokeStyle = K.ink; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 12; i++) { const an = i / 12 * 6.283, rr = r * (1 + .08 * Math.sin(i * 2.3)); i ? g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr) : g.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.closePath(); g.fill(); g.stroke(); text(lab, x, y + 12, r * .55, K.ink); g.restore(); }
function pants(x, y, w, a = 1, col = '#6b7a99') { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = col; g.strokeStyle = K.ink; g.lineWidth = 6; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.lineTo(x + w / 2 + 14, y + 330); g.lineTo(x + 18, y + 330); g.lineTo(x, y + 120); g.lineTo(x - 18, y + 330); g.lineTo(x - w / 2 - 14, y + 330); g.closePath(); g.fill(); g.stroke(); rrect(x - w / 2, y - 6, w, 34, 8, '#55617d', K.ink, 5); g.restore(); }
function burger(x, y, s, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); g.fillStyle = '#e8a64b'; g.beginPath(); g.ellipse(0, -30, 70, 40, 0, Math.PI, 0); g.fill(); g.strokeStyle = K.ink; g.lineWidth = 5; g.stroke(); g.fillStyle = '#5b3a1e'; g.fillRect(-72, -30, 144, 22); g.fillStyle = K.green; g.fillRect(-76, -8, 152, 10); g.fillStyle = '#e8a64b'; rrect(-70, 2, 140, 26, 12, '#e8a64b', K.ink, 5); g.restore(); }
function cup(x, y, s, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); g.fillStyle = '#c99a6b'; g.strokeStyle = K.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(-45, -100); g.lineTo(45, -100); g.lineTo(32, 30); g.lineTo(-32, 30); g.closePath(); g.fill(); g.stroke(); for (let i = 0; i < 6; i++) circle(-22 + (i % 3) * 22, 5 + Math.floor(i / 3) * -18, 8, '#3b2a1e', null); line([[10, -100], [25, -160]], K.ink, 9); g.restore(); }
function flame(x, y, s, t, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); const f = 1 + .08 * Math.sin(t * 14); g.scale(s, s * f); g.fillStyle = '#ff8a3d'; g.beginPath(); g.moveTo(0, 40); g.bezierCurveTo(-45, 30, -40, -20, 0, -70); g.bezierCurveTo(40, -20, 45, 30, 0, 40); g.fill(); g.fillStyle = '#ffd36b'; g.beginPath(); g.moveTo(0, 36); g.bezierCurveTo(-22, 26, -20, 0, 0, -30); g.bezierCurveTo(20, 0, 22, 26, 0, 36); g.fill(); g.restore(); }
function dumbbell(x, y, s, a = 1, rot = 0) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(s, s); line([[-50, 0], [50, 0]], K.ink, 10); rrect(-72, -26, 22, 52, 6, K.ink, null); rrect(50, -26, 22, 52, 6, K.ink, null); g.restore(); }
function sofa(x, gy, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; rrect(x - 170, gy - 150, 340, 90, 30, '#c9b8e6', K.ink, 6); rrect(x - 200, gy - 80, 400, 70, 24, '#b6a1dc', K.ink, 6); line([[x - 170, gy - 10], [x - 170, gy]], K.ink, 10); line([[x + 170, gy - 10], [x + 170, gy]], K.ink, 10); g.restore(); }
const sit = () => ({ legs: [[1.45, 1.45], [1.35, 1.4]], arms: [[.3, .9], [.1, .7]], amp: 0 });


// ---------- kho đạo cụ chung (kỹ thuật, sinh lý, cân nặng, tập luyện, chấn thương, dinh dưỡng, trang bị, thi đấu, phục hồi) ----------
const HEART_P = () => { g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-60, -10, -40, -60, 0, -30); g.bezierCurveTo(40, -60, 60, -10, 0, 30); };
function heart(x, y, s, t, bpm = 70, a = 1, lab = true) { if (a <= 0) return; const ph = (t * bpm / 60) % 1, b = 1 + .18 * Math.exp(-ph * 9); g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s * b, s * b); g.fillStyle = K.red; g.strokeStyle = K.ink; g.lineWidth = 4 / s; HEART_P(); g.fill(); g.stroke(); g.restore(); if (lab) text(`${Math.round(bpm)} bpm`, x, y + 70 * s, 34 * s + 8, K.red, 700, 'center', a); }
function ecg(x, y, w, t, bpm, a = 1, col = K.green) { if (a <= 0) return; const pts = [], per = 60 / bpm; for (let i = 0; i <= 120; i++) { const u = i / 120, tt = t - (1 - u) * 2, ph = ((tt % per) + per) % per / per; const v = ph < .05 ? -ph * 400 : ph < .1 ? -20 + (ph - .05) * 1400 : ph < .15 ? 50 - (ph - .1) * 1000 : 0; pts.push([x + u * w, y + v]); } g.save(); g.globalAlpha *= a; line(pts, col, 6); g.restore(); }
function lungs(x, y, s, t, rate = 15, a = 1, col = '#f4a7b0') { if (a <= 0) return; const k = 1 + .12 * Math.sin(t * rate / 60 * 6.283); g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); line([[0, -110], [0, -40], [-30, -10]], K.ink, 8); line([[0, -40], [30, -10]], K.ink, 8);
  for (const sd of [-1, 1]) { g.save(); g.scale(sd * k, k); g.fillStyle = col; g.strokeStyle = K.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(14, -60); g.bezierCurveTo(70, -80, 90, 40, 70, 80); g.bezierCurveTo(50, 100, 20, 90, 14, 60); g.closePath(); g.fill(); g.stroke(); g.restore(); } g.restore(); }
function tank(x, y, w, h, level, lab, col = '#ffd36b', a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; rrect(x - w / 2, y - h, w, h, 18, '#fff', K.ink, 6); const lv = clamp(level); g.save(); g.beginPath(); g.roundRect(x - w / 2 + 6, y - 6 - (h - 12) * lv, w - 12, (h - 12) * lv, 12); g.fillStyle = lv < .25 ? K.red : col; g.fill(); g.restore();
  text(lab, x, y + 46, 34, K.ink, 700); text(Math.round(lv * 100) + '%', x, y - h / 2 + 14, 36, K.ink, 700); g.restore(); }
function wristWatch(x, y, s, lines, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); rrect(-40, -190, 80, 380, 20, '#2a2d36', null); circle(0, 0, 130, '#11151d', '#2a2d36', 18); lines.forEach((l, i) => text(l[0], 0, -40 + i * 52, l[1] || 44, l[2] || '#7dff9e', 700)); g.restore(); }
function gel(x, y, s, a = 1, col = '#ff8a3d') { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = K.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(-40, -70); g.lineTo(40, -70); g.lineTo(46, 60); g.lineTo(10, 70); g.lineTo(10, 90); g.lineTo(-10, 90); g.lineTo(-10, 70); g.lineTo(-46, 60); g.closePath(); g.fill(); g.stroke(); text('GEL', 0, 10, 30, '#fff', 700); g.restore(); }
function bottle(x, y, s, a = 1, lab = '', col = '#5aa9e6') { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); rrect(-40, -110, 80, 200, 26, col, K.ink, 5); rrect(-22, -140, 44, 34, 8, '#fff', K.ink, 5); if (lab) text(lab, 0, 10, 26, '#fff', 700); g.restore(); }
function clockFace(x, y, r, hh, mm, a = 1, lab = true) { if (a <= 0) return; g.save(); g.globalAlpha *= a; circle(x, y, r, '#fff', K.ink, 7); for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283; line([[x + Math.sin(an) * r * .82, y - Math.cos(an) * r * .82], [x + Math.sin(an) * r * .92, y - Math.cos(an) * r * .92]], K.ink, 4); }
  const ah = ((hh % 12) + mm / 60) / 12 * 6.283, am = mm / 60 * 6.283; line([[x, y], [x + Math.sin(ah) * r * .5, y - Math.cos(ah) * r * .5]], K.ink, 9); line([[x, y], [x + Math.sin(am) * r * .78, y - Math.cos(am) * r * .78]], K.red, 6); circle(x, y, 8, K.ink, null);
  if (lab) textBox(`${String(Math.floor(hh)).padStart(2, '0')}:${String(Math.floor(mm)).padStart(2, '0')}`, x, y + r + 50, 40, '#fff', K.ink); g.restore(); }
function sun(x, y, r, a = 1, t = 0) { if (a <= 0) return; g.save(); g.globalAlpha *= a; for (let i = 0; i < 10; i++) { const an = i / 10 * 6.283 + t * .3; line([[x + Math.cos(an) * r * 1.25, y + Math.sin(an) * r * 1.25], [x + Math.cos(an) * r * 1.55, y + Math.sin(an) * r * 1.55]], '#ffb52e', 7); } circle(x, y, r, '#ffd36b', null); g.restore(); }
function moon(x, y, r, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = '#f3e6a8'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x + r * .45, y - r * .2, r * .9, 0, Math.PI * 2); g.fill(); g.restore(); }
function stars(a = 1, seed = 2) { if (a <= 0) return; const R = rnd(seed); g.save(); g.globalAlpha *= a; for (let i = 0; i < 26; i++) circle(R() * W, R() * 700 + 80, 2 + R() * 4, '#fff', null); g.restore(); }
function night(a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = '#1b2440'; g.fillRect(-200, -200, W + 400, 1500); g.restore(); stars(a); }
function bedSleep(x, gy, t, a = 1, s = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; rrect(x - 200 * s, gy - 90 * s, 400 * s, 70 * s, 16, '#c9d6ee', K.ink, 6); line([[x - 200 * s, gy], [x - 200 * s, gy - 180 * s]], K.ink, 10); line([[x + 200 * s, gy], [x + 200 * s, gy - 120 * s]], K.ink, 10); circle(x - 140 * s, gy - 120 * s, 36 * s, '#fff', K.ink, 6);
  g.fillStyle = '#9fb7e0'; g.beginPath(); g.ellipse(x + 20 * s, gy - 100 * s, 150 * s, 40 * s + 4 * Math.sin(t * 2), 0, Math.PI, 0); g.fill(); g.stroke(); for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; text('z', x - 120 * s + k * 80, gy - 170 * s - k * 120, 40 + 20 * k, K.blue, 700, 'center', 1 - k); } g.restore(); }
function hill(x0, gy, w, h, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = '#d6e8d0'; g.beginPath(); g.moveTo(x0, gy); g.lineTo(x0 + w * .75, gy - h); g.lineTo(x0 + w, gy - h); g.lineTo(x0 + w, gy); g.closePath(); g.fill(); line([[x0, gy], [x0 + w * .75, gy - h], [x0 + w, gy - h]], K.ink, 7); g.restore(); }
function dnf(x, y, s, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); g.fillStyle = K.red; g.beginPath(); for (let i = 0; i < 8; i++) { const an = i / 8 * 6.283 + .39; i ? g.lineTo(Math.cos(an) * 90, Math.sin(an) * 90) : g.moveTo(Math.cos(an) * 90, Math.sin(an) * 90); } g.closePath(); g.fill(); g.strokeStyle = K.ink; g.lineWidth = 6; g.stroke(); text('DNF', 0, 18, 56, '#fff'); g.restore(); }
function knee(x, y, s, t, press = 0, a = 1) { if (a <= 0) return; const d = 18 * press; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#f6efe0'; g.strokeStyle = K.ink; g.lineWidth = 6; g.beginPath(); g.moveTo(-60, -320); g.lineTo(60, -320); g.lineTo(60, -70 + d); g.quadraticCurveTo(70, -20 + d, 0, -26 + d); g.quadraticCurveTo(-70, -20 + d, -60, -70 + d); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-60, 320); g.lineTo(60, 320); g.lineTo(60, 60); g.quadraticCurveTo(70, 20, 0, 26); g.quadraticCurveTo(-70, 20, -60, 60); g.closePath(); g.fill(); g.stroke();
  rrect(-70, -26 + d, 140, 22 - d * .4, 10, '#8fd0f0', K.ink, 4); rrect(-70, 6 + d * .4, 140, 22 - d * .4, 10, '#8fd0f0', K.ink, 4); text('sụn', 130, 10, 34, K.blue, 700); g.restore(); }
function arrow(x0, y0, x1, y1, col = K.ink, w = 8) { line([[x0, y0], [x1, y1]], col, w); const an = Math.atan2(y1 - y0, x1 - x0); line([[x1 - Math.cos(an - .5) * 26, y1 - Math.sin(an - .5) * 26], [x1, y1], [x1 - Math.cos(an + .5) * 26, y1 - Math.sin(an + .5) * 26]], col, w); }
function timeTag(s, a = 1) { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= a; g.font = `700 30px ${F}`; const tw = g.measureText(s).width + 40; rrect(222, 262, tw, 62, 16, '#11151d', null); text(s, 222 + tw / 2, 304, 30, '#ffd27a', 700); g.restore(); }
function thermo(x, y, h, level, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; rrect(x - 20, y - h, 40, h, 20, '#fff', K.ink, 6); circle(x, y + 10, 34, K.red, K.ink, 6); g.fillStyle = K.red; g.fillRect(x - 10, y - (h - 20) * clamp(level), 20, (h - 20) * clamp(level) + 10); g.restore(); }
function midsole(x, y, s, t, press = 0, a = 1, plate = false) { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); const h = 90 * (1 - .35 * press);
  rrect(-260, -h, 520, h, 30, '#fff3d6', K.ink, 6); for (let i = 0; i < 6; i++) { const xx = -210 + i * 84; line([[xx, -h + 14], [xx + 30, -h / 2], [xx, -14]], '#e0b95a', 5); } if (plate) line([[-240, -h / 2], [240, -h / 2 - 20]], K.ink, 10); rrect(-270, 0, 540, 26, 10, K.ink, null); g.restore(); }
function bib(x, y, w, num, a = 1) { if (a <= 0) return; const h = w * .7; g.save(); g.globalAlpha *= a; rrect(x - w / 2, y - h / 2, w, h, 10, '#fff', K.ink, 6); g.fillStyle = K.red; g.fillRect(x - w / 2 + 6, y - h / 2 + 6, w - 12, h * .22);
  circle(x - w / 2 + 16, y - h / 2 + 16, 5, '#fff', K.ink, 2); circle(x + w / 2 - 16, y - h / 2 + 16, 5, '#fff', K.ink, 2); text(String(num), x, y + h * .28, h * .45, K.ink, 700); g.restore(); }
