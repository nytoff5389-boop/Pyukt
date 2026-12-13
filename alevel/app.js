/* คลังข้อสอบ A-Level 68-69: เว็บหน้าเดียว ไม่มี backend ข้อมูลอยู่ใน data/*.json ความคืบหน้าเก็บใน localStorage */
(function(){
'use strict';
var SUBJ=[
  {s:'math1',name:'คณิตศาสตร์ประยุกต์ 1',ic:'📐',code:'61'},
  {s:'math2',name:'คณิตศาสตร์ประยุกต์ 2',ic:'📏',code:'62'},
  {s:'sci',name:'วิทยาศาสตร์ประยุกต์',ic:'🔬',code:'63'},
  {s:'phy',name:'ฟิสิกส์',ic:'🧲',code:'64'},
  {s:'chem',name:'เคมี',ic:'⚗️',code:'65'},
  {s:'bio',name:'ชีววิทยา',ic:'🧬',code:'66'},
  {s:'soc',name:'สังคมศึกษา',ic:'🏛️',code:'70'},
  {s:'thai',name:'ภาษาไทย',ic:'📖',code:'81'},
  {s:'eng',name:'ภาษาอังกฤษ',ic:'🔤',code:'82'}
];
var YEARS=[{y:'69',label:'ปี 2569 (สอบ มี.ค. 2026)'},{y:'68',label:'ปี 2568 (สอบ มี.ค. 2025)'}];
var LS='alevel.v1', RUN='alevel.run';
var $app=document.getElementById('app'), $timer=document.getElementById('timer'), $pt=document.getElementById('ptBtn'), $modal=document.getElementById('modal');
var cache={}, tick=null, catalog=null;

function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function load(){try{return JSON.parse(localStorage.getItem(LS))||{attempts:[]};}catch(e){return {attempts:[]};}}
function save(d){try{localStorage.setItem(LS,JSON.stringify(d));}catch(e){}}
function getRun(){try{return JSON.parse(localStorage.getItem(RUN));}catch(e){return null;}}
function setRun(r){try{if(r)localStorage.setItem(RUN,JSON.stringify(r));else localStorage.removeItem(RUN);}catch(e){}}
function subj(s){for(var i=0;i<SUBJ.length;i++)if(SUBJ[i].s===s)return SUBJ[i];return {name:s,ic:'📄'};}
function fmtT(sec){sec=Math.max(0,Math.round(sec));var h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return (h?h+':'+(m<10?'0':''):'')+m+':'+(s<10?'0':'')+s;}
function fmtD(t){var d=new Date(t);return d.toLocaleDateString('th-TH',{day:'numeric',month:'short'})+' '+d.toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'});}

function getCatalog(cb){
  if(catalog)return cb(catalog);
  fetch('data/catalog.json?v='+Date.now()).then(function(r){return r.json();}).then(function(c){catalog=c;cb(c);}).catch(function(){catalog={};cb(catalog);});
}
function getExam(id,cb){
  if(cache[id])return cb(cache[id]);
  $app.innerHTML='<p class="mut">กำลังโหลดข้อสอบ…</p>';
  fetch('data/'+id+'.json?v='+((catalog&&catalog[id]&&catalog[id].v)||1)).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){cache[id]=d;cb(d);})
  .catch(function(){$app.innerHTML='<div class="notice">โหลดข้อสอบไม่สำเร็จ ลองรีเฟรชอีกครั้ง</div><a class="btn ghost" href="#/">กลับหน้าแรก</a>';});
}
function stopTimer(){if(tick){clearInterval(tick);tick=null;}$timer.hidden=true;}
function showPT(exam){
  if(exam&&exam.pt){$pt.hidden=false;$pt.onclick=function(){openModal('<h3 style="margin:0 0 8px">ตารางธาตุและค่าคงที่ (จากข้อสอบต้นฉบับ ปี '+esc(exam.y)+')</h3><img src="'+esc(exam.pt)+'" alt="ตารางธาตุ">');};}
  else{$pt.hidden=true;$pt.onclick=null;}
}
function openModal(html){$modal.querySelector('.modal-body').innerHTML=html;$modal.hidden=false;}
document.addEventListener('click',function(e){var t=e.target;if(t.classList&&t.classList.contains('qimg')){openModal('<p class="mut" style="margin:0 0 6px">เลื่อน/ซูมดูได้ · แตะนอกกรอบหรือ ✕ เพื่อปิด</p><div style="overflow:auto"><img src="'+esc(t.getAttribute('src'))+'" style="width:auto;max-width:none;min-width:100%" alt=""></div>');}});
$modal.addEventListener('click',function(e){if(e.target===$modal||e.target.classList.contains('modal-x'))$modal.hidden=true;});
document.addEventListener('keydown',function(e){if(e.key==='Escape')$modal.hidden=true;});

/* ---------- หน้าแรก ---------- */
function home(y){
  stopTimer();showPT(null);
  y=y||localStorage.getItem('alevel.year')||'69';
  try{localStorage.setItem('alevel.year',y);}catch(e){}
  getCatalog(function(cat){
    var st=load(), run=getRun();
    var h='<h1>คลังข้อสอบ A-Level</h1><p class="mut">ข้อสอบจริงจาก ทปอ. (mytcas.com) พร้อมเฉลยทางการ คำอธิบายทีละขั้น จับเวลา และสถิติ</p>';
    if(run&&!run.done){var rs=subj(run.id.split('-')[1]);h+='<div class="notice">มีข้อสอบที่ทำค้างไว้: '+esc(rs.name)+' ปี '+esc(run.id.split('-')[0])+' ชุดที่ '+run.set+' <a class="btn sm" style="margin-left:8px" href="#/run/'+run.id+'/'+run.set+'/'+run.mode+'">ทำต่อ</a></div>';}
    h+='<div class="tabs">'+YEARS.map(function(o){return '<a class="tab'+(o.y===y?' on':'')+'" href="#/y/'+o.y+'">'+o.label+'</a>';}).join('')+'</div><div class="grid">';
    SUBJ.forEach(function(sj){
      var id=y+'-'+sj.s, c=cat[id];
      var best=null;st.attempts.forEach(function(a){if(a.id===id&&(best===null||a.pct>best))best=a.pct;});
      h+='<a class="card" href="#/e/'+id+'"><div class="subj-ic">'+sj.ic+'</div><div class="subj-n">'+esc(sj.name)+'</div><div class="mut">รหัส '+sj.code+(c?' · '+c.nq+' ข้อ · '+c.sets+' ชุด':' · กำลังเตรียม')+'</div>'+(best!==null?'<span class="pill ok">ดีที่สุด '+best+'%</span>':'')+'</a>';
    });
    h+='</div><p class="foot">ชุดที่ 1 คือภาพโจทย์จากไฟล์ต้นฉบับของ ทปอ. แบบไม่ดัดแปลง ชุดที่ 2 เป็นต้นไปเป็นโจทย์ดัดแปลง (เปลี่ยนตัวเลข/เนื้อหา) เพื่อฝึกแนวเดียวกัน · ข้อมูลการทำข้อสอบเก็บในเครื่องนี้เท่านั้น</p>';
    $app.innerHTML=h;window.scrollTo(0,0);
  });
}

/* ---------- หน้าเลือกชุด ---------- */
function examPage(id){
  stopTimer();
  getCatalog(function(){getExam(id,function(ex){
    showPT(ex);
    var st=load(), sj=subj(ex.s);
    var h='<a href="#/y/'+ex.y+'" class="mut">← ทุกวิชา ปี 25'+esc(ex.y)+'</a><h1>'+sj.ic+' '+esc(sj.name)+' <span class="mut">A-Level 25'+esc(ex.y)+'</span></h1>';
    h+='<p class="mut">เวลาสอบจริง '+ex.time+' นาที · ที่มา: <a href="'+esc(ex.src.url)+'" target="_blank" rel="noopener">'+esc(ex.src.name)+'</a></p>';
    if(ex.note)h+='<div class="notice">'+ex.note+'</div>';
    h+='<div class="sets">';
    ex.sets.forEach(function(set){
      var tries=st.attempts.filter(function(a){return a.id===id&&a.set===set.n;});
      var best=tries.reduce(function(m,a){return Math.max(m,a.pct);},-1);
      h+='<div class="card set"><b>ชุดที่ '+set.n+'</b> '+(set.n===1?'<span class="pill">ต้นฉบับ</span>':'<span class="pill">ดัดแปลง</span>')+'<div class="mut">'+set.q.length+' ข้อ'+(set.desc?' · '+esc(set.desc):'')+'</div>'+
        (tries.length?'<div class="mut">ทำแล้ว '+tries.length+' ครั้ง · ดีที่สุด '+best+'%</div>':'')+
        '<div class="row"><a class="btn" href="#/run/'+id+'/'+set.n+'/exam">⏱ สอบจับเวลา</a><a class="btn ghost" href="#/run/'+id+'/'+set.n+'/practice">📝 ฝึก + ดูเฉลยทันที</a></div></div>';
    });
    h+='</div>';
    $app.innerHTML=h;window.scrollTo(0,0);
  });});
}

/* ---------- ตรวจคำตอบ ---------- */
function isFree(q){return q.key==='FREE';}
function answered(q,a){if(q.t==='free')return true;if(a==null)return false;if(q.t==='sub'){return Array.isArray(a)&&a.filter(function(x){return x!=null;}).length===q.nsub;}return a!=='';}
function check(q,a){
  if(isFree(q))return true;
  if(!answered(q,a))return false;
  if(q.t==='mc')return q.key.indexOf(String(a))>=0;
  if(q.t==='num'){var v=parseFloat(String(a).replace(/,/g,''));if(isNaN(v))return false;return q.key.some(function(k){return Math.abs(v-k)<=Math.max(0.011,Math.abs(k)*0.0005);});}
  if(q.t==='sub'){for(var i=0;i<q.nsub;i++){if(q.key[i]!=='FREE'&&q.key[i].indexOf(String(a[i]))<0)return false;}return true;}
  return false;
}
function keyText(q){
  if(isFree(q))return 'ข้อนี้ ทปอ. ให้คะแนนฟรีทุกคน (ข้อสอบมีปัญหา)';
  if(q.t==='mc')return 'ตอบข้อ '+q.key.join(' หรือ ')+(q.ch?' ('+q.key.map(function(k){return q.ch[k-1]||'';}).join(' / ')+')':'');
  if(q.t==='num')return 'ตอบ '+q.key.join(' หรือ ');
  if(q.t==='sub')return q.key.map(function(k,i){return (q.n)+'.'+(i+1)+' '+(k==='FREE'?'ฟรี':k.map(function(x){return x==='1'?'ใช่':'ไม่ใช่';}).join('/'));}).join(' · ');
  return '';
}

/* ---------- ทำข้อสอบ ---------- */
function runPage(id,setN,mode,qi,review){
  getCatalog(function(){getExam(id,function(ex){
    var set=null;ex.sets.forEach(function(s){if(s.n===+setN)set=s;});
    if(!set){location.hash='#/e/'+id;return;}
    showPT(ex);
    var run=getRun();
    if(review&&(!run||!run.done||run.id!==id||run.set!==set.n)){location.hash='#/e/'+id;return;}
    if(!review&&(!run||run.id!==id||run.set!==set.n||run.mode!==mode||run.done)){
      run={id:id,set:set.n,mode:mode,ans:{},start:Date.now(),limit:mode==='exam'?ex.time*60:0,cur:0,checked:{},done:false};
      setRun(run);
    }
    if(qi!=null)run.cur=Math.max(0,Math.min(set.q.length-1,qi));
    renderRun(ex,set,run);
    stopTimer();
    if(run.done){}
    else if(mode==='exam'){
      $timer.hidden=false;
      var upd=function(){var left=run.limit-(Date.now()-run.start)/1000;$timer.textContent='⏱ '+fmtT(left);$timer.classList.toggle('low',left<300);if(left<=0){stopTimer();finish(ex,set,run,true);}};
      upd();tick=setInterval(upd,1000);
    }else{
      $timer.hidden=false;
      var up2=function(){$timer.textContent='🕒 '+fmtT((Date.now()-run.start)/1000);};up2();tick=setInterval(up2,1000);
    }
  });});
}
function qHTML(ex,set,q,run,reveal){
  var a=run.ans[q.n], h='<div class="qbox">';
  if(q.g&&ex.groups&&ex.groups[q.g]){
    h+='<details class="passage" open><summary>ข้อความ/สถานการณ์ที่ใช้ร่วมกัน</summary>'+ex.groups[q.g].map(function(src){return '<img class="qimg" loading="lazy" src="'+esc(src)+'" alt="">';}).join('')+'</details>';
  }
  if(q.img&&!q.text)h+=q.img.map(function(src){return '<img class="qimg" src="'+esc(src)+'" alt="โจทย์ข้อ '+q.n+'">';}).join('')+'<div class="zoomhint">🔍 แตะรูปเพื่อขยาย</div>'+(q.imgsrc?'<div class="src">โจทย์และรูปจาก: '+esc(q.imgsrc)+'</div>':'');
  if(q.text){
    h+='<div class="qtext">'+q.text+'</div>';
    if(q.img)h+=q.img.map(function(src){return '<img class="qimg" src="'+esc(src)+'" alt="">';}).join('');
    if(q.imgsrc)h+='<div class="src">รูปประกอบจาก: '+esc(q.imgsrc)+'</div>';
  }
  var ok=reveal?check(q,a):null;
  if(q.t==='mc'){
    if(q.ch){
      h+='<div class="choices">'+q.ch.map(function(c,i){var k=String(i+1),cls='';if(String(a)===k)cls=' sel';if(reveal){if(q.key.indexOf(k)>=0)cls=' right';else if(String(a)===k)cls=' wrong';}
        return '<button class="choice'+cls+'" data-a="'+k+'"'+(reveal?' disabled':'')+'><span class="k">'+k+'</span><span>'+c+'</span></button>';}).join('')+'</div>';
    }else{
      h+='<div class="mut" style="margin-top:8px">เลือกคำตอบ</div><div class="bubbles">';
      for(var i=1;i<=ex.nopt;i++){var k=String(i),cls='';if(String(a)===k)cls=' sel';if(reveal&&!isFree(q)){if(q.key.indexOf(k)>=0)cls=' right';else if(String(a)===k)cls=' wrong';}
        h+='<button class="bubble'+cls+'" data-a="'+k+'"'+(reveal?' disabled':'')+'>'+k+'</button>';}
      h+='</div>';
    }
  }else if(q.t==='num'){
    h+='<div class="numin"><input inputmode="decimal" placeholder="ใส่คำตอบเป็นตัวเลข" value="'+esc(a||'')+'"'+(reveal?' disabled':'')+'>'+(reveal?'<span class="pill '+(ok?'ok':'bad')+'">'+(ok?'ถูก':'ผิด')+'</span>':'')+'</div>';
  }else if(q.t==='sub'){
    h+='<div style="margin-top:8px">';
    for(var j=0;j<q.nsub;j++){var aj=a&&a[j];
      h+='<div class="subq"><span>ข้อ '+q.n+'.'+(j+1)+'</span><span class="yn">'+['1','2'].map(function(v){var cls='';if(String(aj)===v)cls=' sel';if(reveal&&q.key[j]!=='FREE'){if(q.key[j].indexOf(v)>=0)cls=' right';else if(String(aj)===v)cls=' wrong';}
        return '<button class="bubble'+cls+'" style="width:auto;padding:0 14px" data-sub="'+j+'" data-a="'+v+'"'+(reveal?' disabled':'')+'>'+(v==='1'?'ใช่':'ไม่ใช่')+'</button>';}).join('')+'</span></div>';}
    h+='</div>';
  }
  if(reveal){
    h+='<div class="exp"><h4>'+(isFree(q)?'ℹ️ ':(ok?'✅ ตอบถูก':'❌ ยังไม่ถูก'))+'</h4><p class="ans">เฉลย: '+esc(keyText(q))+'</p>'+(q.exp?q.exp:'<p class="mut">คำอธิบายข้อนี้กำลังเพิ่มเติม</p>')+'</div>';
  }
  return h+'</div>';
}
function renderRun(ex,set,run){
  var q=set.q[run.cur], sj=subj(ex.s);
  var reveal=run.done||(run.mode==='practice'&&run.checked[q.n]);
  var nAns=set.q.filter(function(x){return answered(x,run.ans[x.n]);}).length;
  var h='<div class="qhead"><div><a class="mut" href="#/e/'+ex.id+'">← '+esc(sj.name)+' 25'+esc(ex.y)+'</a><div><b>ชุดที่ '+set.n+'</b> · '+(run.mode==='exam'?'โหมดสอบ':'โหมดฝึก')+' · ตอบแล้ว '+nAns+'/'+set.q.length+'</div></div></div>';
  h+='<h2 style="margin-top:0">ข้อ '+q.n+(q.from?' <span class="mut" style="font-size:14px;font-weight:400">· แนวเดียวกับข้อ '+q.from+' ของต้นฉบับ</span>':'')+'</h2>';
  h+=qHTML(ex,set,q,run,reveal);
  if(run.mode==='practice'&&!reveal)h+='<div style="margin-top:10px"><button class="btn" id="chk"'+(answered(q,run.ans[q.n])||isFree(q)?'':' disabled')+'>ตรวจคำตอบ + ดูเฉลย</button></div>';
  h+='<div class="navgrid">'+set.q.map(function(x,i){var cls='';if(answered(x,run.ans[x.n]))cls='done';if(run.done||(run.mode==='practice'&&run.checked[x.n]))cls=isFree(x)?'free':(check(x,run.ans[x.n])?'right':'wrong');if(i===run.cur)cls+=' cur';return '<button class="'+cls+'" data-go="'+i+'">'+x.n+'</button>';}).join('')+'</div>';
  h+='<div class="bar"><div class="bar-in"><button class="btn ghost" id="prev"'+(run.cur===0?' disabled':'')+'>← ก่อนหน้า</button>'+
    (run.done?'<a class="btn ghost" href="#/result">สรุปผล</a>':'<button class="btn ghost" id="fin">ส่งคำตอบ</button>')+
    '<button class="btn" id="next"'+(run.cur===set.q.length-1?' disabled':'')+'>ถัดไป →</button></div></div>';
  $app.innerHTML=h;window.scrollTo(0,0);
  function go(i){run.cur=i;setRun(run);renderRun(ex,set,run);}
  $app.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){go(+b.dataset.go);};});
  var pv=document.getElementById('prev'),nx=document.getElementById('next'),fn=document.getElementById('fin'),ck=document.getElementById('chk');
  pv.onclick=function(){go(run.cur-1);};nx.onclick=function(){go(run.cur+1);};
  if(fn)fn.onclick=function(){
    var left=set.q.length-set.q.filter(function(x){return answered(x,run.ans[x.n]);}).length;
    if(left>0&&!window.confirm('ยังไม่ได้ตอบ '+left+' ข้อ ต้องการส่งคำตอบเลยไหม'))return;
    finish(ex,set,run,false);
  };
  if(ck)ck.onclick=function(){run.checked[q.n]=1;setRun(run);renderRun(ex,set,run);};
  if(reveal)return;
  $app.querySelectorAll('.qbox [data-a]').forEach(function(b){b.onclick=function(){
    if(b.dataset.sub!=null){var arr=run.ans[q.n]||[];arr[+b.dataset.sub]=b.dataset.a;run.ans[q.n]=arr;}
    else run.ans[q.n]=b.dataset.a;
    setRun(run);renderRun(ex,set,run);
  };});
  var inp=$app.querySelector('.numin input');
  if(inp)inp.oninput=function(){run.ans[q.n]=inp.value.trim();setRun(run);if(ck)ck.disabled=!inp.value.trim();};
}
function finish(ex,set,run,timeout){
  stopTimer();
  var secs=Math.round((Date.now()-run.start)/1000);if(run.limit)secs=Math.min(secs,run.limit);
  var right=0,wrong=[];
  set.q.forEach(function(q){if(check(q,run.ans[q.n]))right++;else wrong.push(q.n);});
  var pct=Math.round(right*100/set.q.length);
  var st=load();
  st.attempts.push({id:ex.id,set:set.n,mode:run.mode,right:right,total:set.q.length,pct:pct,secs:secs,at:Date.now(),wrong:wrong});
  save(st);
  run.done=true;run.cur=0;run.result={right:right,pct:pct,secs:secs,timeout:timeout};setRun(run);
  location.hash='#/result';
}
function resultPage(){
  var run=getRun();if(!run||!run.done){location.hash='#/';return;}
  getCatalog(function(){getExam(run.id,function(ex){
    stopTimer();showPT(ex);
    var set=ex.sets.filter(function(s){return s.n===run.set;})[0], r=run.result, sj=subj(ex.s);
    var st=load(), prev=st.attempts.filter(function(a){return a.id===run.id&&a.set===run.set;});
    var h='<h1>ผลการทำข้อสอบ</h1><p class="mut">'+esc(sj.name)+' A-Level 25'+esc(ex.y)+' · ชุดที่ '+set.n+(r.timeout?' · หมดเวลา ส่งอัตโนมัติ':'')+'</p>';
    h+='<div class="card"><div class="score">'+r.pct+'%</div><div>ถูก '+r.right+' จาก '+set.q.length+' ข้อ</div></div>';
    h+='<div class="kpis"><div class="card kpi"><div class="v">'+fmtT(r.secs)+'</div><div class="l">เวลาที่ใช้</div></div><div class="card kpi"><div class="v">'+fmtT(r.secs/set.q.length)+'</div><div class="l">เฉลี่ยต่อข้อ</div></div><div class="card kpi"><div class="v">'+prev.length+'</div><div class="l">ครั้งที่ทำชุดนี้</div></div><div class="card kpi"><div class="v">'+Math.max.apply(null,prev.map(function(a){return a.pct;}))+'%</div><div class="l">คะแนนดีที่สุด</div></div></div>';
    h+='<h2>ทบทวนรายข้อ</h2><div class="navgrid">'+set.q.map(function(q,i){var cls=isFree(q)?'free':(check(q,run.ans[q.n])?'right':'wrong');return '<a class="btn ghost sm '+cls+'" style="justify-content:center" href="#/run/'+run.id+'/'+run.set+'/'+run.mode+'/'+i+'/r">'+q.n+'</a>';}).join('')+'</div>';
    h+='<p class="mut">สีเขียว = ถูก · สีแดง = ผิด/ไม่ได้ตอบ · กดเลขข้อเพื่อดูเฉลยละเอียด</p><div class="set"><div class="row"><a class="btn" href="#/run/'+run.id+'/'+run.set+'/'+run.mode+'/0/r">ดูเฉลยทั้งหมด</a><a class="btn ghost" href="#/e/'+run.id+'">เลือกชุดอื่น</a><a class="btn ghost" href="#/stats">📊 สถิติ</a></div></div>';
    $app.innerHTML=h;window.scrollTo(0,0);
  });});
}

