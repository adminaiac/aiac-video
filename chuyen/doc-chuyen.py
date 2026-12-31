# Đọc lời "Chuyện nhà chị Tư" bằng Google Gemini TTS bậc miễn phí. Mỗi nhân vật một giọng, mỗi giọng chỉ gọi một lần rồi cắt ra từng câu.
import base64, difflib, json, os, re, subprocess, sys, time, unicodedata, urllib.error, urllib.request
import numpy as np, soundfile as sf
SR = 48000
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from chu import loi as ra_chu
def tron(x): return re.sub(r'[^\w ]', '', unicodedata.normalize('NFC', x.lower())).split()
def goi(giong, ds):
    than = {'model': 'gemini-3.8-flash-tts', 'input': [{'type': 'user_input', 'content': [{'type': 'text', 'text': d['loi'] + (' <long pause> ' if i < len(ds) - 1 else ''), 'annotations': [{'type': 'speech_metadata', 'style': giong[1] + ', ' + d['cx']}]} for i, d in enumerate(ds)]}], 'response_format': {'type': 'audio'}, 'generation_config': {'speech_config': [{'voice': giong[0]}]}}
    r = urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/interactions', data=json.dumps(than).encode(), headers={'x-goog-api-key': os.environ['GEMINI_API_KEY'].strip(), 'Content-Type': 'application/json'})
    for lan in range(4):
        try: k = json.load(urllib.request.urlopen(r, timeout=300)); break
        except urllib.error.HTTPError as e:
            bao = e.read().decode('utf-8', 'replace')[:400]
            if e.code not in (429, 500, 503) or lan == 3: raise SystemExit(f'Google báo lỗi {e.code}: {bao}') from None
            print(f'Google bận ({e.code}): {bao}', flush=True); time.sleep(65)
    am = [x for s in k.get('steps', []) if s.get('type') == 'model_output' for x in s.get('content', []) if x.get('type') == 'audio']
    if not am: raise SystemExit('Google không trả về tiếng.')
    return base64.b64decode(am[-1]['data'])
def bo_dau(c): return ''.join(x for x in unicodedata.normalize('NFD', c.replace('đ', 'd')) if not unicodedata.combining(x))
def gon_nghe(tu):
    """máy nghe ghi 100, 5 700 000, 8%, 0914881612, aiac; lời soạn ghi bằng chữ. Đổi về chữ, chia đều giờ cho từng tiếng"""
    ds = []
    for c, a, b in tu:
        c = c.strip().lower().strip('.,:;!?"')
        if ds and re.fullmatch(r'\d{3}', c) and re.fullmatch(r'\d{1,3}(\.\d{3})*|0\d{3,8}', ds[-1][0]) and a - ds[-1][2] < .4: ds[-1] = [ds[-1][0] + ('' if ds[-1][0][0] == '0' else '.') + c, ds[-1][1], b]
        elif c == '%' and ds: ds[-1] = [ds[-1][0] + '%', ds[-1][1], b]
        elif c: ds.append([c, a, b])
    ra = []
    for c, a, b in ds:
        if c in ('aiac', 'aic'): t = list(c)
        elif re.fullmatch(r'0\d{3,}', c): t = tron(' '.join(ra_chu(x) for x in c))
        elif re.search(r'\d', c): t = tron(ra_chu(c))
        else: t = tron(c)
        ra += [(x, a + (b - a) * i / len(t), a + (b - a) * (i + 1) / len(t)) for i, x in enumerate(t)]
    return ra
def khop(dung, nghe):
    """giờ bắt đầu, kết thúc cho từng chữ đúng, suy từ các chữ máy nghe được"""
    r = [None] * len(dung)
    for m in difflib.SequenceMatcher(None, [bo_dau(c) for c in dung], [bo_dau(w[0]) for w in nghe], False).get_matching_blocks():
        for j in range(m.size): r[m.a + j] = nghe[m.b + j][1:]
    co = [i for i, x in enumerate(r) if x]
    if not co: return [(0, 0)] * len(dung), 0
    for i, x in enumerate(r):
        if x: continue
        t = max([j for j in co if j < i], default=None); s = min([j for j in co if j > i], default=None)
        a = r[t][1] if t is not None else max(0, r[s][0] - .25 * s); b = r[s][0] if s is not None else a + .25 * (len(r) - i)
        n = (s if s is not None else len(r)) - (t if t is not None else -1) - 1; k = i - (t if t is not None else -1) - 1
        r[i] = (a + (b - a) * k / n, a + (b - a) * (k + 1) / n)
    return r, len(co) / len(dung)
