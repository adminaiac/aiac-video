// Hỏi máy viết miễn phí của Google. Máy này bận thì sang máy khác ngay, hết lượt trong ngày thì bỏ máy đó, cả bọn cùng bận thì chờ rồi quay vòng.
import fs from 'node:fs';
const G = 'https://generativelanguage.googleapis.com/v1beta/', H = { 'x-goog-api-key': (process.env.GEMINI_API_KEY || '').trim(), 'Content-Type': 'application/json' }, HET = Date.now() + (+process.env.CHO_PHUT || 45) * 6e4;
const NHO = Date.now() + (+process.env.NHO_PHUT || 20) * 6e4; // máy nhỏ (lite) viết dở, chỉ dùng khi máy lớn bận quá lâu
const nghi = ms => new Promise(r => setTimeout(r, ms)), so = m => parseFloat(m.slice(7)) - (/lite/.test(m) ? 100 : 0); let MAY = null;
/** Bài học agent đánh giá rút ra từ lượt xem thật (hoc.json do máy chủ AIAC gửi kèm việc). Chỉ về cách kể, không thay luật */
let KNN = []; try { KNN = JSON.parse(fs.readFileSync(new URL('./hoc.json', import.meta.url), 'utf8')); } catch {}
export const KN = Array.isArray(KNN) && KNN.length ? `KINH NGHIỆM TỪ LƯỢT XEM CÁC VIDEO TRƯỚC, làm theo khi hợp; trái với luật nào ở trên thì bỏ kinh nghiệm, giữ luật:\n- ${KNN.slice(0, 5).join('\n- ')}\n\n` : '';

export async function hoi(he, noi, nong = 1, nghiMs = 45000, tep = [], kyLon = 0) { // kyLon: việc soát kỹ, chỉ dùng máy lớn; máy lớn hết lượt thì dừng, chờ lượt mới
  if (!MAY) { const r = await fetch(G + 'models?pageSize=1000', { headers: H }); if (!r.ok) throw Error('Google báo lỗi ' + r.status); MAY = ((await r.json()).models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', '')).filter(m => /^gemini-[\d.]+-flash(-lite)?$/.test(m)).sort((a, b) => so(b) - so(a)); console.log('Máy viết:', MAY.join(', ')); }
  for (let vong = 1; MAY.length; vong++) {
    const lon = MAY.filter(m => !/lite/.test(m)); if (kyLon && !lon.length) throw Error('Hết lượt miễn phí hôm nay của máy lớn, chưa soát kỹ được nên chưa dựng.'); for (const m of lon.length && (kyLon || Date.now() < NHO) ? lon : [...MAY]) {
      const bo = () => { MAY = MAY.filter(x => x !== m); };
      try {
        const r = await fetch(`${G}models/${m}:generateContent`, { method: 'POST', headers: H, signal: AbortSignal.timeout(180000), body: JSON.stringify({ systemInstruction: { parts: [{ text: he }] }, contents: [{ role: 'user', parts: [{ text: noi }, ...tep] }], generationConfig: { temperature: nong, responseMimeType: 'application/json' } }) });
        if (!r.ok) { const t = await r.text(), ngay = r.status === 429 && /PerDay/i.test(t); console.log(`${m}: ${r.status}${ngay ? ' hết lượt hôm nay' : ''}`); if (ngay || r.status === 400 || r.status === 404) bo(); continue; }
        const t = ((await r.json()).candidates?.[0]?.content?.parts || []).filter(x => !x.thought).map(x => x.text || '').join(''), j = JSON.parse(t.replace(/^\s*```(json)?|```\s*$/g, '')); console.log(`${m}: xong`); if (!/lite/.test(m)) MAY = [m, ...MAY.filter(x => x !== m)]; return j;
      } catch (e) { console.log(`${m}: ${e.message}`); }
    }
    if (Date.now() > HET) break; if (MAY.length) { console.log(`Vòng chờ ${vong}`); await nghi(nghiMs); }
  }
  throw Error(MAY.length ? 'Google bận quá lâu, dừng lại. Sáng mai làm lại.' : 'Hết lượt miễn phí hôm nay. Sáng mai làm lại.');
}
