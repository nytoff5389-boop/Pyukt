# -*- coding: utf-8 -*-
"""รูปประกอบโจทย์ (SVG วาดจากค่าในโจทย์โดยตรง จึงตรงกับตัวเลขในโจทย์ทุกครั้ง)
apply(pid, out) เรียกหลัง patches: เติม q['fig'] และปรับถ้อยคำให้เป็นแบบ ทปอ. ("ดังรูป")
"""
import re, math
LOG = []
NUM = r'[–\-]?\d+(?:\.\d+)?'

def fnum(s):
    return float(str(s).replace('–', '-').replace('−', '-'))

def fmt(v):
    v = round(v, 6)
    s = ('%g' % v)
    return s.replace('-', '–')

# ---------------------------------------------------------------- SVG core
DEFS = ('<defs><marker id="qa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" '
        'orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="currentColor"/></marker></defs>')

def svg(w, h, body, maxw=None):
    st = f' style="max-width:{maxw or w}px"'
    return (f'<svg class="qfig" viewBox="0 0 {w:g} {h:g}" width="100%"{st} role="img" '
            f'font-family="Sarabun, \'TH Sarabun New\', serif" font-size="15" fill="none" stroke="currentColor">'
            + DEFS + body + '</svg>')

def ln(x1, y1, x2, y2, w=1.4, dash=None, arrow=False, col=None):
    d = f' stroke-dasharray="{dash}"' if dash else ''
    a = ' marker-end="url(#qa)"' if arrow else ''
    c = f' stroke="{col}"' if col else ''
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke-width="{w}"{d}{a}{c}/>'

def tx(x, y, s, anc='middle', size=None, it=False, bold=False, col=None):
    st = ''
    if size: st += f' font-size="{size}"'
    if it: st += ' font-style="italic"'
    if bold: st += ' font-weight="700"'
    return (f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anc}" fill="{col or "currentColor"}" stroke="none"'
            f'{st} dominant-baseline="middle" style="paint-order:stroke;stroke:var(--figbg,#fff);stroke-width:3px;stroke-linejoin:round">{s}</text>')

def poly(pts, w=1.6, dash=None, fill='none', close=False):
    d = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + (' Z' if close else '')
    da = f' stroke-dasharray="{dash}"' if dash else ''
    return f'<path d="{d}" stroke-width="{w}" fill="{fill}"{da}/>'

def circ(x, y, r, fill='none', w=1.4):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{fill}" stroke-width="{w}"/>'

def rect(x, y, w, h, fill='none', sw=1.4):
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{fill}" stroke-width="{sw}"/>'

def arc(cx, cy, r, a0, a1, w=1.2):
    """มุมเป็นองศาแบบคณิตศาสตร์ (ทวนเข็ม, แกน y ชี้ขึ้น)"""
    x0, y0 = cx + r * math.cos(math.radians(a0)), cy - r * math.sin(math.radians(a0))
    x1, y1 = cx + r * math.cos(math.radians(a1)), cy - r * math.sin(math.radians(a1))
    large = 1 if abs(a1 - a0) > 180 else 0
    sweep = 0 if a1 > a0 else 1
    return f'<path d="M{x0:.1f} {y0:.1f} A{r} {r} 0 {large} {sweep} {x1:.1f} {y1:.1f}" stroke-width="{w}"/>'

class Plot:
    """ระบบพิกัดคณิตศาสตร์ -> พิกัดภาพ"""
    def __init__(s, x0, x1, y0, y1, ux, uy=None, pad=(34, 30, 30, 22)):
        s.x0, s.x1, s.y0, s.y1 = x0, x1, y0, y1
        s.ux = ux; s.uy = uy or ux
        s.pl, s.pr, s.pt, s.pb = pad
        s.W = s.pl + (x1 - x0) * s.ux + s.pr
        s.H = s.pt + (y1 - y0) * s.uy + s.pb
    def X(s, x): return s.pl + (x - s.x0) * s.ux
    def Y(s, y): return s.pt + (s.y1 - y) * s.uy
    def P(s, x, y): return (s.X(x), s.Y(y))
    def grid(s, step=1, col='#9CA3AF'):
        b = ''
        x = math.ceil(s.x0 / step) * step
        while x <= s.x1 + 1e-9:
            b += ln(s.X(x), s.Y(s.y0), s.X(x), s.Y(s.y1), w=0.6, col=col); x += step
        y = math.ceil(s.y0 / step) * step
        while y <= s.y1 + 1e-9:
            b += ln(s.X(s.x0), s.Y(y), s.X(s.x1), s.Y(y), w=0.6, col=col); y += step
        return b
    def axes(s, xl='X', yl='Y', ticks=True, tstep=1, origin=True, skip0=True):
        b = ln(s.X(s.x0) - 4, s.Y(0), s.X(s.x1) + 12, s.Y(0), w=1.4, arrow=True)
        b += ln(s.X(0), s.Y(s.y0) + 4, s.X(0), s.Y(s.y1) - 12, w=1.4, arrow=True)
        b += tx(s.X(s.x1) + 16, s.Y(0) + 1, xl, anc='start', it=True)
        b += tx(s.X(0), s.Y(s.y1) - 20, yl, it=True)
        if ticks:
            x = math.ceil(s.x0 / tstep) * tstep
            while x <= s.x1 + 1e-9:
                if abs(x) > 1e-9:
                    b += ln(s.X(x), s.Y(0) - 3, s.X(x), s.Y(0) + 3, w=1)
                    b += tx(s.X(x), s.Y(0) + 13, fmt(x), size=12)
                x += tstep
            y = math.ceil(s.y0 / tstep) * tstep
            while y <= s.y1 + 1e-9:
                if abs(y) > 1e-9:
                    b += ln(s.X(0) - 3, s.Y(y), s.X(0) + 3, s.Y(y), w=1)
                    b += tx(s.X(0) - 7, s.Y(y), fmt(y), anc='end', size=12)
                y += tstep
            if origin: b += tx(s.X(0) - 7, s.Y(0) + 12, '0', anc='end', size=12)
        return b
    def curve(s, f, a, b, n=200, w=2, dash=None):
        segs, cur = [], []
        for i in range(n + 1):
            x = a + (b - a) * i / n; y = f(x)
            if s.y0 - 0.05 <= y <= s.y1 + 0.05 and s.x0 <= x <= s.x1: cur.append(s.P(x, y))
            else:
                if len(cur) > 1: segs.append(cur)
                cur = []
        if len(cur) > 1: segs.append(cur)
        return ''.join(poly(c, w=w, dash=dash) for c in segs)
    def dot(s, x, y, open_=False, r=3.6):
        return circ(s.X(x), s.Y(y), r, fill=('var(--figbg,#fff)' if open_ else 'currentColor'), w=1.5)

def nice_step(vals, maxticks=14):
    g = 0
    for v in vals:
        g = math.gcd(g, int(round(v)))
    g = g or 1
    span = max(vals) - min(vals)
    st = g
    while span / st > maxticks: st *= 2
    return g, st

# ---------------------------------------------------------------- handlers
H = {}
def h(pid, n):
    def d(f): H[(pid, n)] = f; return f
    return d

def rx(pat, t):
    m = re.search(pat, t)
    if not m: raise ValueError('no match: ' + pat)
    return [fnum(g) if re.fullmatch(NUM, g or '') else g for g in m.groups()]

# ---------- คณิต 1 ปี 68 ข้อ 24 : กราฟ f, g ไม่ต่อเนื่องที่ x = 1
def _pw_graph(name, Lm, Lp, v1, seed):
    """กราฟบน [-2,5] ต่อเนื่องทุกจุดยกเว้นอาจกระโดดที่ x = 1"""
    p = Plot(-2.6, 5.6, min(-2, Lm - 1.5, Lp - 1.5, v1 - 1.5, -1.5), max(5, Lm + 1.5, Lp + 1.5, v1 + 1.5), 28)
    # ซ้าย: ผ่าน (-2, a) โค้งไปหา (1, Lm); ขวา: เริ่มที่ (1, Lp) เป็นคลื่นถึง 5
    a = Lm + (1.5 if seed % 2 else -1.2)
    fl = lambda x: Lm + (a - Lm) * ((1 - x) / 3) ** 2 * (1 if seed % 2 else 1)
    fr = lambda x: Lp + 1.3 * math.sin((x - 1) * math.pi / 2.2) * (1 if seed % 3 else -1)
    b = p.grid(1) + p.axes(tstep=1)
    b += p.curve(fl, -2.4, 1) + p.curve(fr, 1, 5.3)
    # จุดที่ x = 1
    b += p.dot(1, v1)
    if abs(Lm - v1) > 1e-9: b += p.dot(1, Lm, open_=True)
    if abs(Lp - v1) > 1e-9: b += p.dot(1, Lp, open_=True)
    b += tx(p.X(5.3) + 4, p.Y(fr(5.3)) - 10, name, it=True, size=17, anc='start')
    return p, b

