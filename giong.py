# Đọc lời bằng giọng Caelan của ElevenLabs (Eleven v3) qua API. Mã nằm trong Secrets của kho, tên ELEVENLABS_API_KEY.
import base64, json, os, re, subprocess, sys, urllib.request, urllib.error
import numpy as np, soundfile as sf
from chu import loi, CS
GIONG, NHANH, SR = '482uNsgswFPs3grclyBu', 1.25, 48000
def goi(duong, than=None):
    r = urllib.request.Request('https://api.elevenlabs.io' + duong, data=than and json.dumps(than).encode(), headers={'xi-api-key': os.environ['ELEVENLABS_API_KEY'].strip(), 'Content-Type': 'application/json'})
    try: return json.load(urllib.request.urlopen(r, timeout=300))
    except urllib.error.HTTPError as e: raise RuntimeError(f'ElevenLabs báo lỗi {e.code}: ' + e.read().decode('utf-8', 'replace')[:300]) from None
def the(c):  # chèn thẻ cảm xúc cho từng câu
    r = []; cu = None
    for x in re.findall(r'[^.!?…]+(?:[.!?…]+(?=\s|$)|[.](?=\S)|$)+', c['loi']):
        x = x.strip()
        if not x: continue
        k = 'curious' if c.get('kieu') == 'mo' else 'warmly' if c.get('kieu') == 'cuoi' else 'curious' if x.endswith('?') else None if not x.endswith('!') else 'warmly' if len(x.split()) < 5 else 'happily' if re.search(r'thôi!$', x) else 'excited'
        r.append((f'[{k}] ' if k and k != cu else '') + loi(x)); cu = k or cu
    return ' '.join(r)
def cat(a):  # bỏ khoảng lặng đầu và cuối
    k = np.flatnonzero(np.abs(a) > .02 * np.abs(a).max()); return a[max(0, k[0] - int(.04 * SR)):k[-1] + int(.12 * SR)]
def moc(ds, kt):  # giờ bắt đầu và kết thúc tiếng nói của từng cảnh, lấy từ mốc giờ từng chữ, bỏ qua thẻ cảm xúc
    van = ''.join(kt['characters']); r = []; tu = 0
    for x in ds:
        i = van.find(x, tu)
        if i < 0: raise RuntimeError('Mốc giờ trả về không khớp lời đọc.')
        tu = i + len(x); d = i + (re.match(r'\[[^\]]*\]\s*', x) or re.match('', x)).end()
        r.append((kt['character_start_times_seconds'][d], kt['character_end_times_seconds'][tu - 1]))
    return r
def dung_so(tep, so):  # nghe lại cảnh cuối, số điện thoại phải đủ và đúng
    from faster_whisper import WhisperModel
    m = WhisperModel('small', device='cpu', compute_type='int8')
    am = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', tep, '-f', 'f32le', '-ar', '16000', '-ac', '1', '-'], check=True, capture_output=True).stdout, np.float32)
    for p in (None, 'Số điện thoại: không chín một bốn, tám tám một, sáu một hai'):
        t = ' '.join(x.text for x in m.transcribe(am, language='vi', beam_size=5, initial_prompt=p)[0]).lower(); print('Nghe lại:', t, flush=True)
        for i, c in enumerate(CS): t = re.sub(rf'\b{c}\b', str(i), t)
        if so in re.sub(r'\D', '', t): return True
    return False
def main(goi=goi):
    canh = json.load(open('viec.json', encoding='utf-8'))['canh']
    try:
        if goi('/v1/user/subscription').get('tier') == 'free': raise SystemExit('Tài khoản ElevenLabs đang ở gói Free, không được dùng cho công ty. Nâng gói Starter rồi chạy lại.')
    except RuntimeError as e: print('Không xem được gói:', e, flush=True)
    ds = [the(c) for c in canh]; so = re.sub(r'\D', '', (re.findall(r'0\d{3}[ .]?\d{3}[ .]?\d{3}', canh[-1]['loi']) or [''])[-1])
    print('\n'.join(ds), flush=True)
    for lan in range(3):
        k = goi(f'/v1/text-to-speech/{GIONG}/with-timestamps?output_format=mp3_44100_128', {'text': '\n\n'.join(ds), 'model_id': 'eleven_v3', 'seed': 11 + lan, 'voice_settings': {'stability': .5}})
        open('giong.mp3', 'wb').write(base64.b64decode(k['audio_base64']))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'giong.mp3', '-af', f'atempo={NHANH}', '-ar', str(SR), '-ac', '1', 'giong-ca.wav'], check=True)
        a = sf.read('giong-ca.wav')[0]; m = moc(ds, k['alignment'])
        for i, (b, e) in enumerate(m):
            b = (m[i - 1][1] + b) / 2 if i else 0; e = (e + m[i + 1][0]) / 2 if i + 1 < len(m) else 1e9
            sf.write(f'loi_{i}.wav', cat(a[int(b / NHANH * SR):int(min(e / NHANH * SR, len(a)))]), SR)
        if not so or dung_so(f'loi_{len(ds) - 1}.wav', so): return print('Đọc xong, số điện thoại đúng.')
        print(f'Lần {lan + 1} đọc chưa rõ số điện thoại, đọc lại.', flush=True)
    raise SystemExit('Đọc 3 lần vẫn chưa rõ số điện thoại, dừng lại.')
if __name__ == '__main__': main()
