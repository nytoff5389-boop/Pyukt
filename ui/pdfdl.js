/* PayapD+ · หน้าต่างดาวน์โหลด PDF ใช้ร่วมกันทุกวิชา (หน้าตาอยู่ใน ui/site.css)
   - แชร์ไฟล์ไป GoodNotes / บันทึกลงไฟล์ ผ่านเมนูแชร์ของเครื่อง
   - เปิดจาก IG, LINE, TikTok, Facebook: มีปุ่มเปิดใน Safari หรือ Chrome */
(function(){
  var cs=document.currentScript; if(!cs) return;
  var ROOT=new URL('../',cs.src).href, P=location.pathname, APP=/\/anatomy\//.test(P)?'anatomy':/\/calc\//.test(P)?'calc':/\/bio\//.test(P)?'bio':'home';
  var UA=navigator.userAgent||'', IOS=/iPad|iPhone|iPod/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1), AND=/Android/i.test(UA);
  var INAPP=/Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|BytedanceWebview|Twitter|Messenger|MicroMessenger|KAKAOTALK/i.test(UA);
  var APPN=/Instagram/i.test(UA)?'IG':/Line\//.test(UA)?'LINE':/TikTok|musical_ly|Bytedance/i.test(UA)?'TikTok':/FBAN|FBAV|FB_IAB|Messenger/i.test(UA)?'Facebook':'แอพนี้';
  function svg(d){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>'; }
  var IC={dl:svg('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>'),share:svg('<path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>'),
    eye:svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),x:svg('<path d="M18 6 6 18M6 6l12 12"/>'),
    link:svg('<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'),out:svg('<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>')};

  /* รายชื่อไฟล์มาจาก PX.SUBJ ใน ui/site.js ไฟล์ที่กดจะอยู่บนสุด ตามด้วยไฟล์อื่นของวิชาเดียวกัน */
  function list(want){
    var S=PX.SUBJ, all=[], key=want||'', subj=null;
    PX.ORDER.forEach(function(k){ var seen={}; S[k].ch.map(function(c){return c.pdf;}).concat(S[k].ws||[]).forEach(function(p){ if(seen[p.f]) return; seen[p.f]=1; all.push({s:k,f:p.f,n:p.n,mb:p.mb,name:p.name}); if(p.f===key) subj=k; }); });
    if(!subj){ subj=APP!=='home'&&S[APP]?APP:null; }
    var L=all.filter(function(x){return !subj||x.s===subj;}); L.sort(function(a,b){ return (b.f===key)-(a.f===key); });
    return L.map(function(x){ x.u=new URL(x.f,ROOT).href; return x; });
  }
  var blobs={};
  var back=null;
  function closeDL(){ var d=document.getElementById('px-dl'); if(d){ d.remove(); document.body.style.overflow=''; if(back&&back.isConnected) back.focus(); } }
  function openDL(want){
    closeDL(); back=document.activeElement; var L=list(want), d=document.createElement('div'); d.id='px-dl'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-label','ดาวน์โหลดหนังสือ PDF');
    var canShare=!!(navigator.share&&navigator.canShare);
    var here=location.href, ext=IOS?'x-safari-'+here:AND?'intent://'+here.replace(/^https?:\/\//,'')+'#Intent;scheme=https;package=com.android.chrome;end':here;
    var warn=INAPP?'<div class="note"><b>ตอนนี้เปิดเว็บอยู่ในแอพ '+APPN+'</b>แอพนี้มักบันทึกไฟล์ไม่ได้ กดปุ่มด้านล่างเพื่อเปิดหน้านี้ใน '+(IOS?'Safari':'Chrome')+' แล้วกดดาวน์โหลดอีกครั้ง '+(canShare?'หรือลองกด “แชร์ / GoodNotes” ด้านล่างก่อนก็ได้':'')+''+
      '<a class="btn" href="'+ext+'">'+IC.out+'เปิดใน '+(IOS?'Safari':AND?'Chrome':'เบราว์เซอร์')+'</a>'+(IOS?'<small class="sub" style="display:block">ถ้ากดแล้วไม่เปิด ให้กดเมนู ⋯ มุมขวาบน แล้วเลือก “เปิดในเบราว์เซอร์” หรือ “Open in Safari”</small>':'')+'</div>':'';
    var rows=L.map(function(x,i){ return '<div class="it" data-i="'+i+'"><div class="t"><b>'+x.n+'</b><small>PDF '+x.mb+' MB</small></div><div class="ac">'+
      (canShare?'<button class="btn" type="button" data-sh>'+IC.share+'<span>แชร์ / GoodNotes</span></button>':'')+
      '<a class="btn'+(canShare?' sec':'')+'" href="'+x.u+'" download="'+x.name+'" data-sv>'+IC.dl+'บันทึก'+(canShare?'':'ลงเครื่อง')+'</a>'+
      '<a class="btn sec" href="'+x.u+'" target="_blank" rel="noopener">'+IC.eye+'เปิดอ่าน</a></div><div class="bar" hidden><i></i></div><div class="st" hidden></div></div>'; }).join('');
    d.innerHTML='<div class="bx"><header><h2>ดาวน์โหลด PDF</h2><button class="ib x" type="button" data-x aria-label="ปิด">'+IC.x+'</button></header>'+warn+
      '<p class="sub">'+(canShare?'กด “แชร์ / GoodNotes” แล้วเลือก GoodNotes, Notability หรือ “บันทึกไปยังไฟล์” ได้เลย':'กด “บันทึก” เพื่อเก็บไฟล์ลงเครื่อง หรือ “เปิดอ่าน” เพื่อดูในเบราว์เซอร์')+'</p>'+
      '<div class="fl">'+(rows||'<p class="sub">ยังไม่มีไฟล์ให้ดาวน์โหลด</p>')+'</div>'+
      '<button class="lk" type="button" data-cp>'+IC.link+'คัดลอกลิงก์หน้านี้</button></div>';
    document.body.appendChild(d); document.body.style.overflow='hidden';
    d.addEventListener('click',function(e){
      if(e.target===d||e.target.closest('[data-x]')){ closeDL(); return; }
      var it=e.target.closest('.it'), x=it&&L[+it.dataset.i];
      if(e.target.closest('[data-cp]')){ var u=location.href, b=e.target.closest('[data-cp]'), ok=function(){ b.lastChild.textContent='คัดลอกแล้ว ไปวางใน Safari หรือ Chrome ได้เลย'; };
        if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok,function(){ prompt('คัดลอกลิงก์นี้',u); }); else prompt('คัดลอกลิงก์นี้',u); return; }
      if(x&&e.target.closest('[data-sv]')) msg(it,'เริ่มดาวน์โหลดแล้ว ถ้าไม่มีอะไรเกิดขึ้น ให้กด “เปิดอ่าน” แล้วกดปุ่มแชร์ของเบราว์เซอร์');
      if(x&&e.target.closest('[data-sh]')) share(it,x,canShare);
    });
    var c=d.querySelector('.x'); if(c) c.focus();
  }
  function msg(it,t,er){ var s=it.querySelector('.st'); s.hidden=false; s.textContent=t; s.classList.toggle('er',!!er); }
  /* แชร์ต้องเรียกตอนผู้ใช้กดโดยตรง: ครั้งแรกโหลดไฟล์ก่อน (มีแถบความคืบหน้า) โหลดเสร็จกดอีกครั้งเพื่อเปิดเมนูแชร์ */
  function share(it,x,canShare){
    var btn=it.querySelector('[data-sh]'), lab=btn.querySelector('span');
    if(!canShare){ var a=document.createElement('a'); a.href=x.u; a.download=x.name; document.body.appendChild(a); a.click(); a.remove(); msg(it,'เริ่มดาวน์โหลดแล้ว'); return; }
    var f=blobs[x.u];
    if(f){ var data={files:[f],title:x.n};
      if(!navigator.canShare(data)){ msg(it,'เครื่องนี้แชร์ไฟล์ไม่ได้ ให้กด “บันทึก” หรือ “เปิดอ่าน” แทน',1); return; }
      navigator.share(data).then(function(){ msg(it,'ส่งไฟล์แล้ว'); }).catch(function(err){ if(err&&err.name!=='AbortError') msg(it,'แชร์ไม่สำเร็จ ลองกดอีกครั้ง หรือกด “บันทึก” แทน',1); });
      return; }
    if(btn.disabled) return; btn.disabled=true; lab.textContent='กำลังเตรียมไฟล์…'; var bar=it.querySelector('.bar'), bi=bar.querySelector('i'); bar.hidden=false;
    fetch(x.u).then(function(r){ if(!r.ok) throw new Error(r.status); var tot=+r.headers.get('content-length')||x.mb*1048576;
      if(!r.body||!r.body.getReader) return r.blob();
      var rd=r.body.getReader(), parts=[], got=0;
      return (function pump(){ return rd.read().then(function(s){ if(s.done) return new Blob(parts,{type:'application/pdf'}); parts.push(s.value); got+=s.value.length; bi.style.width=Math.min(100,Math.round(got/tot*100))+'%'; return pump(); }); })();
    }).then(function(b){ blobs[x.u]=new File([b],x.name,{type:'application/pdf'}); bi.style.width='100%'; btn.disabled=false; lab.textContent='พร้อมแล้ว กดเพื่อแชร์'; 
      msg(it,'ไฟล์พร้อมแล้ว กดปุ่มอีกครั้งเพื่อเลือก GoodNotes หรือบันทึกไปยังไฟล์');
    }).catch(function(){ btn.disabled=false; bar.hidden=true; lab.textContent='แชร์ / GoodNotes'; msg(it,'โหลดไฟล์ไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่ หรือกด “เปิดอ่าน”',1); });
  }

  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-pxdl],[data-dl],a[download][href$=".pdf"]'); if(!b||b.closest('#px-dl')) return;
    e.preventDefault(); e.stopPropagation(); var h=b.getAttribute('data-pxdl')||''; if(!h&&b.href) h=b.href.replace(ROOT,''); openDL(h);
  },true);
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&document.getElementById('px-dl')) closeDL(); });
  window.PX_openDL=openDL;
})();
