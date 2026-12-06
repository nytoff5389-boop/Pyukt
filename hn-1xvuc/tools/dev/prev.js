const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 800, height: 600 } });
  await p.route('https://unpkg.com/**', r => { const f = __dirname + '/node_modules/three/' + r.request().url().split('three@0.160.0/')[1].split('?')[0]; r.fulfill({ body: fs.readFileSync(f), contentType: 'application/javascript' }); });
  for (const u of process.argv.slice(2)) {
    await p.goto('http://localhost:8768/prev.html?f=sfopt/' + u + '.glb');
    await p.waitForFunction(() => document.title.startsWith('done') || document.title.startsWith('err'), null, { timeout: 120000 });
    console.log(u, await p.title()); await p.screenshot({ path: (process.env.PV || 'pv-') + u.slice(0, 6) + '.png' });
  }
  await b.close();
})();
