// GSAP cho người que (chủ kênh chốt 14/12/2026): mỗi cảnh dựng một timeline GSAP TẠM DỪNG, mỗi khung hình gọi tl.time(t)
// rồi vẽ canvas theo các giá trị GSAP tính ra → render từng khung vẫn đúng. Dùng ease có đà: back.out, elastic.out, bounce.out,
// expo.inOut, steps(n); motionPath cho vật bay theo đường cong; stagger cho từng món lần lượt.
gsap.registerPlugin(MotionPathPlugin, CustomEase);
const TLS = {};
// gtl('khóa', (tl, o) => { ...dựng... }) → { tl, o }; nhớ gọi tl.time(t) mỗi khung trước khi đọc o
function gtl(key, build) { if (!TLS[key]) { const o = {}, tl = gsap.timeline({ paused: true }); build(tl, o); TLS[key] = { tl, o }; } return TLS[key]; }
// tiêu đề rơi từng chữ, nảy back.out (kiểu SplitText)
function titleTl(tl, o, n, at = 0) { o.box = 0; tl.to(o, { box: 1, duration: .25, ease: 'power2.out' }, at); for (let i = 0; i < n; i++) { o['w' + i] = 0; tl.to(o, { ['w' + i]: 1, duration: .45, ease: 'back.out(2.6)' }, at + .08 + i * .07); } }
function dropTitle(s, x, y, size, fg, bg, L) { g.save(); g.font = `700 ${size}px ${F}`; const words = s.split(' '), ws = words.map(w => g.measureText(w).width), sp = size * .32, tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1) + size * .9; g.restore();
  g.save(); g.globalAlpha *= clamp(L.box); rrect(x - tot / 2, y - size * .78, tot, size * 1.5, 22, bg, null, 0); g.restore(); let cx = x - tot / 2 + size * .45;
  words.forEach((w, i) => { const k = L['w' + i] ?? 1; g.save(); g.globalAlpha *= clamp(k); g.translate(cx + ws[i] / 2, y + (1 - k) * -90); g.rotate((1 - k) * (i % 2 ? .25 : -.25)); g.font = `700 ${size}px ${F}`; g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(w, 0, size * .05); g.restore(); cx += ws[i] + sp; }); }
// thay cho textBox(s, 540, 300, size, fg, bg, ss(seg(t, 0, .3))) ở đầu cảnh
function gTitle(s, x, y, size, fg, bg, t, at = 0) { const { tl, o } = gtl('T|' + s + '|' + at, (tl, o) => titleTl(tl, o, s.split(' ').length, at)); tl.time(t); dropTitle(s, x, y, size, fg, bg, o); }
// vẽ f() tại (x,y) với tỉ lệ sc, góc rot (dùng cho vật bật ra elastic)
function popAt(x, y, sc, rot, f) { if (sc <= .001) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); f(); g.restore(); }
// một giá trị 0→1 theo ease GSAP trong khoảng [a, a+dur] (khỏi dựng timeline cho việc nhỏ)
const EZ = {}; function ez(t, a, dur, ease = 'back.out(2)') { const f = EZ[ease] || (EZ[ease] = gsap.parseEase(ease)); return f(clamp((t - a) / dur)); }
