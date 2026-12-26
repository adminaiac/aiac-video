# Đọc lời từng cảnh bằng VoxCPM2 (mã nguồn mở, Apache-2.0), chạy trên CPU.
# giong.wav là giọng do chính VoxCPM2 tạo ra từ lời mô tả, không phải giọng của người nào. Chỉ lấy chất giọng của nó, còn cảm xúc thì dặn riêng cho từng câu.
import json, os, re, time
import librosa, numpy as np, soundfile as sf, torch
from voxcpm import VoxCPM
CX = {  # lời dặn cảm xúc, VoxCPM2 hiểu tiếng Anh
    'mo': 'surprised and very curious, teasing, building suspense, lively rising intonation',
    'hoi': 'curious and playful, asking a close friend, lively rising intonation',
    'vui': 'delighted and smiling, relieved, bright energetic tone, strong emphasis',
    'ke': 'expressive storyteller, warm and engaging, varied intonation, emphasizing key words',
    'cuoi': 'warm, sincere and smiling, inviting a close friend, gentle emphasis'}
def tach(c):  # mỗi câu là một dòng, đọc riêng với cảm xúc riêng; câu dưới 3 chữ thì đọc liền câu sau
    r = []; cho = ''
    for x in re.findall(r'[^.!?…]+(?:[.!?…]+(?=\s|$)|[.](?=\S)|$)+', c['loi']):
        x = (cho + ' ' + x.strip()).strip(); cho = ''
        if not x: continue
        if len(x.split()) < 3: cho = x; continue
        r.append(['hoi' if x.endswith('?') else c['kieu'] if c.get('kieu') in ('mo', 'cuoi') else 'vui' if x.endswith('!') else 'ke', x])
    if cho: r = r or [['ke', '']]; r[-1][1] = (r[-1][1] + ' ' + cho).strip()
    return r
def dien(a, sr):  # độ lên xuống giọng, tính bằng nửa cung
    f = librosa.yin(librosa.resample(a.astype('float32'), orig_sr=sr, target_sr=16000), fmin=65, fmax=350, sr=16000, frame_length=1024)
    e = librosa.feature.rms(y=librosa.resample(a.astype('float32'), orig_sr=sr, target_sr=16000), frame_length=1024, hop_length=256)[0]; n = min(len(f), len(e)); f = f[:n][e[:n] > .25 * e.max()]
    return float(12 * np.log2(np.percentile(f, 90) / np.percentile(f, 10)))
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
    for a, b in {'GTGT': 'giá trị gia tăng', 'TNCN': 'thu nhập cá nhân', 'TNDN': 'thu nhập doanh nghiệp', 'BHXH': 'bảo hiểm xã hội', 'AIAC': os.environ.get('TEN', 'A, I, A, Xê')}.items(): s = re.sub(rf'\b{a}\b', b, s)
    return re.sub(r'\s+', ' ', s).strip()
def cat(a, sr):  # bỏ khoảng lặng đầu và cuối
    k = np.flatnonzero(np.abs(a) > .02 * np.abs(a).max()); return a[max(0, k[0] - int(.04 * sr)):k[-1] + int(.12 * sr)]
if __name__ == '__main__':
    v = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False, device='cpu'); sr = v.tts_model.sample_rate
    viec = json.load(open('viec.json', encoding='utf-8')); bat = time.time()
    for i, c in enumerate(viec['canh']):
        doan = []
        for j, (k, y) in enumerate(tach(c)):
            x = loi(y); n = len(x.split()); tot = None
            for lan in range(4):  # đọc 2 lần đúng nhịp rồi giữ lần diễn cảm hơn; quá nhanh hoặc quá chậm là đọc sót hoặc lặp
                t = time.time(); torch.manual_seed(100 * i + 10 * j + lan + 7)
                a = cat(np.asarray(v.generate(text=f'({CX[k]}){x}', reference_wav_path='giong.wav', cfg_value=float(os.environ.get('CFG', '2')), inference_timesteps=10, retry_badcase_max_times=1)), sr); d = len(a) / sr / n; lech = abs(d - .28); dc = dien(a, sr); dat = lech < (.12 if n < 6 else .08)
                print(f'Dòng {i + 1}.{j + 1} [{k}] lần {lan + 1}: {n} chữ, {d:.3f} giây mỗi chữ, lên xuống {dc:.1f}, đọc mất {time.time() - t:.0f} giây', flush=True)
                diem = (0, -min(dc, 13)) if dat else (1, lech)
                if tot is None or diem < tot[1]: tot = (lech, diem, a)
                if (lan and tot[1][0] == 0) or time.time() - bat > 3000: break
            if tot[0] > (.3 if n < 6 else .17): raise SystemExit(f'Cảnh {i + 1} đọc không đúng độ dài, dừng lại.')
            a = tot[2]; a = a * min(.09 / np.sqrt(np.mean(a ** 2)), .97 / np.abs(a).max())  # cho các đoạn to bằng nhau
            doan += [a, np.zeros(int(.32 * sr), a.dtype)]
        sf.write(f'loi_{i}.wav', np.concatenate(doan[:-1]), sr)
