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
var lessons=null;
function getLessons(cb){if(lessons)return cb(lessons);fetch('data/lessons.json?v='+Date.now()).then(function(r){return r.json();}).then(function(d){lessons=d;cb(d);}).catch(function(){lessons={};cb(lessons);});}
/* ---------- บทปูเนื้อหา ---------- */

/* บทเรียนที่เกี่ยวข้องในหน้าเฉลย: จับคู่คำสำคัญของบทกับโจทย์และเฉลย */
function pickChapter(cs,q){
  var t=((q.pass||'')+' '+(q.text||'')+' '+(q.ch||[]).join(' ')+' '+(q.exp||'')).replace(/<[^>]+>/g,' ').toLowerCase();
  var best=null,bs=0;
  cs.forEach(function(c){var sc=0;(c.kw||[]).forEach(function(k){var i=-1,kk=k.toLowerCase();while((i=t.indexOf(kk,i+1))>=0)sc++;});if(sc>bs){bs=sc;best=c;}});
  return best;
}
function fillLesson(el,ex,q){
  getLessons(function(L){
    var cs=(L&&L[ex.s])||[];if(!cs.length)return;
    var c=pickChapter(cs,q),back=' onclick="sessionStorage.setItem(\'alevel.learnback\',location.hash)"';
    var h='<div class="relles">';
    if(c){
      h+='<h4>📚 ปูเนื้อหาที่เกี่ยวข้อง: '+esc(c.t)+'</h4><details><summary>สรุปเนื้อหา (Claude เรียบเรียง)</summary><div class="lesson">'+c.b+'</div></details>';
      h+='<div class="sm"><b>🎬 คลิปสอน</b><ul class="llist">'+c.vids.map(function(v){return '<li><a href="'+esc(v.u)+'" target="_blank" rel="noopener">▶ '+esc(v.t.replace(/^\*+\s*/,''))+'</a>'+(v.draft?' <span class="good">(พี่คนนี้ของดี)</span>':'')+'</li>';}).join('')+'</ul>';
      h+='<b>🔗 อ่านเพิ่ม</b><ul class="llist">'+c.links.map(function(v){return '<li><a href="'+esc(v.u)+'" target="_blank" rel="noopener">'+esc(v.t)+'</a></li>';}).join('')+'</ul></div>';
      h+='<p class="sm"><a href="#/learn/'+ex.s+'/'+c.id+'"'+back+'>เปิดบทนี้เต็มหน้า</a> · <a href="#/learn/'+ex.s+'"'+back+'>ดูทุกบทของวิชานี้</a></p>';
    }else{
      h+='<h4>📚 ปูเนื้อหา + คลิปของวิชานี้</h4><div class="sm">เลือกบทที่ตรงกับข้อนี้</div><div class="lchips">'+cs.map(function(c){return '<a class="chip" href="#/learn/'+ex.s+'/'+c.id+'"'+back+'>'+esc(c.t)+'</a>';}).join('')+'</div>';
    }
    el.innerHTML=h+'</div>';
    el.querySelectorAll('.lesson').forEach(function(x){mathify(x,/^math/.test(ex.s));});
  });
}
function learnPage(s,cid){
  stopTimer();if($pt)$pt.hidden=true;
  getLessons(function(L){
    var list=L[s]||[], sj=subj(s), h='';
    var back=sessionStorage.getItem('alevel.learnback')||'#/';
    if(!cid){
      h+='<a class="mut" href="'+esc(back)+'">← กลับ</a><h1>📚 ปูเนื้อหา '+esc(sj.name)+'</h1><p class="mut">สรุปเนื้อหาที่ออกสอบตามโครงสร้างข้อสอบของ ทปอ. พร้อมลิงก์อ่านเพิ่มและคลิปสอน</p><div class="lgrid">';
      list.forEach(function(c,i){h+='<a class="card lcard" href="#/learn/'+s+'/'+c.id+'"><span class="lno">'+(i+1)+'</span><b>'+esc(c.t)+'</b><span class="mut sm">'+esc(c.p)+'</span></a>';});
      h+='</div>';
    }else{
      var i=list.map(function(c){return c.id;}).indexOf(cid), c=list[i];
      if(!c){location.hash='#/learn/'+s;return;}
      h+='<a class="mut" href="#/learn/'+s+'">← ทุกบทของ '+esc(sj.name)+'</a><h1>'+esc(c.t)+'</h1><div class="mut">'+esc(sj.name)+' · '+esc(c.p)+'</div>';
      h+='<div class="paper lesson"><div class="lh">สรุปเนื้อหา (Claude เรียบเรียง)</div>'+c.b+'</div>';
      h+='<h2>🎬 คลิปสอน</h2><ul class="llist">'+c.vids.map(function(v){return '<li><a href="'+esc(v.u)+'" target="_blank" rel="noopener">▶ '+esc(v.t.replace(/^\*+\s*/,''))+'</a>'+(v.draft?' <span class="good">(พี่คนนี้ของดี)</span>':'')+'</li>';}).join('')+'</ul>';
      h+='<h2>🔗 อ่านเพิ่ม</h2><ul class="llist">'+c.links.map(function(v){return '<li><a href="'+esc(v.u)+'" target="_blank" rel="noopener">'+esc(v.t)+'</a></li>';}).join('')+'</ul>';
      h+='<div class="actions">'+(i>0?'<a class="btn ghost" href="#/learn/'+s+'/'+list[i-1].id+'">← บทก่อน</a>':'')+(i<list.length-1?'<a class="btn" href="#/learn/'+s+'/'+list[i+1].id+'">บทถัดไป →</a>':'')+'</div>';
    }
    $app.innerHTML=h;window.scrollTo(0,0);
    var el=$app.querySelector('.lesson');if(el)mathify(el,/^math/.test(s));
  });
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
    h+='<label class="shuf"><input type="checkbox" id="shuf"'+(shufOn()?' checked':'')+'> 🔀 สุ่มสลับลำดับข้อและตัวเลือก (ไม่ซ้ำกับรอบก่อน)</label>';
    h+='<div class="sets">';
    ex.sets.forEach(function(set){
      var tries=st.attempts.filter(function(a){return a.id===id&&a.set===set.n;});
      var best=tries.reduce(function(m,a){return Math.max(m,a.pct);},-1);
      h+='<div class="card set"><b>ชุดที่ '+set.n+'</b> '+(set.n===1?'<span class="pill">ต้นฉบับ</span>':'<span class="pill">ดัดแปลง</span>')+'<div class="mut">'+set.q.length+' ข้อ'+(set.desc?' · '+esc(set.desc):'')+'</div>'+
        (tries.length?'<div class="mut">ทำแล้ว '+tries.length+' ครั้ง · ดีที่สุด '+best+'%</div>':'')+
        '<div class="row"><a class="btn" href="#/run/'+id+'/'+set.n+'/exam">⏱ สอบจับเวลา</a><a class="btn ghost" href="#/run/'+id+'/'+set.n+'/practice">📝 ฝึก</a></div></div>';
    });
    h+='</div>';
    h+='<a class="card learnbox" href="#/learn/'+ex.s+'" onclick="sessionStorage.setItem(\'alevel.learnback\',location.hash)">📚 <b>ปูเนื้อหาวิชานี้</b><span class="mut sm"> สรุปทุกบท + ลิงก์อ่านเพิ่ม + คลิปสอน</span></a>';
    $app.innerHTML=h;window.scrollTo(0,0);
    document.getElementById('shuf').onchange=function(){try{localStorage.setItem('alevel.shuffle',this.checked?'1':'0');}catch(e){}};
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
  if(isFree(q))return 'ฟรีทุกคน';
  if(q.t==='mc')return q.ch?q.key.map(function(k){return q.ch[k-1]||'';}).join(' หรือ '):'ข้อ '+q.key.join(' หรือ ');
  if(q.t==='num')return 'ตอบ '+q.key.join(' หรือ ');
  if(q.t==='sub')return q.key.map(function(k,i){return (q.dn||q.n)+'.'+(i+1)+' '+(k==='FREE'?'ฟรี':k.map(function(x){return x==='1'?'ใช่':'ไม่ใช่';}).join('/'));}).join(' · ');
  return '';
}