def mot_giong(may, ai, giong, ds):
    """đọc, nghe lại, cắt từng câu. Trả về (lỗi, kết quả)"""
    goc, ra = f'goc_{ai}.wav', {}
    if not os.path.exists(goc):
        open('tam.bin', 'wb').write(goi(giong, ds)); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'tam.bin', '-ar', str(SR), '-ac', '1', goc], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', goc, '-ar', '16000', 'nghe.wav'], check=True)
    a = sf.read(goc)[0]; sg, _ = may.transcribe(sf.read('nghe.wav', dtype='float32')[0], language='vi', word_timestamps=True, beam_size=5)
    nghe = gon_nghe([(w.word, w.start, w.end) for s in sg for w in s.words]); dung = [c for x in ds for c in tron(x['loi'])]
    moc, ti = khop(dung, nghe); print(ai, giong[0], f'{len(a)/SR:.1f} giây, khớp {ti:.0%}:', ' '.join(w[0] for w in nghe), flush=True)
    if ti < .75: return f'chỉ khớp {ti:.0%}', ra
    w = SR // 100; e = np.sqrt(np.mean(a[:len(a) // w * w].reshape(-1, w) ** 2, 1)); im = e < .04 * np.percentile(e, 95)
    nghi = []; j = 0
    while j < len(im):
        k = j
        while k < len(im) and im[k] == im[j]: k += 1
        if im[j] and k - j >= 8: nghi.append((j / 100, k / 100))
        j = k
    cat, n = [0.], 0
    for x in ds[:-1]:
        n += len(tron(x['loi'])); g = (moc[n - 1][1] + moc[n][0]) / 2
        q = [z for z in nghi if z[0] < g + 1 and z[1] > g - 1 and z[0] > cat[-1] + .3]
        z = max(q, key=lambda z: min(z[1] - z[0], 1.5) - .5 * max(0, z[0] - g, g - z[1])) if q else (g, g); cat.append((z[0] + z[1]) / 2)
    cat.append(len(a) / SR); n = 0
    for x, s, t in zip(ds, cat, cat[1:]):
        y = a[int(s * SR):int(t * SR)]; keu = np.where(np.abs(y) > .02 * np.abs(a).max())[0]
        if len(keu) < SR * .05: return 'mất câu: ' + x['loi'], ra
        dau = max(0, keu[0] - int(.03 * SR)); cuoi = min(len(y), keu[-1] + int(.08 * SR)); y = y[dau:cuoi].copy(); f = int(.008 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
        sf.write(f"cau_{x['i']:02d}_{ai}.wav", y, SR); m = moc[n:n + len(tron(x['loi']))]; n += len(m); o = s + dau / SR; l = len(y) / SR
        ra[x['i']] = {'ai': ai, 'loi': x['loi'], 'dai': round(l, 3), 'moc': [[round(min(l, max(0, p - o)), 3), round(min(l, max(0, q - o)), 3)] for p, q in m]}
        print(f"  câu {x['i']}: {l:.2f} giây, {l/len(m):.2f} giây mỗi chữ. {x['loi']}", flush=True)
        if len(m) > 3 and not .11 < l / len(m) < .62: return f"câu {x['i']} dài ngắn bất thường", ra
    return '', ra
def main():
    d = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'loi.json', encoding='utf-8')); ra = {}
    for i, x in enumerate(d['loi']): x['i'] = i
    from faster_whisper import WhisperModel
    may = WhisperModel('small', device='cpu', compute_type='int8')
    for ai, giong in d['giong'].items():
        ds = [x for x in d['loi'] if x['ai'] == ai]
        for lan in range(3):  # đọc sót hoặc lạc nhịp thì gọi đọc lại
            loi, r = mot_giong(may, ai, giong, ds)
            if not loi: break
            print(f'{ai} lần {lan + 1} chưa đạt: {loi}', flush=True); os.remove(f'goc_{ai}.wav')
        else: raise SystemExit(f'Giọng {ai} đọc 3 lần chưa đạt, dừng lại.')
        ra.update(r)
    json.dump([ra[i] for i in sorted(ra)], open('cau_moc.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
if __name__ == '__main__': main()
