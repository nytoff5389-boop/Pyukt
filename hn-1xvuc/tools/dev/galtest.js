// ตรวจรูปประกอบหน้ากระดูก/กล้ามเนื้อ (ไม่แตะระบบล็อก): ทุกหัวข้อมีแถบรูป, เปิดตัวดูเต็มจอ, ซูม/ปัด, ปุ่มเปิดหน้าสมุด, โหมดท่าทางไม่มีรูป
const { chromium, devices } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  for (const dev of ['iPad Pro 11', 'iPhone 13']) {
    const c = await b.newContext({ ...devices[dev], deviceScaleFactor: 1 });
    const p = await c.newPage(); const errs = [], bad = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
    await p.route('https://unpkg.com/**', r => { const f = __dirname + '/node_modules/three/' + r.request().url().split('three@0.160.0/')[1].split('?')[0]; r.fulfill({ body: fs.readFileSync(f), contentType: 'application/javascript' }); });
    await p.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
    await p.goto('http://localhost:8767/hn-1xvuc/index.html');
    await p.waitForFunction(() => window.__humnoi && window.__humnoi.meshes && window.__humnoi.meshes.length, null, { timeout: 90000 });
    const R = {};
    R.bones = await p.evaluate(async () => {
      const H = __humnoi, o = { ok: 0, none: [] };
      for (const id of ['frontal', 'femur', 'c1', 'scapula', 'hyoid']) { H.openEntry(id, null, {}); await new Promise(r => setTimeout(r, 50)); const n = document.querySelectorAll('#pbody .gstrip button').length; n ? o.ok++ : o.none.push(id); }
      H.openScope('skull'); await new Promise(r => setTimeout(r, 50)); o.skull = document.querySelectorAll('#pbody .gstrip button').length;
      o.dock = document.querySelector('#tGal small').textContent;
      return o;
    });
    // เปิดตัวดูรูปจากแถบในแผง
    await p.evaluate(() => { __humnoi.openEntry('femur', null, {}); }); await p.waitForTimeout(100);
    await p.evaluate(() => document.querySelector('#pbody .gstrip button').click());
    await p.waitForFunction(() => document.getElementById('gImg').classList.contains('ok'), null, { timeout: 20000 });
    R.open = await p.evaluate(() => { const r = document.getElementById('gVp').getBoundingClientRect(), i = document.getElementById('gImg').getBoundingClientRect(); return { vp: [r.width, r.height].map(Math.round), img: [i.width, i.height].map(Math.round), no: document.getElementById('gNo').textContent, cap: document.getElementById('gCap').textContent.slice(0, 80), title: document.getElementById('gTitle').textContent }; });
    const vp = await p.evaluate(() => { const r = document.getElementById('gVp').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    R.gest = await p.evaluate(([cx, cy]) => new Promise(res => {
      const el = document.getElementById('gVp'), ev = (t, id, x, y) => el.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: x, clientY: y, bubbles: true, pointerType: 'touch', isPrimary: id === 1 }));
      ev('pointerdown', 9, cx + 80, cy); for (let k = 1; k <= 6; k++) ev('pointermove', 9, cx + 80 - k * 30, cy); ev('pointerup', 9, cx - 100, cy);
      setTimeout(() => { const sw = document.getElementById('gNo').textContent;
        ev('pointerdown', 1, cx - 30, cy); ev('pointerdown', 2, cx + 30, cy);
        for (let k = 1; k <= 10; k++) { ev('pointermove', 1, cx - 30 - k * 12, cy); ev('pointermove', 2, cx + 30 + k * 12, cy); }
        ev('pointerup', 1, cx - 150, cy); ev('pointerup', 2, cx + 150, cy);
        setTimeout(() => res({ swipe: sw, pct: document.getElementById('gPct').textContent }), 400);
      }, 500);
    }), vp);
    // ปุ่มเปิดหน้าในสมุดจากคำบรรยาย
    await p.evaluate(() => { document.getElementById('gPrev').click(); }); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('#gCap [data-pg]')?.click()); await p.waitForTimeout(300);
    R.book = await p.evaluate(() => [!document.getElementById('book').hidden, document.getElementById('bnum').textContent, getComputedStyle(document.getElementById('book')).zIndex]);
    await p.evaluate(() => document.getElementById('bclose').click()); await p.waitForTimeout(300);
    await p.evaluate(() => document.getElementById('gClose').click());
    R.closed = await p.evaluate(() => document.getElementById('gal').hidden);
    // โหมดกล้ามเนื้อ
    await p.evaluate(() => __humnoi.setMode('mus')); await p.waitForTimeout(1500);
    R.mus = await p.evaluate(async () => {
      const H = __humnoi, o = { ok: 0, none: [] };
      for (const id of ['m_frontalis', 'm_biceps_brachii', 'm_deltoid', 'm_gastrocnemius', 'm_sartorius']) { H.openEntry(id, null, {}); await new Promise(r => setTimeout(r, 50)); const n = document.querySelectorAll('#pbody .gstrip button').length; n ? o.ok++ : o.none.push(id); }
      H.openScope('m-face'); await new Promise(r => setTimeout(r, 50)); o.face = document.querySelectorAll('#pbody .gstrip button').length;
      return o;
    });
    // โหมดท่าทาง: ไม่มีแถบรูป/ปุ่มรูป
    R.pose = await p.evaluate(async () => { const H = __humnoi; H.startPose && H.startPose('anat'); await new Promise(r => setTimeout(r, 300)); return { strip: document.querySelectorAll('#pbody .gstrip').length, dock: getComputedStyle(document.getElementById('tGal')).display, pose: H.st.pose }; });
    console.log(dev, JSON.stringify(R)); console.log('errors', errs.slice(0, 5), 'bad', bad.slice(0, 5));
    await c.close();
  }
  await b.close();
})();
