/* PayapD+ · ส่วนกลางของทุกหน้า: รายชื่อวิชา ส่วนหัว ส่วนท้าย ธีม และหน้าอ่านหนังสือ
   ข้อมูลวิชา บท และไฟล์ PDF อยู่ที่ SUBJ ที่เดียว เพิ่มบทใหม่แก้ตรงนี้ */
(function(){
'use strict';
const ROOT=new URL('../',document.currentScript.src).href, APP=document.documentElement.dataset.app||'home', HOME=APP==='home';
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const u=h=>HOME||/^https?:/.test(h)?h:new URL(h,ROOT).href;
const $=(s,r)=>(r||document).querySelector(s);

const AN=(i,t,en,p,f,mb,fn)=>({id:i,t,en,read:'anatomy/?tab=book&page='+p,exam:'anatomy/?tab=learn&ch='+i,pdf:{f:'anatomy/pdf/'+f+'.pdf',mb,n:'กายวิภาคศาสตร์ '+fn,name:'Anatomy-BI112-'+f+'.pdf'}});
const CA=(i,t,en,p,mb)=>({id:i,t,en,read:'calc/?tab=book&page='+p,exam:'calc/?tab=quiz&ch='+i,pdf:{f:'calc/pdf/ch'+i+'.pdf',mb,n:'คำนวณเภสัชกรรม บทที่ '+i+' '+t,name:'calc-PHT111-ch'+i+'.pdf'}});
const CH=(i,t,en,mb)=>({id:i,t,en,read:'#/pages/chem'+(i>1?i:''),exam:'#/exams/'+i,pdf:{f:'chem/pdf/ch'+i+'.pdf',mb,n:'เคมีฟิสิกส์ บทที่ '+i+' '+t,name:'PHB102-Physical-Chemistry-ch'+i+'.pdf'}});
const BI=(i,t,en,mb)=>({id:i,t,en,read:'bio/#/book/'+i,exam:'bio/#/exam/'+i,pdf:{f:'bio/pdf/ch'+i+'.pdf',mb,n:'ชีวเคมี บทที่ '+i+' '+t,name:'Biochem-PHB104-ch'+i+'.pdf'}});
const SUBJ={
 anatomy:{id:'anatomy',code:'BI112',th:'กายวิภาคศาสตร์',en:'Human Anatomy',img:'ui/img/b-an4.jpg',pages:135,
  desc:'โครงสร้างร่างกายมนุษย์ ตั้งแต่เนื้อเยื่อ กระดูก กล้ามเนื้อ ระบบประสาท จนถึงอวัยวะรับความรู้สึก',
  ch:[AN(1,'บทนำกายวิภาคศาสตร์','Introduction to Human Anatomy',3,'ch1-2',6.3,'บทที่ 1 และ 2'),AN(2,'เนื้อเยื่อและระบบปกคลุมร่างกาย','Tissues and Integumentary System',13,'ch1-2',6.3,'บทที่ 1 และ 2'),AN(3,'ระบบกระดูกโครงร่าง','The Skeletal System',35,'ch3',6.4,'บทที่ 3'),AN(4,'ระบบกล้ามเนื้อ','The Muscular System',67,'ch4',5.3,'บทที่ 4'),AN(5,'ระบบประสาท I','The Nervous System I',93,'ch5-6',6.1,'บทที่ 5 และ 6'),AN(6,'ระบบประสาท II','The Nervous System II',110,'ch5-6',6.1,'บทที่ 5 และ 6'),AN(7,'อวัยวะรับความรู้สึกพิเศษ','The Special Sense Organs',123,'ch7',3.3,'บทที่ 7')],
  more:[['การ์ดทบทวน','สรุปสั้นทีละเรื่อง ครบ 7 บท','anatomy/?tab=cards'],['กายวิภาค 3 มิติ','หมุนดูกระดูก กล้ามเนื้อ ผิวหนัง และท่าทาง','hn-1xvuc/'],['ข้อที่เคยตอบผิด','ทบทวนข้อที่ผิดพร้อมเฉลย','anatomy/?tab=me']]},
 calc:{id:'calc',code:'PHT111',th:'การคำนวณทางเภสัชกรรม',en:'Pharmaceutical Calculations',img:'ui/img/b-calc1.jpg',pages:80,
  desc:'เลขโรมัน เลขนัยสำคัญ มาตรชั่งตวง วิธีแบ่งส่วน และการอ่านใบสั่งยา พร้อมวิธีทำทีละขั้น',
  ch:[CA(1,'เลขโรมันและเลขนัยสำคัญ','Roman numerals and Significant figures',1,2.0),CA(2,'มาตรชั่งและตวงทางเภสัชกรรม','Weights and Measures',17,3.5),CA(3,'วิธีแบ่งส่วน Aliquot method','Aliquot Method',35,4.7),CA(4,'ใบสั่งยาและฉลากยา','Prescription and Labeling',55,5.2)],
  tps:{1:['r2a','a2r','rcalc','sfcount','record','round','sfcalc','concept'],2:['met','apo','avo','hh','drop','xs','word','con2','wpA','wpB','wpC','wpD'],3:['sr','fac','dil','alq','vol','con3'],4:['abb4','sig4','rxp4','qty4','lab4','con4']},
  more:[['โจทย์ปัญหา 500 ข้อ','ข้อเขียนเติมคำตอบ เรื่องยาน้ำ ช้อนชา grains และหลอดหยด','calc/?tab=quiz&ch=9'],['สรุปกฎก่อนสอบ บทที่ 1','กฎเลขโรมันและเลขนัยสำคัญที่ต้องจำ','calc/?tab=prime']]},
 chem:{id:'chem',code:'PHB102',th:'เคมีฟิสิกส์',en:'Physical Chemistry',img:'ui/img/b-chem1.jpg',pages:104,
  desc:'ปริมาณสารสัมพันธ์ สารเชิงซ้อน จลนศาสตร์ สมดุลเคมี สมดุลวัฏภาค และไฟฟ้าเคมี',
  ch:[CH(1,'ปริมาณสารสัมพันธ์','Stoichiometry',3.3),CH(2,'สารประกอบเชิงซ้อน','Complex Compounds',2.4),CH(3,'จลนศาสตร์เคมี','Chemical Kinetics',2.7),CH(4,'สมดุลเคมี','Chemical Equilibrium',2.1),CH(5,'สมดุลวัฏภาค','Phase Equilibrium',2.0),CH(6,'ไฟฟ้าเคมี','Electrochemistry',2.3)],
  more:[['แบบฝึกหัดบทที่ 1 ถึง 6','ใบงาน 27 หน้า อ่านบนเว็บหรือดาวน์โหลด PDF','#/pages/ws'],['สรุปย่อแบบข้อความ บทที่ 1','ปรับขนาดตัวอักษรได้ อ่านบนมือถือสะดวก','#/read/chem/intro'],['สอบจำลอง และข้อที่เคยตอบผิด','ชุดรวมหลายบทและชุดทบทวน','#/exams/1']],
  ws:{f:'chem/pdf/ws1-6.pdf',mb:.5,n:'แบบฝึกหัดเคมีฟิสิกส์ บทที่ 1 ถึง 6',name:'PHB102-Worksheet-ch1-6.pdf'}},
 bio:{id:'bio',code:'PHB104',th:'ชีวเคมี',en:'Biochemistry',img:'ui/img/b-bio2.jpg',pages:49,
  desc:'เคมีและหน้าที่ทางชีวภาพของคาร์โบไฮเดรตและลิพิดส์ พร้อมโจทย์โครงสร้างกรดไขมัน',
  ch:[BI(1,'คาร์โบไฮเดรต','Carbohydrates',4.1),BI(2,'ลิพิดส์','Lipids',6.1)],
  tps:{1:['c_role','c_mono','c_iso','c_der','c_oligo','c_poly','c_cplx']},
  more:[['โจทย์โครงสร้างกรดไขมัน','นับคาร์บอน พันธะคู่ และเรียกชื่อแบบ Delta Omega และ n','bio/#/exam/2'],['สอบจำลองรวม 2 บท','40 ข้อ จับเวลา เฉลยเมื่อส่ง','bio/#/exam']]}
};
const ORDER=['anatomy','calc','chem','bio'];

/* ---------- ธีม ---------- */
const themeNow=()=>document.documentElement.dataset.theme==='dark'?'dark':'light';
function setTheme(t){ document.documentElement.dataset.theme=t; try{localStorage.setItem('payap.theme',t);}catch(e){}
  const m=$('meta[name="theme-color"]'); if(m) m.content=t==='dark'?'#0F1822':'#FFFFFF';
  document.querySelectorAll('[data-theme-btn]').forEach(b=>{ if(b.classList.contains('ib')) b.innerHTML=ic(t==='dark'?'sun':'moon'); else b.textContent=t==='dark'?'ใช้พื้นสว่าง':'ใช้พื้นมืด'; b.setAttribute('aria-label',t==='dark'?'เปลี่ยนเป็นพื้นสว่าง':'เปลี่ยนเป็นพื้นมืด'); });
  if(PX.onTheme) PX.onTheme(t); }
document.addEventListener('click',e=>{ if(e.target.closest('[data-theme-btn]')) setTheme(themeNow()==='dark'?'light':'dark'); });

/* ---------- ส่วนหัวและส่วนท้าย ---------- */
const LOGO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21V7"/><path d="m16 12 2 2 4-4"/><path d="M22 6V4a1 1 0 0 0-1-1h-5a4 4 0 0 0-4 4 4 4 0 0 0-4-4H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6a1 1 0 0 0 1-1v-1.3"/></svg>';
const BRAND=`<a class="brand" href="${u('#/')}" aria-label="PayapD+ หน้าแรก">${LOGO}<span>Payap<i>D+</i></span></a>`;
const NAV=[['subjects','วิชาเรียน','#/'],['exams','ข้อสอบ','#/exams'],['progress','ผลการเรียน','#/progress']];
function mount(active){
  const h=document.createElement('header'); h.className='sh';
  h.innerHTML=`<a class="skip" href="#main">ข้ามไปที่เนื้อหา</a><div class="wrap in">${BRAND}
   <nav aria-label="เมนูหลัก">${NAV.map(n=>`<a href="${u(n[2])}" data-n="${n[0]}">${n[1]}</a>`).join('')}</nav>
   <div class="tl"><form class="sf-q" role="search"><input type="search" name="q" aria-label="ค้นหาบทเรียนและข้อสอบ" placeholder="ค้นหาบทเรียน ข้อสอบ" autocomplete="off"><button class="ib" aria-label="ค้นหา">${ic('search')}</button></form><a class="ib sic" href="${u('#/search')}" aria-label="ค้นหา">${ic('search')}</a><button class="ib" type="button" data-theme-btn></button></div></div>`;
  document.body.insertBefore(h,document.body.firstChild);
  $('.sf-q',h).onsubmit=e=>{ e.preventDefault(); const q=e.target.q.value.trim(); location.href=u('#/search'+(q?'/'+encodeURIComponent(q):'')); };
  $('.skip',h).onclick=e=>{ e.preventDefault(); const m=$('#main')||$('main'); if(m){ m.tabIndex=-1; m.focus(); } };
  const f=document.createElement('footer'); f.className='sf';
  f.innerHTML=`<div class="wrap"><div>${BRAND}<p>เว็บทบทวนบทเรียนที่จัดทำเพื่อการศึกษา ไม่ใช่เว็บทางการของมหาวิทยาลัยใด ผลการเรียนเก็บในเครื่องของคุณเท่านั้น</p></div>
   <nav aria-label="วิชา"><b>วิชาเรียน</b>${ORDER.map(k=>`<a href="${u('#/subject/'+k)}">${SUBJ[k].th}</a>`).join('')}<a href="${u('alevel/')}">A-Level</a></nav>
   <nav aria-label="ลิงก์อื่น"><b>อื่น ๆ</b><a href="${u('#/pdf')}">ดาวน์โหลด PDF</a><a href="${u('hn-1xvuc/')}">กายวิภาค 3 มิติ</a><a href="${u('#/news')}">ข่าวและการแจ้งเตือน</a><a href="${u('#/credits')}">ที่มาของภาพ</a><button type="button" data-theme-btn></button></nav></div>`;
  const s=document.querySelector('body>script'); if(s&&s.previousElementSibling) document.body.insertBefore(f,s); else document.body.appendChild(f);
  setActive(active); setTheme(themeNow());
}
function setActive(a){ document.querySelectorAll('.sh nav a').forEach(x=>{ if(x.dataset.n===a) x.setAttribute('aria-current','page'); else x.removeAttribute('aria-current'); }); }
/* แถบชื่อหน้า: crumbs [[ชื่อ,ลิงก์]] */
function band(o){ const c=o.crumbs||[];
  return `<div class="band"><div class="wrap">${c.length?`<nav class="crumbs" aria-label="ตำแหน่งในเว็บ">${c.map(x=>`<a href="${u(x[1])}">${esc(x[0])}</a><span aria-hidden="true">/</span>`).join('')}<span aria-current="page">${esc(o.here||o.title)}</span></nav>`:''}<h1>${esc(o.title)}</h1>${o.sub?`<p>${esc(o.sub)}</p>`:''}</div></div>${o.tabs?tabs(o.tabs,o.cur):''}`; }
const tabs=(t,cur)=>`<nav class="snav" aria-label="เมนูในวิชานี้"><div class="wrap">${t.map(x=>x[2]?`<a href="${u(x[2])}" ${cur===x[0]?'aria-current="page"':''}>${esc(x[1])}</a>`:`<button type="button" data-tab="${x[0]}" ${cur===x[0]?'aria-current="page"':''}>${esc(x[1])}</button>`).join('')}</div></nav>`;
const crumbs=k=>[['วิชาเรียน','#/'],[SUBJ[k].th,'#/subject/'+k]];

/* ---------- หน้าอ่านหนังสือ ใช้ร่วมกันทุกวิชา ----------
   o={title,n,src(p),w,h,start,toc:[[ชื่อ,หน้า]],back:[ชื่อ,ลิงก์],pdf,exam:{t,attr},onPage(p)} */
let Z=1; try{ Z=+localStorage.getItem('payap.zoom')||1; }catch(e){}
function reader(el,o){
  const st=Math.max(1,Math.min(o.n,o.start||1));
  el.innerHTML=`<h1 class="vh">${esc(o.title)}</h1><div class="rb"><div class="r">
    <a class="btn sec" href="${o.back}">กลับ</a><div class="tt"><b>${esc(o.title)}</b><small class="num" data-pn>หน้า ${st} จาก ${o.n}</small></div>
    <select class="sel" aria-label="ไปที่หัวข้อ">${o.toc.map((t,i)=>`<option value="${i}">${esc(t[0])}</option>`).join('')}</select>
    <button class="ib" type="button" data-z="-1" aria-label="ย่อหน้า">${ic('minus')}</button><button class="ib" type="button" data-z="1" aria-label="ขยายหน้า">${ic('plus')}</button>
    <button class="btn" type="button" data-pxdl="${esc(o.pdf||'')}">PDF</button></div></div>
   <div class="rbk"><div class="pgs">${Array.from({length:o.n},(_,i)=>`<figure data-p="${i+1}"><img ${Math.abs(i+1-st)<2?'src':'data-src'}="${o.src(i+1)}" alt="${esc(o.title)} หน้า ${i+1}" decoding="async" width="${o.w}" height="${o.h}"><figcaption>หน้า ${i+1}</figcaption></figure>`).join('')}</div></div>
   ${o.exam?`<div class="rend"><p>อ่านจบแล้ว ลองทำข้อสอบเพื่อทบทวน</p><div class="bts"><button class="btn lg" type="button" data-rex>${esc(o.exam.t)}</button></div></div>`:''}`;
  const pgs=$('.pgs',el), figs=[...pgs.children], bar=$('.rb',el), sel=$('.sel',el), lab=$('[data-pn]',el); let cur=st, tk=0, dead=false;
  const load=f=>{ const im=f.firstElementChild; if(im&&im.dataset.src){ im.src=im.dataset.src; delete im.dataset.src; } };
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting) load(e.target); }),{rootMargin:'1400px 0px'}); figs.forEach(f=>io.observe(f));
  const jump=p=>{ const f=figs[p-1]; if(f) scrollTo(0,Math.max(0,f.getBoundingClientRect().top+scrollY-bar.offsetHeight-8)); };
  const tocAt=p=>{ let k=0; o.toc.forEach((t,i)=>{ if(t[1]<=p) k=i; }); return k; };
  const spy=()=>{ tk=0; if(dead) return; let c=1; const m=innerHeight*.4; for(let i=0;i<figs.length;i++){ if(figs[i].getBoundingClientRect().top<m) c=i+1; else break; }
    lab.textContent='หน้า '+c+' จาก '+o.n; sel.value=tocAt(c); if(c!==cur||!spy.on){ spy.on=1; cur=c; o.onPage&&o.onPage(c); } };
  const on=()=>{ if(!tk) tk=setTimeout(spy,140); };
  const zoom=d=>{ const S=[.6,.8,1,1.3,1.6,2,2.6]; let i=S.indexOf(Z); if(i<0) i=2; Z=S[Math.max(0,Math.min(S.length-1,i+d))]; try{localStorage.setItem('payap.zoom',Z);}catch(e){} const p=cur; pgs.style.setProperty('--z',Z); jump(p); };
  pgs.style.setProperty('--z',Z); sel.value=tocAt(st);
  el.onclick=e=>{ const z=e.target.closest('[data-z]'); if(z) zoom(+z.dataset.z); else if(e.target.closest('[data-rex]')) o.exam.go(); };
  sel.onchange=()=>{ jump(o.toc[+sel.value][1]); };
  addEventListener('scroll',on,{passive:true});
  if(st>1){ jump(st); requestAnimationFrame(()=>jump(st)); setTimeout(()=>{ if(!dead&&cur===st) jump(st); },200); } else scrollTo(0,0);
  const t0=setTimeout(spy,500);
  return {jump,destroy(){ dead=true; io.disconnect(); el.onclick=null; removeEventListener('scroll',on); clearTimeout(tk); clearTimeout(t0); }};
}
/* เปิดหน้าสมุดหน้าเดียวซ้อนบนข้อสอบ */
function page(o){ let p=o.p, z=1; const d=document.createElement('div'); d.className='bz'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-label','หน้าสมุด');
  d.innerHTML=`<div class="hd"><b class="num"></b><button class="ib" data-z="-1" aria-label="ย่อ">${ic('minus')}</button><button class="ib" data-z="1" aria-label="ขยาย">${ic('plus')}</button><button class="btn sec" data-x>ปิด</button></div><div class="sc"><img alt=""></div><div class="ft"><button class="btn sec" data-d="-1">หน้าก่อน</button><button class="btn sec" data-d="1">หน้าถัดไป</button></div>`;
  const im=$('img',d), draw=()=>{ im.src=o.src(p); im.alt='หน้า '+p; $('b',d).textContent='หน้า '+p+' จาก '+o.n; $('[data-d="-1"]',d).disabled=p<=1; $('[data-d="1"]',d).disabled=p>=o.n; $('.sc',d).scrollTop=0; };
  const close=()=>{ d.remove(); removeEventListener('keydown',kh,true); o.onClose&&o.onClose(); };
  const kh=e=>{ e.stopPropagation(); if(e.key==='Escape') close(); else if(e.key==='ArrowRight'&&p<o.n){p++;draw();} else if(e.key==='ArrowLeft'&&p>1){p--;draw();} };
  d.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; if(b.dataset.d){ p+=+b.dataset.d; draw(); } else if(b.dataset.z){ z=Math.max(1,Math.min(3,z+.5*b.dataset.z)); im.style.width=z>1?z*100+'%':''; } else close(); };
  addEventListener('keydown',kh,true); document.body.appendChild(d); draw(); $('[data-x]',d).focus(); }

