/* GYMsudHOD · โหมดเต็มจอจริง: ซ่อนทุกแถบ เหลือแค่โมเดล 3 มิติหรือรูป + ปุ่มออก
   ใช้ร่วมกันทุกหน้า (index / skin / brain) · window.paFull.set(true|false) / .toggle()
   แจ้งหน้าด้วย event 'pa-fullv' (detail = true/false) */
(() => {
  const B = document.body, D = document, EL = D.documentElement;
  const css = D.createElement('style');
  css.textContent = `
body.fullv #app{display:block}
body.fullv #hd,body.fullv #nav,body.fullv #panel,body.fullv #dd,body.fullv #scrim,body.fullv #crumbs,body.fullv #dock,body.fullv #viewbar,body.fullv #labels,body.fullv #lines,body.fullv #ivBar,body.fullv #toast{display:none!important}
body.fullv #stage{position:fixed!important;inset:0!important;width:auto!important;height:auto!important;z-index:40}
body.fullv #ivVp{top:0!important;bottom:0!important}
#fvExit{display:none}
body.fullv #fvExit{display:flex;position:fixed;z-index:60;top:calc(12px + env(safe-area-inset-top,0px));right:calc(12px + env(safe-area-inset-right,0px));align-items:center;gap:7px;height:40px;padding:0 15px 0 12px;border-radius:20px;background:rgba(18,18,22,.74);color:#fff;border:1px solid rgba(255,255,255,.2);font:600 13.5px/1 "IBM Plex Sans Thai",Inter,sans-serif;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);cursor:pointer;transition:opacity .35s;-webkit-tap-highlight-color:transparent}
body.fullv #fvExit svg{width:16px;height:16px}
body.fullv #fvExit.dim{opacity:.4}
body.fullv #fvExit:active{transform:scale(.96)}`;
  D.head.appendChild(css);
  const btn = D.createElement('button');
  btn.id = 'fvExit'; btn.type = 'button'; btn.setAttribute('aria-label', 'ออกจากโหมดเต็มจอ');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg><span>ออกจากเต็มจอ</span>';
  btn.addEventListener('click', e => { e.stopPropagation(); set(false); });
  B.appendChild(btn);
  // ปุ่มออกจางลงเมื่อไม่ได้แตะจอสักพัก แตะ/ขยับเมื่อไหร่ก็ชัดขึ้นอีก
  let dimT = 0;
  const wake = () => { btn.classList.remove('dim'); clearTimeout(dimT); if (on()) dimT = setTimeout(() => btn.classList.add('dim'), 2500); };
  addEventListener('pointerdown', wake, { passive: true }); addEventListener('pointermove', wake, { passive: true });
  const on = () => B.classList.contains('fullv');
  const fsEl = () => D.fullscreenElement || D.webkitFullscreenElement;
  function set(v) {
    v = !!v; if (on() === v) return;
    B.classList.toggle('fullv', v); B.classList.remove('navopen');
    try {
      if (v) { const rq = EL.requestFullscreen || EL.webkitRequestFullscreen; if (rq) { const p = rq.call(EL); if (p && p.catch) p.catch(() => { }); } }
      else if (fsEl()) { const ex = D.exitFullscreen || D.webkitExitFullscreen; if (ex) { const p = ex.call(D); if (p && p.catch) p.catch(() => { }); } }
    } catch (e) { }   // มือถือบางรุ่น (iPhone) ไม่มี Fullscreen API → ใช้แบบซ่อนแถบอย่างเดียว
    wake();
    const fb = D.getElementById('focusBtn'); if (fb) fb.classList.toggle('on', v);
    dispatchEvent(new CustomEvent('pa-fullv', { detail: v }));
  }
  // ออกด้วยปุ่ม Esc หรือออกจากเต็มจอของเบราว์เซอร์เอง
  addEventListener('keydown', e => { if (e.key === 'Escape' && on()) set(false); });
  const fsc = () => { if (!fsEl() && on()) set(false); };
  D.addEventListener('fullscreenchange', fsc); D.addEventListener('webkitfullscreenchange', fsc);
  window.paFull = { set, toggle: () => set(!on()), get on() { return on(); } };
})();
