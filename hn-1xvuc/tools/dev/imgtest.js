// ตรวจหน้าเนื้อเยื่อแบบรูปทั้งหมด (ไม่แตะระบบล็อก): ทุกหัวข้อมีรูป, ซูม/ลาก/ปัดเปลี่ยนรูป, ชิปส่วนประกอบ, ค้นหา, พื้นหลัง
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const dev of ['iPad Pro 11', 'iPhone 13']) {
    const c = await b.newContext({ ...devices[dev], deviceScaleFactor: 1 });
    const p = await c.newPage(); const errs = [], bad = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
    p.on('requestfailed', r => { if (!/fonts\.g/.test(r.url())) bad.push('fail ' + r.url()); });
    await p.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
    await p.goto('http://localhost:8767/hn-1xvuc/skin.html');
    await p.waitForFunction(() => window.__skin && window.__skin.cur, null, { timeout: 30000 });
    const R = {};
    R.topics = await p.evaluate(async () => {
      const o = {};
      for (const b of document.querySelectorAll('#nav [data-m]')) {
        __skin.open(b.dataset.m);
        const t0 = performance.now(); while (!document.getElementById('ivImg').classList.contains('ok') && performance.now() - t0 < 15000) await new Promise(r => setTimeout(r, 50));
        o[b.dataset.m] = [document.querySelectorAll('#ivTh button').length, document.getElementById('ivImg').classList.contains('ok'), document.querySelectorAll('#pbody [data-part]').length, __skin.iv.w];
      }
      return o;
    });
    await p.evaluate(() => __skin.open('skin'));
    await p.waitForFunction(() => document.getElementById('ivImg').classList.contains('ok'));
    await p.waitForTimeout(300);
    const vp = await p.evaluate(() => { const r = document.getElementById('ivVp').getBoundingClientRect(), i = document.getElementById('ivImg').getBoundingClientRect(); return { vp: [r.left, r.top, r.width, r.height].map(Math.round), img: [i.left, i.top, i.width, i.height].map(Math.round), cap: document.querySelector('#ivCap').textContent.slice(0, 90), no: document.getElementById('ivNo').textContent }; });
    R.layout = vp;
    const cx = vp.vp[0] + vp.vp[2] / 2, cy = vp.vp[1] + vp.vp[3] / 3;
    R.gest = await p.evaluate(([cx, cy]) => new Promise(res => {
      const el = document.getElementById('ivVp'), ev = (t, id, x, y) => el.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: x, clientY: y, bubbles: true, pointerType: 'touch', isPrimary: id === 1 }));
      // ปัดซ้าย → รูปถัดไป
      ev('pointerdown', 9, cx + 80, cy); for (let k = 1; k <= 6; k++) ev('pointermove', 9, cx + 80 - k * 30, cy); ev('pointerup', 9, cx - 100, cy);
      setTimeout(() => { const swipe = __skin.iv.i;
        const s0 = __skin.iv.s; ev('pointerdown', 1, cx - 30, cy); ev('pointerdown', 2, cx + 30, cy);
        for (let k = 1; k <= 10; k++) { ev('pointermove', 1, cx - 30 - k * 12, cy); ev('pointermove', 2, cx + 30 + k * 12, cy); }
        ev('pointerup', 1, cx - 150, cy); ev('pointerup', 2, cx + 150, cy);
        setTimeout(() => { const z = __skin.iv.s / s0, i0 = __skin.iv.i;
          const x0 = __skin.iv.x; ev('pointerdown', 3, cx, cy); for (let k = 1; k <= 5; k++) ev('pointermove', 3, cx - k * 20, cy); ev('pointerup', 3, cx - 100, cy);
          setTimeout(() => res({ swipeTo: swipe, zoom: +z.toFixed(2), panDx: Math.round(__skin.iv.x - x0), panKeptImage: __skin.iv.i === i0, pct: document.getElementById('ivPct').textContent }), 400);
        }, 400);
      }, 500);
    }), [cx, cy]);
    await p.evaluate(() => document.querySelector('#ivNext').click()); await p.waitForTimeout(200); R.next = await p.evaluate(() => [__skin.iv.i, document.getElementById('ivNo').textContent]);
    await p.evaluate(() => document.querySelector('#ivPrev').click()); await p.evaluate(() => document.querySelector('#ivPrev').click()); await p.waitForTimeout(200); R.prevWrap = await p.evaluate(() => [__skin.iv.i, document.getElementById('ivNo').textContent]);
    // เปิดสไลด์จากคำอธิบายรูป
    await p.evaluate(() => document.querySelector('#ivCap [data-pg]')?.click()); await p.waitForTimeout(300);
    R.book = await p.evaluate(() => [!document.getElementById('book').hidden, document.getElementById('bnum').textContent]);
    await p.evaluate(() => document.getElementById('bclose').click()); await p.waitForTimeout(300);
    // ชิปส่วนประกอบ
    await p.evaluate(() => document.querySelector('#pbody [data-part="sebaceous"]').click()); await p.waitForTimeout(100);
    R.chip = await p.evaluate(() => [__skin.st.focus, document.querySelector('#pbody h2').textContent, location.hash, __skin.iv.list === null ? 'x' : document.getElementById('ivImg').classList.contains('ok')]);
    // ค้นหา
    await p.evaluate(() => { const q = document.getElementById('q'); q.value = 'goblet'; q.dispatchEvent(new Event('input')); }); await p.waitForTimeout(100);
    R.search = await p.evaluate(() => [...document.querySelectorAll('#res button')].map(b => b.textContent).slice(0, 3));
    await p.evaluate(() => document.querySelector('#res button').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); await p.waitForTimeout(200);
    R.searchOpen = await p.evaluate(() => [__skin.st.m, __skin.st.focus, document.getElementById('ivNo').textContent]);
    // พื้นหลัง
    await p.evaluate(() => document.querySelector('#ivBg').click()); R.bg = await p.evaluate(() => [__skin.bgDark, getComputedStyle(document.getElementById('iv')).backgroundColor]);
    await p.evaluate(() => document.querySelector('#ivBg').click());
    await p.screenshot({ path: __dirname + '/shot-' + dev.replace(/ /g, '') + '.png' });
    console.log(dev, JSON.stringify(R)); console.log('errors', errs, 'bad', bad.slice(0, 5));
    await c.close();
  }
  await b.close();
})();
