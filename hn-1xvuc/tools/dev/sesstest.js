// ตรวจ: แท็บใหม่ = ขึ้นหน้าโหลด + ล้าง hash (เริ่มที่ท่ามาตรฐาน) · แท็บเดิมที่เคยโหลดแล้ว = ไม่ขึ้นหน้าโหลด + คง hash
// ไม่แตะระบบล็อก (หน้าล็อกยังแสดงตามปกติ)
const { chromium, devices } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ ...devices['iPad Pro 11'], deviceScaleFactor: 1 });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('https://unpkg.com/**', async r => { const f = __dirname + '/node_modules/three/' + r.request().url().split('three@0.160.0/')[1].split('?')[0]; r.fulfill({ body: fs.readFileSync(f), contentType: 'application/javascript' }); });
  await p.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  const S = () => p.evaluate(() => ({ hash: location.hash, fresh: window.HN_FRESH, nosplash: document.documentElement.classList.contains('nosplash'), loadingVisible: !!document.getElementById('loading') && getComputedStyle(document.getElementById('loading')).display !== 'none', lockShown: !document.getElementById('lock').hidden, mus: document.body.classList.contains('mode-mus') }));
  for (const pg of ['index.html#pose/fx-shoulder', 'skin.html#m/c-adipose']) {
    await p.goto('http://localhost:8767/hn-1xvuc/' + pg); await p.waitForTimeout(800);
    console.log('fresh tab   ', pg, JSON.stringify(await S()));
    await p.evaluate(() => { sessionStorage.setItem('pa-seen', '1'); sessionStorage.setItem('pa-mode', 'mus'); });   // จำลองว่าแท็บนี้เคยโหลดเสร็จแล้ว
    await p.evaluate(h => { history.replaceState(null, '', h); }, '#' + pg.split('#')[1]); await p.reload(); await p.waitForTimeout(6000);
    console.log('same tab    ', pg, JSON.stringify(await S()));
    await p.evaluate(() => sessionStorage.clear()); await p.goto('about:blank');
  }
  await p.waitForTimeout(3000); console.log('errors', errs);
  await b.close();
})();
