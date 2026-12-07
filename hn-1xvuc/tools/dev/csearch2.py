# ค้นชื่อไฟล์ด้วย list=search (เบากว่า generator+imageinfo) แล้วขอ metadata ทีละ 50 — เติมหัวข้อที่ cprobe.py หาไม่เจอ
#   python3 csearch2.py <topics.json> <cfill.json>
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


LANG = re.compile(r'[ _(-](zh|ja|ko|ru|fr|de|es|it|pt|ar|fa|he|uk|vi|th|pl|cs|hu|ca|nl|sv|tr)[ ._)-]', re.I)
T = [t for t in json.load(open(sys.argv[1])) if t['kind'] in ('bone', 'mus')]
out = json.load(open(sys.argv[2]))
todo = [t for t in T if not out.get(t['id'])]
ranked = {}
for t in todo:
    name = clean(t['en']); nl = name.lower(); key = re.sub(r'\b(bone|muscle|muscles|group)\b', '', nl).strip()
    res = []
    for q in (name + ' animation', name + ' anatomography', name):
        d = api(action='query', list='search', srsearch=q + ' filetype:bitmap', srnamespace=6, srlimit=20); time.sleep(1.2)
        for h in d['query']['search']:
            tl = h['title'][5:].lower()
            if not re.search(r'\.(png|jpe?g|gif)$', tl) or re.search(r'emg|graph|fracture|x-ray|xray|mri|ct scan|surgery|frog|rat|mouse|dog|horse|cat\b', tl) or LANG.search(tl): continue
            sc = 3 if tl.startswith(nl) else 2.5 if tl.startswith(key) else 1.5 if nl in tl else 1 if key and key in tl else 0
            if not sc: continue
            if re.search(r'(anterior|lateral|posterior|superior|frontal) view|close-up|frontal\.png|0[1-6]\.png', tl): sc += .3
            if re.search(r'gray\d', tl): sc += .1
            res.append((-sc, h['title'][5:]))
        if any(-r[0] >= 2.5 for r in res): break
    ranked[t['id']] = [x[1] for x in sorted(set(res))[:4]]
    print(t['id'], ranked[t['id']][:2], flush=True)
allt = sorted({x for v in ranked.values() for x in v}); info = {}
for i in range(0, len(allt), 50):
    d = api(action='query', titles='|'.join('File:' + x for x in allt[i:i + 50]), prop='imageinfo', iiprop='url|size|extmetadata|mime', iiextmetadatafilter='LicenseShortName|Artist|LicenseUrl')
    for pg in d['query']['pages'].values():
        if 'imageinfo' not in pg: continue
        ii = pg['imageinfo'][0]; m = ii.get('extmetadata', {})
        info[pg['title'][5:]] = dict(title=pg['title'][5:], w=ii['width'], h=ii['height'], page=ii['descriptionurl'], lic=m.get('LicenseShortName', {}).get('value', ''),
                                     licurl=m.get('LicenseUrl', {}).get('value', ''), artist=re.sub('<[^>]+>', '', m.get('Artist', {}).get('value', '')).strip()[:120], mime=ii.get('mime'))
    time.sleep(2)
OK = re.compile(r'^(CC BY(-SA)? [\d.]+( jp)?|Public domain|CC0)', re.I)
for tid, L in ranked.items():
    for x in L:
        v = info.get(x)
        if v and (v['w'] >= 450 or v['mime'] == 'image/gif' and v['w'] >= 280) and OK.match(v['lic']): out[tid] = v; break
    print(tid, '→', out.get(tid) and out[tid]['title'])
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
print('DONE', sum(1 for v in out.values() if v), '/', len(T))
