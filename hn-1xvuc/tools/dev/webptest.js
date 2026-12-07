const { chromium, devices } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 }); const p = await c.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route('https://unpkg.com/**', r => { const f = __dirname + '/node_modules/three/' + r.request().url().split('three@0.160.0/')[1].split('?')[0]; r.fulfill({ body: fs.readFileSync(f), contentType: 'application/javascript' }); });
  await p.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  await p.goto('http://localhost:8767/hn-1xvuc/index.html');
  await p.waitForFunction(() => window.__humnoi && window.__humnoi.meshes && window.__humnoi.meshes.length, null, { timeout: 90000 });
  await p.evaluate(() => __humnoi.setMode('mus')); await p.waitForTimeout(1500);
  const r = await p.evaluate(async () => {
    __humnoi.openEntry('m_sartorius', null, {}); await new Promise(r => setTimeout(r, 100));
    const gt = __humnoi.galTarget(); const k = gt.L.findIndex(x => /webp$/.test(x.src));
    document.querySelectorAll('#pbody .gstrip button')[k].click();
    const t0 = performance.now(); while (!document.getElementById('gImg').classList.contains('ok') && performance.now() - t0 < 15000) await new Promise(r => setTimeout(r, 50));
    const i = document.getElementById('gImg');
    return { n: gt.L.length, k, src: i.getAttribute('src'), nat: [i.naturalWidth, i.naturalHeight], cap: document.getElementById('gCap').textContent.slice(0, 120) };
  });
  console.log(JSON.stringify(r), errs); await b.close();
})();
