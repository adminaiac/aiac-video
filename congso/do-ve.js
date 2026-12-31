
function stamp(s, x, y, size, col, k, rot = -.12) { if (k <= 0) return; const sc = 1 + 1.2 * (1 - back(k)); g.save(); g.globalAlpha *= clamp(k); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.font = `700 ${size}px ${F}`; const w = g.measureText(s).width + size * .8;
  rrect(-w / 2, -size * .75, w, size * 1.5, 18, '#fff', col, 10); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, size * .05); g.restore(); }
function painMeter(x, y, h, v, a = 1, lab = '') { if (a <= 0) return; g.save(); g.globalAlpha *= a; rrect(x - 40, y - h, 80, h, 20, '#fff', K.ink, 6); rrect(x - 30, y - 10 - (h - 20) * v, 60, Math.max(1, (h - 20) * v), 14, v > .6 ? K.red : (v > .3 ? '#ff8a3d' : K.green), null); if (lab) text(lab, x, y + 50, 36, K.ink, 700); g.restore(); }
function person(x, y, s, col, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; circle(x, y - 40 * s, 22 * s, col, null); rrect(x - 26 * s, y - 12 * s, 52 * s, 70 * s, 20 * s, col, null); g.restore(); }
function redCross(x, y, s, a = 1) { if (a <= 0) return; g.save(); g.globalAlpha *= a; circle(x, y, 90 * s, '#fff', K.red, 10 * s); rrect(x - 22 * s, y - 62 * s, 44 * s, 124 * s, 6 * s, K.red, null); rrect(x - 62 * s, y - 22 * s, 124 * s, 44 * s, 6 * s, K.red, null); g.restore(); }
function phaseOf(t, spd) { let p = 0; for (let u = 0; u < t; u += 1 / 30) p += spd(u) / 30; return p; }
const A = (a, f) => { if (a <= 0) return; g.save(); g.globalAlpha *= clamp(a); f(); g.restore(); };
const at = (x, y, s, f, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); f(); g.restore(); };
const k_ = (t, a, w = .4) => ss(seg(t, a, a + w));
const mix = (a, b, k) => { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), p = h(a), q = h(b); return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], clamp(k)))).join(',')})`; };
function bubble(s, x, y, w, a = 1) { A(a, () => { rrect(x - w / 2, y - 55, w, 110, 40, '#fff', K.ink, 6); circle(x - w * .3, y + 85, 16, '#fff', K.ink, 5); circle(x - w * .36, y + 122, 9, '#fff', K.ink, 4); text(s, x, y + 15, 42, K.ink, 700); }); }
function calPage(x, y, w, top, big, a = 1, col = K.red) { A(a, () => { rrect(x - w / 2, y - w / 2, w, w, 20, '#fff', K.ink, 7); g.save(); g.beginPath(); g.roundRect(x - w / 2 + 4, y - w / 2 + 4, w - 8, w * .28, [16, 16, 0, 0]); g.fillStyle = col; g.fill(); g.restore(); text(top, x, y - w * .3, w * .15, '#fff', 700); text(big, x, y + w * .3, w * .42, K.ink, 700); }); }
const SCR = '#f4f6fa', COF = '#6b4a2b';
const NAU = '#f2b632', WA = '#5aa9e6', OR = '#ff8a3d', PU = '#6a5acd', EL = 'elastic.out(1,0.5)', XA = '#5b6172', NAV = '#26314f';
const PATH = (f, col, w = 9) => { g.beginPath(); f(); g.fillStyle = col; g.fill(); g.strokeStyle = K.ink; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); };
const XD = '#1f8f3a', DO = '#b51f1f', CAM = '#ff8a3d', XL = '#3f9fd8', TIMM = '#8a5cc7', NAVY = '#26314f';
const demSo = (a, b, k) => Math.round(lerp(a, b, clamp(k)));
const DT0 = '#11151d';
function so2(x, y, s, lab, col = K.blue, mo = 0) { at(x, y, s, () => { rrect(-150, -200, 300, 400, 18, col, K.ink, 12); rrect(-150, -200, 46, 400, 10, 'rgba(0,0,0,.25)', null); rrect(-70, -130, 190, 100, 10, '#fff', K.ink, 7); lab.split('|').forEach((q, i, a) => text(q, 25, -65 - (a.length - 1) * 20 + i * 42, a.length > 1 ? 38 : 48, K.ink)); }); }
function toKhai(x, y, s, ten, k = 1, rot = 0, col = XD) { popAt(x, y, k * s, rot, () => { rrect(-190, -260, 380, 520, 18, '#fff', K.ink, 11); g.fillStyle = col; g.beginPath(); g.roundRect(-184, -254, 368, 96, [13, 13, 0, 0]); g.fill(); text(ten, 0, -186, ten.length > 9 ? 44 : 56, '#fff'); for (let i = 0; i < 5; i++) { line([[-150, -105 + i * 62], [30 - (i % 2) * 40, -105 + i * 62]], '#c5cad6', 12); rrect(80, -127 + i * 62, 70, 42, 8, '#eef1f6', K.ink, 5); } }); }