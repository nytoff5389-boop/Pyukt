#!/usr/bin/env python3
# รวมข้อมูลท่าจาก src/*.json -> data/ : python3 build_data.py <all.json> <curated dir>
import json, re, sys, os, glob
H = os.path.dirname(os.path.abspath(__file__)); D = H + '/../data/'; os.makedirs(D + 'ex', exist_ok=True)
a = json.load(open(sys.argv[1])); C = sys.argv[2]
# หมวดดัมเบล = ดัมเบล + โต๊ะ + เตียงราบ เท่านั้น: ท่าที่ต้องใช้ม้านั่งปรับเอียงอยู่หมวดเครื่องเล่น ท่าที่ต้องใช้ step แท่นเตี้ย หรือของอื่นอยู่หมวดฟรีเวท
MV = {}
for i, e in a.items():
    if e['cat'][0] != 'd': continue
    q = ' '.join(e['equip']).lower()
    if re.search(r'incline|decline|ดีคลายน์|ปรับเอ|80-90|with back support', q): MV[i] = 'm'
    elif i in ('d-crossover-step-up', 'd-deficit-reverse-lunge', 'd-step-down', 'd-front-foot-elevated-split-squat', 'd-heel-elevated-goblet-squat', 'd-slider-leg-curl', 'd-standing-calf-raise', 'd-single-leg-calf-raise', 'd-seated-calf-raise', 'd-single-leg-seated-calf-raise', 'd-lateral-step-up'): MV[i] = 'f'
EASY = {'m': 'seated-chest-press lat-pulldown-shoulder-pronated seated-cable-row-close smith-shrug machine-shoulder-press machine-lateral-raise reverse-pec-deck preacher-curl-machine cable-pushdown-rope cable-wrist-curl machine-seated-ab-crunch cable-pallof-press leg-press-45 leg-extension seated-leg-curl standing-calf-raise seated-hip-adduction hip-thrust-machine seated-hip-abduction machine-neck-extension',
 'd': 'flat-bench-press floor-press one-arm-row shrug half-kneeling-press lateral-raise seated-bent-over-rear-raise standing-supinating-curl one-arm-triceps-kickback floor-triceps-extension wrist-curl weighted-crunch dead-bug goblet-squat step-up romanian-deadlift bent-knee-calf-raise side-lying-hip-adduction glute-bridge side-lying-hip-abduction',
 'f': 'incline-push-up barbell-bench-press inverted-row lat-x barbell-shrug landmine-half-kneeling-press prone-t-raise ez-bar-curl bench-dip barbell-wrist-curl plank crunch bodyweight-squat kettlebell-goblet-squat barbell-romanian-deadlift single-leg-calf-raise side-lying-hip-adduction glute-bridge standing-hip-abduction'}
EASY = [f'{c}-{x}' for c, l in EASY.items() for x in l.split() if x != 'lat-x']
assert not [x for x in EASY if x not in a], [x for x in EASY if x not in a]
for i, t in {'d-single-leg-calf-raise': 'เขย่งน่องขาเดียวถือดัมเบล'}.items(): a[i]['th'] = t  # ย้ายหมวดแล้วชื่อซ้ำกับท่าน้ำหนักตัว
idx = []; by = {}
for i, e in a.items():
    idx.append([i, e['en'], e['th'], MV.get(i, e['cat'][0]), e['groups'], e['level'], e['slug']])
    by.setdefault(e['slug'], {})[i] = {k: e[k] for k in ('equip', 'mus', 'steps', 'feel', 'warn', 'wrong', 'breath', 'tempo', 'reps', 'sets')}
W = lambda f, o: open(D + f, 'w').write(json.dumps(o, ensure_ascii=False, separators=(',', ':')))
for s, o in by.items():
    W(f'ex/{s}.json', {'ex': o, 'src': [{'t': x['title'], 'u': x['url']} for x in json.load(open(f'{C}/ex_{s}.json'))['sources']]})
t = open(H + '/../../hn-1xvuc/data_m.js').read(); names = {}
for m in re.finditer(r"M\('([a-z_]+)', \{ en: '([^']+)', th: '([^']+)'", t): names[m[1]] = [re.sub(r' muscles?$', '', m[2]), m[3]]
eq = json.load(open(C + '/equipment.json')); [x.pop('dims', None) for x in eq['items']]
W('index.json', {'ex': idx, 'mus': names, 'easy': EASY}); W('equipment.json', eq); W('knowledge.json', json.load(open(C + '/knowledge.json'))); W('rules.json', {k: v for k, v in json.load(open(C + '/rules.json')).items() if k not in ('test_cases', 'decisions')})
print(len(idx), 'exercises', {c: sum(x[3] == c for x in idx) for c in 'mdf'}, 'moved', len(MV))
