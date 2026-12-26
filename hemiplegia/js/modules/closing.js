// Ending: a complete, scrollable reference list, then the 1669 call to action.
// Interface words live here; the content itself comes from content.js, sources.js and img/images.json.
import { at, clamp, range, smooth } from '../context.js';
import { SOURCES } from '../sources.js';

const UI = {
  supporting: 'งานวิชาการที่ใช้ตรวจสอบเพิ่ม', core: 'จากรายงานของกลุ่ม', images: 'เครดิตภาพ', models: 'โมเดล ฟอนต์ และซอฟต์แวร์',
  more: 'เลื่อนอ่านรายการต่อ', next: 'ไปหน้าถัดไป', restart: 'เริ่มใหม่ตั้งแต่ต้น', items: 'รายการ', call: 'โทร 1669', list: 'รายการแหล่งที่มา', edited: 'ปรับแต่ง:',
};
const EMERGENCY = '1669';
// Checked against the licence files in fonts/ and vendor/, and the model notes.
const CREDITS = [
  { title: 'Mindboggle-101, Colin27-1', author: 'Mindboggle', note: 'cortex, placement reference', licence: 'CC BY 4.0', licenceUrl: 'https://creativecommons.org/licenses/by/4.0/', url: 'https://mindboggle.info/data.html' },
  { title: 'BodyParts3D', author: '© The Database Center for Life Science', note: 'deep structures, placement reference', licence: 'CC BY 4.0', licenceUrl: 'https://creativecommons.org/licenses/by/4.0/', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html' },
  { title: 'LINE Seed Sans TH', author: '© LY Corporation', licence: 'SIL OFL 1.1', licenceUrl: 'fonts/LINE-Seed-Sans-TH-OFL.txt' },
  { title: 'Google Sans', author: '© The Google Sans Project Authors', licence: 'SIL OFL 1.1', licenceUrl: 'fonts/Google-Sans-OFL.txt', url: 'https://github.com/googlefonts/googlesans' },
  { title: 'Special Gothic, Special Gothic Expanded One', author: '© The Special Gothic Project Authors', licence: 'SIL OFL 1.1', licenceUrl: 'fonts/OFL-SpecialGothic.txt', url: 'https://github.com/AlistairMcCready/Special-Gothic/' },
  { title: 'Instrument Serif', author: '© The Instrument Serif Project Authors', licence: 'SIL OFL 1.1', licenceUrl: 'fonts/OFL-InstrumentSerif.txt', url: 'https://github.com/Instrument/instrument-serif' },
  { title: 'three.js', author: '© three.js authors', licence: 'MIT', licenceUrl: 'vendor/THREE-LICENSE', url: 'https://github.com/mrdoob/three.js' },
];

const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const link = (url, text, cls = 'src-link') => {
  if (!/^(https?:|fonts\/|vendor\/)/.test(url || '')) return null;
  const a = h('a', cls); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
  a.append(h('span', '', text ?? new URL(url).hostname.replace(/^www\./, '')));
  return a;
};
const plain = (s) => new DOMParser().parseFromString(String(s ?? ''), 'text/html').body.textContent.trim();   // Commons metadata may hold markup

export async function create(ctx) {
  ctx.shared.closingOwns = ['sources-list', 'sources-closing'];      // text.js leaves these beats to us
  const list = at('sources-list'), end = at('sources-closing');
  const beatList = ctx.beats[list], beatEnd = ctx.beats[end] ?? { headline: '', lines: [] };      // the closing page is optional
  const layer = ctx.layer('closing');

  const decor = await fetch('img/decor/credits.json').then((r) => (r.ok ? r.json() : [])).catch(() => []);

  // ---- sources ----
  const page = h('section', 'src'); page.setAttribute('aria-label', beatList.headline);
  const head = h('div', 'src-head'); head.append(h('h2', '', beatList.headline));
  const accent = ctx.content.scenes[beatList.scene]?.accent; if (accent) head.append(h('p', 'src-accent', accent));
  const count = h('p', 'src-count'); head.append(count);
  const pane = h('div', 'src-pane'); pane.tabIndex = 0; pane.setAttribute('role', 'region'); pane.setAttribute('aria-label', UI.list);
  let total = 0;
  const group = (title, items, cls = '') => {
    if (!items.length) return;
    const s = h('div', `src-group ${cls}`), ol = h('ol'); s.append(h('h3', '', title), ol);
    for (const it of items) { const li = h('li'); li.append(...it); ol.append(li); total++; }
    pane.append(s);
  };
  const cite = ({ author, year, title, url }) => {
    const p = h('p', 'src-cite'); p.append(h('b', '', author), ` (${year}). ${title}.`); return [p, link(url)].filter(Boolean);
  };
  group(UI.core, SOURCES.filter((s) => s.tier === 'core').map(cite));
  group(UI.supporting, SOURCES.filter((s) => s.tier !== 'core').map(cite));
  const credit = (c) => {
    const p = h('p', 'src-cite'); p.append(h('b', '', plain(c.title)), ` ${plain(c.author)}`); if (c.note) p.append(` (${c.note})`);
    if (c.modifications) p.append(h('small', '', ` ${UI.edited} ${plain(c.modifications)}`));
    const row = h('div', 'src-links'), lic = c.licenceUrl && link(c.licenceUrl, c.licence);
    row.append(...[lic || h('span', 'lic-text', c.licence ?? ''), link(c.url)].filter(Boolean)); return [p, row];
  };
  group(UI.images, [ctx.images, decor].flatMap((x) => (Array.isArray(x) ? x : x?.items ?? [])).map((m) => credit({ ...m, title: m.title ?? m.file, licence: m.licence ?? m.license, licenceUrl: m.licenceUrl ?? m.licenseUrl, url: m.source ?? m.url })), 'small');
  group(UI.models, CREDITS.map(credit), 'small');
  count.textContent = `${total} ${UI.items}`;
  const more = h('button', 'src-more'); more.type = 'button';
  more.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 9V37M11 25L24 38L37 25"/></svg>';
  const bar = h('div', 'src-bar'), thumb = h('i'); bar.append(thumb);
  const box = h('div', 'src-box'); box.append(pane, bar, more);
  page.append(head, box);

  // ---- 1669 ----
  const fin = h('section', 'fin'); fin.setAttribute('aria-label', beatEnd.headline);
  const call = h('a', 'fin-call'); call.href = `tel:${EMERGENCY}`; call.setAttribute('aria-label', UI.call);
  const digits = [...EMERGENCY].map((d) => { const s = h('span', '', d); s.dataset.d = d; return s; }); call.append(...digits);
  call.insertAdjacentHTML('beforeend', '<svg class="fin-ring" viewBox="0 0 90 120" aria-hidden="true"><path d="M12 22L34 4M26 58H62M12 94L34 114"/></svg>');
  const lines = h('div', 'fin-lines'); for (const l of beatEnd.lines) lines.append(h('p', '', l));
  const restart = h('button', 'fin-restart'); restart.type = 'button';
  restart.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 13C22 4 39 9 41 24C42 38 26 46 14 38C9 34 7 29 7 25M13 3V14H24"/></svg>'; restart.append(h('span', '', UI.restart));
  const { group: gname, title, titleTh } = ctx.content.meta;
  const who = h('p', 'fin-group'); who.append(h('b', '', gname), h('span', '', `${title} ${titleTh}`));
  const foot = h('div', 'fin-foot'); foot.append(restart, who);
  fin.append(h('h2', '', beatEnd.headline), call, lines, foot);
  layer.append(page, fin);

  // ---- behaviour ----
  let atList = false, shown = false, pending = null, timer = 0;         // pending: where a running smooth scroll will stop, so fast clicks add up
  const max = () => pane.scrollHeight - pane.clientHeight;
  const goal = () => pending ?? pane.scrollTop;
  const flip = (dir) => {
    pending = clamp(goal() + dir * pane.clientHeight * 0.8, 0, max());
    pane.scrollTo({ top: pending, behavior: ctx.scroll.state.reduced ? 'instant' : 'smooth' });
    clearTimeout(timer); timer = setTimeout(() => { pending = null; }, 700);
  };
  const paint = () => {
    const m = max(), y = pane.scrollTop, done = y >= m - 2, k = m > 0 ? pane.clientHeight / pane.scrollHeight : 1;
    box.classList.toggle('top', y < 4); box.classList.toggle('end', done);
    more.setAttribute('aria-label', done ? UI.next : UI.more);
    thumb.style.height = `${k * 100}%`; thumb.style.transform = `translateY(${m > 0 ? (y / m) * (1 / k - 1) * 100 : 0}%)`;
  };
  pane.addEventListener('scroll', paint, { passive: true });
  more.addEventListener('click', () => (goal() >= max() - 2 ? ctx.scroll.next() : flip(1)));
  restart.addEventListener('click', () => { restart.blur(); pane.scrollTop = 0; ctx.scroll.goTo(0); });
  // Clicker and keys: page through the list first, then hand over to the page at either end.
  addEventListener('keydown', (e) => {
    if (!atList || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === ' ' && e.target.closest?.('a,button')) return;
    const dir = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key];
    if (!dir || (dir > 0 ? goal() >= max() - 2 : goal() <= 2)) return;
    e.preventDefault(); flip(dir);
  }, true);

  return {
    resize: paint,
    update(f) {
      const d = f.reduced ? Math.round(f.k) - list : f.t - list, e = f.reduced ? Math.round(f.k) - end : f.t - end;
      atList = Math.abs(d) < 0.12;
      const a = Math.min(range(d, -0.5, -0.34), 1 - range(d, 0.32, 0.48)), b = range(e, -0.48, -0.32);
      page.style.visibility = a > 0 ? 'visible' : 'hidden'; page.style.opacity = a;
      page.style.setProperty('--in', (1 - smooth(range(d, -0.5, -0.2))).toFixed(3));
      page.classList.toggle('live', Math.abs(d) < 0.25);
      fin.style.visibility = b > 0 ? 'visible' : 'hidden'; fin.style.opacity = b;
      fin.classList.toggle('live', e > -0.25);
      if (b > 0) digits.forEach((s, i) => {                             // the four digits land one after another
        const k = range(e, -0.46 + i * 0.07, -0.24 + i * 0.07) - 1, p = 1 + 2.4 * k * k * k + 1.4 * k * k;
        s.style.transform = `translateY(${((1 - p) * 60).toFixed(1)}%) rotate(${((1 - p) * -14 + [-3, 2, -1.5, 3][i % 4]).toFixed(2)}deg)`; s.style.opacity = k > -0.98 ? 1 : 0;
      });
      if (shown !== a > 0) { shown = a > 0; paint(); }
      return false;
    },
  };
}
