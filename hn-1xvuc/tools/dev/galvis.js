// ตัวดูรูปต้องซ่อนตอนเปิดหน้า แสดงเมื่อแตะรูป และหายเมื่อกดปิด
const { chromium, devices } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 }); const p = await c.newPage();
  await p.route('https://unpkg.com/**', r => { const f = __dirname + '/node_modules/three/' + r.request().url().split('three@0.160.0/')[1].split('?')[0]; r.fulfill({ body: fs.readFileSync(f), contentType: 'application/javascript' }); });
  await p.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  await p.goto('http://localhost:8767/hn-1xvuc/index.html');
  await p.waitForFunction(() => window.__humnoi && window.__humnoi.meshes && window.__humnoi.meshes.length, null, { timeout: 90000 });
  const vis = () => p.evaluate(() => getComputedStyle(document.getElementById('gal')).display);
  const R = { atLoad: await vis() };
  await p.evaluate(() => { __humnoi.openEntry('femur', null, {}); }); await p.waitForTimeout(100);
  await p.evaluate(() => document.querySelector('#pbody .gstrip button').click()); await p.waitForTimeout(300);
  R.opened = await vis();
  await p.evaluate(() => document.getElementById('gClose').click()); await p.waitForTimeout(100);
  R.closed = await vis();
  console.log(JSON.stringify(R)); await b.close();
  process.exit(R.atLoad === 'none' && R.opened === 'flex' && R.closed === 'none' ? 0 : 1);
})();
