# ../viec.json (kịch bản máy viết) -> loi.json cho hai người dẫn, chu.json phụ đề, ban.json dữ liệu cảnh
import json, os, re, sys, unicodedata
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from chu import loi
tron = lambda x: re.sub(r'[^\w ]', '', unicodedata.normalize('NFC', x.lower())).split()
V = json.load(open('../viec.json', encoding='utf-8')); so = len(json.load(open('../bantin/so.json', encoding='utf-8'))['tin']) + 1
S = 'Southern Vietnamese (Saigon) accent, '
G = {'nu': ['Erinome', S + 'young professional woman presenter, bright, warm, lively, natural pace'], 'nam': ['Charon', S + 'professional man, tax advisor, confident, friendly, natural pace']}
CX = {'mo': 'curious, inviting', 'bang': 'clear, confident', 'doi': 'explaining, a little surprised', 'ds': 'firm, helpful', 'cuoi': 'warm, friendly'}
MAU = ['lam', 'xanh', 'cam', 'do']
def doc(x):
    if re.search(r'\bAIAC\b', x): return re.sub(r'\bAIAC\b', 'A, I, A, C', x)
    return re.sub(r'\s+', ' ', loi(re.sub(r'(?<=\d)[-/](?=\d+%)', ' đến ', x))).strip()
def tim(w, tu, m):  # chữ đầu tiên trong lời ứng với dòng này: ưu tiên con số, rồi tới chữ
    tach = lambda s: [y for y in (z.strip('.,:;!?').lower() for z in (s or '').split()) if y]
    g, t = tach(m.get('g')), tach(m.get('t')); w = [y.strip('.,:;!?').lower() for y in w]
    for k in [y for y in g if re.search(r'\d', y)] + [y for y in t if re.search(r'\d', y)]:
        for i in range(tu, len(w)):
            if w[i] == k: return i
    for ds in (t, g):
        for n in (3, 2):
            for j in range(len(ds) - n + 1):
                for i in range(tu, len(w) - n + 1):
                    if w[i:i + n] == ds[j:j + n]: return i
ds, chu, canh = [], [], []
for i, c in enumerate(V['canh']):
    ai = 'nam' if i % 2 else 'nu'; k = c['kieu']; mau = MAU[i % 4]
    w = [x.replace('~', ' ') for x in re.sub(r'(0\d{3})[ .](\d{3})[ .](\d{3})', r'\1~\2~\3', re.sub(r'\s+', ' ', c['loi']).strip()).split(' ')]; w2 = [(x, doc(x)) for x in w]
    ds.append({'ai': ai, 'loi': ' '.join(b for _, b in w2), 'cx': CX[k]}); r = []; vt = []
    for a, b in w2:
        n = len(tron(b)); vt.append(sum(x[1] for x in r))
        if n or not r: r.append([a, n])
        else: r[-1][0] += ' ' + a
    chu.append(r); tong = max(1, sum(x[1] for x in r)); H = c.get('hang') or []; n = len(H); tieu = c['dau'].upper()
    luc, tu, truoc = [], 0, 0.
    for j, h in enumerate(H):
        p = tim(w, tu, h); f = (j + .4) / (n + .3)
        if p is not None and vt[p] / tong >= truoc: f = vt[p] / tong; tu = p + 1
        f = min(max(f, truoc + .04 if j else 0), .9); luc.append(round(f, 3)); truoc = f
    o = {'nguoi': 'phai' if ai == 'nam' else 'trai', 'tieu': tieu, 'mau': mau, 'nguon': c.get('phu') or ''}
    if k == 'mo': o.update(kieu='so', nhac='mo', nguon='', muc=[{'so': c.get('so') or '15 NGÀY', 'nhan': c.get('phu') or '', 'luc': .06}])
    elif k in ('bang', 'doi'): o.update(kieu='hang', muc=[{'nhan': h['t'], 'so': h['g'], 'luc': luc[j], 'mau': ['lam', 'cam'][j] if k == 'doi' else ['lam', 'xanh', 'cam'][j]} for j, h in enumerate(H)])
    elif k == 'ds': o.update(kieu='viec', mau='xanh', muc=[{'nhan': h['t'], 'luc': luc[j]} for j, h in enumerate(H)])
    else: o = {'kieu': 'lienhe', 'mau': 'xanh', 'nhac': 'het', 'nguon': '', 'muc': [{'so': '0914 881 612', 'nhan': c['dau'], 'luc': .25}]}
    if not o['nguon']: del o['nguon']
    canh.append(o)
ghi = lambda f, d: json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
ghi('loi.json', {'giong': G, 'loi': ds}); ghi('chu.json', chu); ghi('ban.json', {'so': so, 'canh': canh})
print(len(ds), 'cảnh,', sum(len(tron(d['loi'])) for d in ds), 'tiếng')
