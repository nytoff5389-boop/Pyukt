/* PayapD+ · วาดโจทย์และตัวเลือกเป็นรูป JPG หน้ากระดาษแบบเดียวกับคลัง A-Level
   ใช้: <q-jpg no="1"><div class="s">โจทย์</div><ol class="c"><li>ตัวเลือก</li></ol></q-jpg>
   เบราว์เซอร์จัดบรรทัดให้ก่อนบนกระดาษที่ซ่อนไว้ แล้ววาดตามตำแหน่งเดิมลง canvas เป็น JPG
   ถ้าวาดไม่สำเร็จ ข้อความเดิมจะแสดงแทน จึงทำข้อสอบต่อได้เสมอ */
(function(){
'use strict';
const SC=2, CACHE=new Map(), WAIT=new Map(), FF="Sarabun";
let fonts=null;
const ready=()=>fonts||(fonts=Promise.all(['400 21px ','700 21px ','italic 400 21px '].map(f=>document.fonts.load(f+FF,'กA')).concat(document.fonts.load('400 21px '+FF,'Δ₂⁺')))).catch(()=>{ fonts=null; });
const seg=window.Intl&&Intl.Segmenter?new Intl.Segmenter('th',{granularity:'grapheme'}):null;
const parts=t=>seg?[...seg.segment(t)].map(x=>[x.index,x.segment.length]):[...t.matchAll(/[\s\S][\u0300-\u036f\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]*/g)].map(m=>[m.index,m[0].length]);
const vis=c=>c&&c!=='transparent'&&!/, 0\)$/.test(c);

function drawText(c,node,o){
  const el=node.parentElement, cs=getComputedStyle(el), t=node.nodeValue; if(!t.trim()) return;
  c.font=`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; c.fillStyle=cs.color; c.textAlign='left'; c.textBaseline='alphabetic';
  const asc=c.measureText('ก').fontBoundingBoxAscent, r=document.createRange(); let run=null; const runs=[];
  for(const [i,n] of parts(t)){ if(/^[\n\r]+$/.test(t.substr(i,n))) { run=null; continue; }
    r.setStart(node,i); r.setEnd(node,i+n); const b=[...r.getClientRects()].pop(); if(!b||!b.height) continue;
    if(run&&Math.abs(b.top-run.y)<2&&b.left>=run.r-3){ run.t+=t.substr(i,n); run.r=Math.max(run.r,b.right); } else { if(!b.width&&/\s/.test(t[i])) continue; run={t:t.substr(i,n),x:b.left,y:b.top,r:b.right,h:b.height}; runs.push(run); } }
  let over=false; for(let p=el;p&&!p.matches('.qj-p');p=p.parentElement) if(/overline/.test(getComputedStyle(p).textDecorationLine)) over=true;
  for(const u of runs){ const s=u.t.replace(/[\t\n]/g,' '); c.fillText(s,u.x-o.left,u.y-o.top+asc); if(over){ const w=c.measureText(s.trimEnd()).width, z=parseFloat(cs.fontSize); c.fillRect(u.x-o.left,u.y-o.top+asc-z*.82,w,Math.max(1.2,z/16)); } }
}
function drawBox(c,el,o){
  const cs=getComputedStyle(el), b=el.getBoundingClientRect(); if(!b.width||!b.height) return; const x=b.left-o.left, y=b.top-o.top;
  if(vis(cs.backgroundColor)){ c.fillStyle=cs.backgroundColor; c.fillRect(x,y,b.width,b.height); }
  [['Top',x,y,b.width,0],['Bottom',x,y+b.height,b.width,1],['Left',x,y,0,0],['Right',x+b.width,y,0,1]].forEach(([k,X,Y,W,end])=>{ const w=parseFloat(cs['border'+k+'Width']); if(!w||cs['border'+k+'Style']==='none'||!vis(cs['border'+k+'Color'])) return; c.fillStyle=cs['border'+k+'Color']; if(W) c.fillRect(X,Y-(end?w:0),W,w); else c.fillRect(X-(end?w:0),Y,w,b.height); });
}
/* รูปวาดเส้น: เส้นเป็นภาพ ตัวอักษรวาดเองเพื่อให้ได้ฟอนต์ตรงกัน */
const PS=['fill','stroke','stroke-width','stroke-dasharray','stroke-linecap','stroke-linejoin','opacity','fill-opacity','stroke-opacity'];
async function drawSVG(c,svg,o){
  const b=svg.getBoundingClientRect(); if(!b.width||!b.height) return; const k=svg.cloneNode(true), A=[svg,...svg.querySelectorAll('*')], B=[k,...k.querySelectorAll('*')];
  A.forEach((a,i)=>{ const cs=getComputedStyle(a); PS.forEach(p=>B[i].style.setProperty(p,cs.getPropertyValue(p))); B[i].removeAttribute('class'); });
  k.querySelectorAll('text').forEach(t=>t.remove()); k.setAttribute('xmlns','http://www.w3.org/2000/svg'); k.setAttribute('width',b.width*SC); k.setAttribute('height',b.height*SC); k.style.width=k.style.height=k.style.maxWidth='';
  if(!k.getAttribute('viewBox')) k.setAttribute('viewBox',`0 0 ${b.width} ${b.height}`);
  const im=new Image(); im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(k));
  await new Promise((y,n)=>{ im.onload=y; im.onerror=()=>n(new Error('svg')); }); c.drawImage(im,b.left-o.left,b.top-o.top,b.width,b.height);
  svg.querySelectorAll('text').forEach(t=>{ const m=t.getScreenCTM(); if(!m) return; let at=0; const w=document.createTreeWalker(t,4); let n; while(n=w.nextNode()){ const s=n.nodeValue.replace(/\s+/g,' '); if(!s.trim()) continue; let p; try{ p=t.getStartPositionOfChar(at); }catch(e){ continue; }
      const cs=getComputedStyle(n.parentElement); c.save(); c.transform(m.a,m.b,m.c,m.d,m.e-o.left,m.f-o.top); c.font=`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; c.fillStyle=vis(cs.fill)&&cs.fill!=='none'?cs.fill:'#000'; c.textAlign='left'; c.fillText(s.trimStart(),p.x,p.y); c.restore(); at+=s.length; } });
}
/* เลขยกกำลังและตัวห้อยแบบ unicode ในฟอนต์มีขนาดไม่เท่ากัน เปลี่ยนเป็น sup/sub จริงให้เท่ากันทุกตัว */
const UP='⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻', DN='₀₁₂₃₄₅₆₇₈₉₊₋', PL='0123456789+−', RE=new RegExp('['+UP+']+|['+DN+']+','g');
function norm(p){ const L=[], w=document.createTreeWalker(p,4); let n; while(n=w.nextNode()) if(!n.parentElement.closest('svg,sup,sub')&&n.nodeValue.search(RE)>=0) L.push(n);
  L.forEach(n=>{ const f=document.createDocumentFragment(), s=n.nodeValue; let at=0; s.replace(RE,(m,i)=>{ f.append(s.slice(at,i)); const up=UP.includes(m[0]), e=document.createElement(up?'sup':'sub'); e.textContent=[...m].map(c=>PL[(up?UP:DN).indexOf(c)]).join(''); f.append(e); at=i+m.length; return m; }); f.append(s.slice(at)); n.replaceWith(f); }); }
