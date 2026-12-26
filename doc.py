# Đọc lời từng cảnh bằng VoxCPM2 (mã nguồn mở, Apache-2.0), chạy trên CPU.
# giong.wav là giọng do chính VoxCPM2 tạo ra từ lời mô tả, không phải giọng của người nào. Đọc nối theo nó để mọi video cùng một giọng và cùng cảm xúc.
import json, re, time
import numpy as np, soundfile as sf, torch
from voxcpm import VoxCPM
MAU = 'Khoan giao hàng đã! Cùng một món hàng, giao ngày ba mươi mốt tháng mười hai, hay mùng hai tháng một, tiền thuế có thể khác nhau hoàn toàn. Đến hết năm nay, nhiều mặt hàng vẫn đang được giảm thuế, chỉ còn tám phần trăm. Nhưng, chỉ qua một đêm thôi, mức thuế sẽ trở lại mười phần trăm!'
CS = 'không một hai ba bốn năm sáu bảy tám chín'.split()
def tram(n, du):  # đọc số dưới 1000, du là phải đọc đủ hàng trăm
    t, c, d = n // 100, n // 10 % 10, n % 10; r = []
    if t or du: r += [CS[t], 'trăm']
    if c == 0 and d and r: r.append('lẻ')
    elif c == 1: r.append('mười')
    elif c > 1: r += [CS[c], 'mươi']
    if d: r.append('mốt' if d == 1 and c > 1 else 'lăm' if d == 5 and c else CS[d])
    return ' '.join(r)
def so(n):
    if n == 0: return 'không'
    k = []; i = 0
    while n: k.append(n % 1000); n //= 1000
    return ' '.join((tram(x, i < len(k) - 1) + ' ' + ['', 'nghìn', 'triệu', 'tỷ'][i]).strip() for i, x in reversed(list(enumerate(k))) if x)
def loi(s):
    s = re.sub(r'0\d{3}[ .]?\d{3}[ .]?\d{3}', lambda m: ', '.join(' '.join(CS[int(c)] for c in k) for k in (lambda d: (d[:4], d[4:7], d[7:]))(re.sub(r'\D', '', m[0]))), s)
    s = re.sub(r'\b(\d{1,2})/(\d{1,2})/(\d{4})\b', r'\1 tháng \2 năm \3', s); s = re.sub(r'\b(\d{1,2})/(\d{1,2})\b', r'\1 tháng \2', s)
    s = re.sub(r'(?<=\d)\.(?=\d{3}\b)', '', s).replace('%', ' phần trăm')
    s = re.sub(r'(\d+),(\d+)', lambda m: so(int(m[1])) + ' phẩy ' + (so(int(m[2])) if m[2][0] != '0' else ' '.join(CS[int(c)] for c in m[2])), s)
    s = re.sub(r'\d+', lambda m: so(int(m[0])), s)
    for a, b in {'GTGT': 'giá trị gia tăng', 'TNCN': 'thu nhập cá nhân', 'TNDN': 'thu nhập doanh nghiệp', 'BHXH': 'bảo hiểm xã hội', 'AIAC': 'A I A C'}.items(): s = re.sub(rf'\b{a}\b', b, s)
    return re.sub(r'\s+', ' ', s).strip()
def cat(a, sr):  # bỏ khoảng lặng đầu và cuối
    k = np.flatnonzero(np.abs(a) > .02 * np.abs(a).max()); return a[max(0, k[0] - int(.04 * sr)):k[-1] + int(.12 * sr)]
if __name__ == '__main__':
    v = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False, device='cpu'); sr = v.tts_model.sample_rate
    viec = json.load(open('viec.json', encoding='utf-8')); bat = time.time()
    for i, c in enumerate(viec['canh']):
        x = loi(c['loi']); n = len(x.split()); tot = None
        for lan in range(4):  # đọc quá nhanh hoặc quá chậm so với số chữ là đọc sót hoặc lặp, đọc lại
            t = time.time(); torch.manual_seed(100 * i + lan + 7); a = cat(np.asarray(v.generate(text=x, prompt_wav_path='giong.wav', prompt_text=MAU, reference_wav_path='giong.wav', cfg_value=2.0, inference_timesteps=10, retry_badcase_max_times=1)), sr); d = len(a) / sr / n; lech = abs(d - .27)
            print(f'Cảnh {i + 1} lần {lan + 1}: {n} chữ, {d:.3f} giây mỗi chữ, đọc mất {time.time() - t:.0f} giây', flush=True)
            if tot is None or lech < tot[0]: tot = (lech, a)
            if lech < .07 or time.time() - bat > 3000: break
        if tot[0] > .15: raise SystemExit(f'Cảnh {i + 1} đọc không đúng độ dài, dừng lại.')
        sf.write(f'loi_{i}.wav', tot[1], sr)