@h('68-math1', 24)
def _(q, si):
    t = q['text']
    fm, fp, f1, gm, gp, g1 = rx(r'f = (' + NUM + r'), lim<sub>x→1⁺</sub>f = (' + NUM + r'), f\(1\) = (' + NUM + r'); lim<sub>x→1⁻</sub>g = (' + NUM + r'), lim<sub>x→1⁺</sub>g = (' + NUM + r'), g\(1\) = (' + NUM + r')', t)
    p1, b1 = _pw_graph('f', fm, fp, f1, si)
    p2, b2 = _pw_graph('g', gm, gp, g1, si + 1)
    W = p1.W + p2.W + 10; Hh = max(p1.H, p2.H)
    fig = svg(W, Hh, b1 + f'<g transform="translate({p1.W + 10:.1f},0)">' + b2 + '</g>', maxw=640)
    rest = t[t.index('พิจารณา'):]
    q['text'] = 'กำหนดกราฟของฟังก์ชัน f และ g ดังรูป (จุดทึบคือค่าของฟังก์ชัน จุดโปร่งคือจุดที่ไม่อยู่บนกราฟ) ' + rest
    return fig

# ---------- คณิต 1 ปี 68 ข้อ 25 : กราฟ + เส้นสัมผัส
@h('68-math1', 25)
def _(q, si):
    t = q['text']
    a, b_, c = rx(r'ที่จุด \((' + NUM + r'), (' + NUM + r')\) ตัดแกน X ที่ x = (' + NUM + r')', t)
    m = (0 - b_) / (c - a)
    k = -0.18 if m < 0 else 0.18
    k = k if b_ > 0 else -k
    f = lambda x: b_ + m * (x - a) + k * (x - a) ** 2 - 0.02 * (x - a) ** 3
    tl = lambda x: b_ + m * (x - a)
    xs = [a, c, 0]
    x0, x1 = math.floor(min(xs) - 2), math.ceil(max(xs) + 2)
    ys = [tl(x0), tl(x1), b_, 0]
    y0 = math.floor(max(min(ys + [f(a - 1.5), f(a + 1.5)]), -6) - 1); y1 = math.ceil(min(max(ys + [f(a - 1.5), f(a + 1.5)]), 7) + 1)
    p = Plot(x0, x1, y0, y1, 26)
    body = p.grid(1) + p.axes(tstep=1)
    lo, hi = max(x0, a - 3.2), min(x1, a + 3.2)
    body += p.curve(f, lo, hi, w=2) + p.curve(tl, x0 + 0.3, x1 - 0.3, w=1.2)
    dy = 16 if k > 0 else -14
    body += p.dot(a, b_) + tx(p.X(a) + (10 if m*k>0 else -10), p.Y(b_) + dy, f'({fmt(a)}, {fmt(b_)})', anc=('start' if m*k>0 else 'end'), size=13)
    body += p.dot(c, 0, r=2.6)
    body += tx(p.X(hi) + 6, p.Y(f(hi)), 'f', it=True, anc='start', size=17)
    q['text'] = f'ให้ f เป็นฟังก์ชันที่มีกราฟและเส้นสัมผัสที่ x = {fmt(a)} ดังรูป ค่าของ f′({fmt(a)}) เท่ากับข้อใดต่อไปนี้'
    return svg(p.W, p.H, body, maxw=420)

# ---------- คณิต 1 ปี 69 ข้อ 5 : กราฟ f, g พหุนามดีกรีสาม
def _cubic(x1, y1, x2, y2):
    F = lambda x: x ** 3 / 3 - (x1 + x2) * x ** 2 / 2 + x1 * x2 * x
    c = (y1 - y2) / (F(x1) - F(x2))
    d = y1 - c * F(x1)
    return lambda x: c * F(x) + d

def _cubic_plot(name, x1, y1, x2, y2):
    f = _cubic(x1, y1, x2, y2)
    xa, xb = x1 - 1.6, x2 + 1.6
    lo = math.floor(min(y2 - 1, 0) - 0.5); hi = math.ceil(max(y1 + 1, 0) + 0.5)
    p = Plot(math.floor(min(xa, -1)), math.ceil(max(xb, 1)), lo, hi, 24)
    b = p.grid(1) + p.axes(tstep=1)
    b += p.curve(f, xa, xb) + p.dot(x1, y1) + p.dot(x2, y2)
    b += ln(p.X(x1), p.Y(y1), p.X(x1), p.Y(0), w=1, dash='4 3') + ln(p.X(x2), p.Y(y2), p.X(x2), p.Y(0), w=1, dash='4 3')
    b += tx(p.X(x1), p.Y(y1) - 12, f'({fmt(x1)}, {fmt(y1)})', size=12)
    b += tx(p.X(x2), p.Y(y2) + 13, f'({fmt(x2)}, {fmt(y2)})', size=12)
    b += tx(p.X(xb) - 4, p.Y(min(f(xb), hi)) + 4, name, it=True, size=17, anc='end')
    return p, b

@h('69-math1', 5)
def _(q, si):
    t = q['text']
    v = rx(r'สูงสุดสัมพัทธ์ที่ \((' + NUM + r'), (' + NUM + r')\) และจุดต่ำสุดสัมพัทธ์ที่ \((' + NUM + r'), (' + NUM + r')\) ฟังก์ชัน g มีกราฟรูปเดียวกันแต่มีจุดสูงสุดสัมพัทธ์ที่ \((' + NUM + r'), (' + NUM + r')\) และจุดต่ำสุดสัมพัทธ์ที่ \((' + NUM + r'), (' + NUM + r')\)', t)
    p1, b1 = _cubic_plot('f', *v[:4]); p2, b2 = _cubic_plot('g', *v[4:])
    W = p1.W + p2.W + 12; Hh = max(p1.H, p2.H)
    fig = svg(W, Hh, b1 + f'<g transform="translate({p1.W + 12:.1f},0)">' + b2 + '</g>', maxw=660)
    q['text'] = ('ให้ f และ g เป็นฟังก์ชันพหุนามดีกรีสามที่มีกราฟดังรูป (จุดที่ระบุคือจุดสูงสุดสัมพัทธ์และจุดต่ำสุดสัมพัทธ์) '
                 'ถ้า a และ b เป็นจำนวนเต็มที่ทำให้ g(x) = f(x + a) + b สำหรับทุกจำนวนจริง x แล้วค่าของ 2a + 3b เท่ากับเท่าใด')
    return fig

# ---------- คณิต 1 ปี 69 ข้อ 24 : กราฟฟังก์ชันแบ่งช่วง
def _parse_piece(e):
    e = e.replace('–', '-').replace('²', '**2').strip()
    e = re.sub(r'(\d)x', r'\1*x', e)
    return lambda x: eval(e, {'x': x})

@h('69-math1', 24)
def _(q, si):
    t = q['text']
    m = re.search(r'f\(x\) = (.+?) เมื่อ x &lt; (' + NUM + r'), f\((' + NUM + r')\) = (' + NUM + r') และ f\(x\) = (.+?) เมื่อ x &gt; (' + NUM + r')', t)
    if not m: raise ValueError('24')
    L = _parse_piece(m.group(1)); c = fnum(m.group(2)); v = fnum(m.group(4)); R = _parse_piece(m.group(5))
    lm, rp = L(c), R(c)
    xa, xb = c - 3, c + 3
    ys = [L(xa + i * 0.05) for i in range(int(3 / 0.05) + 1)] + [R(c + i * 0.05) for i in range(int(3 / 0.05) + 1)] + [v, 0]
    lo = math.floor(max(min(ys), -3)) - 1; hi = math.ceil(min(max(ys), 9)) + 1
    p = Plot(min(math.floor(xa), -1), max(math.ceil(xb), 1), lo, hi, 26)
    b = p.grid(1) + p.axes(tstep=1)
    b += p.curve(L, max(xa, p.x0 + 0.2), c) + p.curve(R, c, min(xb, p.x1 - 0.2))
    b += p.dot(c, lm, open_=abs(lm - v) > 1e-9) + p.dot(c, rp, open_=abs(rp - v) > 1e-9)
    if abs(lm - v) > 1e-9 and abs(rp - v) > 1e-9: b += p.dot(c, v)
    b += tx(p.X(min(xb, p.x1 - 0.2)) + 4, p.Y(max(min(R(min(xb, p.x1 - 0.2)), hi), lo)) - 10, 'f', it=True, size=17, anc='start')
    q['text'] = 'กำหนดกราฟของฟังก์ชัน f ดังรูป (จุดทึบคือค่าของฟังก์ชัน จุดโปร่งคือจุดที่ไม่อยู่บนกราฟ) ข้อความใดต่อไปนี้ถูกต้อง'
    return svg(p.W + 12, p.H, b, maxw=440)

