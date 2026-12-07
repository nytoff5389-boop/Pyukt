# หาไฟล์ Commons แบบเดาชื่อตามรูปแบบของ BodyParts3D/Anatomography แล้วถามทีละ 50 ชื่อ (ใช้ request น้อย ไม่ค่อยโดน 429)
#   python3 cprobe.py <topics.json> <cfill.json>   — เติมเฉพาะหัวข้อ bone/mus ที่ยังไม่มีใน cfill.json
import json, urllib.request, urllib.error, urllib.parse, sys, time, re, os
H = {'User-Agent': 'anatomy-study-site/1.0 (educational; contact via site)'}


def api(**p):
    p.update(format='json'); body = urllib.parse.urlencode(p).encode()
    for k in range(8):
        try: return json.load(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php', data=body, headers=H), timeout=40))
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            print('  429, wait', 15 * (k + 1), flush=True); time.sleep(15 * (k + 1))
    raise SystemExit('429')


def clean(en):
    en = en.split('·')[-1].strip(); en = re.sub(r'\(.*?\)', '', en)
    en = re.sub(r'\bbones\b', 'bone', en, flags=re.I); en = re.sub(r'\bmuscles\b', 'muscle', en, flags=re.I)
    return re.sub(r'\s+', ' ', en).strip()


ALIAS = {'Patella': ['Patella'], 'Rib': ['Rib', 'Ribs', 'Rib cage'], 'Intervertebral disc': ['Intervertebral disc'], 'Calcaneus': ['Calcaneus'], 'Temporal bone': ['Temporal bone'], 'Pubis': ['Pubis', 'Pubic bone'], 'Triquetral bone': ['Triquetral bone', 'Triquetrum']}
def cands(name):
    n = name[0].upper() + name[1:]
    base = [n]
    if not re.search(r'\b(bone|muscle|vertebrae|vertebra)\b', n, re.I): base += [n + ' bone', n + ' muscle']
    if n.endswith(' bone'): base.append(n[:-5])
    out = []
    for b in base:
        out += [b + '.png', b + ' - anterior view.png', b + ' - lateral view.png', b + ' - posterior view.png', b + ' - close-up.png',
                b + '01.png', b + '02.png', b + '03.png', b + '06.png', b + ' - anterior view01.png', b + ' - lateral view01.png', b + ' - posterior view01.png',
                b + ' - close-up - anterior view.png', b + ' - close-up - lateral view.png', b + ' close-up.png', b + ' anterior.png', b + ' posterior.png', b + ' frontal.png',
                b + ' frontal.png', b + ' back.png', b + ' - animation01.gif', b + ' - animation02.gif', b + ' animation.gif', b + ' - animation.gif', b + ' animation small.gif', b + '.gif',
                b + ' - animation01.gif'.replace(' muscle', ' muscles'), b + 's - animation01.gif', b + 's animation.gif']
    return out


T = [t for t in json.load(open(sys.argv[1])) if t['kind'] in ('bone', 'mus')]
out = json.load(open(sys.argv[2])) if os.path.exists(sys.argv[2]) else {}
todo = [t for t in T if not out.get(t['id'])]
want = {t['id']: cands(clean(t['en'])) for t in todo}
allt = sorted({c for v in want.values() for c in v})
print('topics', len(todo), 'titles', len(allt), flush=True)
info = {}
for i in range(0, len(allt), 50):
    d = api(action='query', titles='|'.join('File:' + t for t in allt[i:i + 50]), prop='imageinfo', iiprop='url|size|extmetadata|mime',
            iiextmetadatafilter='LicenseShortName|Artist|LicenseUrl')
    norm = {x['to']: x['from'] for x in d['query'].get('normalized', [])}
    for pg in d['query']['pages'].values():
        if 'imageinfo' not in pg: continue
        ii = pg['imageinfo'][0]; m = ii.get('extmetadata', {}); t = pg['title'][5:]
        info[t] = dict(title=t, w=ii['width'], h=ii['height'], page=ii['descriptionurl'], lic=m.get('LicenseShortName', {}).get('value', ''),
                       licurl=m.get('LicenseUrl', {}).get('value', ''), artist=re.sub('<[^>]+>', '', m.get('Artist', {}).get('value', '')).strip()[:120], mime=ii.get('mime'))
    print(' batch', i // 50 + 1, 'found so far', len(info), flush=True); time.sleep(2)
OK = re.compile(r'^(CC BY(-SA)? [\d.]+( jp)?|Public domain|CC0)', re.I)
for t in todo:
    pick = None
    for c in want[t['id']]:   # ลำดับใน cands = ลำดับความชอบ
        x = info.get(c[0].upper() + c[1:].replace('_', ' '))
        if x and x['w'] >= 300 and OK.match(x['lic']) and x['mime'] in ('image/png', 'image/jpeg', 'image/gif') and (x['w'] >= 500 or x['mime'] == 'image/gif'): pick = x; break
    out[t['id']] = pick
    print(t['id'], '→', pick and pick['title'])
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
print('DONE', sum(1 for v in out.values() if v), '/', len(T))
