// node bantin/thu.mjs : thử khâu lấy bài thật và khâu soát, không gọi Google
import { tach, soat } from './viet.mjs';
const x = await (await fetch('https://aiac-moi.pages.dev/sitemap.xml')).text(), u = [...x.matchAll(/<loc>([^<]*\/tin\/[^<]+)<\/loc>/g)].map(m => m[1]).slice(0, 10), b = await Promise.all(u.map(async a => tach(await (await fetch(a)).text())));
b.forEach(z => console.log(z.ngay, z.nd.length, z.t, /form|Tên của bạn/.test(z.nd) ? 'LẪN BIỂU MẪU' : ''));
const kho = b.map(z => z.t + '\n' + z.nd).join('\n'), thuLoi = s => soat({ tieu_de: 'x', loi_dang: s, canh: [], can_cu: [] }, kho).filter(l => /^số |chữ số/.test(l));
for (const [s, sai] of [['Giảm 30% cho doanh thu đến 10 tỷ', 0], ['Giảm 35% cho ai', 1], ['Từ 1/1/2027 về 10%', 0], ['Phạt 77 triệu', 1], ['Có 3 tin cần xem', 0], ['Doanh thu 12 tỷ', 1], ['tám phần trăm', 0], ['mười phần trăm', 1]]) console.log(!!thuLoi(s).length === !!sai ? 'đúng' : 'SAI', s, thuLoi(s));
