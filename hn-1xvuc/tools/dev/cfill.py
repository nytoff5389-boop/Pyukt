# หา "รูปจากภายนอก" (Wikimedia Commons) 1 รูปต่อหัวข้อกระดูก/กล้ามเนื้อ — เน้นภาพ BodyParts3D/Anatomography (ไฮไลต์ชิ้นนั้นบนโครงร่าง)
#   python3 cfill.py <topics.json> <out.json>    (topics = [{id, kind, en}], ทำเฉพาะ kind bone/mus)
import json, urllib.request, urllib.error, urllib.parse, sys, time, re, os
H = {'User-Agent': 'anatomy-study-site/1.0 (educational; contact via site)'}


def api(**p):
    p.update(format='json'); u = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(p)
    for k in range(6):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=20))
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            print('  429, wait', 10 * (k + 1), flush=True); time.sleep(10 * (k + 1))
        except Exception as e:
            print('  err', e, flush=True); time.sleep(5)
    raise SystemExit('429')


def search(q):
    time.sleep(1.5)
    d = api(action='query', generator='search', gsrsearch=q, gsrnamespace=6, gsrlimit=15, prop='imageinfo', iiprop='url|size|extmetadata|mime',
            iiextmetadatafilter='LicenseShortName|Artist|LicenseUrl')
    return sorted((d.get('query') or {}).get('pages', {}).values(), key=lambda x: x.get('index', 0))


def clean(en):
    en = en.split('·')[-1].strip()
    en = re.sub(r'\(.*?\)', '', en)
    en = re.sub(r'\bbones\b', 'bone', en, flags=re.I)
    en = re.sub(r'\bmuscles\b', 'muscle', en, flags=re.I)
    return re.sub(r'\s+', ' ', en).strip()


OK_LIC = re.compile(r'^(CC BY(-SA)? [\d.]+( jp)?|Public domain|CC0)', re.I)
T = [t for t in json.load(open(sys.argv[1])) if t['kind'] in ('bone', 'mus')]
out = json.load(open(sys.argv[2])) if os.path.exists(sys.argv[2]) else {}
for t in T:
    if t['id'] in out: continue
    name = clean(t['en']); key = re.sub(r'\b(bone|muscle)\b', '', name, flags=re.I).strip().lower()
    key = key.split()[0] if key else name.lower()
    pick = None
    for q in (name + ' anatomography', name):
        cands = []
        for pg in search(q):
            ii = (pg.get('imageinfo') or [{}])[0]; m = ii.get('extmetadata', {}); title = pg['title'][5:]; tl = title.lower()
            lic = m.get('LicenseShortName', {}).get('value', '')
            if ii.get('mime') not in ('image/png', 'image/jpeg') or ii.get('width', 0) < 500 or not OK_LIC.match(lic): continue
            if re.search(r'[ _(-](zh|ja|ko|ru|fr|de|es|it|pt|ar|fa|he|uk|vi|th|pl|cs|hu)[ ._)-]', tl): continue
            nl = name.lower()
            sc = 3 if tl.startswith(nl) else 2 if tl.startswith(key) else 1 if nl in tl else 0
            if not sc: continue
            if 'animation' in tl: sc -= .5
            if re.search(r'(anterior|lateral|posterior|superior) view|close-up|0[1-3]\.png', tl): sc += .3
            cands.append((-sc, pg.get('index', 0), dict(title=title, w=ii['width'], h=ii['height'], page=ii['descriptionurl'], lic=lic, licurl=m.get('LicenseUrl', {}).get('value', ''),
                        artist=re.sub('<[^>]+>', '', m.get('Artist', {}).get('value', '')).strip()[:120], q=q)))
        if cands: pick = sorted(cands, key=lambda c: c[:2])[0][2]; break
    out[t['id']] = pick
    print(t['id'], '|', name, '→', pick and pick['title'], flush=True)
    json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False, indent=0)
print('DONE', sum(1 for v in out.values() if v), '/', len(out))
