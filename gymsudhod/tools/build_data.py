#!/usr/bin/env python3
# รวมข้อมูลท่าจาก src/*.json -> data/ : python3 build_data.py <all.json> <curated dir>
import json, re, sys, os, glob
H = os.path.dirname(os.path.abspath(__file__)); D = H + '/../data/'; os.makedirs(D + 'ex', exist_ok=True)
a = json.load(open(sys.argv[1])); C = sys.argv[2]
# ท่าบอดี้เวทเพิ่ม (tools/body.txt): ตัวเปล่าหรือสายยางเท่านั้น
BW = {}; WARN = {'n': [], 'b': ['เช็กสายไม่มีรอยขาด และเหยียบหรือจับให้แน่นก่อนออกแรง'], 'd': ['ปิดล็อกประตูก่อน ยืนฝั่งที่แรงดึงทำให้ประตูปิดแน่นขึ้น และเช็กสายไม่มีรอยขาด']}
for ln in open(H + '/body.txt').read().splitlines():
    if not ln or ln[0] == '#': continue
    i, en, th, lv, q, mus, gr, steps, feel, warn, wrong, br, reps = ln.split('|')
    b = a.get(mus); m = b['mus'] if b else {k: float(v) for k, v in (x.split(':') for x in mus[1:].split(','))}; hold = i.startswith('b-neck')
    BW[i] = {'k': 's', 't': br[1:]} if br[0] == '~' else dict(zip('kio', ['n', *br.split('@')]))
    a[i] = {'cat': 'f', 'groups': gr.split(',') if gr else b['groups'], 'en': en, 'th': th, 'equip': {'n': ['bodyweight'], 'b': ['band'], 'd': ['band', 'door anchor']}[q], 'level': int(lv), 'mus': m, 'steps': steps.split(';'), 'feel': feel.split(';'), 'warn': [warn] + WARN[q], 'wrong': wrong.split(';'), 'tempo': [2, 1, 1, 0], 'reps': reps, 'sets': '2-3' if hold else '3', 'slug': 'f_body_' + ('band' if q != 'n' else 'free')}
# หมวด: d = ดัมเบล + โต๊ะ + เตียงราบ / f = บอดี้เวท (ตัวเปล่า พื้น ผนัง หรือสายยาง) / m = ที่เหลือทั้งหมด (เครื่อง เคเบิล บาร์เบล เคตเทิลเบล ม้านั่ง ฯลฯ)
FREE = set('superman push-up knee-push-up wide-push-up diamond-push-up glute-bridge single-leg-glute-bridge frog-pump quadruped-hip-extension fire-hydrant side-lying-hip-abduction clamshell side-plank-hip-abduction side-lying-hip-adduction tibialis-raise plank side-plank crunch bicycle-crunch reverse-crunch dead-bug bird-dog hollow-hold bodyweight-squat jump-squat wall-sit reverse-nordic spanish-squat pistol-squat shrimp-squat pike-push-up wall-handstand-push-up wall-handstand-hold prone-y-raise prone-t-raise curtsy-lunge cossack-squat single-leg-romanian-deadlift'.split())
assert not [x for x in FREE if 'f-' + x not in a]
MV = {}
for i, e in a.items():
    q = ' '.join(e['equip']).lower(); c = e['cat'][0]
    if c == 'd' and (re.search(r'incline|decline|ดีคลายน์|ปรับเอ|80-90|with back support', q) or i in ('d-crossover-step-up', 'd-deficit-reverse-lunge', 'd-step-down', 'd-front-foot-elevated-split-squat', 'd-heel-elevated-goblet-squat', 'd-slider-leg-curl', 'd-standing-calf-raise', 'd-single-leg-calf-raise', 'd-seated-calf-raise', 'd-single-leg-seated-calf-raise', 'd-lateral-step-up')): MV[i] = 'm'
    elif i[0] == 'f' and i[2:] not in FREE: MV[i] = 'm'
    elif i[0] == 'f': e['equip'] = ['band', 'door anchor'] if i == 'f-spanish-squat' else ['wall'] if 'wall' in q else ['bodyweight']
EASY = {'m': 'seated-chest-press lat-pulldown-shoulder-pronated seated-cable-row-close smith-shrug machine-shoulder-press machine-lateral-raise reverse-pec-deck preacher-curl-machine cable-pushdown-rope cable-wrist-curl machine-seated-ab-crunch cable-pallof-press leg-press-45 leg-extension seated-leg-curl standing-calf-raise seated-hip-adduction hip-thrust-machine seated-hip-abduction machine-neck-extension',
 'd': 'flat-bench-press floor-press one-arm-row shrug half-kneeling-press lateral-raise seated-bent-over-rear-raise standing-supinating-curl one-arm-triceps-kickback floor-triceps-extension wrist-curl weighted-crunch dead-bug goblet-squat step-up romanian-deadlift bent-knee-calf-raise side-lying-hip-adduction glute-bridge side-lying-hip-abduction',
 'f': 'push-up b:band-chest-press b:band-bent-over-row b:band-half-kneeling-pulldown b:band-shrug b:band-shoulder-press b:band-lateral-raise b:band-pull-apart b:band-curl b:band-pushdown b:band-behind-back-wrist-curl plank crunch bodyweight-squat b:reverse-lunge b:band-romanian-deadlift b:band-lying-leg-curl b:calf-raise side-lying-hip-adduction glute-bridge b:band-lateral-walk b:neck-back-hold'}
