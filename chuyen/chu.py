# Đổi số, ngày, số điện thoại, chữ viết tắt thành chữ đọc.
import re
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
    for a, b in {'GTGT': 'giá trị gia tăng', 'TNCN': 'thu nhập cá nhân', 'TNDN': 'thu nhập doanh nghiệp', 'BHXH': 'bảo hiểm xã hội'}.items(): s = re.sub(rf'\b{a}\b', b, s)
    return re.sub(r'\s+', ' ', s).strip()
