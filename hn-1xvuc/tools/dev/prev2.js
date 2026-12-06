const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 800, height: 600 } });
  await p.route('https://unpkg.com/**', r => { const f = __dirname + '/node_modules/three/' + r.request().url().split('three@0.160.0/')[1].split('?')[0]; r.fulfill({ body: fs.readFileSync(f), contentType: 'application/javascript' }); });
  const jobs = [['8973d00c48b848c08beb9d1ff01bdb0e','0.3,1,0.6'],['8973d00c48b848c08beb9d1ff01bdb0e','-0.5,0.4,-1'],['9e24c98f1e924d40a274acb03428fab4','1,0.4,0.6'],['9e24c98f1e924d40a274acb03428fab4','-0.6,0.5,1']];
  let i = 0; for (const [u, d] of jobs) {
    await p.goto('http://localhost:8768/prev.html?f=sfopt/' + u + '.glb&d=' + d);
    await p.waitForFunction(() => document.title.startsWith('done') || document.title.startsWith('err'), null, { timeout: 120000 });
    await p.screenshot({ path: 'pv2/sk' + (i++) + '.png' });
  }
  await b.close();
})();