EASY = [x.replace('b:', 'b-') if x[:2] == 'b:' else f'{c}-{x}' for c, l in EASY.items() for x in l.split()]
assert not [x for x in EASY if x not in a], [x for x in EASY if x not in a]
for i, t in {'d-single-leg-calf-raise': 'เขย่งน่องขาเดียวถือดัมเบล', 'f-donkey-calf-raise': 'ดองกี้คาล์ฟเรส (ไม่ใช้เครื่อง)'}.items(): a[i]['th'] = t  # ย้ายหมวดแล้วชื่อซ้ำกับท่าน้ำหนักตัว
# การหายใจ -> {k: n ปกติ / b เกร็งท้อง / s สม่ำเสมอ, i: หายใจเข้าตอนไหน, o: หายใจออกตอนไหน, t: ข้อความ}
FLOW = {'d-man-maker', 'd-devil-press', 'd-turkish-get-up', 'f-kettlebell-turkish-get-up'}
def breath(i, e):
    if i in BW: return BW[i]
    b = re.sub(r' (เข้า|ออก)ตอน', r' หายใจ\1ตอน', e['breath']).strip()
    if i in FLOW: return {'k': 's', 't': 'หายใจออกทุกครั้งที่ออกแรง หายใจเข้าระหว่างเปลี่ยนท่า ห้ามกลั้นหายใจ'}
    if 'หายใจออก' not in b: return {'k': 's', 't': b if 'กลั้น' in b else b + ' ไม่กลั้นหายใจ'}
    if 'ปกติขณะค้าง' in b: return {'k': 'n', 'i': 'ก่อนยก และหายใจปกติขณะค้าง', 'o': 'ตอนยก'}
    m = re.search(r'หายใจออก(.*?)(?= *(?:แล้ว)?หายใจเข้า|$)', b); o = m[1].strip(); r = (b[:m.start()] + ' ' + b[m.end():]).strip()
    r = re.sub(r'(แล้ว)?$', '', r).strip(); k = 'b' if re.search('เกร็ง|กลั้น', r) else 'n'
    r = re.sub(r'^(แล้ว)?(สูดหายใจ|หายใจเข้า|สูด)', '', r).strip(); r = re.sub(r'^(แล้ว|และ)', '', r).strip()
    r = {'ลึกเกร็งท้องก่อนย่อ กลั้นช่วงลง': 'ลึก ๆ ตอนย่อลง แล้วเกร็งท้อง', 'ตอนลดน้ำหนัก กลั้นแกนกลางให้แน่น': 'ตอนลดน้ำหนัก แล้วเกร็งแกนกลางให้แน่น', 'กลั้นลมเกร็งตัวตอนส่ง': 'ก่อนส่ง แล้วเกร็งท้อง', 'เกร็งท้องก่อนย่อ หายใจเข้าตอนลง': 'ตอนย่อลง แล้วเกร็งท้อง', 'ลึกลงท้อง เกร็งลำตัวก่อนยก': 'ลึก ๆ ลงท้อง แล้วเกร็งลำตัวก่อนยก'}.get(r, r)
    r = 'แล้ว' + r if r.startswith('เกร็ง') else r; o = 'ตอนดึงขึ้น' if i == 'f-barbell-high-pull' else o
    return {'k': k, 'i': r or 'ตอนผ่อนกลับ', 'o': o}
BR = {i: breath(i, e) for i, e in a.items()}
idx = []; by = {}
for i, e in a.items():
    idx.append([i, e['en'], e['th'], MV.get(i, e['cat'][0]), e['groups'], e['level'], e['slug']])
    by.setdefault(e['slug'], {})[i] = {k: e[k] for k in ('equip', 'mus', 'steps', 'feel', 'warn', 'wrong', 'tempo', 'reps', 'sets')} | {'br': BR[i]}
W = lambda f, o: open(D + f, 'w').write(json.dumps(o, ensure_ascii=False, separators=(',', ':')))
for s, o in by.items():
    W(f'ex/{s}.json', {'ex': o, 'src': [{'t': x['title'], 'u': x['url']} for x in json.load(open(f'{C}/ex_{s}.json'))['sources']]})
t = open(H + '/../../hn-1xvuc/data_m.js').read(); names = {}
for m in re.finditer(r"M\('([a-z_]+)', \{ en: '([^']+)', th: '([^']+)'", t): names[m[1]] = [re.sub(r' muscles?$', '', m[2]), m[3]]
eq = json.load(open(C + '/equipment.json')); [x.pop('dims', None) for x in eq['items']]
W('index.json', {'ex': idx, 'mus': names, 'easy': EASY}); W('equipment.json', eq); W('knowledge.json', json.load(open(C + '/knowledge.json'))); W('rules.json', {k: v for k, v in json.load(open(C + '/rules.json')).items() if k not in ('test_cases', 'decisions')})
print(len(idx), 'exercises', {c: sum(x[3] == c for x in idx) for c in 'mdf'}, 'moved', len(MV))