async function make(html,no,w){
  await ready();
  const p=document.createElement('div'); p.className='qj-p'; p.lang='th'; p.setAttribute('aria-hidden','true'); p.style.width=w+'px'; p.innerHTML=(no?`<span class="n">${no}.</span>`:'')+`<div class="b">${html}</div>`;
  document.body.appendChild(p); norm(p);
  try{
    const o=p.getBoundingClientRect(), H=Math.ceil(o.height), cv=document.createElement('canvas'); cv.width=w*SC; cv.height=H*SC; const c=cv.getContext('2d'); c.scale(SC,SC); c.fillStyle='#fff'; c.fillRect(0,0,w,H);
    const walk=async n=>{ for(const x of n.childNodes){ if(x.nodeType===3) drawText(c,x,o); else if(x.nodeType===1){ if(x.localName==='svg') await drawSVG(c,x,o); else { drawBox(c,x,o); await walk(x); } } } };
    await walk(p); const u=cv.toDataURL('image/jpeg',.86); if(u.length<200) throw new Error('empty'); return {u,w,h:H};
  } finally { p.remove(); }
}
function get(html,no,w){ const k=w+'|'+no+'|'+html; if(!WAIT.has(k)) WAIT.set(k,make(html,no,w).then(r=>{ CACHE.set(k,r); if(CACHE.size>80) CACHE.delete(CACHE.keys().next().value); return r; }).finally(()=>WAIT.delete(k))); return WAIT.get(k); }
const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ io.unobserve(e.target); e.target.go(); } }),{rootMargin:'900px 0px'});

customElements.define('q-jpg',class extends HTMLElement{
  connectedCallback(){ if(this.src!=null) return; this.src=this.innerHTML; this.no=this.getAttribute('no')||''; const w=this.clientWidth||innerWidth; this.w=w<560?400:760;
    const hit=CACHE.get(this.w+'|'+this.no+'|'+this.src); if(hit) this.show(hit); else io.observe(this); }
  disconnectedCallback(){ io.unobserve(this); }
  go(){ get(this.src,this.no,this.w).then(r=>this.isConnected&&this.show(r)).catch(()=>this.classList.add('txt')); }
  show(r){ const alt=(this.no?'ข้อ '+this.no+' ':'')+[...this.querySelectorAll('.s,li')].map((x,i)=>(x.localName==='li'?([...x.parentNode.children].indexOf(x)+1)+') ':'')+(x.querySelector('.x')||x).textContent.replace(/\s+/g,' ').trim()).join(' ');
    const b=document.createElement('button'), im=new Image(); b.type='button'; b.className='qj-b'; im.src=r.u; im.width=r.w; im.height=r.h; im.alt=alt; b.append(im); b.title='แตะเพื่อขยาย'; b.onclick=()=>zoom(r.u,alt); this.replaceChildren(b); this.classList.add('done'); }
});
function zoom(u,alt){ let z=1; const back=document.activeElement, d=document.createElement('div'); d.className='bz qj-z'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-label','ขยายรูปโจทย์');
  d.innerHTML=`<div class="hd"><b>โจทย์</b><button class="ib" type="button" data-z="-1" aria-label="ย่อ">${ic('minus')}</button><button class="ib" type="button" data-z="1" aria-label="ขยาย">${ic('plus')}</button><button class="btn sec" type="button" data-x>ปิด</button></div><div class="sc"><img alt=""></div>`;
  const im=d.querySelector('img'), x=()=>{ d.remove(); removeEventListener('keydown',k,true); if(back&&back.isConnected) back.focus({preventScroll:true}); }, k=e=>{ e.stopPropagation(); if(e.key==='Escape') x(); };
  im.src=u; im.alt=alt; d.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; if(b.dataset.z){ z=Math.max(1,Math.min(3,z+.5*b.dataset.z)); im.style.width=z>1?z*100+'%':''; } else x(); };
  addEventListener('keydown',k,true); document.body.appendChild(d); d.querySelector('[data-x]').focus(); }
})();
