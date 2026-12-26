# Đọc lời từng cảnh bằng giọng có sẵn của VieNeu-TTS (mã nguồn mở, Apache-2.0), chạy trên CPU.
import json, re
from vieneu import Vieneu
SO = dict(zip('0123456789', 'không một hai ba bốn năm sáu bảy tám chín'.split()))
def loi(s):
    s = re.sub(r'0\d{3}[ .]?\d{3}[ .]?\d{3}', lambda m: ', '.join(' '.join(SO[c] for c in k) for k in (lambda d: (d[:4], d[4:7], d[7:]))(re.sub(r'\D', '', m[0]))), s)
    return re.sub(r'\bAIAC\b', 'A I A C', s)
v = Vieneu(); viec = json.load(open('viec.json', encoding='utf-8')); giay = []
for i, c in enumerate(viec['canh']):
    x = loi(c['loi']); n = len(x.split()); tot = None
    for _ in range(4):  # đọc quá nhanh hoặc quá chậm so với số chữ là đọc sót hoặc lặp, đọc lại
        a = v.infer(x, voice='Mai Anh', temperature=.6); d = len(a) / 48000
        lech = abs(d / n - .27)
        if tot is None or lech < tot[0]: tot = (lech, a, d)
        if lech < .08: break
    if tot[0] > .16: raise SystemExit(f'Cảnh {i + 1} đọc không đúng độ dài, dừng lại.')
    v.save(tot[1], f'loi_{i}.wav'); giay.append(round(tot[2] / n, 3))
print('Đã đọc', len(giay), 'cảnh, giây mỗi chữ:', giay)