function toast(t){ document.querySelectorAll('.toast').forEach(x=>x.remove()); const d=document.createElement('div'); d.className='toast'; d.setAttribute('role','status'); d.textContent=t; document.body.appendChild(d); setTimeout(()=>d.remove(),2600); }
function confirmDlg(title,msg,yes,cb,cls){ const d=document.createElement('div'); d.className='dlg'; const back=document.activeElement;
  d.innerHTML=`<div class="bx" role="alertdialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}</h2><p>${esc(msg)}</p><div class="bts"><button class="btn sec" data-n>ยกเลิก</button><button class="btn ${cls||''}" data-y>${esc(yes)}</button></div></div>`;
  const x=()=>{ d.remove(); removeEventListener('keydown',k,true); if(back&&back.isConnected) back.focus(); }, k=e=>{ if(e.key==='Escape'){ e.stopPropagation(); x(); } };
  d.onclick=e=>{ if(e.target===d||e.target.closest('[data-n]')) x(); else if(e.target.closest('[data-y]')){ x(); cb(); } }; addEventListener('keydown',k,true); document.body.appendChild(d); $('[data-n]',d).focus(); }
const LV=[['mix','คละระดับ'],['easy','ง่าย'],['mid','ปานกลาง'],['hard','ยาก']];
const seg=(label,items,cur,attr)=>`<fieldset class="fs"><legend>${esc(label)}</legend><div class="seg">${items.map(x=>`<button type="button" ${attr}="${x[0]}" aria-pressed="${String(cur)===String(x[0])}">${esc(x[1])}</button>`).join('')}</div></fieldset>`;