/* ---------- สถิติ ---------- */
function statsPage(){
  stopTimer();showPT(null);
  var st=load(), A=st.attempts;
  var h='<h1>📊 สถิติของฉัน</h1>';
  if(!A.length){$app.innerHTML=h+'<div class="card">ยังไม่มีประวัติการทำข้อสอบ เริ่มทำชุดแรกได้ที่<a href="#/"> หน้าแรก</a></div>';return;}
  var tot=A.reduce(function(s,a){return s+a.total;},0), right=A.reduce(function(s,a){return s+a.right;},0), secs=A.reduce(function(s,a){return s+a.secs;},0);
  h+='<div class="kpis"><div class="card kpi"><div class="v">'+A.length+'</div><div class="l">ชุดที่ทำ</div></div><div class="card kpi"><div class="v">'+tot+'</div><div class="l">ข้อที่ทำทั้งหมด</div></div><div class="card kpi"><div class="v">'+Math.round(right*100/tot)+'%</div><div class="l">ความแม่นยำรวม</div></div><div class="card kpi"><div class="v">'+fmtT(secs)+'</div><div class="l">เวลาฝึกรวม</div></div></div>';
  h+='<h2>รายวิชา</h2><div class="card"><table><tr><th>วิชา</th><th>ครั้ง</th><th>เฉลี่ย</th><th>ดีที่สุด</th><th></th></tr>';
  var by={};A.forEach(function(a){(by[a.id]=by[a.id]||[]).push(a);});
  Object.keys(by).sort().reverse().forEach(function(id){var L=by[id],avg=Math.round(L.reduce(function(s,a){return s+a.pct;},0)/L.length),best=Math.max.apply(null,L.map(function(a){return a.pct;}));
    h+='<tr><td><a href="#/e/'+id+'">'+subj(id.split('-')[1]).ic+' '+esc(subj(id.split('-')[1]).name)+' 25'+id.split('-')[0]+'</a></td><td>'+L.length+'</td><td>'+avg+'%</td><td>'+best+'%</td><td style="width:30%"><div class="hbar"><i style="width:'+avg+'%"></i></div></td></tr>';});
  h+='</table></div>';
  h+='<h2>ประวัติล่าสุด</h2><div class="card"><table><tr><th>เมื่อ</th><th>ข้อสอบ</th><th>คะแนน</th><th>เวลา</th></tr>';
  A.slice().reverse().slice(0,25).forEach(function(a){h+='<tr><td>'+fmtD(a.at)+'</td><td>'+esc(subj(a.id.split('-')[1]).name)+' 25'+a.id.split('-')[0]+' ชุด '+a.set+' <span class="pill">'+(a.mode==='exam'?'สอบ':'ฝึก')+'</span></td><td>'+a.right+'/'+a.total+' ('+a.pct+'%)</td><td>'+fmtT(a.secs)+'</td></tr>';});
  h+='</table></div>';
  var miss={};A.forEach(function(a){(a.wrong||[]).forEach(function(n){var k=a.id+'|'+a.set+'|'+n;miss[k]=(miss[k]||0)+1;});});
  var top=Object.keys(miss).sort(function(x,y){return miss[y]-miss[x];}).slice(0,12);
  if(top.length){h+='<h2>ข้อที่พลาดบ่อย</h2><div class="card">'+top.map(function(k){var p=k.split('|');return '<span class="pill bad">'+esc(subj(p[0].split('-')[1]).name)+' 25'+p[0].split('-')[0]+' ชุด '+p[1]+' ข้อ '+p[2]+' ×'+miss[k]+'</span>';}).join(' ')+'</div>';}
  h+='<p style="margin-top:20px"><button class="btn ghost sm" id="clr">ล้างสถิติทั้งหมด</button></p>';
  $app.innerHTML=h;window.scrollTo(0,0);
  document.getElementById('clr').onclick=function(){if(window.confirm('ล้างประวัติทั้งหมดในเครื่องนี้?')){save({attempts:[]});statsPage();}};
}

function route(){
  var p=location.hash.replace(/^#\/?/,'').split('/');
  if(p[0]==='y')return home(p[1]);
  if(p[0]==='e')return examPage(p[1]);
  if(p[0]==='run')return runPage(p[1],p[2],p[3]==='practice'?'practice':'exam',p[4]!=null&&p[4]!==''?+p[4]:null,p[5]==='r');
  if(p[0]==='result')return resultPage();
  if(p[0]==='stats')return statsPage();
  home();
}
window.addEventListener('hashchange',route);
route();
})();
