#!/usr/bin/env python3
# รวมข้อมูลท่าจาก src/*.json -> data/ : python3 build_data.py <all.json> <curated dir>
import json, re, sys, os, glob
H = os.path.dirname(os.path.abspath(__file__)); D = H + '/../data/'; os.makedirs(D + 'ex', exist_ok=True)
a = json.load(open(sys.argv[1])); C = sys.argv[2]
idx = []; by = {}
for i, e in a.items():
    idx.append([i, e['en'], e['th'], e['cat'][0], e['groups'], e['level'], e['slug']])
    by.setdefault(e['slug'], {})[i] = {k: e[k] for k in ('equip', 'mus', 'steps', 'feel', 'warn', 'wrong', 'breath', 'tempo', 'reps', 'sets')}
W = lambda f, o: open(D + f, 'w').write(json.dumps(o, ensure_ascii=False, separators=(',', ':')))
for s, o in by.items():
    W(f'ex/{s}.json', {'ex': o, 'src': [{'t': x['title'], 'u': x['url']} for x in json.load(open(f'{C}/ex_{s}.json'))['sources']]})
t = open(H + '/../../hn-1xvuc/data_m.js').read(); names = {}
for m in re.finditer(r"M\('([a-z_]+)', \{ en: '([^']+)', th: '([^']+)'", t): names[m[1]] = [re.sub(r' muscles?$', '', m[2]), m[3]]
eq = json.load(open(C + '/equipment.json')); [x.pop('dims', None) for x in eq['items']]
W('index.json', {'ex': idx, 'mus': names}); W('equipment.json', eq); W('knowledge.json', json.load(open(C + '/knowledge.json'))); W('rules.json', {k: v for k, v in json.load(open(C + '/rules.json')).items() if k not in ('test_cases', 'decisions')})
print(len(idx), 'exercises')