/* ---------- ข้อสอบปรนัยและผลสอบ ใช้ร่วมกันใน เคมีฟิสิกส์ และ Biochem ----------
   f={tx(ข้อความ),opt(q,k),topic(q),lv(q),exp(q),fig(q)} */
const pct=(a,b)=>b?Math.round(a/b*100):0, p2=n=>String(n).padStart(2,'0'), clock=s=>p2(Math.floor(s/60))+':'+p2(Math.floor(s%60));
/* โจทย์ + ตัวเลือก เป็นรูปเดียว (ui/qjpg.js) */
const paper=(q,no,f)=>`<q-jpg no="${no||''}"><div class="s">${f.body?f.body(q):`<p class="l">${f.tx(q.stem)}</p>${q.fig?`<div class="fg">${q.fig}</div>`:''}`}</div>${q.opts?`<ol class="c">${q.opts.map((o,k)=>`<li><span class="k">${k+1}.</span><span class="x">${q.optFig?q.optFig[k]:f.opt(q,k)}</span></li>`).join('')}</ol>`:''}</q-jpg>`;
const ansNo=(q,k,f)=>'ข้อ '+(k+1)+': '+(q.optFig?f.tx(q.opts[k]):f.opt(q,k));
function quiz(Q,f){ const n=Q.qs.length, q=Q.qs[Q.i], inst=Q.mode==='instant', lock=inst&&q.pick!=null, done=Q.qs.filter(x=>x.pick!=null).length, last=!Q.inf&&Q.i===n-1, ok=Q.qs.filter(x=>x.pick!=null&&x.pick===x.ans).length;
  const cls=k=>lock?(k===q.ans?'ok':k===q.pick?'no':''):(k===q.pick?'sel':'');
  const mk=k=>!lock?'':k===q.ans?ic('check')+'ถูก':k===q.pick?ic('x')+'ผิด':'';
  return `<main id="main" class="qz"><h1 class="vh">${esc(Q.title)}</h1><div class="hd"><div class="r"><button class="btn sec" type="button" data-act="${inst?'submit':'exit'}">${inst?'จบและดูผล':'ออก'}</button>
     <div class="ct"><b class="num">ข้อ ${Q.i+1}${Q.inf?'':' จาก '+n}</b><small>${esc(Q.title)}</small></div>
     ${inst?`<span class="tm num" aria-label="ตอบถูก ${ok} จาก ${done} ข้อ">ถูก ${ok}/${done}</span>`:`<span class="tm num" id="tm" aria-label="เวลาที่ใช้">${clock(Q.el)}</span>`}</div>
     ${Q.inf?'':`<div class="pb"><i style="width:${pct(done,n)}%"></i></div>`}</div>
   <div class="bd"><p class="qmeta">${esc(f.topic(q))} ระดับ${esc(f.lv(q))}</p>
     ${paper(q,Q.i+1,f)}
     ${f.input&&f.input(q,lock)||`<div class="opts nm" role="group" aria-label="เลือกคำตอบ">${q.opts.map((o,k)=>`<button type="button" class="opt ${cls(k)}" aria-pressed="${k===q.pick}" data-act="pick" data-v="${k}" ${lock?'disabled':''}>${k+1}<span class="mk">${mk(k)}</span></button>`).join('')}</div>`}
     ${lock?`<section class="exp pp ${q.pick===q.ans?'good':'bad'}" aria-live="polite"><h3>${q.pick===q.ans?'ถูกต้อง':'ยังไม่ถูก คำตอบคือ '+(q.opts?ansNo(q,q.ans,f):f.key(q))}</h3>${f.exp(q)}</section>`:''}
     ${inst?'':`<details class="more"><summary>ดูทุกข้อ ตอบแล้ว ${done} จาก ${n}</summary><div><div class="qg">${Q.qs.map((x,i)=>`<button type="button" data-act="jump" data-v="${i}" class="${x.pick!=null?'d':''} ${x.flag?'f':''}" ${i===Q.i?'aria-current="true"':''} aria-label="ข้อ ${i+1}${x.pick!=null?' ตอบแล้ว':' ยังไม่ตอบ'}${x.flag?' ติดธง':''}">${i+1}</button>`).join('')}</div><div class="bts"><button class="btn sec" type="button" data-act="flag" aria-pressed="${!!q.flag}">${q.flag?'เอาธงข้อนี้ออก':'ติดธงข้อนี้ไว้ดูอีกที'}</button><button class="btn" type="button" data-act="submit">ส่งข้อสอบ</button></div></div></details>`}</div>
   <div class="ft"><div class="r"><button class="btn sec" type="button" data-act="prev" ${Q.i?'':'disabled'}>ก่อนหน้า</button><span class="sp"></span><button class="btn go" type="button" data-act="${last?'submit':'next'}">${last?(inst?'จบและดูผล':'ส่งข้อสอบ'):inst&&!lock?'ข้ามข้อนี้':'ข้อต่อไป'}</button></div></div></main>`; }