/* เศษส่วนซ้อนระดับ HTML: รองรับวงเล็บ/ยกกำลัง/ตัวห้อยที่ข้ามแท็ก */
function htmlFrac(h){
  if(h.indexOf('/')<0)return h;
  var U=[],i=0,j;
  while(i<h.length){var c=h.charAt(i);
    if(c==='<'){j=h.indexOf('>',i);if(j<0)j=h.length-1;U.push({g:1,s:h.slice(i,j+1)});i=j+1;}
    else if(c==='&'){j=h.indexOf(';',i);if(j>i&&j-i<9){U.push({g:0,s:h.slice(i,j+1)});i=j+1;}else{U.push({g:0,s:c});i++;}}
    else{U.push({g:0,s:c});i++;}}
  var TOK=/^[0-9A-Za-z.%°πθλμΔΦΩℰψωσαβρτφγεηνκ′₀₁₂₃₄₅₆₇₈₉²³⁴⁵⁶⁷⁸⁹⁰¹ⁿ฀-๿!]$/;
  function isTok(u){return u.g===2||(!u.g&&TOK.test(u.s));}
  function openOf(q){var d=0;for(var r=q;r>=0;r--){var u=U[r];if(u.g!==1)continue;if(/^<\/(sup|sub)/.test(u.s))d++;else if(/^<(sup|sub)/.test(u.s)){d--;if(!d)return r;}}return -1;}
  function closeOf(q){var d=0;for(var r=q;r<U.length;r++){var u=U[r];if(u.g!==1)continue;if(/^<(sup|sub)/.test(u.s))d++;else if(/^<\/(sup|sub)/.test(u.s)){d--;if(!d)return r;}}return -1;}
  var PAIR={')':'(',']':'[','|':'|'},PAIRF={'(':')','[':']','|':'|'};
  function backMatch(q){var cl=U[q].s,op=PAIR[cl],d=0;for(var r=q;r>=0;r--){var u=U[r];if(u.g)continue;if(op==='|'){if(r<q&&u.s==='|')return r;continue;}if(u.s===cl)d++;else if(u.s===op){d--;if(!d)return r;}}return -1;}
  function fwdMatch(q){var op=U[q].s,cl=PAIRF[op],d=0;for(var r=q;r<U.length;r++){var u=U[r];if(u.g)continue;if(op==='|'){if(r>q&&u.s==='|')return r;continue;}if(u.s===op)d++;else if(u.s===cl){d--;if(!d)return r;}}return -1;}
  function vis(a,b){var t='';for(var r=a;r<=b;r++)if(!U[r].g)t+=U[r].s;else if(U[r].g===2)t+='x';return t;}
  function join(a,b){var t='';for(var r=a;r<=b;r++)t+=U[r].s;return t;}
  function strip(a,b){ /* ตัดวงเล็บนอกสุดถ้าครอบทั้งก้อน */
    if(!U[a].g&&(U[a].s==='('||U[a].s==='[')&&fwdMatch(a)===b)return join(a+1,b-1);return join(a,b);}
  for(var k=0;k<U.length;k++){
    if(U[k].g||U[k].s!=='/')continue;
    var p=k-1,m;
    while(p>=0){var u=U[p];
      if(u.g===1&&/^<\/(sup|sub)/.test(u.s)){m=openOf(p);if(m<0)break;p=m-1;continue;}
      if(!u.g&&PAIR[u.s]){m=backMatch(p);if(m<0)break;p=m-1;if(p>=0&&U[p].s==='√')p--;continue;}
      if(isTok(u)){p--;continue;}
      break;}
    var L=p+1;
    var r=k+1;if(r<U.length&&U[r].s==='–')r++;
    while(r<U.length){var v=U[r];
      if(!v.g&&v.s==='√'){r++;continue;}
      if(v.g===1&&/^<(sup|sub)/.test(v.s)){m=closeOf(r);if(m<0)break;r=m+1;continue;}
      if(!v.g&&PAIRF[v.s]){m=fwdMatch(r);if(m<0)break;r=m+1;continue;}
      if(isTok(v)){r++;continue;}
      break;}
    var R=r-1;
    if(L>k-1||R<k+1)continue;
    var nv=vis(L,k-1),dv=vis(k+1,R);
    if(!/[^\s]/.test(nv)||!/[^\s]/.test(dv))continue;
    if(/^\d+(\.\d+)?$/.test(nv)&&/^[A-Za-z]{2,}$/.test(dv))continue;
    var num=htmlFrac(strip(L,k-1)),den=htmlFrac(strip(k+1,R));
    var fr={g:2,s:'<span class="frac"><span>'+num+'</span><span>'+den+'</span></span>'};
    U.splice(L,R-L+1,fr);k=L;
  }
  return U.map(function(u){return u.s;}).join('');
}

