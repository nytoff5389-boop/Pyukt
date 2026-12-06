const { chromium, devices } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('https://unpkg.com/**', r => { const f = __dirname + '/node_modules/three/' + r.request().url().split('three@0.160.0/')[1].split('?')[0]; r.fulfill({ body: fs.readFileSync(f), contentType: 'application/javascript' }); });
  await p.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  const S = () => p.evaluate(() => ({ dark: __skin.bgDark, cls: document.documentElement.classList.contains('bg-dark'), stage: getComputedStyle(document.getElementById('stage')).backgroundColor, tBg: document.querySelector('#tBg small').textContent }));
  await p.goto('http://localhost:8767/hn-1xvuc/skin.html'); await p.waitForFunction(() => window.__skin && __skin.cur, null, { timeout: 60000 });
  console.log('default', JSON.stringify(await S()));
  await p.evaluate(() => document.getElementById('tBg').click()); console.log('after dock click', JSON.stringify(await S()));
  await p.reload(); await p.waitForFunction(() => window.__skin && __skin.cur, null, { timeout: 60000 }); console.log('after reload', JSON.stringify(await S()));
  await p.evaluate(() => __skin.open('c-adipose')); await p.waitForTimeout(500);
  await p.evaluate(() => document.getElementById('ivBg').click()); console.log('viewer click', JSON.stringify(await S()), await p.evaluate(() => getComputedStyle(document.getElementById('iv')).backgroundColor));
  console.log('errors', errs); await b.close();
})();