const when=t=>new Date(t).toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'2-digit',hour:'2-digit',minute:'2-digit'});
const scoreHTML=(R,extra)=>`<div class="score"><div class="big num" aria-label="ได้ ${pct(R.ok,R.n)} เปอร์เซ็นต์">${pct(R.ok,R.n)}<small>%</small></div><dl class="kv"><div><dt>ตอบถูก</dt><dd class="num">${R.ok} จาก ${R.n} ข้อ</dd></div>${extra||''}</dl></div>`;
/* items: [{q,i}] ที่กรองแล้ว rv(q,no) คืน HTML หนึ่งข้อ */
function result(R,f,RF){ const by={}; R.qs.forEach(q=>{ const t=f.topic(q), b=by[t]||(by[t]=[0,0]); b[0]++; if(q.pick===q.ans) b[1]++; });
  const bad=R.qs.filter(q=>q.pick!==q.ans).length, fl=R.qs.filter(q=>q.flag).length, L=R.qs.map((q,i)=>[q,i]).filter(([q])=>RF==='all'||(RF==='bad'&&q.pick!==q.ans)||(RF==='flag'&&q.flag));
  return scoreHTML(R,`<div><dt>เวลาที่ใช้</dt><dd class="num">${clock(R.el||0)} นาที</dd></div><div><dt>ทำเมื่อ</dt><dd>${when(R.d)}</dd></div>`)+
   `<div class="bts">${bad?`<button class="btn" type="button" data-act="start" data-v="wrong">ทำข้อที่ผิดอีกครั้ง</button>`:''}<a class="btn ${bad?'sec':''}" href="${f.back}">เลือกชุดอื่น</a><a class="btn sec" href="${u('#/progress')}">ดูผลการเรียน</a></div>
   <section class="sec"><h2>คะแนนแยกตามหัวข้อ</h2><div class="tw"><table class="t"><thead><tr><th>หัวข้อ</th><th class="r">ถูก</th><th class="r">ทำ</th><th class="r">คิดเป็น</th></tr></thead><tbody>${Object.keys(by).map(t=>`<tr><td>${esc(t)}</td><td class="r num">${by[t][1]}</td><td class="r num">${by[t][0]}</td><td class="r num">${pct(by[t][1],by[t][0])}%</td></tr>`).join('')}</tbody></table></div></section>
   <section class="sec"><h2>เฉลยรายข้อ</h2><div class="seg" style="margin-top:12px">${[['all','ทั้งหมด '+R.n],['bad','ข้อที่ผิด '+bad]].concat(fl?[['flag','ติดธง '+fl]]:[]).map(x=>`<button type="button" data-act="rf" data-v="${x[0]}" aria-pressed="${RF===x[0]}">${x[1]}</button>`).join('')}</div>
   ${L.length?L.map(([q,i])=>review(q,i+1,f)).join(''):'<p class="empty">ไม่มีข้อในกลุ่มนี้</p>'}</section>`; }
