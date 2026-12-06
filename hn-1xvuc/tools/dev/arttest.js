// ตรวจการทำงาน (ไม่แตะระบบล็อก): โมเดลศิลปิน, สลับแบบมีป้าย, ตัวดูรูป + pinch/double-tap/wheel
const { chromium, devices } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  for (const dev of ['iPad Pro 11', 'iPhone 13']) {
    const c = await b.newContext({ ...devices[dev], deviceScaleFactor: 1 });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.route('https://unpkg.com/**', r => { const f = __dirname + '/node_modules/three/' + r.request().url().split('three@0.160.0/')[1].split('?')[0]; r.fulfill({ body: fs.readFileSync(f), contentType: 'application/javascript' }); });
    await p.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
    await p.goto('http://localhost:8767/hn-1xvuc/skin.html');
    await p.waitForFunction(() => window.__skin && window.__skin.cur, null, { timeout: 60000 });
    const R = {};
    // หน้าแรก = skin → โมเดลศิลปิน
    await p.waitForFunction(() => __skin.artOf('skin') && __skin.artOf('skin').root, null, { timeout: 60000 });
    R.skin = await p.evaluate(() => ({ procVisible: __skin.cur.M.root.visible, artVisible: __skin.artOf('skin').root.visible, bg: getComputedStyle(document.getElementById('stage')).backgroundColor, cap: !document.getElementById('artCap').hidden, pins: document.querySelectorAll('#labels .lbl').length, tArt: document.querySelector('#tArt span').textContent, tLabels: getComputedStyle(document.getElementById('tLabels')).display }));
    // epidermis → โหลด Sieben
    await p.evaluate(() => __skin.open('epidermis'));
    await p.waitForFunction(() => __skin.artOf('epidermis') && __skin.artOf('epidermis').root && __skin.artOf('epidermis').root.visible, null, { timeout: 60000 });
    R.epi = await p.evaluate(() => { const b = new (__skin.cam.position.constructor)(); return { skinFreed: !__skin.artOf('skin'), loaded: Object.keys(__skin.art), camDist: __skin.cam.position.distanceTo(__skin.ctl.target).toFixed(3), R: __skin.cur.R.toFixed(3) }; });
    // สลับเป็นแบบมีป้าย
    await p.evaluate(() => document.getElementById('tArt').click()); await p.waitForTimeout(300);
    R.proc = await p.evaluate(() => ({ proc: __skin.st.proc, procVisible: __skin.cur.M.root.visible, artVisible: __skin.artOf('epidermis').root.visible, pins: document.querySelectorAll('#labels .lbl').length, cap: !document.getElementById('artCap').hidden }));
    // แตะชิปส่วนประกอบตอนอยู่โหมดศิลปิน → ไปโมเดลมีป้าย + โฟกัส
    await p.evaluate(() => { document.getElementById('tArt').click(); }); await p.waitForTimeout(200);
    await p.evaluate(() => document.querySelector('#pbody [data-part]').click()); await p.waitForTimeout(200);
    R.chip = await p.evaluate(() => ({ proc: __skin.st.proc, focus: __skin.st.focus }));
    // หัวข้อรูป
    await p.evaluate(() => __skin.open('c-adipose'));
    await p.waitForFunction(() => document.getElementById('ivImg').classList.contains('ok'), null, { timeout: 30000 });
    const vp = await p.evaluate(() => { const r = document.getElementById('ivVp').getBoundingClientRect(), i = document.getElementById('ivImg').getBoundingClientRect(), bar = document.getElementById('ivBar').getBoundingClientRect(); return { vp: [r.left, r.top, r.width, r.height].map(Math.round), img: [i.left, i.top, i.width, i.height].map(Math.round), barTop: Math.round(bar.top), imgmode: document.getElementById('stage').classList.contains('imgmode'), cvs: getComputedStyle(document.getElementById('cvs')).display, s: __skin.iv.s, fit: __skin.iv.fit, pct: document.getElementById('ivPct').textContent, thumbs: document.querySelectorAll('#ivTh button').length }; });
    R.img = vp;
    // pinch: สองนิ้วถ่างออก
    const cx = vp.vp[0] + vp.vp[2] / 2, cy = vp.vp[1] + vp.vp[3] / 3;
    R.pinch = await p.evaluate(([cx, cy]) => new Promise(res => {
      const el = document.getElementById('ivVp'), ev = (t, id, x, y) => el.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: x, clientY: y, bubbles: true, pointerType: 'touch', isPrimary: id === 1 }));
      const s0 = __skin.iv.s; ev('pointerdown', 1, cx - 30, cy); ev('pointerdown', 2, cx + 30, cy);
      for (let k = 1; k <= 10; k++) { ev('pointermove', 1, cx - 30 - k * 12, cy); ev('pointermove', 2, cx + 30 + k * 12, cy); }
      ev('pointerup', 1, cx - 150, cy); ev('pointerup', 2, cx + 150, cy);
      setTimeout(() => { const z = __skin.iv.s / s0; // ลากเลื่อน
        const x0 = __skin.iv.x; ev('pointerdown', 3, cx, cy); for (let k = 1; k <= 5; k++) ev('pointermove', 3, cx - k * 20, cy); ev('pointerup', 3, cx - 100, cy);
        setTimeout(() => { const dx = __skin.iv.x - x0;
          // แตะสองครั้ง → กลับพอดีจอ
          ev('pointerdown', 4, cx, cy); ev('pointerup', 4, cx, cy); setTimeout(() => { ev('pointerdown', 5, cx, cy); ev('pointerup', 5, cx, cy);
            setTimeout(() => { const back = __skin.iv.s / __skin.iv.fit; ev('pointerdown', 6, cx, cy); ev('pointerup', 6, cx, cy); setTimeout(() => { ev('pointerdown', 7, cx, cy); ev('pointerup', 7, cx, cy);
              setTimeout(() => res({ zoom: +z.toFixed(2), panDx: Math.round(dx), afterDoubleTap: +back.toFixed(2), afterDoubleTap2: +(__skin.iv.s / __skin.iv.fit).toFixed(2), pct: document.getElementById('ivPct').textContent }), 400); }, 120); }, 400);
          }, 120); }, 400); }, 400);
    }), [cx, cy]);
    // ปุ่ม 3D / thumbnail
    await p.evaluate(() => document.querySelectorAll('#ivTh button')[1]?.click()); await p.waitForTimeout(800);
    R.thumb = await p.evaluate(() => ({ i: __skin.iv.i, cap: document.querySelector('#ivCap b').textContent.slice(0, 40) }));
    await p.evaluate(() => document.getElementById('ivTo3d').click()); await p.waitForTimeout(200);
    R.to3d = await p.evaluate(() => ({ imgmode: document.getElementById('stage').classList.contains('imgmode'), tImg: getComputedStyle(document.getElementById('tImg')).display }));
    await p.evaluate(() => document.getElementById('tImg').click()); await p.waitForTimeout(200);
    R.backImg = await p.evaluate(() => document.getElementById('stage').classList.contains('imgmode'));
    console.log(dev, JSON.stringify(R, null, 0)); console.log('errors', errs);
    await c.close();
  }
  await b.close();
})();
