// Nhận yêu cầu làm video từ tab Marketing của AIAC, báo tiến độ, nộp vào tab Duyệt. Kho này công khai nên KHÔNG in nội dung tài liệu ra nhật ký.
// node yeu-cau/may.mjs lay | buoc <số> | nop | hong
import fs from 'node:fs';
const MAY = process.env.MAY, [, , viec, so] = process.argv, nghi = ms => new Promise(r => setTimeout(r, ms));
const the = async () => { const r = await fetch(process.env.ACTIONS_ID_TOKEN_REQUEST_URL + '&audience=aiac-video', { headers: { Authorization: 'Bearer ' + process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN } }); if (!r.ok) throw Error('Không lấy được chữ ký GitHub: ' + r.status); return (await r.json()).value; };
async function goi(x, lan = 3) { let loi; for (let i = 0; i < lan; i++) { try { const r = await fetch(MAY, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ gh: await the(), ...x }), signal: AbortSignal.timeout(300000) }), t = await r.text(); let j; try { j = JSON.parse(t); } catch { throw Error('Máy chủ trả lời lạ, mã ' + r.status); } if (!j.ok) { const e = Error(j.msg); e.dung = 1; throw e; } return j; } catch (e) { loi = e; if (e.dung) break; if (i < lan - 1) await nghi(15000); } } throw loi; }
const id = () => JSON.parse(fs.readFileSync('yc.json', 'utf8')).id;
/** dòng cuối nhật ký -> câu báo cho người dùng, kèm cờ: hết lượt miễn phí trong ngày, hay lỗi không nên làm lại */
export function dich(nk) {
  if (/báo lỗi 429|Hết lượt miễn phí/.test(nk)) return { het: 1, loi: 'Hết lượt miễn phí của Google hôm nay, máy tự làm tiếp sau 15 giờ.' };
  const d = (nk.match(/^KHÔNG LÀM ĐƯỢC: (.+)$/m) || [])[1]; if (d) return { dung: 1, loi: d.slice(0, 220) };
  if (/chưa đạt sau 8 vòng/.test(nk)) return { loi: 'Kịch bản chưa qua được phần soát số liệu.' }; if (/Google bận quá lâu|báo lỗi 5\d\d/.test(nk)) return { loi: 'Máy viết của Google đang bận.' };
  if (/chỉ khớp \d+%|CHƯA ĐẠT/.test(nk)) return { loi: 'Giọng đọc hoặc hình chưa đạt khi máy tự soát.' }; return { loi: 'Máy dựng bị lỗi.' };
}
async function main() {
  if (viec === 'lay') { const { yc } = await goi({ l: 'yc' }); if (yc) { fs.writeFileSync('yc.json', JSON.stringify(yc)); fs.writeFileSync('hoc.json', JSON.stringify(yc.hoc || [])); } fs.appendFileSync(process.env.GITHUB_OUTPUT, `co=${yc ? 1 : 0}\nkieu=${yc ? yc.kieu : ''}\n`); console.log(yc ? 'Có một yêu cầu.' : 'Chưa có yêu cầu nào.'); }
  else if (viec === 'buoc') await goi({ l: 'ycBuoc', id: id(), b: +so }, 2).catch(e => console.log('Chưa báo được tiến độ:', e.message));
  else if (viec === 'nop') { const v = JSON.parse(fs.readFileSync('nop.json', 'utf8')); await goi({ l: 'ycNop', id: id(), t: v.t, chu: v.chu, b: fs.readFileSync('video.mp4').toString('base64') }); console.log('Đã đưa video vào tab Duyệt.'); }
  else if (viec === 'hong') { const d = dich(fs.existsSync('nhat-ky.txt') ? fs.readFileSync('nhat-ky.txt', 'utf8') : ''); await goi({ l: 'ycHong', id: id(), ...d }); console.log('Chưa làm được:', d.loi); }
}
if (process.argv[1]?.replace(/\\/g, '/').endsWith('yeu-cau/may.mjs')) main().catch(e => { console.error(e.message); process.exit(1); });