function review(q,no,f,o){ o=o||{}; const ok=q.pick===q.ans;
  return `<article class="rv"><div class="top">${no?`<span class="num">ข้อ ${no}</span>`:''}<span>${esc(f.topic(q))}</span>${o.saved?'':`<span class="tag ${ok?'ok':'no'}">${ic(ok?'check':'x')}${ok?'ถูก':q.pick==null?'ไม่ได้ตอบ':'ผิด'}</span>`}${q.flag?'<span class="tag wn">ติดธง</span>':''}<span class="sp"></span>${f.mark?f.mark(q):''}</div>
    ${paper(q,no,f)}<div class="ans">${o.saved||ok?'':`<div class="no"><small>คำตอบของคุณ</small>${q.pick==null?'ไม่ได้ตอบ':q.opts?ansNo(q,q.pick,f):f.opt(q,q.pick)}</div>`}<div class="ok"><small>คำตอบที่ถูก</small>${q.opts?ansNo(q,q.ans,f):f.opt(q,q.ans)}</div></div>
    <details><summary>ดูวิธีทำ</summary><div class="exp pp" style="margin-top:0">${f.exp(q)}</div></details></article>`; }
/* ปุ่มลัดบนแป้นพิมพ์ตอนทำข้อสอบ: 1 ถึง 5 หรือ A ถึง E ลูกศรซ้ายขวา */
function quizKeys(e,Q){ if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('.dlg,#pk-bd,#px-dl')) return; const k=e.key.toLowerCase(), n=k.length!==1?-1:'12345'.indexOf(k)>=0?'12345'.indexOf(k):'abcde'.indexOf(k);
  const c=s=>{ const x=$(s); if(x&&!x.disabled) x.click(); };
  if(n>=0) c(`[data-act="pick"][data-v="${n}"]`); else if(e.key==='ArrowRight') c('.ft [data-act="next"]'); else if(e.key==='ArrowLeft') c('.ft [data-act="prev"]'); }

