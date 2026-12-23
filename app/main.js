/* PayapD+ · หน้าหลัก: วิชาเรียน ข้อสอบ ผลการเรียน ค้นหา ข่าว และวิชาเคมีฟิสิกส์
   ส่วนหัว รายชื่อวิชา หน้าอ่านหนังสือ และหน้าทำข้อสอบ อยู่ใน ui/site.js */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const {esc,pct,SUBJ:S,ORDER}=PX;
const tx=t=>chemTxt(esc(t));
const J=k=>{try{return JSON.parse(localStorage.getItem(k))||{};}catch(e){return {};}};
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>dkey(new Date());
const lvT=l=>l==='mix'?'คละระดับ':'ระดับ'+LVN[l];

/* ---------- สถานะ (โครงเดิม อ่านข้อมูลเก่าได้) ---------- */
const KEY='payap.v1';
let DB=Object.assign({act:[],days:{},chem:{},bm:{sec:[],q:[]},rd:{},last:null,cfg:{}},J(KEY));
DB.chem=Object.assign({tp:{},wrong:[],read:{},sessions:[],ans:0,ok:0},DB.chem);
DB.bm=Object.assign({sec:[],q:[]},DB.bm); DB.rd=Object.assign({fs:18},DB.rd);
DB.cfg=Object.assign({topic:'all',lv:'mix',n:10,mode:'instant',timer:true},DB.cfg);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB));}catch(e){}};
if(!DB.act.includes(today())){ DB.act.push(today()); DB.act=DB.act.slice(-400); save(); }
const chPg=n=>n>1?((DB.chem.pgs||{})[n]||0):(DB.chem.pg||0);
const chMax=n=>n>1?((DB.chem.pgm||{})[n]||0):(DB.chem.pgMax||0);
const bkId=n=>n>1?'chem'+n:'chem';
const pgHref=t=>'#/pages/'+bkId(CHEM_TOPICS[t].ch||1)+'/'+CHEM_TOPICS[t].pg;
const tch=n=>Object.keys(CHEM_TOPICS).filter(k=>(CHEM_TOPICS[k].ch||1)===n);
const topicN=q=>CHEM_TOPICS[q.t]?CHEM_TOPICS[q.t].n:'เคมีฟิสิกส์';
const expHTML=q=>`<ol>${[].concat(q.exp||[]).map(e=>`<li>${chemTxt(e)}</li>`).join('')}</ol>${CHEM_TOPICS[q.t]?`<p><a href="${pgHref(q.t)}">อ่านเรื่องนี้ในสมุดบทที่ ${CHEM_TOPICS[q.t].ch||1} หน้า ${CHEM_TOPICS[q.t].pg}</a></p>`:''}`;
const F={tx,opt:(q,k)=>tx(q.opts[k]),topic:topicN,lv:q=>LVN[q.lv]||'คละ',exp:expHTML,back:'#/exams/1',
  mark:q=>{ const on=DB.bm.q.some(x=>x.stem===q.stem); return `<button class="lk" type="button" data-act="bmq" data-stem="${esc(q.stem)}" aria-pressed="${on}">${on?'บันทึกแล้ว':'บันทึกข้อนี้'}</button>`; }};

/* ---------- ผลการเรียนของทุกวิชา อ่านจากที่เก็บเดิมของแต่ละวิชา ---------- */
function stats(){
  const a=J('anatomeow.v1'), z=J('jinoon.v1'), c=z.qz||{}, b=J('payap.bio.v1'), bm=b.pgMax||{};
  const mk=(ans,ok,rd,ch,wrong)=>({ans:ans||0,ok:ok||0,rd,ch,wrong:wrong||0}), sum=(tp,f)=>{ const r={}; Object.keys(tp||{}).forEach(k=>{ const n=f(k), v=tp[k]; if(!n||!v) return; const x=Array.isArray(v)?v:[v.all||0,v.ok||0]; const t=r[n]||(r[n]=[0,0]); t[0]+=x[0]; t[1]+=x[1]; }); return r; };
  const cm={}; Object.keys(S.calc.tps).forEach(n=>S.calc.tps[n].forEach(t=>cm[t]=+n));
  const chRd=S.chem.ch.reduce((t,x)=>t+chMax(x.id),0), bRd=((bm[1]||1)>1?bm[1]:0)+((bm[2]||1)>1?bm[2]:0);
  return {anatomy:mk(a.answered,a.correct,a.bookPage>1?'อ่านถึงหน้า '+a.bookPage+' จาก 135':'',sum(a.tp,k=>+k.split('.')[0]),(a.wrong||[]).length),
    calc:mk(c.ans,c.ok,z.bookPage>1?'อ่านถึงหน้า '+z.bookPage+' จาก 80':'',sum(c.tp,k=>cm[k]),(c.wrong||[]).length),
    chem:mk(DB.chem.ans,DB.chem.ok,chRd>1?'อ่านแล้ว '+chRd+' จาก 104 หน้า':'',sum(DB.chem.tp,k=>CHEM_TOPICS[k]&&(CHEM_TOPICS[k].ch||1)),DB.chem.wrong.length),
    bio:mk(b.ans,b.ok,bRd?'อ่านแล้ว '+bRd+' จาก 49 หน้า':'',sum(b.tp,k=>S.bio.tps[1].includes(k)?1:2),(b.wrong||[]).length)};
}
function history(){ const L=[], a=J('anatomeow.v1'), z=J('jinoon.v1').qz||{}, b=J('payap.bio.v1'), v=J('alevel.v1');
  DB.chem.sessions.forEach((x,i)=>L.push({s:'เคมีฟิสิกส์',k:'chem',t:x.title,n:x.n,ok:x.ok,d:x.d,h:'#/result/'+i}));
  (b.sessions||[]).forEach((x,i)=>L.push({s:'ชีวเคมี',k:'bio',t:x.title,n:x.n,ok:x.ok,d:x.d,h:'bio/#/result/'+i}));
  (a.sessions||[]).forEach(x=>L.push({s:'กายวิภาคศาสตร์',k:'anatomy',t:x.title,n:x.n,ok:x.ok,d:x.t,h:'anatomy/?tab=me'}));
  (z.hist||(z.last?[z.last]:[])).forEach(x=>L.push({s:'คำนวณเภสัชกรรม',k:'calc',t:x.title,n:x.n,ok:x.ok,d:x.t,h:'calc/?tab=quiz'}));
  (v.attempts||[]).forEach(x=>L.push({s:'A-Level',k:'alevel',t:(AL[x.id.split('-')[1]]||'')+' ปี 25'+x.id.split('-')[0]+' ชุดที่ '+x.set,n:x.total,ok:x.right,d:x.at,h:'alevel/#/stats'}));
  return L.filter(x=>x.n).sort((x,y)=>(y.d||0)-(x.d||0)); }
