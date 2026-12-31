# Đọc lời bằng giọng Google Gemini TTS qua API, bậc miễn phí. Mã nằm trong Secrets của kho, tên GEMINI_API_KEY; tên giọng nằm trong giong-google.txt.
# Bậc miễn phí giới hạn số lần gọi mỗi ngày nên mỗi cảnh chỉ gọi một lần, từng câu trong cảnh có lời dặn cảm xúc riêng.
import base64, json, os, re, subprocess, time, urllib.request, urllib.error
import numpy as np, soundfile as sf
from chu import loi
from giong import cat, dung_so, SR
GD = 'professional Vietnamese TV presenter, brisk confident pace, crisp diction, no long pauses, '
CX = {'mo': GD + 'strong attention-grabbing hook', 'hoi': GD + 'direct, engaging question', 'an': GD + 'bright and reassuring', 'vui': GD + 'bright, upbeat', 'nhan': GD + 'energetic, emphasise the key number', 'ke': GD + 'clear and authoritative', 'cuoi': GD + 'warm, confident call to action'}
NHIP, NGHI = .232, .2  # giây cho mỗi chữ, và khoảng nghỉ dài nhất giữa các câu
def nhip(a, n):  # rút khoảng nghỉ dài rồi tăng tốc cho đủ nhịp, không đổi cao độ, nhanh nhất 1,28 lần
    w = SR // 100; e = np.sqrt(np.mean(a[:len(a) // w * w].reshape(-1, w) ** 2, 1)); im = e < .03 * np.percentile(e, 95); r = []; i = 0
    while i < len(im):
        j = i
        while j < len(im) and im[j] == im[i]: j += 1
        x = a[i * w:j * w].copy()
        if im[i] and (j - i) * w > NGHI * SR:
            k = int(NGHI * SR / 2); x = np.concatenate([x[:k], x[-k:]])
        r.append(x); i = j
    a = np.concatenate(r); v = min(1.28, max(1., len(a) / SR / n / NHIP)); sf.write('nhip.wav', a, SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'nhip.wav', '-af', f'atempo={v:.3f}', '-ar', str(SR), 'nhip2.wav'], check=True); return cat(sf.read('nhip2.wav')[0]), v
def doc_chu(x): return re.sub(r'\bAIAC\b', 'A-I-A-C', loi(x))  # đọc rõ từng chữ cái
def cau(c):
    r = []
    for x in re.split(r'(?<=[.!?…])\s+', c['loi']):
        x = x.strip()
        if not x: continue
        k = c['kieu'] if c.get('kieu') in ('mo', 'cuoi') else 'hoi' if x.endswith('?') else 'ke' if not x.endswith('!') else 'an' if len(x.split()) < 5 else 'vui' if x.endswith('thôi!') else 'nhan'
        if r and r[-1][0] == k: r[-1][1] += ' ' + doc_chu(x)
        else: r.append([k, doc_chu(x)])
    return r
def goi(than):
    r = urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/interactions', data=json.dumps(than).encode(), headers={'x-goog-api-key': os.environ['GEMINI_API_KEY'].strip(), 'Content-Type': 'application/json'})
    for lan in range(4):
        try: return json.load(urllib.request.urlopen(r, timeout=300))
        except urllib.error.HTTPError as e:
            bao = e.read().decode('utf-8', 'replace')[:400]
            if e.code not in (429, 500, 503) or lan == 3: raise SystemExit(f'Google báo lỗi {e.code}: {bao}') from None
            print(f'Google bận ({e.code}), chờ rồi gọi lại.', flush=True); time.sleep(65)
def main(goi=goi):
    canh = json.load(open('viec.json', encoding='utf-8'))['canh']; giong = open('giong-google.txt', encoding='utf-8').read().strip()
    so = re.sub(r'\D', '', (re.findall(r'0\d{3}[ .]?\d{3}[ .]?\d{3}', canh[-1]['loi']) or [''])[-1])
    def doc(i, c):
        ds = cau(c); n = sum(len(x.split()) for _, x in ds)
        k = goi({'model': 'gemini-3.8-flash-tts', 'input': [{'type': 'user_input', 'content': [{'type': 'text', 'text': x + ' ', 'annotations': [{'type': 'speech_metadata', 'style': CX[m]}]} for m, x in ds]}], 'response_format': {'type': 'audio'}, 'generation_config': {'speech_config': [{'voice': giong}]}})
        am = [x for s in k.get('steps', []) if s.get('type') == 'model_output' for x in s.get('content', []) if x.get('type') == 'audio']
        if not am: raise SystemExit(f'Cảnh {i + 1}: Google không trả về tiếng.')
        open('tam.wav', 'wb').write(base64.b64decode(am[-1]['data'])); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'tam.wav', '-ar', str(SR), '-ac', '1', 'tam48.wav'], check=True)
        a = cat(sf.read('tam48.wav')[0]); d = len(a) / SR / n; a, v = nhip(a, n); sf.write(f'loi_{i}.wav', a, SR); print(f'Nhanh {v:.2f} lần, còn {len(a) / SR / n:.3f} giây mỗi chữ.', f'Cảnh {i + 1}: {n} chữ, {d:.3f} giây mỗi chữ', ds, flush=True)
        return .16 < d < .5
    for i, c in enumerate(canh):
        for lan in range(2):  # sai nhịp là đọc sót hoặc lặp; cảnh cuối phải nghe rõ số điện thoại
            if doc(i, c) and (i < len(canh) - 1 or not so or dung_so(f'loi_{i}.wav', so)): break
        else: raise SystemExit(f'Cảnh {i + 1} đọc 2 lần vẫn chưa đạt, dừng lại.')
if __name__ == '__main__': main()