/* จำหน้าที่เปิดล่าสุดไว้ให้ปุ่ม "ทำต่อ" ในหน้าแรก (เก็บใน payap.v1 เหมือนเดิม) */
function last(id,mode,href,label){ try{ const m=JSON.parse(localStorage.getItem('payap.v1'))||{}; m.last={k:'app',id,mode,href,t:label}; day(m,0); localStorage.setItem('payap.v1',JSON.stringify(m)); }catch(e){} }
function day(m,n){ const d=new Date(), t=d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()); m.act=m.act||[]; if(!m.act.includes(t)) m.act.push(t); if(n){ m.days=m.days||{}; m.days[t]=(m.days[t]||0)+n; } }
/* กดย้อนกลับแล้วเบราว์เซอร์เอาหน้าเก่าจากความจำมาแสดง ให้โหลดใหม่เพื่อให้ผลล่าสุดขึ้นครบ */
addEventListener('pageshow',e=>{ if(e.persisted) location.reload(); });

/* ---------- หน้าเลือกข้อสอบของหนึ่งบท ใช้รูปแบบเดียวกันทุกวิชา ----------
   o={k,ch,chapters:[[ไอดี,ป้าย,แอตทริบิวต์]],title,sub,lv,go,goT,topics:[{v,n,d,st}],sets,more:[{v,act,t,d,off}]} */