/* ---------- จัดรูปคณิตแบบกระดาษ ทปอ. (เศษส่วนซ้อน / ตัวแปรเอียง) ---------- */
var FRAC=/(^|[^\w.\/])(–?\d+(?:\.\d+)?|[a-z])\/(\d+(?:\.\d+)?|[a-z])(?![\w\/]|\.\d)/g;
function mathify(root,isMath){
  if(!root)return;
  if(root.innerHTML.indexOf('/')>=0){var nh=htmlFrac(root.innerHTML);if(nh!==root.innerHTML)root.innerHTML=nh;}
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),nodes=[],n;
  while((n=walker.nextNode()))nodes.push(n);
  function e(x){return x.replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c];});}
  function it(x){x=e(x);return isMath?x.replace(/(^|[^A-Za-z])([a-zA-Z])(?![A-Za-z])/g,function(m,p,v){return p+'<i class="v">'+v+'</i>';}):x;}
  function nb(x){return x.replace(/ ([=≥≤<>|+×÷≠≈∈∉⊂∪∩→]|–(?= )) /g,'\u00a0$1\u00a0').replace(/\{ /g,'{\u00a0').replace(/ \}/g,'\u00a0}');}
  function fr(s){ /* เศษส่วนซ้อน: a/b, (…)/b, a/(…), (…)/(…) */
    var out='',last=0,i,TOK=/[0-9A-Za-z.²³⁴⁵⁶⁷⁸⁹⁰¹ⁿπθλμΔ′₀₁₂₃₄]/;
    for(i=0;i<s.length;i++){
      if(s.charAt(i)!=='/')continue;
      var L=i-1,R=i+1,lp=false,rp=false,d,k;
      if(s.charAt(L)===')'){d=0;for(k=L;k>=last;k--){if(s.charAt(k)===')')d++;else if(s.charAt(k)==='('){d--;if(!d)break;}}if(k<last||d)continue;L=k;lp=true;}
      else{k=L;while(k>=last&&TOK.test(s.charAt(k)))k--;if(k===L)continue;L=k+1;}
      if(s.charAt(R)==='('){d=0;for(k=R;k<s.length;k++){if(s.charAt(k)==='(')d++;else if(s.charAt(k)===')'){d--;if(!d)break;}}if(k>=s.length)continue;var Re=k+1;rp=true;}
      else{k=R;if(s.charAt(k)==='–')k++;while(k<s.length&&TOK.test(s.charAt(k)))k++;if(k===R)continue;var Re=k;}
      var num=s.slice(L,i),den=s.slice(R,Re);
      if(lp)num=num.slice(1,-1);if(rp)den=den.slice(1,-1);
      if(/^[A-Za-z]+$/.test(num)&&/^[A-Za-z]+$/.test(den))continue;          /* หน่วย m/s, km/h */
      if(/[฀-๿]/.test(num+den))continue;
      if(!lp&&/^\d+(\.\d+)?$/.test(num)&&/^[A-Za-z]{2,}$/.test(den))continue;   /* 3 m/s ไม่ใช่ */
      if(L>0&&/[A-Za-z0-9.\/]/.test(s.charAt(L-1))&&!lp)continue;
      if(Re<s.length&&s.charAt(Re)==='/')continue;
      out+=it(s.slice(last,L))+'<span class="frac"><span>'+conv(num)+'</span><span>'+conv(den)+'</span></span>';
      last=Re;i=Re-1;
    }
    return out+it(s.slice(last));
  }
  function conv(s){ /* √(...) และ √n → รากที่มีขีดคลุม */
    var out='',i=0,j;
    while((j=s.indexOf('√',i))>=0){
      var inner=null,end=j+1;
      if(s.charAt(j+1)==='('){
        var d=0,k;for(k=j+1;k<s.length;k++){var c=s.charAt(k);if(c==='(')d++;else if(c===')'){d--;if(!d)break;}}
        if(k<s.length){inner=s.slice(j+2,k);end=k+1;}
      }else{
        var mm=/^(\d+(?:\.\d+)?|[a-zA-Zπ])/.exec(s.slice(j+1));
        if(mm){inner=mm[1];end=j+1+mm[1].length;}
      }
      if(inner===null){out+=fr(s.slice(i,j+1));i=j+1;continue;}
      out+=fr(s.slice(i,j))+'<span class="sqrt"><svg class="rad" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.5 12.5 L3 11 L6 19.3 L10 0.6"/></svg><span class="rc">'+conv(inner)+'</span></span>';
      i=end;
    }
    return out+fr(s.slice(i));
  }
  nodes.forEach(function(t){
    var p=t.parentNode;if(!p||(p.closest&&p.closest('i.v,.qno,.sqrt')))return;
    var s=nb(t.nodeValue),out=conv(s);
    if(out===e(s)&&s===t.nodeValue)return;
    var span=document.createElement('span');span.innerHTML=out;
    while(span.firstChild)p.insertBefore(span.firstChild,t);p.removeChild(t);
  });
}