# ---------- คณิต 1 ปี 69 ข้อ 30 : กราฟประกอบ (คงสูตรไว้)
@h('69-math1', 30)
def _(q, si):
    t = q['text']
    m = re.search(r'f\(x\) = (.+?) ถ้า a, b, c, d เป็นสมาชิกของเซต \{(.+?)\}', t)
    e = m.group(1).replace('–', '-').replace('³', '**3').replace('²', '**2')
    e = re.sub(r'(\d)x', r'\1*x', e); e = re.sub(r'(^|[^*\d])x\*\*', r'\1x**', e)
    f = lambda x: eval(e, {'x': x})
    S = [fnum(s) for s in m.group(2).split(',')]
    xa, xb = min(S) - 0.7, max(S) + 0.7
    ys = [f(xa + (xb - xa) * i / 100) for i in range(101)]
    lo, hi = math.floor(min(ys + [0])) - 1, math.ceil(max(ys + [0])) + 1
    uy = min(26, 260 / (hi - lo))
    p = Plot(math.floor(min(xa, -0.5)), math.ceil(max(xb, 0.5)), lo, hi, 40, uy)
    step = 1 if hi - lo <= 12 else (2 if hi - lo <= 24 else 5)
    b = p.axes(tstep=1, ticks=False)
    xx = math.ceil(p.x0)
    while xx <= p.x1:
        if xx: b += ln(p.X(xx), p.Y(0) - 3, p.X(xx), p.Y(0) + 3, w=1) + tx(p.X(xx), p.Y(0) + 13, fmt(xx), size=12)
        xx += 1
    b += p.curve(f, xa, xb)
    for s in S:
        b += p.dot(s, f(s), r=3) + ln(p.X(s), p.Y(f(s)), p.X(s), p.Y(0), w=0.9, dash='3 3')
    b += tx(p.X(xb) + 4, p.Y(max(min(f(xb), hi), lo)), 'y = f(x)', it=True, anc='start', size=14)
    q['text'] = t.replace('ถ้า a, b, c, d', 'ซึ่งมีกราฟดังรูป ถ้า a, b, c, d', 1)
    return svg(p.W + 50, p.H, b, maxw=460)

# ---------- คณิต 2 ปี 68 ข้อ 19 : ตาราง m × n
@h('68-math2', 19)
def _(q, si):
    r, c = rx(r'ตารางขนาด (\d+) × (\d+)', q['text'])
    r, c = int(r), int(c); s = 30
    b = ''
    for i in range(r + 1): b += ln(10, 10 + i * s, 10 + c * s, 10 + i * s, w=1.6)
    for j in range(c + 1): b += ln(10 + j * s, 10, 10 + j * s, 10 + r * s, w=1.6)
    q['text'] = q['text'].replace(f'ในตารางขนาด {r} × {c} ', f'ในตารางขนาด {r} × {c} ดังรูป ', 1)
    return svg(20 + c * s, 20 + r * s, b, maxw=20 + c * s)

