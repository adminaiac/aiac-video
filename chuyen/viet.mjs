// node viet.mjs : viec.json (nội dung lấy từ bài chị đã duyệt) -> phim.json (kịch bản một tập Chuyện nhà chị Tư)
// Viết, tự chê, viết lại, soát luật. Không đạt thì dừng, sáng mai chạy lại. Mỗi con số về luật phải có trong viec.json.
import fs from "node:fs";
const doc = f => JSON.parse(fs.readFileSync(f, 'utf8')), V = doc('viec.json'), TH = doc('tinh-huong.json').ds, SO = fs.existsSync('so.json') ? doc('so.json') : { tap: [] };
export const NEN = ['kho', 'phong', 'nha', 'duong', 'quan', 'cho', 'tiec', 'dem'], CAM = ['', 'giay', 'hopdong', 'tien', 'dienthoai', 'banh', 'vali', 'micro', 'denpin'], MAT = ['thuong', 'gian', 'soc', 'vui', 'lo'], LOAI = ['mo', 'thuong', 'ruot', 'goi', 'dung', 'viec', 'ket', 'moi'], AI = ['tu', 'ba', 'na', 'an', 'khach'];
const chuan = s => String(s).normalize('NFC').toLowerCase().replace(/[“”"'‘’.,;:!?…()\-–]/g, ' ').replace(/\s+/g, ' ').trim(), tieng = s => chuan(s).split(' ').filter(Boolean).length;
const nguon = V.canh.map((c, i) => `${i + 1}. ` + [c.dau, c.so, c.phu, ...(Array.isArray(c.hang) ? c.hang.map(h => typeof h === 'string' ? h : Object.values(h || {}).join(' ')) : []), c.loi].filter(x => typeof x === 'string' && x.trim()).join(' | ')).join('\n');
/* các con số về luật: phần trăm, tiền, ngày tháng, điều khoản, số văn bản */
const soLuat = s => [...String(s).matchAll(/\d[\d.,/]*\s*(?:%|triệu|tỷ|tỉ|nghìn|đồng|ngày|tháng|năm|quý|lần)|(?:Điều|Khoản|Nghị định|Thông tư|Luật|tháng|ngày|quý|năm)\s+\d[\d./]*|\d+\/\d+(?:\/\d+)?/giu)].map(m => { const n = (m[0].match(/\d[\d.,/]*/) || [''])[0].replace(/[.,/]+$/, ''), d = (m[0].match(/%|triệu|tỷ|tỉ|nghìn|đồng|lần/i) || [''])[0].toLowerCase(); return d ? n + ' ' + d : n; });
const coSo = (n, kho) => / /.test(n) ? kho.toLowerCase().replace(/(\d)\s*%/g, '$1 %').split(/[^\p{L}\d.,%]+/u).join(' ').includes(' ' + n) || kho.toLowerCase().replace(/\s*%/g, ' %').startsWith(n) : new RegExp('(?<![\\d])' + n.replace(/[.]/g, '\\.') + '(?!\\d)').test(kho) || n.split('/').every(x => new RegExp('(?<!\\d)0?' + (+x || x) + '(?!\\d)').test(kho));
export function soat(p, kho = nguon) {
  const l = [], c = p.canh || []; const lo = s => l.push(s);
  if (!p.ten || p.ten.length > 42) lo('ten phải có và không quá 42 ký tự'); if (!p.tap_sau || p.tap_sau.length > 34) lo('tap_sau phải có và không quá 34 ký tự');
  if (c.length < 7 || c.length > 11) lo('phải có 7 đến 11 cảnh'); if (c[0]?.loai !== 'mo') lo('cảnh đầu phải là loại mo'); if (c.at(-1)?.loai !== 'moi') lo('cảnh cuối phải là loại moi');
  if (c.filter(x => x.loai === 'viec').length !== 1) lo('phải có đúng một cảnh loại viec'); if (c.filter(x => x.loai === 'dung').length !== 1) lo('phải có đúng một cảnh loại dung, lúc cô An bước vào'); if (new Set(c.map(x => x.nen)).size < 3) lo('dùng ít nhất 3 bối cảnh (nen) khác nhau');
  let n = 0, cau = 0; c.forEach((x, i) => {
    const t = `cảnh ${i + 1}: `; if (!LOAI.includes(x.loai)) lo(t + 'loai lạ ' + x.loai); if (!NEN.includes(x.nen)) lo(t + 'nen lạ ' + x.nen); if (!Array.isArray(x.nguoi) || !x.nguoi.length || x.nguoi.length > 3) lo(t + 'cần 1 đến 3 người'); if (!Array.isArray(x.loi) || !x.loi.length || x.loi.length > 3) lo(t + 'cần 1 đến 3 câu thoại');
    (x.nguoi || []).forEach(g => { if (!AI.includes(g.ai)) lo(t + 'người lạ ' + g.ai); if (!CAM.includes(g.cam || '')) lo(t + 'cam lạ ' + g.cam); if ((g.chu || '').length > 18) lo(t + 'chu trên giấy không quá 18 ký tự'); }); if (new Set((x.nguoi || []).map(g => g.ai)).size !== (x.nguoi || []).length) lo(t + 'trùng người'); if (x.moc && x.moc.length > 16) lo(t + 'moc không quá 16 ký tự');
    if (x.loai === 'goi' && !(x.nguoi || []).some(g => g.ai === 'khach')) lo(t + 'loại goi phải có khach'); if (x.loai === 'viec' && (!Array.isArray(x.viec) || x.viec.length < 2 || x.viec.length > 3 || x.viec.some(v => !v.a || !v.b || v.a.length > 15 || v.b.length > 20 || !v.khi))) lo(t + 'viec cần 2 đến 3 mục {a: tối đa 15 ký tự, b: tối đa 20 ký tự, khi: vài chữ có nguyên văn trong lời cô An}');
    if (x.loai === 'viec') { const s = chuan((x.loi || []).map(y => y.noi).join(' ')); (x.viec || []).forEach(v => { if (!s.includes(chuan(v.khi || '?'))) lo(t + `khi "${v.khi}" không có trong lời thoại`); }); }
    (x.loi || []).forEach(y => { cau++; n += tieng(y.noi); if (!(x.nguoi || []).some(g => g.ai === y.ai)) lo(t + y.ai + ' nói mà không có mặt'); if (!MAT.includes(y.mat || 'thuong')) lo(t + 'mat lạ ' + y.mat); if (!y.noi || tieng(y.noi) > 32) lo(t + 'câu quá 32 tiếng: ' + y.noi); if (/[A-Z]{3,}/.test(y.noi.replace(/AIAC|GTGT|TNCN|TNDN|BHXH/g, ''))) lo(t + 'có chữ viết tắt khó đọc: ' + y.noi); if (/[()\[\]*_#]|—|–/.test(y.noi)) lo(t + 'có ký hiệu khó đọc: ' + y.noi); if (/\d+\/\d+\//.test(y.noi) || /Nghị định \d|Thông tư \d|Khoản \d/i.test(y.noi)) lo(t + 'đừng đọc số văn bản, ngày viết đủ kiểu "ngày 1 tháng 1": ' + y.noi); });
  });
  if (n < 140 || n > 215) lo(`tổng lời ${n} tiếng, phải từ 140 đến 215`); if (cau < 11) lo('ít nhất 11 câu thoại');
  const moi = c.at(-1); if (moi && (moi.loi?.length !== 1 || moi.loi[0].ai !== 'an' || !/AIAC/.test(moi.loi[0].noi))) lo('cảnh moi chỉ có đúng một câu của cô An, có chữ AIAC');
  if (!c.some(x => x.loi?.some(y => y.ai === 'na')) || !c.some(x => x.loi?.some(y => y.ai === 'ba')) || !c.some(x => x.loi?.some(y => y.ai === 'tu'))) lo('đủ mặt chị Tư, anh Ba, bé Na');
  const het = [p.ten, p.tap_sau, ...c.flatMap(x => [x.moc, ...(x.loi || []).map(y => y.noi), ...(x.viec || []).flatMap(v => [v.a, v.b]), ...(x.nguoi || []).map(g => g.chu)])].filter(Boolean);
  for (const s of het) { if (/đi tù|ở tù|tù tội|phạt nặng|truy tố|trốn thuế|cán bộ thuế|cục thuế|chi cục/i.test(s)) lo('lời không được dùng: ' + s); if (/\p{Extended_Pictographic}/u.test(s)) lo('không dùng biểu tượng: ' + s); if (/(một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|trăm)\s+(phần trăm|triệu|tỷ)/i.test(s) && s !== p.ten && s !== p.tap_sau) lo('số tiền, phần trăm phải viết bằng chữ số: ' + s); }
  for (const x of c) for (const s of [...(x.loi || []).map(y => y.noi), ...(x.viec || []).flatMap(v => [v.a, v.b]), ...(x.nguoi || []).map(g => g.chu || '')]) for (const k of soLuat(s)) if (!coSo(k, kho) && !(p.so_vui || []).some(v => String(v).trim() === k && !/%|triệu|tỷ|Điều/i.test(s))) lo(`số ${k} trong câu "${s}" không có trong dữ kiện`);
  const K = chuan(kho); if (!Array.isArray(p.can_cu) || !p.can_cu.length) lo('thiếu can_cu'); else p.can_cu.forEach(q => { if (!K.includes(chuan(q.nguon || '?'))) lo('can_cu.nguon không phải trích nguyên văn: ' + q.nguon); });
  return l;
}
const LUAT = `Bạn viết loạt phim hài ngắn "Chuyện nhà chị Tư" cho công ty kế toán, thuế AIAC ở TP.HCM. Khán giả lên mạng để giải trí, tìm điều có ích hoặc xem tình huống mình từng gặp, KHÔNG phải để nghe giảng thuế.

NHÂN VẬT (giữ đúng tính):
- tu: chị Tư, chủ công ty bánh mứt, sắc sảo, chọc thẳng, ví von đời thường. Gọi anh Ba là "ông".
- ba: anh Ba, chồng chị Tư, giao hàng, nhanh nhảu, tự tin, hay nói câu tỉnh bơ. Không phải lúc nào cũng sai.
- na: bé Na, con mèo tam thể làm kế toán, rụt rè mà nói trúng. Không ai nhắc chuyện bé Na là mèo; được dùng một thói quen của mèo.
- an: cô An, chuyên viên AIAC, điềm tĩnh, câu ngắn. Không lên lớp, không đọc điều luật.
- khach: khách hàng, chỉ khi cần.

CÁCH KỂ:
1. Câu đầu tiên là cú sốc hoặc nghịch lý. Không chào hỏi.
2. Mỗi tập một tình huống ÉO LE thật ngoài đời: chuyện đời đang gay cấn (ngượng, khó xử, bị bắt quả tang, hiểu lầm) thì chuyện sổ sách nhảy vào đúng lúc đó. Càng gỡ càng rối thêm ít nhất hai nấc trước khi cô An vào.
3. Tiếng miền Nam tự nhiên: hổng, nha, vậy, chớ, hả, tui. Mỗi câu ngắn, mỗi câu một ý. Hài từ tình huống, có cú lật bất ngờ. Không chọc giới tính, ngoại hình, vùng miền, cơ quan nhà nước. Không dọa.
4. Cô An vào sau khi rối nhất, chỉ nói 2 đến 3 việc làm được ngay.
5. Sau đó chị Tư hoặc anh Ba có câu chốt đáng nhớ, rồi một rắc rối mới lộ ra (loại ket), rồi cô An mời một câu (loại moi) đúng chuyện của tập, có chữ AIAC.
6. Tổng lời thoại 150 đến 205 tiếng.

LUẬT PHẢI ĐÚNG: mọi điều nói về thuế, luật, con số, hạn, mức chỉ được lấy từ DỮ KIỆN. Không thêm, không suy ra, không làm tròn. Dữ kiện không nói rõ thì nhân vật không chốt, chỉ nói "soát hồ sơ rồi mới chốt". Nhân vật có thể nói SAI luật để gây cười, nhưng phải có người sửa lại ngay sau đó.
Số viết bằng chữ số (8%, 500 triệu, ngày 1 tháng 1). Số đời thường không dính tới luật (15 phút, 3 thùng bánh) thì ghi con số đó vào so_vui.`;
const MAU = `Trả về đúng một JSON:
{"ten":"tên tập vui, tối đa 42 ký tự","tinh_huong":"id tình huống","canh":[{"loai":"...","nen":"...","moc":"chữ hiện khi nhảy thời gian, ví dụ 2 GIỜ SAU, không cần thì bỏ","nguoi":[{"ai":"tu","cam":"giay","chu":"chữ trên giấy, tối đa 18 ký tự"}],"loi":[{"ai":"tu","noi":"lời thoại","mat":"gian","cx":"short English acting note"}],"viec":[{"a":"chữ to, tối đa 15 ký tự","b":"chữ nhỏ, tối đa 20 ký tự","khi":"vài chữ nguyên văn trong lời cô An lúc nói tới việc này"}]}],"tap_sau":"câu hỏi bỏ lửng tối đa 34 ký tự, lấy từ rắc rối ở cảnh ket","so_vui":["15"],"can_cu":[{"cau":"câu thoại có nói về luật","nguon":"trích NGUYÊN VĂN một đoạn trong DỮ KIỆN"}]}
- loai: mo (cú sốc mở đầu), thuong, ruot (cả nhà chạy, rượt), goi (khách gọi điện, phải có khach), dung (mọi thứ đứng hình, cô An bước vào, nguoi có an, cô An nói), viec (đúng một cảnh, cô An nói 2 đến 3 việc, chỉ cảnh này có "viec"), ket (rắc rối mới lộ ra), moi (cảnh cuối, chỉ cô An, một câu).
- nen: ${NEN.join(', ')} (kho bánh, phòng làm việc, nhà ở, ngoài đường, quán ăn, chợ, tiệc, ban đêm). Dùng ít nhất 3 nơi.
- cam (đồ cầm): ${CAM.filter(Boolean).join(', ')} hoặc bỏ trống. mat: ${MAT.join(', ')}. ai: ${AI.join(', ')}.
- 7 đến 11 cảnh, mỗi cảnh 1 đến 3 người, 1 đến 3 câu thoại; ai nói thì phải có trong nguoi.`;
const NAY = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: 'numeric', month: 'numeric', year: 'numeric' }).format(new Date());
const G = 'https://generativelanguage.googleapis.com/v1beta/', H = { 'x-goog-api-key': (process.env.GEMINI_API_KEY || '').trim(), 'Content-Type': 'application/json' }, nghi = ms => new Promise(r => setTimeout(r, ms));
let MAY = [];
async function hoi(heThong, noi, nong = 1) {
  if (!MAY.length) { const r = await fetch(G + 'models?pageSize=1000', { headers: H }); if (!r.ok) throw Error('Google báo lỗi ' + r.status); MAY = ((await r.json()).models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', '')).filter(m => /^gemini-[\d.]+-flash$/.test(m)).sort((a, b) => parseFloat(b.slice(7)) - parseFloat(a.slice(7))); console.log('Máy viết:', MAY.join(', ')); if (!MAY.length) throw Error('Không có máy viết nào.'); }
  let loi; for (const m of MAY.slice(0, 3)) for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(`${G}models/${m}:generateContent`, { method: 'POST', headers: H, signal: AbortSignal.timeout(240000), body: JSON.stringify({ systemInstruction: { parts: [{ text: heThong }] }, contents: [{ role: 'user', parts: [{ text: noi }] }], generationConfig: { temperature: nong, responseMimeType: 'application/json' } }) });
      if (!r.ok) { loi = Error(`${m} báo lỗi ${r.status}: ` + (await r.text()).slice(0, 200)); console.log(loi.message); if (r.status === 404 || r.status === 400) break; await nghi(r.status === 429 ? 60000 : 20000); continue; }
      const t = ((await r.json()).candidates?.[0]?.content?.parts || []).filter(x => !x.thought).map(x => x.text || '').join(''); return JSON.parse(t.replace(/^```(json)?|```$/g, ''));
    } catch (e) { loi = e; console.log(m, e.message); await nghi(8000); }
  } throw loi;
}
async function main() {
  const dung = new Set(SO.tap.map(x => x.tinh_huong)), con = TH.filter(x => !dung.has(x.id)), ds = (con.length >= 4 ? con : TH), so = (SO.tap.at(-1)?.so || 0) + 1;
  const truoc = SO.tap.slice(-6).map(x => `Tập ${x.so} "${x.ten}": ${x.tom_tat || ''}`).join('\n'), bo = SO.tap.at(-1)?.bo_lung;
  const de = `HÔM NAY LÀ ${NAY}, phim đăng trong tuần tới. Hạn hay mức nào trong dữ kiện đã qua ngày thì chỉ được nói là chuyện đã qua.\n\nDỮ KIỆN (nguồn duy nhất về luật):\n${nguon}\n\nTÌNH HUỐNG chọn một cái hợp nhất với dữ kiện, rồi làm cho éo le hơn:\n${ds.map(x => `- ${x.id} (${x.nen}): ${x.keo}`).join('\n')}\n\nCÁC TẬP TRƯỚC (không lặp câu đùa, cách mở, kiểu rối):\n${truoc || 'chưa có'}\n${bo ? `\nTập trước bỏ lửng: "${bo}". Nếu dữ kiện có câu trả lời thì để nhân vật trả lời thật ngắn trong tập này; nếu không có thì đừng tự trả lời về luật.` : ''}\n\n${MAU}`;
  let p = null, loi = [];
  const goc = await hoi(LUAT, de + '\n\nViết 3 phương án thật khác nhau. Trả về {"phuong_an":[...]} với mỗi phần tử là một JSON theo mẫu trên.', 1.15), pa = (goc.phuong_an || [goc]).filter(x => x?.canh);
  if (!pa.length) throw Error('Máy viết không ra kịch bản.');
  const cham = await hoi('Bạn là khán giả Facebook khó tính, ghét quảng cáo và ghét nghe giảng bài. Chấm thật, đừng khen xã giao.', `Có ${pa.length} kịch bản phim hài ngắn. Chọn cái làm bạn xem tới cuối và muốn gửi cho bạn bè. Chỉ ra những chỗ yếu nhất của cái được chọn: câu nào nghe như văn bản, chỗ nào không buồn cười, chỗ nào chưa đủ éo le, chỗ nào vô lý. Trả về {"chon":số thứ tự từ 0,"diem":1-10,"yeu":["...","...","..."]}\n\n${JSON.stringify(pa)}`, .4);
  p = pa[cham.chon] || pa[0]; console.log('Chấm', cham.diem, cham.yeu);
  p = await hoi(LUAT, `${de}\n\nBẢN NHÁP:\n${JSON.stringify(p)}\n\nKHÁN GIẢ CHÊ:\n- ${(cham.yeu || []).join('\n- ')}\n\nViết lại cho hay hẳn lên, sửa hết các chỗ bị chê. Vẫn đúng mẫu JSON.`, .9);
  for (let v = 0; v < 6; v++) {
    loi = soat(p);
    if (!loi.length) {
      const k = await hoi('Bạn là người soát luật khắt khe. Chỉ dựa vào DỮ KIỆN, không dùng kiến thức riêng.', `HÔM NAY LÀ ${NAY}. Câu nào nói hạn hay mức đã qua ngày như thể còn hiệu lực cũng là sai.\n\nDỮ KIỆN:\n${nguon}\n\nKỊCH BẢN:\n${JSON.stringify({ ten: p.ten, tap_sau: p.tap_sau, canh: p.canh.map(c => ({ loi: c.loi.map(l => l.ai + ': ' + l.noi), viec: c.viec, giay: c.nguoi.map(g => g.chu).filter(Boolean) })) })}\n\nTìm mọi câu nói về thuế, luật, nghĩa vụ, con số, thời hạn, hậu quả mà dữ kiện KHÔNG nói, nói quá, bỏ mất điều kiện quan trọng, hoặc khiến người xem hiểu sai. Câu sai cố ý của nhân vật mà được sửa lại ngay sau đó thì không tính. Lời khuyên chung như giữ giấy tờ, hỏi lại trước khi làm thì không tính. Trả về {"sai":[{"cau":"...","vi_sao":"...","sua":"..."}]}, không có thì {"sai":[]}`, .1);
      loi = (k.sai || []).map(x => `soát luật: "${x.cau}" ${x.vi_sao} Gợi ý: ${x.sua}`); if (!Array.isArray(k.sai)) loi = ['soát luật chưa trả lời rõ']; if (!loi.length) break;
    }
    console.log(`Vòng ${v + 1}, còn ${loi.length} lỗi:\n- ` + loi.join('\n- ')); if (v === 5) break;
    p = await hoi(LUAT, `${de}\n\nKỊCH BẢN ĐANG CÓ:\n${JSON.stringify(p)}\n\nPHẢI SỬA ĐỦ các lỗi sau, chỗ khác giữ nguyên, trả về cả JSON:\n- ${loi.join('\n- ')}`, .5);
  }
  if (loi.length) throw Error('Kịch bản chưa đạt sau 6 vòng, dừng lại. Sáng mai làm lại.');
  p.so = so; fs.writeFileSync('phim.json', JSON.stringify(p, null, 1)); console.log(`\nTẬP ${so}: ${p.ten} [${p.tinh_huong}]`); p.canh.forEach((c, i) => { console.log(`\n${i + 1}. ${c.loai} / ${c.nen}${c.moc ? ' / ' + c.moc : ''}`); c.loi.forEach(l => console.log(`   ${l.ai} (${l.mat}): ${l.noi}`)); }); console.log('\nTập sau:', p.tap_sau);
}
if (process.argv[1] && import.meta.url.endsWith('viet.mjs') && process.argv[1].endsWith('viet.mjs')) main().catch(e => { console.error(e.message); process.exit(1); });
