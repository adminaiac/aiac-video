// node bantin/viet.mjs : đọc các bài AIAC đã đăng công khai trong 15 ngày -> viec.json (kịch bản Bản tin AIAC) cho google_doc.py và dung.mjs.
// Chỉ dùng bài chị đã duyệt đăng. Mỗi con số phải có trong bài. Không đạt thì dừng, sáng mai chạy lại.
import fs from 'node:fs'; import { hoi } from '../may-viet.mjs';
const WEB = 'https://www.aiac.com.vn', DT = '0914 881 612', NGAY = 15, doc = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const nay = new Date(Date.now() + 7 * 36e5), iso = d => d.toISOString().slice(0, 10), vn = s => s.split('-').reverse().map(Number).join('/'), den = iso(nay), tu = iso(new Date(nay - (NGAY - 1) * 864e5));
const chuan = s => String(s).normalize('NFC').toLowerCase().replace(/[“”"'‘’.,;:!?…()\-–|]/g, ' ').replace(/\s+/g, ' ').trim(), tieng = s => chuan(s).split(' ').filter(Boolean).length;
const thao = s => s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
export function tach(h) { // một trang bài viết -> chữ thuần, bỏ biểu mẫu mời gọi ở cuối
  const t = thao((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '').replace(/<[^>]+>/g, '').trim(), ngay = (h.match(/"datePublished":"(\d{4}-\d\d-\d\d)/) || [])[1] || '';
  const nd = thao(((h.match(/<article class="nd">([\s\S]*?)(?:<section class="moi"|<\/article>)/) || [])[1] || '').replace(/<\/(p|li|h2|h3|tr|ul|table)>/g, '\n').replace(/<\/t[dh]>/g, ' | ').replace(/<[^>]+>/g, '')).replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim(); return { t, ngay, nd };
}
async function lay() {
  const x = await (await fetch(WEB + '/sitemap.xml')).text(), ds = [...x.matchAll(/<loc>[^<]*(\/tin\/[^<]+)<\/loc><lastmod>([\d-]+)/g)].filter(m => m[2] >= tu).map(m => m[1]), r = [];
  for (const u of ds.slice(0, 24)) { const p = await fetch(WEB + u); if (!p.ok) continue; const b = tach(await p.text()); if (b.t && b.nd.length > 300 && b.ngay >= tu && b.ngay <= den) r.push({ ...b, u }); } return r;
}
export const soTrong = s => [...String(s).matchAll(/\d[\d.,/]*\s*(?:%|triệu|tỷ|tỉ|nghìn|đồng|lần)|\d+(?:[.,/]\d+)*/giu)].map(m => m[0].replace(/[.,/]+$/, '').replace(/\s+/g, ' ').trim());
export function coSo(k, kho) { const m = k.match(/^([\d.,/]+)\s*(\D*)$/), n = m[1].replace(/[.,/]+$/, ''), d = m[2].trim().toLowerCase().replace(/^đồng$/, /\d[.]\d{3}/.test(n) ? '' : 'đồng'), e = n.split('/').map(x => /^\d+$/.test(x) ? '0?' + +x : x.replace(/[.]/g, '\\.')).join('/'); return new RegExp('(?<![\\d.,/])' + e + (d ? '\\s*' + d.replace('tỉ', 'tỷ') : '(?![\\d])'), 'iu').test(kho); }
/** bỏ lỗi người soát bắt nhầm: dòng ngày, hoặc câu chép từ bài mà kịch bản không hề nói */
export const dung = (sai, p, kho) => { const noi = chuan(JSON.stringify(p).replace(/\\n/g, ' ')), K = chuan(kho); return sai.filter(x => { const c = chuan(x.cau || ''); return !/^hôm nay là/.test(c) && !(!noi.includes(c) && K.includes(c)); }); };
const KIEU = { moc: 'nu', dap: 'nam', chuyen: 'nu', hoi: 'nu', the: 'nam', tru: 'nam', cong: 'nam', sosanh: 'nam', viec: 'nam', cuoi: 'nu' }, VD = /^\d[\d.,]* (triệu|tỷ|nghìn|đồng)$/;
export const tien = s => { const m = String(s || '').trim().match(/^([\d.,]+)\s*(tỷ|triệu|nghìn|đồng)?$/); return m ? parseFloat(m[1].replace(/\./g, '').replace(',', '.')) * ({ 'tỷ': 1e9, 'triệu': 1e6, 'nghìn': 1e3 }[m[2]] || 1) : NaN; };
export const chuHien = c => [c.dau, c.cau, c.bot?.nhan, ...[...(c.hang || []), c.chot, c.goc, c.bot, c.con, c.a, c.b, c.tong, c.moc].filter(Boolean).flatMap(h => [h.t, h.g])].filter(Boolean);
/** kịch bản hỏi đáp hai người: nữ hỏi thay khách, nam trả lời. yc: video theo yêu cầu, một nguồn */
export function soat(p, kho, yc) {
  const l = [], c = Array.isArray(p.canh) ? p.canh : [], lo = s => l.push(s), K = chuan(kho), vd = Array.isArray(p.vi_du) ? p.vi_du : [], dai = (t, s, n, ten) => { if (String(s || '').length > n) lo(`${t}${ten} tối đa ${n} ký tự: ${s}`); };
  if (!p.tieu_de || p.tieu_de.length > 70) lo('tieu_de phải có, không quá 70 ký tự'); if (!p.loi_dang || p.loi_dang.length < 200 || p.loi_dang.length > 1100) lo('loi_dang dài 200 đến 1100 ký tự'); if (c.length < 9 || c.length > 15) lo('cần 9 đến 15 cảnh');
  if (!/^Chị \p{Lu}\p{Ll}{1,5}$/u.test(p.nhan_vat || '')) lo('nhan_vat phải là "Chị" cộng một tên, như Chị Hoa');
  if (c[0]?.kieu !== 'moc') lo('cảnh 1 phải là moc'); if (c[1]?.kieu !== 'dap') lo('cảnh 2 phải là dap'); if (c[2]?.kieu !== 'chuyen') lo('cảnh 3 phải là chuyen'); if (c.at(-1)?.kieu !== 'cuoi') lo('cảnh cuối phải là cuoi'); if (c.at(-2)?.kieu !== 'viec') lo('cảnh ngay trước cảnh cuối phải là viec');
  for (const k of ['moc', 'dap', 'chuyen', 'viec', 'cuoi']) if (c.filter(x => x.kieu === k).length !== 1) lo(`đúng một cảnh ${k}`); const soHoi = c.filter(x => x.kieu === 'hoi').length; if (soHoi < 2 || soHoi > 5) lo('cần 2 đến 5 cảnh hoi'); if (!c.some(x => ['tru', 'cong', 'sosanh'].includes(x.kieu))) lo('cần ít nhất một cảnh tru, cong hoặc sosanh để người xem thấy ra con số hay khác biệt');
  let n = 0; c.forEach((x, i) => { const t = `cảnh ${i + 1}: `, H = Array.isArray(x.hang) ? x.hang : []; if (!KIEU[x.kieu]) return lo(t + 'kieu lạ'); if (x.ai !== KIEU[x.kieu]) lo(t + `kieu ${x.kieu} thì ai phải là ${KIEU[x.kieu]}`); if (i && x.kieu === 'hoi' && c[i - 1].kieu === 'hoi') lo(t + 'hai cảnh hoi liền nhau');
    if (['chuyen', 'the', 'tru', 'cong', 'sosanh', 'viec'].includes(x.kieu) && !x.dau) lo(t + 'thiếu dau'); dai(t, x.dau, 30, 'dau'); dai(t, x.cau, x.kieu === 'moc' ? 34 : 26, 'cau'); if (['moc', 'chuyen', 'hoi', 'cuoi'].includes(x.kieu) && !x.cau) lo(t + 'thiếu cau'); if (['moc', 'chuyen', 'hoi'].includes(x.kieu) && !/\?/.test(x.loi || '')) lo(t + 'lời phải có câu hỏi'); if (x.kieu === 'hoi' && !['vui', 'lo'].includes(x.mat)) lo(t + 'mat phải là vui hoặc lo');
    const so = { moc: [0, 2], dap: [1, 1], chuyen: [0, 1], the: [2, 4], sosanh: [2, 2], viec: [2, 4], cuoi: [1, 1] }[x.kieu]; if (so && (H.length < so[0] || H.length > so[1])) lo(t + `hang cần ${so[0]} đến ${so[1]} mục`);
    for (const h of [...H, x.chot, x.goc, x.bot, x.con, x.a, x.b, x.tong, x.moc].filter(Boolean)) { if (!h.t) lo(t + 'mục thiếu t'); dai(t, h.t, 26, 't'); dai(t, h.g, x.kieu === 'viec' ? 24 : 18, 'g'); } if (['moc', 'dap', 'chuyen', 'sosanh', 'cuoi'].includes(x.kieu) && H.some(h => !h.g)) lo(t + 'g không được trống'); if (x.kieu === 'the' && H.some(h => h.g) && H.some(h => !h.g)) lo(t + 'các hang phải cùng có g hoặc cùng trống g');
    const tinh = (ten, f) => { if (ten.some(k => !x[k])) return lo(t + `cần đủ ${ten.join(', ')}`); const v = ten.map(k => tien(x[k].g)); if (v.some(Number.isNaN)) return lo(t + 'g phải là số tiền kèm đơn vị, như "30 triệu"'); if (Math.abs(f(v)) > Math.max(...v) * .002) lo(t + 'phép tính sai: ' + ten.map(k => x[k].g).join(' ; ')); };
    if (x.kieu === 'tru' || x.kieu === 'cong') for (const k of ['goc', 'bot', 'con', 'a', 'b', 'tong']) if (x[k]?.g?.length > 11) lo(t + 'số trong phép tính viết gọn, tối đa 11 ký tự, như "5,7 triệu" (khai trong vi_du nếu bài viết kiểu khác): ' + x[k].g); dai(t, x.bot?.nhan, 6, 'bot.nhan'); if (x.kieu === 'tru') tinh(['goc', 'bot', 'con'], ([a, b, d]) => a - b - d); if (x.kieu === 'cong') { tinh(['a', 'b', 'tong'], ([a, b, d]) => a + b - d); if (x.moc && Number.isNaN(tien(x.moc.g))) lo(t + 'moc.g phải là số tiền'); }
    const m = tieng(x.loi || ''), tran = x.ai === 'nu' ? 32 : 48; n += m; if (m < 4 || m > tran) lo(t + `lời ${m} tiếng, phải 4 đến ${tran}`); if (/[()\[\]*_#]|—|–/.test(x.loi) || /\d+\/\d+/.test(x.loi) || /(Nghị định|Thông tư|Nghị quyết|Khoản|Điều) \d/i.test(x.loi)) lo(t + 'lời không đọc ký hiệu, số văn bản; ngày viết kiểu "ngày 1 tháng 1": ' + x.loi); if (/[A-ZĐ]{3,}/.test((x.loi || '').replace(/AIAC|GTGT|TNCN|TNDN|BHXH/g, ''))) lo(t + 'chữ viết tắt khó đọc'); if (i && tieng(x.noi || '') < 3) lo(t + 'thiếu noi, phải nói rõ cảnh này nối từ cảnh trước ra sao'); if (/chào (các )?(bạn|anh|chị)|bản tin AIAC/i.test(x.loi || '')) lo(t + 'không tự viết lời chào, máy tự chèn sau cảnh 2');
  });
  if (n < 215 || n > 305) lo(`tổng lời ${n} tiếng, phải 215 đến 305, Facebook chỉ nhận video tới 90 giây`); if (!/AIAC/.test(c.at(-1)?.loi || '') || !(c.at(-1)?.loi || '').includes(DT)) lo('lời cảnh cuoi phải có AIAC và số ' + DT); if (p.nhan_vat && !c.slice(2).some(x => (x.loi || '').includes(p.nhan_vat.slice(4)))) lo('lời phải nhắc tên ' + p.nhan_vat);
  const het = [p.tieu_de, p.loi_dang, ...c.flatMap(x => [x.loi, ...chuHien(x)])].filter(Boolean);
  for (const s of het) { if (/hôm nay|hôm qua|ngày mai|ngày kia|tuần này|tuần sau|tuần tới/i.test(s)) lo('video đăng sau vài ngày, đừng nói hôm nay, ngày mai, tuần này; nói rõ ngày: ' + s.slice(0, 80)); if (/đi tù|tù tội|phạt nặng|truy tố|trốn thuế|cán bộ thuế/i.test(s)) lo('lời không được dùng: ' + s); if (/\p{Extended_Pictographic}|https?:/u.test(s)) lo('không dùng biểu tượng, đường dẫn: ' + s.slice(0, 60)); if (/(một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|trăm)\s+(phần trăm|triệu|tỷ)/i.test(s)) lo('số phải viết bằng chữ số: ' + s.slice(0, 80)); }
  vd.forEach(v => { if (!VD.test(v)) lo('vi_du chỉ được là số tiền tự đặt để tính thử, như "100 triệu": ' + v); }); if (vd.length > 10) lo('vi_du tối đa 10 số'); if (vd.length && !/ví dụ|giả sử|trong video/i.test(p.loi_dang || '')) lo('có số tự đặt thì loi_dang phải nói rõ là ví dụ');
  const k2 = kho.replace(/tỉ/g, 'tỷ') + `\n${vd.join('\n')}` + (yc ? `\n${DT}` : `\n${vn(tu)} ${vn(den)} ${NGAY} ngày ${DT}`); for (const s of het) for (const k of soTrong(s.replaceAll(DT, ''))) if (!coSo(k, k2) && !(/^\d$/.test(k) && /(tin|việc|điểm|thay đổi|bước|chuyện)/i.test(s))) lo(`số ${k} trong "${s.slice(0, 90)}" không có trong bài, cũng không khai trong vi_du`);
  if (!Array.isArray(p.can_cu) || p.can_cu.length < (yc ? 2 : 3)) lo(`can_cu cần ít nhất ${yc ? 2 : 3} mục`); else p.can_cu.forEach(q => { if (tieng(q.nguon || '') < 4 || !K.includes(chuan(q.nguon))) lo('can_cu.nguon không phải trích nguyên văn: ' + q.nguon); }); return l;
}
// Chị duyệt 1/1/2027: câu hỏi của khách trước, rồi lời chào (máy chèn), một người một chuyện, hai người hỏi đáp, số tiền thật, một lời mời. Dùng chung cho Bản tin và video theo yêu cầu
export const MACH = `CÁCH KỂ, QUAN TRỌNG NHẤT. Hai người dẫn: bạn nữ (ai "nu") hỏi thay khách, bạn nam (ai "nam") là người tư vấn thuế, trả lời. Họ nói chuyện với nhau, không đọc bài. Người xem chưa từng học thuế, nghe một lần phải hiểu và kể lại được.
- Cảnh 1 (moc): bạn nữ hỏi đúng câu khách hay hỏi, dính tới tiền, có số nếu được. Cảnh 2 (dap): bạn nam trả lời ngay trong một câu ngắn. Lời chào "Chào các bạn. Đây là bản tin AIAC." máy tự chèn sau cảnh 2, KHÔNG viết.
- Cảnh 3 (chuyen): giới thiệu MỘT người là nhan_vat (chị chủ tiệm, chủ công ty nhỏ) đang gặp đúng chuyện đó. Cả video theo người này tới cuối.
- Sau đó hỏi rồi đáp: mỗi câu hỏi của bạn nữ nảy ra từ câu vừa nghe, như "Tính cụ thể ra sao anh?", "Vậy cứ dưới mức đó là yên tâm?", "Lỡ vượt thì sao?". Bạn nam nói bằng lời thường, tính từng bước, rồi nói nghĩa là được gì, mất gì.
- Chọn ĐÚNG 2 ý ảnh hưởng tới tiền hoặc việc của người xem nhiều nhất: một ý trả lời câu hỏi đầu, một ý là chỗ nhiều người dễ sai. Ý còn lại bỏ khỏi video, tóm trong lời đăng.
- Có ít nhất một cảnh ra con số: tru (gốc trừ bớt còn), cong (hai khoản cộng lại, so với mốc) hoặc sosanh (trước và sau). Tài liệu có số để tính thì dùng đúng số đó. Không có thì được tự đặt số tiền tròn cho nhan_vat để tính thử theo đúng mức, tỷ lệ trong tài liệu; mọi số tự đặt và số tính ra phải khai đủ trong vi_du. TUYỆT ĐỐI không tự đặt tỷ lệ, mốc, ngày, mức phạt.
- Từ trong nghề thì nói bằng lời thường hoặc giải thích ngay. Không kể tên mẫu biểu. Mỗi câu một ý, không quá 20 tiếng. Nói mức phạt thì kèm trường hợp được miễn nếu tài liệu có.
- Gần cuối (viec): 2 đến 4 việc rút ra từ các ý vừa giảng. Cuối (cuoi): MỘT lời mời làm một việc, như gửi video cho kế toán, rồi nhắn AIAC.
- Mỗi cảnh từ cảnh 2 ghi trường "noi": một câu ngắn nói cảnh này nối từ cảnh trước ra sao (chỉ để soát, không đọc lên).`;
const LUAT = `Bạn là biên tập viên "Bản tin AIAC", video dọc ngắn mỗi tuần một số của công ty kế toán, thuế AIAC ở TP.HCM. Người xem là chủ doanh nghiệp nhỏ và hộ kinh doanh, bận, không rành luật.
VIỆC: tóm lại tình hình 15 ngày qua rồi PHÂN TÍCH: các tin này nối với nhau ra sao, ai được lợi, ai phải để ý, tiền và việc của họ thay đổi thế nào. Không đọc lại từng bài.
CÁCH LÀM:
1. Câu hỏi đầu là điều khách hay hỏi nhất từ các tin 15 ngày qua.
2. Chọn đúng 2 chuyện (nhiều lắm là 3) ảnh hưởng nhiều người nhất và dính tới nhau, gộp các bài cùng chuyện. Mỗi chuyện: điều gì đổi, đổi từ khi nào, nghĩa là gì với người xem.
3. Tiếng Việt miền Nam tự nhiên, câu ngắn, mỗi câu một ý. Không dọa, không chê cơ quan nhà nước, không hứa giảm thuế.
LUẬT PHẢI ĐÚNG: chỉ dùng điều có trong CÁC BÀI. Không thêm, không suy ra, không làm tròn; riêng số tiền ví dụ của nhan_vat được tự đặt như trên. Giữ điều kiện đi kèm, ví dụ giảm thuế cho ai. Bài nói chưa rõ thì bản tin cũng nói chưa rõ hoặc bỏ. Số viết bằng chữ số. Không nói hôm nay, ngày mai, tuần này vì video đăng sau vài ngày; nói rõ ngày.
${MACH}`;
/** mẫu JSON dùng chung. nguon: tên phần tài liệu để trích */
export const mauJson = (nguon, it) => `Trả về đúng một JSON:
{"tieu_de":"tối đa 70 ký tự, nói điều đáng xem nhất","nhan_vat":"Chị Hoa","vi_du":["100 triệu"],"canh":[{"ai":"nu","kieu":"moc","noi":"...","hang":[{"t":"nhãn","g":"giá trị"}],"cau":"câu hỏi rút gọn","loi":"lời nói"}],"loi_dang":"lời đăng Facebook 200 đến 1100 ký tự: mở bằng câu hỏi của khách, tóm các ý, số tự đặt thì nói rõ là ví dụ, kết bằng một câu hỏi. Không biểu tượng, không đường dẫn","can_cu":[{"y":"ý nói trong video","nguon":"trích NGUYÊN VĂN một đoạn liền trong ${nguon}, từ 4 tiếng trở lên"}]}
CÁC KIEU (ai cố định; mọi t tối đa 26 ký tự, g tối đa 18 ký tự, dau tối đa 30 ký tự, cau tối đa 26 ký tự):
- moc (nu, cảnh 1): hang 0 đến 2 mục, cau tối đa 34 ký tự là câu hỏi rút gọn.
- dap (nam, cảnh 2): hang đúng 1 mục, g là câu trả lời thật ngắn, như "30 triệu" hay "Không bắt buộc".
- chuyen (nu, cảnh 3): dau như "Chuyện của chị Hoa", hang 0 đến 1 mục, cau là điều chị ấy thắc mắc.
- hoi (nu, 2 đến 5 cảnh, không liền nhau): mat "vui" hoặc "lo", cau là câu hỏi rút gọn.
- the (nam): dau, mau "xanh" hoặc "do", hang 2 đến 4 mục (cùng có g, hoặc cùng để g trống), có thể thêm chot {"t","g"} là con số chốt hiện to cuối cảnh.
- tru (nam): dau, goc, bot, con, mỗi cái {"t","g"} với g là số tiền cùng đơn vị; bot có thêm nhan như "-30%". goc trừ bot phải bằng con. Số viết gọn, tối đa 11 ký tự, như "5,7 triệu".
- cong (nam): dau, a, b, tong, g là số tiền cùng đơn vị; có thể thêm moc {"t":"mốc 10 tỷ","g":"10 tỷ"} nếu để so với mốc, và cau là kết luận. a cộng b phải bằng tong.
- sosanh (nam): dau, hang đúng 2 mục: trước rồi sau.
- viec (nam, ngay trước cảnh cuối): dau, hang 2 đến 4 mục, t là việc, g là nói thêm, tối đa 24 ký tự.
- cuoi (nu, cảnh cuối): hang đúng 1 mục như {"t":"Gửi video này cho","g":"kế toán của bạn"}, cau như "Cần tính thử, nhắn AIAC", lời có "AIAC" và "${DT}".
- 10 đến 14 cảnh, tổng lời 230 đến 290 tiếng; lời nu tối đa 32 tiếng, lời nam tối đa 48 tiếng. can_cu từ ${it} mục.
- Chữ trên hình phải được nói trong lời của chính cảnh đó, hang theo đúng thứ tự nói. Lời không đọc số văn bản; ngày đọc kiểu "ngày 1 tháng 1".`;
const MAU = mauJson('CÁC BÀI', 3);
async function main() {
  const bai = await lay(), co = process.argv[2] && doc(process.argv[2]); /* có tệp soạn sẵn thì chỉ soát rồi dựng thử */ console.log(`Từ ${tu} đến ${den}: ${bai.length} bài`); if (bai.length < 3) throw Error('Chưa đủ 3 bài mới, chưa làm bản tin.');
  const kho = bai.map((b, i) => `[Bài ${i + 1}, đăng ${vn(b.ngay)}] ${b.t}\n${b.nd}`).join('\n\n'), truoc = doc('bantin/so.json').tin.slice(-8).map(x => `${x.ngay}: ${x.tieu_de}`).join('\n');
  const de = `HÔM NAY LÀ ${vn(den)}, video đăng trong khoảng một tuần tới. Mốc nào đã qua thì nói là đã qua.\n\nCÁC BÀI AIAC ĐÃ ĐĂNG 15 NGÀY QUA:\n${kho}\n\nCÁC BẢN TIN TRƯỚC (mỗi tuần một số; phải chọn chuyện khác hẳn, không kể lại chủ đề đã làm):\n${truoc || 'chưa có'}\n\n${MAU}\n\nVÍ DỤ một số đạt yêu cầu. Học cách nói, độ dài và mẫu JSON; KHÔNG chép số liệu, ý của ví dụ nếu CÁC BÀI không nói:\n${fs.readFileSync('dan/mau.json', 'utf8')}`; let p = co || await hoi(LUAT, de, .9), loi = [];
  if (co) { loi = soat(p, kho); if (loi.length) throw Error(loi.join('\n')); } else {
  const ch = await hoi('Bạn là chủ một cửa hàng nhỏ, đang lướt Facebook, khó tính, không rành thuế.', `Đọc kịch bản bản tin này. Chỉ ra 3 đến 5 chỗ yếu nhất: chỗ nào khó hiểu, chỗ nào chỉ kể tin mà không nói ảnh hưởng gì tới tiền hoặc việc của bạn, câu nào nghe như văn bản, cảnh nào nhảy ý, không dính với cảnh trước, ý nào nói lướt qua nên bạn chưa hiểu, từ nào bạn không biết nghĩa. Trả về {"yeu":["..."]}\n\n${JSON.stringify(p)}`, .4); console.log('Bị chê:', ch.yeu);
  p = await hoi(LUAT, `${de}\n\nBẢN NHÁP:\n${JSON.stringify(p)}\n\nNGƯỜI XEM CHÊ:\n- ${(ch.yeu || []).join('\n- ')}\n\nViết lại cho hay hơn, vẫn đúng luật và đúng mẫu.`, .7);
  for (let v = 0; v < 8; v++) {
    loi = soat(p, kho); if (!loi.length) { const k = await hoi('Bạn là người soát luật khắt khe. Chỉ dựa vào CÁC BÀI, không dùng kiến thức riêng.', `HÔM NAY LÀ ${vn(den)}.\n\nCÁC BÀI:\n${kho}\n\nBẢN TIN:\n${JSON.stringify({ tieu_de: p.tieu_de, vi_du: p.vi_du, canh: p.canh, loi_dang: p.loi_dang })}\n\nTìm mọi ý về thuế, luật, con số, thời hạn, đối tượng mà các bài KHÔNG nói, nói quá, bỏ mất điều kiện quan trọng, mốc đã qua nói như chưa tới, hoặc khiến người xem hiểu sai. Lời khuyên chung như soát lại giấy tờ thì không tính. Các số tiền trong vi_du là số tự đặt để tính thử cho nhan_vat, không cần có trong tài liệu, nhưng cách tính, tỷ lệ, mốc áp vào chúng phải đúng tài liệu; sai thì báo. Mỗi mục phải chép đúng câu có trong kịch bản. Kịch bản bỏ bớt ý phụ của bài thì KHÔNG tính là lỗi, trừ khi làm câu còn lại thành sai. Dòng HÔM NAY LÀ chỉ để bạn biết ngày, không phải lỗi. Trả về {"sai":[{"cau":"...","vi_sao":"...","sua":"..."}]}, không có thì {"sai":[]}`, .1); loi = Array.isArray(k.sai) ? dung(k.sai, p, kho).map(x => `soát luật: "${x.cau}" ${x.vi_sao} Gợi ý: ${x.sua}`) : ['soát luật chưa trả lời rõ']; if (!loi.length) break; }
    console.log(`Vòng ${v + 1}, còn ${loi.length} lỗi:\n- ` + loi.join('\n- ')); if (v < 7) p = await hoi(LUAT, `${de}\n\nBẢN ĐANG CÓ:\n${JSON.stringify(p)}\n\nSỬA ĐỦ các lỗi sau, chỗ khác giữ nguyên, trả về cả JSON:\n- ${loi.join('\n- ')}`, .4);
  }
  }
  if (loi.length) throw Error('Bản tin chưa đạt sau 8 vòng, dừng lại. Sáng mai làm lại.');
  const t = `Bản tin AIAC ${vn(den)}: ${p.tieu_de}`.slice(0, 120), chu = `${p.loi_dang.trim()}\n\nTổng hợp tin từ ${vn(tu)} đến ${vn(den)}. Đọc đầy đủ: ${WEB}/bai-viet/\nCần hỏi thêm, gọi hoặc nhắn AIAC ${DT}.`;
  fs.writeFileSync('viec.json', JSON.stringify({ loai: 'tin', ma: 'TIN-' + den, t, chu, cu: '', nhan_vat: p.nhan_vat, vi_du: p.vi_du || [], canh: p.canh, tieu_de: p.tieu_de, can_cu: p.can_cu, bai: bai.map(b => b.u) }, null, 1)); console.log('\n' + t + '\n'); p.canh.forEach((c, i) => console.log(`${i + 1}. ${c.ai} ${c.kieu} | ${chuHien(c).join(' | ')}\n   ${c.loi}`)); console.log('\n' + chu);
}
if (process.argv[1]?.replace(/\\/g, '/').endsWith('bantin/viet.mjs')) main().catch(e => { console.error(e.message); process.exit(1); });