const stT=(all,ok)=>all?'ถูก '+pct(ok,all)+'% จาก '+all+' ข้อ':'ยังไม่ได้ทำ';
const pickRow=x=>`<button class="rl" type="button" data-act="${x.act||'start'}" data-v="${esc(x.v||'')}" ${x.off?'disabled':''}><span class="g"><b>${esc(x.n||x.t)}</b>${x.d?`<small>${esc(x.d)}</small>`:''}</span>${x.st?`<span class="v num">${x.st}</span>`:''}${ic('chevron_right')}</button>`;
function exam(o){
  return `<main id="main" class="wrap pg"><section class="sec"><h2>เลือกบท</h2><div class="seg" style="margin-top:12px">${o.chapters.map(c=>`<${c[2].startsWith('href')?'a':'button type="button"'} ${c[2]} ${String(c[0])===String(o.ch)?'aria-current="true"':''}>${esc(c[1])}</${c[2].startsWith('href')?'a':'button'}>`).join('')}</div></section>
   <section class="sec"><h2>${esc(o.title)}</h2>${o.sub?`<p>${esc(o.sub)}</p>`:''}${o.lv?seg('ระดับความยาก',LV,o.lv,'data-act="lv" data-v'):''}${o.opt||''}
    ${o.go?`<div class="bts"><button class="btn lg" type="button" data-act="start" data-v="${esc(o.go)}">${esc(o.goT||'เริ่มทำข้อสอบทั้งบท')}</button></div>`:''}</section>
   ${o.sets||''}
   ${o.topics&&o.topics.length?`<section class="sec"><h2>หรือเลือกทำทีละหัวข้อ</h2><div class="rows">${o.topics.map(pickRow).join('')}</div></section>`:''}
   ${o.after||''}
   ${o.more&&o.more.length?`<section class="sec"><h2>ชุดข้อสอบอื่นของวิชานี้</h2><div class="rows">${o.more.map(pickRow).join('')}</div></section>`:''}</main>`; }

/* ตอบแล้วเลื่อนให้เห็นเฉลย และย้ายโฟกัสไปปุ่มข้อต่อไป */
function showExp(){ const x=$('.exp'), f=$('.qz .ft'), n=$('.ft .go'); if(n) n.focus({preventScroll:true}); if(x&&f){ const o=x.getBoundingClientRect().top+90-f.getBoundingClientRect().top; if(o>0) scrollBy({top:o}); } }

