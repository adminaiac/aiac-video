# loi.json + canh.json + cau_moc.json và các tệp cau_*.wav -> du.js (giờ từng chữ, miệng) và tieng.wav. GIA=1: giờ giả để thử hình
import json, os, re, unicodedata, wave, numpy as np
SR = 48000; tron = lambda x: re.sub(r'[^\w ]', '', unicodedata.normalize('NFC', x.lower())).split()
L = json.load(open('loi.json', encoding='utf-8'))['loi']; K = json.load(open('canh.json', encoding='utf-8')); that = os.environ.get('GIA') != '1'
M = json.load(open('cau_moc.json', encoding='utf-8')) if that else None; t = .35; ra = []; tong = []
for i, x in enumerate(L):
    n = len(tron(x['loi'])); c = K['canh'][i]
    if that: moc, dai = M[i]['moc'], M[i]['dai']; assert len(moc) == n, (i, len(moc), n)
    else: dai = n / 4.1; moc = [[q / 4.1, (q + 1) / 4.1] for q in range(n)]
    q = 0; tu = []
    for s, k in K['tk'][i]:
        tu.append([s, round(t + moc[min(q, n - 1)][0], 3), round(t + moc[min(max(q, q + k - 1), n - 1)][1], 3)]); q += k
    assert q == n, (i, q, n)
    c['luc'] = {k: round(t + moc[min(int(v), n - 1)][0], 3) for k, v in c['luc'].items()}
    ra.append({'ai': x['ai'], 's': round(t, 3), 'e': round(t + dai, 3), 'tu': tu}); tong.append((t, dai)); sau = K['canh'][i + 1]['kieu'] if i + 1 < len(L) else ''
    t += dai + (.5 if sau == 'chao' else .45 if c['kieu'] == 'chao' else .35 if not sau else .24)
HET = round(t + 1.3, 2); F = int(HET * 30) + 2
Y = np.zeros(int(HET * SR) + SR)
if that:
    for i, x in enumerate(L):
        w = wave.open(f"cau_{i:02d}_{x['ai']}.wav"); assert w.getframerate() == SR; y = np.frombuffer(w.readframes(-1), '<i2') / 32768.; y = y / np.sqrt((y[np.abs(y) > .02] ** 2).mean()) * .11; k = int(tong[i][0] * SR); Y[k:k + len(y)] += y
    Y = np.tanh(Y * 1.2) / 1.2; E = []; Z = []
    for i in range(F):
        y = Y[max(0, int(i * SR / 30 - 400)):int((i + 1) * SR / 30 + 400)]; E.append(np.sqrt((y ** 2).mean())); f = np.abs(np.fft.rfft(y * np.hanning(len(y)))); q = np.fft.rfftfreq(len(y), 1 / SR); Z.append((f[(q > 1100) & (q < 3200)].sum() + 1e-6) / (f[(q > 200) & (q < 3200)].sum() + 1e-5))
    E = np.array(E); E = np.clip(E / np.percentile(E[E > .01], 82), 0, 1); E = np.convolve(np.pad(E, 1, 'edge'), [.22, .56, .22], 'valid'); Z = np.array(Z); lo, hi = np.percentile(Z[E > .2], [10, 90]); Z = np.convolve(np.pad(np.clip((Z - lo) / (hi - lo), 0, 1), 1, 'edge'), [.3, .4, .3], 'valid')
else:
    T = np.arange(F) / 30; on = np.array([any(a <= q < a + d for a, d in tong) for q in T]); E = on * (.5 + .45 * np.sin(T * 17) * np.sin(T * 5)); Z = .5 + .5 * np.sin(T * 9); Y[:int(HET * SR)] = np.random.default_rng(1).normal(size=int(HET * SR)) * .01
w = wave.open('tieng.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((Y * 32767).astype('<i2').tobytes()); w.close()
r = lambda v: [round(float(q), 2) for q in v]; js = lambda v: json.dumps(v, ensure_ascii=False)
open('du.js', 'w', encoding='utf-8').write(f"const HET={HET},PHIM={js({k: K[k] for k in ('ten', 'vidu', 'canh')})},LOI={js(ra)},AM={js(r(E))},RO={js(r(Z))};")
json.dump({'HET': HET, 'loi': [[a, a + d] for a, d in tong], 'kieu': [c['kieu'] for c in K['canh']]}, open('hoi.json', 'w')); print(HET, 'giây')
