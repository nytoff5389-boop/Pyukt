// วัดขนาดรูปและตรวจว่าปุ่มบนแถบรูปไม่ถูกอะไรบัง (ข้ามชั้นล็อกในการนับ ไม่ได้ปิดล็อก)
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const dev of ['iPad Pro 11', 'iPhone 13', 'iPhone SE', 'Desktop Chrome']) {
    const c = await b.newContext({ ...devices[dev], deviceScaleFactor: 1 }); const p = await c.newPage();
    await p.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
    await p.goto('http://localhost:8767/hn-1xvuc/skin.html');
    await p.waitForFunction(() => window.__skin && document.getElementById('ivImg').classList.contains('ok'), null, { timeout: 30000 });
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      const box = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); };
      const hit = id => { const e = document.getElementById(id), r = e.getBoundingClientRect(); const top = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).find(x => !x.closest('#lock,#loading')); return top === e || e.contains(top) ? 'ok' : (top && (top.id || top.className || top.tagName)); };
      return { img: box(document.getElementById('ivImg')), bar: box(document.getElementById('ivBar')), panel: box(document.getElementById('panel')), hits: ['ivPrev', 'ivNext', 'ivIn', 'ivOut', 'ivFit', 'ivBg'].map(hit).join(','), bgAfter: null };
    });
    await p.evaluate(() => document.getElementById('ivBg').click()); await p.waitForTimeout(400);
    r.bgAfter = await p.evaluate(() => getComputedStyle(document.getElementById('iv')).backgroundColor);
    await p.evaluate(() => document.getElementById('ivBg').click());
    console.log(dev, JSON.stringify(r)); await c.close();
  }
  await b.close();
})();
