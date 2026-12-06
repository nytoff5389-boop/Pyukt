import json, os, subprocess, sys, time
D = '/tmp/claude-0/-home-user-px5/e455ab95-9ae1-5645-a207-3556ba250b90/scratchpad/sfdl/'
UIDS = sys.argv[1:]
for u in UIDS:
    out = D + u + '.glb'
    if os.path.exists(out) and os.path.getsize(out) > 1000:
        print('have', u, flush=True); continue
    for k in range(10):
        r = subprocess.run(['curl', '-sS', 'https://api.sketchfab.com/v3/models/%s/download' % u], capture_output=True, text=True)
        try:
            d = json.loads(r.stdout)
        except Exception:
            d = {}
        if 'glb' in d:
            break
        print('wait', u, r.stdout[:80], flush=True); time.sleep(60 * (k + 1))
    else:
        print('FAIL', u, flush=True); continue
    r = subprocess.run(['curl', '-sS', '-o', out, '-w', '%{http_code} %{size_download}', d['glb']['url']], capture_output=True, text=True)
    print('ok', u, r.stdout, r.stderr[:100], flush=True)
    time.sleep(20)
print('DONE', flush=True)
