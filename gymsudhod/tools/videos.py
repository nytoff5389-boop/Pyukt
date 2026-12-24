# คลิปสอนจาก YouTube: tools/videos.txt -> data/media.json คีย์ v (id ท่า -> [ไทย], [ต่างประเทศ]) และ t (id คลิป -> [ชื่อ, ช่อง]) ตรวจว่าคลิปมีจริงผ่าน oembed
import json, re, sys, urllib.request, concurrent.futures as cf
rules = []
for l in open('tools/videos.txt', encoding='utf8'):
    if l.startswith('#') or not l.strip(): continue
    rx, th, en = l.rstrip('\n').rsplit(' |', 2); rules.append((re.compile(rx.strip()), th.split(), en.split()))
def info(v):
    try:
        d = json.load(urllib.request.urlopen(f'https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v={v}', timeout=20)); return v, [d['title'], d['author_name']]
    except Exception as e: return v, str(e)
ids = sorted({v for r in rules for v in r[1] + r[2]}); T = {}
with cf.ThreadPoolExecutor(6) as p:
    for v, i in p.map(info, ids):
        if isinstance(i, list): T[v] = i
        else: print('ตัดออก', v, i)
V, used = {}, set()
for x in json.load(open('data/index.json'))['ex']:
    for r in rules:
        if r[0].search(x[0]):
            used.add(r[0].pattern); a = [[v for v in q if v in T] for q in r[1:]]
            if a[0] or a[1]: V[x[0]] = a
            break
print('กฎที่ไม่ถูกใช้', [r[0].pattern for r in rules if r[0].pattern not in used])
m = json.load(open('data/media.json')); m['v'] = V; m['t'] = {k: T[k] for k in sorted({v for a in V.values() for q in a for v in q})}
json.dump(m, open('data/media.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('ท่าที่มีคลิป', len(V), 'ไทย', sum(bool(a[0]) for a in V.values()), 'ต่างประเทศ', sum(bool(a[1]) for a in V.values()), 'คลิป', len(m['t']))