# ---------- แผนภาพกล่อง
def _boxes(groups, unit='', label=None, lo=None, hi=None, horiz=True):
    vals = [v for g in groups for v in g[1]]
    g, st = nice_step(vals)
    lo = lo if lo is not None else (min(vals) // st) * st
    hi = hi if hi is not None else -(-max(vals) // st) * st
    L, R = 60, 20; W = 480; sc = (W - L - R) / (hi - lo)
    X = lambda v: L + (v - lo) * sc
    rowh = 54; top = 14
    Hh = top + rowh * len(groups) + 46
    b = ''
    v = lo
    while v <= hi + 1e-9:
        b += ln(X(v), top, X(v), top + rowh * len(groups), w=0.6, col='#9CA3AF')
        v += g if (hi - lo) / g <= 30 else st
    v = lo
    axy = top + rowh * len(groups) + 6
    b += ln(X(lo), axy, X(hi), axy, w=1.3)
    while v <= hi + 1e-9:
        b += ln(X(v), axy, X(v), axy + 5, w=1.2) + tx(X(v), axy + 16, fmt(v), size=12)
        v += st
    if label: b += tx((X(lo) + X(hi)) / 2, axy + 34, label, size=14)
    for i, (name, (mn, q1, md, q3, mx)) in enumerate(groups):
        cy = top + rowh * i + rowh / 2
        b += ln(X(mn), cy, X(q1), cy, w=1.5) + ln(X(q3), cy, X(mx), cy, w=1.5)
        b += ln(X(mn), cy - 9, X(mn), cy + 9, w=1.5) + ln(X(mx), cy - 9, X(mx), cy + 9, w=1.5)
        b += rect(X(q1), cy - 15, X(q3) - X(q1), 30, fill='var(--figbox,#E5E7EB)', sw=1.5)
        b += ln(X(md), cy - 15, X(md), cy + 15, w=2)
        if name: b += tx(L - 8, cy, name, anc='end', size=14)
    return svg(W, Hh, b, maxw=520)

@h('68-math2', 23)
def _(q, si):
    t = q['text']
    v = rx(r'เพศหญิง: ต่ำสุด (\d+), Q₁ (\d+), มัธยฐาน (\d+), Q₃ (\d+), สูงสุด (\d+); เพศชาย: ต่ำสุด (\d+), Q₁ (\d+), มัธยฐาน (\d+), Q₃ (\d+), สูงสุด (\d+)', t)
    fig = _boxes([('เพศหญิง', v[:5]), ('เพศชาย', v[5:])], label='คะแนนความพึงพอใจ', lo=0, hi=100)
    q['text'] = 'คะแนนความพึงพอใจต่อการใช้แอปพลิเคชันซื้อของออนไลน์ ซึ่งมีค่าตั้งแต่ 0 – 100 คะแนน แบ่งเป็นเพศชายและเพศหญิง แสดงด้วยแผนภาพกล่องได้ดังนี้ ข้อความใดต่อไปนี้สรุปได้ถูกต้อง'
    return fig

@h('69-math2', 15)
def _(q, si):
    t = q['text']
    v = rx(r'ค่าต่ำสุด (' + NUM + r'), Q₁ = (' + NUM + r'), มัธยฐาน (' + NUM + r'), Q₃ = (' + NUM + r') และค่าสูงสุด (' + NUM + r') \((.+?)\)', t)
    unit = v[5]
    fig = _boxes([('', v[:5])], label=f'ข้อมูล ({unit})')
    q['text'] = re.sub(r'แผนภาพกล่องของข้อมูลกลุ่มหนึ่งมีค่าต่ำสุด.+?\((?:.+?)\) ', f'ข้อมูลกลุ่มหนึ่ง (หน่วย: {unit}) แสดงด้วยแผนภาพกล่องได้ดังรูป ', t, count=1)
    return fig

# ---------- แผนภาพจุด
@h('69-math2', 16)
def _(q, si):
    t = q['text']
    pairs = [(int(a), int(b)) for a, b in re.findall(r'(\d+) ชิ้น: (\d+) คน', t)]
    xs = [a for a, _ in pairs]; lo, hi = max(min(xs) - 1, 0), max(xs) + 1
    L = 30; sx = 64; W = L * 2 + (hi - lo) * sx; mx = max(b for _, b in pairs)
    r = 7; gap = 18; base = 26 + mx * gap
    b = ln(L - 10, base, W - L + 10, base, w=1.4)
    for x in range(lo, hi + 1):
        X = L + (x - lo) * sx
        b += ln(X, base, X, base + 5, w=1.2) + tx(X, base + 17, str(x), size=13)
    for x, c in pairs:
        X = L + (x - lo) * sx
        for k in range(c): b += circ(X, base - 12 - k * gap, r, fill='currentColor', w=0)
    b += tx(W / 2, base + 38, 'จำนวนชิ้นขนม (ชิ้น)', size=14)
    q['text'] = re.sub(r'แผนภาพจุด.+?แสดงความถี่ดังนี้ — .+? คน (จำนวนคน)', r'จำนวนชิ้นขนมที่นักเรียน 20 คนแต่ละคนรับประทาน แสดงด้วยแผนภาพจุดได้ดังรูป (หนึ่งจุดแทนนักเรียน 1 คน) \1', t, count=1)
    return svg(W, base + 52, b, maxw=480)

# ---------- แผนภาพการกระจาย
@h('69-math2', 17)
def _(q, si):
    t = q['text']
    m = re.search(r'ข้อมูล(.+?) \((?:x)?\)? ?กับ(.+?)(?: \((?:y)?\))?: ((?:\(' + NUM + ', ' + NUM + r'\)(?:, )?)+)', t)
    m = re.search(r'ข้อมูล(.+?)กับ(.+?): ((?:\(' + NUM + r', ' + NUM + r'\),? ?)+)', t)
    xl = m.group(1).replace(' (x)', '').strip(); yl = m.group(2).replace(' (y)', '').strip()
    pts = [(fnum(a), fnum(b)) for a, b in re.findall(r'\((' + NUM + r'), (' + NUM + r')\)', m.group(3))]
    xs = [a for a, _ in pts]; ys = [b for _, b in pts]
    def rng(v):
        span = max(v) - min(v); st = [0.5, 1, 2, 5, 10, 20, 25, 50][0]
        for s in [0.5, 1, 2, 5, 10, 20, 25, 50]:
            if span / s <= 8: st = s; break
        return math.floor(min(v) / st) * st - st, math.ceil(max(v) / st) * st, st
    x0, x1, sx = rng(xs); y0, y1, sy = rng(ys)
    L, B, W, Hh = 56, 50, 440, 300
    X = lambda x: L + (x - x0) / (x1 - x0) * (W - L - 16)
    Y = lambda y: Hh - B - (y - y0) / (y1 - y0) * (Hh - B - 16)
    b = ln(L, Hh - B, W - 6, Hh - B, w=1.3) + ln(L, Hh - B, L, 8, w=1.3)
    v = x0
    while v <= x1 + 1e-9:
        b += ln(X(v), Hh - B, X(v), Hh - B + 5, w=1) + tx(X(v), Hh - B + 16, fmt(v), size=12) + ln(X(v), Hh - B, X(v), 16, w=0.5, col='#CBD5E1'); v += sx
    v = y0
    while v <= y1 + 1e-9:
        b += ln(L - 5, Y(v), L, Y(v), w=1) + tx(L - 8, Y(v), fmt(v), anc='end', size=12) + ln(L, Y(v), W - 16, Y(v), w=0.5, col='#CBD5E1'); v += sy
    for a, c in pts: b += circ(X(a), Y(c), 4.2, fill='currentColor', w=0)
    b += tx((L + W) / 2, Hh - 14, xl, size=14)
    b += f'<text transform="translate(14,{(Hh - B) / 2:.0f}) rotate(-90)" text-anchor="middle" fill="currentColor" stroke="none" font-size="14">{yl}</text>'
    q['text'] = t.replace(m.group(0), f'ข้อมูล{xl} กับ{yl} แสดงด้วยแผนภาพการกระจายได้ดังรูป').replace('ดังรูป ข้อใด', 'ดังรูป ข้อสรุปใด')
    return svg(W, Hh, b, maxw=460)

# ---------- แผนภูมิแท่งเปรียบเทียบ
@h('69-math2', 19)
def _(q, si):
    t = q['text']
    data = re.findall(r'ยี่ห้อ ([A-Z]): เหนือ (\d+), กลาง (\d+), ใต้ (\d+)', t)
    regs = ['ภาคเหนือ', 'ภาคกลาง', 'ภาคใต้']
    fills = ['url(#hb1)', 'currentColor', 'url(#hb3)']
    mx = max(int(v) for d in data for v in d[1:])
    top = math.ceil(mx * 1.15 / 50) * 50
    L, B, W, Hh = 56, 64, 480, 300
    Y = lambda v: Hh - B - v / top * (Hh - B - 18)
    gw = (W - L - 10) / len(data); bw = gw / 4.4
    pat = ('<defs><pattern id="hb1" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.3" fill="currentColor" stroke="none"/></pattern>'
           '<pattern id="hb3" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke-width="1.6"/></pattern></defs>')
    b = pat + ln(L, Hh - B, W - 6, Hh - B, w=1.3) + ln(L, Hh - B, L, 10, w=1.3)
    st = 50 if top <= 400 else 100
    v = 0
    while v <= top:
        b += ln(L - 5, Y(v), L, Y(v), w=1) + tx(L - 8, Y(v), str(v), anc='end', size=12); v += st
    for i, d in enumerate(data):
        gx = L + gw * i + gw * 0.1
        for j in range(3):
            val = int(d[1 + j]); x = gx + j * bw * 1.05
            b += rect(x, Y(val), bw, Y(0) - Y(val), fill=fills[j], sw=1.2)
            b += tx(x + bw / 2, Y(val) - 9, str(val), size=12)
        b += tx(gx + 1.5 * bw, Hh - B + 16, 'ยี่ห้อ ' + d[0], size=14)
    lx = L + 10
    for j in range(3):
        b += rect(lx, Hh - 26, 14, 12, fill=fills[j], sw=1) + tx(lx + 20, Hh - 20, regs[j], anc='start', size=13); lx += 110
    b += f'<text transform="translate(14,{(Hh - B) / 2:.0f}) rotate(-90)" text-anchor="middle" fill="currentColor" stroke="none" font-size="13">ยอดขาย (เครื่อง)</text>'
    q['text'] = re.sub(r'ยอดขายเครื่องใช้ไฟฟ้า \(เครื่อง\) — .+? ใต้ \d+ (ข้อใด)', r'ยอดขายเครื่องใช้ไฟฟ้า 3 ยี่ห้อในแต่ละภาค แสดงด้วยแผนภูมิแท่งได้ดังรูป \1', t, count=1)
    return svg(W, Hh, b, maxw=500)



# ================================================================ ฟิสิกส์
def _ins(t, after, add=' ดังรูป'):
    """แทรกคำว่า ดังรูป หลังวลีแรกที่พบ"""
    i = t.find(after)
    if i < 0: return t
    i += len(after)
    return t[:i] + add + t[i:]

def _labeled_axes(W, Hh, L, B, xl, yl):
    b = ln(L, Hh - B, W - 14, Hh - B, w=1.4, arrow=True) + ln(L, Hh - B, L, 10, w=1.4, arrow=True)
    b += tx(W - 10, Hh - B + 18, xl, anc='end', size=14) + tx(L + 6, 12, yl, anc='start', size=14)
    return b

@h('68-phy', 4)
def _(q, si):
    t = q['text']
    m_, P, xa, xb, x0, x1, F2 = rx(r'มวล (' + NUM + r') kg ระหว่าง x = 0 ถึง \d+ m ดังนี้: ช่วง 0–\d+ m แรงเพิ่มเชิงเส้นจาก 0 เป็น (' + NUM + r') N ที่ x = (' + NUM + r') m แล้วลดเชิงเส้นเป็น 0 ที่ x = (' + NUM + r') m; ช่วง (' + NUM + r')–(' + NUM + r') m แรงคงที่ (' + NUM + r') N', t)
    top = math.ceil(max(P, F2)) + 1
    uy = min(34, 200 / top)
    p = Plot(0, 8, 0, top, 40, uy, pad=(40, 40, 44, 36))
    b = p.grid(1)
    b += ln(p.X(0), p.Y(0), p.X(8) + 14, p.Y(0), w=1.4, arrow=True) + ln(p.X(0), p.Y(0), p.X(0), p.Y(top) - 14, w=1.4, arrow=True)
    for k in range(0, 9): b += tx(p.X(k), p.Y(0) + 13, str(k), size=12)
    for k in range(0, top + 1): b += tx(p.X(0) - 8, p.Y(k), str(k), anc='end', size=12)
    b += tx(p.X(8) + 18, p.Y(0) + 13, 'x (m)', anc='start', size=13) + tx(p.X(0), p.Y(top) - 24, 'F (N)', size=13)
    b += poly([p.P(0, 0), p.P(xa, P), p.P(xb, 0)], w=2.2) + poly([p.P(xb, 0), p.P(x0, F2), p.P(x1, F2)], w=2.2)
    b += ln(p.X(x1), p.Y(F2), p.X(x1), p.Y(0), w=2.2)
    q['text'] = t[:t.index('ระหว่าง x = 0')] + 'โดยขนาดของแรงเปลี่ยนแปลงตามตำแหน่ง x ดังกราฟ ' + t[t.index('ถ้าที่ x = 0'):]
    return svg(p.W + 30, p.H, b, maxw=440)

@h('68-phy', 13)
def _(q, si):
    t = q['text']
    r, = rx(r'ครึ่งวงกลมรัศมี (' + NUM + r') mm', t)
    W, Hh = 420, 200; cx, cy, R = 210, 140, 100
    b = ''
    for y in (40, 100, 175):
        b += ln(20, y, 400, y, w=1.2, arrow=True) + tx(404, y - 12, 'E', it=True, bold=True, anc='end', size=15)
    b += arc(cx, cy, R, 180, 0, w=2.2)
    b += f'<path d="M{cx - 4:.0f} {cy - R + 6:.0f} l6 -6 l-6 -6" stroke-width="1.6" transform="rotate(0)"/>'
    b += circ(cx - R, cy, 4.5, fill='currentColor', w=0) + circ(cx + R, cy, 4.5, fill='currentColor', w=0) + circ(cx, cy, 7, fill='currentColor', w=0)
    b += tx(cx - R - 14, cy + 2, 'A', size=16) + tx(cx + R + 14, cy + 2, 'B', size=16) + tx(cx, cy - 18, 'โปรตอน', size=13)
    b += ln(cx + 8, cy + 16, cx + R, cy + 16, w=1, arrow=True) + tx((cx + cx + R) / 2, cy + 28, f'{fmt(r)} mm', size=13)
    q['text'] = _ins(t, 'โดย A อยู่ทางซ้ายและ B อยู่ทางขวาของโปรตอน (AB ขนานแกน x)')
    return svg(W, Hh + 10, b, maxw=440)

@h('68-phy', 14)
def _(q, si):
    t = q['text']
    th, = rx(r'ทำมุม (' + NUM + r')° กับแกน x', t)
    W, Hh = 420, 230; ox, oy = 120, 170
    b = ''
    for i in range(5):
        for j in range(4):
            x, y = 40 + i * 85, 30 + j * 55
            b += ln(x - 6, y - 6, x + 6, y + 6, w=1.3) + ln(x - 6, y + 6, x + 6, y - 6, w=1.3)
    L = 210; ex, ey = ox + L * math.cos(math.radians(th)), oy - L * math.sin(math.radians(th))
    b += ln(ox - 40, oy, ox + 260, oy, w=1, dash='4 3') + tx(ox + 266, oy, 'x', it=True, anc='start')
    b += f'<line x1="{ox:.1f}" y1="{oy:.1f}" x2="{ex:.1f}" y2="{ey:.1f}" stroke-width="9" stroke-linecap="round"/>'
    b += f'<line x1="{ox:.1f}" y1="{oy:.1f}" x2="{ex:.1f}" y2="{ey:.1f}" stroke-width="6" stroke="var(--figbg,#fff)" stroke-linecap="round"/>'
    mx, my = ox + 0.62 * L * math.cos(math.radians(th)), oy - 0.62 * L * math.sin(math.radians(th))
    nx, ny = -math.sin(math.radians(th)), -math.cos(math.radians(th))
    ax0, ay0 = mx + 18 * nx, my + 18 * ny
    b += ln(ax0, ay0, ax0 - 50 * math.cos(math.radians(th)), ay0 + 50 * math.sin(math.radians(th)), w=1.5, arrow=True)
    b += tx(ax0 + 10 * nx - 10, ay0 + 10 * ny - 6, 'I', it=True, size=16)
    b += arc(ox, oy, 42, 0, th, w=1.2) + tx(ox + 56 * math.cos(math.radians(th / 2)), oy - 56 * math.sin(math.radians(th / 2)), f'{fmt(th)}°', size=13)
    q['text'] = _ins(t, 'ทิศ –z')
    return svg(W, Hh, b, maxw=440)

def _res(x, y, w=44, h=14, lab=None, val=None):
    b = rect(x, y - h / 2, w, h, fill='var(--figbg,#fff)', sw=1.6)
    if lab: b += tx(x + w / 2, y - h / 2 - 10, lab, it=True, size=14)
    return b

@h('68-phy', 15)
def _(q, si):
    t = q['text']
    r1, r2, r3 = rx(r'R₁ = (' + NUM + r') Ω ต่ออนุกรมกับชุดขนานของ R₂ = (' + NUM + r') Ω และ R₃ = (' + NUM + r') Ω', t)
    W, Hh = 380, 130; y = 50
    b = ln(20, y, 70, y, w=1.6) + _res(70, y, lab=f'R₁ = {fmt(r1)} Ω') + ln(114, y, 170, y, w=1.6)
    b += ln(170, y, 170, y + 50, w=1.6) + ln(170, y, 200, y, w=1.6) + _res(200, y, lab=f'R₂ = {fmt(r2)} Ω') + ln(244, y, 274, y, w=1.6)
    b += ln(170, y + 50, 200, y + 50, w=1.6) + _res(200, y + 50) + tx(222, y + 72, f'R₃ = {fmt(r3)} Ω', it=True, size=14) + ln(244, y + 50, 274, y + 50, w=1.6)
    b += ln(274, y, 274, y + 50, w=1.6) + ln(274, y, 350, y, w=1.6)
    b += circ(20, y, 3.5, fill='var(--figbg,#fff)') + circ(350, y, 3.5, fill='var(--figbg,#fff)')
    q['text'] = _ins(t, 'R₃ = ' + fmt(r3) + ' Ω', ' ดังรูป').replace('ดังรูป เมื่อต่อ', 'ดังรูป เมื่อต่อปลายทั้งสองเข้า')
    return svg(W, Hh, b, maxw=400)

@h('68-phy', 16)
def _(q, si):
    t = q['text']
    a, c = rx(r'ยาวด้าน (' + NUM + r') และ (' + NUM + r') cm', t)
    sc = 200 / c; W = Hh = 260; o = 130
    A, C = a * sc / 2, c * sc / 2
    b = ln(10, o, 250, o, w=1, arrow=True) + ln(o, 250, o, 10, w=1, arrow=True) + tx(252, o - 10, 'x', it=True) + tx(o + 10, 12, 'y', it=True)
    # ×  เฉพาะระหว่างขด
    st = 15
    k = -C + st / 2
    while k < C:
        l = -C + st / 2
        while l < C:
            if max(abs(k), abs(l)) > A + 4 and max(abs(k), abs(l)) < C - 4:
                x, y = o + k, o + l
                b += ln(x - 3.5, y - 3.5, x + 3.5, y + 3.5, w=1.1) + ln(x - 3.5, y + 3.5, x + 3.5, y - 3.5, w=1.1)
            l += st
        k += st
    b += rect(o - C, o - C, 2 * C, 2 * C, sw=2.2) + rect(o - A, o - A, 2 * A, 2 * A, sw=2.2)
    b += tx(o + A - 4, o - A + 12, f'{fmt(a)} cm', anc='end', size=12) + tx(o + C, o - C - 9, f'{fmt(c)} cm', anc='end', size=12)
    q['text'] = _ins(t, 'จุดศูนย์กลางร่วมกัน')
    return svg(W, Hh + 6, b, maxw=300)

@h('68-phy', 18)
def _(q, si):
    W, Hh = 380, 200
    b = ln(20, 80, 360, 80, w=1.4) + ln(20, 80, 20, 190, w=1) + ln(360, 80, 360, 190, w=1)
    b += ln(20, 190, 360, 190, w=1)
    b += rect(100, 40, 100, 100, fill='var(--figbg,#fff)', sw=1.6)
    b += f'<ellipse cx="150" cy="40" rx="50" ry="10" stroke-width="1.6" fill="var(--figbg,#fff)"/>'
    b += ln(100, 80, 200, 80, w=1, dash='2 3')
    b += ln(200, 140, 300, 140, w=1.2, dash='4 3') + circ(300, 140, 3.5, fill='currentColor', w=0) + tx(312, 140, 'O', anc='start', size=15)
    q['text'] = _ins(q['text'], 'ลอยนิ่งในของเหลว')
    return svg(W, Hh, b, maxw=400)

@h('68-phy', 22)
def _(q, si):
    W, Hh = 300, 260; ox, oy = 90, 150
    b = ln(20, oy, 280, oy, w=1.4, arrow=True) + ln(ox, 240, ox, 12, w=1.4, arrow=True)
    b += tx(284, oy - 12, 'f', it=True, anc='end') + tx(ox + 8, 16, 'KE<tspan baseline-shift="sub" font-size="10">max</tspan>', anc='start', size=14)
    x0, y0 = ox + 60, oy; yi = oy + 50
    m = (y0 - yi) / (x0 - ox)
    b += ln(ox - 10, yi - 10 * m, 240, yi + m * (240 - ox), w=2)
    b += ln(ox, yi, ox + 6, yi, w=1) + ln(ox - 4, yi, x0, yi, w=1, dash='3 3')
    b += circ(x0, y0, 3.5, fill='currentColor', w=0) + tx(x0 + 8, y0 + 14, '(x, 0)', anc='start', size=13)
    b += circ(ox, yi, 3.5, fill='currentColor', w=0) + tx(ox - 6, yi + 12, '(0, –y)', anc='end', size=13)
    q['text'] = _ins(q['text'], 'กับความถี่แสง (f)')
    return svg(W, Hh, b, maxw=320)

@h('68-phy', 29)
def _(q, si):
    t = q['text']
    c1, c2, V = rx(r'C₁ = (' + NUM + r') μF และ C₂ = (' + NUM + r') μF ต่ออนุกรมกับแบตเตอรี่ (' + NUM + r') V', t)
    W, Hh = 320, 170
    b = poly([(150, 130), (40, 130), (40, 40), (100, 40)], w=1.6) + poly([(110, 40), (190, 40)], w=1.6) + poly([(200, 40), (280, 40), (280, 130), (170, 130)], w=1.6)
    for x in (100, 110, 190, 200): b += ln(x, 22, x, 58, w=2.2)
    b += tx(105, 76, f'C₁ = {fmt(c1)} μF', size=13) + tx(195, 76, f'C₂ = {fmt(c2)} μF', size=13)
    b += ln(150, 116, 150, 144, w=2.2) + ln(170, 122, 170, 138, w=3.4)
    b += tx(150, 106, '+', size=14) + tx(160, 158, f'{fmt(V)} V', size=13)
    q['text'] = _ins(t, f'แบตเตอรี่ {fmt(V)} V')
    return svg(W, Hh, b, maxw=340)

@h('69-phy', 1)
def _(q, si):
    t = q['text']
    L, va, ta, vb, tb = rx(r'สระยาว (' + NUM + r') m นักเรียน ก ออกตัวจากหยุดนิ่ง อัตราเร็วเพิ่มขึ้นสม่ำเสมอจนถึง (' + NUM + r') m·s<sup>–1</sup> ในเวลา (' + NUM + r') s .+?ส่วนนักเรียน ข อัตราเร็วเพิ่มขึ้นสม่ำเสมอจนถึง (' + NUM + r') m·s<sup>–1</sup> ในเวลา (' + NUM + r') s', t)
    W, Hh = 420, 250; L0, B = 62, 40
    tm = max(ta, tb) * 1.9; vm = max(va, vb) * 1.3
    X = lambda x: L0 + x / tm * (W - L0 - 50); Y = lambda v: Hh - B - v / vm * (Hh - B - 30)
    b = _labeled_axes(W, Hh, L0, B, 'เวลา (s)', 'อัตราเร็ว (m·s⁻¹)')
    b += poly([(X(0), Y(0)), (X(ta), Y(va)), (X(tm), Y(va))], w=2.2)
    b += poly([(X(0), Y(0)), (X(tb), Y(vb)), (X(tm), Y(vb))], w=2.2, dash='8 5')
    for v in sorted({va, vb}): b += ln(L0, Y(v), X(ta if v == va else tb), Y(v), w=1, dash='2 3') + tx(L0 - 6, Y(v), fmt(v), anc='end', size=13)
    for x in sorted({ta, tb}): b += ln(X(x), Y(0), X(x), Y(va if x == ta else vb), w=1, dash='2 3') + tx(X(x), Y(0) + 14, fmt(x), size=13)
    b += tx(L0 - 6, Y(0) + 12, '0', anc='end', size=13)
    b += tx(X(tm) - 4, Y(va) - 12, 'นักเรียน ก', anc='end', size=13) + tx(X(tm) - 4, Y(vb) + 14, 'นักเรียน ข', anc='end', size=13)
    q['text'] = (f'นักเรียนสองคนแข่งว่ายน้ำในสระยาว {fmt(L)} เมตร โดยออกตัวจากหยุดนิ่งพร้อมกัน อัตราเร็วของนักเรียนทั้งสองเปลี่ยนแปลงตามเวลาดังกราฟ '
                 'จงหาว่าผู้ชนะจะแตะขอบสระก่อนผู้แพ้กี่วินาที')
    return svg(W, Hh, b, maxw=440)

@h('69-phy', 2)
def _(q, si):
    t = q['text']
    th, = rx(r'ทำมุม (' + NUM + r')° กับพื้นราบ', t)
    m = re.search(r'ทำมุม (' + NUM + r')° กับแนวระดับ', t)
    ph = fnum(m.group(1)) if m else math.degrees(math.atan(0.5))
    W, Hh = 440, 230; gy = 200
    tth, tph = math.tan(math.radians(th)), math.tan(math.radians(ph))
    # วิถีพาราโบลา y = x tanθ – x²/(2R) แบบสเกล
    R0 = 360; a = tth / R0
    yb = lambda x: x * tth - a * x * x
    # จุดที่ความชัน = tanφ
    x1 = (tth - tph) / (2 * a); x2 = (tth + tph) / (2 * a)
    sc = 150 / yb(R0 / 2) if yb(R0 / 2) > 150 else 1
    P = lambda x: (40 + x * 1.0, gy - yb(x) * sc)
    pts = [P(R0 * i / 100) for i in range(101)]
    b = ln(10, gy, 430, gy, w=1.6) + poly(pts, w=1.3, dash='6 4')
    bx1, by = P(x1); bx2, _ = P(x2)
    b += rect(bx1, by, bx2 - bx1, gy - by, sw=1.8)
    b += circ(40, gy - 5, 5, fill='currentColor', w=0)
    b += ln(40, gy - 5, 40 + 52 * math.cos(math.radians(th)), gy - 5 - 52 * math.sin(math.radians(th)), w=1.8, arrow=True)
    b += arc(40, gy - 5, 24, 0, th) + tx(40 + 36 * math.cos(math.radians(th / 2)), gy - 5 - 36 * math.sin(math.radians(th / 2)), f'{fmt(th)}°', size=12)
    b += ln(bx1, by, bx1 + 50 * math.cos(math.radians(ph)), by - 50 * math.sin(math.radians(ph)), w=1.8, arrow=True)
    b += ln(bx1, by, bx1 + 60, by, w=1, dash='3 3')
    b += ln(bx2, by, bx2 + 50 * math.cos(math.radians(ph)), by + 50 * math.sin(math.radians(ph)), w=1.8, arrow=True)
    b += ln(bx2, by, bx2 + 60, by, w=1, dash='3 3')
    if m:
        b += tx(bx1 + 30, by - 10, f'{fmt(ph)}°', size=12) + tx(bx2 + 66, by + 12, f'{fmt(ph)}°', anc='start', size=12)
    q['text'] = _ins(t, 'วัตถุเคลื่อนที่ผ่านเหนือกล่องได้พอดี')
    return svg(W, Hh, b, maxw=460)

@h('69-phy', 4)
def _(q, si):
    t = q['text']
    hh, = rx(r'ที่ความสูง (' + NUM + r') m', t)
    W, Hh = 460, 200; gy = 170
    b = ln(10, gy, 200, gy, w=1.6) + ln(14, gy, 14, gy - 60, w=2)
    xs = [14 + i * 5 for i in range(15)]
    b += poly([(x, gy - 14 - (6 if i % 2 else -6)) for i, x in enumerate(xs)], w=1.4)
    b += rect(84, gy - 30, 30, 30, sw=1.6) + ln(120, gy, 120, gy - 70, w=1, dash='4 3') + tx(120, gy - 80, 'สมดุลสปริง', size=12)
    hill = [(200, gy)] + [(200 + i * 2.5, gy - 70 * (1 - math.cos(math.pi * i / 40)) / 2) for i in range(41)] + [(300, gy - 70)]
    hill += [(300 + i * 2.5, gy - 70 + 22 * math.sin(math.pi * i / 20)) for i in range(21)]
    hill += [(350 + i * 2.5, gy - 70 - 40 * (1 - math.cos(math.pi * i / 40)) / 2) for i in range(41)] + [(450, gy - 110)]
    b += poly(hill, w=1.8)
    b += rect(410, gy - 136, 26, 26, sw=1.6)
    b += ln(10, gy, 452, gy, w=1, dash='4 3')
    b += ln(424, gy - 4, 424, gy - 108, w=1.1, arrow=True) + ln(424, gy - 108, 424, gy - 4, w=1.1, arrow=True)
    b += tx(418, gy - 56, f'{fmt(hh)} m', anc='end', size=13)
    q['text'] = _ins(t, 'ไปหยุดนิ่งพอดีที่ความสูง ' + fmt(hh) + ' m', ' ดังรูป')
    return svg(W, Hh, b, maxw=470)

@h('69-phy', 5)
def _(q, si):
    t = q['text']
    M, a, bb = rx(r'แขวนมวล (' + NUM + r') kg ด้วยเชือกสองเส้นที่ทำมุม (' + NUM + r')° กับแนวระดับ.+?เชือก T ที่ทำมุม (' + NUM + r')° กับแนวระดับ', t)
    W, Hh = 420, 300; cx = 210
    kx = 90  # ระยะปมจากแกนกลาง
    ky = 90
    ly = ky + kx * math.tan(math.radians(a))  # จุดล่าง (รวมเชือกล่าง)
    ceil_y = ky - (cx - kx - 120) * 0  # เพดาน
    # เชือก T จากปมขึ้นไปทางกลาง
    dy = 70
    dx = dy / math.tan(math.radians(bb))
    topY = ky - dy
    b = rect(cx - 110, topY - 14, 220, 14, fill='#9CA3AF', sw=1)
    lk, rk = (cx - kx, ky), (cx + kx, ky)
    b += ln(lk[0], ky, lk[0] + dx, topY, w=1.6) + ln(rk[0], ky, rk[0] - dx, topY, w=1.6)
    b += ln(20, ky, lk[0], ky, w=1.6) + ln(rk[0], ky, 400, ky, w=1.6)
    b += rect(10, ky - 40, 10, 80, fill='#9CA3AF', sw=1) + rect(400, ky - 40, 10, 80, fill='#9CA3AF', sw=1)
    by = ky + kx * math.tan(math.radians(a))
    b += ln(lk[0], ky, cx, by, w=1.6) + ln(rk[0], ky, cx, by, w=1.6)
    b += ln(cx, by, cx, by + 20, w=1.6) + rect(cx - 26, by + 20, 52, 40, sw=1.6) + tx(cx, by + 40, f'{fmt(M)} kg', size=13)
    b += circ(*lk, 3, fill='currentColor', w=0) + circ(*rk, 3, fill='currentColor', w=0)
    b += arc(lk[0], ky, 26, 0, bb) + tx(lk[0] + 40, ky - 12, f'{fmt(bb)}°', anc='start', size=12)
    b += arc(rk[0], ky, 26, 180 - bb, 180) + tx(rk[0] - 40, ky - 12, f'{fmt(bb)}°', anc='end', size=12)
    b += arc(lk[0], ky, 26, -a, 0) + tx(lk[0] + 36, ky + 14, f'{fmt(a)}°', anc='start', size=12)
    b += arc(rk[0], ky, 26, 180, 180 + a) + tx(rk[0] - 36, ky + 14, f'{fmt(a)}°', anc='end', size=12)
    b += tx(lk[0] + dx / 2 - 12, (ky + topY) / 2, 'T', it=True, bold=True, anc='end') + tx(rk[0] - dx / 2 + 12, (ky + topY) / 2, 'T', it=True, bold=True, anc='start')
    q['text'] = _ins(t, 'ระบบสมมาตรและอยู่นิ่ง')
    return svg(W, max(Hh, by + 70), b, maxw=430)

@h('69-phy', 6)
def _(q, si):
    t = q['text'].replace(' (sin37° = 0.6) (กำหนด', ' (กำหนด')
    aA, aB = rx(r'A เคลื่อนที่ทำมุม (' + NUM + r')° เหนือแกน x และ B ทำมุม (' + NUM + r')° ใต้แกน x', t)
    W, Hh = 420, 240; ox, oy = 210, 110
    b = ln(40, oy, 380, oy, w=1, dash='5 4')
    b += circ(80, oy, 16, w=1.6) + tx(80, oy + 1, 'A', bold=True, size=14) + ln(98, oy, 150, oy, w=1.6, arrow=True)
    ex, ey = ox + 130 * math.cos(math.radians(aA)), oy - 130 * math.sin(math.radians(aA))
    b += ln(ox, oy, ex, ey, w=1.2, dash='5 4') + circ(ex, ey, 16, w=1.6) + tx(ex, ey + 1, 'A', bold=True, size=14)
    b += ln(ex + 14 * math.cos(math.radians(aA)), ey - 14 * math.sin(math.radians(aA)), ex + 50 * math.cos(math.radians(aA)), ey - 50 * math.sin(math.radians(aA)), w=1.6, arrow=True)
    fx, fy = ox + 110 * math.cos(math.radians(aB)), oy + 110 * math.sin(math.radians(aB))
    b += ln(ox, oy, fx, fy, w=1.2, dash='5 4') + circ(fx, fy, 16, w=1.6) + tx(fx, fy + 1, 'B', bold=True, size=14)
    b += ln(fx + 14 * math.cos(math.radians(aB)), fy + 14 * math.sin(math.radians(aB)), fx + 46 * math.cos(math.radians(aB)), fy + 46 * math.sin(math.radians(aB)), w=1.6, arrow=True)
    b += arc(ox, oy, 40, 0, aA) + tx(ox + 54 * math.cos(math.radians(aA / 2)), oy - 54 * math.sin(math.radians(aA / 2)), f'{fmt(aA)}°', size=12)
    b += arc(ox, oy, 34, -aB, 0) + tx(ox + 48 * math.cos(math.radians(aB / 2)), oy + 48 * math.sin(math.radians(aB / 2)), f'{fmt(aB)}°', size=12)
    q['text'] = _ins(t, 'ใต้แกน x')
    return svg(W, Hh, b, maxw=430)

@h('69-phy', 9)
def _(q, si):
    t = q['text']
    lam, = rx(r'ความยาวคลื่น (' + NUM + r') m', t)
    m = re.search(r'เลื่อนไปทาง ([+–]x) เป็นระยะ (' + NUM + r') m', t)
    if m: sh = fnum(m.group(2)); sgn = 1 if m.group(1) == '+x' else -1
    else: sh = lam / 2; sgn = 1
    span = 2 * lam
    p = Plot(0, span, -1.4, 1.4, 340 / span, 40, pad=(40, 50, 24, 24))
    b = ln(p.X(0), p.Y(0), p.X(span) + 20, p.Y(0), w=1.3, arrow=True) + ln(p.X(0), p.Y(-1.4), p.X(0), p.Y(1.4) - 6, w=1.3, arrow=True)
    b += tx(p.X(span) + 24, p.Y(0), 'x (m)', anc='start', size=13) + tx(p.X(0), p.Y(1.4) - 16, 'y (m)', size=13)
    st = lam / 4 if lam <= 4 else lam / 4
    k = st
    while k <= span + 1e-9:
        b += ln(p.X(k), p.Y(0) - 3, p.X(k), p.Y(0) + 3, w=1) + tx(p.X(k), p.Y(0) + 14, fmt(k), size=11); k += st
    f1 = lambda x: math.sin(2 * math.pi * x / lam)
    f2 = lambda x: math.sin(2 * math.pi * (x - sgn * sh) / lam)
    b += p.curve(f1, 0, span, w=1.6, dash='6 4') + p.curve(f2, 0, span, w=2)
    lx = p.X(0) + 10
    b += ln(lx, 12, lx + 26, 12, w=1.6, dash='6 4') + tx(lx + 32, 12, 'ที่เวลา t₁', anc='start', size=12)
    b += ln(lx + 120, 12, lx + 146, 12, w=2) + tx(lx + 152, 12, 'ที่เวลา t₂', anc='start', size=12)
    q['text'] = t.replace('มีรูปคลื่นหนึ่ง', 'คลื่นอยู่ที่ตำแหน่งตามเส้นประ', 1).replace('พบว่ารูปคลื่น', 'คลื่นอยู่ที่ตำแหน่งตามเส้นทึบดังรูป และพบว่ารูปคลื่น', 1)
    return svg(p.W + 30, p.H + 10, b, maxw=460)

@h('69-phy', 14)
def _(q, si):
    W, Hh = 400, 200; Qx, Qy, d = 200, 150, 110
    b = ln(Qx - d, Qy, Qx + d, Qy, w=1.3, dash='5 4') + ln(Qx, Qy, Qx, Qy - d, w=1.3, dash='5 4')
    b += circ(Qx - d, Qy, 5, fill='currentColor', w=0) + circ(Qx, Qy, 5, fill='currentColor', w=0) + circ(Qx, Qy - d, 5, fill='currentColor', w=0)
    b += tx(Qx - d, Qy - 16, 'q', it=True) + tx(Qx, Qy + 18, 'Q', it=True) + tx(Qx, Qy - d - 16, 'q', it=True) + tx(Qx + d + 12, Qy, 'A', anc='start')
    b += tx(Qx - d / 2, Qy - 12, 'd', it=True) + tx(Qx + d / 2, Qy - 12, 'd', it=True) + tx(Qx + 12, Qy - d / 2, 'd', it=True, anc='start')
    b += circ(Qx + d, Qy, 4, w=1.4)
    q['text'] = _ins(q['text'], 'จุด A อยู่ทางขวาของ Q เป็นระยะ d', ' ดังรูป')
    return svg(W, Hh, b, maxw=400)

@h('69-phy', 15)
def _(q, si):
    t = q['text']
    m = re.search(r'ทิศทำมุม (' + NUM + r')° กับแนวจาก A ไป B', t)
    th = fnum(m.group(1)) if m else 0
    W, Hh = 420, 220; ax, ay, bx = 140, 130, 290
    b = ''
    for k in range(-2, 3):
        y0 = ay + k * 34
        x0, x1 = 40, 390
        b += ln(x0, y0 + (x1 - x0) * math.tan(math.radians(th)) * 0 + 0, x1, y0 - (x1 - x0) * math.tan(math.radians(th)), w=1.2, arrow=True) if False else ''
        c, s_ = math.cos(math.radians(th)), math.sin(math.radians(th))
        cx0, cy0 = 215 - 175 * c - k * 34 * s_ * 0, ay + k * 34 + 175 * s_
        b += ln(cx0, cy0, cx0 + 350 * c, cy0 - 350 * s_, w=1.2, arrow=True)
    b += tx(70, 30, 'E', it=True, bold=True, size=17)
    b += ln(ax, ay, bx, ay, w=2.2) + circ(ax, ay, 4, fill='currentColor', w=0) + circ(bx, ay, 4, fill='currentColor', w=0)
    b += tx(ax - 4, ay + 18, 'A', it=True, bold=True, anc='end') + tx(bx + 4, ay + 18, 'B', it=True, bold=True, anc='start')
    if th:
        b += arc(ax + 60, ay, 30, 0, th) + tx(ax + 60 + 42 * math.cos(math.radians(th / 2)), ay - 42 * math.sin(math.radians(th / 2)) - 2, f'{fmt(th)}°', size=13)
    q['text'] = _ins(t, 'กับแนวจาก A ไป B' if m else 'ซึ่งมีทิศจาก A ไป B')
    return svg(W, Hh, b, maxw=440)

@h('69-phy', 26)
def _(q, si):
    t = q['text']
    th, = rx(r'พื้นเอียงลื่นทำมุม (' + NUM + r')° กับแนวระดับ', t)
    W, Hh = 440, 290; gy = 270
    tt = math.tan(math.radians(th))
    top = 150  # ระดับโต๊ะ
    ex = 250; hgt = gy - top
    b = poly([(30, gy), (30, top), (ex, top), (ex + hgt / tt, gy), (30, gy)], w=1.6)
    # m1 บนโต๊ะ
    b += rect(80, top - 40, 70, 40, sw=1.6) + tx(115, top - 20, 'm₁', it=True, bold=True)
    c, s_ = math.cos(math.radians(th)), math.sin(math.radians(th))
    nx, ny = s_, -c
    w2, h2 = 54, 40
    ky = top - 20
    kx = ex + h2 * s_ / 2 + (-20 + h2 * c / 2) * c / s_
    vx, vy = kx - ex - h2 / 2 * s_, ky - top + h2 / 2 * c
    dl = vx * c + vy * s_
    Lr = 46
    d = Lr + dl
    px, py = ex + d * c, top + d * s_
    pts = [(px, py), (px + w2 * c, py + w2 * s_), (px + w2 * c + h2 * nx, py + w2 * s_ + h2 * ny), (px + h2 * nx, py + h2 * ny)]
    b += poly(pts, w=1.6, close=True)
    mx, my = px + w2 * c / 2 + h2 * nx / 2, py + w2 * s_ / 2 + h2 * ny / 2
    b += tx(mx, my, 'm₂', it=True, bold=True)
    fx, fy = px + h2 / 2 * nx, py + h2 / 2 * ny
    b += ln(kx, ky, fx, fy, w=1.6) + ln(150, ky, kx, ky, w=1.6) + ln(kx, ky, kx, 20, w=1.6)
    b += rect(kx - 70, 8, 140, 12, fill='#9CA3AF', sw=1) + circ(kx, ky, 3, fill='currentColor', w=0)
    bx = ex + hgt / tt
    b += arc(bx, gy, 30, 180 - th, 180) + tx(bx - 44, gy - 12, f'{fmt(th)}°', anc='end', size=13)
    q['text'] = _ins(t, 'ระบบอยู่นิ่ง')
    return svg(max(W, bx + 20), Hh, b, maxw=460)

@h('69-phy', 27)
def _(q, si):
    t = q['text']
    D, n = rx(r'ฉากอยู่ห่าง (' + NUM + r') m ระยะ x ระหว่างแถบสว่างลำดับที่ (\d+)', t)
    n = int(n)
    W, Hh = 420, 250; gx, sx, cy = 60, 330, 110
    b = ln(gx, 20, gx, cy - 8, w=3) + ln(gx, cy + 8, gx, 200, w=3) + ln(sx, 20, sx, 200, w=3)
    b += tx(gx, 12, 'เกรตติง', size=13) + tx(sx, 12, 'ฉาก', size=13)
    b += ln(gx + 10, cy, sx, cy, w=1, dash='6 4')
    sp = 26
    for k in range(-n - 1, n + 2):
        y = cy + k * sp
        b += ln(sx - 50, y, sx, y, w=2.2)
    y1, y2 = cy - n * sp, cy + n * sp
    b += ln(sx + 16, y1, sx + 16, y2, w=1.1, arrow=True) + ln(sx + 16, y2, sx + 16, y1, w=1.1, arrow=True)
    b += ln(sx, y1, sx + 22, y1, w=1, dash='3 3') + ln(sx, y2, sx + 22, y2, w=1, dash='3 3')
    b += tx(sx + 26, cy, 'x', it=True, anc='start', size=17)
    b += ln(gx, 222, sx, 222, w=1.1, arrow=True) + ln(sx, 222, gx, 222, w=1.1, arrow=True) + tx((gx + sx) / 2, 238, f'{fmt(D)} m', size=13)
    q['text'] = _ins(t, f'ทั้งสองข้างของแถบกลาง', ' ดังรูป')
    return svg(W, Hh, b, maxw=430)

# ---------------------------------------------------------------- apply
def apply(pid, out):
    for s in out['sets']:
        si = s['n']
        for q in s['q']:
            fn = H.get((pid, q.get('from')))
            if not fn: continue
            try:
                q['fig'] = fn(q, si)
            except Exception as e:
                LOG.append(('FIGFAIL', pid, si, q.get('from'), repr(e)[:120]))
    return out
