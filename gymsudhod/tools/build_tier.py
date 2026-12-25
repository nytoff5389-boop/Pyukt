#!/usr/bin/env python3
# เทียร์ S-F: python3 build_tier.py   อ่าน tier/out_*.tsv + tier/src_*.json -> ../data/tier.json {t:{id:[tier,ev,เหตุผล,[แหล่ง]]}, s:[[ชื่อ,ผู้เขียน ปี,url]]}
import json, glob, os, sys
H = os.path.dirname(os.path.abspath(__file__)); ids = [e[0] for e in json.load(open(H + '/../data/index.json'))['ex']]
S, K, T, bad = [], {}, {}, []
for f in sorted(glob.glob(H + '/tier/src_*.json')):
    for k, v in json.load(open(f)).items():
        if not v['u'].startswith('https://'): bad.append((k, v['u'])); continue
        i = next((n for n, s in enumerate(S) if s[2] == v['u']), None)
        if i is None: i = len(S); S.append([v['t'], ' · '.join(str(x) for x in (v.get('a'), v.get('y')) if x), v['u']])
        K[k] = i
for f in sorted(glob.glob(H + '/tier/out_*.tsv')):
    for ln in open(f):
        if not ln.strip(): continue
        i, t, ev, why, *src = ln.rstrip('\n').split('\t'); q = [x.strip() for x in (src[0] if src else '').split(',') if x.strip()]
        if i in T or i not in ids or t not in 'SABCDF' or ev not in 'PRM' or any(x not in K for x in q) or not why: bad.append((i, t, ev, q))
        T[i] = [t, ev, why.strip(), list(dict.fromkeys(K[x] for x in q if x in K))]
use = sorted({x for v in T.values() for x in v[3]}); m = {o: n for n, o in enumerate(use)}
for v in T.values(): v[3] = [m[x] for x in v[3]]
json.dump({'t': {i: T[i] for i in ids if i in T}, 's': [S[o] for o in use]}, open(H + '/../data/tier.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(T), 'ขาด', [i for i in ids if i not in T][:10], 'ผิด', bad[:20], 'แหล่ง', len(use), {t: sum(v[0] == t for v in T.values()) for t in 'SABCDF'}); sys.exit(bool(bad or len(T) < len(ids)))