const AL={math1:'คณิตศาสตร์ประยุกต์ 1',math2:'คณิตศาสตร์ประยุกต์ 2',sci:'วิทยาศาสตร์ประยุกต์',phy:'ฟิสิกส์',chem:'เคมี',bio:'ชีววิทยา',soc:'สังคมศึกษา',thai:'ภาษาไทย',eng:'ภาษาอังกฤษ',chn:'ภาษาจีน'};
const histRow=x=>`<a class="rl" href="${x.h}"><span class="g"><b>${esc(x.t)}</b><small>${x.s}${x.d?' '+PX.when(x.d):''}</small></span><span class="v num">ถูก ${x.ok} จาก ${x.n}<br>${pct(x.ok,x.n)}%</span></a>`;

/* ---------- เส้นทาง ---------- */
const route=()=>location.hash.replace(/^#\/?/,'').split('?')[0].split('/').map(x=>{try{return decodeURIComponent(x);}catch(e){return x;}});
let cleanup=[];
function render(){
  cleanup.forEach(f=>f()); cleanup=[];
  const [r,a,b]=route(), V={'':vHome,library:vHome,subject:vSubject,exams:vExams,bookmarks:vBookmarks,progress:vProgress,read:vRead,pages:vPages,quiz:vQuiz,result:vResult,search:vSearch,news:vNews,credits:vCredits,pdf:vPdf}, fn=V[r]||vHome;
  PX.setActive({exams:'exams',quiz:'exams',result:'exams',progress:'progress',bookmarks:'progress',search:'',news:'',credits:'',pdf:''}[r]??'subjects');
  document.body.classList.toggle('focus',r==='quiz'||r==='pages');
  const v=$('#app'), keep=render.keep; render.keep=false; v.dataset.title='';
  if(!keep&&r!=='pages') scrollTo(0,0);
  fn(v,a,b);
  document.title=(v.dataset.title?v.dataset.title+' | ':'')+'PayapD+';
}
const rerender=()=>{ render.keep=true; const f=document.activeElement, s=f&&f.dataset&&f.dataset.act?`[data-act="${f.dataset.act}"]${f.dataset.v!=null?`[data-v="${CSS.escape(f.dataset.v)}"]`:''}`:'', op=!!$('.qz details.more[open]'); render(); if(op&&$('.qz details.more')) $('.qz details.more').open=true; if(s){ const n=$(s); if(n&&!n.disabled) n.focus({preventScroll:true}); } };

/* ---------- หน้าแรก: วิชาเรียน ---------- */
function contHTML(){ const l=DB.last; if(!l) return ''; let t,d,h;
  if(l.k==='pages'){ const c=S.chem.ch[(l.ch||1)-1]||S.chem.ch[0]; t='เคมีฟิสิกส์ บทที่ '+c.id+' '+c.t; d='อ่านถึงหน้า '+(chPg(c.id)||1)+' จาก '+PCH[c.id].pages; h=c.read; }
  else if(l.k==='read'){ const c=CHEM_SECTIONS.find(x=>x.id===l.sec); if(!c) return ''; t=c.t; d='เคมีฟิสิกส์ สรุปย่อแบบข้อความ'; h='#/read/chem/'+c.id; }
  else if(l.k==='app'&&S[l.id]){ const s=S[l.id]; t=l.t||s.th; d=l.mode==='exam'?'ทำข้อสอบ':'อ่านหนังสือ'; h=l.href||s.ch[0].read; if(l.id==='anatomy'&&l.mode==='read'&&/tab=book/.test(h)) h='anatomy/?tab=book'; }
  else return '';
  return `<div class="cont"><div class="g"><small>ครั้งก่อนเปิดไว้</small><b>${esc(t)}</b><small>${esc(d)}</small></div><a class="btn" href="${esc(h)}">ไปต่อ</a></div>`; }
/* โจทย์จริงหนึ่งข้อบนหน้าแรก ตอบได้เลยโดยไม่ต้องเข้าหน้าไหน */
let TRY=null, HS='';
const ONE=()=>{ for(let i=0;i<80;i++){ const q=genSet('all','easy',1)[0]; if(q&&q.stem.length<=110&&!/\n/.test(q.stem)&&q.opts.length===4&&q.opts.every(o=>String(o).length<=20&&!/</.test(o))) return {q,s:null}; } return null; };
function tryHTML(){ const T=TRY=TRY||ONE(); if(!T) return ''; const q=T.q, d=T.s!=null;
  return `<h2>ลองทำสักข้อ</h2><p class="q">${esc(q.stem)}</p><div class="os">${q.opts.map((o,i)=>`<button type="button" data-act="try" data-v="${i}" ${d?'disabled':''} class="${!d?'':i===q.ans?'ok':i===T.s?'no':'dim'}"><span>${esc(o)}</span>${d&&i===q.ans?ic('check'):d&&i===T.s?ic('x'):''}</button>`).join('')}</div>
   <div class="re" aria-live="polite">${d?`<p>${T.s===q.ans?'ถูกต้อง':'ยังไม่ถูก คำตอบคือ '+esc(q.opts[q.ans])}</p><button class="btn gh" type="button" data-act="trynext">อีกข้อ</button><a class="btn" href="#/exams">ทำเป็นชุด</a>`:`<p>จากวิชาเคมีฟิสิกส์ แตะคำตอบเพื่อดูเฉลย</p>`}</div>`; }
const QK=[['อ่านบทเรียน','#/subject/','<path class="x" d="M12 7v13M3 5h5a4 4 0 0 1 4 3 4 4 0 0 1 4-3h5v13h-6a3 3 0 0 0-3 2 3 3 0 0 0-3-2H3z"/><path class="y" d="M15 9h3.5v5H15z"/>'],
 ['ดาวน์โหลด PDF','#/pdf','<path class="x" d="M14 3H6v18h12V7z"/><path class="y" d="M14 3v4h4z"/><path class="x" d="M12 10.5v6m-2.5-2.3 2.5 2.4 2.5-2.4"/>'],
 ['กายวิภาค 3 มิติ','hn-1xvuc/','<path class="x" d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path class="y" d="m12 12 8-4.5v9L12 21z"/><path class="x" d="m4 7.5 8 4.5"/>'],
 ['ข้อสอบ A-Level','alevel/','<path class="x" d="M5 4h14v17H5z"/><path class="y" d="M9 2.8h6V6H9z"/><path class="x" d="m8.5 13 2.3 2.3 4.7-4.8"/>']];
const chRows=(s,st)=>`<ol class="rows">${s.ch.map(c=>{ const t=st.ch[c.id]; return `<li class="rw"><div class="t"><h3><span class="k">บทที่ ${c.id}</span><a href="${c.read}">${esc(c.t)}</a></h3>${t?`<p>${PX.stT(t[0],t[1])}</p>`:`<p>${esc(c.en)}</p>`}</div><div class="a"><a class="btn" href="${c.read}" aria-label="อ่านบทที่ ${c.id}">อ่าน</a><a class="btn sec" href="${c.exam}" aria-label="ทำข้อสอบบทที่ ${c.id}">ทำข้อสอบ</a></div></li>`; }).join('')}</ol>`;
function vHome(v){
  if(!HS){ const l=DB.last; try{ HS=sessionStorage.getItem('payap.home')||''; }catch(e){} if(!S[HS]) HS=l&&(l.k==='app'?l.id:'chem')||'anatomy'; if(!S[HS]) HS='anatomy'; }
  const s=S[HS], st=stats()[HS], ct=contHTML();
  v.innerHTML=`<main id="main" class="wrap pg"><div class="hero"><div class="a"><h1>ทบทวนบทเรียน และฝึกทำข้อสอบ</h1><p class="tag">สมุดสรุปและข้อสอบ 4 วิชา พร้อมคลังข้อสอบ A-Level</p><p>อ่านสรุปทีละบท แล้วลองทำข้อสอบของบทนั้นได้ทันที ทุกข้อมีเฉลยและวิธีคิด</p>${ct||'<div class="bts"><button class="btn lg" type="button" data-act="tosub">เลือกวิชา</button></div>'}</div>
    <nav class="qk c" aria-label="ทางลัด">${QK.map(x=>`<a href="${x[1]==='#/subject/'?s.ch[0].read:x[1]}"><svg viewBox="0 0 24 24" aria-hidden="true">${x[2]}</svg><span>${x[0]}</span></a>`).join('')}</nav>
    <section class="try b" aria-label="ลองทำข้อสอบหนึ่งข้อ">${tryHTML()}</section></div>
   <section class="pick" id="pick"><h2>เลือกวิชา</h2><p>กดที่วิชา บทเรียนและข้อสอบจะแสดงด้านล่างทันที</p>
    <div class="pt">${ORDER.map(k=>`<button type="button" data-act="hs" data-v="${k}" aria-pressed="${k===HS}"><img src="${S[k].img}" alt=""><b>${S[k].th}</b><small>${S[k].code}</small></button>`).join('')}</div>
    <div class="pp"><div class="sech"><div><h3>${s.th}</h3><p>${s.desc}</p></div><a class="lk" href="#/subject/${HS}">เครื่องมือและผลของวิชานี้</a></div>${chRows(s,st)}</div></section></main>`;
}
function vPdf(v){ v.dataset.title='ดาวน์โหลด PDF';
  v.innerHTML=PX.band({title:'ดาวน์โหลด PDF',sub:'สมุดสรุปทุกบท เก็บไว้อ่านแบบออฟไลน์หรือพิมพ์ได้'})+`<main id="main" class="wrap pg">${ORDER.map(k=>{ const F=[]; S[k].ch.map(c=>c.pdf).concat(S[k].ws||[]).forEach(p=>{ if(!F.some(x=>x.f===p.f)) F.push(p); }); return `<section class="sec"><h2>${S[k].th}</h2><div class="rows">${F.map(p=>`<div class="rw"><div class="t"><h3>${esc(p.n)}</h3><p class="num">${p.mb} MB</p></div><div class="a"><a class="btn" href="${p.f}" download="${p.name}" aria-label="ดาวน์โหลด ${esc(p.n)}">ดาวน์โหลด</a><a class="btn sec" href="${p.f}" target="_blank" rel="noopener" aria-label="เปิดดู ${esc(p.n)}">เปิดดู</a></div></div>`).join('')}</div></section>`; }).join('')}</main>`; }

/* ---------- หน้าวิชา ---------- */
const chemTabs=[['home','บทเรียน','#/subject/chem'],['exam','ข้อสอบ','#/exams/1'],['ws','แบบฝึกหัด','#/pages/ws'],['read','สรุปย่อ','#/read/chem/intro']];
function vSubject(v,k){ const s=S[k]; if(!s){ location.replace('#/'); return; }
  v.dataset.title=s.th; const st=stats()[k], H=history().filter(x=>x.k===k).slice(0,3);
  v.innerHTML=PX.band({crumbs:[['วิชาเรียน','#/']],title:s.th,sub:s.code+' '+s.en+' มี '+s.ch.length+' บท สมุดสรุป '+s.pages+' หน้า'})+`<main id="main" class="wrap pg">
   <section class="sec"><h2>บทเรียน</h2><ol class="rows">${s.ch.map(c=>{ const t=st.ch[c.id]; return `<li class="rw"><div class="t"><h3><span class="k">บทที่ ${c.id}</span><a href="${c.read}">${esc(c.t)}</a></h3><p>${esc(c.en)}${t?'<br>'+PX.stT(t[0],t[1]):''}</p></div><div class="a"><a class="btn" href="${c.read}" aria-label="อ่านบทที่ ${c.id}">อ่าน</a><a class="btn sec" href="${c.exam}" aria-label="ทำข้อสอบบทที่ ${c.id}">ทำข้อสอบ</a><a class="btn sec" href="${c.pdf.f}" download="${c.pdf.name}" aria-label="ดาวน์โหลด PDF บทที่ ${c.id}">PDF</a></div></li>`; }).join('')}</ol></section>
   <section class="sec"><h2>เครื่องมือช่วยทบทวน</h2><div class="rows">${s.more.map(m=>`<a class="rl" href="${m[2]}"><span class="g"><b>${m[0]}</b><small>${m[1]}</small></span>${ic('chevron_right')}</a>`).join('')}</div></section>
   <section class="sec"><h2>ผลการเรียนของฉัน</h2>${st.ans||st.rd?`<dl class="kv" style="margin-top:14px"><div><dt>ทำข้อสอบแล้ว</dt><dd class="num">${st.ans.toLocaleString()} ข้อ</dd></div><div><dt>ตอบถูก</dt><dd class="num">${st.ans?pct(st.ok,st.ans)+'%':'ยังไม่ได้ทำ'}</dd></div>${st.rd?`<div><dt>หนังสือ</dt><dd class="num">${st.rd}</dd></div>`:''}</dl>${H.length?`<div class="rows">${H.map(histRow).join('')}</div>`:''}`:'<p>ยังไม่มีผล เริ่มอ่านหรือทำข้อสอบบทแรกได้เลย</p>'}</section></main>`;
}

/* ---------- รวมข้อสอบทุกวิชา และข้อสอบเคมีฟิสิกส์รายบท ---------- */
function vExams(v,n){
  if(n) return vChemExam(v,Math.max(1,Math.min(6,+n||1)));
  v.dataset.title='ข้อสอบ'; const st=stats();
  v.innerHTML=PX.band({title:'ข้อสอบ',sub:'เลือกบทที่ต้องการทบทวน โจทย์สุ่มใหม่ทุกครั้งและมีเฉลยทุกข้อ'})+`<main id="main" class="wrap pg">
   ${ORDER.map(k=>`<section class="sec"><h2>${S[k].th}</h2><p>${S[k].code}</p><div class="rows">${S[k].ch.map(c=>{ const t=st[k].ch[c.id]; return `<a class="rl" href="${c.exam}"><span class="g"><b>บทที่ ${c.id} ${esc(c.t)}</b></span><span class="v num">${t?PX.stT(t[0],t[1]):''}</span>${ic('chevron_right')}</a>`; }).join('')}</div></section>`).join('')}
   <section class="sec"><h2>A-Level</h2><p>ข้อสอบเข้ามหาวิทยาลัย</p><div class="rows"><a class="rl" href="alevel/#/y/69"><span class="g"><b>ปี 2569</b><small>10 วิชา</small></span>${ic('chevron_right')}</a><a class="rl" href="alevel/#/y/68"><span class="g"><b>ปี 2568</b><small>10 วิชา</small></span>${ic('chevron_right')}</a></div></section></main>`;
}
function vChemExam(v,n){
  const T=CHEM_TOPICS, w=DB.chem.wrong.length, c=S.chem.ch[n-1]; v.dataset.title='ข้อสอบเคมีฟิสิกส์ บทที่ '+n;
  v.innerHTML=PX.band({crumbs:PX.crumbs('chem'),here:'ข้อสอบ',title:'ข้อสอบเคมีฟิสิกส์',tabs:chemTabs,cur:'exam'})+PX.exam({ch:n,chapters:S.chem.ch.map(x=>[x.id,'บทที่ '+x.id,`href="#/exams/${x.id}"`]),title:'บทที่ '+n+' '+c.t,sub:'ปรนัย ตัวเลขสุ่มใหม่ทุกข้อ ตอบแล้วเห็นเฉลยทันที หยุดเมื่อไรก็ได้',lv:DB.cfg.lv,go:'ch:'+n,
    topics:tch(n).map(k=>{ const t=DB.chem.tp[k]; return {v:'tp:'+k,n:T[k].n,d:T[k].d,st:t?PX.stT(t[0],t[1]):''}; }),
    more:[{v:'mock',t:'สอบจำลอง 30 ข้อ',d:'รวมทุกบท มีเวลาบอก เฉลยเมื่อส่ง'},{v:'sheet',t:'ชีทท้ายบทที่ 1 จำนวน 39 ข้อ',d:'โจทย์ตรงตามชีท'},{v:'concept',t:'ทฤษฎีล้วน',d:'นิยาม คำย่อ และข้อควรจำ ไม่ต้องคำนวณ'},{v:'wrong',t:'ทบทวนข้อที่เคยผิด',d:w?'มี '+w+' ข้อรอทบทวน':'ยังไม่มีข้อที่ผิด',off:!w},{act:'bd',t:'เลือกหลายบทหรือหลายหัวข้อ',d:'จัดชุดเองได้'}]});
}
let QZ=null, tmr=0;
try{ QZ=JSON.parse(sessionStorage.getItem('payap.qz')); }catch(e){}
const keepQZ=()=>{ try{ QZ?sessionStorage.setItem('payap.qz',JSON.stringify(QZ)):sessionStorage.removeItem('payap.qz'); }catch(e){} };
function startQuiz(kind){
  const C=DB.cfg; let qs=[], title='', mode=C.mode, timer=!!C.timer;
  if(/^tp:/.test(kind)){ const t=kind.slice(3); return startInf([t],DB.cfg.lv,CHEM_TOPICS[t].n+' '+lvT(DB.cfg.lv)); }
  if(kind==='concept') return startInf(['concept'],'mix','ทฤษฎีล้วน');
  if(/^ch:/.test(kind)){ const n=+kind.slice(3), tps=Object.keys(CHEM_TOPICS).filter(k=>(CHEM_TOPICS[k].ch||1)===n); return startInf(tps,DB.cfg.lv||'mix','บทที่ '+n+' '+PCH[n].n+' '+lvT(DB.cfg.lv)); }
  if(kind==='custom'){ qs=genSet(C.topic,C.lv,C.n); title=(C.topic==='all'?'คละทุกหัวข้อ':CHEM_TOPICS[C.topic].n)+' '+({mix:'คละระดับ',easy:'ง่าย',mid:'ปานกลาง',hard:'ยาก'})[C.lv]; }
  else if(kind==='sheet'){ qs=sheetSet(); title='ชีทท้ายบท 39 ข้อ'; mode='instant'; }
  else if(kind==='mock'){ qs=genSet('all','mix',30); title='สอบจำลอง 30 ข้อ'; mode='end'; timer=true; }
  else if(kind==='concept'){ qs=conceptSet(20); title='ทฤษฎีล้วน 20 ข้อ'; }
  else if(kind==='wrong'){ qs=shuf(DB.chem.wrong).slice(0,20).map(q=>{ const right=q.opts[q.ans], o=shuf(q.opts); return Object.assign({},q,{opts:o,ans:o.indexOf(right)}); }); title='ทบทวนข้อที่เคยผิด'; mode='instant'; }
  else if(/^sec:/.test(kind)){ const c=CHEM_SECTIONS.find(x=>x.id===kind.slice(4))||CHEM_SECTIONS[0], tps=Object.keys(CHEM_TOPICS).filter(k=>CHEM_TOPICS[k].sec===c.id);
    return startInf(tps.length?tps:['concept'],'mix','หัวข้อ '+c.t); }
  qs=qs.filter(Boolean); if(!qs.length){ PX.toast('ยังไม่มีข้อสอบในชุดนี้'); return; }
  QZ={title,mode,timer,qs:qs.map(q=>({t:q.t,lv:q.lv,stem:q.stem,opts:q.opts,ans:q.ans,exp:q.exp,tag:q.tag||'',pick:null,flag:false,rec:false})),i:0,el:0,kind}; keepQZ();
  if(route()[0]==='quiz') render(); else location.hash='#/quiz';
}
const mkQ=q=>({t:q.t,lv:q.lv,stem:q.stem,opts:q.opts,ans:q.ans,exp:q.exp,tag:q.tag||'',pick:null,flag:false,rec:false});
function openBD(){ const T=CHEM_TOPICS, sv=DB.bd||{};
  PKBuilder.open({eyebrow:'เคมีฟิสิกส์ PHB102',chapters:S.chem.ch.map(c=>({id:c.id,n:c.t})),topics:Object.keys(T).map(k=>({id:k,ch:T[k].ch||1,n:T[k].n})),ch:sv.ch||[],tp:sv.tp||[],lv:DB.cfg.lv,
    onSave:st=>{ DB.bd={ch:st.ch.slice(),tp:st.tp.slice()}; DB.cfg.lv=st.lv; save(); },onStart:o=>startInf(o.tps,o.lv,o.title)}); }
function startInf(tps,lv,title){ QZ={title,mode:'instant',timer:!!DB.cfg.timer,kind:'inf',inf:{tps,lv},cdeck:[],qs:[],i:0,el:0}; const q=moreQ(); if(!q){ QZ=null; PX.toast('ยังไม่มีข้อสอบในชุดนี้'); return; }
  QZ.qs.push(q); keepQZ(); if(route()[0]==='quiz') render(); else location.hash='#/quiz'; }
/* ข้อสอบไม่รู้จบ: สุ่มหัวข้อ แล้วสร้างโจทย์ใหม่ ไม่ให้ซ้ำกับข้อล่าสุด ทฤษฎีวนครบทุกข้อก่อนสับใหม่ */
function moreQ(){ const I=QZ.inf, recent=new Set(QZ.qs.slice(-30).map(x=>x.stem));
  for(let g=0;g<40;g++){ const t=I.tps[Math.floor(Math.random()*I.tps.length)]; let q;
    if(t==='concept'){ if(!QZ.cdeck.length){ let d=CONCEPTS.map((c,i)=>i).filter(i=>I.lv==='mix'||CONCEPTS[i].lv===I.lv); if(!d.length) d=CONCEPTS.map((c,i)=>i); QZ.cdeck=shuf(d); } q=conceptQ(CONCEPTS[QZ.cdeck.shift()]); }
    else q=genQ(t,I.lv);
    if(q&&(!recent.has(q.stem)||g>30)) return mkQ(q); }
  return null; }
function record(q){ if(q.rec||q.pick==null) return; q.rec=true; const ch=DB.chem, ok=q.pick===q.ans; ch.ans++; if(ok) ch.ok++;
  const tp=ch.tp[q.t]||(ch.tp[q.t]=[0,0]); tp[0]++; if(ok) tp[1]++;
  DB.days[today()]=(DB.days[today()]||0)+1;
  const same=x=>x.stem===q.stem;
  if(ok) ch.wrong=ch.wrong.filter(x=>!same(x)); else if(!ch.wrong.some(same)){ ch.wrong.unshift({t:q.t,lv:q.lv,stem:q.stem,opts:q.opts,ans:q.ans,exp:q.exp,tag:q.tag}); ch.wrong=ch.wrong.slice(0,60); }
  save(); }
function finishQuiz(){ if(!QZ) return; clearInterval(tmr); if(QZ.mode==='instant'){ QZ.qs=QZ.qs.filter(q=>q.pick!=null); if(!QZ.qs.length){ QZ=null; keepQZ(); location.replace('#/exams'); return; } }
  QZ.qs.forEach(record); const n=QZ.qs.length, ok=QZ.qs.filter(q=>q.pick===q.ans).length;
  DB.chem.sessions.unshift({d:Date.now(),title:QZ.title,el:Math.round(QZ.el),n,ok,qs:QZ.qs.map(q=>({t:q.t,lv:q.lv,stem:q.stem,opts:q.opts,ans:q.ans,exp:q.exp,tag:q.tag,pick:q.pick,flag:q.flag}))});
  DB.chem.sessions=DB.chem.sessions.slice(0,12); save(); QZ=null; keepQZ(); location.replace('#/result/0'); }
function vQuiz(v){
  if(!QZ){ location.replace('#/exams/1'); return; }
  v.dataset.title='ทำข้อสอบ'; v.innerHTML=PX.quiz(QZ,F);
  clearInterval(tmr); let t0=performance.now();
  tmr=setInterval(()=>{ const t=performance.now(); if(!QZ||document.hidden){ t0=t; return; } QZ.el+=(t-t0)/1000; t0=t; const e=$('#tm'); if(e) e.textContent=PX.clock(QZ.el); if(Math.round(QZ.el)%5===0) keepQZ(); },1000);
  cleanup.push(()=>clearInterval(tmr));
}
let RF='all';
function vResult(v,i){
  const R=DB.chem.sessions[+i||0]; if(!R){ location.replace('#/exams/1'); return; }
  v.dataset.title='ผลสอบ'; v.innerHTML=PX.band({crumbs:PX.crumbs('chem').concat([['ข้อสอบ','#/exams/1']]),here:'ผลสอบ',title:'ผลสอบ',sub:R.title})+`<main id="main" class="wrap pg">${PX.result(R,F,RF)}</main>`;
}

/* ---------- อ่านหนังสือ ---------- */
const WS={n:27,ch:[['บทที่ 1 ปริมาณสัมพันธ์',1],['บทที่ 2 สารประกอบเชิงซ้อน',14],['บทที่ 3 Chemical Kinetics',17],['บทที่ 4 สมดุลเคมี',21],['บทที่ 5 สมดุลวัฏภาค',24],['บทที่ 6 ไฟฟ้าเคมี',25]]};
function vPages(v,b,pg){
  const src=(d,x)=>p=>d+'/p-'+String(p).padStart(3,'0')+'.webp'+(x||''); let o;
  if(b==='ws'){ v.dataset.title='แบบฝึกหัดเคมีฟิสิกส์'; o={title:'แบบฝึกหัดเคมีฟิสิกส์',n:WS.n,src:src('chem/ws'),w:1600,h:2263,start:+pg,toc:WS.ch,pdf:S.chem.ws.f}; }
  else { const n=Math.max(1,Math.min(6,+String(b||'').replace(/^chem/,'')||1)), B=PCH[n], ch=DB.chem; v.dataset.title='เคมีฟิสิกส์ บทที่ '+n; DB.last={k:'pages',ch:n}; save();
    const toc=(n===1?CHEM_SECTIONS.map(c=>[c.t.replace(/\s*\(.*\)/,''),c.pg]).concat([['เฉลยโจทย์ฝึก',27]]):B.toc.slice()); if(toc[0][1]>1) toc.unshift(['หน้าปก',1]);
    o={title:'เคมีฟิสิกส์ บทที่ '+n+' '+S.chem.ch[n-1].t,n:B.pages,src:src(B.dir,n===1?'?r=2':''),w:1600,h:2264,start:+pg||chPg(n),toc,pdf:B.pdf,exam:{t:'ทำข้อสอบบทที่ '+n,go:()=>location.hash='#/exams/'+n},
      onPage:c=>{ if(n===1){ ch.pg=c; ch.pgMax=Math.max(ch.pgMax||1,c); } else { (ch.pgs=ch.pgs||{})[n]=c; (ch.pgm=ch.pgm||{})[n]=Math.max(ch.pgm[n]||1,c); } save(); }}; }
  o.back='#/subject/chem'; const m=document.createElement('main'); m.id='main'; v.replaceChildren(m); const R=PX.reader(m,o); cleanup.push(R.destroy);
}
function vRead(v,_,id){
  const i=Math.max(0,CHEM_SECTIONS.findIndex(x=>x.id===id)), c=CHEM_SECTIONS[i], p=CHEM_SECTIONS[i-1], n=CHEM_SECTIONS[i+1], bm=DB.bm.sec.includes(c.id), rd=DB.chem.read[c.id];
  v.dataset.title=c.t; DB.chem.sec=c.id; DB.last={k:'read',sec:c.id}; save();
  v.innerHTML=PX.band({crumbs:PX.crumbs('chem'),here:'สรุปย่อ',title:c.t,sub:'สรุปย่อบทที่ 1 หัวข้อ '+(i+1)+' จาก '+CHEM_SECTIONS.length+' อ่านประมาณ '+c.min+' นาที',tabs:chemTabs,cur:'read'})+`<main id="main" class="wrap pg">
   <div class="bts" style="margin:0 0 28px;align-items:center"><label class="vh" for="secs">ไปที่หัวข้อ</label><select class="sel" id="secs">${CHEM_SECTIONS.map((x,k)=>`<option value="${x.id}" ${x===c?'selected':''}>${k+1}. ${esc(x.t)}${DB.chem.read[x.id]?' (อ่านแล้ว)':''}</option>`).join('')}</select>
    <button class="btn sec" type="button" data-act="fs" data-v="-1" aria-label="ลดขนาดตัวอักษร">ก−</button><button class="btn sec" type="button" data-act="fs" data-v="1" aria-label="เพิ่มขนาดตัวอักษร">ก+</button><button class="btn sec" type="button" data-act="bmsec" data-v="${c.id}" aria-pressed="${bm}">${bm?'บันทึกแล้ว':'บันทึกหัวข้อนี้'}</button></div>
   <article class="art" style="--fs:${Math.max(16,DB.rd.fs)}px"><div class="body">${chemTxt(c.html)}</div></article>
   <div class="bts" style="margin-top:36px"><button class="btn" type="button" data-act="start" data-v="sec:${c.id}">ทำข้อสอบหัวข้อนี้</button><button class="btn sec" type="button" data-act="done" data-v="${c.id}" aria-pressed="${!!rd}">${rd?'อ่านจบแล้ว':'ทำเครื่องหมายว่าอ่านจบ'}</button><a class="btn sec" href="#/pages/chem/${c.pg}">เปิดสมุดหน้า ${c.pg}</a></div>
   <div class="bts">${p?`<a class="lk" href="#/read/chem/${p.id}">หัวข้อก่อน: ${esc(p.t)}</a>`:''}${n?`<a class="lk" href="#/read/chem/${n.id}">หัวข้อถัดไป: ${esc(n.t)}</a>`:''}</div></main>`;
  $('#secs').onchange=e=>location.hash='#/read/chem/'+e.target.value;
}

/* ---------- ผลการเรียน ---------- */
const saved=()=>{ const L=CHEM_SECTIONS.filter(c=>DB.bm.sec.includes(c.id)); if(!L.length&&!DB.bm.q.length) return '<p class="empty">ยังไม่มี กดบันทึกในหน้าสรุปย่อหรือหน้าเฉลยของเคมีฟิสิกส์ แล้วรายการจะมาอยู่ที่นี่</p>';
  return (L.length?`<div class="rows">${L.map(c=>`<a class="rl" href="#/read/chem/${c.id}"><span class="g"><b>${esc(c.t)}</b><small>เคมีฟิสิกส์ สรุปย่อ</small></span>${ic('chevron_right')}</a>`).join('')}</div>`:'')+DB.bm.q.map(q=>PX.review(q,0,F,{saved:1})).join(''); };
function vBookmarks(v){ v.dataset.title='รายการที่บันทึกไว้'; v.innerHTML=PX.band({crumbs:[['ผลการเรียน','#/progress']],title:'รายการที่บันทึกไว้'})+`<main id="main" class="wrap pg">${saved()}</main>`; }
let HN=10;
function vProgress(v){
  v.dataset.title='ผลการเรียน'; const st=stats(), H=history(), tp=Object.keys(CHEM_TOPICS).filter(t=>DB.chem.tp[t]), tot=ORDER.reduce((a,k)=>a+st[k].ans,0), ok=ORDER.reduce((a,k)=>a+st[k].ok,0);
  const W={anatomy:'anatomy/?tab=me',calc:'calc/?tab=quiz',bio:'bio/#/exam'};
  v.innerHTML=PX.band({title:'ผลการเรียน',sub:'เก็บไว้ในเครื่องนี้เท่านั้น ถ้าล้างข้อมูลเบราว์เซอร์ ผลจะหายไป'})+`<main id="main" class="wrap pg">
   <section class="sec"><h2>ภาพรวม</h2>${tot?`<dl class="kv" style="margin-top:12px"><div><dt>ทำข้อสอบแล้ว</dt><dd class="num">${tot.toLocaleString()} ข้อ</dd></div><div><dt>ตอบถูก</dt><dd class="num">${pct(ok,tot)}%</dd></div></dl>`:'<p>ยังไม่มีผลข้อสอบ ลองเลือกสักบทจาก <a href="#/exams">หน้าข้อสอบ</a></p>'}
    <div class="rows">${ORDER.map(k=>`<a class="rl" href="#/subject/${k}"><span class="g"><b>${S[k].th}</b><small>${[st[k].ans?'ทำแล้ว '+st[k].ans.toLocaleString()+' ข้อ':'ยังไม่ได้ทำข้อสอบ',st[k].rd].filter(Boolean).join(', ')}</small></span><span class="v num">${st[k].ans?'ถูก '+pct(st[k].ok,st[k].ans)+'%':''}</span>${ic('chevron_right')}</a>`).join('')}</div></section>
   <section class="sec"><h2>ข้อที่ควรทบทวน</h2>${ORDER.some(k=>st[k].wrong)?`<div class="rows">${ORDER.filter(k=>st[k].wrong).map(k=>{ const t=`<span class="g"><b>${S[k].th}</b><small>มี ${st[k].wrong} ข้อที่เคยตอบผิด</small></span>${ic('chevron_right')}`; return k==='chem'?`<button class="rl" type="button" data-act="start" data-v="wrong">${t}</button>`:`<a class="rl" href="${W[k]}">${t}</a>`; }).join('')}</div>`:'<p>ยังไม่มีข้อที่ตอบผิด</p>'}</section>
   <section class="sec"><h2>ประวัติการทำข้อสอบ</h2>${H.length?`<div class="rows">${H.slice(0,HN).map(histRow).join('')}</div>${H.length>HN?`<button class="lk" type="button" data-act="hmore">ดูเพิ่มอีก ${Math.min(20,H.length-HN)} รายการ</button>`:''}`:'<p>ยังไม่มีประวัติ</p>'}</section>
   ${tp.length?`<section class="sec"><details class="more"><summary>เคมีฟิสิกส์ แยกตามหัวข้อ</summary><div><div class="tw"><table class="t"><thead><tr><th>หัวข้อ</th><th class="r">ทำแล้ว</th><th class="r">ถูก</th></tr></thead><tbody>${tp.map(t=>{ const b=DB.chem.tp[t]; return `<tr><td>${esc(CHEM_TOPICS[t].n)}</td><td class="r num">${b[0]}</td><td class="r num">${pct(b[1],b[0])}%</td></tr>`; }).join('')}</tbody></table></div></div></details></section>`:''}
   <section class="sec"><h2>รายการที่บันทึกไว้</h2>${saved()}</section></main>`;
}

/* ---------- ค้นหา ---------- */
let IDX=null, SQ='';
function index(){ if(IDX) return IDX; const L=IDX=[];
  ORDER.forEach(k=>{ const s=S[k]; L.push({t:s.th,s:s.code+' '+s.en,h:'#/subject/'+k}); s.ch.forEach(c=>{ L.push({t:'อ่าน บทที่ '+c.id+' '+c.t,s:s.th+' '+c.en,h:c.read,x:k==='chem'&&PCH[c.id].desc||''},{t:'ข้อสอบ บทที่ '+c.id+' '+c.t,s:s.th+' '+c.en,h:c.exam}); }); s.more.forEach(m=>L.push({t:m[0],s:s.th+': '+m[1],h:m[2],x:/3 มิติ/.test(m[0])?'3D skeleton bone muscle skin tissue pose PayapA+ HUMnoi โครงกระดูก เนื้อเยื่อ สมอง brain':''})); });
  CHEM_SECTIONS.forEach(c=>L.push({t:c.t,s:'เคมีฟิสิกส์ สมุดบทที่ 1 หน้า '+c.pg,h:'#/pages/chem/'+c.pg,x:c.html.replace(/<[^>]+>/g,' ')}));
  [2,3,4,5,6].forEach(n=>PCH[n].toc.forEach(c=>L.push({t:c[0],s:'เคมีฟิสิกส์ สมุดบทที่ '+n+' หน้า '+c[1],h:'#/pages/chem'+n+'/'+c[1]})));
  Object.keys(CHEM_TOPICS).forEach(k=>L.push({t:'ข้อสอบ '+CHEM_TOPICS[k].n,s:'เคมีฟิสิกส์: '+CHEM_TOPICS[k].d,a:'tp:'+k}));
  L.push({t:'คลังข้อสอบ A-Level',s:'ปี 2568 และ 2569',h:'alevel/',x:Object.values(AL).join(' ')}); return L; }
function vSearch(v,a){ v.dataset.title='ค้นหา'; if(a) SQ=a;
  v.innerHTML=PX.band({title:'ค้นหา'})+`<main id="main" class="wrap pg"><label class="fl" for="q">พิมพ์ชื่อบท หัวข้อ หรือคำที่ต้องการ</label><input class="inp" id="q" type="search" autocomplete="off" placeholder="เช่น กล้ามเนื้อ, โมล, เลขโรมัน" value="${esc(SQ)}"><p class="sub" id="qn" aria-live="polite" style="margin-top:12px"></p><div class="rows" id="qr"></div></main>`;
  const q=$('#q'), out=$('#qr'), num=$('#qn');
  const draw=()=>{ SQ=q.value; const w=SQ.trim().toLowerCase().split(/\s+/).filter(Boolean); if(!w.length){ out.hidden=true; num.textContent=''; return; }
    const has=(s,f)=>w.every(x=>f(s).toLowerCase().includes(x)), A=index().filter(x=>has(x,y=>y.t+' '+y.s)), B=index().filter(x=>x.x&&!A.includes(x)&&has(x,y=>y.t+' '+y.s+' '+y.x)), L=A.concat(B); out.hidden=!L.length;
    num.textContent=L.length?'พบ '+L.length+' รายการ':'ไม่พบคำนี้ ลองใช้คำที่สั้นลง หรือชื่อภาษาอังกฤษ';
    out.innerHTML=L.slice(0,40).map(x=>x.a?PX.pickRow({v:x.a,t:x.t,d:x.s}):`<a class="rl" href="${x.h}"><span class="g"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span>${ic('chevron_right')}</a>`).join(''); };
  q.oninput=draw; draw(); q.focus({preventScroll:true});
}

/* ---------- ข่าว การแจ้งเตือน และที่มาของภาพ ---------- */
const TOPIC='payapkuytok-f8ad123d';
function vNews(v){ v.dataset.title='ข่าวและการแจ้งเตือน';
  v.innerHTML=PX.band({title:'ข่าวและการแจ้งเตือน',sub:'บทเรียนใหม่ ข้อสอบใหม่ และการแก้ไขของเว็บ'})+`<main id="main" class="wrap pg"><details class="more" style="margin:0 0 32px"><summary>รับแจ้งเตือนบนมือถือหรือไอแพด</summary><div><ol style="padding-left:24px"><li>ติดตั้งแอป ntfy จาก <a href="https://apps.apple.com/app/ntfy/id1625396347" target="_blank" rel="noopener">App Store</a> หรือ <a href="https://play.google.com/store/apps/details?id=io.heckel.ntfy" target="_blank" rel="noopener">Google Play</a></li><li>เปิดแอป กดเครื่องหมายบวก แล้วใส่ชื่อ <b>${TOPIC}</b></li><li>กดยอมรับการแจ้งเตือน</li></ol><div class="bts"><button class="btn sec" type="button" data-act="cp">คัดลอกชื่อ</button><a class="btn sec" href="https://ntfy.sh/${TOPIC}" target="_blank" rel="noopener">เปิดบนเว็บ ntfy</a></div></div></details><h2>รายการล่าสุด</h2><div id="nl"><p>กำลังโหลด</p></div></main>`;
  fetch('updates.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.json()).then(j=>{ const L=(Array.isArray(j)?j:j.items||[]).slice().sort((a,b)=>b.id-a.id), b=$('#nl'); if(!b) return;
    b.innerHTML=`<div class="rows">${L.map(x=>`<a class="rl" href="${esc(x.h||'#/')}"><span class="g"><small>${new Date(x.d+'T12:00:00').toLocaleDateString('th-TH',{day:'numeric',month:'long',year:'numeric'})} ${S[x.s]?S[x.s].th:'ทั้งเว็บ'}</small><b>${esc(x.t)}</b>${x.m?`<small>${esc(x.m)}</small>`:''}</span></a>`).join('')}</div>`;
    try{ localStorage.setItem('px.bell.seen',String(L[0].id)); }catch(e){} }).catch(()=>{ const b=$('#nl'); if(b) b.innerHTML='<p class="empty">โหลดข่าวไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วเปิดหน้านี้ใหม่</p>'; });
}
function vCredits(v){ v.dataset.title='ที่มาของภาพ'; const used=ORDER.map(k=>S[k].img), L=(window.PHOTO_CREDITS||[]).filter(c=>used.includes(c.img));
  v.innerHTML=PX.band({title:'ที่มาของภาพและฟอนต์'})+`<main id="main" class="wrap pg"><h2>ภาพประกอบวิชา</h2><p class="sub">ภาพถ่ายจริงจาก Wikimedia Commons</p><div class="rows">${L.map(c=>`<a class="rl" href="${esc(c.url)}" target="_blank" rel="noopener"><span class="g"><b>${esc(c.title)}</b><small>โดย ${esc(c.by)} สัญญาอนุญาต ${esc(c.lic)}</small></span></a>`).join('')}</div><section class="sec"><h2>ฟอนต์และไอคอน</h2><p>IBM Plex Sans Thai Looped และ IBM Plex Sans Thai ใช้ภายใต้ SIL Open Font License 1.1 ไอคอนจาก Lucide ใช้ภายใต้ ISC License</p></section></main>`; }