window.__mathify=mathify;
/* ---------- ทำข้อสอบ ---------- */
var SHAPES=['▲','◆','●','■','★'];

/* ---------- สุ่มลำดับข้อ/ตัวเลือก (ไม่ซ้ำรอบก่อน) ---------- */
function shufOn(){try{return localStorage.getItem('alevel.shuffle')!=='0';}catch(e){return true;}}
function shuffleArr(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function rangeN(n){var a=[];for(var i=0;i<n;i++)a.push(i);return a;}
function mkOrder(key,n){var last=null;try{last=localStorage.getItem(key);}catch(e){}
  var o,t=0;do{o=shuffleArr(rangeN(n));t++;}while(t<50&&n>1&&(o.join(',')===last||o.join(',')===rangeN(n).join(',')));
  try{localStorage.setItem(key,o.join(','));}catch(e){}return o;}
function canShufCh(q){return !q.qimg&&q.t==='mc'&&q.ch&&q.ch.length>1&&Array.isArray(q.key)&&q.key[0]!=='FREE'&&!/ข้อ\s*\d/.test(q.exp||'')&&!q.ch.some(function(c){return /ข้อ\s*\d|ทุกข้อ|ถูกทั้ง|ไม่มีข้อ/.test(c);});}
function newOrder(id,set){
  var r={order:mkOrder('alevel.lastorder.'+id+'.'+set.n,set.q.length),chp:{}};
  set.q.forEach(function(q){if(canShufCh(q))r.chp[q.n]=mkOrder('alevel.lastch.'+id+'.'+set.n+'.'+q.n,q.ch.length);});
  return r;}
function viewSet(set,run){
  if(!run||!run.order||run.order.length!==set.q.length)return set;
  return {n:set.n,desc:set.desc,q:run.order.map(function(i,pos){
    var q=JSON.parse(JSON.stringify(set.q[i]));q.dn=pos+1;var p=run.chp&&run.chp[q.n];
    if(p&&q.ch&&p.length===q.ch.length){var ch=p.map(function(k){return q.ch[k];});q.key=q.key.map(function(k){return String(p.indexOf(+k-1)+1);});q.ch=ch;}
    return q;})};
}
function runPage(id,setN,mode,qi,review){
  getCatalog(function(){getExam(id,function(ex){
    var set=null;ex.sets.forEach(function(s){if(s.n===+setN)set=s;});
    if(!set){location.hash='#/e/'+id;return;}
    showPT(ex);
    var run=getRun();
    if(review&&(!run||!run.done||run.id!==id||run.set!==set.n)){location.hash='#/e/'+id;return;}
    if(!review&&(!run||run.id!==id||run.set!==set.n||run.mode!==mode||run.done)){
      run={id:id,set:set.n,mode:mode,ans:{},start:Date.now(),limit:mode==='exam'?ex.time*60:0,cur:0,checked:{},exp:{},done:false};
      if(shufOn()){var o=newOrder(id,set);run.order=o.order;run.chp=o.chp;}
      setRun(run);
    }
    set=viewSet(set,run);
    run.exp=run.exp||{};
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
  var a=run.ans[q.n], paper=!!q.text, h='';
  if(q.g&&ex.groups&&ex.groups[q.g]){
    h+='<details class="passage" open><summary>ข้อความ/สถานการณ์ที่ใช้ร่วมกัน</summary>'+ex.groups[q.g].map(function(src){return '<img class="qimg" loading="lazy" src="'+esc(src)+'" alt="">';}).join('')+'</details>';
  }
  if(q.passimg)h+='<details class="passage" open><summary>ข้อความ/สถานการณ์ที่ใช้ร่วมกัน</summary><div class="paper" style="padding:8px"><img class="qimg" src="'+esc(q.passimg)+'" alt="ข้อความที่ใช้ร่วมกัน"></div></details>';
  else if(q.pass)h+='<details class="passage" open><summary>ข้อความ/สถานการณ์ที่ใช้ร่วมกัน</summary><div class="paper ptext">'+q.pass+'</div></details>';
  if(q.qimg){
    h+='<div class="paper" style="padding:8px"><img class="qimg" src="'+esc(q.qimg)+'" alt="โจทย์ข้อ '+(q.dn||q.n)+'">'+(q.img||[]).map(function(src){return '<img class="qimg" src="'+esc(src)+'" alt="">';}).join('')+'</div><div class="zoomhint">🔍 แตะรูปเพื่อขยาย</div>'+(q.imgsrc?'<div class="src">รูปประกอบจาก: '+esc(q.imgsrc)+'</div>':'');
  }else if(paper){
    h+='<div class="paper"><div class="qtext"><span class="qno">'+(q.dn||q.n)+'.</span>'+q.text+'</div>';
    if(q.fig)h+='<div class="figslot"></div>';
    if(q.img)h+=q.img.map(function(src){return '<img class="qimg" src="'+esc(src)+'" alt="">';}).join('');
    h+='</div>';
    if(q.imgsrc)h+='<div class="src">รูปประกอบจาก: '+esc(q.imgsrc)+'</div>';
  }else if(q.img){
    h+='<div class="paper" style="padding:8px">'+q.img.map(function(src){return '<img class="qimg" src="'+esc(src)+'" alt="โจทย์ข้อ '+q.n+'">';}).join('')+'</div><div class="zoomhint">🔍 แตะรูปเพื่อขยาย</div>'+(q.imgsrc?'<div class="src">โจทย์และรูปจาก: '+esc(q.imgsrc)+'</div>':'');
  }
  var ok=reveal?check(q,a):null;
  function tcls(k){var c='';if(String(a)===k)c+=' sel';if(reveal&&!isFree(q)){if(q.key.indexOf(k)>=0)c+=' right';else if(String(a)===k)c+=' wrong';}return c;}
  function mark(k){if(!reveal||isFree(q))return '';if(q.key.indexOf(k)>=0)return '<span class="mark">✔</span>';if(String(a)===k)return '<span class="mark">✘</span>';return '';}
  if(q.t==='mc'){
    var opts=(q.ch&&!q.qimg)?q.ch:null, nopt=q.ch?q.ch.length:ex.nopt;
    h+='<div class="tiles'+(nopt%2?' five':'')+(reveal?' revealed':'')+'">';
    for(var i=0;i<nopt;i++){var k=String(i+1);
      h+=opts?'<button class="tile c'+(i%5)+tcls(k)+'" data-a="'+k+'"'+(reveal?' disabled':'')+'><span class="sh">'+k+')'+'</span><span class="tx">'+opts[i]+'</span>'+mark(k)+'</button>'
             :'<button class="tile num c'+(i%5)+tcls(k)+'" data-a="'+k+'"'+(reveal?' disabled':'')+'>'+k+mark(k)+'</button>';}
    h+='</div>';
  }else if(q.t==='num'){
    h+='<div class="numin"><input inputmode="decimal" placeholder="ใส่คำตอบเป็นตัวเลข" value="'+esc(a||'')+'"'+(reveal?' disabled':'')+'>'+(reveal?'':'<button class="btn" id="numok">ตอบ</button>')+'</div>';
  }else if(q.t==='sub'){
    h+='<div style="margin-top:8px">';
    for(var j=0;j<q.nsub;j++){var aj=a&&a[j];
      h+='<div class="subq"><span>ข้อ '+(q.dn||q.n)+'.'+(j+1)+'</span><span class="yn">'+['1','2'].map(function(v,vi){var c='';if(String(aj)===v)c+=' sel';if(reveal&&q.key[j]!=='FREE'){if(q.key[j].indexOf(v)>=0)c+=' right';else if(String(aj)===v)c+=' wrong';}
        return '<button class="tile c'+(vi?0:3)+c+'" data-sub="'+j+'" data-a="'+v+'"'+(reveal?' disabled':'')+'>'+(v==='1'?'ใช่':'ไม่ใช่')+'</button>';}).join('')+'</span></div>';}
    h+='</div>';
  }
  if(reveal){
    h+='<div class="fb '+(isFree(q)?'free':(ok?'ok':'bad'))+'">'+(isFree(q)?'ℹ️ ข้อนี้ ทปอ. ให้คะแนนฟรี':(ok?'✅ ถูกต้อง!':'❌ ผิด'+(answered(q,a)?'':' (ไม่ได้ตอบ)')))+' <span class="k">เฉลย: '+keyText(q)+'</span></div>';
    var open=run.done||run.exp[q.n];
    h+='<div class="exp"'+(open?'':' hidden')+' id="expbox"><h4>เฉลยละเอียด</h4>'+(q.exp?q.exp:'<p class="mut">คำอธิบายข้อนี้กำลังเพิ่มเติม</p>')+'<div class="lessonslot"></div></div>';
  }
  return h;
}
function renderRun(ex,set,run){
  var q=set.q[run.cur], sj=subj(ex.s), last=run.cur===set.q.length-1;
  var reveal=run.done||(run.mode==='practice'&&run.checked[q.n]);
  var nAns=set.q.filter(function(x){return answered(x,run.ans[x.n]);}).length;
  var h='<div class="qhead"><div><a class="mut" href="#/e/'+ex.id+'">← '+esc(sj.name)+' 25'+esc(ex.y)+'</a><div><b>ชุดที่ '+set.n+'</b> · '+(run.done?'ทบทวนเฉลย':(run.mode==='exam'?'โหมดสอบจับเวลา':'โหมดฝึก'))+' · ข้อ '+(run.cur+1)+'/'+set.q.length+'</div></div>'+(run.done?'<a class="btn ghost sm" href="#/result">สรุปผล</a>':'<button class="btn ghost sm" id="fin">ส่งข้อสอบ</button>')+'</div>';
  if(!run.done){run.max=Math.max(run.max||0,run.cur);
    var isDone=function(x){return answered(x,run.ans[x.n])||(run.mode==='practice'&&!!run.checked[x.n]);};
    var skipped=set.q.filter(function(x,i){return i<run.max&&i!==run.cur&&!isDone(x);}).length;
    h+='<div class="skipbar"><button class="btn ghost sm'+(skipped?' warn':'')+'" id="skipbtn">📋 ดูข้อที่ข้าม'+(skipped?' <span class="cnt">'+skipped+'</span>':'')+'</button></div>';
    h+='<div class="skippanel" id="skippanel"'+(run.showSkip?'':' hidden')+'><div class="mut sm"><b style="color:var(--bad)">แดง</b> = ข้ามไปยังไม่ได้ทำ · เทา = ยังไม่ถึง · แตะเลขข้อเพื่อไปทำ</div><div class="skipgrid">'+set.q.map(function(x,i){var st=isDone(x)?'ok':(i<run.max&&i!==run.cur?'miss':'todo');return '<button data-go="'+i+'" class="'+st+(i===run.cur?' cur':'')+'">'+(x.dn||x.n)+'</button>';}).join('')+'</div></div>';}
  h+='<div class="progress"><i style="width:'+Math.round((run.done?run.cur+1:nAns)*100/set.q.length)+'%"></i></div>';
  if(q.from)h+='<div class="mut" style="margin-bottom:6px">แนวเดียวกับข้อ '+q.from+' ของต้นฉบับ</div>';
  h+=qHTML(ex,set,q,run,reveal);
  if(reveal){
    h+='<div class="actions">'+(run.done?'':'<button class="btn ghost" id="tgl">'+(run.exp[q.n]?'ซ่อนเฉลย':'📘 ดูเฉลยละเอียด')+'</button>')+
      (last?(run.done?'<a class="btn" href="#/result">กลับหน้าสรุปผล</a>':'<button class="btn" id="end">ดูสรุปผล →</button>'):'<button class="btn" id="next">ข้อถัดไป →</button>')+
      (run.done&&run.cur>0?'<button class="btn ghost" id="prev">← ข้อก่อนหน้า</button>':'')+'</div>';
  }else if(run.mode==='exam'){
    h+='<div class="actions">'+(run.cur>0?'<button class="btn ghost" id="prev">← ก่อนหน้า</button>':'')+(last?'<button class="btn" id="end">ส่งข้อสอบ</button>':'<button class="btn ghost" id="next">ข้าม / ถัดไป →</button>')+'</div>';
  }else if(isFree(q)||q.t==='free'){
    h+='<div class="actions"><button class="btn" id="reveal">ดูเฉลย</button></div>';
  }
  $app.innerHTML=h;window.scrollTo(0,0);
  $app.querySelectorAll('.paper,.tiles .tx,.exp,.fb .k').forEach(function(el){mathify(el,/^math/.test(ex.s));});
  var fs=$app.querySelector('.figslot');if(fs&&q.fig)fs.innerHTML=q.fig;
  var ls=$app.querySelector('.lessonslot');if(ls)fillLesson(ls,ex,q);
  function go(i){run.cur=i;setRun(run);if(run.done)location.hash='#/run/'+run.id+'/'+run.set+'/'+run.mode+'/'+i+'/r';else renderRun(ex,set,run);}
  function byId(i){return document.getElementById(i);}
  if(byId('skipbtn'))byId('skipbtn').onclick=function(){run.showSkip=!run.showSkip;setRun(run);byId('skippanel').hidden=!run.showSkip;};
  $app.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){run.showSkip=false;go(+b.dataset.go);};});
  if(byId('prev'))byId('prev').onclick=function(){go(run.cur-1);};
  if(byId('next'))byId('next').onclick=function(){go(run.cur+1);};
  if(byId('tgl'))byId('tgl').onclick=function(){run.exp[q.n]=!run.exp[q.n];setRun(run);byId('expbox').hidden=!run.exp[q.n];byId('tgl').textContent=run.exp[q.n]?'ซ่อนเฉลย':'📘 ดูเฉลยละเอียด';if(run.exp[q.n])byId('expbox').scrollIntoView({behavior:'smooth',block:'start'});};
  if(byId('reveal'))byId('reveal').onclick=function(){run.checked[q.n]=1;run.exp[q.n]=true;setRun(run);renderRun(ex,set,run);};
  function askFinish(){
    var left=set.q.length-set.q.filter(function(x){return answered(x,run.ans[x.n]);}).length;
    if(run.mode==='exam'&&left>0&&!window.confirm('ยังไม่ได้ตอบ '+left+' ข้อ ต้องการส่งข้อสอบเลยไหม'))return;
    finish(ex,set,run,false);
  }
  if(byId('fin'))byId('fin').onclick=askFinish;
  if(byId('end'))byId('end').onclick=askFinish;
  if(reveal)return;
  function after(){
    setRun(run);
    if(run.mode==='practice'){run.checked[q.n]=1;setRun(run);renderRun(ex,set,run);}
    else{renderRun(ex,set,run);if(!last)setTimeout(function(){if(run.cur===set.q.indexOf(q))go(run.cur+1);},350);}
  }
  $app.querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){
    if(b.dataset.sub!=null){var arr=run.ans[q.n]||[];arr[+b.dataset.sub]=b.dataset.a;run.ans[q.n]=arr;
      if(answered(q,arr))after();else{setRun(run);renderRun(ex,set,run);} }
    else{run.ans[q.n]=b.dataset.a;after();}
  };});
  var inp=$app.querySelector('.numin input'),nok=byId('numok');
  if(inp){inp.oninput=function(){run.ans[q.n]=inp.value.trim();setRun(run);};
    var sub=function(){if(!inp.value.trim())return;run.ans[q.n]=inp.value.trim();after();};
    nok.onclick=sub;inp.onkeydown=function(e){if(e.key==='Enter')sub();};}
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
function ansText(q,a){
  if(q.t==='free'||!answered(q,a))return 'ไม่ได้ตอบ';
  if(q.t==='mc')return q.ch?q.ch[a-1]:'ข้อ '+a;
  if(q.t==='sub')return a.map(function(x){return x==='1'?'ใช่':'ไม่ใช่';}).join('/');
  return String(a);
}
function resultPage(){
  var run=getRun();if(!run||!run.done){location.hash='#/';return;}
  getCatalog(function(){getExam(run.id,function(ex){
    stopTimer();showPT(ex);
    var set=viewSet(ex.sets.filter(function(s){return s.n===run.set;})[0],run), r=run.result, sj=subj(ex.s);
    var st=load(), prev=st.attempts.filter(function(a){return a.id===run.id&&a.set===run.set;});
    var h='<h1>ผลการทำข้อสอบ</h1><p class="mut">'+esc(sj.name)+' A-Level 25'+esc(ex.y)+' · ชุดที่ '+set.n+(r.timeout?' · หมดเวลา ส่งอัตโนมัติ':'')+'</p>';
    h+='<div class="card"><div class="score">'+r.pct+'%</div><div>ถูก '+r.right+' จาก '+set.q.length+' ข้อ</div></div>';
    h+='<div class="kpis"><div class="card kpi"><div class="v">'+fmtT(r.secs)+'</div><div class="l">เวลาที่ใช้</div></div><div class="card kpi"><div class="v">'+fmtT(r.secs/set.q.length)+'</div><div class="l">เฉลี่ยต่อข้อ</div></div><div class="card kpi"><div class="v">'+prev.length+'</div><div class="l">ครั้งที่ทำชุดนี้</div></div><div class="card kpi"><div class="v">'+Math.max.apply(null,prev.map(function(a){return a.pct;}))+'%</div><div class="l">คะแนนดีที่สุด</div></div></div>';
    h+='<div class="row" style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn" href="#/run/'+run.id+'/'+run.set+'/'+run.mode+'/0/r">ย้อนดูทุกข้อพร้อมเฉลย</a><a class="btn ghost" href="#/e/'+run.id+'">เลือกชุดอื่น</a><a class="btn ghost" href="#/stats">📊 สถิติ</a></div>';
    h+='<h2>ทบทวนรายข้อ</h2><div class="card" style="padding:4px 6px">'+set.q.map(function(q,i){var a=run.ans[q.n],cls=isFree(q)?'free':(check(q,a)?'right':'wrong');
      return '<div class="rv"><span class="no '+cls+'">'+(q.dn||q.n)+'</span><div class="info">คุณตอบ: <b>'+ansText(q,a)+'</b> · เฉลย: '+keyText(q)+'</div><a class="btn ghost sm" href="#/run/'+run.id+'/'+run.set+'/'+run.mode+'/'+i+'/r">ดูเฉลย</a></div>';}).join('')+'</div>';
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
  if(p[0]==='learn')return learnPage(p[1],p[2]);
  home();
}
window.addEventListener('hashchange',route);
route();
})();
