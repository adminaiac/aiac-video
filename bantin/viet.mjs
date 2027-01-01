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
export function soat(p, kho, yc) { // yc: video theo yêu cầu, một nguồn, có thể ngắn hơn
  const l = [], c = p.canh || [], lo = s => l.push(s), K = chuan(kho);
  if (!p.tieu_de || p.tieu_de.length > 70) lo('tieu_de phải có, không quá 70 ký tự'); if (!p.loi_dang || p.loi_dang.length < 200 || p.loi_dang.length > 1100) lo('loi_dang dài 200 đến 1100 ký tự'); if (c.length < (yc ? 5 : 7) || c.length > 9) lo(`cần ${yc ? 5 : 7} đến 9 cảnh`);
  if (c[0]?.kieu !== 'mo') lo('cảnh đầu phải là mo'); if (c.at(-1)?.kieu !== 'cuoi') lo('cảnh cuối phải là cuoi'); if (c.filter(x => x.kieu === 'ds').length !== 1 || c.at(-2)?.kieu !== 'ds') lo('đúng một cảnh ds, ngay trước cảnh cuoi'); if (!yc && !c.some(x => x.kieu === 'doi')) lo('cần ít nhất một cảnh doi để so sánh'); let n = 0;
  c.forEach((x, i) => { const t = `cảnh ${i + 1}: `, H = Array.isArray(x.hang) ? x.hang : [];
    if (!['mo', 'bang', 'doi', 'ds', 'cuoi'].includes(x.kieu)) lo(t + 'kieu lạ'); if (!x.dau || x.dau.length > 38) lo(t + 'dau tối đa 38 ký tự'); if ((x.so || '').length > 14) lo(t + 'so tối đa 14 ký tự'); if ((x.phu || '').length > 44) lo(t + 'phu tối đa 44 ký tự');
    if (x.kieu === 'doi' && H.length !== 2) lo(t + 'doi cần đúng 2 hang'); if (x.kieu === 'bang' && (H.length < 2 || H.length > 3)) lo(t + 'bang cần 2 đến 3 hang'); if (x.kieu === 'ds' && (H.length < 3 || H.length > 4)) lo(t + 'ds cần 3 đến 4 hang'); H.forEach(h => { if (!h.t || h.t.length > 32) lo(t + 'hang.t tối đa 32 ký tự: ' + h.t); if ((h.g || '').length > 18) lo(t + 'hang.g tối đa 18 ký tự: ' + h.g); if (x.kieu !== 'ds' && !h.g) lo(t + 'hang.g không được trống'); });
    const m = tieng(x.loi || ''); n += m; if (m < 12 || m > 62) lo(t + `lời ${m} tiếng, phải 12 đến 62`); if (/[()\[\]*_#]|—|–/.test(x.loi) || /\d+\/\d+/.test(x.loi) || /(Nghị định|Thông tư|Nghị quyết|Khoản|Điều) \d/i.test(x.loi)) lo(t + 'lời không đọc ký hiệu, số văn bản; ngày viết kiểu "ngày 1 tháng 1": ' + x.loi); if (/[A-ZĐ]{3,}/.test((x.loi || '').replace(/AIAC|GTGT|TNCN|TNDN|BHXH/g, ''))) lo(t + 'chữ viết tắt khó đọc');
  });
  if (n < (yc ? 210 : 235) || n > 330) lo(`tổng lời ${n} tiếng, phải ${yc ? 210 : 235} đến 330, Facebook chỉ nhận video tới 90 giây`); c.slice(1, -1).forEach((x, i) => { if (tieng(x.noi || '') < 4) lo(`cảnh ${i + 2}: thiếu noi, phải nói rõ cảnh này nối từ cảnh trước ra sao`); }); if (!/AIAC/.test(c.at(-1)?.loi || '') || !(c.at(-1)?.loi || '').includes(DT)) lo('lời cảnh cuoi phải có AIAC và số ' + DT);
  const het = [p.tieu_de, p.loi_dang, ...c.flatMap(x => [x.dau, x.so, x.phu, x.loi, ...(x.hang || []).flatMap(h => [h.t, h.g])])].filter(Boolean);
  for (const s of het) { if (/hôm nay|hôm qua|ngày mai|ngày kia|tuần này|tuần sau|tuần tới/i.test(s)) lo('video đăng sau vài ngày, đừng nói hôm nay, ngày mai, tuần này; nói rõ ngày: ' + s.slice(0, 80)); if (/đi tù|tù tội|phạt nặng|truy tố|trốn thuế|cán bộ thuế/i.test(s)) lo('lời không được dùng: ' + s); if (/\p{Extended_Pictographic}|https?:/u.test(s)) lo('không dùng biểu tượng, đường dẫn: ' + s.slice(0, 60)); if (/(một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|trăm)\s+(phần trăm|triệu|tỷ)/i.test(s)) lo('số phải viết bằng chữ số: ' + s.slice(0, 80)); }
  const k2 = kho.replace(/tỉ/g, 'tỷ') + (yc ? `\n${DT}` : `\n${vn(tu)} ${vn(den)} ${NGAY} ngày ${DT}`); for (const s of het) for (const k of soTrong(s.replaceAll(DT, ''))) if (!coSo(k, k2) && !(/^\d$/.test(k) && /(tin|việc|điểm|thay đổi|bước|chuyện)/i.test(s))) lo(`số ${k} trong "${s.slice(0, 90)}" không có trong bài`);
  if (!Array.isArray(p.can_cu) || p.can_cu.length < (yc ? 2 : 3)) lo('can_cu cần ít nhất 2 mục'); else p.can_cu.forEach(q => { if (tieng(q.nguon || '') < 4 || !K.includes(chuan(q.nguon))) lo('can_cu.nguon không phải trích nguyên văn: ' + q.nguon); }); return l;
}
// Chị yêu cầu 1/1/2027: nói chi tiết cho dễ hiểu, các ý phải nối nhau. Dùng chung cho Bản tin và video theo yêu cầu
export const MACH = `GIẢNG CHI TIẾT CHO DỄ HIỂU, QUAN TRỌNG NHẤT. Người xem chưa từng học thuế, nghe một lần phải hiểu và kể lại được:
- Chọn ĐÚNG 2 ý ảnh hưởng tới tiền hoặc việc của người xem nhiều nhất, nhiều lắm là 3. Ý còn lại bỏ khỏi video, tóm ngắn trong lời đăng. Thà thiếu ý còn hơn nói lướt.
- Mỗi ý giảng theo 3 nấc, có thể trải qua 2 cảnh: nói điều đó bằng lời thường; rồi vì sao hoặc tính ra sao, đi từng bước với một ví dụ; rồi nghĩa là bạn được gì, mất gì, làm gì.
- Ví dụ theo MỘT người xuyên suốt, như một tiệm hay một công ty nhỏ. Tài liệu có số để tính thì dùng đúng số đó và nói là ví dụ; không có thì lấy tình huống không kèm số, không bịa số. Số thành phẩm phải nói cả từ đâu ra: "thuế 80 triệu, bớt 30% là 24 triệu, còn nộp 56 triệu".
- Từ trong nghề (ngưỡng, khấu trừ, quyết toán, tạm nộp, doanh thu tài chính, chậm nộp, phụ lục) thì nói bằng lời thường hoặc giải thích ngay sau đó. Không kể tên mẫu biểu nếu không nói nó dùng để làm gì.
- Mỗi câu một ý, không quá 20 tiếng. Nói mức phạt thì phải nói kèm trường hợp được miễn nếu tài liệu có.
NỐI MẠCH:
- Cả video là MỘT câu chuyện trả lời một câu hỏi lớn nêu ở cảnh mở.
- Câu đầu mỗi cảnh nối từ cảnh trước: trả lời câu hỏi vừa nêu, nói vì sao, hoặc chuyển sang bên còn lại. Ví dụ: "Phần chênh đó ai chịu?", "Bên thu là vậy, còn bên chi thì sao?". Không mở cảnh bằng "Ngoài ra", "Tiếp theo", "Thứ hai".
- Việc cần làm phải rút ra từ các ý vừa giảng, nói làm để làm gì.
- Mỗi cảnh ở giữa ghi thêm trường "noi": một câu ngắn nói cảnh này nối từ cảnh trước ra sao (chỉ để soát, không đọc lên).`;
const LUAT = `Bạn là biên tập viên "Bản tin AIAC", video dọc ngắn 15 ngày một số của công ty kế toán, thuế AIAC ở TP.HCM. Người xem là chủ doanh nghiệp nhỏ và hộ kinh doanh, bận, không rành luật.
VIỆC: tóm lại tình hình 15 ngày qua rồi PHÂN TÍCH: các tin này nối với nhau ra sao, ai được lợi, ai phải để ý, tiền và việc của họ thay đổi thế nào. Không đọc lại từng bài.
CÁCH LÀM:
1. Câu đầu nói ngay điều đáng để ý nhất trong 15 ngày. Không chào hỏi dài.
2. Chọn đúng 2 chuyện (nhiều lắm là 3) ảnh hưởng nhiều người nhất và dính tới nhau, gộp các bài cùng chuyện. Mỗi chuyện: điều gì đổi, đổi từ khi nào, nghĩa là gì với người xem.
3. Có một cảnh so sánh hai bên (trước và sau, hoặc hai nhóm khác nhau).
4. Có một cảnh việc cần làm ngay, rồi mời gọi AIAC.
5. Tiếng Việt miền Nam tự nhiên, câu ngắn, mỗi câu một ý. Không dọa, không chê cơ quan nhà nước, không hứa giảm thuế.
LUẬT PHẢI ĐÚNG: chỉ dùng điều có trong CÁC BÀI. Không thêm, không suy ra, không làm tròn. Giữ điều kiện đi kèm, ví dụ giảm thuế cho ai. Bài nói chưa rõ thì bản tin cũng nói chưa rõ hoặc bỏ. Số viết bằng chữ số. Không nói hôm nay, ngày mai, tuần này vì video đăng sau vài ngày; nói rõ ngày.
${MACH}`;
const MAU = `Trả về đúng một JSON:
{"tieu_de":"tối đa 70 ký tự, nói điều đáng xem nhất","canh":[{"kieu":"mo","so":"chữ to, tối đa 14 ký tự","dau":"tối đa 38 ký tự","phu":"tối đa 44 ký tự","hang":[{"t":"nhãn, tối đa 32 ký tự","g":"giá trị, tối đa 18 ký tự"}],"noi":"nối từ cảnh trước ra sao","loi":"lời đọc, 12 đến 60 tiếng"}],"loi_dang":"lời đăng Facebook 200 đến 1100 ký tự: câu mở kéo người đọc, tóm các ý, kết bằng một câu hỏi. Không biểu tượng, không đường dẫn","can_cu":[{"y":"ý nói trong bản tin","nguon":"trích NGUYÊN VĂN một đoạn liền trong CÁC BÀI"}]}
- 7 đến 9 cảnh, tổng lời 255 đến 315 tiếng. kieu: mo (cảnh đầu, hang trống), bang (2 đến 3 hang), doi (so sánh, đúng 2 hang), ds (việc cần làm, 3 đến 4 hang, g được trống, đúng một cảnh, ngay trước cảnh cuối), cuoi (cảnh cuối, hang trống, lời có "AIAC" và "${DT}").
- Chữ trên hình khớp với lời của cảnh đó, thứ tự hang theo thứ tự nói. Lời không đọc số văn bản; ngày đọc kiểu "ngày 1 tháng 1".`;
async function main() {
  const bai = await lay(), co = process.argv[2] && doc(process.argv[2]); /* có tệp soạn sẵn thì chỉ soát rồi dựng thử */ console.log(`Từ ${tu} đến ${den}: ${bai.length} bài`); if (bai.length < 3) throw Error('Chưa đủ 3 bài mới, chưa làm bản tin.');
  const kho = bai.map((b, i) => `[Bài ${i + 1}, đăng ${vn(b.ngay)}] ${b.t}\n${b.nd}`).join('\n\n'), truoc = doc('bantin/so.json').tin.slice(-3).map(x => `${x.ngay}: ${x.tieu_de}`).join('\n');
  const de = `HÔM NAY LÀ ${vn(den)}, video đăng trong khoảng một tuần tới. Mốc nào đã qua thì nói là đã qua.\n\nCÁC BÀI AIAC ĐÃ ĐĂNG 15 NGÀY QUA:\n${kho}\n\nCÁC BẢN TIN TRƯỚC (đừng lặp):\n${truoc || 'chưa có'}\n\n${MAU}\n\nVÍ DỤ một số đạt yêu cầu. Học cách nói, độ dài và mẫu JSON; KHÔNG chép số liệu, ý của ví dụ nếu CÁC BÀI không nói:\n${fs.readFileSync('bantin/mau.json', 'utf8')}`; let p = co || await hoi(LUAT, de, .9), loi = [];
  if (co) { loi = soat(p, kho); if (loi.length) throw Error(loi.join('\n')); } else {
  const ch = await hoi('Bạn là chủ một cửa hàng nhỏ, đang lướt Facebook, khó tính, không rành thuế.', `Đọc kịch bản bản tin này. Chỉ ra 3 đến 5 chỗ yếu nhất: chỗ nào khó hiểu, chỗ nào chỉ kể tin mà không nói ảnh hưởng gì tới tiền hoặc việc của bạn, câu nào nghe như văn bản, cảnh nào nhảy ý, không dính với cảnh trước, ý nào nói lướt qua nên bạn chưa hiểu, từ nào bạn không biết nghĩa. Trả về {"yeu":["..."]}\n\n${JSON.stringify(p)}`, .4); console.log('Bị chê:', ch.yeu);
  p = await hoi(LUAT, `${de}\n\nBẢN NHÁP:\n${JSON.stringify(p)}\n\nNGƯỜI XEM CHÊ:\n- ${(ch.yeu || []).join('\n- ')}\n\nViết lại cho hay hơn, vẫn đúng luật và đúng mẫu.`, .7);
  for (let v = 0; v < 8; v++) {
    loi = soat(p, kho); if (!loi.length) { const k = await hoi('Bạn là người soát luật khắt khe. Chỉ dựa vào CÁC BÀI, không dùng kiến thức riêng.', `HÔM NAY LÀ ${vn(den)}.\n\nCÁC BÀI:\n${kho}\n\nBẢN TIN:\n${JSON.stringify({ tieu_de: p.tieu_de, canh: p.canh, loi_dang: p.loi_dang })}\n\nTìm mọi ý về thuế, luật, con số, thời hạn, đối tượng mà các bài KHÔNG nói, nói quá, bỏ mất điều kiện quan trọng, mốc đã qua nói như chưa tới, hoặc khiến người xem hiểu sai. Lời khuyên chung như soát lại giấy tờ thì không tính. Mỗi mục phải chép đúng câu có trong kịch bản. Kịch bản bỏ bớt ý phụ của bài thì KHÔNG tính là lỗi, trừ khi làm câu còn lại thành sai. Dòng HÔM NAY LÀ chỉ để bạn biết ngày, không phải lỗi. Trả về {"sai":[{"cau":"...","vi_sao":"...","sua":"..."}]}, không có thì {"sai":[]}`, .1); loi = Array.isArray(k.sai) ? dung(k.sai, p, kho).map(x => `soát luật: "${x.cau}" ${x.vi_sao} Gợi ý: ${x.sua}`) : ['soát luật chưa trả lời rõ']; if (!loi.length) break; }
    console.log(`Vòng ${v + 1}, còn ${loi.length} lỗi:\n- ` + loi.join('\n- ')); if (v < 7) p = await hoi(LUAT, `${de}\n\nBẢN ĐANG CÓ:\n${JSON.stringify(p)}\n\nSỬA ĐỦ các lỗi sau, chỗ khác giữ nguyên, trả về cả JSON:\n- ${loi.join('\n- ')}`, .4);
  }
  }
  if (loi.length) throw Error('Bản tin chưa đạt sau 8 vòng, dừng lại. Sáng mai làm lại.');
  p.canh[0].nhan = '15 NGÀY'; p.canh[0].phu = `Bản tin AIAC ${vn(tu)} đến ${vn(den)}`; const t = `Bản tin AIAC ${vn(den)}: ${p.tieu_de}`.slice(0, 120), chu = `${p.loi_dang.trim()}\n\nTổng hợp tin từ ${vn(tu)} đến ${vn(den)}. Đọc đầy đủ: ${WEB}/bai-viet/\nCần hỏi thêm, gọi hoặc nhắn AIAC ${DT}.`;
  fs.writeFileSync('viec.json', JSON.stringify({ loai: 'tin', ma: 'TIN-' + den, t, chu, cu: '', canh: p.canh, tieu_de: p.tieu_de, can_cu: p.can_cu, bai: bai.map(b => b.u) }, null, 1)); console.log('\n' + t + '\n'); p.canh.forEach((c, i) => console.log(`${i + 1}. ${c.kieu} | ${c.dau} | ${c.so || ''} | ${c.phu || ''} | ${(c.hang || []).map(h => h.t + ': ' + (h.g || '')).join('; ')}\n   ${c.loi}`)); console.log('\n' + chu);
}
if (process.argv[1]?.replace(/\\/g, '/').endsWith('bantin/viet.mjs')) main().catch(e => { console.error(e.message); process.exit(1); });