/* ---------- เหตุการณ์ ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]'); if(!b||b.disabled) return; const a=b.dataset.act, val=b.dataset.v, q=QZ&&QZ.qs[QZ.i];
  if(a==='lv'){ DB.cfg.lv=val; save(); rerender(); }
  else if(a==='start') startQuiz(val);
  else if(a==='bd') openBD();
  else if(a==='hs'){ HS=val; try{sessionStorage.setItem('payap.home',val);}catch(e){} rerender(); const p=$('.pp'); if(p.getBoundingClientRect().top>innerHeight*.55) p.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});  }
  else if(a==='tosub') $('#pick').scrollIntoView({block:'start'});
  else if(a==='try'){ TRY.s=+val; $('.try').innerHTML=tryHTML(); const n=$('.try .btn'); n&&n.focus({preventScroll:true}); }
  else if(a==='trynext'){ TRY=null; $('.try').innerHTML=tryHTML(); $('.try .os button').focus({preventScroll:true}); }
  else if(a==='hmore'){ HN+=20; rerender(); }
  else if(a==='cp'){ const f=()=>prompt('คัดลอกชื่อนี้',TOPIC); navigator.clipboard?navigator.clipboard.writeText(TOPIC).then(()=>PX.toast('คัดลอกแล้ว'),f):f(); }
  else if(a==='fs'){ DB.rd.fs=Math.max(16,Math.min(26,Math.max(16,DB.rd.fs)+(+val))); save(); $('.art').style.setProperty('--fs',DB.rd.fs+'px'); }
  else if(a==='bmsec'){ const i=DB.bm.sec.indexOf(val); if(i<0) DB.bm.sec.push(val); else DB.bm.sec.splice(i,1); save(); rerender(); PX.toast(i<0?'บันทึกแล้ว ดูได้ที่หน้าผลการเรียน':'นำออกจากรายการแล้ว'); }
  else if(a==='bmq'){ const stem=b.dataset.stem, i=DB.bm.q.findIndex(x=>x.stem===stem);
    if(i>=0) DB.bm.q.splice(i,1); else { const s=[].concat(...DB.chem.sessions.map(x=>x.qs)).find(x=>x.stem===stem); if(!s) return; DB.bm.q.unshift({t:s.t,lv:s.lv,stem:s.stem,opts:s.opts,ans:s.ans,exp:s.exp}); DB.bm.q=DB.bm.q.slice(0,80); }
    save(); b.setAttribute('aria-pressed',i<0); b.textContent=i<0?'บันทึกแล้ว':'บันทึกข้อนี้'; PX.toast(i<0?'บันทึกแล้ว ดูได้ที่หน้าผลการเรียน':'นำออกจากรายการแล้ว'); if(i>=0&&route()[0]!=='result') rerender(); }
  else if(a==='done'){ if(DB.chem.read[val]) delete DB.chem.read[val]; else DB.chem.read[val]=Date.now(); save(); rerender(); }
  else if(a==='rf'){ RF=val; rerender(); }
  else if(!QZ) return;
  else if(a==='pick'){ if(QZ.mode==='instant'){ if(q.pick!=null) return; q.pick=+val; record(q); } else q.pick=q.pick===+val?null:+val; keepQZ(); rerender(); if(QZ.mode==='instant') PX.showExp(); }
  else if(a==='flag'){ q.flag=!q.flag; keepQZ(); rerender(); }
  else if(a==='next'){ if(QZ.inf&&QZ.i===QZ.qs.length-1){ const nq=moreQ(); if(nq) QZ.qs.push(nq); if(QZ.qs.length>400){ QZ.qs.shift(); QZ.i--; } } QZ.i=Math.min(QZ.qs.length-1,QZ.i+1); keepQZ(); render(); }
  else if(a==='prev'){ QZ.i=Math.max(0,QZ.i-1); keepQZ(); render(); }
  else if(a==='jump'){ QZ.i=+val; keepQZ(); render(); }
  else if(a==='submit'){ const left=QZ.mode==='instant'?0:QZ.qs.filter(x=>x.pick==null).length; if(left) PX.confirm('ส่งข้อสอบเลยไหม','ยังมี '+left+' ข้อที่ยังไม่ได้ตอบ จะนับเป็นผิด','ส่งข้อสอบ',()=>finishQuiz()); else finishQuiz(); }
  else if(a==='exit') PX.confirm('ออกจากข้อสอบไหม','ชุดนี้จะไม่ถูกบันทึกเป็นผลสอบ','ออกจากข้อสอบ',()=>{ QZ=null; keepQZ(); location.hash='#/exams/1'; });
});
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){ e.preventDefault(); location.hash='#/search'; return; }
  if(e.target.closest('input,textarea,select')) return;
  if(route()[0]==='quiz'&&QZ) PX.quizKeys(e,QZ); else if(e.key==='/'&&!e.metaKey&&!e.ctrlKey){ e.preventDefault(); location.hash='#/search'; }
});

PX.mount('subjects'); addEventListener('hashchange',render); render();
})();
