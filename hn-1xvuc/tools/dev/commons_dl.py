import json, subprocess, time, os, hashlib, urllib.parse
SP = '/tmp/claude-0/-home-user-px5/e455ab95-9ae1-5645-a207-3556ba250b90/scratchpad/'
d = json.load(open(SP + 'allinfo.json'))
os.makedirs(SP + 'traw2', exist_ok=True)
for t, v in d.items():
    ext = os.path.splitext(t)[1].lower()
    fn = 'traw2/' + hashlib.md5(t.encode()).hexdigest()[:10] + ext
    v['raw'] = fn
    if os.path.exists(SP + fn) and os.path.getsize(SP + fn) > 10000:
        continue
    w = min(v['w'], 1800)
    u = 'https://commons.wikimedia.org/w/thumb.php?' + urllib.parse.urlencode({'f': t.replace(' ', '_'), 'w': w})
    for k in range(5):
        r = subprocess.run(['curl', '-sS', '-A', 'anatomy-study-site/1.0 (educational; contact via site)', '-o', SP + fn, '-w', '%{http_code} %{content_type} %{size_download}', u], capture_output=True, text=True)
        print(r.stdout, t, flush=True)
        if r.stdout.startswith('200') and 'image' in r.stdout:
            break
        time.sleep(15 * (k + 1))
    time.sleep(2)
json.dump(d, open(SP + 'allinfo.json', 'w'), indent=1, ensure_ascii=False)
print('DONE')
