#!/usr/bin/env python3
# สร้างรูปท่า: photos.py <free-exercise-db> <repdb>  -> img/ex/*.webp + data/media.json (ส่วน p)
import json, sys, os, re
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); D = H + '/../'; F, R = sys.argv[1:3]; O = D + 'img/ex/'; os.makedirs(O, exist_ok=True)
ex = [e[0] for e in json.load(open(D + 'data/index.json'))['ex']]
db = {x['id']: x for x in json.load(open(F + '/dist/exercises.json'))}; rp = {x['id']: x for x in json.load(open(R + '/exercises.json'))['exercises']}
src = {}; best = {}
def read(f, tag, lib):
    for ln in open(H + '/' + f):
        if ln[0] == '#' or not ln.strip(): continue
        k, v = ln.strip().split(': '); assert k in lib, k
        im = [F + '/exercises/' + p for p in lib[k]['images']] if tag == 'f' else [R + '/' + p for p in lib[k]['images']['flat'].values()]
        if not im: continue
        src[tag + ':' + k] = im[:2]
        for i in v.split():
            near = i[0] == '~'; i = i.lstrip('~'); assert i in ex, i
            if i not in best or best[i][1] > near: best[i] = (tag + ':' + k, near)
read('photos.txt', 'f', db); read('photos_repdb.txt', 'r', rp)
use = sorted({v[0] for v in best.values()}); nm = {k: re.sub(r'[^a-z0-9]+', '-', k.lower()).strip('-') for k in use}
def conv(k):
    for n, p in enumerate(src[k]):
        im = Image.open(p).convert('RGB'); im.thumbnail((520, 520), Image.LANCZOS); im.save(f'{O}{nm[k]}-{n}.webp', quality=66, method=6)
with ThreadPoolExecutor(4) as e: list(e.map(conv, use))
M = D + 'data/media.json'; m = json.load(open(M)) if os.path.exists(M) else {}
m['p'] = {i: [nm[k], len(src[k])] + ([1] if near else []) for i, (k, near) in best.items()}
open(M, 'w').write(json.dumps(m, ensure_ascii=False, separators=(',', ':')))
print(len(m['p']), 'ท่ามีรูป', 'ใกล้เคียง', sum(v[1] for v in best.values()), 'ชุดรูป', len(use), '| ไม่มี:', ' '.join(i for i in ex if i not in best))
