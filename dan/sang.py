# ../viec.json (kịch bản máy viết) -> loi.json cho hai người dẫn, canh.json dữ liệu cảnh kèm chỗ hiện chữ theo lời
import json, os, re, sys, unicodedata
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from chu import loi
tron = lambda x: re.sub(r'[^\w ]', '', unicodedata.normalize('NFC', x.lower())).split()
S = 'Southern Vietnamese (Saigon) accent, '
G = {'nu': ['Erinome', S + 'young professional woman presenter, bright, warm, lively, natural pace'], 'nam': ['Charon', S + 'professional man, tax advisor, confident, friendly, natural pace']}
CX = {'moc': 'curious, intrigued, hooking the viewer', 'dap': 'confident, happy reveal', 'chao': 'bright, welcoming, smiling', 'chuyen': 'friendly, curious, talking to a colleague', 'hoi': 'curious, quick', 'lo': 'worried, concerned', 'the': 'warm, clear, reassuring', 'tru': 'explaining step by step, unhurried', 'cong': 'gentle warning, step by step', 'sosanh': 'explaining, a little surprised', 'viec': 'helpful, clear', 'cuoi': 'warm, inviting'}
CHAO = {'ai': 'nu', 'kieu': 'chao', 'loi': 'Chào các bạn. Đây là bản tin AIAC.'}
def doc(x):
    if re.search(r'\bAIAC\b', x): return re.sub(r'\bAIAC\b', 'A, I, A, C', x)
    return re.sub(r'\s+', ' ', loi(re.sub(r'(?<=\d)[-/](?=\d+%)', ' đến ', x))).strip()
sach = lambda s: [y for y in (z.strip('.,:;!?"').lower() for z in (s or '').split()) if y]
def tim(w, tu, m):  # chữ đầu tiên trong lời ứng với mục này: ưu tiên con số, rồi tới chữ
    g, t = sach(m.get('g')), sach(m.get('t'))
    for k in [y for y in g if re.search(r'\d', y)] + [y for y in t if re.search(r'\d', y)]:
        for i in range(tu, len(w)):
            if w[i] == k: return i
    for n in (3, 2):
        for ds in (t, g):
            for j in range(len(ds) - n + 1):
                for i in range(tu, len(w) - n + 1):
                    if w[i:i + n] == ds[j:j + n]: return i
V = json.load(open('../viec.json', encoding='utf-8')); C = V['canh'][:]; C.insert(2, CHAO)
ds, canh = [], []
for c in C:
    k = c['kieu']; tho = re.sub(r'(0\d{3})[ .](\d{3})[ .](\d{3})', r'\1~\2~\3', re.sub(r'\s+', ' ', c['loi']).strip()).split(' ')
    w2 = [(x.replace('~', ' '), doc(x.replace('~', ' '))) for x in tho]; w = [(sach(a) or [''])[0] if '~' not in b else '' for (a, _), b in zip(w2, tho)]
    vt, tk, n = [], [], 0
    for a, b in w2:
        q = len(tron(b)); vt.append(n); n += q; a = a.replace(' ', '\u00a0')
        # số đi liền đơn vị để phụ đề không ngắt giữa chừng
        if tk and (not q or re.fullmatch(r'\d[\d.,]*', tk[-1][0]) and re.match(r'(tỷ|triệu|nghìn|đồng|tháng|năm|ngày|người|lần)\b', a)): tk[-1][0] += '\u00a0' + a; tk[-1][1] += q
        else: tk.append([a, q])
    if tk[0][1] == 0 and len(tk) > 1: tk[1][0] = tk[0][0] + ' ' + tk[1][0]; tk.pop(0)
    dau_cau = [0] + [i + 1 for i, (a, _) in enumerate(w2[:-1]) if re.search(r'[.!?]$', a)]
    o = {x: y for x, y in c.items() if x not in ('loi', 'noi')}; muc = []
    for ten in ('goc', 'bot', 'con', 'a', 'b', 'tong'):
        if c.get(ten) and k in ('tru', 'cong'): muc.append((ten, c[ten]))
    muc += [(f'hang{j}', h) for j, h in enumerate(c.get('hang') or [])] + ([('chot', c['chot'])] if c.get('chot') else [])
    luc, tu, truoc = {}, 0, 0.
    for j, (ten, h) in enumerate(muc):
        p = tim(w, tu, h); f = vt[p] if p is not None else None
        if f is not None: tu = p + 1
        else: f = min(n - 1, max(truoc + 1, n * (j + .3) / len(muc)))
        luc[ten] = round(max(f, truoc), 2); truoc = luc[ten]
    hoi = [i for i in dau_cau if '?' in ' '.join(a for a, _ in w2[i:]).split('. ')[0]] if k in ('moc', 'chuyen') else []
    if k == 'cuoi': hoi = [i for i, e in zip(dau_cau, dau_cau[1:] + [len(w2)]) if any('AIAC' in a for a, _ in w2[i:e])]
    luc['cau'] = vt[hoi[-1] if hoi else dau_cau[-1] if k in ('moc', 'chuyen', 'cong', 'cuoi') else 0]
    o['luc'] = luc; canh.append(o); ds.append({'ai': c['ai'], 'loi': ' '.join(b for _, b in w2), 'cx': CX['lo' if c.get('mat') == 'lo' else k], 'tk': tk})
ghi = lambda f, d: json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
ghi('loi.json', {'giong': G, 'loi': [{k: x[k] for k in ('ai', 'loi', 'cx')} for x in ds]}); ghi('canh.json', {'ten': V.get('nhan_vat') or 'Chị Lan', 'vidu': bool(V.get('vi_du')), 'canh': canh, 'tk': [x['tk'] for x in ds]})
print(len(ds), 'cảnh,', sum(len(tron(d['loi'])) for d in ds), 'tiếng')
