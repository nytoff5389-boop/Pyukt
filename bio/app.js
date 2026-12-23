/* Biochem PHB104 · สมุดบทที่ 1 บทที่ 2 และคลังข้อสอบ */
(function(){
'use strict';
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* ตัวห้อยเฉพาะสูตรเคมี เช่น CH3(CH2)7COOH, C18H34O2, H2O */
const fx=t=>esc(t).replace(/C(\d+)H(\d+)O(\d*)/g,(m,a,b,c)=>'C<sub>'+a+'</sub>H<sub>'+b+'</sub>O'+(c?'<sub>'+c+'</sub>':'')).replace(/CH([23])(?![\d<])/g,'CH<sub>$1</sub>').replace(/\)(\d+)(?=[A-Z(])/g,')<sub>$1</sub>').replace(/H2O/g,'H<sub>2</sub>O');
const pad=n=>String(n).padStart(2,'0'), pct=(a,b)=>b?Math.round(a/b*100):0, clock=s=>pad(Math.floor(s/60))+':'+pad(Math.floor(s%60));
const dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const KEY='payap.bio.v1';
let DB={}; try{ DB=JSON.parse(localStorage.getItem(KEY))||{}; }catch(e){}
DB=Object.assign({ans:0,ok:0,tp:{},wrong:[],sessions:[]},DB);
DB.pg=Object.assign({1:1,2:1},DB.pg); DB.pgMax=Object.assign({1:1,2:1},DB.pgMax);
DB.cfg=Object.assign({lv:'mix',n:20,mode:'instant',timer:true},DB.cfg);
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(DB)); }catch(e){} };
const BOOKS={
  1:{n:21,dir:'book1',sec:[['บทนำ',3],['Monosaccharides',4],['Oligosaccharides',12],['Polysaccharides',15],['Complex carbohydrate',19]]},
  2:{n:28,dir:'book2',sec:[['บทนำ',3],['กรดไขมัน',4],['ไตรกลีเซอไรด์',11],['ขี้ผึ้ง',14],['ลิพิดมีขั้ว',15],['สฟิงโกลิพิดส์',17],['อีโคซานอยด์',19],['สเตียรอยด์',21],['เทอร์พีนส์และวิตามิน',22],['เยื่อหุ้มเซลล์และ Lipoproteins',25]]}
};
const S=PX.SUBJ.bio, TP=BIO_TOPICS, tpsOf=ch=>Object.keys(TP).filter(k=>TP[k].ch===ch);
const route=()=>location.hash.replace(/^#\/?/,'').split('/').filter(Boolean);
const TABS=[['home','บทเรียน','#/subject/bio'],['exam','ข้อสอบ','bio/#/exam']];
const F={tx:fx,opt:(q,k)=>q.optFig?`<span class="of">${q.optFig[k]}</span>`+(q.opts[k]?`<small>${fx(q.opts[k])}</small>`:''):fx(q.opts[k]),topic:q=>TP[q.t]?TP[q.t].n:'ชีวเคมี',lv:q=>BIO_LV[q.lv]||'คละ',exp:q=>`<ol>${[].concat(q.exp||[]).map(e=>`<li>${fx(e)}</li>`).join('')}</ol>`,back:'#/exam'};
let cleanup=[];

/* ---------- เลือกข้อสอบ ---------- */
function vExam(v,n){
  const ch=+n===2||(!n&&DB.exCh===2)?2:1, nw=DB.wrong.length, st=t=>{ const b=DB.tp[t]; return b?PX.stT(b[0],b[1]):''; };
  if(DB.exCh!==ch){ DB.exCh=ch; save(); } document.title='ข้อสอบชีวเคมี บทที่ '+ch+' | PayapD+';
  v.innerHTML=PX.band({crumbs:PX.crumbs('bio'),here:'ข้อสอบ',title:'ข้อสอบชีวเคมี',tabs:TABS,cur:'exam'})+PX.exam({ch,chapters:S.ch.map(x=>[x.id,'บทที่ '+x.id,`href="#/exam/${x.id}"`]),title:'บทที่ '+ch+' '+S.ch[ch-1].t,sub:'ปรนัยจากสไลด์เรียน ตอบแล้วเห็นเฉลยทันที หยุดเมื่อไรก็ได้',lv:DB.cfg.lv,go:'ch:'+ch,
    topics:tpsOf(ch).map(t=>({v:'tp:'+t,n:TP[t].n,d:TP[t].gen?'ภาพโครงสร้างสุ่มใหม่ทุกข้อ':'',st:st(t)})),
    after:ch===2?`<section class="sec"><h2>โจทย์โครงสร้างกรดไขมัน</h2><p>นับคาร์บอน นับพันธะคู่ แล้วเรียกชื่อย่อ</p><div class="fig">${faSVG(FA.find(f=>f.c===18&&f.d.length===2))}</div><div class="rows">${[['easy','นับคาร์บอนและพันธะคู่'],['mid','เรียกชื่อแบบ Delta Omega และ n'],['hard','เลือกโครงสร้างและแปลงระบบ'],['mix','คละทุกแบบ']].map(x=>PX.pickRow({v:'fa:'+x[0],t:x[1]})).join('')}</div></section>`:'',
    more:[{v:'mock',t:'สอบจำลองรวม 2 บท 40 ข้อ',d:'มีเวลาบอก เฉลยเมื่อส่ง'},{v:'wrong',t:'ทบทวนข้อที่เคยผิด',d:nw?'มี '+nw+' ข้อรอทบทวน':'ยังไม่มีข้อที่ผิด',off:!nw},{act:'bd',t:'เลือกหลายบทหรือหลายหัวข้อ',d:'จัดชุดเองได้'}]});
}
/* ---------- อ่านหนังสือ ---------- */
function vBook(v,k,pg){
  k=+k===2?2:1; const b=BOOKS[k], t='ชีวเคมี บทที่ '+k+' '+S.ch[k-1].t; document.title=t+' | PayapD+'; PX.last('bio','read','bio/#/book/'+k,t);
  const m=document.createElement('main'); m.id='main'; v.replaceChildren(m);
  const R=PX.reader(m,{title:t,n:b.n,src:p=>b.dir+'/p-'+String(p).padStart(3,'0')+'.webp',w:1600,h:2264,start:+pg||DB.pg[k],toc:[['หน้าปก',1]].concat(b.sec),back:'../#/subject/bio',pdf:S.ch[k-1].pdf.f,
    exam:{t:'ทำข้อสอบบทที่ '+k,go:()=>location.hash='#/exam/'+k},onPage:c=>{ DB.pg[k]=c; DB.pgMax[k]=Math.max(DB.pgMax[k]||1,c); save(); }}); cleanup.push(R.destroy);
}

/* ---------- ทำข้อสอบ ---------- */
let QZ=null, tmr=0;
try{ QZ=JSON.parse(sessionStorage.getItem('payap.bio.qz')); }catch(e){}
const keepQZ=()=>{ try{ QZ?sessionStorage.setItem('payap.bio.qz',JSON.stringify(QZ)):sessionStorage.removeItem('payap.bio.qz'); }catch(e){} };
const lvT=l=>l==='mix'?'คละระดับ':'ระดับ'+BIO_LV[l];
const touchLast=()=>PX.last('bio','exam','bio/#/exam','ชีวเคมี '+QZ.title);
function openBD(ch){
  const sv=DB.bd||{};
  PKBuilder.open({eyebrow:'ชีวเคมี PHB104',chapters:S.ch.map(c=>({id:c.id,n:c.t})),topics:Object.keys(TP).map(k=>({id:k,ch:TP[k].ch,n:TP[k].n})),
    ch:ch?[+ch]:(sv.ch||[]),tp:ch?[]:(sv.tp||[]),lv:DB.cfg.lv,
    onSave:st=>{ DB.bd={ch:st.ch.slice(),tp:st.tp.slice()}; DB.cfg.lv=st.lv; save(); },
    onStart:o=>startInf(o.tps,o.lv,o.title)});
}
function startInf(tps,lv,title){
  QZ={title,mode:'instant',timer:!!DB.cfg.timer,kind:'inf',i:0,el:0,inf:{tps,lv},deck:[],qs:[]}; const q=moreQ(); if(!q){ QZ=null; PX.toast('ยังไม่มีข้อสอบในชุดนี้'); return; }
  QZ.qs.push(q); keepQZ(); touchLast(); if(route()[0]==='quiz') render(); else location.hash='#/quiz';
}
function startQuiz(kind){
  const C=DB.cfg; let qs=[], title='', mode=C.mode, timer=!!C.timer; const m=kind.split(':');
  let inf=null;
  if(m[0]==='ch'||m[0]==='all'){ inf={tps:tpsOf(+m[1]),lv:C.lv}; title='บทที่ '+m[1]+' '+S.ch[m[1]-1].t+' '+lvT(C.lv); }
  else if(m[0]==='tp'){ inf={tps:[m[1]],lv:C.lv}; title=TP[m[1]].n+' '+lvT(C.lv); }
  else if(m[0]==='fa'){ inf={tps:['l_name'],lv:m[1]}; title='โครงสร้างกรดไขมัน '+({mix:'คละทุกแบบ',easy:'นับคาร์บอนและพันธะคู่',mid:'เรียกชื่อ Δ ω n',hard:'เลือกโครงสร้างและแปลงระบบ'})[m[1]]; }
  else if(kind==='mock'){ qs=shuf(bioSet(tpsOf(1),'mix',18).concat(bioSet(tpsOf(2),'mix',22))); title='สอบจำลองรวม 2 บท 40 ข้อ'; mode='end'; timer=true; }
  else if(kind==='wrong'){ qs=shuf(DB.wrong).slice(0,30).map(q=>{ const idx=shuf(q.opts.map((_,i)=>i)); return Object.assign({},q,{opts:idx.map(i=>q.opts[i]),optFig:q.optFig?idx.map(i=>q.optFig[i]):null,ans:idx.indexOf(q.ans)}); }); title='ทบทวนข้อที่เคยผิด'; mode='instant'; }
  if(inf){ QZ={title,mode:'instant',timer,kind,i:0,el:0,inf,deck:[],qs:[]}; const q=moreQ(); if(!q){ QZ=null; PX.toast('ยังไม่มีข้อสอบในชุดนี้'); return; } QZ.qs.push(q); keepQZ(); }
  else{ qs=qs.filter(Boolean); if(!qs.length){ PX.toast('ยังไม่มีข้อสอบในชุดนี้'); return; }
  QZ={title,mode,timer,kind,i:0,el:0,qs:qs.map(mkQ)}; keepQZ(); }
  touchLast();
  if(route()[0]==='quiz') render(); else location.hash='#/quiz';
}
const mkQ=q=>({t:q.t,lv:q.lv,stem:q.stem,opts:q.opts,ans:q.ans,exp:q.exp,fig:q.fig||'',optFig:q.optFig||null,pick:null,flag:false,rec:false});
/* ข้อสอบไม่รู้จบ: สุ่มจากสำรับของคลัง วนครบทุกข้อก่อนจึงสับใหม่ ไม่ให้ข้อซ้ำติดกัน */
function moreQ(){ const I=QZ.inf, th=I.tps.filter(t=>!TP[t].gen), hasGen=I.tps.length>th.length;
  const idx=lv=>BANK.map((c,i)=>i).filter(i=>th.includes(BANK[i].t)&&(lv==='mix'||BANK[i].lv===lv));
  const useGen=hasGen&&(!th.length||Math.random()<Math.min(.5,1.6/(th.length+1)));
  if(useGen) return mkQ(genFA(I.lv));
  if(!QZ.deck.length){ let d=idx(I.lv); if(!d.length) d=idx('mix'); const recent=new Set(QZ.qs.slice(-8).map(q=>q.stem)); d=shuf(d); d.sort((a,b)=>recent.has(BANK[a].q)-recent.has(BANK[b].q)); QZ.deck=d; }
  const k=QZ.deck.shift(); return k==null?null:mkQ(bankQ(BANK[k])); }
const slim=q=>({t:q.t,lv:q.lv,stem:q.stem,opts:q.opts,ans:q.ans,exp:q.exp,fig:q.fig||'',optFig:q.optFig||null});
const qkey=q=>q.stem+'|'+q.opts[q.ans]+'|'+(q.fig||'').length;
function record(q){ if(q.rec||q.pick==null) return; q.rec=true; const ok=q.pick===q.ans; DB.ans++; if(ok) DB.ok++;
  const tp=DB.tp[q.t]||(DB.tp[q.t]=[0,0]); tp[0]++; if(ok) tp[1]++;
  const k=qkey(q), same=x=>qkey(x)===k;
  if(ok) DB.wrong=DB.wrong.filter(x=>!same(x)); else if(!DB.wrong.some(same)){ DB.wrong.unshift(slim(q)); DB.wrong=DB.wrong.slice(0,60); }
  try{ const mm=JSON.parse(localStorage.getItem('payap.v1'))||{}; const t=dkey(new Date()); mm.days=mm.days||{}; mm.days[t]=(mm.days[t]||0)+1; localStorage.setItem('payap.v1',JSON.stringify(mm)); }catch(e){}
  save(); }
function finishQuiz(){ if(!QZ) return; clearInterval(tmr); if(QZ.mode==='instant'){ QZ.qs=QZ.qs.filter(q=>q.pick!=null); if(!QZ.qs.length){ QZ=null; keepQZ(); location.replace('#/exam'); return; } } QZ.qs.forEach(record); const n=QZ.qs.length, ok=QZ.qs.filter(q=>q.pick===q.ans).length;
  DB.sessions.unshift({d:Date.now(),title:QZ.title,el:Math.round(QZ.el),n,ok,qs:QZ.qs.map(q=>Object.assign(slim(q),{pick:q.pick,flag:q.flag}))});
  DB.sessions=DB.sessions.slice(0,8); save(); QZ=null; keepQZ(); location.replace('#/result/0'); }
function vQuiz(v){
  if(!QZ){ location.replace('#/exam'); return; }
  document.title='ทำข้อสอบชีวเคมี | PayapD+'; v.innerHTML=PX.quiz(QZ,F);
  clearInterval(tmr); let t0=performance.now();
  tmr=setInterval(()=>{ const t=performance.now(); if(!QZ||document.hidden){ t0=t; return; } QZ.el+=(t-t0)/1000; t0=t; const e=$('#tm'); if(e) e.textContent=clock(QZ.el); if(Math.round(QZ.el)%5===0) keepQZ(); },1000);
  cleanup.push(()=>clearInterval(tmr));
}
let RF='all';
function vResult(v,i){
  const R=DB.sessions[+i||0]; if(!R){ location.replace('#/exam'); return; }
  document.title='ผลสอบชีวเคมี | PayapD+'; v.innerHTML=PX.band({crumbs:PX.crumbs('bio').concat([['ข้อสอบ','bio/#/exam']]),here:'ผลสอบ',title:'ผลสอบ',sub:R.title})+`<main id="main" class="wrap pg">${PX.result(R,F,RF)}</main>`;
}

/* ---------- เส้นทางและเหตุการณ์ ---------- */
function render(){
  cleanup.forEach(f=>f()); cleanup=[]; const r=route(), v=$('#app'), keep=render.keep; render.keep=false;
  document.body.classList.toggle('focus',r[0]==='quiz'||r[0]==='book'); PX.setActive(r[0]==='book'?'subjects':'exams');
  if(!r[0]){ location.replace('../#/subject/bio'); return; }
  if(!keep&&r[0]!=='book') scrollTo(0,0);
  if(r[0]==='book') vBook(v,r[1],r[2]); else if(r[0]==='quiz') vQuiz(v); else if(r[0]==='result') vResult(v,r[1]); else vExam(v,r[1]);
}
const rerender=()=>{ render.keep=true; const f=document.activeElement, s=f&&f.dataset&&f.dataset.act?`[data-act="${f.dataset.act}"][data-v="${CSS.escape(f.dataset.v||'')}"]`:''; const op=!!$('details.more[open]'); render(); if(op&&QZ&&$('details.more')) $('details.more').open=true; if(s){ const n=$(s); if(n&&!n.disabled) n.focus({preventScroll:true}); } };
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]'); if(!b||b.disabled) return; const a=b.dataset.act, val=b.dataset.v, q=QZ&&QZ.qs[QZ.i];
  if(a==='lv'){ DB.cfg.lv=val; save(); rerender(); }
  else if(a==='start') startQuiz(val);
  else if(a==='bd') openBD();
  else if(a==='rf'){ RF=val; rerender(); }
  else if(!QZ) return;
  else if(a==='pick'){ if(QZ.mode==='instant'){ if(q.pick!=null) return; q.pick=+val; record(q); } else q.pick=q.pick===+val?null:+val; keepQZ(); rerender(); if(QZ.mode==='instant') PX.showExp(); }
  else if(a==='flag'){ q.flag=!q.flag; keepQZ(); rerender(); }
  else if(a==='next'){ if(QZ.inf&&QZ.i===QZ.qs.length-1){ const nq=moreQ(); if(nq) QZ.qs.push(nq); if(QZ.qs.length>400){ QZ.qs.shift(); QZ.i--; } } QZ.i=Math.min(QZ.qs.length-1,QZ.i+1); keepQZ(); render(); }
  else if(a==='prev'){ QZ.i=Math.max(0,QZ.i-1); keepQZ(); render(); }
  else if(a==='jump'){ QZ.i=+val; keepQZ(); render(); }
  else if(a==='submit'){ const left=QZ.mode==='instant'?0:QZ.qs.filter(x=>x.pick==null).length; if(left) PX.confirm('ส่งข้อสอบเลยไหม','ยังมี '+left+' ข้อที่ยังไม่ได้ตอบ จะนับเป็นผิด','ส่งข้อสอบ',()=>finishQuiz()); else finishQuiz(); }
  else if(a==='exit') PX.confirm('ออกจากข้อสอบไหม','ชุดนี้จะไม่ถูกบันทึกเป็นผลสอบ','ออกจากข้อสอบ',()=>{ QZ=null; keepQZ(); location.hash='#/exam'; });
});
document.addEventListener('keydown',e=>{ if(route()[0]==='quiz'&&QZ) PX.quizKeys(e,QZ); });
addEventListener('hashchange',render); PX.mount('exams');
/* ลิงก์ตรงแบบเดิม เช่น bio/?go=exam หรือ bio/?go=book2 */
try{ const g=new URLSearchParams(location.search).get('go'); if(g){ const m={book1:'#/book/1',book2:'#/book/2',exam:'#/exam',fa:'#/exam/2'}; history.replaceState(null,'',location.pathname+(m[g]||'#/exam')); } }catch(e){}
render();
})();
