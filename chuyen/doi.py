# phim.json -> loi.json (lời đọc cho từng nhân vật) và chu.js (chữ hiện trên màn hình, mỗi chữ ứng với mấy tiếng đọc)
import json, re
from chu import loi
tron = lambda x: re.sub(r'[^\w ]', '', __import__('unicodedata').normalize('NFC', x.lower())).split()
P = json.load(open('phim.json', encoding='utf-8'))
S = 'Southern Vietnamese (Saigon) accent, '
G = {'tu': ['Kore', S + 'bossy funny middle-aged shop owner, loud, exasperated but warm, comic timing'], 'ba': ['Puck', S + 'carefree goofy delivery man, cheerful, clueless, comic timing'], 'na': ['Leda', S + 'very young cute office girl, small high voice, careful and a bit worried'], 'an': ['Sulafat', S + 'calm warm confident advisor woman, speaks simply and clearly, slight smile'], 'khach': ['Zephyr', S + 'woman customer, polite but impatient']}
ds, chu = [], []
def doc(x):
    if re.search(r'\bAIAC\b', x): return re.sub(r'\bAIAC\b', 'A, I, A, C', x)
    d = re.sub(r'(?<=\d)[-/](?=\d+%)', ' đến ', x); return re.sub(r'\s+', ' ', loi(d)).strip()
for c in P['canh']:
    for y in c['loi']:
        y['noi'] = re.sub(r'\s+', ' ', y['noi']).strip(); w = [(x, doc(x)) for x in y['noi'].split(' ')]
        ds.append({'ai': y['ai'], 'loi': ' '.join(b for _, b in w), 'cx': re.sub(r'[^\w ,]', '', str(y.get('cx') or 'natural'))[:80]}); r = []
        for a, b in w:
            n = len(tron(b))
            if n or not r: r.append([a, n])
            else: r[-1][0] += ' ' + a
        chu.append(r)
json.dump({'giong': {k: v for k, v in G.items() if any(d['ai'] == k for d in ds)}, 'loi': ds}, open('loi.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open('chu.js', 'w', encoding='utf-8').write('const PHIM=' + json.dumps(P, ensure_ascii=False) + ',CHU=' + json.dumps(chu, ensure_ascii=False) + ';\n')
print(len(ds), 'câu,', sum(len(tron(d['loi'])) for d in ds), 'tiếng'); [print(d['ai'] + ':', d['loi']) for d in ds]