/* ---------- ตัวคุมหน้าทำข้อสอบของกายวิภาคและคำนวณ ----------
   o={key,el,f,page(),more(Q),record(q),done(Q,R),after(q)} หน้าปกติอยู่ที่ ?tab= ส่วนทำข้อสอบอยู่ที่ #quiz และผลอยู่ที่ #result */
function player(o){
  let Q=null, R=null, RF='all', keep=false, t0=0; const wrap=()=>{ const e=$(o.el); return e; };
  try{ const z=JSON.parse(sessionStorage.getItem(o.key))||{}; Q=z.Q||null; R=z.R||null; }catch(e){}
  const store=()=>{ try{ sessionStorage.setItem(o.key,JSON.stringify({Q,R})); }catch(e){} };
  const home=()=>{ history.replaceState(null,'',location.pathname+location.search); draw(); };
  function draw(){ const h=location.hash, v=wrap(), k=keep; keep=false; document.body.classList.toggle('focus',h==='#quiz'&&!!Q||o.focus&&h!=='#result');
    if(h==='#quiz'){ if(!Q) return home(); document.title='ทำข้อสอบ '+o.name+' | PayapD+'; v.innerHTML=quiz(Q,o.f); if(!k) scrollTo(0,0); o.after&&o.after(Q.qs[Q.i]); }
    else if(h==='#result'){ if(!R) return home(); document.title='ผลสอบ '+o.name+' | PayapD+'; v.innerHTML=band({crumbs:o.crumbs,here:'ผลสอบ',title:'ผลสอบ',sub:R.title})+`<main id="main" class="wrap pg">${result(R,o.f,RF)}</main>`; if(!k) scrollTo(0,0); }
    else { v.innerHTML=''; if(!o.focus) scrollTo(0,0); o.page(v); } }
  function begin(q){ Q=Object.assign({i:0,el:0,mode:'instant',inf:false},q); store(); last(o.id,'exam',o.id+'/'+location.search,o.name+' '+Q.title); if(location.hash==='#quiz') draw(); else location.hash='#quiz'; }
  function end(){ const L=Q.qs.filter(q=>q.pick!=null), full=L.length===Q.qs.length&&!Q.inf; if(!L.length){ Q=null; store(); return history.back(); }
    R={title:Q.title,kind:Q.kind,d:Date.now(),el:Math.round(Q.el),n:L.length,ok:L.filter(q=>q.pick===q.ans).length,qs:L,full}; o.done(Q,R); Q=null; RF='all'; store(); location.replace('#result'); }
  function mark(q){ o.record(q,q.pick===q.ans); try{ const m=JSON.parse(localStorage.getItem('payap.v1'))||{}; day(m,1); localStorage.setItem('payap.v1',JSON.stringify(m)); }catch(e){} store(); keep=true; draw(); showExp(); }
  document.addEventListener('click',e=>{ const b=e.target.closest('[data-act]'); if(!b||b.disabled) return; const a=b.dataset.act, q=Q&&Q.qs[Q.i], h=location.hash;
    if(h==='#result'&&a==='rf'){ RF=b.dataset.v; keep=true; draw(); }
    else if(h==='#result'&&a==='start'){ e.stopImmediatePropagation(); const L=R.qs.filter(x=>x.pick!==x.ans).map(x=>{ x=JSON.parse(JSON.stringify(x)); delete x.pick; delete x.raw; return x; }); begin({kind:'retry',title:'ทำข้อที่ผิดอีกครั้ง',qs:L}); }
    else if(h!=='#quiz'||!Q) return;
    else if(a==='pick'){ if(q.pick==null){ q.pick=+b.dataset.v; mark(q); } }
    else if(a==='next'){ if(Q.inf&&Q.i===Q.qs.length-1){ Q.qs.push(...o.more(Q)); } Q.i=Math.min(Q.qs.length-1,Q.i+1); store(); draw(); }
    else if(a==='prev'){ Q.i=Math.max(0,Q.i-1); store(); draw(); }
    else if(a==='submit') end(); });
  document.addEventListener('keydown',e=>{ if(location.hash==='#quiz'&&Q&&!e.target.closest('input,textarea,select,.bz')) quizKeys(e,Q); });
  t0=performance.now(); setInterval(()=>{ const t=performance.now(); if(Q&&location.hash==='#quiz'&&!document.hidden){ Q.el+=(t-t0)/1000; if(Math.round(Q.el)%5===0) store(); } t0=t; },1000);
  addEventListener('hashchange',draw); return {begin,draw,mark,get Q(){ return Q; }};
}

const PX=window.PX={paper,player,showExp,exam,pickRow,stT,quiz,result,review,quizKeys,scoreHTML,when,pct,clock,last,ROOT,APP,SUBJ,ORDER,u,esc,mount,setActive,setTheme,band,tabs,crumbs,reader,page,toast,confirm:confirmDlg,LV,seg};
})();
