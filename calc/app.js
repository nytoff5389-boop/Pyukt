/* PayapD+ · การคำนวณทางเภสัชกรรม PHT111: โจทย์ เฉลย และหน้าของวิชานี้
   ส่วนหัว หน้าอ่านหนังสือ และหน้าทำข้อสอบ อยู่ใน ui/site.js */
/* ---------- สถานะ (โครงเดิม อ่านข้อมูลเก่าได้) ---------- */
const KEY='jinoon.v1';
let ST={};
try{ ST=JSON.parse(localStorage.getItem(KEY))||{}; }catch(e){ ST={}; }
ST=Object.assign({bookPage:1},ST);
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(ST)); }catch(e){} }
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], esc=PX.esc;
const lvT=l=>l==='mix'?'คละระดับ':'ระดับ'+LVN[l];

const CHAPTERS=[
  {id:1,ready:true,name:'พื้นฐานที่เกี่ยวข้องกับการคำนวณทางเภสัชกรรม',en:'Roman numerals และ Significant figures',p:1,n:16,
   pdf:{f:'pdf/ch1.pdf',mb:2.0},
   toc:[{n:'สารบัญ',p:2},{n:'เรียนเรื่องอะไรบ้างในบทนี้',p:3},{n:'1. ระบบเลขโรมัน Roman numeration system',p:3},{n:'1.1 หลักการเพิ่ม',p:4,s:1},{n:'1.2 หลักการลด',p:4,s:1},{n:'1.3 การเขียนจำนวนที่มีค่ามาก',p:5,s:1},{n:'1.4 ตัวอย่างเลขโรมันพร้อมเฉลย',p:6,s:1},
    {n:'2. เลขนัยสำคัญ Significant number',p:7},{n:'2.1 หลักการนับเลขนัยสำคัญ',p:8,s:1},{n:'2.2 หลักการบันทึกข้อมูล',p:9,s:1},
    {n:'3. กฎของเลขนัยสำคัญ',p:11},{n:'3.1 การบันทึกผล',p:11,s:1},{n:'3.2 การปัดตัวเลขตัวสุดท้าย',p:11,s:1},{n:'3.3 หลักการคำนวณเลขนัยสำคัญ',p:14,s:1}]},
  {id:2,ready:true,name:'มาตรชั่งและตวงทางเภสัชกรรม',en:'Metric, Apothecary, Avoirdupois และ Household',p:17,n:18,book:2,
   pdf:{f:'pdf/ch2.pdf',mb:3.5},
   toc:[{n:'ปก เล่ม 2 บทที่ 2',p:17},{n:'สารบัญ',p:18},{n:'บทนำ ทำไมเภสัชต้องรู้เรื่องชั่ง ตวง วัด',p:19},{n:'1. ระบบเมตริก (The metric system)',p:19},{n:'1.1 คำนำหน้าหน่วย (prefix)',p:19,s:1},{n:'1.2 หน่วยน้ำหนัก ปริมาตร ความยาว',p:21,s:1},{n:'1.3 แบบฝึกแปลงหน่วยระบบเมตริก',p:23,s:1},{n:'1.4 ระบบเมตริกกับงานเภสัชกรรม',p:23,s:1},
    {n:'2. ระบบสามัญ (The common system)',p:24},{n:'2.1 ระบบอะโปธิคารี',p:24,s:1},{n:'2.2 แบบฝึกหน่วยระบบอะโปธิคารี',p:27,s:1},{n:'2.3 ระบบอะวัวดูปัวส์',p:27,s:1},
    {n:'3. ระบบมาตรประจำบ้าน (The household system)',p:28},{n:'3.1 การตวงเป็นหยด และกระบอกตวง',p:29,s:1},{n:'3.2 ตัวอย่างโจทย์มาตรประจำบ้าน',p:30,s:1},
    {n:'4. การแปลงมาตราระบบต่าง ๆ',p:31},{n:'4.1 practical และ exact equivalent',p:31,s:1},{n:'4.2 สรุปตัวเลขทอง และแบบฝึก',p:34,s:1}]},
  {id:3,ready:true,name:'วิธีแบ่งส่วน Aliquot method',en:'Sensitivity requirement, factor และ diluent',p:35,n:20,book:3,
   pdf:{f:'pdf/ch3.pdf',mb:4.7},
   toc:[{n:'ปก เล่ม 3 บทที่ 3',p:35},{n:'สารบัญ',p:36},{n:'1. ความหมายของ aliquot method',p:37},{n:'2. การชั่งสารด้วยวิธี aliquot',p:40},{n:'2.1 ปริมาณน้อยสุดที่ชั่งได้ (SR)',p:41,s:1},{n:'2.2 เลือก factor และหา diluent',p:41,s:1},{n:'2.3 ชั่ง aliquot และตรวจคำตอบ',p:44,s:1},
    {n:'3. การตวงสารด้วยวิธี aliquot',p:48},{n:'3.1 กฎ 20% ของกระบอกตวง',p:49,s:1},{n:'3.2 factor น้ำ และตวง aliquot',p:50,s:1},{n:'4. เปรียบเทียบการชั่งและการตวง',p:53}]},
  {id:4,ready:true,name:'ใบสั่งยาและฉลากยา',en:'Prescription, Latin abbreviations และ Labeling',p:55,n:26,book:4,
   pdf:{f:'pdf/ch4.pdf',mb:5.3},
   toc:[{n:'ปก เล่ม 4 บทที่ 4',p:55},{n:'สารบัญ',p:56},{n:'บทนำ และตัวย่อภาษาละติน',p:57},{n:'1. ใบสั่งยาและฉลากยา ความหมาย',p:64},{n:'2. ส่วนประกอบของใบสั่งยา 8 ส่วน',p:65},{n:'2.1 ส่วนที่ 1 ถึง 3',p:67,s:1},{n:'2.2 ส่วนที่ 4 ถึง 5',p:68,s:1},{n:'2.3 ส่วนที่ 6 ถึง 8',p:69,s:1},
    {n:'3. ประเภทของใบสั่งยา',p:69},{n:'3.1 ใบสั่งยาอิเล็กทรอนิกส์ (e-prescription)',p:70,s:1},{n:'3.2 ใบสั่งยาผู้ป่วยในและใบสั่งยาพิเศษ',p:73,s:1},{n:'4. ฉลากยา',p:74},
    {n:'5. การอ่าน แปล และตรวจสอบใบสั่งยา',p:75},{n:'5.1 ฝึกหัดอ่านใบสั่งยา',p:76,s:1},{n:'5.2 ตรวจสอบ 10 ข้อ และความคลาดเคลื่อน',p:77,s:1},{n:'5.3 ตัวอย่างใบสั่งยาที่มีปัญหา',p:78,s:1},{n:'5.4 ฝึกหัดตรวจสอบใบสั่งยาและฉลาก',p:79,s:1}]}
];

/* ===================== คณิตศาสตร์สำหรับโจทย์: เลขโรมัน และเลขทศนิยมแบบแม่นยำ ===================== */
const OV='~'; /* เครื่องหมายขีดบน (ภายในระบบ) */
const RV=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
const RBASE={I:1,V:5,X:10,L:50,C:100,D:500,M:1000};
function romanSmall(n){let s='';for(const[v,r] of RV){while(n>=v){s+=r;n-=v;}}return s;}
function toRoman(n){
  if(n<4000) return romanSmall(n);
  const t=Math.floor(n/1000), r=n%1000;
  const top=romanSmall(t).split('').map(c=>c+OV).join('').replace(/I~/g,'M');
  return top+romanSmall(r);
}
/* แยกเป็นโทเค็น {s,v} โดยขีดบนคูณ 1000 */
function romanSyms(s){const out=[];for(let i=0;i<s.length;i++){const c=s[i];if(!RBASE[c]) return null;let v=RBASE[c],t=c;if(s[i+1]===OV){v*=1000;t+=OV;i++;}out.push({s:t,v});}return out;}
function romanVal(s){const a=romanSyms(s);if(!a||!a.length) return null;let sum=0;for(let i=0;i<a.length;i++){const nx=a[i+1];if(nx&&nx.v>a[i].v) sum-=a[i].v; else sum+=a[i].v;}return sum;}
/* กลุ่มสำหรับอธิบาย: คู่ลบ หรือตัวซ้ำกัน */
function romanGroups(s){const a=romanSyms(s),g=[];for(let i=0;i<a.length;i++){const nx=a[i+1];
  if(nx&&nx.v>a[i].v){g.push({s:a[i].s+nx.s,v:nx.v-a[i].v,sub:true});i++;continue;}
  const L=g[g.length-1]; if(L&&!L.sub&&L.unit===a[i].v){L.s+=a[i].s;L.v+=a[i].v;} else g.push({s:a[i].s,v:a[i].v,unit:a[i].v});}
  return g;}
const fmtInt=n=>Number(n).toLocaleString('en-US');

/* ---------- เลขทศนิยมแบบแม่นยำ (BigInt) ---------- */
const P10=k=>10n**BigInt(k);
function D(str){str=String(str).trim();let neg=false;if(str[0]==='-'){neg=true;str=str.slice(1);}const[i,f='']=str.split('.');let n=BigInt((i||'0')+f);return {n:neg?-n:n,sc:f.length,ex:true};}
function dAdd(a,b,sg=1){const sc=Math.max(a.sc,b.sc);return {n:a.n*P10(sc-a.sc)+BigInt(sg)*b.n*P10(sc-b.sc),sc,ex:a.ex&&b.ex};}
function dMul(a,b){return {n:a.n*b.n,sc:a.sc+b.sc,ex:a.ex&&b.ex};}
function dDiv(a,b){const P=40;const num=a.n*P10(b.sc+P),den=b.n*P10(a.sc);let q=num/den,r=num%den;let sc=P,ex=a.ex&&b.ex&&r===0n;
  if(r!==0n){q=q*10n+1n;sc=P+1;} /* sticky digit: บอกว่ามีเศษต่อท้าย */
  return {n:q,sc,ex};}
function dStr(x){let neg=x.n<0n,s=(neg?-x.n:x.n).toString();if(x.sc>0){s=s.padStart(x.sc+1,'0');s=s.slice(0,s.length-x.sc)+'.'+s.slice(s.length-x.sc);}return (neg?'-':'')+s;}
function dShow(x){let s=dStr(x);if(s.includes('.')){ if(!x.ex){const[i,f]=s.split('.');return i+'.'+f.slice(0,6).replace(/0+$/,'')+'…';} s=s.replace(/0+$/,'').replace(/\.$/,'');}return s;}
const dpOf=s=>{s=String(s);const i=s.indexOf('.');return i<0?0:s.length-i-1;};
/* นับเลขนัยสำคัญของตัวเลขที่เขียน */
function sigOf(str){
  let s=String(str).trim().replace(/^[-+]/,'');
  const m=s.match(/^([\d.]+)\s*(?:x|×)\s*10\^?(-?\d+)$/i); if(m) s=m[1];
  if(s.includes('.')){ const d=s.replace('.','').replace(/^0+/,''); return {n:d.length}; }
  const d=s.replace(/^0+/,''); const t=(d.match(/0+$/)||[''])[0].length;
  return t?{n:d.length-t,max:d.length,amb:true}:{n:d.length};
}
/* ปัดตามกฎในสไลด์: >5 ขึ้น, <5 ลง, =5 พอดี ดูเลขหน้า (คู่หรือ 0 ตัดทิ้ง, คี่ปัดขึ้น), =5 แล้วมีเลขไม่ใช่ 0 ตาม ปัดขึ้น */
function roundInfo(str,mode,k){
  let s=String(str).replace(/^\+/,''); const neg=s[0]==='-'; if(neg) s=s.slice(1);
  let [ip,fp='']=s.split('.'); ip=ip.replace(/^0+(?=\d)/,'');
  const Dg=(ip+fp).split('').map(Number), p=ip.length;
  let last; if(mode==='sig'){ const f=Dg.findIndex(d=>d!==0); last=f+k-1; } else last=p+k-1;
  let rule, cons=null, rest='', up=false;
  if(last>=Dg.length-1){ rule='pad'; while(Dg.length-1<last) Dg.push(0); }
  else { cons=Dg[last+1]; rest=Dg.slice(last+2).join('');
    const restNZ=/[1-9]/.test(rest);
    if(cons>5){rule='gt';up=true;} else if(cons<5){rule='lt';}
    else if(restNZ){rule='5more';up=true;}
    else { const prev=last>=0?Dg[last]:0; rule=rest.length?'5zero':'5'; up=prev%2===1; rule+=up?'odd':'even'; }
  }
  let kept=Dg.slice(0,Math.max(0,last+1)); const keptStr=fmtDigits(kept,p,last);
  let carry=false;
  if(up){ let i=kept.length-1; while(i>=0){ if(kept[i]===9){kept[i]=0;i--;} else {kept[i]++;break;} } if(i<0){kept.unshift(1);carry=true;} }
  let P=p+(carry?1:0), L=last+(carry?1:0);
  if(carry&&mode==='sig'){ L--; kept.pop(); } /* 9.99 -> 10.0 คงจำนวนตัวเท่าเดิม */
  /* ประกอบผลลัพธ์ */
  let res, sci=null;
  if(L>=P-1){ const intD=kept.slice(0,P).join('')||'0'; const fr=kept.slice(P,L+1).join(''); res=intD.replace(/^0+(?=\d)/,'')+(fr?'.'+fr:''); }
  else { const intD=kept.join('')+'0'.repeat(P-1-L); res=intD.replace(/^0+(?=\d)/,''); }
  if(mode==='sig'){ /* ถ้าเลข 0 ท้ายจำนวนเต็มไม่ได้เป็นนัยสำคัญทั้งหมด ให้เขียนแบบยกกำลังสิบ */
    const f=kept.findIndex(d=>d!==0); const sd=kept.slice(f,L+1); const e=P-1-f;
    if(L<P-1||(L===P-1&&sd[sd.length-1]===0&&sd.length>1)) sci=sd[0]+(sd.length>1?'.'+sd.slice(1).join(''):'')+'x10^'+e;
  }
  if(neg){ res='-'+res; if(sci) sci='-'+sci; }
  return {res,sci,rule,cons,rest,keptStr,last,up};
}
function fmtDigits(d,p,last){ if(last<0) return '0'; const a=d.slice(0,last+1); const ip=a.slice(0,p).join('')||'0', fp=a.slice(p).join(''); return ip.replace(/^0+(?=\d)/,'')+(fp?'.'+fp:''); }
const RULE_TH={pad:'ตัวเลขมีไม่ถึงจำนวนที่ต้องการ จึงเติม 0 ต่อท้ายให้ครบ',gt:'มากกว่า 5 จึงปัดขึ้น',lt:'น้อยกว่า 5 จึงปัดลง (ตัดทิ้ง)',
  '5more':'เท่ากับ 5 และมีเลขที่ไม่ใช่ 0 ตามหลัง จึงปัดขึ้นเสมอ','5even':'เท่ากับ 5 พอดี และเลขหน้า 5 เป็นเลขคู่หรือ 0 จึงตัด 5 ทิ้งเฉยๆ','5odd':'เท่ากับ 5 พอดี และเลขหน้า 5 เป็นเลขคี่ จึงปัดเลขหน้าขึ้น',
  '5zeroeven':'เท่ากับ 5 และตามด้วย 0 (นับเหมือนไม่มีเลขต่อท้าย) เลขหน้า 5 เป็นเลขคู่หรือ 0 จึงตัดทิ้ง','5zeroodd':'เท่ากับ 5 และตามด้วย 0 (นับเหมือนไม่มีเลขต่อท้าย) เลขหน้า 5 เป็นเลขคี่ จึงปัดขึ้น'};

/* ---------- ทำให้คำตอบเป็นรูปมาตรฐานก่อนเทียบ ---------- */
const SUP={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-'};
function normNum(u){
  let s=String(u==null?'':u).toLowerCase().replace(/\s+/g,'');
  s=s.replace(/(มิลลิลิตร|มล\.?|มิลลิกรัม|กรัม|ตัว|ml|mg|g)$/,'');
  s=s.replace(/[−–—]/g,'-').replace(/[×✕✖*·]/g,'x').replace(/÷/g,'/');
  s=s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g,m=>'^'+m.split('').map(c=>SUP[c]).join(''));
  s=s.replace(/(\d),(?=\d{3}(\D|$))/g,'$1');
  s=s.replace(/^\+/,'').replace(/^\./,'0.');
  let m=s.match(/^(-?[\d.]+)e\+?(-?\d+)$/); if(m) return m[1]+'x10^'+m[2];
  m=s.match(/^(-?[\d.]+)x10\^?\(?\+?(-?\d+)\)?$/); if(m) return m[1]+'x10^'+m[2];
  return s;
}
function normRange(u){ let s=normNum(u).replace(/(ถึง|to|~|ประมาณ)/g,'-').replace(/-+/g,'-'); return s; }
function normRoman(u){
  let s=String(u==null?'':u).normalize('NFD').toUpperCase().replace(/\s+/g,'');
  s=s.replace(/[̄̅‾¯]/g,OV).replace(/_([IVXLCDM])/g,'$1'+OV).replace(/~+/g,OV);
  s=s.replace(new RegExp('I'+OV,'g'),'M');
  return s;
}
const romanHTML=s=>String(s).replace(/([IVXLCDM])~/g,'<span class="ov">$1</span>');
function sciHTML(s){ return String(s).replace(/x10\^(-?\d+)/g,(m,e)=>' × 10<sup>'+e.replace('-','−')+'</sup>'); }

/* ===================== คลังโจทย์บทที่ 1: ตัวสร้างโจทย์ + ชุดจากชีทและสไลด์ ===================== */
const QT={
  r2a:{n:'เลขโรมัน → อารบิก',pg:3},
  a2r:{n:'อารบิก → เลขโรมัน',pg:4},
  rcalc:{n:'คำนวณเลขโรมัน',pg:7},
  sfcount:{n:'นับเลขนัยสำคัญ',pg:8},
  record:{n:'บันทึกค่าจากการวัด',pg:10},
  round:{n:'ปัดเลขนัยสำคัญ',pg:11},
  sfcalc:{n:'คำนวณตามหลักเลขนัยสำคัญ',pg:14},
  concept:{n:'ทฤษฎีและหลักการ',pg:3}
};
const LVN={easy:'ง่าย',mid:'ปานกลาง',hard:'ยาก'};
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const uniqBy=(a,f)=>{const s=new Set();return a.filter(x=>{const k=f(x);if(s.has(k))return false;s.add(k);return true;});};
const thSup=e=>String(e).split('').map(c=>({'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'}[c])).join('');
const showAns=s=>/x10\^/.test(s)?sciHTML(s):/[IVXLCDM]/.test(s)?romanHTML(s):esc(s);

/* field: {kind:'num'|'roman'|'rnum'|'range', acc:[normalized], show:'display', tol?} */
function F(kind,show,alts=[],extra={}){
  const nz=kind==='roman'?normRoman:kind==='range'?normRange:normNum;
  const acc=[show,...alts].map(x=>kind==='rnum'?(/[IVXLCDM]/.test(x)?normRoman(x):normNum(x)):nz(x));
  return Object.assign({kind,show,acc:[...new Set(acc)]},extra);
}
function mkQ(t,lv,stem,big,fields,exp,o={}){ return Object.assign({t,lv,stem,big,fields,exp,id:t+'|'+big+'|'+(o.sub||'')},o); }
/* ตัวเลือกช้อยส์: ใส่คำตอบถูก + ตัวลวงจากข้อผิดพลาดที่พบบ่อย */
function withMC(q,wrongs){
  const right=q.fields[0].show;
  const ws=uniqBy(wrongs.filter(w=>w!=null&&w!==''&&normNum(w)!==normNum(right)&&normRoman(w)!==normRoman(right)),x=>x).slice(0,3);
  if(ws.length<3&&q.fields[0].kind!=='roman'&&/^-?[\d,]*\.?\d+$/.test(right)){ const dp=dpOf(right.replace(/,/g,'')), u=Math.pow(10,-dp), v=+right.replace(/,/g,'');
    for(const k of shuf([1,-1,2,-2,3,10,-10])){ if(ws.length>=3) break; const c=(v+k*u).toFixed(dp); if(+c>=0&&c!==right&&!ws.includes(c)) ws.push(c); } }
  if(ws.length<3) return q;
  const opts=shuf([right,...ws]); q.mc={opts,ans:opts.indexOf(right)}; return q;
}

/* ---------- 1. โรมัน → อารบิก ---------- */
function bR2A(r,lv,o={}){
  const v=romanVal(r), g=romanGroups(r);
  const exp=[`แยกเป็นกลุ่มจากซ้ายไปขวา ถ้าตัวเล็กอยู่หน้าตัวใหญ่ให้จับคู่แล้วลบ (หลักการลด) ส่วนตัวที่ขีดบนให้คูณ 1000`,
    g.map(x=>`${romanHTML(x.s)} = ${fmtInt(x.v)}${x.sub?' (ลบ)':''}`).join(' · '),
    `รวม ${g.map(x=>fmtInt(x.v)).join(' + ')} = <b>${fmtInt(v)}</b>`];
  const add=romanSyms(r).reduce((s,x)=>s+x.v,0);
  const q=mkQ('r2a',lv||(v>=4000?'hard':/(IV|IX|XL|XC|CD|CM)/.test(r)?'mid':'easy'),'จงเขียนเลขโรมันต่อไปนี้ให้เป็นเลขอารบิก',r,[F('num',String(v),[fmtInt(v)])],exp,o);
  q.bigHTML=romanHTML(r);
  return withMC(q,[String(add),String(v+pick([1,-1,10,-10])),String(v+pick([100,-100,1000,5,-5])),String(v>20?v-2*pick([1,10]):v+2)].map(x=>fmtInt(+x)));
}
/* ---------- 2. อารบิก → โรมัน ---------- */
function bA2R(n,lv,o={}){
  const r=toRoman(n); const exp=[];
  if(n>=4000){ const t=Math.floor(n/1000), rem=n%1000;
    exp.push(`จำนวนเกิน 3,999 ให้แยกก้อนหลักพัน: ${fmtInt(n)} = ${fmtInt(t)} × 1,000${rem?` + ${fmtInt(rem)}`:''}`);
    exp.push(`${fmtInt(t)} เขียนเป็น ${romanSmall(t)} แล้วขีดบนทุกตัวเพื่อคูณ 1,000 → ${romanHTML(romanSmall(t).split('').map(c=>c+OV).join(''))}${/I/.test(romanSmall(t))?` และ ${romanHTML('I~')} มีค่า 1,000 จึงเขียนเป็น M แทน → ${romanHTML(r.slice(0,r.length-romanSmall(rem).length))}`:''}`);
    if(rem) exp.push(`ส่วนที่เหลือ ${fmtInt(rem)} = ${placeParts(rem)}`);
  } else exp.push(`แยกตามหลัก: ${fmtInt(n)} = ${placeParts(n)}`);
  exp.push(`ต่อกันจากมากไปน้อย ได้ <b>${romanHTML(r)}</b> (ตัวเดียวกันซ้ำได้ไม่เกิน 3 ตัว ตัวลบมีแค่ I X C)`);
  const q=mkQ('a2r',lv||(n>=4000?'hard':/(IV|IX|XL|XC|CD|CM)/.test(r)?'mid':'easy'),'จงเขียนเลขอารบิกต่อไปนี้ให้เป็นเลขโรมัน',fmtInt(n),[F('roman',r,n>=4000?[r.replace(/M(?=[IVXLCDM]~)/g,'I~')]:[])],exp,o);
  q.hint='พิมพ์ตัวพิมพ์เล็กหรือใหญ่ก็ได้ ตัวที่มีขีดบนให้กดปุ่ม ¯ หลังตัวอักษร หรือพิมพ์ _ นำหน้า เช่น _V';
  const addv=romanSmall(n%1000).replace(/CM/,'DCCCC').replace(/CD/,'CCCC').replace(/XC/,'LXXXX').replace(/XL/,'XXXX').replace(/IX/,'VIIII').replace(/IV/,'IIII');
  const pre=r.slice(0,r.length-romanSmall(n%1000).length);
  return withMC(q,[pre+addv,toRoman(n+1),toRoman(Math.max(1,n-1)),toRoman(n+10),r.split('').reverse().join('').replace(/~([IVXLCDM])/g,'$1~'),n%100===99?pre+romanSmall(n%1000-99)+'IC':null]);
}
function placeParts(n){ const parts=[]; for(const p of [1000,100,10,1]){ const d=Math.floor(n/p)%10; if(p===1000&&n>=1000){parts.push(`${fmtInt(Math.floor(n/1000)*1000)} (${romanHTML(romanSmall(Math.floor(n/1000)*1000))})`);continue;} if(d) parts.push(`${d*p} (${romanHTML(romanSmall(d*p))})`);} return parts.join(' + '); }

/* ---------- 3. คำนวณเลขโรมัน ---------- */
function bRCalc(expr,lv,o={}){
  const tk=expr.replace(/\s/g,'').split(/([+\-×÷x])/).filter(Boolean);
  let vals=[],ops=[];tk.forEach((t,i)=>i%2?ops.push(t.replace('x','×')):vals.push(t));
  const nums=vals.map(romanVal); let v=nums[0]; ops.forEach((op,i)=>{const b=nums[i+1]; v=op==='+'?v+b:op==='-'?v-b:op==='×'?v*b:v/b;});
  const disp=vals.map((r,i)=>romanHTML(r)+(ops[i]?` ${ops[i]==='-'?'−':ops[i]} `:'')).join('');
  const arab=nums.map((n,i)=>fmtInt(n)+(ops[i]?` ${ops[i]==='-'?'−':ops[i]} `:'')).join('');
  const exp=[`แปลงเลขโรมันเป็นเลขอารบิกก่อน: ${vals.map((r,i)=>`${romanHTML(r)} = ${fmtInt(nums[i])}`).join(' · ')}`,
    `คำนวณ ${arab} = <b>${fmtInt(v)}</b>`, `ถ้าตอบเป็นเลขโรมันจะได้ ${romanHTML(toRoman(v))}`];
  const q=mkQ('rcalc',lv||(ops.length>1||nums.some(n=>n>=4000)?'hard':ops.some(x=>x==='×'||x==='÷')?'mid':'easy'),'จงคำนวณหาคำตอบ (ตอบเป็นเลขอารบิกหรือเลขโรมันก็ได้)',expr,[F('rnum',String(v),[fmtInt(v),toRoman(v)])],exp,o);
  q.bigHTML=disp;
  const wrongAdd=nums.reduce((s,n,i)=>i?s+(ops[i-1]==='-'?n:ops[i-1]==='+'?-n:0):n,0);
  return withMC(q,[fmtInt(v+pick([1,-1])),fmtInt(v+pick([10,-10,100])),fmtInt(Math.abs(wrongAdd)||v+2),fmtInt(v+pick([5,-5,50]))]);
}
/* ---------- 4. นับเลขนัยสำคัญ ---------- */
function bSFCount(numStr,lv,o={}){
  const sg=sigOf(numStr), isSci=/x10/.test(numStr), mant=isSci?numStr.split('x')[0]:numStr;
  const exp=[];
  if(isSci) exp.push(`เขียนแบบเลขยกกำลังสิบ ให้นับเฉพาะตัวเลขด้านหน้า ×10 คือ ${esc(mant)}`);
  const s=mant;
  if(s.includes('.')){
    const lead=(s.match(/^0*\.?0*/)||[''])[0].replace('.','').length;
    if(/^0/.test(s)&&lead) exp.push(`เลข 0 ที่นำหน้าเลขตัวแรก (${lead} ตัว) ไม่นับ (ข้อ 4)`);
    if(/[1-9]0+[1-9]/.test(s.replace('.',''))) exp.push('เลข 0 ที่อยู่ระหว่างเลขนัยสำคัญ นับด้วย (ข้อ 2)');
    if(/\.\d*[1-9]0+$/.test(s)||/\.0+$/.test(s)&&/[1-9]/.test(s)) exp.push('เลข 0 ที่อยู่ท้ายและอยู่หลังจุดทศนิยม นับด้วย (ข้อ 3)');
  } else if(sg.amb){ exp.push(`เป็นจำนวนเต็มที่มี 0 ต่อท้าย ${sg.max-sg.n} ตัว ซึ่งอาจเป็นหรือไม่เป็นเลขนัยสำคัญก็ได้ (ข้อ 5) จึงตอบเป็นช่วง`); }
  else if(/[1-9]0+[1-9]/.test(s)) exp.push('เลข 0 ที่อยู่ระหว่างเลขนัยสำคัญ นับด้วย (ข้อ 2)');
  exp.push(`วิธีนับเร็ว: เริ่มจากเลขที่ไม่ใช่ 0 ตัวแรกทางซ้าย นับไปจนสุดทางขวา → <b>${sg.amb?`${sg.n} ถึง ${sg.max} ตัว`:sg.n+' ตัว'}</b>`);
  const show=sg.amb?`${sg.n}-${sg.max}`:String(sg.n);
  const q=mkQ('sfcount',lv||(isSci||sg.amb?'hard':/^0|0$|[1-9]0+[1-9]/.test(s)?'mid':'easy'),'จงระบุจำนวนเลขนัยสำคัญของจำนวนต่อไปนี้',numStr,[F(sg.amb?'range':'num',show,sg.amb?[`${sg.n}ถึง${sg.max}`]:[],{unit:'ตัว'})],exp,o);
  q.bigHTML=sciHTML(esc(numStr)); q.hint='ถ้าบอกจำนวนแน่นอนไม่ได้ ให้ตอบเป็นช่วง เช่น 2-4';
  const all=s.replace('.','').length;
  const w=sg.amb?[String(sg.n),String(sg.max),`${sg.n}-${sg.max+1}`,`${Math.max(1,sg.n-1)}-${sg.max}`]:[String(all),String(sg.n+1),String(Math.max(1,sg.n-1)),String(sg.n+2),`${sg.n}-${sg.n+2}`];
  return withMC(q,w);
}
/* ---------- 5. ปัดเลขนัยสำคัญ ---------- */
function bRound(numStr,k,lv,o={}){
  const R=roundInfo(numStr,'sig',k); const main=R.sci&&!/\./.test(R.res)?R.sci:R.res;
  const alts=[R.res,R.sci].filter(Boolean);
  const exp=[`ต้องการเลขนัยสำคัญ ${k} ตัว นับจากเลขที่ไม่ใช่ 0 ตัวแรกทางซ้าย เก็บไว้ ${esc(R.keptStr)}`];
  if(R.rule==='pad') exp.push(RULE_TH.pad);
  else exp.push(`ตัวเลขที่พิจารณา (ตัวแรกที่ถูกตัด) คือ <b>${R.cons}</b>${R.rest?` ตามด้วย ${R.rest}`:''} → ${RULE_TH[R.rule]}`);
  if(R.sci) exp.push(`จำนวนเต็มที่ต้องตัดหลักทิ้ง ให้เขียนแบบยกกำลังสิบเพื่อบอกจำนวนเลขนัยสำคัญให้ชัด: ${sciHTML(R.sci)}${R.res!==R.sci?` (หรือ ${esc(R.res)})`:''}`);
  exp.push(`คำตอบ <b>${showAns(main)}</b>`);
  const q=mkQ('round',lv||(R.rule.startsWith('5')?(R.rule==='5more'||R.rule.includes('zero')?'hard':'mid'):R.sci||/^0\.0/.test(numStr)?'hard':'easy'),`จงทำให้มีเลขนัยสำคัญ ${k} ตัว ตามกฎการปัดเลข`,numStr,[F('num',main,alts)],exp,Object.assign({sub:'k'+k},o));
  q.bigHTML=`${esc(numStr)} <small>→ ${k} ตัว</small>`; q.hint='ถ้าต้องเขียนแบบยกกำลังสิบ พิมพ์เช่น 2.4x10^3';
  const trunc=roundInfo(numStr,'sig',k); const tStr=trunc.keptStr;
  const halfUp=(()=>{ if(!R.rule.startsWith('5')||R.up) return null; return roundInfo(numStr.replace(/5(0*)$/,'6$1'),'sig',k).res; })();
  return withMC(q,[tStr!==R.res?tStr:null,halfUp,roundInfo(numStr,'sig',k+1).res,k>1?roundInfo(numStr,'sig',k-1).res:null,R.sci?R.res.slice(0,k+1):null,(R.res.includes('.')?R.res+'0':R.res+'.0')]);
}
/* ---------- 6. คำนวณตามหลักเลขนัยสำคัญ ---------- */
function bSFCalc(expr,lv,o={}){
  const clean=expr.replace(/[()\s]/g,'').replace(/−/g,'-').replace(/x/g,'×');
  const tk=clean.split(/([+\-×÷])/).filter(Boolean); const nums=[],ops=[]; tk.forEach((t,i)=>i%2?ops.push(t):nums.push(t));
  const isMul=ops.some(x=>x==='×'||x==='÷');
  let acc=D(nums[0]); ops.forEach((op,i)=>{const b=D(nums[i+1]); acc=op==='+'?dAdd(acc,b):op==='-'?dAdd(acc,b,-1):op==='×'?dMul(acc,b):dDiv(acc,b);});
  const raw=dStr(acc), rawShow=dShow(acc);
  let R,exp=[`คำนวณตามปกติก่อน: ${esc(expr.replace(/\*/g,'×').replace(/-/g,'−'))} = ${esc(rawShow)}`];
  if(isMul){ const sg=nums.map(n=>sigOf(n).n), m=Math.min(...sg);
    exp.push(`เป็นการคูณหาร ผลลัพธ์ต้องมีจำนวนเลขนัยสำคัญเท่ากับตัวที่มีน้อยที่สุด: ${nums.map((n,i)=>`${n} มี ${sg[i]} ตัว`).join(' · ')} → ใช้ <b>${m} ตัว</b>`);
    R=roundInfo(raw,'sig',m);
  } else { const dp=nums.map(dpOf), m=Math.min(...dp);
    exp.push(`เป็นการบวกลบ ผลลัพธ์ต้องมีตำแหน่งทศนิยมเท่ากับตัวที่มีน้อยที่สุด: ${nums.map((n,i)=>`${n} มี ${dp[i]} ตำแหน่ง`).join(' · ')} → ใช้ <b>${m} ตำแหน่ง</b>`);
    R=roundInfo(raw,'dp',m);
  }
  if(R.rule!=='pad') exp.push(`ตัวเลขที่พิจารณาคือ ${R.cons} → ${RULE_TH[R.rule]} (ปัดครั้งเดียวตอนท้าย)`); else exp.push(RULE_TH.pad);
  const main=R.sci&&!/\./.test(R.res)?R.sci:R.res, alts=[R.res,R.sci].filter(Boolean);
  if(R.sci) exp.push(`ตัด 0 ท้ายจำนวนเต็มแล้วบอกจำนวนเลขนัยสำคัญไม่ชัด จึงเขียนเป็น ${sciHTML(R.sci)} (หรือ ${esc(R.res)})`);
  exp.push(`คำตอบ <b>${showAns(main)}</b>`);
  const q=mkQ('sfcalc',lv||(nums.length>2||R.sci?'hard':isMul?'mid':'easy'),'จงคำนวณผลลัพธ์ตามหลักเลขนัยสำคัญ',expr,[F('num',main,alts)],exp,o);
  q.bigHTML=esc(expr.replace(/-/g,'−').replace(/\*/g,'×')); q.rule=R.rule; q.hint='ถ้าต้องเขียนแบบยกกำลังสิบ พิมพ์เช่น 1.1x10^2';
  const other=isMul?roundInfo(raw,'dp',Math.min(...nums.map(dpOf))).res:roundInfo(raw,'sig',Math.min(...nums.map(n=>sigOf(n).n))).res;
  const short=rawShow.replace('…','');
  return withMC(q,[short.length<12?short:short.slice(0,10),other,isMul?roundInfo(raw,'sig',Math.min(...nums.map(n=>sigOf(n).n))+1).res:roundInfo(raw,'dp',Math.min(...nums.map(dpOf))+1).res,roundInfo(raw,'sig',1).res]);
}
/* ---------- 7. บันทึกค่าจากการวัด ---------- */
function bCylinder(step,v,lv,o={}){
  const sdp=dpOf(step), rdp=sdp+1, res=Number((step/10).toFixed(rdp));
  const vS=v.toFixed(Math.max(0,step>=10?0:rdp)), readTick=Math.floor(v/step+1e-9)*step, est=+(v-readTick).toFixed(Math.max(0,rdp));
  const readS=readTick.toFixed(sdp), estS=step>=10?String(Math.round(est)):est.toFixed(rdp), rep=step>=10?String(Math.round(v)):v.toFixed(rdp);
  const sf=sigOf(rep).n, unitTol=step>=10?1:Math.pow(10,-rdp);
  const near=x=>[x-unitTol,x+unitTol].map(y=>step>=10?String(Math.round(y)):y.toFixed(rdp));
  const resS=step>=10?'1':String(res);
  const fields=[F('num',String(step),[],{lab:'กระบอกตวงมี scale ต่ำสุด',unit:'mL'}),F('num',resS,[],{lab:'ค่าที่สามารถอ่านได้ละเอียดถึง',unit:'mL'}),
    F('num',readS,[],{lab:'เลขจากการอ่านค่า (ขีด)',unit:'mL'}),F('num',estS,near(est).filter(x=>+x>=0),{lab:'เลขจากค่าประมาณ',unit:'mL'}),
    F('num',rep,near(v),{lab:'รายงานค่า',unit:'mL'}),F('num',String(sf),[],{lab:'จำนวนเลขนัยสำคัญ',unit:'ตัว'})];
  const exp=[`ขีดที่ละเอียดที่สุดห่างกัน ${step} mL จึงอ่านได้แน่นอนถึงหลักนั้น แล้วประมาณเพิ่มอีก 1 หลักที่ละเอียดกว่า (ถึง ${resS} mL)`,
    `ระดับของเหลว (ดูท้องโค้งของผิวน้ำ) อยู่เหนือขีด ${readS} จึงได้เลขจากการอ่านค่า ${readS} mL`,
    `ประมาณส่วนที่เกินขีดได้ ${estS} mL (เป็นตัวเลขที่ไม่แน่นอน ยอมให้คลาดได้ ±${step>=10?1:unitTol} ในหลักสุดท้าย)`,
    `รายงานค่า = ${readS} + ${estS} = <b>${rep} mL</b> มีเลขนัยสำคัญ ${sf} ตัว`];
  const q=mkQ('record',lv||(step<1?'hard':step===1?'mid':'easy'),'จงระบุผลของการวัดปริมาตรและจำนวนเลขนัยสำคัญจากภาพ','กระบอกตวง',fields,exp,Object.assign({sub:step+'@'+v},o));
  q.fig={k:'cyl',step,v}; return q;
}
function bRecord(kind,a,b,lv,o={}){
  if(kind==='bal'){ /* a=ความไว (g), b=มวลเป็น mg */
    const dp=dpOf(a)+1, g=(b/1000).toFixed(dp);
    const exp=[`เครื่องชั่งอ่านได้ละเอียดถึง ${a} g (${dpOf(a)} ตำแหน่ง) ต้องบันทึกถึงหลักนั้น แล้วเพิ่มตัวประมาณอีก 1 หลัก = ${dp} ตำแหน่ง`,
      `${b} mg = ${b/1000} g → เขียนให้มีทศนิยม ${dp} ตำแหน่ง = <b>${g} g</b>`, `ไม่บันทึกละเอียดเกินกว่าที่เครื่องชั่งทำได้ เช่น ${(b/1000).toFixed(dp+1)} g ถือว่าเกินจริง`];
    const q=mkQ('record',lv||(dp>=4?'mid':'easy'),`เครื่องชั่งมีความไว (sensitivity) ${a} กรัม ชั่งสารได้ ${b} มิลลิกรัม ต้องบันทึกผลเป็นกี่กรัม`,`${b} mg @ ${a} g`,[F('num',g,[],{unit:'g'})],exp,o);
    q.bigHTML=`${b} mg <small>· เครื่องชั่ง ${a} g</small>`;
    return withMC(q,[(b/1000).toFixed(dp+1),(b/1000).toFixed(Math.max(0,dp-1)),String(b/1000),(b/100).toFixed(dp-1)]);
  }
  /* kind==='vol': a=scale ต่ำสุด (mL), b=ปริมาตรที่ตวง (ตรงขีดพอดี) */
  const dp=dpOf(a)+1, s=a>=10?String(b):Number(b).toFixed(dp);
  const exp=[`กระบอกตวงอ่านค่าได้ต่ำสุด ${a} mL บันทึกถึงหลักนั้นแล้วเพิ่มค่าประมาณอีก 1 หลัก`,
    `ระดับตรงขีด ${b} พอดี ค่าประมาณจึงเป็น 0 แต่ต้องเขียนไว้ด้วย → <b>${s} mL</b>`];
  const q=mkQ('record',lv||'mid',`ตวงสาร ${b} mL ด้วยกระบอกตวงที่อ่านค่าได้ต่ำสุด ${a} mL (ระดับตรงขีดพอดี) ต้องบันทึกผลอย่างไร`,`${b} mL @ ${a}`,[F('num',s,[],{unit:'mL'})],exp,o);
  q.bigHTML=`${b} mL <small>· ขีดต่ำสุด ${a} mL</small>`;
  return withMC(q,[String(b),Number(b).toFixed(dp+1),Number(b).toFixed(Math.max(1,dp-1)),Number(b).toFixed(dp+2)]);
}
/* ---------- ทฤษฎีแบบมีรูป (กระบอกตวง) ช้อยส์อย่างเดียว ---------- */
const CFIG=[['rec',10,34],['rec',10,27],['rec',1,34.5],['rec',1,19],['rec',1,35],['rec',0.1,5.23],['step',10,36],['step',1,28.5],
  ['res',10,43],['res',1,19],['sf',10,18],['sf',1,22.3],['sf',1,35],['sf',0.1,3.47],['unc',10,34],['unc',1,41.7]];
function bCylTheory(i){ const [k,step,v]=CFIG[i]; const sdp=dpOf(step), rdp=sdp+1;
  const rep=step>=10?String(Math.round(v)):v.toFixed(rdp), readTick=Math.floor(v/step+1e-9)*step, readS=readTick.toFixed(sdp), sf=sigOf(rep).n;
  const resS=step>=10?'1':String(Number((step/10).toFixed(rdp)));
  const u=(ok,c)=>{ const o=[ok]; c.forEach(x=>{ if(o.length<4&&x!=null&&!o.includes(x)) o.push(x); }); return o; };
  const base=`ขีดที่ละเอียดที่สุดห่างกัน ${step} mL อ่านได้แน่นอนถึงขีด ${readS} mL แล้วกะประมาณเพิ่มอีก 1 หลัก (ละเอียดถึง ${resS} mL) ได้ <b>${rep} mL</b> มีเลขนัยสำคัญ ${sf} ตัว`;
  let st,opts,why,lv=step<1?'hard':step===1?'mid':'easy';
  if(k==='rec'){ st='จากรูป ควรบันทึกปริมาตรของเหลวอย่างไร';
    opts=u(rep+' mL',[v.toFixed(rdp+1)+' mL',(step>=10?v.toFixed(1):v.toFixed(Math.max(0,rdp-1)))+' mL',readS+' mL',(step>=10?String(Math.round(v/10)*10):v.toFixed(rdp+2))+' mL',(+rep+(step>=10?1:Math.pow(10,-rdp))).toFixed(step>=10?0:rdp)+' mL']);
    why=base+(Number(rep)===readTick?' (ท้องโค้งตรงขีดพอดี ค่าประมาณจึงเป็น 0 แต่ต้องเขียน 0 ไว้ด้วย)':''); }
  else if(k==='step'){ st='จากรูป ขีดที่ละเอียดที่สุดของกระบอกตวงนี้ห่างกันกี่ mL'; opts=u(step+' mL',['10 mL','1 mL','0.1 mL','5 mL','2 mL']); why=`นับระยะระหว่างขีดเล็กที่อยู่ติดกัน ได้ขีดละ ${step} mL`; }
  else if(k==='res'){ st='จากรูป กระบอกตวงนี้บันทึกค่าได้ละเอียดถึงกี่ mL'; opts=u(resS+' mL',[String(step)+' mL','0.01 mL','1 mL','0.1 mL','10 mL']); why=`อ่านได้แน่นอนถึงขีด (${step} mL) แล้วกะประมาณเพิ่มอีก 1 หลักที่ละเอียดกว่า 10 เท่า = ${resS} mL`; lv=lv==='easy'?'mid':lv; }
  else if(k==='sf'){ st='ปริมาตรที่อ่านได้จากรูปมีเลขนัยสำคัญกี่ตัว'; opts=u(sf+' ตัว',[(sf+1)+' ตัว',(sf-1)+' ตัว',(sf+2)+' ตัว']); why=base; }
  else { st='จากรูป เมื่อบันทึกค่าแล้ว ตัวเลขใดคือตัวเลขที่ไม่แน่นอน (ได้จากการกะประมาณ)'; const d=rep.replace('.','').split(''); const last=d[d.length-1];
    opts=u(`เลข ${last}`,[...d.slice(0,-1).reverse().map(x=>`เลข ${x}`),'ทุกตัว','ไม่มีตัวที่ไม่แน่นอน']); why=base+` ตัวสุดท้าย (${last}) ได้จากการกะประมาณจึงเป็นตัวที่ไม่แน่นอน แต่ยังนับเป็นเลขนัยสำคัญ`; lv='mid'; }
  const q=mkQ('concept',lv,st,'กระบอกตวง',[F('num',opts[0])],[why],{sub:'cf'+i,pg:10}); const sh=shuf(opts);
  q.mc={opts:sh,ans:sh.indexOf(opts[0])}; q.mcOnly=true; q.plain=true; q.fig={k:'cyl',step,v}; return q; }

/* ---------- 8. หลักการ (ช้อยส์อย่างเดียว) ---------- */
const CONCEPT=[
  ['ระบบเลขโรมันมีสัญลักษณ์พื้นฐานกี่ตัว (รวม ss)',['8 ตัว','7 ตัว','6 ตัว','10 ตัว'],'ss = ½ และ I V X L C D M รวมเป็น 8 ตัว ระบบเลขโรมันไม่มีสัญลักษณ์แทน 0','easy',3],
  ['ss ในใบสั่งยามีค่าเท่าไร',['½','1','5','50'],'ss มาจาก semis (ภาษาละติน แปลว่าครึ่ง) ใช้แทน ½','easy',3],
  ['ข้อใดคือตัวเลขโรมันที่ใช้เป็น "ตัวลบ" ได้',['I, X และ C','I, V และ X','V, L และ D','ทุกตัว'],'ตัวลบมีแค่ I X C และลบได้จากเลขที่ค่าถัดไป 2 ค่าเท่านั้น (I จาก V X, X จาก L C, C จาก D M)','easy',4],
  ['เขียน 99 เป็นเลขโรมันข้อใดถูก',['XCIX','IC','LXXXXIX','XCVIIII'],'I ลบได้แค่จาก V และ X ห้ามเขียน IC ต้องเป็น 90 + 9 = XC + IX = XCIX','mid',4],
  ['หลักการเพิ่มของเลขโรมัน ตัวเดียวกันเขียนซ้ำได้ไม่เกินกี่ตัว',['3 ตัว','2 ตัว','4 ตัว','ไม่จำกัด'],'เขียนซ้ำได้ไม่เกิน 3 ตัว เช่น 40 ไม่เขียน XXXX แต่เขียน XL','easy',4],
  ['ขีด "−" บนตัวอักษรโรมันหมายถึงอะไร',['คูณค่าด้วย 1,000','คูณค่าด้วย 100','ลบออก 1,000','ใช้แทนเลขลบ'],'ตัวที่มีขีดบนมีค่าเพิ่มขึ้น 1,000 เท่า เช่น V̄ = 5,000','easy',5],
  ['X̄ มีค่าเท่าไร',['10,000','1,000','100,000','10'],'X = 10 ขีดบนคูณ 1,000 จึงได้ 10,000','easy',5],
  ['เลขนัยสำคัญใช้เพื่ออะไร',['บอกความละเอียดของเครื่องมือวัดและความเที่ยงของข้อมูล','บอกหน่วยของการวัด','ทำให้ตัวเลขดูสวยงาม','บอกค่าที่แท้จริงทุกครั้ง'],'ใช้ระบุค่าประมาณ บ่งบอกความละเอียดของอุปกรณ์ที่ใช้วัด และแสดงความแม่นยำภายในความเที่ยงของเครื่องมือ','easy',7],
  ['ตัวเลขตัวสุดท้ายของค่าที่อ่านจากการวัดเรียกว่าอะไร',['ตัวเลขที่ไม่แน่นอน (uncertainty) ได้จากการกะประมาณ','ตัวเลขที่แน่นอน (certainty)','ตัวเลขที่ไม่ใช่เลขนัยสำคัญ','ตัวเลขที่ต้องตัดทิ้งเสมอ'],'ตัวเลขทุกตัวที่บันทึกเป็นเลขนัยสำคัญ แต่ตัวสุดท้ายเป็นค่าที่กะประมาณเองเพราะอยู่ระหว่างขีด','mid',7],
  ['เครื่องมือที่มีขีดละเอียดกว่าจะให้ผลอย่างไร',['ได้ตัวเลขที่มีเลขนัยสำคัญมากกว่า','ได้เลขนัยสำคัญน้อยกว่า','จำนวนเลขนัยสำคัญเท่าเดิม','อ่านค่าไม่ได้'],'เช่น กระบอกตวงขีดละ 1 อ่านได้ 78.5 (3 ตัว) แต่บีกเกอร์ขีดละ 10 อ่านได้ 78 (2 ตัว)','easy',8],
  ['เลข 0 ในตำแหน่งใด "ไม่" นับเป็นเลขนัยสำคัญ',['0 ที่นำหน้าเลขตัวแรก เช่น 0.0023','0 ที่อยู่ระหว่างเลข เช่น 202','0 ท้ายหลังจุดทศนิยม เช่น 12.50','0 ในเลขหน้า ×10 เช่น 2.50 ×10³'],'0 ที่นำหน้าเลขตัวแรกทั้งซ้ายและหลังจุดทศนิยมไม่มีนัยสำคัญ (ข้อ 4)','mid',8],
  ['ทำไม 2500 จึงบอกจำนวนเลขนัยสำคัญแน่นอนไม่ได้',['0 ท้ายจำนวนเต็มอาจเป็นหรือไม่เป็นเลขนัยสำคัญก็ได้','เพราะไม่มีจุดทศนิยมจึงไม่มีเลขนัยสำคัญ','เพราะ 0 ทุกตัวไม่นับ','เพราะเป็นเลขคู่'],'2500 มีได้ 2 ถึง 4 ตัว ถ้าต้องการให้ชัดให้เขียนเป็น 2.5×10³ (2 ตัว) 2.50×10³ (3 ตัว) หรือ 2.500×10³ (4 ตัว)','mid',8],
  ['เครื่องชั่งความไว 0.001 g ชั่งสาร 60 mg ต้องบันทึกอย่างไร',['0.0600 g','0.060 g','0.06000 g','0.06 g'],'บันทึกถึงหลักที่เครื่องชั่งบอกได้ (3 ตำแหน่ง) แล้วเพิ่มตัวประมาณอีก 1 หลัก = 0.0600 g ส่วน 0.06000 g ละเอียดเกินจริง','mid',10],
  ['การบวกและการลบ ผลลัพธ์ต้องมีอะไรเท่ากับตัวที่น้อยที่สุด',['จำนวนตำแหน่งหลังจุดทศนิยม','จำนวนเลขนัยสำคัญ','จำนวนหลักทั้งหมด','จำนวนเลข 0'],'บวกลบดูตำแหน่งทศนิยมน้อยที่สุด ส่วนคูณหารดูจำนวนเลขนัยสำคัญน้อยที่สุด','easy',14],
  ['การคูณและการหาร ผลลัพธ์ต้องมีอะไรเท่ากับตัวที่น้อยที่สุด',['จำนวนเลขนัยสำคัญ','จำนวนตำแหน่งทศนิยม','จำนวนหลักหน้าจุด','จำนวนเลขคี่'],'คูณหารให้ผลลัพธ์มีจำนวนเลขนัยสำคัญเท่ากับตัวที่มีเลขนัยสำคัญน้อยที่สุด','easy',14],
  ['ควรปัดตัวเลขตอนไหนเมื่อคำนวณหลายขั้น',['ปัดตอนท้ายครั้งเดียว','ปัดทุกขั้นตอน','ปัดก่อนเริ่มคำนวณ','ไม่ต้องปัดเลย'],'คำนวณตามปกติให้เสร็จก่อน แล้วค่อยปัดตอนท้ายครั้งเดียวเพื่อไม่ให้ความคลาดเคลื่อนสะสม','mid',16],
  ['2.85 ต้องการเลขนัยสำคัญ 2 ตัว ใช้กฎข้อใด',['5 พอดีไม่มีเลขตาม เลขหน้าเป็นคู่ จึงตัดทิ้งได้ 2.8','5 ขึ้นไปปัดขึ้นเสมอ ได้ 2.9','ตัดทิ้งทุกกรณี ได้ 2.8','เลขหน้าเป็นคู่ ปัดขึ้นได้ 2.9'],'ตัวเลขที่พิจารณาคือ 5 และไม่มีเลขต่อท้าย เลขหน้า 5 คือ 8 เป็นเลขคู่ จึงตัด 5 ทิ้งเฉยๆ ได้ 2.8','hard',11],
  ['ตัวเลขที่พิจารณาคือ 5 และมีเลขที่ไม่ใช่ 0 ตามหลัง ต้องทำอย่างไร',['ปัดขึ้นเสมอ','ดูเลขหน้าว่าคู่หรือคี่','ตัดทิ้งเสมอ','ปัดลงเสมอ'],'เพราะค่าที่ตัดทิ้งมากกว่าครึ่ง เช่น 0.2352 → 2 ตัว ได้ 0.24','mid',11],
  ['2,376.55 ต้องการเลขนัยสำคัญ 2 ตัว ควรตอบข้อใด',['2.4 × 10³','24','2.3 × 10³','2,376'],'ห้ามตอบ 24 เพราะค่าเปลี่ยน ต้องเขียน 2.4 × 10³ หรือ 2,400 ซึ่งแบบยกกำลังสิบบอกจำนวนเลขนัยสำคัญได้ชัดกว่า','hard',16],
  ['ตวงสาร 5 mL ด้วยกระบอกตวงที่อ่านได้ต่ำสุด 0.1 mL ต้องบันทึกอย่างไร',['5.00 mL','5.0 mL','5 mL','5.000 mL'],'เลข 0 ตัวแรกหลังจุดอ่านได้จากขีด และ 0 ตัวท้ายเป็นค่าประมาณ จึงบันทึก 5.00 mL','mid',11],
  ['ระบบเลขโรมันมีเลข 0 หรือไม่',['ไม่มี','มี เขียนด้วย O','มี เขียนด้วย N','มีเฉพาะในใบสั่งยา'],'ระบบเลขโรมันไม่มีสัญลักษณ์แทนเลข 0','easy',3],
  ['L มีค่าเท่าไร',['50','500','5','100'],'I 1 · V 5 · X 10 · L 50 · C 100 · D 500 · M 1,000','easy',3],
  ['D มีค่าเท่าไร',['500','50','1,000','5,000'],'D = 500 ส่วน M = 1,000','easy',3],
  ['C มีค่าเท่าไร',['100','1,000','50','500'],'C = 100 (มาจาก centum)','easy',3],
  ['ss ในใบสั่งยามาจากคำว่าอะไร',['semis ภาษาละติน แปลว่าครึ่ง','single แปลว่าหนึ่ง','semi-solid กึ่งแข็ง','sixteen สิบหก'],'ss มาจาก semis แปลว่าครึ่ง จึงมีค่า ½','easy',3],
  ['iss ในใบสั่งยามีค่าเท่าไร',['1½','½','2','11'],'i = 1 รวมกับ ss = ½ จึงได้ 1½','mid',3],
  ['เลขโรมันเขียนด้วยตัวพิมพ์แบบใดได้',['ตัวพิมพ์เล็กหรือใหญ่ก็ได้','ตัวพิมพ์ใหญ่เท่านั้น','ตัวพิมพ์เล็กเท่านั้น','ต้องมีขีดบนทุกตัว'],'เขียนได้ทั้งตัวพิมพ์เล็กและใหญ่ เช่น xii = XII = 12','easy',3],
  ['ตามหลักการเพิ่ม ต้องเรียงตัวเลขโรมันอย่างไร',['จากค่ามากไปค่าน้อย','จากค่าน้อยไปค่ามาก','เรียงแบบใดก็ได้','เรียงตามลำดับตัวอักษร'],'หลักการเพิ่ม: เรียงจากมากไปน้อย แล้วนำค่ามาบวกกัน เช่น CXII = 100+10+1+1','easy',4],
  ['เลขโรมันตัวใด "ห้าม" ใช้เป็นตัวลบ',['V','I','X','C'],'ตัวลบมีแค่ I X C ส่วน V L D ใช้เป็นตัวลบไม่ได้','easy',4],
  ['เขียน 40 เป็นเลขโรมันข้อใดถูก',['XL','XXXX','LX','VVVV'],'ซ้ำได้ไม่เกิน 3 ตัว จึงใช้หลักการลด 50 − 10 = XL (LX คือ 60)','easy',4],
  ['เขียน 49 เป็นเลขโรมันข้อใดถูก',['XLIX','IL','XLVIIII','LIX'],'I ลบได้แค่จาก V และ X ห้ามเขียน IL ต้องเป็น 40 + 9 = XL + IX','mid',4],
  ['เขียน 990 เป็นเลขโรมันข้อใดถูก',['CMXC','XM','DCCCCXC','CMLXL'],'X ลบได้แค่จาก L และ C ห้ามเขียน XM ต้องเป็น 900 + 90 = CM + XC','mid',4],
  ['เขียน 400 เป็นเลขโรมันข้อใดถูก',['CD','CCCC','DC','DCCCC'],'C ลบจาก D ได้ 500 − 100 = CD (DC คือ 600)','easy',4],
  ['ทำไม VX จึงใช้แทน 5 ไม่ได้',['เพราะ V ไม่ใช่ตัวลบ','เพราะ V ลบได้เฉพาะจาก L','เพราะเขียนซ้ำเกิน 3 ตัว','เพราะต้องมีขีดบน'],'ตัวลบมีแค่ I X C ดังนั้น 5 ต้องเขียน V ตัวเดียว','mid',4],
  ['XC = 90 ถูกต้องตามกฎข้อใด',['X ลบได้จาก L และ C ซึ่งเป็นค่าถัดไป 2 ค่า','X ลบได้จากทุกตัวที่มากกว่า','เป็นหลักการเพิ่ม 10 + 100','C เป็นตัวลบ'],'หลักการลด: ตัวลบ I X C ลบได้จากเลขที่ค่าถัดไป 2 ค่าเท่านั้น X จึงลบได้จาก L และ C','mid',4],
  ['ข้อใดมีค่ามากที่สุด',['MCM','MCC','MCD','MXC'],'MCM = 1,900 · MCC = 1,200 · MCD = 1,400 · MXC = 1,090','mid',4],
  ['ข้อใดเขียนผิดหลักเลขโรมัน',['IIII','XIV','XLIV','CDXC'],'ตัวเดียวกันซ้ำได้ไม่เกิน 3 ตัว 4 ต้องเขียน IV','easy',4],
  ['V̄ มีค่าเท่าไร',['5,000','500','50,000','5'],'ขีดบนคูณ 1,000 → 5 × 1,000 = 5,000','easy',5],
  ['I̅ (I ขีดบน) มีค่าเท่ากับตัวใด',['M','D','C','X'],'1 × 1,000 = 1,000 เท่ากับ M','easy',5],
  ['C̄ มีค่าเท่าไร',['100,000','10,000','1,000,000','1,000'],'100 × 1,000 = 100,000','easy',5],
  ['M̄ มีค่าเท่าไร',['1,000,000','100,000','10,000','1,000'],'1,000 × 1,000 = 1,000,000','mid',5],
  ['ขีดบนตัวเลขโรมันนิยมใช้เมื่อใด',['เมื่อจำนวนมากกว่า 3,999','เมื่อเป็นเลขคี่','เมื่อเป็นทศนิยม','เมื่อเป็นเลขติดลบ'],'MMM = 3,000 ซ้ำได้สูงสุด 3 ตัว จำนวนตั้งแต่ 4,000 ขึ้นไปจึงใช้ขีดบนแทนการคูณ 1,000','mid',5],
  ['การบวก ลบ คูณ หาร เลขโรมันต้องทำอย่างไร',['แปลงเป็นเลขอารบิกก่อน แล้วจึงคำนวณ','บวกตัวอักษรตรงๆ','ตัดตัวที่ซ้ำกันออก','คำนวณทีละตัวจากขวาไปซ้าย'],'แปลงเป็นอารบิกก่อน เช่น MC × VIII = 1,100 × 8 = 8,800','easy',7],
  ['เลขนัยสำคัญ (significant figures) หมายถึงข้อใด',['ตัวเลขทุกตัวที่ได้จากการวัด รวมตัวสุดท้ายที่กะประมาณ','เฉพาะตัวเลขที่แน่นอน','เฉพาะตัวเลขหลังจุดทศนิยม','เฉพาะตัวเลขที่ไม่ใช่ 0'],'ตัวเลขที่อ่านได้แน่นอนทั้งหมด รวมกับตัวสุดท้ายที่กะประมาณ 1 ตัว','easy',7],
  ['ค่าที่บันทึกจากการวัด มีตัวเลขที่ไม่แน่นอนกี่ตัว',['1 ตัว คือตัวสุดท้าย','2 ตัวสุดท้าย','ไม่มีเลย','ทุกตัว'],'บันทึกถึงขีดที่ละเอียดที่สุด แล้วกะประมาณเพิ่มอีก 1 หลัก ตัวนั้นเป็นตัวที่ไม่แน่นอน','mid',7],
  ['เลข 1 ถึง 9 นับเป็นเลขนัยสำคัญหรือไม่',['นับเสมอ','นับเฉพาะหลังจุดทศนิยม','นับเฉพาะหน้าจุดทศนิยม','ไม่นับ'],'กฎข้อ 1: ตัวเลขที่ไม่ใช่ 0 นับเป็นเลขนัยสำคัญทุกตัว','easy',8],
  ['เลข 0 ที่อยู่ระหว่างเลขอื่น เช่น 2002',['นับเป็นเลขนัยสำคัญ','ไม่นับ','นับเฉพาะตัวแรก','ขึ้นกับเครื่องมือ'],'0 ระหว่างเลขที่ไม่ใช่ 0 นับเสมอ 2002 จึงมี 4 ตัว','easy',8],
  ['เลข 0 ท้ายหลังจุดทศนิยม เช่น 12.50',['นับเป็นเลขนัยสำคัญ','ไม่นับ','บอกไม่ได้','นับเฉพาะเมื่อมีหน่วย'],'0 ท้ายหลังจุดทศนิยมแสดงความละเอียดของการวัด จึงนับ 12.50 มี 4 ตัว','easy',8],
  ['0.00450 มีเลขนัยสำคัญกี่ตัว',['3 ตัว','5 ตัว','6 ตัว','2 ตัว'],'0 นำหน้าไม่นับ เหลือ 4 5 0 โดย 0 ท้ายหลังจุดนับ = 3 ตัว','mid',8],
  ['100.0 มีเลขนัยสำคัญกี่ตัว',['4 ตัว','1 ตัว','3 ตัว','บอกไม่ได้'],'0 ท้ายหลังจุดนับ และ 0 ที่อยู่ระหว่าง 1 กับ 0 ตัวนั้นก็นับ = 4 ตัว','mid',8],
  ['ข้อใดมีเลขนัยสำคัญ 4 ตัวแน่นอน',['2.500 × 10³','2500','0.0025','25.0'],'2500 บอกไม่ได้แน่ (2-4 ตัว) · 0.0025 มี 2 ตัว · 25.0 มี 3 ตัว','mid',8],
  ['ต้องการบอกว่า 2500 มีเลขนัยสำคัญ 3 ตัว ควรเขียนอย่างไร',['2.50 × 10³','2.5 × 10³','2.500 × 10³','25 × 10²'],'เขียนแบบยกกำลังสิบ ส่วนหน้ามี 3 ตัว คือ 2.50','mid',8],
  ['ตัวเลขในรูป a × 10ⁿ นับเลขนัยสำคัญจากส่วนใด',['เฉพาะ a','เฉพาะ 10ⁿ','ทั้ง a และ n','เฉพาะ n'],'นับเฉพาะ a เช่น 2566 × 10⁻⁴ มี 4 ตัว','easy',8],
  ['บีกเกอร์ขีดละ 10 mL ระดับอยู่ระหว่าง 70 กับ 80 ค่อนไปทาง 80 ควรบันทึกแบบใด',['78 mL','78.5 mL','80 mL','70 mL'],'ขีดละเอียดสุดคือหลักสิบ จึงกะประมาณได้แค่หลักหน่วย ได้ 78 mL (2 ตัว)','mid',8],
  ['กระบอกตวงขีดละ 1 mL บันทึกค่าได้ละเอียดถึงหลักใด',['ทศนิยม 1 ตำแหน่ง','จำนวนเต็ม','ทศนิยม 2 ตำแหน่ง','หลักสิบ'],'อ่านได้ถึงหลักหน่วยจากขีด แล้วกะประมาณเพิ่ม 1 หลัก เช่น 34.5 mL','mid',10],
  ['อ่านปริมาตรของเหลวในกระบอกตวงต้องอ่านที่ตำแหน่งใด',['ท้องโค้ง (meniscus) ของผิวของเหลว','ขอบบนสุดของของเหลว','ขอบปากกระบอก','ก้นกระบอก'],'มองระดับสายตาตรงกับท้องโค้งของผิวของเหลว','easy',10],
  ['"ตัวเลขที่พิจารณา" ในการปัดเลข คือตัวใด',['ตัวแรกที่จะถูกตัดทิ้ง','ตัวสุดท้ายที่เก็บไว้','ตัวแรกทางซ้ายสุด','ตัวที่มีค่ามากที่สุด'],'ดูตัวแรกที่จะถูกตัดทิ้ง แล้วใช้กฎ มากกว่า 5 / น้อยกว่า 5 / 5 พอดี','easy',11],
  ['ถ้าตัวเลขที่พิจารณามากกว่า 5 ต้องทำอย่างไร',['ปัดขึ้น','ตัดทิ้ง','ดูเลขหน้าว่าคู่หรือคี่','ปัดลง'],'เช่น 2.46 → 2 ตัว ได้ 2.5','easy',11],
  ['ถ้าตัวเลขที่พิจารณาน้อยกว่า 5 ต้องทำอย่างไร',['ตัดทิ้ง (ปัดลง)','ปัดขึ้น','ดูเลขหน้าว่าคู่หรือคี่','เติม 0 แทน'],'เช่น 2.43 → 2 ตัว ได้ 2.4','easy',11],
  ['5 พอดีไม่มีเลขตาม และเลขหน้าเป็นเลขคี่ ต้องทำอย่างไร',['ปัดขึ้นให้เป็นเลขคู่','ตัดทิ้ง','ปัดลง','เก็บเลข 5 ไว้'],'เช่น 3.975 → 3 ตัว เลขหน้าคือ 7 (คี่) ปัดขึ้นได้ 3.98','mid',11],
  ['3.975 ต้องการเลขนัยสำคัญ 3 ตัว',['3.98','3.97','4.0','3.975'],'ตัวที่พิจารณาคือ 5 พอดี เลขหน้า 7 เป็นคี่ จึงปัดขึ้น','mid',11],
  ['0.8250 ต้องการเลขนัยสำคัญ 2 ตัว',['0.82','0.83','0.8','0.825'],'5 ตามด้วย 0 ถือว่าเป็น 5 พอดี เลขหน้า 2 เป็นคู่ จึงตัดทิ้ง','hard',11],
  ['0.2352 ต้องการเลขนัยสำคัญ 2 ตัว',['0.24','0.23','0.235','0.2'],'ตัวที่พิจารณาคือ 5 และมี 2 ตามหลัง (ไม่ใช่ 0) จึงปัดขึ้นเสมอ','mid',11],
  ['กรณี 5 พอดี ทำไมจึงให้ผลลงท้ายด้วยเลขคู่',['ให้โอกาสปัดขึ้นและปัดลงพอๆ กัน ลดความคลาดเคลื่อนสะสม','เพราะเลขคู่หารด้วย 2 ลงตัว','เพราะเครื่องชั่งอ่านได้แค่เลขคู่','เพื่อให้ได้เลขนัยสำคัญมากขึ้น'],'ถ้าปัดขึ้นทุกครั้ง ผลรวมจะเอียงขึ้นเรื่อยๆ การปัดให้เป็นเลขคู่ช่วยให้สมดุล','hard',11],
  ['การคำนวณแบบใดใช้กฎ "ตำแหน่งทศนิยมน้อยที่สุด"',['การบวกและการลบ','การคูณและการหาร','การยกกำลัง','ทุกการคำนวณ'],'บวกลบดูตำแหน่งทศนิยม คูณหารดูจำนวนเลขนัยสำคัญ','easy',14],
  ['12.1 + 0.035 + 3.24 ควรตอบอย่างไร',['15.4','15.375','15.38','15'],'ได้ 15.375 ตัวที่มีทศนิยมน้อยสุดคือ 12.1 (1 ตำแหน่ง) จึงปัดเป็น 15.4','mid',14],
  ['2.0 × 3.00 × 4.000 ผลลัพธ์ควรมีเลขนัยสำคัญกี่ตัว',['2 ตัว','3 ตัว','4 ตัว','9 ตัว'],'คูณหารดูตัวที่มีเลขนัยสำคัญน้อยที่สุด คือ 2.0 (2 ตัว) ตอบ 24','mid',14],
  ['4.0 × 2.555 ควรตอบอย่างไร',['1.0 × 10¹','10.22','10.2','1 × 10¹'],'ได้ 10.22 ต้องการ 2 ตัวตาม 4.0 ตอบ 10 ไม่ชัดว่ามีกี่ตัว จึงเขียน 1.0 × 10¹','hard',16],
  ['ทำไมไม่ควรปัดเลขทุกขั้นตอน',['ความคลาดเคลื่อนจากการปัดจะสะสม ทำให้ผลเพี้ยน','เพราะเสียเวลา','เพราะผิดกฎเลขโรมัน','เพราะได้เลขนัยสำคัญมากเกินไป'],'ให้คำนวณจนเสร็จ แล้วปัดตอนท้ายครั้งเดียว','mid',16]
];
const CROM=new Set([0,1,2,3,4,5,6,...Array.from({length:23},(_,k)=>20+k)]);
function bConcept(i){ const [st,opts,why,lv,pg]=CONCEPT[i]; const sh=shuf(opts);
  const q=mkQ('concept',lv,st,'',[F('num',opts[0])],[why],{sub:'c'+i,pg}); q.mc={opts:sh,ans:sh.indexOf(opts[0])}; q.mcOnly=true; q.plain=true; return q; }

/* ---------- ตัวสุ่มโจทย์ ---------- */
const decStr=(sig,dp,ip=null)=>{ for(;;){ const intLen=ip!=null?ip:Math.max(1,sig-dp); let s=''; for(let i=0;i<sig;i++) s+=i===0?ri(1,9):ri(0,9);
  if(dp>=sig){ return '0.'+'0'.repeat(dp-sig)+s; } const a=s.slice(0,sig-dp), b=s.slice(sig-dp); const r=a+(b?'.'+b:''); if(!/\.\d*0$/.test(r)||Math.random()<.3) return r; } };
const GEN={
  r2a(lv){ let n; if(lv==='easy'){ do{ n=pick([ri(1,39),ri(50,89),ri(100,399),ri(1000,3399)]); }while(/(IV|IX|XL|XC|CD|CM)/.test(romanSmall(n))); } else if(lv==='mid'){ do{ n=ri(40,3999); }while(!/(IV|IX|XL|XC|CD|CM)/.test(romanSmall(n))); } else n=ri(4000,49999); return bR2A(toRoman(n),lv); },
  a2r(lv){ let n=lv==='easy'?ri(1,388):lv==='mid'?ri(40,3999):ri(4000,49999); if(lv==='easy') while(/(IV|IX|XL|XC|CD|CM)/.test(romanSmall(n))) n=ri(1,388); if(lv==='mid') while(!/(IV|IX|XL|XC|CD|CM)/.test(romanSmall(n))) n=ri(40,3999); return bA2R(n,lv); },
  rcalc(lv){ let a,b,op;
    if(lv==='easy'){ a=ri(10,400); b=ri(5,300); op=pick(['+','-']); if(op==='-'&&b>a)[a,b]=[b,a]; if(a===b) a+=7; return bRCalc(toRoman(a)+op+toRoman(b),lv); }
    if(lv==='mid'){ op=pick(['×','÷','-']); if(op==='×'){a=ri(11,120);b=ri(2,12);} else if(op==='÷'){b=ri(2,12);a=b*ri(3,90);} else {a=ri(400,1999);b=ri(100,a-50);} return bRCalc(toRoman(a)+op+toRoman(b),lv); }
    const k=pick(['big','three']); if(k==='big'){ a=ri(5000,9999); b=ri(4000,a-200); return bRCalc(toRoman(a)+'-'+toRoman(b),lv); }
    a=ri(200,900); b=ri(20,a-50); const c=ri(100,900); return bRCalc(toRoman(a)+'-'+toRoman(b)+'+'+toRoman(c),lv); },
  sfcount(lv){ let s;
    if(lv==='easy') s=pick([decStr(ri(2,4),ri(1,3)),String(ri(11,9999)).replace(/0/g,()=>String(ri(1,9)))]);
    else if(lv==='mid') s=pick([`0.${'0'.repeat(ri(1,4))}${ri(1,9)}${ri(0,9)}${Math.random()<.5?ri(1,9):''}`,`${ri(1,9)}0${ri(1,9)}${Math.random()<.5?'.'+ri(1,9):''}`,`${ri(1,99)}.${ri(1,9)}${'0'.repeat(ri(1,2))}`,`0.${ri(1,9)}${ri(1,9)}00`,`${ri(1,9)}00${ri(1,9)}.0${ri(1,9)}`]);
    else s=pick([`${ri(1,9)}${ri(1,9)}${'0'.repeat(ri(1,4))}`,`${decStr(ri(2,4),ri(1,3),1)}x10^${pick([2,3,-3,-4,4])}`,`${ri(11,999)}x10^${pick([-4,-2,2,3])}`,`${ri(1,9)}.${ri(1,9)}0x10^${ri(2,5)}`]);
    return bSFCount(s,lv); },
  round(lv){ for(let t=0;t<40;t++){ let s,k;
      if(lv==='easy'){ k=ri(2,3); s=decStr(k+ri(1,2),ri(1,3)); }
      else if(lv==='mid'){ k=ri(2,3); const base=decStr(k,ri(1,k)); s=base+'5'; if(!base.includes('.')) s=base+'.5'; }
      else { const v=pick(['more','zero','lead','sci']); k=ri(2,3);
        if(v==='more'){ const b=decStr(k,ri(1,k)); s=(b.includes('.')?b:b+'.')+'5'+ri(1,9)+(Math.random()<.5?ri(0,9):''); }
        else if(v==='zero'){ const b=decStr(k,ri(1,k)); s=(b.includes('.')?b:b+'.')+'5'+'0'.repeat(ri(1,2)); }
        else if(v==='lead'){ s='0.'+'0'.repeat(ri(1,3))+String(ri(100,9999)); }
        else { k=2; s=String(ri(1100,99999))+(Math.random()<.5?'.'+ri(1,9)+ri(0,9):''); } }
      const R=roundInfo(s,'sig',k); if(R.rule==='pad') continue; if(lv==='easy'&&R.rule!=='gt'&&R.rule!=='lt') continue; if(lv==='mid'&&!/^5(odd|even)$/.test(R.rule)) continue;
      return bRound(s,k,lv); } return bRound('2.769',3,lv); },
  sfcalc(lv){ for(let t=0;t<60;t++){ let e;
      if(lv==='easy'){ const a=decStr(ri(3,5),ri(1,3)), b=decStr(ri(2,4),ri(0,2)); e=Math.random()<.6?`${a} + ${b}`:(+a>+b?`${a} - ${b}`:`${b} - ${a}`); }
      else if(lv==='mid'){ const a=decStr(ri(2,4),ri(1,3)), b=decStr(ri(2,5),ri(1,3)); e=Math.random()<.6?`${a} x ${b}`:`${a} ÷ ${b}`; }
      else { if(Math.random()<.5){ const a=decStr(ri(3,4),ri(1,2)),b=decStr(ri(3,4),ri(1,3)),c=decStr(ri(2,3),ri(1,2)); e=`(${a} x ${b}) ÷ ${c}`; }
        else { const a=String(ri(2,99)), b=decStr(ri(3,4),ri(1,2)), c=decStr(ri(4,6),ri(2,5)); e=`${a} + ${b} + ${c}`; } }
      const q=bSFCalc(e,lv); if(/^5/.test(q.rule)||/^-/.test(q.fields[0].show)) continue; return q; } return bSFCalc('2.45 x 3.2',lv); },
  record(lv){ const r=Math.random();
    if(r<.55){ const step=lv==='easy'?10:lv==='mid'?1:0.1; let v;
      if(step===10) v=ri(1,4)*10+ri(1,9); else if(step===1) v=ri(12,45)+ri(1,9)/10; else v=+(ri(2,7)+ri(1,9)/10+ri(1,9)/100).toFixed(2);
      return bCylinder(step,v,lv); }
    if(r<.8){ const a=lv==='easy'?0.01:pick([0.001,0.01,0.1]); const b=a===0.1?ri(2,9)*100:pick([ri(1,9)*10,ri(11,99)*10,ri(101,999)]); return bRecord('bal',a,b,lv); }
    const a=pick([0.1,1]); return bRecord('vol',a,a===1?ri(5,45):ri(2,9),lv); },
  concept(lv){ const ids=CONCEPT.map((c,i)=>i).filter(i=>lv==='mix'||CONCEPT[i][3]===lv); return bConcept(pick(ids.length?ids:CONCEPT.map((c,i)=>i))); }
};

/* ---------- ชุดแบบฝึกหัดในชีท (ข้อ 1 ถึง 4.4) ---------- */
function setSheet(){ const S=o=>({src:'ชีทแบบฝึกหัด',...o}); return [
  ...[18,450,1582,34444].map(n=>bA2R(n,null,S({no:'ข้อ 1'}))),
  ...['V~MMCMXLIII','X~X~MMMCMXII','CMLXXIV','LXIV'].map(r=>bR2A(r,null,S({no:'ข้อ 2'}))),
  ...['CCLI+CXXXII','DCCLXVIII-CDLII','CDXLIV-LXXVII+DC','V~MMMDCXLIX-V~DCCXXXVIII','XL×VI','LXXII÷IX'].map(e=>bRCalc(e,null,S({no:'ข้อ 3'}))),
  ...['4.76','0.0065','7200','0.203','4.730','785x10^-4','25x10^2'].map(s=>bSFCount(s,null,S({no:'ข้อ 4'}))),
  bCylinder(10,28,'mid',S({no:'แนวข้อ 5'})),
  ...[['2.769',3],['2.432',2],['725.08',3],['0.00234',3],['19.76',3],['54.674876',4],['0.8765',2]].map(([s,k])=>bRound(s,k,null,S({no:'ข้อ 4.3'}))),
  ...['2.823 + 586.3','(55.2 x 12.333) ÷ 6.1','80.25 - 75.1','6 + 3.17 + 4.356194','2.45 x 3.2','(26.5 ÷ 4.0) x 1.1','703 + 8 + 0.87','14.28 ÷ 0.714','28.326 + 8.97 + 3.0','562.9 - 328.26','72.4 x 0.084'].map(e=>bSFCalc(e,null,S({no:'ข้อ 4.4'})))
];}
/* ---------- ชุดตัวอย่างในสไลด์ ---------- */
function setSlide(){ const S=(pg)=>({src:'ตัวอย่างในสไลด์',pg}); return [
  ...['II','VII','LX','CXII','CXXXVI','MCCCLXVII'].map(r=>bR2A(r,null,S(4))),
  ...[95,420,7240,2530000].map(n=>bA2R(n,null,S(6))),
  ...['MMLV','V~II','LXV','MIX'].map(r=>bR2A(r,null,S(6))),
  ...['LXVII+CLXVI','XXXIII-XII','MC×VIII','CM÷IX'].map(e=>bRCalc(e,null,S(7))),
  ...['1.212','2002','200.01','12.50','0.1200','0.0001200','0.00004','66','5.66','560000','2566.6','6.6x10^2','2566x10^-4','231','0.0025','3679','0.000005','6500'].map(s=>bSFCount(s,null,S(8))),
  bRecord('vol',0.1,5,null,S(11)), bRecord('bal',0.001,60,null,S(10)), bRecord('bal',0.01,60,null,S(10)), bRecord('vol',1,19,null,S(11)), bCylinder(10,34,null,S(10)), bCylinder(1,34.5,null,S(10)),
  ...[['2.46',2],['2.43',2],['2.85',2],['3.975',3],['0.2352',2],['0.8250',2],['2.78',2],['2.51',2],['7.265',3],['6.305',3],['6.45',2],['6.7835',4],['3.335',3],['2.75',2],['8.5654',3],['5.253',2],['4.8754',3],['6.56650',4],['4.250',2]].map(([s,k])=>bRound(s,k,null,S(12))),
  ...['12.45 + 134.324 + 60.4786','51.43 + 2.0','123.01 + 1.2 - 50.00000','23.2 x 35.45','12.3 ÷ 22.4','432.10 x 5.5','3.45 x 160.6531','0.6214 ÷ 4.52','5.432 ÷ 0.7'].map(e=>bSFCalc(e,null,S(15)))
];}

/* ===================== ชุดข้อสอบเพิ่มเติม: แนวชีท 20 ชุด + แนวสไลด์ 20 ชุด (ตัวเลขคงที่ทุกครั้งที่เปิด) ===================== */
const NSETS=20;
function seeded(seed,fn){ let a=seed>>>0; const rng=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
  const orig=Math.random; Math.random=rng; try{ return fn(); } finally{ Math.random=orig; } }
/* โครงเหมือนชีท: ข้อ 1 ถึง 4.4 รวม 40 ข้อ */
const SHEET_PLAN=[['a2r','easy','ข้อ 1'],['a2r','mid','ข้อ 1'],['a2r','mid','ข้อ 1'],['a2r','hard','ข้อ 1'],
  ['r2a','hard','ข้อ 2'],['r2a','hard','ข้อ 2'],['r2a','mid','ข้อ 2'],['r2a','mid','ข้อ 2'],
  ['rcalc','easy','ข้อ 3'],['rcalc','easy','ข้อ 3'],['rcalc','hard','ข้อ 3'],['rcalc','hard','ข้อ 3'],['rcalc','mid','ข้อ 3'],['rcalc','mid','ข้อ 3'],
  ['sfcount','easy','ข้อ 4'],['sfcount','mid','ข้อ 4'],['sfcount','hard','ข้อ 4'],['sfcount','mid','ข้อ 4'],['sfcount','mid','ข้อ 4'],['sfcount','hard','ข้อ 4'],['sfcount','hard','ข้อ 4'],
  ['cyl',null,'ข้อ 5'],
  ['round','easy','ข้อ 4.3'],['round','easy','ข้อ 4.3'],['round','easy','ข้อ 4.3'],['round','hard','ข้อ 4.3'],['round','mid','ข้อ 4.3'],['round','easy','ข้อ 4.3'],['round','hard','ข้อ 4.3'],
  ['sfcalc','easy','ข้อ 4.4'],['sfcalc','hard','ข้อ 4.4'],['sfcalc','easy','ข้อ 4.4'],['sfcalc','hard','ข้อ 4.4'],['sfcalc','mid','ข้อ 4.4'],['sfcalc','hard','ข้อ 4.4'],['sfcalc','hard','ข้อ 4.4'],['sfcalc','mid','ข้อ 4.4'],['sfcalc','hard','ข้อ 4.4'],['sfcalc','easy','ข้อ 4.4'],['sfcalc','mid','ข้อ 4.4']];
/* โครงแนวตัวอย่างในสไลด์: ไล่ตามลำดับหัวข้อในสไลด์ รวม 30 ข้อ */
const SLIDE_PLAN=[['r2a','easy'],['r2a','easy'],['r2a','mid'],['r2a','hard'],['a2r','mid'],['a2r','mid'],['a2r','hard'],['a2r','hard'],
  ['rcalc','easy'],['rcalc','mid'],['rcalc','mid'],['concept','mix'],
  ['sfcount','easy'],['sfcount','mid'],['sfcount','mid'],['sfcount','hard'],['sfcount','hard'],
  ['record','easy'],['record','mid'],['record','hard'],
  ['round','easy'],['round','easy'],['round','mid'],['round','mid'],['round','hard'],['round','hard'],
  ['sfcalc','easy'],['sfcalc','hard'],['sfcalc','mid'],['sfcalc','mid']];
function buildSet(kind,no){
  return seeded((kind==='sh'?7919:104729)*no+no*no,()=>{
    const plan=kind==='sh'?SHEET_PLAN:SLIDE_PLAN, seen=new Set(), out=[];
    for(const [t,lv,lab] of plan){ let q,g=0;
      do{ if(t==='cyl'){ const step=pick([10,10,1]), v=step===10?ri(1,4)*10+ri(1,9):ri(12,45)+ri(1,9)/10; q=bCylinder(step,v,null); } else q=GEN[t](lv); g++; }while(seen.has(q.id)&&g<20);
      seen.add(q.id); q.src=(kind==='sh'?'แนวชีท':'แนวสไลด์')+' ชุดที่ '+no; if(lab) q.no=lab; out.push(q); }
    return out; });
}

/* ===================== ข้อสอบบทที่ 1: หน้าเลือกโหมด + ผู้เล่น ===================== */
ST.qz=Object.assign({sets:{},ans:0,ok:0,best:0,tp:{},wrong:[],last:null,style:'mix',diff:'mix',n:10,tps:['r2a','a2r','rcalc','sfcount','record','round','sfcalc','concept']},ST.qz||{});
/* ===================== บทที่ 2 มาตรชั่งและตวงทางเภสัชกรรม (เล่ม 2) ===================== */
/* เลขหน้าเป็นเลขหน้าของหนังสือรวม (บทที่ 2 เริ่มหน้า 17) */
const C2P=p=>16+p;
Object.assign(QT,{
  met:{n:'ระบบเมตริก',pg:C2P(4),ch:2},
  apo:{n:'ระบบอะโปธิคารี',pg:C2P(9),ch:2},
  avo:{n:'ระบบอะวัวดูปัวส์',pg:C2P(11),ch:2},
  hh:{n:'มาตรประจำบ้าน',pg:C2P(12),ch:2},
  drop:{n:'หยดและกระบอกตวง',pg:C2P(13),ch:2},
  xs:{n:'แปลงข้ามระบบ (exact, practical)',pg:C2P(16),ch:2},
  word:{n:'โจทย์การจ่ายยา',pg:C2P(14),ch:2},
  con2:{n:'ทฤษฎีบทที่ 2',pg:C2P(3),ch:2}
});
const TP2=Object.keys(QT).filter(k=>QT[k].ch===2), TP1=Object.keys(QT).filter(k=>!QT[k].ch);
const qch=t=>{const c=(QT[t]&&QT[t].ch)||1;return c==='wp'?2:c;};

/* ตัวเลข: ปัดตามจำนวนทศนิยม ตัด 0 ท้าย ใส่จุลภาค */
function fm(x,dp=4){ let s=(+(+x).toFixed(dp)).toString(); if(/e/.test(s)) s=(+x).toFixed(12).replace(/0+$/,'').replace(/\.$/,'');
  const neg=s[0]==='-'; if(neg) s=s.slice(1); const [i,f]=s.split('.'); return (neg?'-':'')+i.replace(/\B(?=(\d{3})+(?!\d))/g,',')+(f?'.'+f:''); }
/* ช่องตอบตัวเลข: ตรวจด้วยค่าตัวเลข ยอมคลาดเคลื่อนได้ tol (หรือค่าอื่นใน alt เช่นค่า practical) */
function NF(val,o={}){ const dp=o.dp==null?4:o.dp, show=fm(val,dp);
  const unitTol=dp>0?0.5*Math.pow(10,-dp):0.5;
  const tol=o.tol!=null?o.tol:Math.max(unitTol,o.rel?Math.abs(val)*o.rel:0);
  const vals=[val,...(o.alt||[])];
  return F('num',show,(o.alt||[]).map(a=>fm(a,dp)),{val,vals,tol,unit:o.unit||'',lab:o.lab||''}); }
function numIn(u,unit){ if(unit) u=String(u==null?'':u).split(unit).join(''); let s=normNum(u).replace(/^[^\d.\-]+/,'').replace(/[^\d.]+$/,''); return /^-?\d*\.?\d+$/.test(s)?parseFloat(s):NaN; }
/* ช้อยส์ตัวเลข: ตัวลวงจากความผิดพลาดที่พบบ่อย */
function mc2(q,wrongVals,dp){ const right=q.fields[0].val, d=dp==null?4:dp, u=q.fields[0].unit;
  const ws=[]; for(const w of wrongVals){ if(w==null||!isFinite(w)||w<=0) continue; const s=fm(w,d); if(s==='0'||s===fm(right,d)||ws.includes(s)) continue; ws.push(s); if(ws.length>=3) break; }
  for(const k of [2,0.5,10,0.1,3,1.5]){ if(ws.length>=3) break; const s=fm(right*k,d); if(s!==fm(right,d)&&!ws.includes(s)) ws.push(s); }
  const R=fm(right,d), opts=shuf([R,...ws.slice(0,3)]).map(x=>u?x+' '+u:x); q.mc={opts,ans:opts.indexOf(u?R+' '+u:R)}; q.plain=true; return q; }
function Q2(t,lv,stem,big,fields,exp,o={}){ return mkQ(t,lv,stem,big,fields,exp,Object.assign({pg:QT[t].pg},o)); }

/* ---------- หน่วย ---------- */
const MU={ /* ระบบเมตริก: เลขชี้กำลังเทียบหน่วยพื้นฐาน */
  mass:[['kg','kilograms',3],['g','grams',0],['dg','decigrams',-1],['cg','centigrams',-2],['mg','milligrams',-3],['µg','micrograms',-6],['ng','nanograms',-9]],
  vol:[['L','liters',0],['dL','deciliters',-1],['mL','milliliters',-3],['µL','microliters',-6],['nL','nanoliters',-9]],
  len:[['km','kilometers',3],['m','meters',0],['cm','centimeters',-2],['mm','millimeters',-3],['µm','micrometers',-6],['nm','nanometers',-9]]
};
const APW=[['grains','gr.',1],['scruples','℈',20],['drams','ʒ',60],['ounces','℥',480],['pounds','lb',5760]];
const APV=[['minims','min',1],['fluid drams','fʒ',60],['fluid ounces','f℥',480],['pints','pt',7680],['quarts','qt',15360],['gallons','gal',61440]];
const nice=()=>pick([ri(1,9),ri(11,99),ri(1,9)+0.5,ri(1,9)*10,ri(1,19)*25,ri(1,99)/100,ri(101,999)/100,ri(1,9)*100+ri(1,9)*10]);

const GEN2={
  met(lv){ const kind=pick(['mass','mass','vol','vol','len']), U=MU[kind];
    if(lv==='hard'&&Math.random()<.55){ /* รวมหลายหน่วยเป็น mg แบบสไลด์ 17 */
      const a=pick([1.25,0.5,2.5,1.5,0.75,2,0.125]), b=ri(5,95), c=pick([20,50,80,250,400,750]);
      const tot=a*1000+b+c/1000;
      return withNum(Q2('met',lv,'ผสมสาร A, B และ C ตามนี้ น้ำหนักรวมเป็นกี่ milligrams',`${fm(a)} g + ${b} mg + ${c} µg`,[NF(tot,{dp:3,unit:'mg'})],
        [`เปลี่ยนทุกตัวเป็น mg ก่อน: ${fm(a)} g × 1,000 = ${fm(a*1000)} mg`,`${c} µg ÷ 1,000 = ${fm(c/1000,3)} mg`,`รวม ${fm(a*1000)} + ${b} + ${fm(c/1000,3)} = <b>${fm(tot,3)} mg</b>`],{sub:'sum'}),
        [a*1000+b+c, a*100+b+c/1000, a*1000+b+c/100, a+b/1000+c/1e6],3); }
    let i,j; for(let g=0;g<50;g++){ i=ri(0,U.length-1); j=ri(0,U.length-1); if(i===j) continue; const d=Math.abs(U[i][2]-U[j][2]);
      if(lv==='easy'&&d!==3) continue; if(lv==='mid'&&(d<1||d>6||d===3)) continue; if(lv==='hard'&&d<6) continue; break; }
    if(i===j) j=(i+1)%U.length;
    const [a,an,ae]=U[i],[b,bn,be]=U[j], e=ae-be; let v=nice(); if(Math.abs(e)>=6&&e<0) v=pick([ri(1,999)*10,ri(1,99)*100,ri(1,9)*1000]);
    const r=v*Math.pow(10,e), rr=+r.toPrecision(12); if(rr<1e-5||rr>1e10) return GEN2.met(lv);
    const f=Math.pow(10,Math.abs(e)), big=e>0;
    return withNum(Q2('met',lv,`จงเปลี่ยนหน่วย ${fm(v)} ${an} เท่ากับกี่ ${bn}`,`${fm(v)} ${a} = ? ${b}`,[NF(rr,{dp:9,unit:b})],
      [`${a} กับ ${b} ห่างกัน ${Math.abs(e)} ขั้นของสิบ (10<sup>${Math.abs(e)}</sup> = ${fm(f)})`,big?`หน่วยใหญ่ไปหน่วยเล็ก ให้คูณ (เลื่อนจุดไปทางขวา ${Math.abs(e)} ตำแหน่ง)`:`หน่วยเล็กไปหน่วยใหญ่ ให้หาร (เลื่อนจุดไปทางซ้าย ${Math.abs(e)} ตำแหน่ง)`,
       `${fm(v)} ${big?'×':'÷'} ${fm(f)} = <b>${fm(rr,9)} ${b}</b>`],{sub:a+b+v}),
      [rr*10,rr/10,rr*1000,rr/1000,v*Math.pow(10,-e)],9); },

  apo(lv){ const vol=Math.random()<.45, T=vol?APV:APW;
    if(lv==='hard'&&Math.random()<.5){ /* โจทย์จ่ายยาแบบสไลด์ 28 */
      if(!vol){ const n=pick([12,24,30,36,48,50]), g=pick([1,2,3,5]), tot=n*g, to=pick([[20,'scruples'],[60,'drams']]);
        return withNum(Q2('apo',lv,`เภสัชกรจ่ายยาเหน็บทวาร ${n} แท่ง แต่ละแท่งมีตัวยา ${g} gr. รวมตัวยาทั้งหมดกี่ ${to[1]}`,`${n} แท่ง × ${g} gr.`,[NF(tot/to[0],{dp:3,unit:to[1]})],
          [`ตัวยาทั้งหมด ${n} × ${g} = ${tot} grains`,`1 ${to[1].slice(0,-1)} = ${to[0]} grains`,`${tot} ÷ ${to[0]} = <b>${fm(tot/to[0],3)} ${to[1]}</b>`],{sub:'supp'+to[0]}),
          [tot/(to[0]===20?60:20),tot*to[0],tot/to[0]*2],3); }
      const n=pick([2,3,4,6,8]), u=pick([[60,'fluid drams','fluidrams'],[480,'fluid ounces','fluidounces']]);
      return withNum(Q2('apo',lv,`ห้องยามีสารละลายบรรจุขวดขนาด ${n} ${u[2]} เท่ากับกี่ minims`,`${n} ${u[1]} = ? minims`,[NF(n*u[0],{dp:0,unit:'minims'})],
        [`1 ${u[1].slice(0,-1)} = ${u[0]} minims`,`${n} × ${u[0]} = <b>${fm(n*u[0])} minims</b>`],{sub:'bottle'}),[n*(u[0]===60?480:60),n*16.23,n*u[0]/8],0); }
    let i,j; for(let g=0;g<40;g++){ i=ri(0,T.length-1); j=ri(0,T.length-1); if(i===j) continue; const d=Math.abs(i-j); if(lv==='easy'&&d!==1) continue; if(lv!=='easy'&&d<2) continue; break; }
    if(i===j) j=i?i-1:1;
    const [an,as,af]=T[i],[bn,bs,bf]=T[j]; let v;
    if(af>bf) v=lv==='easy'?ri(2,9):pick([ri(2,6),ri(1,4)+0.5]); else { const k=bf/af; v=lv==='easy'?k*ri(2,6):Math.round(k*pick([1,2,3,0.5,1.5,1.25,0.75,2.5])); if(v<1) v=k; }
    const r=v*af/bf, chain=T.slice(Math.min(i,j)+1,Math.max(i,j)+1).map(x=>`1 ${x[0].replace(/s$/,'')} (${x[1]}) = ${fm(x[2]/T[T.indexOf(x)-1][2])} ${T[T.indexOf(x)-1][0]}`);
    return withNum(Q2('apo',lv,`จงเปลี่ยนหน่วยในระบบอะโปธิคารี ${fm(v)} ${an} เท่ากับกี่ ${bn}`,`${fm(v)} ${an} (${as}) = ? ${bn} (${bs})`,[NF(r,{dp:3,unit:bn})],
      [`ทวนตาราง: ${chain.join(' และ ')}`,`เทียบเป็นหน่วยเล็กสุดก่อน: 1 ${an.replace(/s$/,'')} = ${fm(af)} ${T[0][0]} และ 1 ${bn.replace(/s$/,'')} = ${fm(bf)} ${T[0][0]}`,
       `${fm(v)} × ${fm(af)} ÷ ${fm(bf)} = <b>${fm(r,3)} ${bn}</b>`],{sub:an+bn+v}),
      [v*bf/af,r*10,r/10,vol?v*af/bf*(16.23/60):r*1.5,r*0.75],3); },

  avo(lv){
    if(lv==='easy'){ const k=pick(['lb2oz','oz2gr','lb2gr']), v=ri(2,6);
      const m={lb2oz:[16,'pounds (avoir)','ounces (avoir)','1 lb avoir = 16 oz'],oz2gr:[437.5,'ounces (avoir)','grains','1 oz avoir = 437.5 grains'],lb2gr:[7000,'pounds (avoir)','grains','1 lb avoir = 7,000 grains']}[k];
      return withNum(Q2('avo',lv,`ระบบอะวัวดูปัวส์ ${v} ${m[1]} เท่ากับกี่ ${m[2]}`,`${v} ${m[1]} = ? ${m[2]}`,[NF(v*m[0],{dp:1,unit:m[2]})],[m[3],`${v} × ${fm(m[0])} = <b>${fm(v*m[0],1)} ${m[2]}</b>`],{sub:k+v}),
        [v*({lb2oz:12,oz2gr:480,lb2gr:5760}[k]),v*m[0]/2,v*m[0]*1.5],1); }
    if(lv==='mid'){ const k=pick(['oz2g','lb2g','g2oz']);
      if(k==='g2oz'){ const g=pick([100,250,500,1000]); const r=g/28.35; return withNum(Q2('avo',lv,`ผงยา ${g} g คิดเป็นกี่ ounces (avoir) (1 oz avoir = 28.35 g)`,`${g} g = ? oz (avoir)`,[NF(r,{dp:2,rel:.003,unit:'oz'})],
        ['1 oz avoir = 28.35 g',`${g} ÷ 28.35 = <b>${fm(r,2)} oz</b>`],{sub:k+g}),[g/31.1,g*28.35/1000,g/30],2); }
      const v=k==='oz2g'?pick([1.5,2,3,4,0.5,2.5]):pick([2,3,1.5,5]), f=k==='oz2g'?28.35:453.6, r=v*f;
      return withNum(Q2('avo',lv,`ระบบอะวัวดูปัวส์ ${fm(v)} ${k==='oz2g'?'ounces':'pounds'} เท่ากับกี่ grams`,`${fm(v)} ${k==='oz2g'?'oz':'lb'} (avoir) = ? g`,[NF(r,{dp:2,unit:'g',rel:.002})],
        [`1 ${k==='oz2g'?'oz':'lb'} avoir = ${fm(f)} g (ระวังอย่าใช้ค่าอะโปธิคารี ${k==='oz2g'?'31.1':'373.2'} g)`,`${fm(v)} × ${fm(f)} = <b>${fm(r,2)} g</b>`],{sub:k+v}),
        [v*(k==='oz2g'?31.1:373.2),v*(k==='oz2g'?30:454)*1.1,r/1000],2); }
    const k=pick(['sachet','cmp','lbcmp']);
    if(k==='sachet'){ const per=pick([250,300,400,500,650]), mg=28350, n=Math.floor(mg/per);
      return withNum(Q2('avo',lv,`ผงยาหนัก 1 avoirdupois ounce ต้องการแบ่งบรรจุซองละ ${per} mg จะแบ่งได้เต็มกี่ซอง`,`1 oz (avoir) ÷ ${per} mg`,[NF(n,{dp:0,unit:'ซอง',tol:0})],
        ['1 oz avoir = 28.35 g = 28,350 mg',`28,350 ÷ ${per} = ${fm(mg/per,2)} ซอง`,`นับเฉพาะซองที่บรรจุเต็ม ได้ <b>${n} ซอง</b> (เหลือผงยา ${fm(mg-n*per)} mg)`],{sub:'s'+per}),
        [Math.floor(31100/per),Math.ceil(mg/per)===n?n+1:Math.ceil(mg/per),Math.floor(30000/per)],0); }
    if(k==='cmp'){ const v=pick([1,2,4]); const d=v*(480-437.5);
      return withNum(Q2('avo',lv,`ยา ${v} ounce แบบอะโปธิคารี หนักกว่า ${v} ounce แบบอะวัวดูปัวส์กี่ grains`,`${v} ℥ (apo) − ${v} oz (avoir)`,[NF(d,{dp:1,unit:'grains'})],
        ['1 ℥ (apo) = 480 grains','1 oz (avoir) = 437.5 grains',`ต่างกัน ${v} × (480 − 437.5) = <b>${fm(d,1)} grains</b>`],{sub:'c'+v}),[v*480,v*437.5,d*2],1); }
    const r=7000/480; return withNum(Q2('avo',lv,'1 pound แบบอะวัวดูปัวส์ เท่ากับกี่ ounces แบบอะโปธิคารี (℥)','1 lb (avoir) = ? ℥ (apo)',[NF(r,{dp:2,unit:'℥',tol:.01})],
      ['1 lb avoir = 7,000 grains','1 ℥ apo = 480 grains','7,000 ÷ 480 = <b>14.58 ℥</b>'],{sub:'lb'}),[16,12,7000/437.5*0.9],2); },

  hh(lv){ const H=[['ช้อนชา (tsp)',5],['ช้อนโต๊ะ (tbsp)',15],['ช้อนของหวาน (dssp)',8]];
    if(lv==='easy'){ const [n,f]=pick([H[0],H[1],H[0],H[1],H[2]]), v=pick([1,2,3,4,0.5,1.5,5]);
      return withNum(Q2('hh',lv,`${fm(v)} ${n} เท่ากับกี่ milliliters`,`${fm(v)} ${n.split(' ')[0]} = ? mL`,[NF(v*f,{dp:1,unit:'mL'})],[`1 ${n} = ${f} mL`,`${fm(v)} × ${f} = <b>${fm(v*f,1)} mL</b>`],{sub:n+v}),
        [v*(f===5?15:5),v*(f===15?30:8),v*f/2],1); }
    if(lv==='mid'){ const k=pick(['ml2tsp','ml2tbsp','tsp2tbsp','glass','cup','oz2tbsp']);
      if(k==='ml2tsp'||k==='ml2tbsp'){ const f=k==='ml2tsp'?5:15, n=f===5?'ช้อนชา':'ช้อนโต๊ะ', v=f*pick([1,2,3,0.5,1.5,4]);
        return withNum(Q2('hh',lv,`ยา ${fm(v)} mL เท่ากับกี่${n}`,`${fm(v)} mL = ? ${n}`,[NF(v/f,{dp:2,unit:n})],[`1 ${n} = ${f} mL`,`${fm(v)} ÷ ${f} = <b>${fm(v/f,2)} ${n}</b>`],{sub:k+v}),[v/(f===5?15:5),v*f,v/f*2],2); }
      if(k==='tsp2tbsp'){ const v=3*pick([1,2,3,4,5]); return withNum(Q2('hh',lv,`${v} ช้อนชา เท่ากับกี่ช้อนโต๊ะ`,`${v} tsp = ? tbsp`,[NF(v/3,{dp:2,unit:'ช้อนโต๊ะ'})],['1 ช้อนโต๊ะ = 15 mL = 3 ช้อนชา',`${v} ÷ 3 = <b>${fm(v/3)} ช้อนโต๊ะ</b>`],{sub:k+v}),[v*3,v/2,v/5],2); }
      if(k==='glass'){ const v=ri(2,5); return withNum(Q2('hh',lv,`${v} แก้ว (glass) เท่ากับกี่ fluid ounces`,`${v} glasses = ? fl oz`,[NF(v*8,{dp:0,unit:'fl oz'})],['1 แก้ว (glass) = 8 fluid ounces',`${v} × 8 = <b>${v*8} fl oz</b>`],{sub:k+v}),[v*6,v*16,v*30],0); }
      if(k==='cup'){ const v=ri(2,5); return withNum(Q2('hh',lv,`${v} coffee cups เท่ากับกี่ fluid ounces`,`${v} cups = ? fl oz`,[NF(v*6,{dp:0,unit:'fl oz'})],['1 coffee cup = 6 fluid ounces',`${v} × 6 = <b>${v*6} fl oz</b>`],{sub:k+v}),[v*8,v*4,v*12],0); }
      const v=pick([1,2,3,4,0.5]); return withNum(Q2('hh',lv,`ยา ${fm(v)} fluid ounce(s) ในมาตรประจำบ้านเท่ากับกี่ช้อนโต๊ะ`,`${fm(v)} fl oz = ? tbsp`,[NF(v*2,{dp:1,unit:'ช้อนโต๊ะ'})],['1 fluid ounce = 2 ช้อนโต๊ะ = 30 mL',`${fm(v)} × 2 = <b>${fm(v*2)} ช้อนโต๊ะ</b>`],{sub:k+v}),[v*6,v*3,v*8],1); }
    const k=pick(['total','days','spoons']);
    if(k==='total'){ const s=pick([1,2,0.5]), sp=pick([H[0],H[1]]), t=pick([2,3,4]), d=pick([5,7,10]); const tot=s*sp[1]*t*d;
      return withNum(Q2('hh',lv,`แพทย์สั่งยาน้ำครั้งละ ${fm(s)} ${sp[0]} วันละ ${t} ครั้ง นาน ${d} วัน ต้องจ่ายยาทั้งหมดกี่ mL`,`${fm(s)} ${sp[0].split(' ')[0]} × ${t} ครั้ง × ${d} วัน`,[NF(tot,{dp:1,unit:'mL'})],
        [`1 ${sp[0]} = ${sp[1]} mL ดังนั้นครั้งละ ${fm(s*sp[1])} mL`,`วันละ ${fm(s*sp[1])} × ${t} = ${fm(s*sp[1]*t)} mL`,`${d} วัน = <b>${fm(tot)} mL</b>`],{sub:k+s+sp[1]+t+d}),
        [s*(sp[1]===5?15:5)*t*d,s*sp[1]*d,s*sp[1]*t],1); }
    if(k==='days'){ const b=pick([60,100,120,150]), s=pick([1,2]), t=pick([2,3]), per=s*5*t, dd=Math.floor(b/per);
      return withNum(Q2('hh',lv,`ยาน้ำขวด ${b} mL ผู้ป่วยรับประทานครั้งละ ${s} ช้อนชา วันละ ${t} ครั้ง ยาจะพอใช้เต็มวันได้กี่วัน`,`${b} mL ÷ (${s} tsp × ${t})`,[NF(dd,{dp:0,unit:'วัน',tol:0})],
        [`ใช้วันละ ${s} × 5 × ${t} = ${per} mL`,`${b} ÷ ${per} = ${fm(b/per,2)} วัน`,`นับเฉพาะวันที่ยาพอครบ <b>${dd} วัน</b>`],{sub:k+b+s+t}),[Math.floor(b/(s*15*t)),Math.ceil(b/per)+(Math.ceil(b/per)===dd?1:0),Math.floor(b/(s*5))],0); }
    const v=pick([2,3,4]); return withNum(Q2('hh',lv,`แพทย์สั่งยาครั้งละ ${v} ช้อนโต๊ะ ผู้ป่วยมีแต่ช้อนชา ต้องตวงครั้งละกี่ช้อนชา`,`${v} tbsp = ? tsp`,[NF(v*3,{dp:0,unit:'ช้อนชา'})],
      [`1 ช้อนโต๊ะ = 15 mL และ 1 ช้อนชา = 5 mL`,`${v} ช้อนโต๊ะ = ${v*15} mL`,`${v*15} ÷ 5 = <b>${v*3} ช้อนชา</b>`],{sub:k+v}),[v*2,v*5,v*15],0); },

  drop(lv){
    if(lv==='easy'){ if(Math.random()<.5){ const c=pick([5,10,25,50,100,250,500,1000]); return withNum(Q2('drop',lv,`กระบอกตวงขนาด ${c} mL ตวงของเหลวได้น้อยที่สุดกี่ mL`,`20% ของ ${c} mL`,[NF(c*.2,{dp:1,unit:'mL'})],
        ['ปริมาตรน้อยที่สุดที่ตวงได้แม่นคือ 20% ของขนาดกระบอกตวง',`${c} × 0.20 = <b>${fm(c*.2)} mL</b>`],{sub:'cyl'+c}),[c*.1,c*.5,c*.25],1); }
      const v=pick([0.5,1,1.5,2,0.25,3]); return withNum(Q2('drop',lv,`หลอดหยดมาตรฐาน USP (20 หยดต่อ 1 mL) ยา ${fm(v)} mL เท่ากับกี่หยด`,`${fm(v)} mL = ? หยด`,[NF(v*20,{dp:1,unit:'หยด'})],
        ['หลอดหยดมาตรฐาน USP-NF: เส้นผ่านศูนย์กลาง 3 mm ได้ 20 หยดต่อ 1 mL ที่ 25 °C',`${fm(v)} × 20 = <b>${fm(v*20)} หยด</b>`],{sub:'usp'+v}),[v*10,v*15,v*60],1); }
    if(lv==='mid'){ const dr=pick([30,40,45,36,50]), ml=pick([1,2]), want=pick([0.25,0.3,0.5,0.6,0.75,0.1,1.5]); const r=dr*want/ml;
      return withNum(Q2('drop',lv,`สอบเทียบหลอดหยดพบว่า ${dr} หยด เท่ากับ ${ml} mL ต้องการยา ${fm(want)} mL ต้องหยดกี่หยด`,`${dr} หยด = ${ml} mL, ${fm(want)} mL = ?`,[NF(r,{dp:2,unit:'หยด',alt:[Math.round(r)]})],
        [`${ml} mL เท่ากับ ${dr} หยด`,`${fm(want)} mL เท่ากับ ${dr} × ${fm(want)} ÷ ${ml} = <b>${fm(r,2)} หยด</b>${Math.round(r)!==r?` หรือประมาณ ${Math.round(r)} หยด`:''}`],{sub:'cal'+dr+ml+want}),
        [ml*want/dr*100,dr*want,want*20],2); }
    const t=pick([0.1,0.2,0.05,0.25]), d=pick([10,15,20]); const ml=t*5, r=ml*d;
    return withNum(Q2('drop',lv,`แพทย์สั่งยาให้ทารกครั้งละ ${fm(t)} ช้อนชา โรงพยาบาลมีหลอดหยด (1 mL เท่ากับ ${d} หยด) ต้องให้ยาครั้งละกี่หยด`,`${fm(t)} tsp → หยด`,[NF(r,{dp:1,unit:'หยด',alt:[Math.round(r)]})],
      [`1 ช้อนชา = 5 mL ดังนั้น ${fm(t)} ช้อนชา = ${fm(ml,3)} mL`,`1 mL = ${d} หยด`,`${fm(ml,3)} × ${d} = <b>${fm(r,1)} หยด</b>`],{sub:'baby'+t+d}),[t*d,ml*20===r?ml*15:ml*20,t*15*d],1); },

  xs(lv){ const X=[
      ['gr2mg','grains','mg',64.8,65,'1 gr = 64.8 mg (practical 65 mg)'],
      ['mg2gr','mg','grains',1/64.8,1/65,'1 gr = 64.8 mg ดังนั้นหารด้วย 64.8'],
      ['g2gr','g','grains',15.432,15.4,'1 g = 15.432 grains'],
      ['floz2ml','fluid ounces (f℥)','mL',29.57,30,'1 f℥ = 29.57 mL (practical 30 mL)'],
      ['pt2ml','pints','mL',473,473,'1 pint = 473 mL'],
      ['ml2min','mL','minims',16.23,16.23,'1 mL = 16.23 minims'],
      ['min2ml','minims','mL',1/16.23,0.06,'16.23 minims = 1 mL (1 minim ≈ 0.06 mL)'],
      ['kg2lb','kg','lb',2.2,2.2,'1 kg = 2.20 lb'],
      ['ozapo2g','℥ (apo. oz)','g',31.1,30,'1 ℥ = 31.1 g'],
      ['lbapo2g','apo. lb','g',373.2,373.2,'1 apo lb = 373.2 g'],
      ['gal2ml','gallons','mL',3785,3785,'1 gallon = 3,785 mL']];
    if(lv==='hard'){ const k=pick(['grtot','mintot','wt']);
      if(k==='grtot'){ const n=pick([50,100,200]), mg=pick([250,300,325,500]); const g=n*mg/1000, r=g*15.432;
        return withNum(Q2('xs',lv,`เตรียมยา ${n} ซอง ซองละ ${mg} mg ต้องใช้ตัวยาทั้งหมดกี่ grains (1 g = 15.432 gr)`,`${n} × ${mg} mg → grains`,[NF(r,{dp:1,rel:.004,unit:'grains',alt:[n*mg/64.8]})],
          [`ตัวยาทั้งหมด ${n} × ${mg} = ${fm(n*mg)} mg = ${fm(g)} g`,`1 g = 15.432 grains`,`${fm(g)} × 15.432 = <b>${fm(r,1)} grains</b> (ใช้ ÷ 64.8 ก็ได้ใกล้เคียงกัน)`],{sub:k+n+mg}),[g*64.8,n*mg*15.432,r/12],1); }
      if(k==='mintot'){ const m=pick([5,10,15,20]), t=pick([2,3,4]), d=pick([5,7,10]); const tot=m*t*d, r=tot/16.23;
        return withNum(Q2('xs',lv,`ยาหยอดใช้ครั้งละ ${m} minims วันละ ${t} ครั้ง นาน ${d} วัน ต้องใช้ยาทั้งหมดกี่ mL (16.23 minims = 1 mL)`,`${m} minims × ${t} × ${d} → mL`,[NF(r,{dp:2,rel:.003,unit:'mL'})],
          [`ใช้ยาทั้งหมด ${m} × ${t} × ${d} = ${tot} minims`,'16.23 minims = 1 mL',`${tot} ÷ 16.23 = <b>${fm(r,2)} mL</b>`],{sub:k+m+t+d}),[tot*0.0616*16.23/16.23*1.07,tot*16.23,tot/60],2); }
      const kg=pick([5,12,18,22,30]); const lb=kg*2.2; return withNum(Q2('xs',lv,`เด็กหนัก ${fm(lb,1)} lb คิดเป็นกี่ kg (1 kg = 2.20 lb)`,`${fm(lb,1)} lb = ? kg`,[NF(kg,{dp:1,unit:'kg',tol:.06})],
        ['1 kg = 2.20 lb',`${fm(lb,1)} ÷ 2.2 = <b>${fm(kg,1)} kg</b>`],{sub:k+kg}),[lb*2.2,lb/2,kg*0.454*2],1); }
    const c=pick(X); const [k,a,b,ex,pr,rule]=c; const usePr=lv==='easy'&&pr!==ex; let v;
    if(k==='mg2gr') v=pick([130,195,260,325,650,300,500]); else if(k==='min2ml') v=pick([15,30,45,60,100]); else if(k==='gal2ml') v=pick([1,2,0.5]); else if(k==='pt2ml') v=pick([1,2,0.5,3]); else v=pick([1,2,3,4,5,10,0.5,1.5,2.5]);
    const f=usePr?pr:ex, r=v*f, dp=r<100?3:1;
    const note=usePr?'ใช้ค่า practical':'ใช้ค่า exact';
    return withNum(Q2('xs',lv,`${fm(v)} ${a} เท่ากับกี่ ${b} (${note})`,`${fm(v)} ${a} = ? ${b}`,[NF(r,{dp,rel:.004,unit:b,alt:pr!==ex?[v*(usePr?ex:pr)]:[]})],
      [rule+(usePr?' ข้อนี้ใช้ค่าประมาณ (practical)':''),`${fm(v)} ${k==='mg2gr'||(k==='min2ml'&&!usePr)?'÷ '+fm(1/f,2):'× '+fm(f,3)} = <b>${fm(r,dp)} ${b}</b>`],{sub:k+v+usePr}),
      [v/f,r*10,v*(k.startsWith('oz')?28.35:k==='floz2ml'?15:f*1.25)],dp); },

  word(lv){ const D=[['Suprax® (cefixime)',100,5],['ibuprofen',100,5],['paracetamol',120,5],['amoxicillin',125,5],['paracetamol',250,5],['Tylenol with codeine® (codeine)',12,5]];
    const [nm,mg,per]=pick(D);
    if(lv==='easy'){ const s=pick([1,2]), sp=pick([['ช้อนชา',5],['ช้อนโต๊ะ',15]]), ml=s*sp[1], r=mg*ml/per;
      return withNum(Q2('word',lv,`ยาน้ำ ${nm} ${mg} mg/${per} mL ผู้ป่วยรับประทานครั้งละ ${s} ${sp[0]} ได้รับตัวยาครั้งละกี่ mg`,`${mg} mg/${per} mL, ${s} ${sp[0]}`,[NF(r,{dp:1,unit:'mg'})],
        [`${s} ${sp[0]} = ${ml} mL`,`ยา ${per} mL มีตัวยา ${mg} mg`,`ยา ${ml} mL มีตัวยา ${mg} × ${ml} ÷ ${per} = <b>${fm(r,1)} mg</b>`],{sub:'e'+nm+mg+s+sp[1]}),[mg*s,mg*ml,r/2],1); }
    if(lv==='mid'){ const s=pick([1,2]), t=pick([2,3]), d=pick([5,7,10]), ml=s*5*t*d, g=mg*ml/per/1000;
      return withNum(Q2('word',lv,`ยาน้ำ ${nm} ${mg} mg/${per} mL ครั้งละ ${s} ช้อนชา วันละ ${t} ครั้ง นาน ${d} วัน ผู้ป่วยได้รับตัวยาทั้งหมดกี่กรัม`,`${s} tsp × ${t} × ${d} วัน`,[NF(g,{dp:3,unit:'g'})],
        [`${s} ช้อนชา = ${s*5} mL, วันละ ${s*5*t} mL, ${d} วัน = ${ml} mL`,`ตัวยา ${mg} × ${ml} ÷ ${per} = ${fm(g*1000)} mg`,`${fm(g*1000)} mg ÷ 1,000 = <b>${fm(g,3)} g</b>`],{sub:'m'+nm+mg+s+t+d}),[g*1000,g*3,mg*ml/1000],3); }
    const oz=pick([2,3,4]), ml=oz*30, totmg=mg*ml/per, gr=totmg/65;
    return withNum(Q2('word',lv,`ยาน้ำ ${nm} ${mg} mg/${per} mL เภสัชกรจ่ายยา ${oz} fluidounces ผู้ป่วยได้รับตัวยาทั้งหมดกี่ grains (ใช้ 1 f℥ = 30 mL และ 1 gr = 65 mg)`,`${oz} f℥ ของ ${mg} mg/${per} mL → grains`,[NF(gr,{dp:2,rel:.005,unit:'grains',alt:[totmg/64.8]})],
      [`${oz} f℥ × 30 = ${ml} mL`,`ตัวยา ${mg} × ${ml} ÷ ${per} = ${fm(totmg)} mg`,`${fm(totmg)} ÷ 65 = <b>${fm(gr,2)} grains</b> (ถ้าใช้ค่า exact 64.8 จะได้ ${fm(totmg/64.8,2)})`],{sub:'h'+nm+mg+oz}),[totmg/15.432,totmg*65/1000,gr*8],2); },

  con2(lv){ const ids=CON2.map((c,i)=>i).filter(i=>lv==='mix'||CON2[i][3]===lv); return bCon2(pick(ids.length?ids:CON2.map((c,i)=>i))); }
};
Object.assign(GEN,GEN2);
function withNum(q,wrongs,dp){ return mc2(q,wrongs,dp); }

/* ---------- ข้อช้อยทฤษฎีบทที่ 2: [โจทย์, [ถูก, ผิด, ผิด, ผิด], เหตุผล, ระดับ, หน้าในบท] ---------- */
const CON2=[
 ['ระบบมาตราที่ต้องรู้ในบทนี้มีกี่ระบบ',['4 ระบบ: เมตริก อะโปธิคารี อะวัวดูปัวส์ มาตรประจำบ้าน','2 ระบบ: เมตริก และอังกฤษ','3 ระบบ: เมตริก อะโปธิคารี มาตรประจำบ้าน','5 ระบบ: เมตริก อะโปธิคารี อะวัวดูปัวส์ ทรอย มาตรประจำบ้าน'],'บทนี้ใช้ 4 ระบบ คือ เมตริก อะโปธิคารี อะวัวดูปัวส์ และมาตรประจำบ้าน','easy',3],
 ['ระบบเมตริกเริ่มใช้ครั้งแรกที่ไหน เมื่อไร',['ฝรั่งเศส ค.ศ. 1809','อังกฤษ ค.ศ. 1809','อเมริกา ค.ศ. 1866','ฝรั่งเศส ค.ศ. 1866'],'เริ่มใช้ ค.ศ. 1809 ที่ฝรั่งเศส แล้วอเมริกานำมาใช้อย่างเป็นทางการ ค.ศ. 1866','mid',3],
 ['ข้อใดอธิบายระบบเมตริกได้ถูกต้อง',['เป็นระบบฐาน 10 แต่ละหน่วยห่างกัน 10 เท่า','แต่ละหน่วยห่างกัน 12 เท่า','มีเฉพาะหน่วยน้ำหนักและปริมาตร','เขียนตัวเลขด้วยเลขโรมัน'],'ระบบเมตริกเป็น decimal system ใช้คำนำหน้าจากภาษาละติน และมีทั้งความยาว ปริมาตร น้ำหนัก','easy',3],
 ['คำนำหน้า micro- (µ) มีค่าเท่าใด',['10⁻⁶','10⁻³','10⁻⁹','10⁶'],'deci 0.1, centi 0.01, milli 0.001, micro 10⁻⁶, nano 10⁻⁹','easy',4],
 ['คำนำหน้า nano- (n) มีค่าเท่าใด',['10⁻⁹','10⁻⁶','10⁻¹²','10⁹'],'nano = 10⁻⁹ ส่วน pico = 10⁻¹²','easy',4],
 ['ตัวย่อ M กับ m ต่างกันอย่างไร',['M คือ mega (10⁶) ส่วน m คือ milli (10⁻³)','M คือ milli ส่วน m คือ mega','ทั้งสองคือ milli','M คือ micro ส่วน m คือ milli'],'ระวังตัวย่อ M (mega) กับ m (milli) คนละตัวกัน','mid',4],
 ['เปลี่ยนจากหน่วยใหญ่ไปหน่วยเล็กในระบบเมตริก ต้องทำอย่างไร',['คูณ หรือเลื่อนจุดทศนิยมไปทางขวา','หาร หรือเลื่อนจุดไปทางซ้าย','บวกด้วย 1,000','ลบด้วย 1,000'],'ใหญ่ไปเล็กคูณ (จุดไปขวา) เล็กไปใหญ่หาร (จุดไปซ้าย)','easy',4],
 ['หน่วยพื้นฐานของปริมาตรในระบบเมตริกคือข้อใด',['ลิตร (L)','มิลลิลิตร (mL)','ลูกบาศก์เมตร (m³)','ออนซ์ (oz)'],'น้ำหนัก กรัม, ปริมาตร ลิตร, ความยาว เมตร, พื้นที่ ตารางเมตร','easy',5],
 ['1 mL เท่ากับข้อใด',['1 cm³ หรือ 1 cc','1 dm³','10 cc','0.1 cm³'],'1 mL = 1 cm³ = 1 cc จึงแปลง mL กับ cc ได้แบบ 1 ต่อ 1','easy',6],
 ['ใบสั่งยาเขียนว่า Aspirin 1.00 และ Cheracol q.s. 120.00 โดยไม่เขียนหน่วย ต้องอ่านหน่วยอย่างไร',['Aspirin เป็น g และ Cheracol เป็น mL','ทั้งสองเป็น g','ทั้งสองเป็น mL','Aspirin เป็น mg และ Cheracol เป็น L'],'ถ้าไม่เขียนหน่วย ของแข็งถือเป็น g และของเหลวถือเป็น mL','mid',8],
 ['q.s. ในใบสั่งยามีความหมายว่าอะไร',['ใส่ในปริมาณที่พอเพียง (quantum sufficiat)','ทุก 4 ชั่วโมง','ก่อนอาหาร','จงเอาไป'],'q.s. = quantum sufficiat แปลว่าใส่ในปริมาณที่พอเพียง ส่วน Rx แปลว่าจงเอาไป','mid',8],
 ['ระบบสามัญหรือระบบอังกฤษแบ่งเป็นระบบใดบ้าง',['อะโปธิคารี และอะวัวดูปัวส์','เมตริก และอะโปธิคารี','อะวัวดูปัวส์ และมาตรประจำบ้าน','ทรอย และเมตริก'],'ระบบสามัญแบ่งเป็น apothecary และ avoirdupois','easy',8],
 ['ระบบอะโปธิคารีมีหน่วยวัดอะไรบ้าง',['เฉพาะน้ำหนักและปริมาตร','เฉพาะน้ำหนัก','น้ำหนัก ปริมาตร และความยาว','เฉพาะปริมาตร'],'อะโปธิคารีมีเฉพาะหน่วยน้ำหนักและปริมาตร ส่วนอะวัวดูปัวส์มีเฉพาะน้ำหนัก','mid',8],
 ['ระบบอะโปธิคารีบางครั้งเรียกว่าอะไร',['Troy weight','International system','Household system','Decimal system'],'อะโปธิคารีเริ่มใช้ที่อังกฤษ บางครั้งเรียกว่า Troy weight','mid',8],
 ['ระบบอะโปธิคารีนิยมเขียนตัวเลขแบบใด',['เลขโรมันไว้หลังหน่วย เช่น gr. V','เลขอารบิกไว้หลังหน่วย','เลขโรมันไว้หน้าหน่วย','ทศนิยมไว้หลังหน่วย'],'นิยมเลขโรมันหลังหน่วย ถ้าใช้เลขอารบิกให้เขียนไว้หน้าหน่วย เช่น 5 grain','mid',10],
 ['ส่วนย่อยของ grains หรือ minims ในระบบอะโปธิคารีเขียนอย่างไร',['เศษส่วน','ทศนิยม','เปอร์เซ็นต์','เลขยกกำลัง'],'ส่วนย่อย (subdivision) ของ grains หรือ minims ใช้เศษส่วน','hard',10],
 ['ยาใดที่ยังพบขนาดยาเป็นหน่วยอะโปธิคารี',['aspirin และ phenobarbital','paracetamol และ ibuprofen','amoxicillin และ cefixime','insulin และ heparin'],'ยังเจอในยาบางตัว เช่น morphine, aspirin, phenobarbital, nitroglycerin','mid',8],
 ['ในระบบอะโปธิคารี 1 scruple (℈) เท่ากับกี่ grains',['20 grains','60 grains','3 grains','480 grains'],'20 grains = 1 scruple, 3 scruples = 1 dram','easy',9],
 ['ในระบบอะโปธิคารี 1 dram (ʒ) เท่ากับกี่ grains',['60 grains','20 grains','480 grains','8 grains'],'1 dram = 3 scruples = 60 grains','easy',9],
 ['ในระบบอะโปธิคารี 1 ounce (℥) เท่ากับเท่าใด',['8 drams = 480 grains','12 drams = 720 grains','16 drams = 437.5 grains','3 drams = 180 grains'],'8 drams = 1 ounce = 480 grains','easy',9],
 ['1 pound ของระบบอะโปธิคารีมีกี่ ounces',['12 ounces','16 ounces','8 ounces','20 ounces'],'pound อะโปธิคารีมีแค่ 12 ounces (5,760 grains) ส่วน pound อะวัวดูปัวส์มี 16 ounces','mid',9],
 ['ลำดับการจำหน่วยน้ำหนักอะโปธิคารี 20 แล้ว 3 แล้ว 8 แล้ว 12 หมายถึงข้อใด',['gr → ℈ → ʒ → ℥ → lb','gr → ʒ → ℈ → ℥ → lb','℈ → gr → ʒ → lb → ℥','gr → ℥ → ʒ → ℈ → lb'],'20 gr = 1 ℈, 3 ℈ = 1 ʒ, 8 ʒ = 1 ℥, 12 ℥ = 1 lb','mid',9],
 ['1 fluid dram (fʒ) เท่ากับกี่ minims',['60 minims','8 minims','16 minims','480 minims'],'60 minims = 1 fluid dram','easy',9],
 ['1 pint เท่ากับกี่ fluid ounces',['16 fluid ounces','8 fluid ounces','12 fluid ounces','32 fluid ounces'],'16 fluid ounces = 1 pint, 2 pints = 1 quart, 4 quarts = 1 gallon','easy',9],
 ['1 gallon (US) เท่ากับกี่ pints',['8 pints','4 pints','2 pints','16 pints'],'1 gallon = 4 quarts = 8 pints','mid',10],
 ['สัญลักษณ์ O และ C ในระบบอะโปธิคารีหมายถึงอะไร',['O คือ pint และ C คือ gallon','O คือ ounce และ C คือ cup','O คือ quart และ C คือ pint','O คือ gallon และ C คือ pint'],'pint เขียนเป็น pt หรือ O ส่วน gallon เขียนเป็น gal หรือ C','hard',10],
 ['ระบบอะวัวดูปัวส์มีลักษณะตรงกับข้อใด',['ระบบทางการค้า มีเฉพาะมาตราน้ำหนัก','ใช้ปรุงยาในห้องยา มีน้ำหนักและปริมาตร','ใช้วัดความยาว','ใช้ตวงยาที่บ้าน'],'อะวัวดูปัวส์เป็นระบบทางการค้า ใช้ซื้อขายปริมาณมาก มีเฉพาะมาตราน้ำหนัก','easy',11],
 ['หน่วยใดมีค่าเท่ากันทั้งในระบบอะโปธิคารีและอะวัวดูปัวส์',['grain','ounce','pound','dram'],'เท่ากันแค่ grain นอกนั้นไม่เท่ากันแม้ชื่อเรียกเหมือนกัน','mid',11],
 ['1 ounce (avoir) เท่ากับกี่ grains',['437.5 grains','480 grains','454 grains','7,000 grains'],'1 oz avoir = 437.5 gr แต่ 1 ℥ apo = 480 gr','easy',11],
 ['1 pound (avoir) เท่ากับเท่าใด',['16 oz = 7,000 grains','12 oz = 5,760 grains','16 oz = 5,760 grains','12 oz = 7,000 grains'],'1 lb avoir = 16 oz = 7,000 gr ส่วน 1 lb apo = 12 ℥ = 5,760 gr','mid',12],
 ['โจทย์เขียน oz (avoir) ควรใช้ค่าใด',['437.5 gr หรือ 28.35 g','480 gr หรือ 31.1 g','437.5 gr หรือ 31.1 g','480 gr หรือ 28.35 g'],'oz avoir ใช้ 437.5 gr หรือ 28.35 g ถ้าเป็น ℥ หรือ apo. oz ใช้ 480 gr หรือ 31.1 g','mid',12],
 ['ข้อใดถูกต้องเกี่ยวกับระบบมาตรประจำบ้าน',['ไม่ค่อยแม่นยำ ใช้วัดอย่างประมาณ นำไปปรุงยาไม่ได้','แม่นยำที่สุด ใช้ปรุงยาได้','ใช้ในอุตสาหกรรมยา','เป็นระบบฐาน 10'],'มาตรประจำบ้านไม่ค่อยแม่นยำ ใช้วัดอย่างประมาณเท่านั้น นำไปปรุงยาไม่ได้','easy',12],
 ['หน้าที่ของเภสัชกรเกี่ยวกับมาตรประจำบ้านคือข้อใด',['แปลงขนาดยาเป็นหน่วยมาตรประจำบ้านตอนจัดยาและเขียนฉลาก','แปลงขนาดยาเป็นอะโปธิคารี','ใช้มาตรประจำบ้านปรุงยา','ห้ามใช้มาตรประจำบ้านบนฉลาก'],'ใบสั่งยามักเป็นเมตริกหรืออะโปธิคารี เภสัชกรต้องแปลงเป็นช้อนชา ช้อนโต๊ะ ให้ผู้ป่วยใช้ที่บ้าน','easy',12],
 ['ในทางปฏิบัติ 1 ช้อนชา เท่ากับกี่ mL',['5 mL','4.93 mL','3.69 mL','15 mL'],'ช้อนชามาตรฐานสหรัฐ 4.93 ± 0.24 mL แต่ในทางปฏิบัติกำหนดให้ 5 mL','easy',12],
 ['1 ช้อนโต๊ะ เท่ากับเท่าใด',['15 mL หรือ 3 ช้อนชา','10 mL หรือ 2 ช้อนชา','30 mL หรือ 6 ช้อนชา','8 mL'],'1 ช้อนโต๊ะ = 15 mL = 3 ช้อนชา','easy',13],
 ['1 dessertspoonful (dssp) เท่ากับกี่ mL',['8 mL','5 mL','10 mL','15 mL'],'tsp 5, dssp 8, tbsp 15 mL','mid',12],
 ['ตัวย่อ gtt หมายถึงอะไร',['หยด (guttae, drop)','ช้อนชา','แก้ว','กรัม'],'gtt ย่อมาจาก guttae แปลว่าหยด','easy',12],
 ['1 แก้ว (glass) และ 1 coffee cup เท่ากับกี่ fluid ounces ตามลำดับ',['8 และ 6 fl oz','6 และ 8 fl oz','8 และ 8 fl oz','16 และ 6 fl oz'],'1 glass = 8 fl oz และ 1 coffee cup = 6 fl oz','mid',12],
 ['ถ้าเครื่องหมายช้อนชาปรากฏในการปรุงยา (ไม่ใช่วิธีใช้ของผู้ป่วย) จะเท่ากับกี่ mL ตามระบบอะโปธิคารี',['3.69 mL','5 mL','4.93 mL','8 mL'],'ในวิธีใช้ของผู้ป่วยเท่ากับ 5 mL แต่ในการปรุงยาเท่ากับ 3.69 mL (1 fluidram)','hard',12],
 ['ทำไมยาน้ำแต่ละชนิด 1 mL จึงมีจำนวนหยดไม่เท่ากัน',['ความหนืด ความหนาแน่น แรงตึงผิว อุณหภูมิ และมุมที่หยด','สีของยา','ขนาดขวดยา','วันหมดอายุ'],'จำนวนหยดขึ้นกับความหนืด ความหนาแน่น แรงตึงผิว อุณหภูมิ และมุมที่หยด','mid',13],
 ['หลอดหยดมาตรฐาน USP-NF ได้กี่หยดต่อ 1 mL',['20 หยด ที่ 25 °C (เส้นผ่านศูนย์กลาง 3 mm)','10 หยด ที่ 37 °C','16.23 หยด','60 หยด'],'USP-NF: เส้นผ่านศูนย์กลางกลาง 3 mm ได้ 20 หยดต่อ 1 mL ที่ 25 °C และ 1 หยดหนักประมาณ 45 ถึง 55 mg','mid',13],
 ['แพทย์สั่งยาเป็นจำนวนหยดในกรณีใด',['ยาอันตรายหรือยาน้ำเด็กเล็กที่ใช้ปริมาณน้อยมาก','ยาที่ใช้ปริมาณมาก','ยาเม็ด','ยาฉีดทุกชนิด'],'ยาอันตรายหรือยาน้ำเด็กเล็กใช้ปริมาณน้อยมาก แพทย์จึงสั่งเป็นจำนวนหยด','easy',13],
 ['ปริมาตรน้อยที่สุดที่ตวงด้วยกระบอกตวงได้คือเท่าใด',['20% ของขนาดกระบอกตวง','10% ของขนาดกระบอกตวง','50% ของขนาดกระบอกตวง','1 mL เสมอ'],'ตวงได้น้อยสุด 20% ของขนาดกระบอก เช่น กระบอก 10 mL ตวงได้น้อยสุด 2 mL','easy',13],
 ['ต้องการตวงยา 1 mL แต่มีกระบอกตวง 10 mL ควรทำอย่างไร',['ใช้หลอดหยดที่สอบเทียบกับกระบอกตวงแล้ว','ตวงด้วยกระบอก 10 mL ได้เลย','ใช้ช้อนชา','ใช้กระบอก 100 mL'],'ต่ำกว่า 20% (2 mL) ไม่เหมาะ ต้องใช้หลอดหยดที่สอบเทียบแล้ว','mid',13],
 ['practical equivalent ต่างจาก exact equivalent อย่างไร',['practical ใช้ค่าประมาณเตรียมยาปริมาณไม่มาก ส่วน exact ใช้ค่าแน่นอนในการปรุงยา','practical ใช้ปรุงยา ส่วน exact ใช้ที่บ้าน','ทั้งสองค่าเท่ากันเสมอ','exact ใช้เฉพาะระบบเมตริก'],'practical ใช้ค่าประมาณ ส่วน exact ใช้ค่าแน่นอนเพื่อความถูกต้องในการปรุงยา','easy',15],
 ['1 grain เท่ากับกี่ mg (exact และ practical)',['64.8 mg และ 65 mg','65 mg และ 60 mg','60 mg และ 65 mg','15.432 mg และ 15 mg'],'1 gr = 64.8 mg (exact) ประมาณ 65 mg (practical)','easy',16],
 ['1 g เท่ากับกี่ grains',['15.432 grains','64.8 grains','16.23 grains','437.5 grains'],'1 g = 15.432 gr','easy',16],
 ['1 fluid ounce (f℥) เท่ากับกี่ mL (exact และ practical)',['29.57 mL และ 30 mL','31.1 mL และ 30 mL','28.35 mL และ 30 mL','30 mL และ 29.57 mL'],'1 f℥ = 29.57 mL ประมาณ 30 mL','easy',16],
 ['1 ℥ (apo) และ 1 oz (avoir) เท่ากับกี่กรัม ตามลำดับ',['31.1 g และ 28.35 g','28.35 g และ 31.1 g','29.57 g และ 28.35 g','31.1 g และ 30 g'],'1 ℥ = 31.1 g ส่วน 1 oz avoir = 28.35 g (ทั้งคู่ practical ≈ 30 g)','mid',16],
 ['1 pound อะโปธิคารี และ 1 pound อะวัวดูปัวส์ เท่ากับกี่กรัม ตามลำดับ',['373.2 g และ 453.6 g','453.6 g และ 373.2 g','373.2 g และ 437.5 g','480 g และ 454 g'],'1 lb apo = 373.2 g และ 1 lb avoir = 453.6 g (≈ 454 g)','mid',17],
 ['1 mL เท่ากับกี่ minims',['16.23 minims','60 minims','15.432 minims','20 minims'],'16.23 minims = 1 mL (1 minim ≈ 0.06 mL)','easy',17],
 ['1 pint เท่ากับกี่ mL',['473 mL','480 mL','500 mL','946 mL'],'1 pint = 473.2 mL ประมาณ 473 mL (มาตรประจำบ้านถือ 500 mL)','easy',16],
 ['1 kg เท่ากับกี่ lb',['2.20 lb','0.454 lb','2.68 lb','1.6 lb'],'1 kg = 2.20 lb','easy',17],
 ['1 minim (เฉพาะน้ำ) หนักประมาณกี่ grains',['0.95 grains','1 grain','0.06 grains','16.23 grains'],'1 minim (ใช้กับน้ำเท่านั้น) = 0.95 gr','hard',17],
 ['1 apo pound เท่ากับกี่ pound (avoir)',['0.85 lb','1.2 lb','0.75 lb','1 lb'],'1 apo pound = 0.85 pound','hard',17],
 ['1 gallon (US) เท่ากับกี่ mL',['3,785 mL','3,000 mL','4,000 mL','946 mL'],'1 gallon = 3,785.3 mL หรือ 128 fluid ounces','mid',16],
 ['1 quart (qt) เท่ากับเท่าใด',['946 mL (ประจำบ้านถือ 1 ลิตร)','473 mL','500 mL','3,785 mL'],'1 quart = 946 mL ในมาตรประจำบ้านถือเป็น 1 liter','mid',13],
 ['สไลด์ตัวอย่างโจทย์ Tylenol with codeine ใช้ค่า 1 f℥ เท่าใด',['30 mL (practical)','29.57 mL (exact)','28.35 mL','31.1 mL'],'สไลด์ตัวอย่างใช้ practical 30 mL ถ้าโจทย์บอกให้ใช้ค่า exact ค่อยใช้ 29.57 mL','mid',18],
 ['ข้อใดคือตัวเลขทองที่จับคู่ถูก',['1 gr = 64.8 mg, 1 ℥ = 31.1 g, 1 mL = 16.23 minims','1 gr = 65 g, 1 ℥ = 28.35 g, 1 mL = 60 minims','1 gr = 15.432 mg, 1 ℥ = 31.1 g','1 f℥ = 473 mL, 1 pint = 29.57 mL'],'ตัวเลขทอง: 1 gr = 64.8 mg, 1 g = 15.432 gr, 1 ℥ = 31.1 g, 1 oz avoir = 28.35 g, 1 mL = 16.23 minims, 1 f℥ = 29.57 mL, 1 pint = 473 mL','hard',18],
];
function bCon2(i){ const [st,opts,why,lv,pg]=CON2[i]; const sh=shuf(opts);
  return {t:'con2',lv,stem:st,big:'',fields:[{kind:'text',show:opts[0],acc:[]}],exp:[why],id:'con2|'+i,mc:{opts:sh,ans:sh.indexOf(opts[0])},mcOnly:true,plain:true,pg:C2P(pg)}; }

/* ---------- แบบฝึกหัดในชีทบทที่ 2 (เฉลยสีแดง) ---------- */
function set2Sheet(){ const S=(no,o={})=>({src:'แบบฝึกหัดบทที่ 2',no:'ข้อ '+no,...o});
  const cv=(t,no,lv,v,a,b,r,dp,exp,wr,o={})=>withNum(Q2(t,lv,`จงเปลี่ยนหน่วย ${v} ${a} เท่ากับกี่ ${b}`,`${v} ${a} = ? ${b}`,[NF(r,{dp,unit:b,...o})],exp,{sub:'sh'+no,...S(no)}),wr,dp);
  const L=[
  cv('met','1.1','easy','2.5','grams','milligrams',2500,0,['1 g = 1,000 mg','2.5 × 1,000 = <b>2,500 mg</b>'],[250,25000,0.0025]),
  cv('met','1.2','easy','750','milligrams','grams',0.75,3,['1,000 mg = 1 g','750 ÷ 1,000 = <b>0.75 g</b>'],[7.5,0.075,750000]),
  cv('met','1.3','easy','0.025','grams','milligrams',25,2,['1 g = 1,000 mg','0.025 × 1,000 = <b>25 mg</b>'],[2.5,250,0.000025]),
  cv('met','1.4','easy','3500','micrograms','milligrams',3.5,3,['1,000 µg = 1 mg','3,500 ÷ 1,000 = <b>3.5 mg</b>'],[35,0.35,3500000]),
  cv('met','1.5','easy','0.75','kilograms','grams',750,0,['1 kg = 1,000 g','0.75 × 1,000 = <b>750 g</b>'],[75,7500,0.00075]),
  cv('met','1.6','easy','1250','milliliters','liters',1.25,3,['1,000 mL = 1 L','1,250 ÷ 1,000 = <b>1.25 L</b>'],[12.5,0.125,1250000]),
  cv('met','1.7','easy','0.05','liters','milliliters',50,1,['1 L = 1,000 mL','0.05 × 1,000 = <b>50 mL</b>'],[5,500,0.00005]),
  cv('met','1.8','easy','450','microliters','milliliters',0.45,3,['1,000 µL = 1 mL','450 ÷ 1,000 = <b>0.45 mL</b>'],[4.5,0.045,450000]),
  cv('met','1.9','mid','2.5','centimeters','micrometers',25000,0,['cm ไป µm ห่างกัน 10⁴ (1 cm = 10,000 µm)','2.5 × 10,000 = <b>25,000 µm</b>'],[2500,250000,0.00025]),
  cv('met','1.10','easy','0.035','milligrams','micrograms',35,2,['1 mg = 1,000 µg','0.035 × 1,000 = <b>35 µg</b>'],[3.5,350,0.000035]),
  cv('xs','2.1','mid','10','grains','milligrams',648,1,['1 gr = 64.8 mg (exact)','10 × 64.8 = <b>648 mg</b> (ถ้าใช้ค่าประมาณ 65 mg จะได้ 650 mg)'],[650*1.1,154.32,6480],{alt:[650]}),
  cv('xs','2.2','mid','5','grains','grams',0.324,3,['1 gr = 64.8 mg = 0.0648 g','5 × 0.0648 = <b>0.324 g</b> (ค่าประมาณ 0.325 g)'],[3.24,77.16,0.0324],{alt:[0.325]}),
  cv('apo','2.3','easy','2','scruples','grains',40,0,['1 scruple = 20 grains','2 × 20 = <b>40 grains</b>'],[60,6,120]),
  cv('apo','2.4','easy','3','drams','grains',180,0,['1 dram = 60 grains','3 × 60 = <b>180 grains</b>'],[60,9,1440]),
  cv('apo','2.5','easy','2','ounces','drams',16,0,['1 ounce = 8 drams','2 × 8 = <b>16 drams</b>'],[24,960,6]),
  cv('xs','2.6','mid','1.5','ounces','grams',46.65,2,['1 apo. oz (℥) = 31.1 g','1.5 × 31.1 = <b>46.65 g</b>'],[42.53,45,720],{tol:.01}),
  cv('xs','2.7','mid','30','grains','grams',1.944,3,['1 gr = 0.0648 g','30 × 0.0648 = <b>1.944 g</b> (ประมาณ 1.94 g)'],[1.5,0.5,19.44],{tol:.006,alt:[1.95]}),
  cv('apo','2.8','easy','120','grains','drams',2,1,['1 dram = 60 grains','120 ÷ 60 = <b>2 drams</b>'],[6,0.25,7200]),
  cv('apo','2.9','easy','3','fluid drams','minims',180,0,['1 fluid dram = 60 minims','3 × 60 = <b>180 minims</b>'],[24,48.69,1440]),
  cv('apo','2.10','easy','5','fluid ounces','fluid drams',40,0,['1 fluid ounce = 8 fluid drams','5 × 8 = <b>40 fluid drams</b>'],[80,300,60]),
  cv('apo','2.11','easy','2','pints','fluid ounces',32,0,['1 pint = 16 fluid ounces','2 × 16 = <b>32 fluid ounces</b>'],[16,24,946]),
  cv('apo','2.12','easy','4','fluid ounces','fluid drams',32,0,['1 fluid ounce = 8 fluid drams','4 × 8 = <b>32 fluid drams</b>'],[64,240,48]),
  cv('apo','2.13','mid','1','pints','minims',7680,0,['1 pint = 16 f℥, 1 f℥ = 8 fʒ, 1 fʒ = 60 minims','16 × 8 × 60 = <b>7,680 minims</b>'],[960,5760,7676.8]),
  cv('avo','3.1','easy','2','pound (avoir)','ounce',32,0,['1 lb avoir = 16 oz','2 × 16 = <b>32 oz</b>'],[24,14,875]),
  cv('avo','3.2','mid','3','pound (avoir)','grams',1360.8,1,['1 lb avoir = 453.6 g','3 × 453.6 = <b>1,360.8 g</b>'],[1119.6,1362*1.1,21000],{tol:.06,alt:[1362]}),
  cv('avo','3.6','mid','1.5','ounces (avoir)','g',42.53,2,['1 oz avoir = 28.35 g','1.5 × 28.35 = <b>42.53 g</b>'],[46.65,45,656.25],{tol:.01}),
  cv('hh','4.1','easy','2','teaspoons','milliliters',10,0,['1 ช้อนชา = 5 mL','2 × 5 = <b>10 mL</b>'],[30,16,8]),
  cv('hh','4.2','easy','3','teaspoons','milliliters',15,0,['1 ช้อนชา = 5 mL','3 × 5 = <b>15 mL</b>'],[45,24,5]),
  cv('hh','4.3','easy','2','tablespoons','milliliters',30,0,['1 ช้อนโต๊ะ = 15 mL','2 × 15 = <b>30 mL</b>'],[10,60,16]),
  cv('hh','4.4','easy','5','tablespoons','milliliters',75,0,['1 ช้อนโต๊ะ = 15 mL','5 × 15 = <b>75 mL</b>'],[25,150,40]),
  cv('hh','4.5','easy','2','glasses','fluid ounces',16,0,['1 แก้ว (glass) = 8 fluid ounces','2 × 8 = <b>16 fl oz</b>'],[12,60,32]),
  cv('hh','4.6','easy','3','quarts','liters',3,1,['มาตรประจำบ้าน 1 quart = 1 liter','3 × 1 = <b>3 L</b>'],[2.838,1.5,6]),
  cv('hh','4.7','easy','2','cups','fluid ounces',12,0,['1 coffee cup = 6 fl oz','2 × 6 = <b>12 fl oz</b>'],[16,8,24]),
  cv('hh','4.9','easy','6','teaspoons','tablespoons',2,1,['1 ช้อนโต๊ะ = 3 ช้อนชา','6 ÷ 3 = <b>2 ช้อนโต๊ะ</b>'],[18,3,1.5]),
  withNum(Q2('xs','mid','แพทย์สั่งยาในขนาด 5 grains ต้องการเตรียมยาเป็นหน่วย milligram จะต้องใช้ยากี่ milligrams','5 grains = ? mg',[NF(324,{dp:1,unit:'mg',alt:[325]})],
    ['1 grain เท่ากับ 64.8 milligrams','5 grains เท่ากับ 64.8 × 5 ÷ 1 = <b>324 mg</b> (ถ้าใช้ค่าประมาณ 1 gr = 65 mg จะได้ 325 mg)'],{sub:'sh5',...S('5')}),[77.16,32.4,300],1),
  withNum(Q2('met','easy','เภสัชกรต้องชั่งสาร 250 milligrams แต่เครื่องชั่งแสดงหน่วยเป็นกรัม ต้องชั่งสารกี่ grams','250 mg = ? g',[NF(0.25,{dp:3,unit:'g'})],
    ['1,000 mg เท่ากับ 1 g','250 mg เท่ากับ 1 × 250 ÷ 1,000 = <b>0.25 g</b>'],{sub:'sh6',...S('6')}),[2.5,0.025,250000],3),
  withNum(Q2('avo','hard','ผงยาหนัก 1 avoirdupois ounce ต้องการแบ่งบรรจุซองละ 500 milligrams จะสามารถแบ่งได้กี่ซอง','1 oz (avoir) ÷ 500 mg',[NF(56,{dp:0,unit:'ซอง',tol:0})],
    ['1 avoirdupois ounce = 28.35 g = 28,350 mg','จำนวนซอง 28,350 ÷ 500 = 56.7 ซอง','แบ่งได้เต็ม <b>56 ซอง</b> (เหลือผงยา 350 mg)'],{sub:'sh7',...S('7')}),[62,57,60],0),
  withNum(Q2('xs','hard','ต้องการเตรียมตำรับยาทั้งหมด 100 ซอง แต่ละซองมีตัวยา 250 milligrams ต้องใช้วัตถุดิบทั้งหมดกี่ grains','100 ซอง × 250 mg → grains',[NF(385.8,{dp:1,unit:'grains',tol:.06,alt:[385.802]})],
    ['ตัวยาทั้งหมด 250 × 100 = 25,000 mg = 25 g','1 gram เท่ากับ 15.432 grains','25 g เท่ากับ 15.432 × 25 = <b>385.8 grains</b> (25,000 ÷ 64.8 ก็ได้ 385.8)'],{sub:'sh8',...S('8')}),[1620,3858,384.6*1.1],1),
  withNum(Q2('xs','mid','เภสัชกรต้องการเตรียมยาน้ำ 2 fluid ounces เตรียมยาน้ำได้ทั้งหมดกี่ milliliters','2 f℥ = ? mL',[NF(59.14,{dp:2,unit:'mL',tol:.01,alt:[60]})],
    ['1 fluid ounce เท่ากับ 29.57 mL','2 fluid ounces เท่ากับ 29.57 × 2 = <b>59.14 mL</b> (ถ้าใช้ค่าประมาณ 30 mL จะได้ 60 mL)'],{sub:'sh9',...S('9')}),[56.7,62.2,32.46],2),
  Q2('word','hard','มียาน้ำเชื่อม 1 pint ต้องการแบ่งบรรจุขวด ขวดละ 60 มิลลิลิตร จะได้ขวดเต็มกี่ขวด และเหลือยากี่ mL','1 pint ÷ 60 mL',[NF(7,{dp:0,unit:'ขวด',tol:0,lab:'ขวดเต็ม'}),NF(53,{dp:1,unit:'mL',tol:.06,lab:'เหลือยา'})],
    ['1 pint เท่ากับ 473 mL','จำนวนขวด 473 ÷ 60 = 7.88 ขวด บรรจุเต็มได้ 7 ขวด ใช้ไป 7 × 60 = 420 mL','ได้ <b>7 ขวดเต็ม</b> และเหลือยา 473 − 420 = <b>53 mL</b>'],{sub:'sh10',...S('10')}),
  withNum(Q2('xs','hard','ยาหยอดใช้ 15 minims ต่อครั้ง วันละ 3 ครั้ง เป็นเวลา 5 วัน ต้องใช้ยาทั้งหมดกี่ milliliters','15 minims × 3 × 5 วัน → mL',[NF(13.86,{dp:2,unit:'mL',tol:.05})],
    ['ใช้ยาทั้งหมด 15 × 3 × 5 = 225 minims','16.23 minims เท่ากับ 1 mL','225 minims เท่ากับ 225 ÷ 16.23 = <b>13.86 mL</b>'],{sub:'sh11',...S('11')}),[3.75,3651.75,14.8],2),
  Q2('word','hard','มีสารละลาย 3 fluid ounces ต้องการแบ่งบรรจุหลอดละ 5 mL จะได้หลอดเต็มกี่หลอด และเหลือกี่ mL (ใช้ 1 f℥ = 29.57 mL)','3 f℥ ÷ 5 mL',[NF(17,{dp:0,unit:'หลอด',tol:0,lab:'หลอดเต็ม'}),NF(3.71,{dp:2,unit:'mL',tol:.01,lab:'เหลือ'})],
    ['1 fluid ounce เท่ากับ 29.57 mL ดังนั้น 3 fl oz = 88.71 mL','จำนวนหลอด 88.71 ÷ 5 = 17.7 หลอด บรรจุเต็มได้ 17 หลอด ใช้ไป 17 × 5 = 85 mL','ได้ <b>17 หลอดเต็ม</b> และเหลือ 88.71 − 85 = <b>3.71 mL</b> (ถ้าใช้ 30 mL จะได้ 18 หลอดพอดี)'],{sub:'sh12',...S('12')}),
  withNum(Q2('drop','hard','แพทย์สั่งยาให้เด็กทารกทาน 0.10 ช้อนชา โรงพยาบาลมีหลอดหยด (1 mL เท่ากับ 10 หยด) ต้องให้ยาครั้งละกี่หยด','0.10 tsp → หยด (1 mL = 10 หยด)',[NF(5,{dp:0,unit:'หยด',tol:0})],
    ['1 ช้อนชา เท่ากับ 5 mL ดังนั้น 0.10 ช้อนชา = 0.5 mL','1 mL เท่ากับ 10 หยด','0.5 mL เท่ากับ 10 × 0.5 = <b>5 หยด</b> เขียนฉลากว่าหยดยา 5 หยด'],{sub:'sh13',...S('13')}),[1,10,15],0)
  ]; return L; }

/* ---------- แบบฝึกในสไลด์ (จากหนังสือเล่ม 2) ---------- */
function set2Slide(){ const S=(pg,o={})=>({src:'แบบฝึกในสไลด์',no:'สไลด์ '+pg,...o});
  const one=(t,lv,stem,big,val,o,exp,wr,dp,sl,sub)=>withNum(Q2(t,lv,stem,big,[NF(val,o)],exp,{sub:'sl'+sub,...S(sl)}),wr,dp);
  return [
  one('met','easy','1 กรัม เท่ากับกี่ไมโครกรัม','1 g = ? µg',1000000,{dp:0,unit:'µg'},['1 g = 1,000 mg และ 1 mg = 1,000 µg','1 × 1,000 × 1,000 = <b>1,000,000 µg</b>'],[1000,1e9,0.000001],0,16,'a'),
  one('met','easy','1 กรัม เท่ากับกี่กิโลกรัม','1 g = ? kg',0.001,{dp:3,unit:'kg'},['1,000 g = 1 kg','1 ÷ 1,000 = <b>0.001 kg</b>'],[1000,0.01,0.0001],3,16,'b'),
  one('met','easy','1 ลิตร เท่ากับกี่ลูกบาศก์เซนติเมตร (cm³)','1 L = ? cm³',1000,{dp:0,unit:'cm³'},['1 L = 1,000 mL และ 1 mL = 1 cm³','<b>1,000 cm³</b> (เท่ากับ 1,000 cc)'],[100,1000000,10],0,16,'c'),
  one('met','mid','1 ลิตร เท่ากับกี่นาโนลิตร','1 L = ? nL',1e9,{dp:0,unit:'nL'},['nano = 10⁻⁹ ดังนั้น 1 L = 10⁹ nL','<b>1,000,000,000 nL</b>'],[1e6,1e12,1e3],0,16,'d'),
  one('met','mid','85 µm เท่ากับกี่มิลลิเมตร','85 µm = ? mm',0.085,{dp:4,unit:'mm'},['1,000 µm = 1 mm','85 ÷ 1,000 = <b>0.085 mm</b>'],[0.85,0.0085,85000],4,16,'e'),
  one('met','mid','85 µm เท่ากับกี่เซนติเมตร','85 µm = ? cm',0.0085,{dp:5,unit:'cm'},['1 cm = 10,000 µm','85 ÷ 10,000 = <b>0.0085 cm</b>'],[0.085,0.00085,850000],5,16,'f'),
  one('met','easy','2.525 L เท่ากับกี่มิลลิลิตร','2.525 L = ? mL',2525,{dp:0,unit:'mL'},['1 L = 1,000 mL','2.525 × 1,000 = <b>2,525 mL</b>'],[252.5,25250,2525000],0,16,'g'),
  one('met','mid','2.525 L เท่ากับกี่ไมโครลิตร','2.525 L = ? µL',2525000,{dp:0,unit:'µL'},['1 L = 1,000,000 µL','2.525 × 1,000,000 = <b>2,525,000 µL</b>'],[2525,252500,25250000],0,16,'h'),
  one('met','hard','เติมสาร A, B และ C ปริมาณ 1.25 g, 35 mg และ 80 µg สารผสมมีน้ำหนักรวมกี่ mg','1.25 g + 35 mg + 80 µg',1285.08,{dp:2,unit:'mg'},['เปลี่ยนทุกตัวเป็น mg: 1.25 g = 1,250 mg และ 80 µg = 0.08 mg','รวม 1,250 + 35 + 0.08 = <b>1,285.08 mg</b>'],[1365,1285.8,116.33],2,17,'i'),
  one('apo','easy','60 grains เท่ากับกี่ scruples','60 gr = ? ℈',3,{dp:1,unit:'scruples'},['1 scruple = 20 grains','60 ÷ 20 = <b>3 scruples</b>'],[1,1200,20],1,28,'j'),
  one('apo','easy','60 grains เท่ากับกี่ drams','60 gr = ? ʒ',1,{dp:1,unit:'drams'},['1 dram = 60 grains','60 ÷ 60 = <b>1 dram</b>'],[3,8,0.125],1,28,'k'),
  one('apo','easy','16 fluid drams เท่ากับกี่ minims','16 fʒ = ? minims',960,{dp:0,unit:'minims'},['1 fluid dram = 60 minims','16 × 60 = <b>960 minims</b>'],[128,7680,259.68],0,28,'l'),
  one('apo','easy','16 fluid drams เท่ากับกี่ fluid ounces','16 fʒ = ? f℥',2,{dp:1,unit:'fluid ounces'},['1 fluid ounce = 8 fluid drams','16 ÷ 8 = <b>2 f℥</b>'],[128,1,4],1,28,'m'),
  one('apo','mid','เภสัชกรจ่ายยาเหน็บทวาร 36 แท่ง ตัวยา 2 gr. ต่อแท่ง มีตัวยาทั้งหมดกี่ scruples','36 แท่ง × 2 gr. → ℈',3.6,{dp:2,unit:'scruples'},['ตัวยาทั้งหมด 36 × 2 = 72 grains','1 scruple = 20 grains','72 ÷ 20 = <b>3.6 scruples</b>'],[1.2,1440,7.2],2,28,'n'),
  one('apo','easy','topical keratolytic solution ขวดขนาด 4 fluidrams เท่ากับกี่ minims','4 fʒ = ? minims',240,{dp:0,unit:'minims'},['1 fluidram = 60 minims','4 × 60 = <b>240 minims</b>'],[32,1920,64.92],0,28,'o'),
  one('hh','easy','แพทย์สั่ง Antacil® ครั้งละ 2 ช้อนโต๊ะ ผู้ป่วยทานยากี่มิลลิลิตร','2 ช้อนโต๊ะ = ? mL',30,{dp:0,unit:'mL'},['1 ช้อนโต๊ะ = 15 mL','15 × 2 ÷ 1 = <b>30 mL</b>'],[10,60,15],0,'Antacil','p'),
  one('hh','mid','แพทย์สั่ง Antacil® ครั้งละ 2 ช้อนโต๊ะ เท่ากับกี่ช้อนชา','2 ช้อนโต๊ะ = ? ช้อนชา',6,{dp:0,unit:'ช้อนชา'},['2 ช้อนโต๊ะ = 30 mL','5 mL = 1 ช้อนชา ดังนั้น 30 ÷ 5 = <b>6 ช้อนชา</b>'],[4,3,10],0,'Antacil','q'),
  one('hh','mid','Suprax® suspension (cefixime 100 mg/5 mL) ครั้งละ 2 ช้อนชา วันละ 2 ครั้ง 10 วัน ใช้ยาทั้งหมดกี่ mL','2 tsp × 2 × 10 วัน',200,{dp:0,unit:'mL'},['2 ช้อนชา = 10 mL','วันละ 2 ครั้ง = 20 mL','10 วัน = <b>200 mL</b>'],[100,400,600],0,'Suprax','r'),
  one('word','mid','Suprax® suspension (cefixime 100 mg/5 mL) ใช้ทั้งหมด 200 mL ได้รับ cefixime ทั้งหมดกี่กรัม','100 mg/5 mL × 200 mL',4,{dp:2,unit:'g'},['ยา 5 mL มี cefixime 100 mg','200 mL มี 100 × 200 ÷ 5 = 4,000 mg','= <b>4 g</b>'],[4000,20,0.4],2,'Suprax','s'),
  one('drop','mid','ยาหยอดหู 0.3 mL หลอดหยดสอบเทียบแล้ว 45 หยด = 2 mL ต้องหยดยากี่หยด','45 หยด = 2 mL, 0.3 mL = ?',6.75,{dp:2,unit:'หยด',alt:[7]},['2 mL เท่ากับ 45 หยด','0.3 mL เท่ากับ 45 × 0.3 ÷ 2 = <b>6.75 หยด</b> หรือประมาณ 7 หยด'],[13.5,6,3],2,'หยดหู','t'),
  one('drop','mid','สอบเทียบหลอดหยดกับกระบอกตวง 10 mL ได้ 40 หยด = 2 mL ต้องการ 0.25 mL ต้องหยดกี่หยด','40 หยด = 2 mL, 0.25 mL = ?',5,{dp:1,unit:'หยด'},['2 mL = 40 หยด ดังนั้น 1 mL = 20 หยด','0.25 × 20 = <b>5 หยด</b>'],[10,2.5,8],1,'กระบอกตวง','u'),
  one('word','hard','Tylenol with codeine® elixir มี codeine 12 mg ใน 5 mL จ่ายยา 4 fluidounces ผู้ป่วยได้รับยาทั้งหมดกี่ grains (ใช้ 1 f℥ = 30 mL, 1 gr = 65 mg)','12 mg/5 mL × 4 f℥ → grains',4.43,{dp:2,unit:'grains',tol:.015},['1 f℥ = 30 mL ดังนั้น 4 f℥ = 120 mL','codeine 12 × 120 ÷ 5 = 288 mg','288 ÷ 65 = <b>4.43 grains</b> (ถ้าใช้ exact 64.8 ได้ 4.44)'],[288,18.7,1.48],2,49,'v')
  ]; }

const GOLD=[['1 gr','64.8 mg','≈ 65 mg'],['1 g','15.432 gr',''],['1 ℥ (apo)','31.1 g','480 gr'],['1 oz (avoir)','28.35 g','437.5 gr'],['1 lb apo','373.2 g','12 ℥'],['1 lb avoir','453.6 g','16 oz'],['1 mL','16.23 minims',''],['1 f℥','29.57 mL','≈ 30 mL'],['1 pint','473 mL','16 f℥'],['1 kg','2.20 lb',''],['1 ช้อนชา','5 mL',''],['1 ช้อนโต๊ะ','15 mL','3 ช้อนชา']];

Object.assign(QT,{
  wpA:{n:'ยาน้ำตามขนาดที่สั่ง (แบบ Suprax)',pg:C2P(15),ch:'wp'},
  wpB:{n:'แปลงช้อนโต๊ะ ช้อนชา (แบบ Antacil)',pg:C2P(14),ch:'wp'},
  wpC:{n:'ยาน้ำเป็น grains (แบบ Tylenol with codeine)',pg:C2P(18),ch:'wp'},
  wpD:{n:'หลอดหยดที่สอบเทียบ (แบบยาหยอดหู)',pg:C2P(15),ch:'wp'}
});
const WPK=['wpA','wpB','wpC','wpD'];
const WPN={wpA:'A',wpB:'B',wpC:'C',wpD:'D'};
const SPN={tsp:['ช้อนชา',5],tbsp:['ช้อนโต๊ะ',15]};
const eqL=(a,b,v)=>`<span class="eq"><span class="eq-a">${a}</span><span class="eqv">${v||'เท่ากับ'}</span><span class="eq-b">${b}</span></span>`;
let WPB=null;
function wpBank(){ if(WPB) return WPB; const out=[]; const mc2=q=>q; /* ข้อเขียนเติมคำตอบล้วน ไม่มีช้อยส์ */
  seeded(20261116,()=>{
    const add=(t,list,mk)=>{ const seen=new Set(); let g=0; while(list.length<125&&g++<20000){ const q=mk(); if(!q||seen.has(q.id)) continue; seen.add(q.id); list.push(q); } };
    /* ---- A: ยาน้ำแขวนตะกอนตามขนาดที่สั่ง ---- */
    const DA=[['Suprax® suspension','cefixime',100,5],['Amoxil® suspension','amoxicillin',125,5],['Amoxil® forte','amoxicillin',250,5],['Tylenol® syrup','paracetamol',120,5],['Tempra® forte','paracetamol',250,5],['Brufen® syrup','ibuprofen',100,5],['Zithromax® suspension','azithromycin',200,5],['Bactrim® suspension','sulfamethoxazole',200,5],['Augmentin® suspension','amoxicillin',228,5],['Klacid® suspension','clarithromycin',125,5],['Ceclor® suspension','cefaclor',125,5],['Motilium® suspension','domperidone',5,5],['Zyrtec® syrup','cetirizine',5,5],['Dimetapp® syrup','brompheniramine',2,5]];
    const A=[]; add('wpA',A,()=>{ const [br,dr,mg,per]=pick(DA), sk=Math.random()<.75?'tsp':'tbsp', [sn,sml]=SPN[sk], s=pick(sk==='tsp'?[0.5,1,1,1.5,2,2,3]:[0.5,1,1,2]), t=pick([2,2,3,3,4]), d=pick([3,5,5,7,7,10,10,14]);
      const dose=s*sml, day=dose*t, tot=day*d, mgT=mg*tot/per, ask=pick(['ml','drug','both','both']);
      const useG=mgT>=1000, dv=useG?mgT/1000:mgT, du=useG?'กรัม':'มิลลิกรัม', dU=useG?'g':'mg';
      const stem=`ยา ${br} มีความเข้มข้นยา ${dr} ${mg} มิลลิกรัม ต่อ ${per} มิลลิลิตร ถ้าผู้ป่วยทานยาครั้งละ ${fm(s)} ${sn} วันละ ${t} ครั้ง เป็นเวลา ${d} วัน `+
        (ask==='ml'?'อยากทราบว่าคนไข้ทานยาทั้งหมดกี่มิลลิลิตร':ask==='drug'?`อยากทราบว่าคนไข้ได้รับยา ${dr} ทั้งหมดกี่${du}`:`อยากทราบว่าคนไข้ทานยาทั้งหมดกี่มิลลิลิตร และได้รับยา ${dr} ทั้งหมดกี่${du}`);
      const exp=[`ผู้ป่วยได้รับยา ${fm(s)} ${sn} วันละ ${t} ครั้ง เป็นเวลา ${d} วัน`,eqL(`1 ${sn}`,`${sml} มิลลิลิตร`),eqL(`${fm(s)} ${sn}`,`${sml} มิลลิลิตร × ${fm(s)} ${sn} / 1 ${sn} = <b>${fm(dose)} มิลลิลิตร</b>`),
        `ทาน วันละ ${t} ครั้ง = ${fm(dose)} × ${t} = <b>${fm(day)} มิลลิลิตร</b>`,`ทาน ${d} วัน = ${fm(day)} × ${d} = <b>${fm(tot)} มิลลิลิตร</b>`];
      if(ask!=='ml') exp.push(eqL(`ยาน้ำ ${per} มิลลิลิตร`,`${dr} ${mg} มิลลิกรัม`,'มีตัวยา'),eqL(`ยาน้ำ ${fm(tot)} มิลลิลิตร`,`${mg} มิลลิกรัม × ${fm(tot)} มล. / ${per} มล. = <b>${fm(mgT)} มิลลิกรัม</b>`+(useG?` = <b>${fm(dv,3)} กรัม</b>`:''),'มีตัวยา'));
      const fl=ask==='ml'?[NF(tot,{dp:1,unit:'mL'})]:ask==='drug'?[NF(dv,{dp:3,unit:dU})]:[NF(tot,{dp:1,unit:'mL',lab:'ยาทั้งหมด'}),NF(dv,{dp:3,unit:dU,lab:`${dr} ทั้งหมด`})];
      const q=Q2('wpA',ask==='ml'?'easy':ask==='drug'?'mid':'hard',stem,`${mg} mg/${per} mL · ${fm(s)} ${sn} × ${t} ครั้ง × ${d} วัน`,fl,exp,{sub:[br,s,sk,t,d,ask].join('/')});
      if(fl.length===1) return ask==='ml'?mc2(q,[dose*d,day,tot*(sk==='tsp'?3:1/3),s*t*d],1):mc2(q,[useG?mgT:mgT/1000,mg*tot/(per*2),mg*s*t*d/(useG?1000:1),dv*t],3);
      return q; });
    /* ---- B: ช้อนโต๊ะ ช้อนชา มิลลิลิตร ---- */
    const DB=['Antacil®','Alum milk','Mylanta®','Gaviscon®','Kremil-S®','Air-X® syrup','Simethicone syrup','Milk of Magnesia','ยาธาตุน้ำแดง','Bisolvon® elixir','Benadryl® syrup','Dextromethorphan syrup','ORS'];
    const B=[]; add('wpB',B,()=>{ const nm=pick(DB), k=pick(['tb2','tb2','ts2','ml2','oz']);
      if(k==='tb2'){ const n=pick([0.5,1,1.5,2,2.5,3,4]); const ml=n*15, ts=ml/5; const ask=pick(['ml','tsp','both']);
        const stem=`แพทย์สั่งจ่ายยา ${nm} ครั้งละ ${fm(n)} ช้อนโต๊ะ ผู้ป่วยท่านนี้ทานยา`+(ask==='ml'?'กี่มิลลิลิตร':ask==='tsp'?'กี่ช้อนชา':'กี่มิลลิลิตร หรือกี่ช้อนชา');
        const exp=[eqL('1 ช้อนโต๊ะ','15 มิลลิลิตร'),eqL(`${fm(n)} ช้อนโต๊ะ`,`15 มิลลิลิตร × ${fm(n)} ช้อนโต๊ะ / 1 ช้อนโต๊ะ = <b>${fm(ml)} มิลลิลิตร</b>`),eqL('5 มิลลิลิตร','1 ช้อนชา'),eqL(`${fm(ml)} มิลลิลิตร`,`1 ช้อนชา × ${fm(ml)} มิลลิลิตร / 5 มิลลิลิตร = <b>${fm(ts)} ช้อนชา</b>`),`ดังนั้นผู้ป่วยทานยาครั้งละ ${fm(ml)} มิลลิลิตร หรือเท่ากับ ${fm(ts)} ช้อนชา`];
        const fl=ask==='ml'?[NF(ml,{dp:1,unit:'mL'})]:ask==='tsp'?[NF(ts,{dp:2,unit:'ช้อนชา'})]:[NF(ml,{dp:1,unit:'mL',lab:'มิลลิลิตร'}),NF(ts,{dp:2,unit:'ช้อนชา',lab:'ช้อนชา'})];
        const q=Q2('wpB',ask==='both'?'mid':'easy',stem,`${fm(n)} ช้อนโต๊ะ`,fl,exp,{sub:[nm,k,n,ask].join('/')});
        return fl.length>1?q:ask==='ml'?mc2(q,[n*5,n*30,ts],1):mc2(q,[n*2,n*5,ml],2); }
      if(k==='ts2'){ const n=pick([1,2,3,4,5,6,9]); const ml=n*5, tb=ml/15;
        const q=Q2('wpB','mid',`แพทย์สั่งจ่ายยา ${nm} ครั้งละ ${n} ช้อนชา ถ้าผู้ป่วยมีแต่ช้อนโต๊ะ ต้องตวงยาครั้งละกี่ช้อนโต๊ะ`,`${n} ช้อนชา → ช้อนโต๊ะ`,[NF(tb,{dp:2,unit:'ช้อนโต๊ะ'})],
          [eqL('1 ช้อนชา','5 มิลลิลิตร'),eqL(`${n} ช้อนชา`,`5 มิลลิลิตร × ${n} ช้อนชา / 1 ช้อนชา = <b>${ml} มิลลิลิตร</b>`),eqL('15 มิลลิลิตร','1 ช้อนโต๊ะ'),eqL(`${ml} มิลลิลิตร`,`1 ช้อนโต๊ะ × ${ml} มิลลิลิตร / 15 มิลลิลิตร = <b>${fm(tb,2)} ช้อนโต๊ะ</b>`)],{sub:[nm,k,n].join('/')});
        return mc2(q,[n*3,n/2,ml/10],2); }
      if(k==='ml2'){ const ml=pick([7.5,10,15,20,22.5,25,30,45,60]), to=pick(['tsp','tbsp']), [sn,f]=SPN[to], r=ml/f;
        const q=Q2('wpB','mid',`แพทย์สั่งจ่ายยา ${nm} ครั้งละ ${fm(ml)} มิลลิลิตร ต้องเขียนฉลากให้ผู้ป่วยตวงครั้งละกี่${sn}`,`${fm(ml)} mL → ${sn}`,[NF(r,{dp:2,unit:sn})],
          [eqL(`${f} มิลลิลิตร`,`1 ${sn}`),eqL(`${fm(ml)} มิลลิลิตร`,`1 ${sn} × ${fm(ml)} มิลลิลิตร / ${f} มิลลิลิตร = <b>${fm(r,2)} ${sn}</b>`)],{sub:[nm,k,ml,to].join('/')});
        return mc2(q,[ml/(f===5?15:5),ml*f,r*2],2); }
      const oz=pick([0.5,1,1.5,2,3]), to=pick(['tbsp','tsp']), [sn,f]=SPN[to], ml=oz*30, r=ml/f;
      const q=Q2('wpB','hard',`แพทย์สั่งจ่ายยา ${nm} ครั้งละ ${fm(oz)} fluid ounce(s) ผู้ป่วยต้องตวงยาครั้งละกี่${sn} (มาตรประจำบ้าน 1 fl oz = 30 มิลลิลิตร)`,`${fm(oz)} f℥ → ${sn}`,[NF(r,{dp:2,unit:sn})],
        [eqL('1 fluid ounce','30 มิลลิลิตร'),eqL(`${fm(oz)} fluid ounce`,`30 มิลลิลิตร × ${fm(oz)} / 1 = <b>${fm(ml)} มิลลิลิตร</b>`),eqL(`${f} มิลลิลิตร`,`1 ${sn}`),eqL(`${fm(ml)} มิลลิลิตร`,`1 ${sn} × ${fm(ml)} / ${f} = <b>${fm(r,2)} ${sn}</b>`)],{sub:[nm,'oz',oz,to].join('/')});
      return mc2(q,[oz*(f===5?2:6),oz*29.57/f*1.5,r/2],2); });
    /* ---- C: ยาน้ำ แล้วเปลี่ยนเป็น grains ---- */
    const DC=[['Tylenol with codeine® elixir','codeine',12,5],['Phenobarbital elixir','phenobarbital',20,5],['Codeine phosphate syrup','codeine',15,5],['Phenergan® with codeine','codeine',10,5],['Robitussin AC®','codeine',10,5],['Luminal® elixir','phenobarbital',15,5],['Morphine sulfate oral solution','morphine',10,5],['Chloral hydrate syrup','chloral hydrate',500,5]];
    const C=[]; add('wpC',C,()=>{ const [nm,dr,mg,per]=pick(DC), vk=pick(['oz','oz','oz','pt']), oz=vk==='oz'?pick([1,2,3,4,5,6,8]):pick([0.5,1]);
      const ml=vk==='oz'?oz*30:oz*473, mgT=mg*ml/per, gr=mgT/65, ask=pick(['gr','gr','gr','mg']);
      const vol=vk==='oz'?`${fm(oz)} fluidounces`:`${fm(oz)} pint`;
      const stem=`ยา ${nm} มีตัวยา ${dr} ${fm(mg)} มิลลิกรัม ในยาปริมาตรเท่ากับ ${per} มิลลิลิตร เภสัชกรจ่ายยาให้กับผู้ป่วย ปริมาณ ${vol} อยากทราบว่าผู้ป่วยได้รับยาทั้งหมดกี่`+(ask==='gr'?` grains (ใช้ ${vk==='oz'?'1 f℥ = 30 mL':'1 pint = 473 mL'} และ 1 gr = 65 mg)`:'มิลลิกรัม'+(vk==='oz'?' (ใช้ 1 f℥ = 30 mL)':' (ใช้ 1 pint = 473 mL)'));
      const exp=[vk==='oz'?eqL('1 fluid ounce (f℥)','30 มิลลิลิตร'):eqL('1 pint','473 มิลลิลิตร'),
        vk==='oz'?eqL(`${fm(oz)} fluid ounces`,`30 มิลลิลิตร × ${fm(oz)} f℥ / 1 f℥ = <b>${fm(ml)} มิลลิลิตร</b>`):eqL(`${fm(oz)} pint`,`473 × ${fm(oz)} = <b>${fm(ml,1)} มิลลิลิตร</b>`),
        eqL(`ยาปริมาตร ${per} มิลลิลิตร`,`${dr} ${fm(mg)} มิลลิกรัม`,'มีตัวยา'),eqL(`ยาปริมาตร ${fm(ml,1)} มิลลิลิตร`,`${fm(mg)} มิลลิกรัม × ${fm(ml,1)} มล. / ${per} มล. = <b>${fm(mgT,2)} มิลลิกรัม</b>`,'มีตัวยา')];
      if(ask==='gr') exp.push(`เปลี่ยนเป็น grains: ${fm(mgT,2)} ÷ 65 ≈ <b>${fm(gr,2)} grains</b> (ถ้าใช้ค่า exact 1 gr = 64.8 mg ได้ ${fm(mgT/64.8,2)} grains)`);
      const f=ask==='gr'?NF(gr,{dp:2,unit:'grains',rel:.004,alt:[mgT/64.8,mg*(vk==='oz'?oz*29.57:ml)/per/64.8,mg*(vk==='oz'?oz*29.57:ml)/per/65]}):NF(mgT,{dp:2,unit:'mg',alt:vk==='oz'?[mg*oz*29.57/per]:[]});
      const q=Q2('wpC',ask==='mg'?'mid':'hard',stem,`${fm(mg)} mg/${per} mL · ${vol}`,[f],exp,{sub:[nm,vk,oz,ask].join('/')});
      return ask==='gr'?mc2(q,[mgT/15.432,mgT*65/1000,gr*12,mg*oz/65],2):mc2(q,[mg*oz,mgT/5,mgT*2],2); });
    /* ---- D: หลอดหยดที่สอบเทียบ ---- */
    const DD=['ยาหยอดหู','ยาหยอดตา','ยาหยอดจมูก','ยาน้ำเด็กชนิดหยด','วิตามินชนิดหยด','ยาลดไข้ชนิดหยด'];
    const D=[]; add('wpD',D,()=>{ const nm=pick(DD), cal=pick([[45,2],[40,2],[30,2],[36,2],[50,2],[20,1],[25,1],[16,1],[60,3],[48,2],[55,2],[42,2]]), [dr,ml]=cal, v=pick([0.1,0.2,0.25,0.3,0.4,0.5,0.6,0.75,0.8,1,1.2,1.5]);
      const r=dr*v/ml, rr=Math.round(r), whole=Math.abs(r-rr)<1e-9;
      const q=Q2('wpD',whole?'easy':'mid',`แพทย์สั่งจ่าย${nm}ให้กับคนไข้ครั้งละ ${fm(v)} มิลลิลิตร เภสัชกรทำการสอบเทียบหลอดหยด พบว่า ${dr} หยด เท่ากับ ${ml} มิลลิลิตร อยากทราบว่าคนไข้ต้องหยดยาเท่ากับกี่หยด`,`${dr} หยด = ${ml} mL · ต้องการ ${fm(v)} mL`,
        [NF(r,{dp:2,unit:'หยด',alt:whole?[]:[rr]})],[eqL(`${ml} มิลลิลิตร`,`${dr} หยด`),eqL(`${fm(v)} มิลลิลิตร`,`${dr} หยด × ${fm(v)} มล. / ${ml} มล. = <b>${fm(r,2)} หยด</b>${whole?'':` หรือประมาณ <b>${rr} หยด</b>`}`)],{sub:[nm,dr,ml,v].join('/')});
      return mc2(q,[ml*v/dr*10,dr*v,v*20,r*2],2); });
    [A,B,C,D].forEach((L,j)=>L.forEach((q,i)=>{ q.wp=1; q.src='โจทย์ปัญหา'; q.no=`${'ABCD'[j]}${i+1}`; q.id='wp|'+q.t+'|'+i; }));
    out.push(...A,...B,...C,...D);
  });
  WPB=out; return out; }
WPK.forEach(k=>{ GEN[k]=lv=>{ const L=wpBank().filter(q=>q.t===k), M=lv==='new'?L.filter(q=>!(ST.qz.wpOk||{})[q.id]):L; return Object.assign({},pick(M.length?M:L)); }; });

const fig=q=>q.fig&&q.fig.k==='cyl'?cylSVG(q.fig.step,q.fig.v):'';
/* ---------- ภาพกระบอกตวง ---------- */
function cylSVG(step,v){
  const span=step>=10?50:step===1?10:1, lo=step>=10?0:Math.floor(v/(step*5))*step*5-(step*5), hi=lo+span+(step>=10?0:step*5);
  const top=24,bot=286,x0=70,x1=170, Y=val=>bot-(val-lo)/(hi-lo)*(bot-top);
  let ticks=''; const n=Math.round((hi-lo)/step);
  for(let i=0;i<=n;i++){ const val=+(lo+i*step).toFixed(3), y=Y(val), major=step>=10||i%5===0;
    ticks+=`<line x1="${x1-(major?34:18)}" x2="${x1}" y1="${y}" y2="${y}" stroke="currentColor" stroke-width="${major?2.2:1.4}"/>`;
    if(major) ticks+=`<text x="${x1-40}" y="${y+5}" text-anchor="end" font-size="15" fill="currentColor" font-weight="600">${+val.toFixed(2)}</text>`; }
  const y=Y(v);
  return `<svg class="cyl" viewBox="0 0 240 310" role="img" aria-label="ภาพกระบอกตวง">
   <rect x="${x0}" y="${top-14}" width="${x1-x0}" height="${bot-top+30}" rx="6" fill="var(--surface)" stroke="currentColor" stroke-width="2.4"/>
   <path d="M${x0+2} ${y+0.5} Q${(x0+x1)/2} ${y+12} ${x1-2} ${y+0.5} L${x1-2} ${bot+14} L${x0+2} ${bot+14}Z" fill="#7CC7F2" opacity=".55"/>
   <path d="M${x0+2} ${y+0.5} Q${(x0+x1)/2} ${y+12} ${x1-2} ${y+0.5}" fill="none" stroke="#1E78B4" stroke-width="2"/>
   ${ticks}
   <path d="M8 ${y+6.5}H${x0-8}M${x0-18} ${y-1}L${x0-6} ${y+6.5}L${x0-18} ${y+14}" fill="none" stroke="#3A63B8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
   <text x="${x1+8}" y="${top+2}" font-size="14" font-weight="700" fill="currentColor">mL</text></svg>`;
}

/* ===================== บทที่ 3 วิธีแบ่งส่วน Aliquot method (เล่ม 3) ===================== */
/* เลขหน้าในหนังสือรวม: บทที่ 3 เริ่มหน้า 35 */
const C3P=p=>34+p;
Object.assign(QT,{
  sr:{n:'ปริมาณน้อยสุดที่ชั่งได้ (SR)',pg:C3P(7),ch:3},
  fac:{n:'เลือก factor',pg:C3P(7),ch:3},
  dil:{n:'สารผสมทั้งหมดและ diluent',pg:C3P(8),ch:3},
  alq:{n:'ชั่ง aliquot และตรวจคำตอบ',pg:C3P(10),ch:3},
  vol:{n:'aliquot ในการตวงสาร',pg:C3P(14),ch:3},
  con3:{n:'ทฤษฎีบทที่ 3',pg:C3P(3),ch:3}
});
const TP3=Object.keys(QT).filter(k=>QT[k].ch===3);
const Q3=(t,lv,stem,big,val,o,exp,wr,dp,x)=>withNum(Q2(t,lv,stem,big,[NF(val,o)],exp,x||{}),wr,dp);
/* ชุดตัวเลขที่ลงตัวแบบในสไลด์: SR (mg), error (%), ยาที่ต้องการ (mg) */
const ALW=[[6,5],[5,5],[4,5],[2,5],[10,5],[6,4],[4,4],[8,4],[5,2],[2,2],[3,5],[6,2],[10,4],[8,5],[4,2]];
function alqW(){ for(let g=0;g<60;g++){ const [sr,er]=pick(ALW), M=100*sr/er;
    const ds=[0.5,1,2,3,4,5,6,8,10,12,15,20,25].filter(d=>d<M&&M/d<=120); if(!ds.length) continue; const d=pick(ds), fmin=Math.ceil(M/d-1e-9);
    const fs=[fmin,fmin,Math.ceil(fmin/5)*5,Math.ceil(fmin/10)*10,fmin+ri(1,6)].filter(f=>f>=fmin); const f=pick(fs);
    return {sr,er,M,d,fmin,f}; } return {sr:6,er:5,M:120,d:5,fmin:24,f:25}; }
const alqStem=w=>`ต้องการชั่งผงยา ${fm(w.d)} mg เครื่องชั่งมีค่า SR ${w.sr} mg และยอมให้ผิดพลาดได้ไม่เกิน ${w.er}%`;
const CYL=[5,10,25,50,100];
function alqV(){ for(let g=0;g<60;g++){ const c=pick(CYL), Vm=c*0.2; const vs=[0.1,0.2,0.25,0.4,0.5,0.6,0.75,1,1.5,2,2.5,4,5].filter(v=>v<Vm&&Vm/v<=40&&Number.isInteger(+(Vm/v).toFixed(6))||(v<Vm&&Vm/v<=40&&Math.random()<.25)); if(!vs.length) continue;
    const v=pick(vs), fmin=Math.ceil(Vm/v-1e-9), f=pick([fmin,fmin,fmin+1,fmin*2]); return {c,Vm,v,fmin,f}; } return {c:10,Vm:2,v:0.5,fmin:4,f:4}; }
const volStem=w=>`ต้องการตวงสารละลายยา ${fm(w.v)} mL ด้วยกระบอกตวงขนาด ${w.c} mL โดยใช้น้ำเป็นสารเจือจาง`;

const GEN3={
  sr(lv){ const [sr,er]=pick(ALW), M=100*sr/er;
    if(lv==='easy') return Q3('sr',lv,`เครื่องชั่งมีค่า sensitivity requirement (SR) ${sr} mg และยอมให้ผิดพลาดได้ ${er}% ต้องชั่งสารอย่างน้อยกี่ mg`,`(100% × ${sr} mg) ÷ ${er}%`,M,{dp:1,unit:'mg'},
      ['ปริมาณน้อยที่สุดที่ชั่งได้ = (100% × SR) ÷ acceptable error',`(100 × ${sr}) ÷ ${er} = <b>${fm(M)} mg</b>`],[sr*er,100*er/sr,M/10,sr*100],1,{sub:'e'+sr+er});
    if(lv==='mid'){ if(Math.random()<.5) return Q3('sr',lv,`เครื่องชั่ง SR ${sr} mg error ไม่เกิน ${er}% ปริมาณน้อยที่สุดที่ชั่งได้คิดเป็นกี่กรัม`,`(100 × ${sr}) ÷ ${er} mg → g`,M/1000,{dp:4,unit:'g'},
        [`ปริมาณน้อยสุด = (100 × ${sr}) ÷ ${er} = ${fm(M)} mg`,`เปลี่ยนเป็นกรัม หารด้วย 1,000 = <b>${fm(M/1000,4)} g</b>`],[M,M/100,M/10000,sr*er/1000],4,{sub:'g'+sr+er});
      const d=pick([0.5,1,2,5,10,20,50,100,150,200,300]), ok=d>=M; const opts=ok?['ชั่งตรงได้ ไม่ต้องใช้ aliquot','ชั่งตรงไม่ได้ ต้องใช้ aliquot']:['ชั่งตรงไม่ได้ ต้องใช้ aliquot','ชั่งตรงได้ ไม่ต้องใช้ aliquot']; const sh=shuf([opts[0],opts[1],'ชั่งตรงได้ แต่ต้องเพิ่ม SR ของเครื่องชั่งก่อน','ต้องลดค่า acceptable error เป็น 0%']);
      return {t:'sr',lv,stem:`ต้องการชั่งยา ${fm(d)} mg ด้วยเครื่องชั่ง SR ${sr} mg error ไม่เกิน ${er}% ข้อใดถูกต้อง`,big:'',fields:[{kind:'text',show:opts[0],acc:[]}],exp:[`ปริมาณน้อยสุดที่ชั่งได้ = (100 × ${sr}) ÷ ${er} = ${fm(M)} mg`,ok?`${fm(d)} mg ไม่น้อยกว่า ${fm(M)} mg จึง<b>ชั่งตรงได้</b>`:`${fm(d)} mg น้อยกว่า ${fm(M)} mg จึง<b>ชั่งตรงไม่ได้ ต้องใช้ aliquot</b>`],id:'sr|'+d+sr+er,mc:{opts:sh,ans:sh.indexOf(opts[0])},mcOnly:true,plain:true,pg:QT.sr.pg}; }
    if(Math.random()<.5){ const w=alqW(); const amt=w.d*w.f, e=w.sr/amt*100;
      return Q3('sr',lv,`${alqStem(w)} ถ้าเลือก factor ${w.f} ความผิดพลาดจากการชั่งตัวยาจะเหลือกี่เปอร์เซ็นต์`,`SR ÷ (${fm(w.d)} × ${w.f}) × 100`,e,{dp:2,unit:'%',tol:.01},
        [`ตัวยาที่ชั่ง = ${fm(w.d)} × ${w.f} = ${fm(amt)} mg`,`ความผิดพลาด = SR ÷ ปริมาณที่ชั่ง × 100 = ${w.sr} ÷ ${fm(amt)} × 100 = <b>${fm(e,2)}%</b>`],[w.er,e*2,amt/w.sr,w.sr/w.d*100],2,{sub:'h'+w.d+w.f+w.sr}); }
    const e2=pick([1,2,4,5,10]), sr2=pick([2,4,5,6,8,10]); const M2=100*sr2/e2;
    return Q3('sr',lv,`ต้องการให้การชั่งด้วยเครื่องชั่ง SR ${sr2} mg ผิดพลาดไม่เกิน ${e2}% แต่ยาที่ต้องการมีเพียง ${fm(M2/pick([4,5,8,10,20]))} mg ต้องชั่งตัวยาอย่างน้อยกี่ mg ก่อนเจือจาง`,`(100 × ${sr2}) ÷ ${e2}`,M2,{dp:1,unit:'mg'},
      [`ตัวยาที่ชั่งต้องไม่น้อยกว่าปริมาณน้อยสุดของเครื่องชั่ง`,`(100 × ${sr2}) ÷ ${e2} = <b>${fm(M2)} mg</b>`],[sr2*e2,M2/2,M2*2],1,{sub:'k'+sr2+e2}); },

  fac(lv){ const w=alqW();
    if(lv==='easy') return Q3('fac',lv,`ปริมาณน้อยที่สุดที่ชั่งได้คือ ${fm(w.M)} mg ต้องการยา ${fm(w.d)} mg ต้องใช้ factor อย่างน้อยเท่าไร (จำนวนเต็ม)`,`${fm(w.M)} ÷ ${fm(w.d)} → ปัดขึ้น`,w.fmin,{dp:0},
      ['factor ≥ ปริมาณน้อยสุด ÷ ยาที่ต้องการ (หารไม่ลงตัวให้ปัดขึ้น)',`${fm(w.M)} ÷ ${fm(w.d)} = ${fm(w.M/w.d,2)} จึงใช้ factor อย่างน้อย <b>${w.fmin}</b>`],[Math.floor(w.M/w.d),w.fmin+1,w.d*w.M/100,w.fmin*2],0,{sub:'e'+w.M+w.d});
    if(lv==='mid'){ if(Math.random()<.5) return Q3('fac',lv,`${alqStem(w)} ต้องใช้ factor อย่างน้อยเท่าไร`,`(100 × ${w.sr}) ÷ ${w.er} ÷ ${fm(w.d)}`,w.fmin,{dp:0},
        [`ปริมาณน้อยสุด = (100 × ${w.sr}) ÷ ${w.er} = ${fm(w.M)} mg`,`factor ≥ ${fm(w.M)} ÷ ${fm(w.d)} = ${fm(w.M/w.d,2)} → <b>${w.fmin}</b>`],[Math.floor(w.M/w.d),w.fmin+1,w.M,w.fmin*w.er],0,{sub:'m'+w.sr+w.er+w.d});
      return Q3('fac',lv,`${alqStem(w)} เลือก factor ${w.f} ต้องชั่งตัวยากี่ mg`,`${fm(w.d)} mg × ${w.f}`,w.d*w.f,{dp:2,unit:'mg'},
        [`ตัวยาที่ชั่ง = ยาที่ต้องการ × factor`,`${fm(w.d)} × ${w.f} = <b>${fm(w.d*w.f)} mg</b> (ไม่น้อยกว่า ${fm(w.M)} mg จึงชั่งได้)`],[w.M,w.M*w.f,w.d*w.f/10,w.d+w.f],2,{sub:'n'+w.d+w.f}); }
    const fs=[w.fmin-1,w.fmin,w.fmin+5,Math.max(2,Math.floor(w.fmin/2))].filter((x,i,a)=>x>0&&a.indexOf(x)===i);
    const bad=fs.filter(f=>w.d*f<w.M); if(!bad.length) return GEN3.fac('mid'); const b=pick(bad);
    const opts=[`factor ${b}`,...fs.filter(f=>f!==b&&w.d*f>=w.M).map(f=>`factor ${f}`)].slice(0,4); if(opts.length<3) return GEN3.fac('mid'); const sh=shuf(opts);
    return {t:'fac',lv,stem:`${alqStem(w)} factor ใดใช้ไม่ได้`,big:'',fields:[{kind:'text',show:opts[0],acc:[]}],exp:[`ปริมาณน้อยสุด = (100 × ${w.sr}) ÷ ${w.er} = ${fm(w.M)} mg`,`factor ${b} ได้ตัวยา ${fm(w.d)} × ${b} = ${fm(w.d*b)} mg ซึ่งน้อยกว่า ${fm(w.M)} mg จึง<b>ใช้ไม่ได้</b>`],id:'fac|'+w.d+w.sr+w.er+b,mc:{opts:sh,ans:sh.indexOf(opts[0])},mcOnly:true,plain:true,pg:QT.fac.pg}; },

  dil(lv){ const w=alqW(), drug=w.d*w.f, tot=w.M*w.f, dl=tot-drug;
    if(lv==='easy') return Q3('dil',lv,`ชั่ง aliquot ครั้งละ ${fm(w.M)} mg และเลือก factor ${w.f} สารผสมทั้งหมดต้องมีน้ำหนักกี่ mg`,`${fm(w.M)} mg × ${w.f}`,tot,{dp:1,unit:'mg'},
      ['สารผสมทั้งหมด = aliquot ที่จะชั่ง × factor',`${fm(w.M)} × ${w.f} = <b>${fm(tot)} mg</b>`],[drug,dl,tot/10,w.M+w.f],1,{sub:'e'+w.M+w.f});
    if(lv==='mid') return Q3('dil',lv,`สารผสมทั้งหมด ${fm(tot)} mg มีตัวยาที่ชั่งมา ${fm(drug)} mg ต้องเติม diluent กี่ mg`,`${fm(tot)} − ${fm(drug)}`,dl,{dp:1,unit:'mg'},
      ['diluent = สารผสมทั้งหมด − ตัวยาที่ชั่ง',`${fm(tot)} − ${fm(drug)} = <b>${fm(dl)} mg</b>`],[tot+drug,tot,drug*w.f,dl/w.f],1,{sub:'m'+tot+drug});
    return Q3('dil',lv,`${alqStem(w)} เลือก factor ${w.f} และชั่ง aliquot เท่าปริมาณน้อยสุด ต้องใช้ diluent กี่ mg`,`(100 × ${w.sr} ÷ ${w.er}) × ${w.f} − ${fm(w.d)} × ${w.f}`,dl,{dp:1,unit:'mg'},
      [`ปริมาณน้อยสุด = ${fm(w.M)} mg`,`ตัวยาที่ชั่ง = ${fm(w.d)} × ${w.f} = ${fm(drug)} mg`,`สารผสมทั้งหมด = ${fm(w.M)} × ${w.f} = ${fm(tot)} mg`,`diluent = ${fm(tot)} − ${fm(drug)} = <b>${fm(dl)} mg</b>`],[tot,w.M-w.d,tot+drug,dl/w.f],1,{sub:'h'+w.d+w.f+w.sr+w.er}); },

  alq(lv){ const w=alqW(), drug=w.d*w.f, tot=w.M*w.f, dl=tot-drug;
    if(lv==='easy') return Q3('alq',lv,`สารผสมทั้งหมด ${fm(tot)} mg ใช้ factor ${w.f} ต้องชั่ง aliquot mixture กี่ mg`,`1/${w.f} × ${fm(tot)}`,w.M,{dp:2,unit:'mg'},
      ['น้ำหนัก aliquot = 1/factor × สารผสมทั้งหมด',`${fm(tot)} ÷ ${w.f} = <b>${fm(w.M)} mg</b>`],[tot*w.f,w.d,dl/w.f,tot/10],2,{sub:'e'+tot+w.f});
    if(lv==='mid'){ if(Math.random()<.5) return Q3('alq',lv,`ชั่งตัวยา ${fm(drug)} mg ผสม diluent จนได้สารผสม ${fm(tot)} mg (factor ${w.f}) แล้วชั่งออกมา ${fm(w.M)} mg จะได้ตัวยากี่ mg`,`1/${w.f} × ${fm(drug)}`,w.d,{dp:3,unit:'mg'},
        ['ตรวจคำตอบ: ตัวยาใน aliquot = 1/factor × ตัวยาที่ชั่ง',`${fm(drug)} ÷ ${w.f} = <b>${fm(w.d)} mg</b>`],[drug,w.M-w.d,w.M/w.f,w.d*2],3,{sub:'m'+drug+w.f});
      return Q3('alq',lv,`aliquot ${fm(w.M)} mg ที่ชั่งออกมาจากสารผสม (factor ${w.f}) มีตัวยา ${fm(w.d)} mg ใน aliquot นี้มี diluent กี่ mg`,`${fm(w.M)} − ${fm(w.d)} หรือ 1/${w.f} × ${fm(dl)}`,w.M-w.d,{dp:3,unit:'mg'},
        [`diluent ใน aliquot = 1/${w.f} × ${fm(dl)} = <b>${fm(w.M-w.d)} mg</b>`,`ตรวจ: ${fm(w.d)} + ${fm(w.M-w.d)} = ${fm(w.M)} mg พอดี`],[dl,w.M,w.M+w.d,w.d],3,{sub:'n'+w.M+w.d+w.f}); }
    const g=pick([2,3,4]), aw=w.M*g/ (g===2?1:1), take=w.M*g, got=w.d*g;
    return Q3('alq',lv,`${alqStem(w)} เตรียมด้วย factor ${w.f} ถ้าต้องการยา ${fm(got)} mg (${g} เท่าของขนาดเดิม) ต้องชั่ง aliquot mixture กี่ mg`,`${g} × (1/${w.f} × ${fm(tot)})`,take,{dp:2,unit:'mg'},
      [`สารผสมทั้งหมด = ${fm(w.M)} × ${w.f} = ${fm(tot)} mg มียา ${fm(drug)} mg`,`ยา 1 mg อยู่ในสารผสม ${fm(tot)} ÷ ${fm(drug)} = ${fm(tot/drug,3)} mg`,`ยา ${fm(got)} mg ต้องชั่ง ${fm(got)} × ${fm(tot/drug,3)} = <b>${fm(take)} mg</b>`],[w.M,take/g/g,got*w.f,tot/g],2,{sub:'h'+w.d+w.f+g}); },

  vol(lv){ const w=alqV(), drug=w.v*w.f, tot=w.Vm*w.f, wat=tot-drug;
    if(lv==='easy'){ if(Math.random()<.5) return Q3('vol',lv,`กระบอกตวงขนาด ${w.c} mL ควรตวงปริมาตรไม่ต่ำกว่ากี่ mL`,`20% × ${w.c} mL`,w.Vm,{dp:2,unit:'mL'},
        ['ปริมาตรน้อยสุดที่ตวงได้ = 20% ของขนาดกระบอกตวง',`${w.c} × 20 ÷ 100 = <b>${fm(w.Vm)} mL</b>`],[w.c*.1,w.c*.5,w.c],2,{sub:'c'+w.c});
      return Q3('vol',lv,`${volStem(w)} ต้องใช้ factor อย่างน้อยเท่าไร`,`${fm(w.Vm)} ÷ ${fm(w.v)} → ปัดขึ้น`,w.fmin,{dp:0},
        [`ปริมาตรน้อยสุด = 20% × ${w.c} = ${fm(w.Vm)} mL`,`factor ≥ ${fm(w.Vm)} ÷ ${fm(w.v)} = ${fm(w.Vm/w.v,2)} → <b>${w.fmin}</b>`],[w.fmin+1,Math.max(1,w.fmin-1),w.c/w.v],0,{sub:'f'+w.c+w.v}); }
    if(lv==='mid'){ const k=pick(['drug','tot','wat']);
      if(k==='drug') return Q3('vol',lv,`${volStem(w)} เลือก factor ${w.f} ต้องตวงสารละลายยากี่ mL`,`${fm(w.v)} × ${w.f}`,drug,{dp:2,unit:'mL'},
        ['ตัวยาที่ตวง = ยาที่ต้องการ × factor',`${fm(w.v)} × ${w.f} = <b>${fm(drug)} mL</b>`],[tot,w.Vm,wat,w.v+w.f],2,{sub:'d'+w.v+w.f});
      if(k==='tot') return Q3('vol',lv,`${volStem(w)} เลือก factor ${w.f} และตวง aliquot ${fm(w.Vm)} mL สารผสมทั้งหมดมีกี่ mL`,`${fm(w.Vm)} × ${w.f}`,tot,{dp:2,unit:'mL'},
        ['สารผสมทั้งหมด = aliquot ที่ตวง × factor',`${fm(w.Vm)} × ${w.f} = <b>${fm(tot)} mL</b>`],[drug,wat,w.c*w.f],2,{sub:'t'+w.Vm+w.f});
      return Q3('vol',lv,`${volStem(w)} เลือก factor ${w.f} ต้องใช้น้ำกี่ mL`,`${fm(w.Vm)} × ${w.f} − ${fm(w.v)} × ${w.f}`,wat,{dp:2,unit:'mL'},
        [`สารผสมทั้งหมด = ${fm(w.Vm)} × ${w.f} = ${fm(tot)} mL`,`ตัวยาที่ตวง = ${fm(w.v)} × ${w.f} = ${fm(drug)} mL`,`น้ำ = ${fm(tot)} − ${fm(drug)} = <b>${fm(wat)} mL</b>`],[tot,drug,w.Vm-w.v],2,{sub:'w'+w.v+w.f+w.c}); }
    if(Math.random()<.5) return Q3('vol',lv,`${volStem(w)} เลือก factor ${w.f} ตวง aliquot ออกมา ${fm(w.Vm)} mL จะมีน้ำอยู่กี่ mL`,`${fm(w.Vm)} − ${fm(w.v)} หรือ 1/${w.f} × ${fm(wat)}`,w.Vm-w.v,{dp:3,unit:'mL'},
      [`น้ำทั้งหมด = ${fm(tot)} − ${fm(drug)} = ${fm(wat)} mL`,`น้ำใน aliquot = ${fm(wat)} ÷ ${w.f} = <b>${fm(w.Vm-w.v,3)} mL</b>`,`ตรวจ: ยา ${fm(drug)} ÷ ${w.f} = ${fm(w.v)} mL รวม ${fm(w.Vm)} mL`],[wat,w.v,w.Vm],3,{sub:'a'+w.v+w.f+w.c});
    const n=Math.ceil(wat/w.c-1e-9);
    return Q3('vol',lv,`${volStem(w)} เลือก factor ${w.f} ถ้าใช้กระบอกตวงใบเดิมตวงน้ำ ต้องตวงอย่างน้อยกี่ครั้ง`,`น้ำ ${fm(wat)} mL ÷ กระบอก ${w.c} mL`,n,{dp:0,unit:'ครั้ง'},
      [`น้ำที่ต้องใช้ = ${fm(tot)} − ${fm(drug)} = ${fm(wat)} mL`,`กระบอกจุ ${w.c} mL จึงต้องตวงอย่างน้อย <b>${n} ครั้ง</b> และแต่ละครั้งต้องไม่ต่ำกว่า ${fm(w.Vm)} mL`],[n+1,Math.max(1,n-1)===n?n+2:Math.max(1,n-1),wat],0,{sub:'n'+w.v+w.f+w.c}); },

  con3(lv){ const ids=CON3.map((c,i)=>i).filter(i=>lv==='mix'||CON3[i][3]===lv); return bCon3(pick(ids.length?ids:CON3.map((c,i)=>i))); }
};
Object.assign(GEN,GEN3);

/* ---------- ทฤษฎีบทที่ 3: [คำถาม, ตัวเลือก (ข้อแรกถูก), เหตุผล, ระดับ, หน้าในเล่ม 3] ---------- */
const CON3=[
 ['Aliquot method ใช้แก้ปัญหาใด',['ปริมาณยาน้อยกว่าที่เครื่องชั่งหรือเครื่องตวงวัดได้แม่นยำ','ยาละลายน้ำได้น้อย','ยามีรสขมจนผู้ป่วยไม่ยอมทาน','ยาเสื่อมสภาพเมื่อถูกแสง'],'aliquot ใช้เมื่อยาที่ต้องการน้อยเกินกว่าที่เครื่องมือจะชั่งหรือตวงได้แม่นยำ จึงขยายด้วย factor ผสม diluent แล้วแบ่งส่วน','easy',3],
 ['คำว่า aliquot แปลว่าอะไร',['ส่วนแบ่งที่เท่ากันของสารผสม','สารเจือจาง','ความไวของเครื่องชั่ง','ตัวคูณ'],'aliquot คือส่วนแบ่งที่เท่ากันของสารผสม ทุกส่วนมีสัดส่วนยาเหมือนกันเพราะผสมเป็นเนื้อเดียว','easy',6],
 ['Sensitivity requirement (SR) ของเครื่องชั่งคืออะไร',['ปริมาณน้อยที่สุดที่ทำให้ตัวเลขหรือเข็มของเครื่องชั่งเปลี่ยน','น้ำหนักมากที่สุดที่เครื่องชั่งรับได้','ความผิดพลาดที่ยอมรับได้เป็นเปอร์เซ็นต์','น้ำหนักของภาชนะที่ใช้ชั่ง'],'SR คือความไวของเครื่องชั่ง ปริมาณน้อยที่สุดที่ทำให้ตัวเลขหรือเข็มเปลี่ยน','easy',6],
 ['สูตรหาปริมาณน้อยที่สุดที่ชั่งได้แม่นยำคือข้อใด',['(100% × SR) ÷ acceptable error','SR × acceptable error ÷ 100%','acceptable error ÷ SR','100% ÷ (SR × acceptable error)'],'smallest quantity = (100% × SR) ÷ acceptable error เช่น (100 × 6) ÷ 5 = 120 mg','easy',7],
 ['Aliquot method ในการชั่งสารมักใช้กับยาแบบใด',['ยาความแรงสูง (potent drug) ที่ใช้ปริมาณน้อย','ยาที่ใช้ปริมาณมากเป็นกรัม','ยาน้ำเชื่อมทุกชนิด','ยาภายนอกที่ใช้ทาผิว'],'potent drug ใช้ปริมาณน้อย ต้องเตรียมอย่างระมัดระวัง','easy',4],
 ['เหตุใดการเตรียม potent drug ต้องระมัดระวังเป็นพิเศษ',['ให้มากเกินไปอาจเป็นพิษ ให้น้อยเกินไปอาจไม่ได้ผลการรักษา','เพราะยาราคาแพงมาก','เพราะยาละลายน้ำไม่ได้','เพราะต้องใช้เครื่องชั่งที่ใหญ่ที่สุด'],'ยาความแรงสูงมีช่วงการรักษาแคบ มากไปเป็นพิษ น้อยไปไม่ได้ผล','easy',4],
 ['ลำดับ 5 ขั้นตอนของ aliquot ข้อใดถูกต้อง',['หาค่าน้อยสุด → เลือก factor → หา diluent → ผสม → ชั่ง aliquot','เลือก factor → หาค่าน้อยสุด → ผสม → หา diluent → ชั่ง aliquot','หา diluent → หาค่าน้อยสุด → เลือก factor → ชั่ง aliquot → ผสม','ผสม → หาค่าน้อยสุด → เลือก factor → หา diluent → ชั่ง aliquot'],'จำว่า น้อยสุด ไป factor ไป diluent ไป ผสม ไป ชั่ง aliquot','easy',6],
 ['ขั้นตอนที่ 1 ของ aliquot method คืออะไร',['คำนวณปริมาณน้อยที่สุดที่ชั่งหรือตวงได้แม่นยำ','เลือก factor','หาปริมาณ diluent','ชั่ง aliquot mixture'],'ขั้นที่ 1 หาปริมาณน้อยที่สุดก่อน','easy',6],
 ['ขั้นตอนที่ 2 ของ aliquot method คืออะไร',['พิจารณาเลือก factor','ผสมให้เป็นเนื้อเดียวกัน','หาปริมาณ diluent','คำนวณปริมาณน้อยที่สุด'],'ขั้นที่ 2 เลือก factor เพื่อหาปริมาณตัวยาที่ชั่งได้','easy',6],
 ['ขั้นตอนที่ 3 ของ aliquot method คืออะไร',['หาปริมาณ diluent','ชั่ง aliquot mixture','เลือก factor','ผสมให้เป็นเนื้อเดียวกัน'],'ขั้นที่ 3 หาปริมาณสารเจือจาง','easy',6],
 ['ขั้นตอนที่ 4 ของ aliquot method คืออะไร',['ผสมตัวยาและ diluent ให้เป็นเนื้อเดียวกัน','ชั่ง aliquot mixture','หาปริมาณ diluent','คำนวณปริมาณน้อยที่สุด'],'ขั้นที่ 4 ผสมให้เข้ากันเป็นเนื้อเดียว','easy',6],
 ['ขั้นตอนที่ 5 ของ aliquot method คืออะไร',['ชั่งหรือตวง aliquot mixture ให้ได้ตัวยาตามต้องการ','เลือก factor','หาปริมาณ diluent','ผสมให้เป็นเนื้อเดียวกัน'],'ขั้นสุดท้ายแบ่ง aliquot ออกมา ซึ่งมีตัวยาเท่าที่ต้องการ','easy',6],
 ['การเลือก factor ต้องเป็นไปตามข้อใด',['ยาที่ต้องการ × factor ต้องไม่น้อยกว่าปริมาณน้อยสุดที่ชั่งได้','factor ต้องเท่ากับค่า SR เสมอ','factor ต้องน้อยกว่า 10','ยาที่ต้องการ ÷ factor ต้องมากกว่า SR'],'ตัวยาที่ชั่ง = ยาที่ต้องการ × factor ต้องมากกว่าหรือเท่ากับปริมาณน้อยสุด','easy',7],
 ['ถ้าเลือก factor มากขึ้นจะเกิดผลอย่างไร',['ปริมาณยาที่ชั่งมากขึ้น ความแม่นยำมากขึ้น','ปริมาณยาที่ชั่งน้อยลง ความแม่นยำลดลง','aliquot ที่ชั่งสุดท้ายมียาเพิ่มขึ้น','ต้องเปลี่ยนเครื่องชั่ง'],'factor ยิ่งมาก ปริมาณยาที่ชั่งยิ่งมาก ความผิดพลาดยิ่งน้อย','mid',7],
 ['Diluent ใน aliquot method คืออะไร',['สารเจือจางที่ผสมกับตัวยาเพื่อเพิ่มปริมาณ','ตัวยาสำคัญ','ภาชนะที่ใช้ชั่ง','ค่าความไวของเครื่องชั่ง'],'diluent คือสารเจือจาง เช่น lactose สำหรับผง หรือน้ำสำหรับของเหลว','easy',8],
 ['Diluent ที่ใช้กับผงยาตัวอย่างคือข้อใด',['Lactose','น้ำ','แอลกอฮอล์','น้ำมันพืช'],'ผงเจือจางที่ใช้บ่อยคือ lactose','easy',19],
 ['ในตัวอย่างการตวงสารละลายยา B สารเจือจางคืออะไร',['น้ำ','Lactose','Starch','Glycerin'],'โจทย์การตวงสารละลายยา B ใช้น้ำเป็นสารเจือจาง','easy',15],
 ['สารผสมทั้งหมด (total mixture) คำนวณอย่างไร',['aliquot ที่จะชั่ง × factor','ยาที่ต้องการ × factor','diluent − ตัวยา','SR × factor'],'สารผสมทั้งหมด = aliquot × factor เช่น 120 × 25 = 3,000 mg','mid',8],
 ['ปริมาณ diluent คำนวณอย่างไร',['สารผสมทั้งหมด − ตัวยาที่ชั่ง','สารผสมทั้งหมด + ตัวยาที่ชั่ง','ตัวยาที่ชั่ง × factor','aliquot ÷ factor'],'diluent = สารผสมทั้งหมด − ตัวยาที่ชั่ง','mid',8],
 ['น้ำหนัก aliquot mixture ที่ต้องชั่งคำนวณอย่างไร',['1/factor × สารผสมทั้งหมด','factor × สารผสมทั้งหมด','สารผสมทั้งหมด − diluent','SR ÷ factor'],'ชั่ง aliquot = 1/factor × สารผสมทั้งหมด','mid',10],
 ['การตรวจคำตอบหลังชั่ง aliquot ทำอย่างไร',['1/factor × ตัวยาที่ชั่ง ต้องเท่ากับยาที่ต้องการ','factor × aliquot ต้องเท่ากับ SR','diluent ต้องเท่ากับตัวยาเสมอ','aliquot ต้องมากกว่าสารผสมทั้งหมด'],'ตรวจ ตัวยา 1/factor × ตัวยาที่ชั่ง = ยาที่ต้องการ และ diluent 1/factor × diluent ทั้งหมด','mid',10],
 ['เหตุใดขั้นตอนการผสมให้เป็นเนื้อเดียวกันจึงสำคัญมาก',['ถ้าผสมไม่ทั่ว แต่ละส่วนที่แบ่งจะมียาไม่เท่ากัน','เพื่อให้ยาละลายน้ำได้เร็ว','เพื่อลดค่า SR ของเครื่องชั่ง','เพื่อให้ไม่ต้องตรวจคำตอบ'],'aliquot แต่ละส่วนจะมียาเท่ากันก็ต่อเมื่อผสมเป็นเนื้อเดียวกัน','mid',10],
 ['ปริมาตรต่ำสุดที่ควรตวงด้วยกระบอกตวงคือข้อใด',['ไม่น้อยกว่า 20% ของขนาดกระบอกตวง','ไม่น้อยกว่า 10% ของขนาดกระบอกตวง','ไม่น้อยกว่า 50% ของขนาดกระบอกตวง','ตวงได้ทุกปริมาตรที่มีขีดบอก'],'ปริมาตรที่ตวงควรไม่น้อยกว่า 20% ของขนาดกระบอก','easy',14],
 ['กระบอกตวงขนาด 10 mL ไม่ควรตวงปริมาตรต่ำกว่ากี่ mL',['2 mL','1 mL','5 mL','0.5 mL'],'20% ของ 10 mL = 2 mL','easy',14],
 ['กระบอกตวงขนาด 100 mL ควรตวงไม่ต่ำกว่ากี่ mL',['20 mL','10 mL','50 mL','2 mL'],'20% ของ 100 mL = 20 mL','easy',16],
 ['เครื่องมือวัดปริมาตรที่นิยมใช้ในการตวงสารด้วยวิธี aliquot คือข้อใด',['กระบอกตวง (cylinder)','เครื่องชั่งไฟฟ้า','ช้อนชา','หลอดทดลอง'],'การตวงสารนิยมใช้กระบอกตวง มีหลายขนาด เช่น 5, 10, 25 mL','easy',14],
 ['ถ้าต้องใช้น้ำ 18 mL แต่กระบอกตวงจุ 10 mL ควรทำอย่างไร',['ตวงหลายครั้ง เช่น 10 mL กับ 8 mL โดยแต่ละครั้งไม่ต่ำกว่า 20% ของกระบอก','ตวง 10 mL ครั้งเดียวพอ','เปลี่ยนไปใช้ช้อนโต๊ะ','ลด factor ลงจนน้ำไม่เกิน 10 mL'],'น้ำเกินขนาดกระบอกให้ตวงหลายครั้ง แต่ละครั้งต้องไม่ต่ำกว่า 20%','mid',19],
 ['การตวงสารด้วยวิธี aliquot ใช้หลักการแบบใด',['หลักการเดียวกับการชั่งสาร','หลักการกลับกันกับการชั่งสาร','ไม่ต้องเลือก factor','ไม่ต้องใช้สารเจือจาง'],'ใช้ 5 ขั้นตอนเดียวกับการชั่งสาร ต่างกันที่ค่าน้อยสุดคิดจาก 20% ของกระบอก','easy',14],
 ['เครื่องชั่ง SR 6 mg error 5% ต้องชั่งอย่างน้อยกี่กรัม',['0.12 g','1.2 g','0.012 g','0.30 g'],'(100 × 6) ÷ 5 = 120 mg = 0.12 g','mid',7],
 ['ตัวอย่างยา 5 mg เลือก factor 24 ต้องชั่งตัวยากี่ mg',['120 mg','24 mg','125 mg','2,880 mg'],'5 × 24 = 120 mg เท่ากับปริมาณน้อยสุดพอดี','easy',7],
 ['ตัวอย่างยา 5 mg เลือก factor 25 ต้องใช้ diluent กี่ mg',['2,875 mg','3,000 mg','125 mg','2,760 mg'],'สารผสม 120 × 25 = 3,000 mg ลบตัวยา 125 mg ได้ diluent 2,875 mg','mid',9],
 ['ตัวอย่างยา 5 mg เลือก factor 30 ความผิดพลาดจากการชั่งตัวยาเหลือกี่เปอร์เซ็นต์',['4%','5%','6%','3%'],'ชั่งตัวยา 150 mg ความผิดพลาด 6 ÷ 150 = 4% น้อยกว่า 5%','hard',7],
 ['ตัวอย่างยา 5 mg ไม่ว่าเลือก factor 24, 25 หรือ 30 สิ่งใดเท่ากันทุกแบบ',['aliquot ที่ชั่งสุดท้าย 120 mg มียา 5 mg','ปริมาณ diluent ที่ใช้','ปริมาณตัวยาที่ชั่งตอนแรก','สารผสมทั้งหมด'],'ต่างกันแค่ตัวยาและ diluent ที่ใช้ตอนแรก แต่ aliquot สุดท้ายคือ 120 mg มียา 5 mg เท่ากัน','hard',11],
 ['ใน aliquot 120 mg ของตัวอย่างยา 5 mg มี diluent กี่ mg',['115 mg','120 mg','5 mg','125 mg'],'120 − 5 = 115 mg หรือ 1/24 × 2,760 = 115 mg','mid',10],
 ['สูตรลัดในการเลือก factor คือข้อใด',['factor ≥ ปริมาณน้อยสุด ÷ ยาที่ต้องการ แล้วปัดขึ้นเป็นจำนวนเต็ม','factor = ยาที่ต้องการ ÷ SR','factor = SR × error','factor ≤ ยาที่ต้องการ ÷ ปริมาณน้อยสุด'],'เช่น 120 ÷ 5 = 24 และ 2 ÷ 0.5 = 4 ถ้าไม่ลงตัวให้ปัดขึ้น','mid',19],
 ['ยา 0.5 mg คิดเป็นกี่กรัม และชั่งตรงได้หรือไม่',['0.0005 g ชั่งตรงไม่ได้ ต้องใช้ aliquot','0.005 g ชั่งตรงได้','0.05 g ชั่งตรงได้','0.0005 g ชั่งตรงได้'],'0.5 ÷ 1,000 = 0.0005 g น้อยกว่าที่เครื่องชั่งอ่านได้แม่นยำ','easy',4],
 ['mg ย่อมาจากอะไร',['milligram เท่ากับ 1/1000 g','microgram เท่ากับ 1/1000 g','milligram เท่ากับ 1/100 g','megagram เท่ากับ 1,000 g'],'mg = milligram = 1/1000 g','easy',4],
 ['ตัวอย่างการตวงยา B 0.5 mL ด้วยกระบอก 10 mL เลือก factor 4 ต้องใช้น้ำกี่ mL',['6 mL','8 mL','2 mL','1.5 mL'],'สารผสม 2 × 4 = 8 mL ตัวยา 0.5 × 4 = 2 mL น้ำ = 6 mL','mid',16],
 ['ตัวอย่างการตวงยา B 0.5 mL ตวง aliquot 2 mL จะมีน้ำอยู่กี่ mL',['1.5 mL','0.5 mL','2 mL','6 mL'],'1/4 × 6 = 1.5 mL และยา 1/4 × 2 = 0.5 mL','mid',18],
 ['ข้อใดเป็นเหตุผลที่ต้องใช้ aliquot method',['ให้มีปริมาณสารเพียงพอที่จะชั่งหรือตวงได้ และลดความผิดพลาด','เพื่อให้ยาออกฤทธิ์นานขึ้น','เพื่อเพิ่มความแรงของยา','เพื่อลดจำนวนครั้งที่ผู้ป่วยต้องทานยา'],'aliquot ทำให้ปริมาณพอชั่งได้และค่าที่คำนวณได้ลงตัว ลดความผิดพลาด','easy',3],
 ['Acceptable error หมายถึงอะไร',['ความผิดพลาดที่ยอมรับได้จากการชั่งหรือตวง (เป็น %)','ค่า SR ของเครื่องชั่ง','น้ำหนักของ diluent','จำนวนครั้งที่ชั่งได้'],'acceptable error เช่น ไม่เกิน 5% ใช้ในสูตรหาปริมาณน้อยสุด','easy',6],
 ['กรณีใดไม่จำเป็นต้องใช้ aliquot method',['ยาที่ต้องการมากกว่าหรือเท่ากับปริมาณน้อยสุดที่ชั่งได้','ยาที่ต้องการน้อยกว่า SR','ยาที่ต้องการน้อยกว่าปริมาณน้อยสุดที่ชั่งได้','ยาความแรงสูงที่ใช้ระดับไมโครกรัม'],'ถ้ายาที่ต้องการไม่น้อยกว่าค่าน้อยสุด ชั่งตรงได้เลย','mid',6],
 ['ถ้าเลือก factor น้อยกว่าที่คำนวณได้จะเกิดอะไรขึ้น',['ตัวยาที่ชั่งน้อยกว่าปริมาณน้อยสุด ความผิดพลาดเกินที่ยอมรับได้','aliquot สุดท้ายมียามากเกินไป','diluent ติดลบเสมอ','ไม่มีผลใด ๆ'],'factor ต้องทำให้ยาที่ชั่งไม่น้อยกว่าค่าน้อยสุด ไม่เช่นนั้นการชั่งผิดพลาดเกิน','hard',7],
 ['ความผิดพลาดจากการชั่งเมื่อเลือก factor แล้วคำนวณอย่างไร',['SR ÷ ปริมาณตัวยาที่ชั่ง × 100','ปริมาณตัวยาที่ชั่ง ÷ SR','factor × SR','SR × error ÷ 100'],'เช่น 6 ÷ 150 × 100 = 4%','hard',7],
 ['ตัวอย่างการตวงยา B 0.5 mL ด้วยกระบอก 10 mL ต้องใช้ factor เท่าไร',['4','2','5','20'],'ปริมาตรน้อยสุด 2 mL ÷ 0.5 mL = 4','easy',16],
 ['ตัวอย่างการตวงยา B 0.5 mL เลือก factor 4 สารผสมทั้งหมดมีกี่ mL',['8 mL','2 mL','6 mL','10 mL'],'aliquot 2 mL × factor 4 = 8 mL','mid',16],
 ['ตัวอย่างยา 5 mg factor 24 สารผสมทั้งหมดหนักกี่ mg',['2,880 mg','3,000 mg','3,600 mg','2,760 mg'],'120 × 24 = 2,880 mg','mid',9],
 ['ตัวอย่างยา 5 mg factor 30 ต้องใช้ diluent กี่ mg',['3,450 mg','3,600 mg','150 mg','2,875 mg'],'สารผสม 120 × 30 = 3,600 mg ลบตัวยา 150 mg ได้ 3,450 mg','mid',9],
 ['เครื่องชั่ง SR 4 mg error ไม่เกิน 5% ปริมาณน้อยสุดที่ชั่งได้คือเท่าไร',['80 mg','20 mg','100 mg','40 mg'],'(100 × 4) ÷ 5 = 80 mg','easy',7],
 ['เครื่องชั่ง SR 2 mg error ไม่เกิน 5% ปริมาณน้อยสุดที่ชั่งได้คือเท่าไร',['40 mg','10 mg','20 mg','100 mg'],'(100 × 2) ÷ 5 = 40 mg','easy',7],
 ['เครื่องชั่ง SR 10 mg error ไม่เกิน 5% ปริมาณน้อยสุดที่ชั่งได้คือเท่าไร',['200 mg','50 mg','500 mg','100 mg'],'(100 × 10) ÷ 5 = 200 mg','easy',7],
 ['เครื่องชั่ง SR 6 mg error ไม่เกิน 4% ปริมาณน้อยสุดที่ชั่งได้คือเท่าไร',['150 mg','24 mg','120 mg','240 mg'],'(100 × 6) ÷ 4 = 150 mg','easy',7],
 ['เครื่องชั่ง SR 5 mg error ไม่เกิน 2% ปริมาณน้อยสุดที่ชั่งได้คือเท่าไร',['250 mg','10 mg','100 mg','500 mg'],'(100 × 5) ÷ 2 = 250 mg','easy',7],
 ['ถ้า acceptable error ลดลง (ต้องการความแม่นยำมากขึ้น) ปริมาณน้อยสุดที่ชั่งได้จะเป็นอย่างไร',['มากขึ้น','น้อยลง','เท่าเดิม','เท่ากับ SR'],'error อยู่ในตัวหาร ยิ่ง error น้อย ค่าน้อยสุดยิ่งมาก','mid',7],
 ['ถ้าเครื่องชั่งมี SR มากขึ้น ปริมาณน้อยสุดที่ชั่งได้จะเป็นอย่างไร',['มากขึ้น','น้อยลง','เท่าเดิม','เป็นศูนย์'],'SR อยู่ในตัวตั้ง ยิ่ง SR มาก ค่าน้อยสุดยิ่งมาก','mid',7],
 ['ปริมาณน้อยสุด 120 mg ต้องการยา 3 mg ต้องใช้ factor อย่างน้อยเท่าไร',['40','36','24','360'],'120 ÷ 3 = 40','easy',19],
 ['ปริมาณน้อยสุด 120 mg ต้องการยา 7 mg ต้องใช้ factor อย่างน้อยเท่าไร',['18','17','17.14','20'],'120 ÷ 7 = 17.14 ปัดขึ้นเป็น 18 เพราะ 17 ได้ยาแค่ 119 mg','mid',19],
 ['ปริมาณน้อยสุด 80 mg ต้องการยา 6 mg ต้องใช้ factor อย่างน้อยเท่าไร',['14','13','13.3','12'],'80 ÷ 6 = 13.3 ปัดขึ้นเป็น 14 (13 ได้แค่ 78 mg)','mid',19],
 ['เหตุใดเมื่อ ค่าน้อยสุด ÷ ยาที่ต้องการ หารไม่ลงตัว ต้องปัด factor ขึ้น ไม่ปัดลง',['ปัดลงจะได้ตัวยาที่ชั่งน้อยกว่าค่าน้อยสุด','ปัดลงจะทำให้ diluent ติดลบ','ปัดขึ้นทำให้ aliquot มียามากขึ้น','ปัดขึ้นช่วยลดค่า SR'],'factor ต้องทำให้ ยา × factor ไม่น้อยกว่าค่าน้อยสุด ปัดลงจะไม่ถึง','hard',19],
 ['ยา 3 mg factor 40 aliquot 120 mg สารผสมทั้งหมดหนักเท่าไร',['4,800 mg','4,680 mg','120 mg','480 mg'],'120 × 40 = 4,800 mg','mid',8],
 ['ยา 3 mg factor 40 aliquot 120 mg ต้องใช้ diluent เท่าไร',['4,680 mg','4,800 mg','117 mg','4,920 mg'],'4,800 − 120 = 4,680 mg','mid',8],
 ['ยา 3 mg factor 40 ใน aliquot 120 mg มี diluent เท่าไร',['117 mg','3 mg','120 mg','4,680 mg'],'1/40 × 4,680 = 117 mg หรือ 120 − 3','mid',10],
 ['ใน aliquot หนึ่งส่วน ตัวยา + diluent ต้องเท่ากับเท่าไร',['น้ำหนัก aliquot ที่ชั่ง','สารผสมทั้งหมด','ค่า SR','factor'],'เช่น 5 + 115 = 120 mg เท่ากับ aliquot ที่ชั่ง','mid',10],
 ['ตัวยาทั้งหมดในสารผสม เทียบกับยาใน aliquot เป็นกี่เท่า',['เท่ากับ factor','เท่ากับ SR','เท่ากับ error','เท่ากันเสมอ'],'ตัวยาที่ชั่ง = ยาที่ต้องการ × factor จึงมากกว่ายาใน aliquot เท่ากับ factor','mid',9],
 ['สารผสมทั้งหมด หารด้วย factor จะได้ค่าใด',['น้ำหนัก aliquot ที่ต้องชั่ง','ปริมาณ diluent ทั้งหมด','ยาที่ต้องการ','ค่า SR'],'aliquot = สารผสมทั้งหมด ÷ factor','easy',10],
 ['ตัวอย่างยา 5 mg factor 25 ตัวยาที่ชั่งตอนแรกมีน้ำหนักเท่าไร',['125 mg','120 mg','25 mg','3,000 mg'],'5 × 25 = 125 mg','easy',7],
 ['ตัวอย่างยา 5 mg factor 30 ใน aliquot 120 mg มี diluent เท่าไร',['115 mg','150 mg','5 mg','3,450 mg'],'1/30 × 3,450 = 115 mg','mid',10],
 ['ตัวอย่างยา 5 mg ใช้ factor 24 ความผิดพลาดจากการชั่งตัวยาเป็นเท่าไร',['5%','4%','6%','24%'],'6 ÷ 120 × 100 = 5% เท่ากับที่ยอมรับได้พอดี','hard',7],
 ['ตัวอย่างยา 5 mg ใช้ factor 25 ความผิดพลาดจากการชั่งตัวยาเป็นเท่าไร',['4.8%','5%','4%','6%'],'6 ÷ 125 × 100 = 4.8%','hard',7],
 ['ข้อใดคือข้อเสียของการเลือก factor ใหญ่เกินจำเป็น',['ต้องใช้ตัวยาและ diluent มากขึ้น สิ้นเปลือง','ความแม่นยำลดลง','aliquot มียาเกินขนาด','ชั่งไม่ได้เลย'],'factor ใหญ่ แม่นยำขึ้นแต่ใช้สารมากขึ้นตามไปด้วย','hard',7],
 ['หน่วย mcg หรือ µg เท่ากับเท่าไร',['1/1000 mg','1/100 mg','1,000 mg','1/10 mg'],'1 mg = 1,000 mcg','easy',4],
 ['ยา 500 mcg เท่ากับกี่ mg',['0.5 mg','5 mg','50 mg','0.05 mg'],'500 ÷ 1,000 = 0.5 mg','easy',4],
 ['เครื่องชั่ง SR 6 mg ชั่งยา 60 mg จะมีความผิดพลาดกี่เปอร์เซ็นต์',['10%','5%','6%','1%'],'6 ÷ 60 × 100 = 10% เกินที่ยอมรับได้ 5%','mid',7],
 ['เครื่องชั่ง SR 6 mg ชั่งยา 300 mg จะมีความผิดพลาดกี่เปอร์เซ็นต์',['2%','5%','0.2%','20%'],'6 ÷ 300 × 100 = 2%','mid',7],
 ['ตัวอย่างยา B 0.5 mL factor 4 ต้องตวงสารละลายยา B เท่าไร',['2 mL','0.5 mL','8 mL','4 mL'],'0.5 × 4 = 2 mL','easy',16],
 ['ตัวอย่างยา B 0.5 mL factor 4 ต้องตวง aliquot mixture เท่าไร',['2 mL','8 mL','0.5 mL','6 mL'],'1/4 × 8 = 2 mL','mid',18],
 ['ตวงยา B 0.2 mL ด้วยกระบอก 10 mL ต้องใช้ factor อย่างน้อยเท่าไร',['10','4','5','20'],'ปริมาตรน้อยสุด 2 mL ÷ 0.2 mL = 10','easy',16],
 ['ตวงยา B 0.2 mL factor 10 ต้องใช้น้ำเท่าไร',['18 mL','20 mL','2 mL','1.8 mL'],'สารผสม 2 × 10 = 20 mL ลบตัวยา 2 mL = 18 mL','mid',16],
 ['ตวงยา B 0.2 mL factor 10 ใน aliquot 2 mL มีน้ำเท่าไร',['1.8 mL','0.2 mL','18 mL','2 mL'],'1/10 × 18 = 1.8 mL','mid',18],
 ['กระบอกตวงขนาด 25 mL ควรตวงไม่ต่ำกว่ากี่ mL',['5 mL','2.5 mL','12.5 mL','10 mL'],'20% ของ 25 = 5 mL','easy',14],
 ['กระบอกตวงขนาด 5 mL ควรตวงไม่ต่ำกว่ากี่ mL',['1 mL','0.5 mL','2.5 mL','0.2 mL'],'20% ของ 5 = 1 mL','easy',14],
 ['กระบอกตวงขนาด 50 mL ควรตวงไม่ต่ำกว่ากี่ mL',['10 mL','5 mL','25 mL','20 mL'],'20% ของ 50 = 10 mL','easy',14],
 ['ต้องการตวงยา 0.5 mL ควรเลือกกระบอกตวงขนาดใดเพื่อให้ใช้ factor น้อยที่สุด',['5 mL','10 mL','25 mL','100 mL'],'กระบอก 5 mL ตวงได้ต่ำสุด 1 mL ใช้ factor 2 ซึ่งน้อยที่สุด','hard',14],
 ['การชั่งกับการตวงด้วยวิธี aliquot ต่างกันที่ขั้นตอนใดมากที่สุด',['วิธีหาปริมาณน้อยสุดที่วัดได้','จำนวนขั้นตอน','การใช้ factor','การตรวจคำตอบ'],'การชั่งใช้ (100 × SR) ÷ error การตวงใช้ 20% ของกระบอกตวง ขั้นอื่นเหมือนกัน','mid',17],
 ['ในการตวงสารด้วยวิธี aliquot ข้อใดคือ diluent',['น้ำหรือตัวทำละลายที่ใช้เจือจาง','กระบอกตวง','สารละลายยา','aliquot mixture'],'การตวงใช้ของเหลว เช่น น้ำ เป็นสารเจือจาง','easy',15],
 ['ข้อใดไม่ใช่ diluent ที่เหมาะกับการชั่งผงยาด้วยวิธี aliquot',['น้ำ','Lactose','Starch','น้ำตาลผง'],'ผงยาต้องเจือจางด้วยผงที่ไม่มีฤทธิ์ เช่น lactose น้ำใช้กับการตวงของเหลว','mid',8]
];
function bCon3(i){ const [st,opts,why,lv,pg]=CON3[i]; const sh=shuf(opts);
  return {t:'con3',lv,stem:st,big:'',fields:[{kind:'text',show:opts[0],acc:[]}],exp:[why],id:'con3|'+i,mc:{opts:sh,ans:sh.indexOf(opts[0])},mcOnly:true,plain:true,pg:C3P(pg)}; }

/* ---------- แบบฝึกหัด aliquot (ไฟล์แบบฝึกหัด 2 ข้อ แยกเป็นขั้น) ---------- */
function set3Sheet(){ const S=no=>({src:'แบบฝึกหัด aliquot',no:'ข้อ '+no});
  const A='แพทย์สั่งยาผง 3 mg ต่อครั้ง เครื่องชั่ง SR 6 mg error ไม่เกิน 5%', B='ตวงสารละลายยา B 0.2 mL ด้วยกระบอกตวง 10 mL (น้ำเป็นสารเจือจาง)';
  return [
  Q3('sr','easy',A+' ต้องชั่งสารอย่างน้อยกี่ mg','(100% × 6) ÷ 5%',120,{dp:1,unit:'mg'},['(100 × 6) ÷ 5 = <b>120 mg</b>'],[30,600,12],1,{sub:'s1a',...S('1.1')}),
  Q3('fac','easy',A+' ต้องใช้ factor อย่างน้อยเท่าไร','120 ÷ 3',40,{dp:0},['factor ≥ 120 ÷ 3 = <b>40</b>'],[24,30,360],0,{sub:'s1b',...S('1.2')}),
  Q3('fac','mid',A+' เลือก factor 40 ต้องชั่งตัวยากี่ mg','3 mg × 40',120,{dp:1,unit:'mg'},['3 × 40 = <b>120 mg</b>'],[43,4800,40],1,{sub:'s1c',...S('1.3')}),
  Q3('dil','mid',A+' เลือก factor 40 สารผสมทั้งหมดหนักกี่ mg','120 mg × 40',4800,{dp:0,unit:'mg'},['สารผสมทั้งหมด = 120 × 40 = <b>4,800 mg</b>'],[4680,120,480],0,{sub:'s1d',...S('1.4')}),
  Q3('dil','mid',A+' เลือก factor 40 ต้องใช้ diluent กี่ mg','4,800 − 120',4680,{dp:0,unit:'mg'},['diluent = 4,800 − 120 = <b>4,680 mg</b>'],[4800,4920,117],0,{sub:'s1e',...S('1.5')}),
  Q3('alq','easy',A+' เลือก factor 40 ต้องชั่ง aliquot mixture กี่ mg','1/40 × 4,800',120,{dp:1,unit:'mg'},['1/40 × 4,800 = <b>120 mg</b> ซึ่งมียา 3 mg'],[3,4800,117],1,{sub:'s1f',...S('1.6')}),
  Q3('alq','mid',A+' เลือก factor 40 ใน aliquot ที่ชั่งมามี diluent กี่ mg','1/40 × 4,680',117,{dp:1,unit:'mg'},['1/40 × 4,680 = <b>117 mg</b>','ตรวจ: ยา 1/40 × 120 = 3 mg รวม 120 mg'],[120,3,4680],1,{sub:'s1g',...S('1.7')}),
  Q3('vol','easy',B+' ควรตวงปริมาตรไม่ต่ำกว่ากี่ mL','20% × 10 mL',2,{dp:2,unit:'mL'},['20% ของ 10 mL = <b>2 mL</b>'],[1,5,0.2],2,{sub:'s2a',...S('2.1')}),
  Q3('vol','easy',B+' ต้องใช้ factor อย่างน้อยเท่าไร','2 ÷ 0.2',10,{dp:0},['factor ≥ 2 ÷ 0.2 = <b>10</b>'],[4,5,20],0,{sub:'s2b',...S('2.2')}),
  Q3('vol','mid',B+' เลือก factor 10 ต้องตวงสารละลายยา B กี่ mL','0.2 × 10',2,{dp:2,unit:'mL'},['0.2 × 10 = <b>2 mL</b>'],[20,0.2,18],2,{sub:'s2c',...S('2.3')}),
  Q3('vol','mid',B+' เลือก factor 10 สารผสมทั้งหมดมีกี่ mL','2 × 10',20,{dp:2,unit:'mL'},['2 × 10 = <b>20 mL</b>'],[18,2,10],2,{sub:'s2d',...S('2.4')}),
  Q3('vol','mid',B+' เลือก factor 10 ต้องใช้น้ำกี่ mL','20 − 2',18,{dp:2,unit:'mL'},['น้ำ = 20 − 2 = <b>18 mL</b>','กระบอกจุ 10 mL จึงตวงสองครั้ง เช่น 10 mL กับ 8 mL'],[20,1.8,8],2,{sub:'s2e',...S('2.5')}),
  Q3('vol','easy',B+' เลือก factor 10 ต้องตวง aliquot mixture กี่ mL','1/10 × 20',2,{dp:2,unit:'mL'},['1/10 × 20 = <b>2 mL</b> ซึ่งมียา B 0.2 mL'],[0.2,20,1.8],2,{sub:'s2f',...S('2.6')}),
  Q3('vol','mid',B+' เลือก factor 10 ใน aliquot ที่ตวงมามีน้ำกี่ mL','1/10 × 18',1.8,{dp:2,unit:'mL'},['1/10 × 18 = <b>1.8 mL</b>','ตรวจ: ยา 1/10 × 2 = 0.2 mL รวม 2 mL'],[18,0.2,2],2,{sub:'s2g',...S('2.7')})
  ]; }

/* ---------- ตัวอย่างในสไลด์ (ยา 5 mg และสารละลาย B 0.5 mL) ---------- */
function set3Slide(){ const S=sl=>({src:'ตัวอย่างในสไลด์',no:'สไลด์ '+sl});
  const A='ยาผง 5 mg เครื่องชั่ง SR 6 mg error ไม่เกิน 5%', B='ตวงสารละลายยา B 0.5 mL ด้วยกระบอกตวง 10 mL (น้ำเป็นสารเจือจาง)';
  return [
  Q3('sr','easy','ยา 0.5 mg เท่ากับกี่กรัม','0.5 mg ÷ 1,000',0.0005,{dp:4,unit:'g'},['0.5 ÷ 1,000 = <b>0.0005 g</b> น้อยเกินกว่าจะชั่งตรงได้'],[0.005,0.05,500],4,{sub:'l0',...S(9)}),
  Q3('sr','easy',A+' ต้องชั่งอย่างน้อยกี่ mg','(100 × 6) ÷ 5',120,{dp:1,unit:'mg'},['(100 × 6) ÷ 5 = <b>120 mg</b>'],[30,600,24],1,{sub:'l1',...S(13)}),
  Q3('sr','easy',A+' ปริมาณน้อยสุดคิดเป็นกี่กรัม','120 mg ÷ 1,000',0.12,{dp:3,unit:'g'},['120 ÷ 1,000 = <b>0.12 g</b>'],[1.2,0.012,120],3,{sub:'l2',...S(14)}),
  Q3('fac','easy',A+' ถ้าเลือก factor 24 ต้องชั่งตัวยากี่ mg','5 × 24',120,{dp:1,unit:'mg'},['5 × 24 = <b>120 mg</b> เท่ากับค่าน้อยสุดพอดี'],[125,2880,29],1,{sub:'l3',...S(16)}),
  Q3('fac','easy',A+' ถ้าเลือก factor 25 ต้องชั่งตัวยากี่ mg','5 × 25',125,{dp:1,unit:'mg'},['5 × 25 = <b>125 mg</b>'],[120,3000,30],1,{sub:'l4',...S(16)}),
  Q3('fac','easy',A+' ถ้าเลือก factor 30 ต้องชั่งตัวยากี่ mg','5 × 30',150,{dp:1,unit:'mg'},['5 × 30 = <b>150 mg</b>'],[120,3600,35],1,{sub:'l5',...S(16)}),
  Q3('sr','hard',A+' เลือก factor 30 ความผิดพลาดจากการชั่งตัวยาเหลือกี่ %','6 ÷ 150 × 100',4,{dp:1,unit:'%'},['6 ÷ 150 × 100 = <b>4%</b> น้อยกว่า 5%'],[5,25,3],1,{sub:'l6',...S(16)}),
  Q3('dil','mid',A+' factor 24 สารผสมทั้งหมดหนักกี่ mg','120 × 24',2880,{dp:0,unit:'mg'},['120 × 24 = <b>2,880 mg</b>'],[2760,3000,120],0,{sub:'l7',...S(18)}),
  Q3('dil','mid',A+' factor 24 ต้องใช้ diluent กี่ mg','2,880 − 120',2760,{dp:0,unit:'mg'},['2,880 − 120 = <b>2,760 mg</b>'],[2880,2875,115],0,{sub:'l8',...S(18)}),
  Q3('dil','mid',A+' factor 25 สารผสมทั้งหมดหนักกี่ mg','120 × 25',3000,{dp:0,unit:'mg'},['120 × 25 = <b>3,000 mg</b>'],[2875,3125,2880],0,{sub:'l9',...S(18)}),
  Q3('dil','mid',A+' factor 25 ต้องใช้ diluent กี่ mg','3,000 − 125',2875,{dp:0,unit:'mg'},['3,000 − 125 = <b>2,875 mg</b>'],[3000,2760,3125],0,{sub:'l10',...S(18)}),
  Q3('dil','mid',A+' factor 30 สารผสมทั้งหมดหนักกี่ mg','120 × 30',3600,{dp:0,unit:'mg'},['120 × 30 = <b>3,600 mg</b>'],[3450,4500,3000],0,{sub:'l11',...S(18)}),
  Q3('dil','mid',A+' factor 30 ต้องใช้ diluent กี่ mg','3,600 − 150',3450,{dp:0,unit:'mg'},['3,600 − 150 = <b>3,450 mg</b>'],[3600,3750,2875],0,{sub:'l12',...S(18)}),
  Q3('alq','easy',A+' factor 24 ต้องชั่ง aliquot mixture กี่ mg','1/24 × 2,880',120,{dp:1,unit:'mg'},['1/24 × 2,880 = <b>120 mg</b>'],[5,115,2880],1,{sub:'l13',...S(24)}),
  Q3('alq','mid',A+' factor 24 ใน aliquot มีตัวยากี่ mg','1/24 × 120',5,{dp:2,unit:'mg'},['1/24 × 120 = <b>5 mg</b>'],[120,115,24],2,{sub:'l14',...S(24)}),
  Q3('alq','mid',A+' factor 25 ใน aliquot มี diluent กี่ mg','1/25 × 2,875',115,{dp:1,unit:'mg'},['1/25 × 2,875 = <b>115 mg</b>'],[120,5,2875],1,{sub:'l15',...S(26)}),
  Q3('alq','mid',A+' factor 30 ต้องชั่ง aliquot mixture กี่ mg','1/30 × 3,600',120,{dp:1,unit:'mg'},['1/30 × 3,600 = <b>120 mg</b> (มียา 5 mg และ diluent 115 mg)'],[150,115,3600],1,{sub:'l16',...S(28)}),
  Q3('vol','easy','กระบอกตวงขนาด 10 mL ไม่ควรตวงต่ำกว่ากี่ mL','20% × 10 mL',2,{dp:2,unit:'mL'},['20% × 10 = <b>2 mL</b>'],[1,5,0.5],2,{sub:'l17',...S(31)}),
  Q3('vol','easy',B+' ต้องใช้ factor เท่าไร','2 ÷ 0.5',4,{dp:0},['2 ÷ 0.5 = <b>4</b>'],[2,5,20],0,{sub:'l18',...S(36)}),
  Q3('vol','mid',B+' factor 4 ต้องตวงสารละลายยา B กี่ mL','0.5 × 4',2,{dp:2,unit:'mL'},['0.5 × 4 = <b>2 mL</b>'],[8,6,0.5],2,{sub:'l19',...S(36)}),
  Q3('vol','mid',B+' factor 4 สารผสมทั้งหมดกี่ mL','2 × 4',8,{dp:2,unit:'mL'},['2 × 4 = <b>8 mL</b>'],[6,2,10],2,{sub:'l20',...S(38)}),
  Q3('vol','mid',B+' factor 4 ต้องใช้น้ำกี่ mL','8 − 2',6,{dp:2,unit:'mL'},['8 − 2 = <b>6 mL</b>'],[8,1.5,2],2,{sub:'l21',...S(38)}),
  Q3('vol','mid',B+' factor 4 ใน aliquot 2 mL มีน้ำกี่ mL','1/4 × 6',1.5,{dp:2,unit:'mL'},['1/4 × 6 = <b>1.5 mL</b> และยา 1/4 × 2 = 0.5 mL'],[6,0.5,2],2,{sub:'l22',...S(41)})
  ]; }

const ALF=[['ค่าน้อยสุด (ชั่ง)','(100% × SR) ÷ error'],['ค่าน้อยสุด (ตวง)','20% ของกระบอก'],['factor','≥ ค่าน้อยสุด ÷ ยาที่ต้องการ'],['ตัวยาที่ชั่ง','ยา × factor'],['สารผสมทั้งหมด','aliquot × factor'],['diluent','สารผสม − ตัวยา'],['ชั่ง aliquot','1/factor × สารผสม'],['ตรวจคำตอบ','1/factor × ตัวยา = ยาที่ต้องการ']];

/* ===================== บทที่ 4 ใบสั่งยาและฉลากยา (เล่ม 4) ===================== */
/* เลขหน้าในหนังสือรวม: บทที่ 4 เริ่มหน้า 55 */
const C4P=p=>54+p;
Object.assign(QT,{
  abb4:{n:'ตัวย่อภาษาละติน',pg:C4P(3),ch:4},
  sig4:{n:'แปลวิธีใช้ยา (Sig.)',pg:C4P(21),ch:4},
  rxp4:{n:'ส่วนประกอบใบสั่งยา',pg:C4P(11),ch:4},
  qty4:{n:'จำนวนยาที่จ่ายและวันรับยา',pg:C4P(22),ch:4},
  lab4:{n:'ตรวจฉลากยา',pg:C4P(25),ch:4},
  con4:{n:'ทฤษฎีบทที่ 4',pg:C4P(10),ch:4}
});
const TP4=Object.keys(QT).filter(k=>QT[k].ch===4);
/* ข้อช้อยส์ข้อความ: ตัวเลือกข้อแรกถูก */
function MC4(t,lv,stem,big,opts,exp,pg,sub,x){ const sh=shuf(opts.slice(0,4));
  return Object.assign({t,lv,stem,big:big||'',fields:[{kind:'text',show:opts[0],acc:[]}],exp:Array.isArray(exp)?exp:[exp],id:t+'|'+sub,mc:{opts:sh,ans:sh.indexOf(opts[0])},mcOnly:true,plain:true,pg:pg||QT[t].pg},x||{}); }
const Q4=(t,lv,stem,big,val,o,exp,wr,dp,x)=>withNum(Q2(t,lv,stem,big,[NF(val,o)],exp,x||{}),wr,dp);
/* เลือกตัวลวงไม่ซ้ำ: กลุ่มเดียวกันก่อน แล้วค่อยเติมจากทั้งหมด */
function dis4(right,same,all){ const out=[]; for(const s of shuf(same).concat(shuf(all))){ if(s!==right&&!out.includes(s)) out.push(s); if(out.length>=3) break; } return [right,...out]; }

/* ---------- ตัวย่อ: [ตัวย่อ, ความหมาย, กลุ่ม, ระดับ] ---------- */
const AB4=[
 ['q.d.','วันละ 1 ครั้ง','f','easy'],['b.i.d.','วันละ 2 ครั้ง','f','easy'],['t.i.d.','วันละ 3 ครั้ง','f','easy'],['q.i.d.','วันละ 4 ครั้ง','f','easy'],
 ['q 6 h','ทุก 6 ชั่วโมง','f','easy'],['BIW','สัปดาห์ละ 2 ครั้ง','f','hard'],['TIW','สัปดาห์ละ 3 ครั้ง','f','hard'],['ATC','ตลอด 24 ชั่วโมงตามเวลาสม่ำเสมอ (around the clock)','f','hard'],
 ['a.c.','ก่อนอาหาร','w','easy'],['p.c.','หลังอาหาร','w','easy'],['h.s.','ก่อนนอน','w','easy'],['stat','ทันที','w','easy'],['p.r.n.','เมื่อมีอาการ หรือตามต้องการ','w','easy'],['u.d.','ตามแพทย์สั่ง (as directed)','w','mid'],
 ['p.o.','รับประทาน (ทางปาก)','r','easy'],['I.M.','ฉีดเข้ากล้ามเนื้อ','r','mid'],['I.V.','ฉีดเข้าหลอดเลือดดำ','r','mid'],['s.c.','ฉีดเข้าใต้ผิวหนัง','r','mid'],['SL','อมใต้ลิ้น','r','hard'],['top','ใช้ภายนอก ทาเฉพาะที่','r','hard'],
 ['o.d.','ตาขวา','e','mid'],['o.s.','ตาซ้าย','e','mid'],['o.u.','ตาทั้งสองข้าง','e','mid'],['a.d.','หูขวา','e','mid'],['a.s.','หูซ้าย','e','mid'],['a.u.','หูทั้งสองข้าง','e','mid'],
 ['gtt.','หยด','d','easy'],['tsp','ช้อนชา (5 mL)','d','easy'],['tbsp','ช้อนโต๊ะ (15 mL)','d','easy'],['tab','ยาเม็ด','d','easy'],['cap','ยาแคปซูล','d','easy'],
 ['supp.','ยาเหน็บ','d','mid'],['susp.','ยาน้ำแขวนตะกอน','d','mid'],['syr.','ยาน้ำเชื่อม','d','mid'],['ung.','ยาขี้ผึ้ง','d','mid'],
 ['Rx','recipe แปลว่า take thou of (สัญลักษณ์เริ่มสั่งยา)','x','easy'],['Sig.','signa ให้เขียนวิธีใช้ลงบนฉลาก','x','easy'],['Disp.','จ่ายยา (dispense)','x','easy'],['M. ft.','ผสมแล้วทำเป็น (misce fiat)','x','mid'],
 ['aa','อย่างละเท่า ๆ กัน (of each)','x','hard'],['q.s.','ปริมาณที่เพียงพอ (a sufficient quantity)','x','hard'],['ad','เติมจนครบ (up to)','x','hard'],['ss','ครึ่งหนึ่ง','x','mid'],['c̄','กับ (with)','x','mid'],['NR','ห้ามเติมยาซ้ำ (no refill)','x','hard'],
 ['HBP','ความดันโลหิตสูง','m','mid'],['N & V','คลื่นไส้อาเจียน','m','hard'],['HA','ปวดศีรษะ','m','hard'],['SOB','หายใจลำบาก (shortness of breath)','m','hard'],['NPO','งดน้ำงดอาหาร (nothing by mouth)','m','hard'],
 ['NS','น้ำเกลือ 0.9% (normal saline)','m','hard'],['D5W','dextrose 5% ในน้ำ','m','hard'],['APAP','acetaminophen (paracetamol)','m','hard'],['HCTZ','hydrochlorothiazide','m','hard']];
const AB4N={f:'ความถี่',w:'เวลาใช้ยา',r:'วิธีให้ยา',e:'ตาและหู',d:'รูปแบบยาและหน่วยตวง',x:'คำสั่งในใบสั่งยา',m:'โรคและสารละลาย'};
function bAbb4(i,rev){ const [a,m,g]=AB4[i], same=AB4.filter(x=>x[2]===g);
  if(rev) return MC4('abb4',AB4[i][3],`ข้อใดคือตัวย่อที่แปลว่า "${m}"`,'',dis4(a,same.map(x=>x[0]),AB4.map(x=>x[0])),[`<b>${esc(a)}</b> = ${esc(m)} (กลุ่ม${AB4N[g]})`],null,'r'+i);
  return MC4('abb4',AB4[i][3],'ตัวย่อนี้แปลว่าอะไร',a,dis4(m,same.map(x=>x[1]),AB4.map(x=>x[1])),[`<b>${esc(a)}</b> = ${esc(m)} (กลุ่ม${AB4N[g]})`],null,'f'+i); }

/* ---------- ประกอบ Sig.: จำนวน ความถี่ เวลา ---------- */
const RN4=[['i',1],['ii',2],['iii',3],['ss','ครึ่ง']], FQ4=[['q.d.','วันละ 1 ครั้ง'],['b.i.d.','วันละ 2 ครั้ง'],['t.i.d.','วันละ 3 ครั้ง'],['q.i.d.','วันละ 4 ครั้ง'],['q 4 h','ทุก 4 ชั่วโมง'],['q 6 h','ทุก 6 ชั่วโมง'],['q 8 h','ทุก 8 ชั่วโมง']];
const TM4=[['a.c.','ก่อนอาหาร'],['p.c.','หลังอาหาร'],['h.s.','ก่อนนอน'],['p.r.n.','เมื่อมีอาการ']], EY4=[['o.d.','ตาขวา'],['o.s.','ตาซ้าย'],['o.u.','ตาทั้งสองข้าง'],['a.d.','หูขวา'],['a.s.','หูซ้าย'],['a.u.','หูทั้งสองข้าง']];
const FM4=[['tab','เม็ด','รับประทาน'],['cap','แคปซูล','รับประทาน'],['tsp','ช้อนชา (5 mL)','รับประทาน'],['tbsp','ช้อนโต๊ะ (15 mL)','รับประทาน']];
function sigMake(kind){ const o={kind,n:pick(kind==='gtt'?RN4.slice(0,3):RN4),f:pick(FQ4),tm:pick(TM4),fm:pick(FM4),ey:pick(EY4)}; if(o.fm[0].startsWith('t')&&o.fm[0]!=='tab'&&o.n[0]==='ss') o.n=RN4[0]; return o; }
function sigLat(o){ return o.kind==='gtt'?`gtt. ${o.n[0]} ${o.ey[0]} ${o.f[0]}${o.tm[0]==='p.r.n.'?' p.r.n.':''}`:`${o.fm[0]} ${o.n[0]} p.o. ${o.f[0]} ${o.tm[0]}`; }
function sigTh(o){ const n=o.n[1]==='ครึ่ง'?'ครึ่ง':o.n[1];
  if(o.kind==='gtt'){ const pl=o.ey[1].includes('สอง')?'ข้างละ ':''; return `หยอด${o.ey[1]} ${pl}${n} หยด ${o.f[1]}${o.tm[0]==='p.r.n.'?' เมื่อมีอาการ':''}`; }
  return `${o.fm[2]}ครั้งละ ${n} ${o.fm[1]} ${o.f[1]} ${o.tm[1]}`; }
/* เปลี่ยนส่วนเดียวของ Sig. ให้เป็นตัวลวง */
function sigAlt(o,part){ const c=Object.assign({},o), oth=(arr,cur)=>{const r=arr.filter(x=>x[0]!==cur[0]); return r.length?pick(r):cur;};
  if(part==='n') c.n=oth(o.kind==='gtt'?RN4.slice(0,3):RN4.slice(0,3),o.n); else if(part==='f') c.f=oth(FQ4,o.f); else if(part==='tm') c.tm=oth(o.kind==='gtt'?TM4.slice(2):TM4,o.tm);
  else if(part==='ey') c.ey=oth(EY4,o.ey); else if(part==='fm') c.fm=oth(FM4.filter(x=>o.n[0]!=='ss'||x[0]==='tab'),o.fm); return c; }
const SIGP4={n:'จำนวนต่อครั้ง',f:'ความถี่',tm:'เวลาที่ใช้ยา',ey:'ตำแหน่งที่หยอด',fm:'รูปแบบยาหรือหน่วยตวง'};
function sigWhy(o){ const w=o.kind==='gtt'?[`gtt. = หยด`,`${o.n[0]} = ${o.n[1]}`,`${o.ey[0]} = ${o.ey[1]}`,`${o.f[0]} = ${o.f[1]}`]:[`${o.fm[0]} = ${o.fm[1]}`,`${o.n[0]} = ${o.n[1]}`,'p.o. = รับประทาน',`${o.f[0]} = ${o.f[1]}`,`${o.tm[0]} = ${o.tm[1]}`];
  return w.map(esc).join(' · '); }

/* ---------- ส่วนประกอบใบสั่งยา 8 ส่วน ---------- */
const RXP4=[['ชื่อและที่อยู่ของผู้เขียนใบสั่งยา (prescriber)','แพทย์ ทันตแพทย์ สัตวแพทย์ พร้อมลายเซ็นและเลขที่ใบอนุญาต'],['ข้อมูลของผู้ป่วย','ชื่อ-สกุล อายุ เพศ ที่อยู่ หรือ HN กันจ่ายยาผิดคน'],['วันที่เขียนใบสั่งยา','ใช้ตรวจว่ายาพอ และนับวัน refill หรือวันนัด'],
 ['สัญลักษณ์ Rx (superscription)','ย่อจาก recipe แปลว่า take thou of'],['รายการยาที่สั่ง (inscription)','ชื่อยา ความแรง รูปแบบ ปริมาณ หน่วยเมตริก'],['คำสั่งถึงเภสัชกร (subscription)','วิธีผสมหรือเตรียมยา (M. ft.) และจำนวนที่จ่าย (Disp.)'],
 ['วิธีใช้ยาสำหรับผู้ป่วย (transcription หรือ signa)','ขึ้นต้นด้วย Sig. ให้เขียนวิธีใช้ลงฉลาก'],['ข้อแนะนำพิเศษ','refill ใช้ยา generic แทนได้หรือไม่ ติดฉลาก ข้อระวัง']];
const RXX4=[['Rx','สัญลักษณ์ Rx (superscription)'],['Amoxicillin 500 mg cap.','รายการยาที่สั่ง (inscription)'],['M. ft. ung. Disp. 10 g','คำสั่งถึงเภสัชกร (subscription)'],['Sig. cap i p.o. q.i.d. p.c.','วิธีใช้ยาสำหรับผู้ป่วย (transcription หรือ signa)'],
 ['Refill 6 times · Generic if available','ข้อแนะนำพิเศษ'],['Mary Smith, 123 Broad Street','ข้อมูลของผู้ป่วย'],['Jan 9, 20yy','วันที่เขียนใบสั่งยา'],['John M. Brown, M.D. Lic. 12345','ชื่อและที่อยู่ของผู้เขียนใบสั่งยา (prescriber)'],
 ['Disp. #30 tablets','คำสั่งถึงเภสัชกร (subscription)'],['HCTZ 50 mg','รายการยาที่สั่ง (inscription)']];

/* ---------- เลขโรมันใน Disp. ---------- */
const RD4=[12,14,20,24,28,30,40,48,56,60,90,100,120];

const GEN4={
  abb4(lv){ const ids=AB4.map((x,i)=>i).filter(i=>lv==='mix'||AB4[i][3]===lv||(lv==='hard'&&AB4[i][3]==='mid')); const i=pick(ids.length?ids:AB4.map((x,i)=>i)); return bAbb4(i,lv!=='easy'&&Math.random()<.4); },

  sig4(lv){ const kind=lv==='easy'?'po':pick(['po','gtt']), o=sigMake(kind), lat=sigLat(o), th=sigTh(o);
    const parts=kind==='gtt'?['n','f','ey']:['n','f','tm','fm']; const alts=[];
    for(const p of shuf(parts)){ const a=sigTh(sigAlt(o,p)); if(a!==th&&!alts.includes(a)) alts.push(a); if(alts.length>=3) break; }
    if(lv==='hard'&&kind==='po'&&Math.random()<.5){ const d=pick([5,7,10,14]); const x=MC4('sig4',lv,'แปลคำสั่งนี้ให้ถูกต้องที่สุด',lat+' × '+d+' d',[th+' นาน '+d+' วัน',...alts.map(a=>a+' นาน '+d+' วัน')],[sigWhy(o),`× ${d} d = นาน ${d} วัน`],null,'h'+lat+d); return x; }
    return MC4('sig4',lv,'แปลคำสั่งนี้ให้ถูกต้องที่สุด','Sig. '+lat,[th,...alts],[sigWhy(o),`จึงเขียนฉลากว่า <b>${esc(th)}</b>`],null,lv+lat); },

  rxp4(lv){ if(lv==='easy'){ const i=ri(0,7); return MC4('rxp4',lv,`ส่วนที่ ${i+1} ของใบสั่งยาคืออะไร`,'',dis4(RXP4[i][0],[],RXP4.map(x=>x[0])),[`ส่วนที่ ${i+1} = <b>${esc(RXP4[i][0])}</b> ${esc(RXP4[i][1])}`],C4P(11),'e'+i); }
    if(lv==='mid'){ const i=ri(0,7); return MC4('rxp4',lv,`"${RXP4[i][1]}" เป็นรายละเอียดของส่วนใดในใบสั่งยา`,'',dis4(RXP4[i][0],[],RXP4.map(x=>x[0])),[`เป็นส่วนที่ ${i+1} <b>${esc(RXP4[i][0])}</b>`],C4P(11),'m'+i); }
    const [t,a]=pick(RXX4); return MC4('rxp4',lv,'ข้อความนี้ในใบสั่งยาอยู่ในส่วนใด',t,dis4(a,[],RXP4.map(x=>x[0])),[`<b>${esc(t)}</b> อยู่ในส่วน ${esc(a)}`,'จำ super คือ Rx บนสุด, in คือยาข้างใน, sub คือสั่งเภสัชกร, signa คือวิธีใช้บนฉลาก'],C4P(11),'h'+t); },

  qty4(lv){
    if(lv==='easy'){ const n=pick(RD4), r=toRoman(n).toLowerCase(), fm=pick([['tab.','เม็ด'],['cap.','แคปซูล'],['supp.','แท่ง']]);
      return Q4('qty4',lv,`ใบสั่งยาเขียน Disp. ${fm[0]} No. ${r} ต้องจ่ายยากี่${fm[1]}`,`No. ${r}`,n,{dp:0,unit:fm[1]},[`${r} เป็นเลขโรมัน = <b>${n}</b>`,`จึงจ่าย ${n} ${fm[1]}`],[n+10,n-10,n/2,n*2],0,{sub:'e'+n+fm[0]}); }
    if(lv==='mid'){ if(Math.random()<.5){ const k=pick([1,2]), f=pick([[2,'b.i.d.'],[3,'t.i.d.'],[4,'q.i.d.']]), d=pick([5,7,10,14]), N=k*f[0]*d;
        return Q4('qty4',lv,`Sig. tab ${k===1?'i':'ii'} p.o. ${f[1]} p.c. × ${d} d ต้องจ่ายยากี่เม็ด`,`${k} × ${f[0]} × ${d}`,N,{dp:0,unit:'เม็ด'},[`${k===1?'i':'ii'} = ${k} เม็ด, ${f[1]} = วันละ ${f[0]} ครั้ง, × ${d} d = ${d} วัน`,`${k} × ${f[0]} × ${d} = <b>${N} เม็ด</b>`],[k*d,f[0]*d,N+k*f[0],N/2],0,{sub:'t'+k+f[0]+d}); }
      const s=pick([['tsp',5,'ช้อนชา'],['tbsp',15,'ช้อนโต๊ะ']]), k=pick([1,2]), f=pick([[3,'t.i.d.'],[4,'q.i.d.'],[4,'q 6 h ATC'],[3,'q 8 h']]), d=pick([5,7,10]), V=s[1]*k*f[0]*d;
      return Q4('qty4',lv,`Sig. ${s[0]} ${k===1?'i':'ii'} p.o. ${f[1]} × ${d} d ต้องจ่ายยาน้ำทั้งหมดกี่ mL`,`${k} ${s[2]} × ${f[0]} × ${d}`,V,{dp:0,unit:'mL'},[`${s[0]} = ${s[2]} ${s[1]} mL ครั้งละ ${k*s[1]} mL`,`${f[1]} = วันละ ${f[0]} ครั้ง`,`${k*s[1]} × ${f[0]} × ${d} = <b>${fm(V)} mL</b>`],[V/s[1]*(s[1]===5?15:5),k*s[1]*d,V/f[0]*(f[0]+1)],0,{sub:'l'+s[0]+k+f[0]+d}); }
    if(Math.random()<.5){ const b=pick([60,100,120]), s=pick([['tsp',5,'ช้อนชา'],['tbsp',15,'ช้อนโต๊ะ']]), k=pick([1,2,3]), f=pick([[2,'b.i.d.'],[3,'t.i.d.'],[4,'q.i.d.']]), d=pick([5,7,10]), V=s[1]*k*f[0]*d, nb=Math.ceil(V/b-1e-9);
      return Q4('qty4',lv,`ยาน้ำขวดละ ${b} mL ใบสั่งยาเขียน Sig. ${s[0]} ${RN4[k-1][0]} p.o. ${f[1]} p.c. × ${d} d ต้องจ่ายอย่างน้อยกี่ขวดจึงพอใช้ครบ`,`${k} ${s[2]} × ${f[0]} × ${d} ÷ ${b} mL`,nb,{dp:0,unit:'ขวด'},[`ครั้งละ ${k} × ${s[1]} = ${k*s[1]} mL`,`ทั้งหมด ${k*s[1]} × ${f[0]} × ${d} = ${fm(V)} mL`,`${fm(V)} ÷ ${b} = ${fm(V/b,2)} จึงต้องจ่าย <b>${nb} ขวด</b>`],[nb+1,Math.max(1,nb-1),Math.ceil(V/s[1]/b)],0,{sub:'b'+b+s[0]+k+f[0]+d}); }
    const n=pick([30,60,90]), per=pick([1,2]), days=n/per;
    return Q4('qty4',lv,`ผู้ป่วยได้ยา No. ${toRoman(n)} Sig. tab ${per===1?'i':'ii'} q AM (วันละ ${per===1?'1 เม็ด':'2 เม็ด'}) ยาจะใช้ได้กี่วัน แล้วควรกลับมารับยาในวันถัดไป`,`${n} ÷ ${per}`,days,{dp:0,unit:'วัน'},[`${toRoman(n)} = ${n} เม็ด`,`${n} ÷ ${per} = <b>${days} วัน</b> แล้วกลับมารับยาวันที่ ${days+1} นับจากวันเริ่ม`,'ตัวอย่างในเล่ม HCTZ No. XC วันละ 1 เม็ด เริ่ม 1 มิ.ย. หมด 29 ส.ค. กลับมา 30 ส.ค.'],[days+1,days-1,n*per],0,{sub:'d'+n+per}); },

  lab4(lv){ const kind=lv==='easy'?'po':pick(['po','gtt']), o=sigMake(kind), parts=kind==='gtt'?['n','f','ey']:['n','f','tm','fm'];
    if(Math.random()<.2){ return MC4('lab4',lv,`ใบสั่งยาเขียน "${sigLat(o)}" ฉลากเขียนว่า "${sigTh(o)}" ฉลากนี้ผิดที่ใด`,'',['ถูกต้องทั้งหมด',...shuf(parts).slice(0,3).map(p=>SIGP4[p]+'ผิด')],[sigWhy(o),'ฉลากตรงกับใบสั่งยาทุกส่วน'],null,'ok'+sigLat(o)); }
    const p=pick(parts), w=sigAlt(o,p);
    return MC4('lab4',lv,`ใบสั่งยาเขียน "${sigLat(o)}" แต่ฉลากเขียนว่า "${sigTh(w)}" ฉลากนี้ผิดที่ใด`,'',[SIGP4[p]+'ผิด',...shuf(parts.filter(x=>x!==p)).slice(0,2).map(x=>SIGP4[x]+'ผิด'),'ถูกต้องทั้งหมด'],[sigWhy(o),`ฉลากที่ถูกคือ <b>${esc(sigTh(o))}</b>`],null,lv+sigLat(o)+p); },

  con4(lv){ const ids=CON4.map((c,i)=>i).filter(i=>lv==='mix'||CON4[i][3]===lv); return bCon4(pick(ids.length?ids:CON4.map((c,i)=>i))); }
};
Object.assign(GEN,GEN4);

/* ---------- ทฤษฎีบทที่ 4: [คำถาม, ตัวเลือก (ข้อแรกถูก), เหตุผล, ระดับ, หน้าในเล่ม 4] ---------- */
const CON4=[
 ['ใบสั่งยา (prescription) คืออะไร',['คำสั่งการรักษาด้วยยาที่เขียนโดยผู้ประกอบวิชาชีพที่มีอำนาจสั่งยาตามกฎหมาย','เอกสารโฆษณายาของบริษัทยา','ฉลากที่ติดบนภาชนะบรรจุยา','ใบเสร็จค่ายาของร้านยา'],'ใบสั่งยาเขียนหรือบันทึกโดยผู้ประกอบวิชาชีพที่ได้รับอนุญาต เช่น แพทย์ ทันตแพทย์ สัตวแพทย์','easy',10],
 ['เหตุใดใบสั่งยานิยมเขียนเป็นภาษาละตินหรือตัวย่อ',['เป็นภาษาสากลที่บุคลากรทางการแพทย์เข้าใจตรงกัน','เพื่อให้ผู้ป่วยอ่านไม่ออก','เพราะกฎหมายห้ามใช้ภาษาไทย','เพราะเขียนได้เร็วกว่าเท่านั้น'],'ภาษาละตินและตัวย่อเป็นภาษาสากลในการสื่อสารระหว่างบุคลากรทางการแพทย์','easy',3],
 ['สัญลักษณ์ Rx ย่อมาจากคำใดและแปลว่าอะไร',['recipe แปลว่า take thou of','receive แปลว่า รับยา','prescription แปลว่า ใบสั่งยา','remedy แปลว่า การรักษา'],'Rx (superscription) ย่อจาก recipe แปลว่า take thou of หรือ you take','easy',11],
 ['ส่วนใดของใบสั่งยาที่เป็นคำสั่งถึงเภสัชกร เช่น M. ft. และ Disp.',['subscription','superscription','inscription','transcription'],'subscription คือคำสั่งให้เภสัชกรเตรียมหรือผสมยาและบอกจำนวนที่จ่าย','mid',11],
 ['ส่วน inscription ของใบสั่งยาคืออะไร',['รายการยาที่สั่ง ชื่อยา ความแรง และปริมาณ','วิธีใช้ยาสำหรับผู้ป่วย','สัญลักษณ์ Rx','ลายเซ็นผู้สั่งยา'],'inscription คือรายการยาที่อยู่ข้างใน ทั้งชื่อการค้าหรือชื่อสามัญ ความแรง และปริมาณ หน่วยเมตริก','mid',11],
 ['Sig. ย่อมาจากคำว่าอะไร และหมายความว่าอย่างไร',['signa ให้เขียนวิธีใช้ลงบนฉลาก','signature ลายเซ็นแพทย์','significant ยาสำคัญ','sign อาการแสดงของโรค'],'Sig. หรือ S. ย่อจาก signa แปลว่า write on the label','easy',11],
 ['ข้อใดเป็นข้อแนะนำพิเศษ (ส่วนที่ 8) ในใบสั่งยา',['Refill 6 times และ Generic if available','Amoxicillin 500 mg','Disp. 20 tablets','Sig. 1 tab tid pc'],'ข้อแนะนำพิเศษ เช่น จำนวนครั้ง refill ใช้ generic แทนได้ ติดฉลาก และข้อระวังพิเศษ','mid',15],
 ['Tylenol กับ acetaminophen ต่างกันอย่างไร',['Tylenol เป็นชื่อการค้า acetaminophen เป็นชื่อสามัญ','Tylenol เป็นชื่อสามัญ acetaminophen เป็นชื่อการค้า','เป็นยาคนละตัวกัน','acetaminophen เป็นชื่อบริษัทผู้ผลิต'],'ชื่อการค้า (trade name) เช่น Tylenol ชื่อสามัญ (generic name) เช่น acetaminophen','easy',14],
 ['ใบสั่งยาที่มีตัวยาหลายชนิดและให้เภสัชกรปรุงยาขึ้นใหม่ จัดเป็นใบสั่งยาประเภทใด',['ใบสั่งยาซับซ้อน (compound)','ใบสั่งยาง่าย ๆ (simple)','ใบสั่งยาอิเล็กทรอนิกส์','ใบสั่งยาพิเศษ'],'compound/complex prescription มีหลายตัวยาหรือมีคำสั่งให้ปรุงเตรียมยา','mid',15],
 ['ใบสั่งยาเสพติดให้โทษจัดเป็นใบสั่งยาประเภทใด',['ใบสั่งยาพิเศษ','ใบสั่งยาง่าย ๆ','ใบสั่งยาผู้ป่วยใน','ใบสั่งยาซับซ้อน'],'ยาควบคุมพิเศษหรือยาเสพติดต้องใช้แบบฟอร์มพิเศษ กรอกข้อมูลผู้ป่วยเพิ่ม และทำตามกฎหมาย','mid',19],
 ['ฉลากยาใช้ภายนอกมักเป็นสีใด',['สีแดง','สีน้ำเงิน','สีเขียว','สีเหลือง'],'ฉลากยารับประทานมักเป็นสีน้ำเงิน ยาใช้ภายนอกมักเป็นสีแดง และต้องระบุว่าห้ามรับประทาน','easy',20],
 ['ข้อใดไม่ควรเขียนบนฉลากยาที่ให้ผู้ป่วย',['ตัวย่อภาษาละติน เช่น tid pc','วันที่จ่ายยา','วิธีใช้ยา','คำเตือนและการเก็บรักษา'],'ฉลากต้องเข้าใจง่าย ไม่ใช้ตัวย่อหรือภาษาที่เข้าใจยาก','mid',20],
 ['ข้อใดต่อไปนี้ไม่ใช่ส่วนประกอบของฉลากยาที่ดี',['ราคาต้นทุนของยา','ข้อมูลผู้ป่วย','ชื่อยาและความแรง','การเก็บรักษา'],'ฉลากควรมี ข้อมูลผู้ป่วย วันที่ ชื่อยา ขนาดและจำนวน วิธีใช้ ข้อบ่งใช้ คำเตือน การเก็บรักษา และข้อมูลอื่น','mid',20],
 ['ในใบสั่งยาตา o.d. หมายถึงอะไร',['ตาขวา','วันละ 1 ครั้ง','ตาซ้าย','ตาทั้งสองข้าง'],'o.d. = oculus dexter ตาขวา ระวังอย่าสับสนกับ once daily','mid',10],
 ['tsp กับ tbsp ต่างกันกี่เท่า',['3 เท่า (5 mL กับ 15 mL)','2 เท่า','5 เท่า','เท่ากัน'],'tsp ช้อนชา 5 mL tbsp ช้อนโต๊ะ 15 mL ต่างกัน 3 เท่า เป็นจุดที่ฉลากผิดบ่อย','easy',10],
 ['M. ft. susp. แปลว่าอะไร',['ผสมแล้วทำเป็นยาน้ำแขวนตะกอน','ผสมแล้วทำเป็นยาเหน็บ','ผสมแล้วทำเป็นยาน้ำเชื่อม','ผสมแล้วทำเป็นยาขี้ผึ้ง'],'M. ft. = misce fiat ผสมแล้วทำเป็น และ susp. = suspension ยาน้ำแขวนตะกอน','mid',10],
 ['ถ้าคำสั่งในใบสั่งยาไม่ชัดเจน เภสัชกรควรทำอย่างไร',['สอบถามหรือปรึกษาผู้สั่งยาก่อนจัดเตรียมยา','เดาจากยาที่คล้ายกัน','จ่ายยาไปก่อนแล้วโทรถามทีหลัง','ให้ผู้ป่วยเลือกเอง'],'เมื่อสงสัยต้องติดต่อผู้สั่งยาก่อนเตรียมยาเสมอ','easy',21],
 ['การจ่ายยาครั้งแรกนับเป็น refill หรือไม่',['ไม่นับ refill เริ่มนับตั้งแต่การจ่ายครั้งถัดไป','นับเป็น refill ครั้งที่ 1','นับเฉพาะยาเสพติด','แล้วแต่ร้านยา'],'ในตัวอย่าง Lipitor ฉลากเขียน refill 5 ผิด เพราะการจ่ายครั้งแรกไม่นับเป็น refill','hard',25],
 ['ใบสั่งยาเขียน Effexor แต่ยาจริงคือ Effexor XR ปัญหานี้คืออะไร',['รูปแบบยาไม่ครบ อาจจ่ายผิดชนิดออกฤทธิ์นาน','ชื่อผู้ป่วยผิด','วันที่ผิด','ขนาดยาสูงเกิน'],'ไม่เขียน XR ทำให้อาจได้ยาชนิดออกฤทธิ์ปกติแทนชนิดออกฤทธิ์นาน','hard',24],
 ['ใบสั่ง amoxicillin syrup ทั้งที่ยาจริงเป็น suspension จัดเป็นความคลาดเคลื่อนแบบใด',['Wrong dosage form','Wrong route','Wrong frequency','Wrong patient'],'สั่งรูปแบบยาไม่ตรงกับที่มีจริง คือ wrong dosage form','hard',23],
 ['ฉลากเขียนวันที่ปี 2565 แต่ใบสั่งยาลงวันที่ 15-11-2023 ปีที่ถูกคือ',['2566','2565','2567','2023 เท่านั้น'],'พ.ศ. = ค.ศ. + 543 ดังนั้น 2023 + 543 = 2566','mid',25],
 ['ประเด็นแรกที่เภสัชกรควรตรวจในใบสั่งยาคืออะไร',['ข้อมูลผู้สั่งยา ชื่อ ลายเซ็น เลขใบประกอบวิชาชีพ','ราคายา','ยี่ห้อที่ผู้ป่วยชอบ','สีของฉลาก'],'การตรวจ 10 ข้อเริ่มจากข้อมูลผู้สั่งยา ซึ่งสำคัญมากโดยเฉพาะยาเสพติด','mid',23],
 ['บทบาทของเภสัชกรกับใบสั่งยาเรียงตามลำดับข้อใดถูก',['รับ อ่าน เช็ค รวบรวมยา ชั่ง เตรียมยา เขียนฉลาก บรรจุ','เขียนฉลาก รับ อ่าน บรรจุ','บรรจุ เช็ค รับ อ่าน','ชั่ง รับ เขียนฉลาก อ่าน'],'receiving, reading, checking, collecting, weighing, compounding, labeling, packaging','hard',10]
];
function bCon4(i){ const [st,opts,why,lv,pg]=CON4[i]; return MC4('con4',lv,st,'',opts,[why],C4P(pg),String(i)); }

/* ---------- แบบฝึกหัดใบสั่งยา (ไฟล์แบบฝึกหัด) ---------- */
/* ตัวลวง: เปลี่ยนคำในคำตอบทีละจุด */
const SW4=[['วันละ 2 ครั้ง','วันละ 3 ครั้ง'],['วันละ 3 ครั้ง','วันละ 2 ครั้ง'],['วันละ 4 ครั้ง','วันละ 1 ครั้ง'],['หลังอาหาร','ก่อนอาหาร'],['ก่อนนอน','ก่อนอาหาร'],['ช้อนชา (5 mL)','ช้อนโต๊ะ (15 mL)'],['ช้อนโต๊ะ (15 mL)','ช้อนชา (5 mL)'],['ช้อนชา','ช้อนโต๊ะ'],
 ['เมื่อปวด','ทุกเช้า'],['เมื่อมีอาการปวด','ทุกวันจนหมด'],['ทุก 4 ชั่วโมง','วันละ 4 ครั้ง'],['ทุก 6 ชั่วโมง','วันละ 6 ครั้ง'],['ทุก 12 ชั่วโมง','วันละ 12 ครั้ง'],['ทุก 3 ชั่วโมง','วันละ 3 ครั้ง'],['ฉีดเข้ากล้ามเนื้อ','ฉีดเข้าหลอดเลือดดำ'],
 ['12 แท่ง','2 แท่ง'],['ยาขี้ผึ้ง','ยาครีม'],['ยาน้ำแขวนตะกอน','ยาน้ำเชื่อม'],['ยาน้ำเชื่อม','ยาน้ำแขวนตะกอน'],['นาน 5 วัน','นาน 15 วัน'],['นาน 7 วัน','นาน 1 สัปดาห์ครึ่ง'],['นาน 3 วัน','วันละ 3 ครั้ง'],['ข้างละ 2 หยด','ข้างละ 1 หยด'],['ยาเหน็บทวารหนัก','ยาเหน็บช่องคลอด'],['รับประทาน','อมใต้ลิ้น'],['10 กรัม','10 มิลลิกรัม'],['เมื่อคลื่นไส้อาเจียน','ก่อนอาหาร'],['เมื่อปวดศีรษะ','ทุก 4 ชั่วโมง'],['ทาบริเวณที่ปวด','รับประทาน'],['ทาครีม','รับประทานยา'],['ครั้งละ 1 เม็ด','ครั้งละ 2 เม็ด'],['ครั้งละ 1 แคปซูล','ครั้งละ 4 แคปซูล'],['ครั้งละ 1 ช้อนโต๊ะ','ครั้งละ 3 ช้อนชา'],['จ่ายยาเหน็บ','ทำยาเหน็บ'],['ผสมแล้วทำเป็น','ละลายแล้วทำเป็น'],['15 mEq','15 mg']];
function swAlts(s){ const out=[]; for(const [a,b] of shuf(SW4)){ if(s.includes(a)){ const v=s.replace(a,b); if(v!==s&&!out.includes(v)) out.push(v); } if(out.length>=3) break; }
  for(let g=0;out.length<3&&g<20;g++){ const v=out.length?swAlts1(out[g%out.length]):s; if(v&&v!==s&&!out.includes(v)) out.push(v); }
  return out.slice(0,3); }
function swAlts1(s){ for(const [a,b] of shuf(SW4)) if(s.includes(a)) return s.replace(a,b); return null; }
const WS4=[['Disp. sup. rect. no. xii','จ่ายยาเหน็บทวารหนัก (rectal suppository) จำนวน 12 แท่ง','xii = 12, sup. rect. = ยาเหน็บทวารหนัก'],
 ['Ibuprofen 400 mg tab. 1 tab bid pc for pain','Ibuprofen 400 mg รับประทานครั้งละ 1 เม็ด วันละ 2 ครั้ง หลังอาหาร เมื่อปวด','bid = วันละ 2 ครั้ง, pc = หลังอาหาร'],
 ['M. ft. ung. Disp. 10 g','ผสมแล้วทำเป็นยาขี้ผึ้ง (ointment) จ่าย 10 กรัม','M. ft. = ผสมแล้วทำเป็น, ung. = ยาขี้ผึ้ง'],
 ['Antacil® 1 tbsp PO tid pc','รับประทานครั้งละ 1 ช้อนโต๊ะ (15 mL) วันละ 3 ครั้ง หลังอาหาร','tbsp = ช้อนโต๊ะ 15 mL, tid = วันละ 3 ครั้ง'],
 ['Gtt. ii each eye q. 4 h. p.r.n. pain','หยอดตาข้างละ 2 หยด ทุก 4 ชั่วโมง เมื่อมีอาการปวด','gtt. ii = 2 หยด, q. 4 h. = ทุก 4 ชั่วโมง'],
 ['Appl. cream bid. for pain prn.','ทาครีมวันละ 2 ครั้ง เมื่อมีอาการปวด','appl. = ทา, bid = วันละ 2 ครั้ง, prn = เมื่อมีอาการ'],
 ['Tsp i syr q 6 hr prn pain','รับประทานยาน้ำเชื่อม (syrup) ครั้งละ 1 ช้อนชา (5 mL) ทุก 6 ชั่วโมง เมื่อปวด','tsp i = 1 ช้อนชา, q 6 hr = ทุก 6 ชั่วโมง'],
 ['Minocycline HCl susp. 1 tsp. PO qid. for 5 d','รับประทานยาน้ำแขวนตะกอน ครั้งละ 1 ช้อนชา วันละ 4 ครั้ง นาน 5 วัน','susp. = ยาน้ำแขวนตะกอน, qid = วันละ 4 ครั้ง'],
 ['Cefamandole nafate 250 mg. IM q. 12 h.','Cefamandole 250 mg ฉีดเข้ากล้ามเนื้อ (IM) ทุก 12 ชั่วโมง','IM = ฉีดเข้ากล้ามเนื้อ, q. 12 h. = ทุก 12 ชั่วโมง'],
 ['Potassium chloride 15 mEq PO bid pc','Potassium chloride 15 mEq รับประทานวันละ 2 ครั้ง หลังอาหาร','PO = รับประทาน, bid pc = วันละ 2 ครั้งหลังอาหาร'],
 ['Prochlorperazine 10 mg. IM q. 3 h. prn N&V','Prochlorperazine 10 mg ฉีดเข้ากล้ามเนื้อ ทุก 3 ชั่วโมง เมื่อคลื่นไส้อาเจียน','N&V = คลื่นไส้อาเจียน, q. 3 h. = ทุก 3 ชั่วโมง'],
 ['Paracetamol 500 mg PO tid pc prn headache','Paracetamol 500 mg รับประทานวันละ 3 ครั้ง หลังอาหาร เมื่อปวดศีรษะ','tid pc = วันละ 3 ครั้งหลังอาหาร, prn = เมื่อมีอาการ'],
 ['Lorazepam 0.5 mg hs for 3 day','Lorazepam 0.5 mg รับประทานก่อนนอน นาน 3 วัน','hs = ก่อนนอน'],
 ['Diclofenac gel apply bid prn pain','Diclofenac gel ทาบริเวณที่ปวด วันละ 2 ครั้ง เมื่อมีอาการปวด','apply = ทา, bid = วันละ 2 ครั้ง'],
 ['Amoxicillin 500 mg cap. PO qid pc for 7 d','Amoxicillin 500 mg รับประทานครั้งละ 1 แคปซูล วันละ 4 ครั้ง หลังอาหาร นาน 7 วัน','cap. = แคปซูล, qid pc = วันละ 4 ครั้งหลังอาหาร']];
function set4Sheet(){ const S=no=>({src:'แบบฝึกหัดใบสั่งยา',no:'ข้อ '+no});
  const L=WS4.map(([lat,th,why],i)=>MC4('sig4',i<4?'easy':'mid','จงแปลคำสั่งยานี้',lat,[th,...swAlts(th)],[esc(why),`แปลว่า <b>${esc(th)}</b>`],C4P(22),'ws'+i,S('1.'+(i+1))));
  const P=RXP4.map(([n,d],i)=>MC4('rxp4','mid',`ส่วนที่ ${i+1} ของใบสั่งยาคือข้อใด`,'',dis4(n,[],RXP4.map(x=>x[0])),[`ส่วนที่ ${i+1} <b>${esc(n)}</b> ${esc(d)}`],C4P(11),'ws2'+i,S('2.'+(i+1))));
  const X=[
   MC4('lab4','mid','ใบสั่งยา Amoxicillin 250 mg/5 mL จ่าย 100 mL แต่ฉลากเขียนความแรง 250 mL/5 mL ข้อใดถูก','',['หน่วยความแรงผิด ต้องเป็น 250 mg/5 mL','ถูกต้องแล้ว','ต้องเป็น 250 g/5 mL','ต้องเป็น 500 mg/5 mL'],['ความแรงยาน้ำบอกเป็น mg ต่อ mL ฉลากเขียน mL ผิดหน่วย และยังไม่ระบุปริมาณที่จ่าย 100 mL'],C4P(25),'ws3',S(3)),
   MC4('lab4','mid','ใบสั่งยา Clindamycin 5 tsp po tid pc 7 days ฉลากเขียน "ครั้งละ 5 ช้อนโต๊ะ" ข้อใดถูก','',['tsp คือช้อนชา ต้องเป็นครั้งละ 5 ช้อนชา','ถูกต้องแล้ว','ต้องเป็นครั้งละ 1 ช้อนโต๊ะ','ต้องเป็นครั้งละ 5 mL'],['tsp = ช้อนชา 5 mL ส่วน tbsp = ช้อนโต๊ะ 15 mL'],C4P(25),'ws4a',S('4.1')),
   Q4('qty4','hard','ใบสั่งยา Clindamycin 75 mg/5 mL Sig. 5 tsp po tid pc × 7 days ต้องใช้ยาน้ำทั้งหมดกี่ mL','5 tsp × 3 × 7',525,{dp:0,unit:'mL'},['5 ช้อนชา = 25 mL','25 × 3 × 7 = <b>525 mL</b>','แต่จ่ายเพียง ii = 2 ขวด × 60 mL = 120 mL ยาไม่พอ ควรสอบถามแพทย์'],[120,175,1575],0,{sub:'ws4b',...S('4.1')}),
   MC4('lab4','mid','ใบสั่งยาลงวันที่ 15-11-2023 ฉลากเขียน 11 พฤศจิกายน 2566 ข้อใดถูก','',['วันที่ผิด ต้องเป็น 15 พฤศจิกายน 2566','ถูกต้องแล้ว','ต้องเป็น 15 พฤศจิกายน 2565','ต้องเป็น 11 พฤศจิกายน 2023'],['ใบสั่งยาเขียน 15 ไม่ใช่ 11 และ 2023 + 543 = 2566'],C4P(25),'ws4c',S('4.1')),
   MC4('lab4','mid','ใบสั่งยา Dex oph® gtt. ii o.u. ฉลากเขียน "หยอดตาขวา ข้างละ 2 หยด" ข้อใดถูก','',['o.u. คือตาทั้งสองข้าง ไม่ใช่ตาขวา','ถูกต้องแล้ว','o.u. คือตาซ้าย','o.u. คือหูทั้งสองข้าง'],['o.u. = oculus uterque ตาทั้งสองข้าง ส่วนตาขวาคือ o.d.'],C4P(25),'ws4d',S('4.2')),
   MC4('lab4','mid','ช่วงหลังของใบสั่งยา Dex oph® เขียน gtt. i bid × 14 d ฉลากเขียน "ข้างละ 2 หยด" ข้อใดถูก','',['gtt. i คือ 1 หยด ต้องเป็นข้างละ 1 หยด','ถูกต้องแล้ว','gtt. i คือ 10 หยด','gtt. i คือ 1 mL'],['i = 1 ดังนั้น gtt. i = 1 หยด'],C4P(25),'ws4e',S('4.2')),
   MC4('lab4','easy','ใบสั่งยา Ibuprofen 400 mg tab No. xx ฉลากเขียน "จำนวน 20 ขวด" ข้อใดถูก','',['หน่วยผิด ต้องเป็น 20 เม็ด','ถูกต้องแล้ว','ต้องเป็น 2 ขวด','ต้องเป็น 10 เม็ด'],['xx = 20 และยาเป็นชนิดเม็ด จึงต้องเป็น 20 เม็ด'],C4P(25),'ws4f',S('4.3'))];
  return [...L,...P,...X]; }

/* ---------- ตัวอย่างในสไลด์ ---------- */
function set4Slide(){ const S=sl=>({src:'ตัวอย่างในสไลด์',no:'สไลด์ '+sl});
  return [
  MC4('sig4','easy','แปลคำสั่งนี้','2 gtt. O.s. o.d. bid',['หยอดตาซ้ายและตาขวา ข้างละ 2 หยด วันละ 2 ครั้ง','หยอดตาซ้าย 2 หยด วันละ 1 ครั้ง','หยอดตาขวา 2 หยด วันละ 2 ครั้ง','หยอดหูทั้งสองข้าง ข้างละ 2 หยด วันละ 2 ครั้ง'],['O.S. = ตาซ้าย, O.D. = ตาขวา, bid = วันละ 2 ครั้ง'],C4P(10),'sl15a',S(15)),
  MC4('sig4','easy','แปลคำสั่งนี้','M. ft. susp.',['ผสมแล้วทำเป็นยาน้ำแขวนตะกอน (suspension)','ผสมแล้วทำเป็นยาเหน็บ','ผสมแล้วทำเป็นยาน้ำเชื่อม','ผสมแล้วทำเป็นยาขี้ผึ้ง'],['M. ft. = ผสมแล้วทำเป็น, susp. = suspension'],C4P(10),'sl15b',S(15)),
  MC4('sig4','mid','แปลคำสั่งนี้','Ft. sup. no xii',['ทำเป็นยาเหน็บ 12 แท่ง','ทำเป็นยาเหน็บ 2 แท่ง','ทำเป็นยาน้ำแขวนตะกอน 12 ขวด','ทำเป็นยาเม็ด 12 เม็ด'],['Ft. = ทำ, sup. = ยาเหน็บ, xii = 12'],C4P(21),'sl63a',S(63)),
  MC4('sig4','mid','แปลคำสั่งนี้','Caps. i q.i.d. p.c. et h.s.',['รับประทาน 1 แคปซูล วันละ 4 ครั้ง หลังอาหารและก่อนนอน','รับประทาน 1 แคปซูล วันละ 4 ครั้ง ก่อนอาหาร','รับประทาน 1 แคปซูล วันละ 3 ครั้ง หลังอาหาร','รับประทาน 4 แคปซูล ก่อนนอน'],['q.i.d. = วันละ 4 ครั้ง, p.c. et h.s. = หลังอาหารและก่อนนอน'],C4P(21),'sl63b',S(63)),
  MC4('sig4','mid','แปลคำสั่งนี้','gtt. ii o.u. every a.m.',['หยอดตาทั้งสองข้าง ข้างละ 2 หยด ทุกเช้า','หยอดตาขวา 2 หยด ทุกเช้า','หยอดหูทั้งสองข้าง ข้างละ 2 หยด ทุกเช้า','หยอดตาทั้งสองข้าง ข้างละ 2 หยด ก่อนนอน'],['o.u. = ตาทั้งสองข้าง, a.m. = ตอนเช้า'],C4P(21),'sl63c',S(63)),
  MC4('sig4','hard','แปลคำสั่งนี้','tab. ii stat, tab. i q. 6 h. × 7 d',['รับประทาน 2 เม็ดทันที แล้ว 1 เม็ดทุก 6 ชั่วโมง นาน 7 วัน','รับประทาน 2 เม็ด ทุก 6 ชั่วโมง นาน 7 วัน','รับประทาน 1 เม็ดทันที แล้ว 2 เม็ดวันละ 6 ครั้ง','รับประทาน 2 เม็ดวันละ 7 ครั้ง'],['stat = ทันที, q. 6 h. = ทุก 6 ชั่วโมง, × 7 d = นาน 7 วัน'],C4P(21),'sl63d',S(63)),
  Q4('qty4','easy','HCTZ 50 mg No. XC ต้องจ่ายยากี่เม็ด','No. XC',90,{dp:0,unit:'เม็ด'},['XC = 100 − 10 = <b>90</b>'],[110,100,9],0,{sub:'sl64a',...S(64)}),
  Q4('qty4','mid','HCTZ 50 mg No. XC Sig. i q AM เริ่มใช้ 1 มิ.ย. ยาจะใช้ได้กี่วัน','90 ÷ 1',90,{dp:0,unit:'วัน'},['วันละ 1 เม็ด 90 เม็ด = <b>90 วัน</b>','ยาหมด 29 ส.ค. จึงกลับมารับยา 30 สิงหาคม'],[30,45,180],0,{sub:'sl64b',...S(64)}),
  MC4('qty4','hard','HCTZ No. XC วันละ 1 เม็ด เริ่ม 1 มิ.ย. ควรกลับมารับยาวันใด','',['30 สิงหาคม','1 กันยายน','29 สิงหาคม','1 สิงหาคม'],['มิ.ย. 30 วัน + ก.ค. 31 วัน = 61 วัน ยาวันที่ 62 ถึง 90 อยู่ใน ส.ค. คือ 1 ถึง 29 ส.ค.','ยาหมด 29 ส.ค. กลับมารับยา <b>30 สิงหาคม</b>'],C4P(22),'sl64c',S(64)),
  Q4('qty4','mid','Sig. 5 mL q 6 h ATC × 10 d ต้องจ่าย (Disp.) กี่ mL','5 mL × 4 × 10',200,{dp:0,unit:'mL'},['q 6 h ATC = ทุก 6 ชั่วโมงตลอดวัน = วันละ 4 ครั้ง','5 × 4 × 10 = <b>200 mL</b>'],[50,300,120],0,{sub:'sl65',...S(65)}),
  MC4('lab4','mid','ใบสั่งยา Lipitor 10 mg tablets แต่ฉลากเขียน capsules ข้อใดถูก','',['รูปแบบยาผิด ใบสั่งยาเป็น tablets','ถูกต้องแล้ว','ความแรงผิด','refill ผิด'],['Rx calls for tablets but label indicates capsules'],C4P(25),'sl73a',S(73)),
  MC4('lab4','hard','ใบสั่งยาเขียน Refill 6 times แต่ฉลากเขียน refill 5 ข้อใดถูก','',['ผิด ต้องเป็น 6 เพราะการจ่ายครั้งแรกไม่นับเป็น refill','ถูก เพราะการจ่ายครั้งแรกนับไปแล้ว 1 ครั้ง','ต้องเป็น 7','ไม่ต้องเขียน refill บนฉลาก'],['Refill 5 times is incorrect การจ่ายครั้งแรกไม่นับเป็น refill'],C4P(25),'sl73b',S(73)),
  MC4('lab4','mid','ใบสั่งยาไม่ได้ระบุเวลา แต่ฉลากเติม "in the morning" เอง ข้อใดถูก','',['ผิด เภสัชกรเติมวิธีใช้เองไม่ได้','ถูก เพราะช่วยผู้ป่วย','ถูก ถ้าเป็นยาความดัน','ไม่มีผลอะไร'],['Sig: in the morning has been added ฉลากต้องตรงกับใบสั่งยา'],C4P(25),'sl73c',S(73)),
  MC4('lab4','mid','ฉลากยา Lipitor ไม่มีชื่อยาและความแรง 10 mg ข้อใดถูก','',['ผิด ฉลากต้องมีชื่อยาและความแรง','ถูก ไม่จำเป็นต้องมี','ใส่เฉพาะชื่อยาก็พอ','ใส่เฉพาะความแรงก็พอ'],['Rx calls for drug name/strength on label: an omission'],C4P(25),'sl73d',S(73))
  ]; }

const RXF=[['q.d. bid tid qid','วันละ 1 2 3 4 ครั้ง'],['ac pc hs','ก่อนอาหาร หลังอาหาร ก่อนนอน'],['stat prn','ทันที เมื่อมีอาการ'],['o.d. o.s. o.u.','ตาขวา ซ้าย ทั้งสองข้าง'],['tsp tbsp','5 mL กับ 15 mL'],['M. ft. / Disp.','ผสมทำเป็น / จ่าย'],['Sig.','เขียนลงฉลาก'],['จำนวนที่จ่าย','ต่อครั้ง × ความถี่ × วัน']];

/* ---------- จัดชุดข้อสอบ ---------- */
function genList(tps,n,diff){ const out=[],seen=new Set(); let guard=0;
  while(out.length<n&&guard++<n*30){ const t=tps[out.length%tps.length]; const lv=diff==='mix'?pick(['easy','mid','hard']):diff; const q=GEN[t]((t==='concept'||t==='con2'||t==='con3'||t==='con4'||t==='abb4')&&diff==='mix'?'mix':lv); if(seen.has(q.id)) continue; seen.add(q.id); out.push(q); }
  return shuf(out); }
function startQuiz(kind,o={}){
  const Z=ST.qz; let list,title,df0=o.lvIn||'';
  if(kind==='sheet'){ list=setSheet(); title='แบบฝึกหัดในชีท'; }
  else if(kind==='slide'){ list=setSlide(); title='ตัวอย่างในสไลด์'; }
  else if(/^(sh|sl):\d+$/.test(kind)){ const [k,n]=kind.split(':'); list=buildSet(k,+n); title=(k==='sh'?'แนวชีท':'แนวสไลด์')+' ชุดที่ '+n; }
  else if(/^th:/.test(kind)){ const c=kind.slice(3); const ids=CONCEPT.map((_,i)=>i).filter(i=>c==='all'||(c==='r')===CROM.has(i)); list=shuf([...ids.map(bConcept),...(c==='r'?[]:CFIG.map((_,i)=>bCylTheory(i)))]); title='ข้อช้อยทฤษฎี'+(c==='r'?' · เลขโรมัน':c==='s'?' · เลขนัยสำคัญ':''); o.stop=true; }
  else if(kind==='c2:th'){ list=shuf(CON2.map((_,i)=>bCon2(i))); title='ข้อช้อยทฤษฎีบทที่ 2'; o.stop=true; }
  else if(kind==='c2:sh'){ list=set2Sheet(); title='แบบฝึกหัดบทที่ 2'; o.stop=true; }
  else if(kind==='c3:th'){ list=shuf(CON3.map((_,i)=>bCon3(i))); title='ข้อช้อยทฤษฎีบทที่ 3'; o.stop=true; }
  else if(kind==='c3:sh'){ list=set3Sheet(); title='แบบฝึกหัด aliquot'; o.stop=true; }
  else if(kind==='c3:sl'){ list=set3Slide(); title='ตัวอย่างในสไลด์บทที่ 3'; o.stop=true; }
  else if(kind==='c4:th'){ list=shuf(CON4.map((_,i)=>bCon4(i))); title='ข้อช้อยทฤษฎีบทที่ 4'; o.stop=true; }
  else if(kind==='c4:ab'){ list=shuf(AB4.map((_,i)=>bAbb4(i,false))); title='ตัวย่อภาษาละตินทั้งหมด'; o.stop=true; }
  else if(kind==='c4:sh'){ list=set4Sheet(); title='แบบฝึกหัดใบสั่งยา'; o.stop=true; }
  else if(kind==='c4:sl'){ list=set4Slide(); title='ตัวอย่างในสไลด์บทที่ 4'; o.stop=true; }
  else if(kind==='c2:sl'){ list=set2Slide(); title='แบบฝึกในสไลด์บทที่ 2'; o.stop=true; }
  else if(kind==='wrong'){ const c=CH; list=shuf(Z.wrong.filter(x=>qch(x.t)===c).map(x=>Object.assign({},x))); if(!list.length) return PX.toast('ไม่มีข้อที่เคยผิด'); title='ข้อที่เคยผิด บทที่ '+c; }
  else { if(/^wp:/.test(kind)){ const k=kind.slice(3); o.tps=WPK.includes(k)?[k]:WPK; o.diff=k==='new'?'new':'mix'; o.title=k==='new'?'โจทย์ปัญหา ข้อที่ยังไม่ผ่าน':WPK.includes(k)?QT[k].n:'โจทย์ปัญหา 500 ข้อ · สุ่มคละ'; kind='gen'; }
    const tps=o.tps||Z.tps, df=o.diff||Z.diff; if(!tps.length) return PX.toast('เลือกอย่างน้อย 1 เรื่อง'); list=genList(shuf(tps),5,df); o.endless={tps,diff:df}; title=tps.length===1?QT[tps[0]].n:'สุ่มโจทย์ '+(qch(tps[0])>1?'บทที่ '+qch(tps[0])+' ':'')+lvT(df); if(o.title) title=o.title; else if(tps.every(t=>QT[t].ch==='wp')) title=tps.length===1?QT[tps[0]].n:'โจทย์ปัญหา 500 ข้อ'; }
  if(df0) title+=' '+lvT(df0);
  prep(list,0); PL.begin({kind,title,qs:list,inf:!!o.endless,endless:o.endless||null});
}
function qAs(q,i){ const Z=ST.qz; q.as=q.mcOnly?'mc':!q.mc?'type':Z.style==='mix'?(i%2?'mc':'type'):Z.style; }
function chkField(f,u){ if(f.vals){ const v=numIn(u,f.unit); if(isFinite(v)&&f.vals.some(x=>Math.abs(v-x)<=f.tol+Math.abs(x)*1e-9)) return true; } const c=[normNum(u),normRoman(u),normRange(u)]; return f.acc.some(a=>c.includes(a)); }

/* ---------- สรุปกฎก่อนสอบ ---------- */
const PRIME=[
 {id:'r1',qz:['XVII มีค่าเท่าไร',['17','15','22','12'],'X 10 + V 5 + I 1 + I 1 = 17 เรียงจากมากไปน้อยแล้วบวกกัน'],t:'เลขโรมันพื้นฐาน',tp:'r2a',pg:3,b:`<p>ระบบเลขโรมัน <b>ไม่มีเลข 0</b> มีสัญลักษณ์พื้นฐาน 8 ตัว เขียนตัวพิมพ์เล็กหรือใหญ่ก็ได้</p>
   <div class="pm-tb">${[['ss','½'],['I','1'],['V','5'],['X','10'],['L','50'],['C','100'],['D','500'],['M','1,000']].map(([a,b])=>`<span><b>${a}</b><small>${b}</small></span>`).join('')}</div>
   <p class="pm-tip">ท่อง I V X L C D M ค่าจะสลับ ×5 กับ ×2 ไปเรื่อยๆ</p>
   <h4>หลักการเพิ่ม (3 ข้อ ใช้พร้อมกัน)</h4><ol><li>เรียงจากค่ามากไปน้อย</li><li>นำค่าแต่ละตัวมาบวกกัน</li><li>ตัวเดียวกันซ้ำได้ไม่เกิน 3 ตัว</li></ol>
   <p class="pm-ex">CXII = 100 + 10 + 1 + 1 = 112 · MCCCLXVII = 1,000 + 300 + 50 + 10 + 5 + 2 = 1,367</p>`},
 {id:'r2',qz:['ข้อใดเขียน 9 ถูกต้อง',['IX','VIIII','IIX','XI'],'I ลบจาก X ได้ 10 − 1 = 9 (XI คือ 11 และห้ามซ้ำเกิน 3 ตัว)'],t:'หลักการลด',tp:'a2r',pg:4,b:`<p>เขียน<b>ตัวน้อยไว้หน้าตัวมาก</b>แล้วลบกัน มีกติกา 2 ข้อ</p><ol><li>ตัวลบมีแค่ <b>I, X, C</b></li><li>ลบได้จากเลขที่ค่าถัดไป 2 ค่าเท่านั้น</li></ol>
   <div class="pm-tb w">${[['I','V, X','IV 4 · IX 9'],['X','L, C','XL 40 · XC 90'],['C','D, M','CD 400 · CM 900']].map(([a,b,c])=>`<span><b>${a}</b><small>ลบจาก ${b}</small><small>${c}</small></span>`).join('')}</div>
   <p class="pm-warn">ห้ามเขียน IC แทน 99 ต้องเป็น XC + IX = <b>XCIX</b></p>`},
 {id:'r3',qz:['X̄ มีค่าเท่าไร',['10,000','1,000','100,000','100'],'X = 10 ขีดบนคูณ 1,000 จึงได้ 10,000'],t:'จำนวนมาก (ขีดบน)',tp:'a2r',pg:5,b:`<p>ไม่นิยมซ้ำ 4 ตัว (XXXX เขียน XL) ส่วนจำนวนเกิน 3,999 ให้<b>ขีดบนตัวอักษร = คูณ 1,000</b></p>
   <div class="pm-tb">${['V','X','L','C','D','M'].map((a,i)=>`<span><b>${romanHTML(a+'~')}</b><small>${['5,000','10,000','50,000','100,000','500,000','1,000,000'][i]}</small></span>`).join('')}</div>
   <p class="pm-ex">แยกก้อนหลักพันกับส่วนที่เหลือ: 7,240 = 7×1,000 + 240 → ${romanHTML('V~')}MM + CCXL = <b>${romanHTML('V~MMCCXL')}</b> (${romanHTML('I~')} = M)<br>2,530,000 = 2,530 × 1,000 → MMDXXX ขีดบนทั้งหมด = <b>${romanHTML('M~M~D~X~X~X~')}</b></p>
   <p class="pm-tip">วิธีพิมพ์ขีดบนในแอพ: กดปุ่ม <b>¯</b> หลังตัวอักษร หรือพิมพ์ _ นำหน้า เช่น _VMMCCXL</p>`},
 {id:'r4',qz:['XX × V เท่ากับเท่าไร',['100','25','105','200'],'แปลงก่อน 20 × 5 = 100 หรือ C'],t:'คำนวณเลขโรมัน',tp:'rcalc',pg:7,b:`<p>แปลงเป็นเลขอารบิกก่อน แล้วค่อยคำนวณ (ตอบเป็นอารบิกหรือโรมันก็ได้)</p>
   <p class="pm-ex">LXVII + CLXVI = 67 + 166 = <b>233</b> · MC × VIII = 1,100 × 8 = <b>8,800</b> · CM ÷ IX = 900 ÷ 9 = <b>100</b></p>`},
 {id:'s1',qz:['0.0230 มีเลขนัยสำคัญกี่ตัว',['3 ตัว','4 ตัว','5 ตัว','2 ตัว'],'0 นำหน้าไม่นับ เหลือ 2 3 0 โดย 0 ท้ายหลังจุดนับ = 3 ตัว'],t:'นับเลขนัยสำคัญ',tp:'sfcount',pg:8,b:`<ol class="pm-rules"><li><b>เลข 1 ถึง 9</b> นับเสมอ <small>1.212 → 4 ตัว</small></li><li><b>0 ระหว่างเลข</b> นับ <small>2002 → 4 · 200.01 → 5</small></li><li><b>0 ท้าย หลังจุดทศนิยม</b> นับ <small>12.50 → 4 · 0.1200 → 4</small></li><li><b>0 นำหน้าเลขตัวแรก</b> ไม่นับ <small>0.0023 → 2 · 0.00004 → 1</small></li><li><b>0 ท้ายจำนวนเต็ม</b> ไม่ชัด ตอบเป็นช่วง <small>2500 → 2-4 ตัว</small></li></ol>
   <p class="pm-tip">นับเร็ว: เริ่มที่เลขไม่ใช่ 0 ตัวแรกทางซ้าย นับไปจนสุดทางขวา ถ้าเป็น a × 10ⁿ นับเฉพาะ a เช่น 2566 × 10⁻⁴ → 4 ตัว</p>`},
 {id:'s2',qz:['กระบอกตวงขีดละ 1 mL ระดับอยู่กึ่งกลางระหว่าง 21 กับ 22 ควรบันทึกว่า',['21.5 mL','21 mL','22 mL','21.50 mL'],'อ่านได้ถึงหลักหน่วย 21 แล้วกะประมาณเพิ่ม 1 หลัก = 21.5 mL'],t:'บันทึกค่าจากการวัด',tp:'record',pg:10,b:`<div class="pm-fig">${cylSVG(10,34)}<div><p>อ่านถึง<b>ขีดที่ละเอียดที่สุด</b> แล้ว<b>ประมาณเพิ่มอีก 1 หลัก</b> ตัวสุดท้ายคือตัวที่ไม่แน่นอน</p>
   <p class="pm-ex">ขีดละ 10 mL ระดับเลยขีด 30 ไปประมาณ 4 → รายงาน <b>34 mL</b> (2 ตัว)<br>ขีดละ 1 mL ระดับอยู่ระหว่าง 34 กับ 35 → <b>34.5 mL</b> (3 ตัว)</p></div></div>
   <p class="pm-ex">ตวง 5 mL ด้วยขีดต่ำสุด 0.1 mL → <b>5.00 mL</b> · เครื่องชั่ง 0.001 g ชั่ง 60 mg → <b>0.0600 g</b> (ไม่ใช่ 0.06000)</p>`},
 {id:'s3',qz:['4.65 ต้องการเลขนัยสำคัญ 2 ตัว',['4.6','4.7','4.65','5'],'ตัวที่พิจารณาคือ 5 พอดี เลขหน้าคือ 6 เป็นคู่ จึงตัดทิ้ง ได้ 4.6'],t:'การปัดเลขตัวสุดท้าย',tp:'round',pg:11,b:`<p>ดู<b>ตัวเลขที่พิจารณา</b> = ตัวแรกที่จะถูกตัดทิ้ง</p>
   <div class="pm-rt">${[['มากกว่า 5','ปัดขึ้น','2.46 → 2.5'],['น้อยกว่า 5','ปัดลง','2.43 → 2.4'],['5 พอดี เลขหน้าคู่หรือ 0','ตัดทิ้ง','2.85 → 2.8'],['5 พอดี เลขหน้าคี่','ปัดขึ้น','3.975 → 3.98'],['5 แล้วมีเลขไม่ใช่ 0 ตาม','ปัดขึ้นเสมอ','0.2352 → 0.24'],['5 แล้วตามด้วย 0','เหมือนไม่มีเลขตาม','0.8250 → 0.82']].map(([a,b,c])=>`<div><span>${a}</span><b>${b}</b><small class="num">${c}</small></div>`).join('')}</div>
   <p class="pm-tip">กรณี 5 พอดี ให้ผลลงท้ายด้วยเลขคู่เสมอ</p>`},
 {id:'s4',qz:['1.25 + 3.1 ควรตอบอย่างไร',['4.4','4.35','4.3','4'],'ได้ 4.35 ต้องเหลือทศนิยม 1 ตำแหน่งตาม 3.1 ตัวที่พิจารณาคือ 5 พอดี เลขหน้า 3 เป็นคี่ ปัดขึ้นเป็น 4.4'],t:'คำนวณตามหลักเลขนัยสำคัญ',tp:'sfcalc',pg:14,b:`<div class="pm-two"><div><h4>บวก ลบ</h4><p>ผลลัพธ์มี<b>ตำแหน่งทศนิยม</b>เท่ากับตัวที่น้อยที่สุด</p><p class="pm-ex">51.43 + 2.0 = 53.43 → <b>53.4</b></p></div>
   <div><h4>คูณ หาร</h4><p>ผลลัพธ์มี<b>จำนวนเลขนัยสำคัญ</b>เท่ากับตัวที่น้อยที่สุด</p><p class="pm-ex">23.2 × 35.45 = 822.44 → <b>822</b></p></div></div>
   <p class="pm-warn">432.10 × 5.5 = 2,376.55 ต้องการ 2 ตัว ห้ามตอบ 24 ให้ตอบ <b>2.4 × 10³</b> (หรือ 2,400) · ปัดตอนท้ายครั้งเดียว</p>`},
 {id:'h1',t:'วิธีพิมพ์คำตอบในแอพ',tp:null,pg:null,b:`<ul class="pm-how"><li>ตัวพิมพ์เล็กหรือใหญ่ เว้นวรรคหรือพิมพ์ชิด ได้หมด ขอแค่ตัวอักษรครบและเรียงถูก</li><li>เลขโรมันขีดบน: ปุ่ม <b>¯</b> หลังตัวอักษร หรือ _ นำหน้า</li><li>ยกกำลังสิบ: <b>2.4x10^3</b> หรือ 2.4e3 หรือกดปุ่ม ×10^</li><li>ตอบเป็นช่วง: <b>2-4</b> หรือ 2 ถึง 4</li><li>ใส่หรือไม่ใส่หน่วยก็ได้ แต่เลข 0 ท้ายทศนิยมต้องครบ (5.00 ไม่เท่ากับ 5)</li></ul>`}
];
const PRIME_L=PRIME.filter(x=>x.tp);
const pmRead=()=>{ const R=ST.pm||{}; return PRIME_L.filter(x=>R[x.id]).length; };

/* ===================== ทำข้อสอบ ===================== */
const ansTxt=q=>q.fields.map(f=>(q.fields.length>1&&f.lab?esc(f.lab)+' ':'')+(q.plain?esc(f.show):showAns(f.show))+(f.unit?' '+f.unit:'')).join('<br>');
const F1={tx:esc,topic:q=>QT[q.t].n,lv:q=>LVN[q.lv]||'คละ',back:'./?tab=quiz',
  opt:(q,k)=>q.as==='mc'?(q.plain?esc(q.opts[k]):showAns(/^\d{4,}$/.test(q.opts[k])&&q.opts.some(x=>/^\d+,\d{3}/.test(x))?(+q.opts[k]).toLocaleString('en-US'):q.opts[k])):k===q.ans?ansTxt(q):esc((q.raw||[]).filter(Boolean).join(' และ ')),
  key:q=>q.as==='mc'?String(q.ans+1):q.fields.length>1?'<br>'+ansTxt(q):ansTxt(q),
  body:q=>`${q.src?`<p><small>${esc(q.src)}${q.no?' '+esc(q.no):''}</small></p>`:''}<p class="l">${esc(q.stem)}</p>${!q.fig&&!q.wp&&(q.bigHTML||q.big)?`<div class="bg">${q.bigHTML||esc(q.big)}</div>`:''}${fig(q)?`<div class="fg">${fig(q)}</div>`:''}`,
  exp:q=>`<ol>${q.exp.map(s=>`<li>${s}</li>`).join('')}</ol><button class="lk" type="button" data-act="bk" data-v="${q.pg||QT[q.t].pg}">เปิดหนังสือหน้า ${q.pg||QT[q.t].pg}</button>`,
  input:(q,lock)=>{ if(q.as==='mc') return ''; const rom=/^r/.test(q.fields[0].kind)&&q.fields[0].kind!=='range';
    return `<div class="flds">${q.fields.map((f,i)=>{ const ok=lock&&chkField(f,(q.raw||[])[i]||''); return `<div class="fld ${lock?ok?'ok':'no':''}"><label for="qi${i}">${esc(f.lab||'คำตอบ')}</label><div class="iw"><input class="inp qin" id="qi${i}" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="${rom?'text':'decimal'}" value="${esc((q.raw||[])[i]||'')}" ${lock?'disabled':''}>${f.unit?`<span>${f.unit}</span>`:''}</div>${lock?`<p class="rs">${ok?'ถูก':'ผิด คำตอบคือ '+showAns(f.show)}</p>`:''}</div>`; }).join('')}</div>
     ${lock?'':`<div class="kp" role="group" aria-label="ปุ่มช่วยพิมพ์">${(rom?'IVXLCDM'.split('').map(c=>[c,c]).concat([['̅','ขีดบน']]):q.fields[0].kind==='range'?[['-','ถึง (-)']]:[['x10^','×10^'],['-','−']]).map(k=>`<button type="button" data-k="${k[0]}">${k[1]}</button>`).join('')}<button type="button" data-k="BS">ลบ</button></div>${q.hint?`<p class="sub">${esc(q.hint)}</p>`:''}<div class="bts"><button class="btn lg" type="button" data-act="check">ตรวจคำตอบ</button></div>`}`; }};
function prep(list,at){ list.forEach((q,i)=>{ delete q.pick; delete q.raw; qAs(q,at+i); if(q.as==='mc'){ q.opts=q.mc.opts; q.ans=q.mc.ans; } else { delete q.opts; q.ans=0; } }); return list; }
function record(q,ok){
  const Z=ST.qz, k=q.t; Z.tp[k]=Z.tp[k]||{ok:0,all:0}; Z.tp[k].all++; Z.ans++;
  if(ok){ Z.tp[k].ok++; Z.ok++; Z.wrong=Z.wrong.filter(w=>w.id!==q.id); if(q.wp){ Z.wpOk=Z.wpOk||{}; Z.wpOk[q.id]=1; } }
  else if(!Z.wrong.some(w=>w.id===q.id)){ const c=Object.assign({},q); ['as','pick','raw','opts','ans','flag'].forEach(x=>delete c[x]); Z.wrong.unshift(c); Z.wrong=Z.wrong.slice(0,80); }
  save();
}
function check(){ const q=PL.Q.qs[PL.Q.i], ins=$$('.qin'), v=ins.map(x=>x.value); if(q.pick!=null) return;
  if(v.every(x=>!x.trim())){ PX.toast('พิมพ์คำตอบก่อน'); ins[0].focus(); return; }
  q.raw=v; q.pick=q.fields.every((f,i)=>chkField(f,v[i]))?0:-1; PL.mark(q); }
let FI=0;
document.addEventListener('focusin',e=>{ if(e.target.matches('.qin')) FI=$$('.qin').indexOf(e.target); });
document.addEventListener('pointerdown',e=>{ if(e.target.closest('[data-k]')) e.preventDefault(); });
document.addEventListener('keydown',e=>{ if(e.key!=='Enter'||!e.target.matches('.qin')) return; e.preventDefault(); const a=$$('.qin'), i=a.indexOf(e.target); if(i<a.length-1){ a[i+1].focus(); } else check(); });
document.addEventListener('click',e=>{ const b=e.target.closest('[data-k]'); if(!b) return; const x=$$('.qin')[FI]||$('.qin'), k=b.dataset.k; if(!x||x.disabled) return;
  const s=x.selectionStart??x.value.length, z=x.selectionEnd??x.value.length; let p;
  if(k==='BS'){ const cut=s!==z?0:s>1&&x.value[s-1]==='̅'?2:Math.min(1,s); p=s-cut; x.value=x.value.slice(0,p)+x.value.slice(z); } else { x.value=x.value.slice(0,s)+k+x.value.slice(z); p=s+k.length; }
  x.focus({preventScroll:true}); x.setSelectionRange(p,p); });

/* ===================== หน้าของวิชา ===================== */
const QS=new URLSearchParams(location.search), S=PX.SUBJ.calc; let TAB=QS.get('tab')||'home', CH=+QS.get('ch')||ST.exCh||1, WP=CH===9; if(WP) CH=2; if(!(CH>=1&&CH<=4)) CH=1;
const pageSrc=p=>`book/p-${String(p).padStart(3,'0')}.webp`;
const TABS=[['home','บทเรียน','#/subject/calc'],['quiz','ข้อสอบ','calc/?tab=quiz'],['prime','สรุปกฎก่อนสอบ','calc/?tab=prime']];
const tpsOf=ch=>Object.keys(QT).filter(k=>QT[k].ch!=='wp'&&qch(k)===ch), dk=()=>CH>1?'diff'+CH:'diff';
const GTB={1:['อ่านวิธีพิมพ์คำตอบ',[['เลขโรมันขีดบน','กดปุ่มขีดบนหลังตัวอักษร หรือพิมพ์ _ นำหน้า'],['ยกกำลังสิบ','2.4x10^3 หรือ 2.4e3'],['ตอบเป็นช่วง','2-4 หรือ 2 ถึง 4'],['ตัวพิมพ์และหน่วย','พิมพ์เล็กหรือใหญ่ก็ได้ ไม่ต้องใส่หน่วย']]],2:['ดูค่าแปลงหน่วยที่ต้องจำ',GOLD],3:['ดูสูตรของบทนี้',ALF],4:['ดูตัวย่อที่พบบ่อย',RXF]};
const SETS={1:()=>[['th:all','ข้อทฤษฎีทั้งหมด',CONCEPT.length+CFIG.length],['th:r','ข้อทฤษฎี เลขโรมัน',CROM.size],['th:s','ข้อทฤษฎี เลขนัยสำคัญ',CONCEPT.length+CFIG.length-CROM.size],['sheet','แบบฝึกหัดในชีท',setSheet().length],['slide','ตัวอย่างในสไลด์',setSlide().length]],
  2:()=>[['c2:th','ข้อทฤษฎีทั้งหมด',CON2.length],['c2:sh','แบบฝึกหัดในชีท',set2Sheet().length],['c2:sl','แบบฝึกในสไลด์',set2Slide().length]],
  3:()=>[['c3:th','ข้อทฤษฎีทั้งหมด',CON3.length],['c3:sh','แบบฝึกหัด aliquot',set3Sheet().length],['c3:sl','ตัวอย่างในสไลด์',set3Slide().length]],
  4:()=>[['c4:th','ข้อทฤษฎีทั้งหมด',CON4.length],['c4:ab','ตัวย่อภาษาละตินทั้งหมด',AB4.length],['c4:sh','แบบฝึกหัดใบสั่งยา',set4Sheet().length],['c4:sl','ตัวอย่างในสไลด์',set4Slide().length]]};
function vQuiz(v){
  const Z=ST.qz, T=Z.sets||{}, w=Z.wrong.filter(x=>qch(x.t)===CH).length, gt=GTB[CH], best=id=>T[id]?'ดีที่สุด '+PX.pct(T[id].best,T[id].n)+'%':'';
  const grid=(k,t)=>`<h3 style="margin-top:14px">${t}</h3><div class="qg">${Array.from({length:NSETS},(_,i)=>{ const b=T[k+':'+(i+1)]; return `<button type="button" class="${b?'d':''}" data-act="start" data-v="${k}:${i+1}" aria-label="${t} ชุดที่ ${i+1}${b?' ดีที่สุด '+PX.pct(b.best,b.n)+'%':''}">${i+1}</button>`; }).join('')}</div>`;
  const nOk=Object.keys(Z.wpOk||{}).length, B=CH===2?wpBank():[];
  document.title='ข้อสอบคำนวณ บทที่ '+CH+' | PayapD+';
  v.innerHTML=PX.band({crumbs:PX.crumbs('calc'),here:'ข้อสอบ',title:'ข้อสอบการคำนวณทางเภสัชกรรม',tabs:TABS,cur:'quiz'})+PX.exam({ch:CH,chapters:S.ch.map(c=>[c.id,'บทที่ '+c.id,`href="?tab=quiz&ch=${c.id}"`]),title:'บทที่ '+CH+' '+S.ch[CH-1].t,sub:'ตัวเลขสุ่มใหม่ทุกข้อ ตอบแล้วเห็นวิธีทำทันที หยุดเมื่อไรก็ได้',lv:Z[dk()]||'mix',go:'ch:'+CH,
    opt:PX.seg('วิธีตอบ',[['mix','สลับกัน'],['type','พิมพ์คำตอบ'],['mc','เลือกตัวเลือก']],Z.style,'data-act="style" data-v')+`<details class="more"><summary>${gt[0]}</summary><div class="tw"><table class="t"><tbody>${gt[1].map(r=>`<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}${r[2]?' ('+esc(r[2])+')':''}</td></tr>`).join('')}</tbody></table></div></details>`,
    topics:tpsOf(CH).map(k=>{ const s=Z.tp[k]; return {v:'tp:'+k,n:QT[k].n,st:s?PX.stT(s.all,s.ok):''}; }),
    after:`<section class="sec"><h2>ชุดทฤษฎีและแบบฝึกหัด</h2><p>โจทย์ชุดเดียวกับชีทและสไลด์</p><div class="rows">${SETS[CH]().map(x=>PX.pickRow({v:x[0],t:x[1],d:x[2]+' ข้อ',st:best(x[0])})).join('')}</div>${CH===1?`<details class="more"><summary>ชุดฝึกเพิ่ม 40 ชุด</summary><div>${grid('sh','แนวชีท')}${grid('sl','แนวสไลด์')}</div></details>`:''}</section>`+
     (CH===2?`<section class="sec" id="wp"><h2>โจทย์ปัญหา 500 ข้อ</h2><p>ข้อเขียนเติมคำตอบ เฉลยแบบเทียบบัญญัติไตรยางศ์ ทำถูกแล้ว ${nOk} ข้อ</p><div class="rows">${PX.pickRow({v:'wp:mix',t:'สุ่มจากทั้ง 500 ข้อ'})}${PX.pickRow({v:'wp:new',t:'เฉพาะข้อที่ยังไม่เคยทำถูก',d:'เหลือ '+(500-nOk)+' ข้อ',off:nOk>=500})}${WPK.map(k=>{ const L=B.filter(q=>q.t===k); return PX.pickRow({v:'wp:'+k,t:QT[k].n,st:'ถูกแล้ว '+L.filter(q=>(Z.wpOk||{})[q.id]).length+' จาก '+L.length}); }).join('')}</div></section>`:''),
    more:[{v:'wrong',t:'ทบทวนข้อที่เคยผิด',d:w?'มี '+w+' ข้อในบทนี้':'ยังไม่มีข้อที่ผิดในบทนี้',off:!w},{act:'bd',t:'เลือกหลายบทหรือหลายหัวข้อ',d:'จัดชุดเองได้'}]});
  if(WP){ WP=false; const e=$('#wp'); if(e) scrollTo(0,e.getBoundingClientRect().top+scrollY-12); }
}
const pmQ=s=>{ const L=shuf(s.qz[1].map((o,j)=>[o,j])); return `<fieldset class="fs" data-pmq="${s.id}"><legend>ลองตอบ</legend>${PX.paper({stem:s.qz[0],opts:L.map(x=>x[0])},'',{tx:esc,opt:(q,k)=>esc(q.opts[k])})}<div class="seg nm">${L.map((x,i)=>`<button type="button" data-act="pmo" data-v="${x[1]}" aria-label="ตอบข้อ ${i+1}">${i+1}</button>`).join('')}</div><div aria-live="polite"></div></fieldset>`; };
function vPrime(v){ const R=ST.pm||{}, n=pmRead();
  document.title='สรุปกฎก่อนสอบ | PayapD+';
  v.innerHTML=PX.band({crumbs:PX.crumbs('calc'),here:'สรุปกฎก่อนสอบ',title:'สรุปกฎก่อนสอบ บทที่ 1',sub:'เลขโรมันและเลขนัยสำคัญ อ่านแล้ว '+n+' จาก '+PRIME_L.length+' เรื่อง',tabs:TABS,cur:'prime'})+`<main id="main" class="wrap pg"><div class="art" style="max-width:820px">${PRIME.map((s,i)=>`<section class="pm" id="pm-${s.id}"><h2>${i+1}. ${s.t}</h2><div class="pm-b">${s.b}</div>
    ${s.qz?pmQ(s):''}
    ${s.tp?`<div class="bts"><button class="btn" type="button" data-act="start" data-v="tp:${s.tp}">ทำข้อสอบเรื่องนี้</button><button class="btn sec" type="button" data-act="bk" data-v="${s.pg}">เปิดหนังสือหน้า ${s.pg}</button><button class="btn sec" type="button" data-act="pmr" data-v="${s.id}" aria-pressed="${!!R[s.id]}">${R[s.id]?'อ่านจบแล้ว':'ทำเครื่องหมายว่าอ่านจบ'}</button></div>`:''}</section>`).join('')}</div></main>`; }
function vBook(v){ const m=document.createElement('main'); m.id='main'; v.replaceChildren(m); document.title='หนังสือคำนวณเภสัชกรรม | PayapD+'; PX.last('calc','read','calc/?tab=book','การคำนวณทางเภสัชกรรม');
  const chAt=p=>{ let c=1; S.ch.forEach((x,i)=>{ if(CHAPTERS[i].p<=p) c=x.id; }); return c; };
  PX.reader(m,{title:'การคำนวณทางเภสัชกรรม',n:80,src:pageSrc,w:1100,h:1557,start:+QS.get('page')||ST.bookPage,back:'../#/subject/calc',toc:CHAPTERS.flatMap(c=>c.toc.map(t=>['บทที่ '+c.id+' '+t.n.replace(/^ปก เล่ม.*/,'หน้าปก'),t.p])).map((t,i)=>i?t:['บทที่ 1 '+t[0].slice(8),1]),
    get pdf(){ return S.ch[0].pdf.f; },exam:{t:'ทำข้อสอบ',go:()=>location.href='?tab=quiz&ch='+chAt(ST.bookPage)},
    onPage:p=>{ ST.bookPage=p; save(); const b=m.querySelector('[data-pxdl]'); if(b) b.dataset.pxdl=S.ch[chAt(p)-1].pdf.f; }}); }
document.addEventListener('click',e=>{ const b=e.target.closest('[data-act]'); if(!b||b.disabled) return; const a=b.dataset.act, val=b.dataset.v, Z=ST.qz;
  const again=()=>{ const y=scrollY; PL.draw(); scrollTo(0,y); const n=$(`[data-act="${a}"][data-v="${val}"]`); if(n) n.focus({preventScroll:true}); };
  if(a==='check') check();
  else if(a==='bk') PX.page({p:+val,n:80,src:pageSrc});
  else if(a==='lv'){ Z[dk()]=val; save(); again(); }
  else if(a==='style'){ Z.style=val; save(); again(); }
  else if(a==='start'){ const k=val.split(':'), lv=TAB==='prime'?'mix':Z[dk()]||'mix'; if(k[0]==='ch') startQuiz('gen',{tps:tpsOf(+k[1]),diff:lv,title:'บทที่ '+k[1]+' '+S.ch[k[1]-1].t,lvIn:lv}); else if(k[0]==='tp') startQuiz('gen',{tps:[k[1]],diff:lv,title:QT[k[1]].n,lvIn:lv}); else startQuiz(val); }
  else if(a==='bd'){ const sv=Z.bd||{}; PKBuilder.open({eyebrow:'การคำนวณทางเภสัชกรรม PHT111',chapters:S.ch.map(c=>({id:c.id,n:c.t})),topics:Object.keys(QT).map(k=>({id:k,ch:qch(k),n:QT[k].n})),ch:sv.ch||[CH],tp:sv.tp||[],lv:Z[dk()]||'mix',onSave:s=>{ Z.bd={ch:s.ch.slice(),tp:s.tp.slice()}; Z[dk()]=s.lv; save(); },onStart:o=>startQuiz('gen',{tps:o.tps,diff:o.lv,title:o.title})}); }
  else if(a==='pmr'){ ST.pm=ST.pm||{}; if(ST.pm[val]) delete ST.pm[val]; else ST.pm[val]=1; save(); again(); }
  else if(a==='pmo'){ const f=b.closest('[data-pmq]'), s=PRIME.find(x=>x.id===f.dataset.pmq), ok=val==='0'; f.querySelectorAll('[data-act]').forEach(x=>{ x.disabled=true; if(x.dataset.v==='0') x.setAttribute('aria-pressed','true'); });
    f.lastElementChild.innerHTML=`<div class="exp pp ${ok?'good':'bad'}" style="margin-top:12px"><h3>${ok?'ถูกต้อง':'ยังไม่ถูก คำตอบคือ ข้อ '+([...f.querySelectorAll('[data-act]')].findIndex(x=>x.dataset.v==='0')+1)+': '+esc(s.qz[1][0])}</h3><p>${esc(s.qz[2])}</p></div>`; if(ok){ ST.pm=ST.pm||{}; ST.pm[s.id]=1; save(); } }
});
const PL=PX.player({id:'calc',key:'payap.calc.qz',name:'คำนวณเภสัชกรรม',el:'#app',f:F1,crumbs:PX.crumbs('calc').concat([['ข้อสอบ','calc/?tab=quiz&ch='+CH]]),focus:TAB==='book',page:v=>({quiz:vQuiz,prime:vPrime,book:vBook}[TAB])(v),record,
  more:Q=>{ let a=genList(shuf(Q.endless.tps),5,Q.endless.diff); const f=a.filter(q=>!Q.qs.some(x=>x.id===q.id)); if(f.length) a=f; return prep(a,Q.qs.length); },
  done:(Q,R)=>{ const Z=ST.qz; Z.last={title:R.title,ok:R.ok,n:R.n,t:R.d}; Z.hist=(Z.hist||[]); Z.hist.unshift(Z.last); Z.hist=Z.hist.slice(0,100);
    if(R.full&&!/^(gen|wrong|retry)/.test(R.kind)){ Z.sets=Z.sets||{}; const b=Z.sets[R.kind]; if(!b||R.ok>b.best) Z.sets[R.kind]={best:R.ok,n:R.n}; } save(); },
  after:q=>{ const x=$('.qin'); FI=0; if(x&&!x.disabled&&!matchMedia('(pointer:coarse)').matches) x.focus({preventScroll:true}); }});
F1.back='./?tab=quiz&ch='+CH;
if(!['quiz','prime','book'].includes(TAB)) location.replace('../#/subject/calc');
else { if(TAB==='quiz'&&ST.exCh!==CH){ ST.exCh=CH; save(); } PX.mount(TAB==='book'?'subjects':'exams'); PL.draw(); }
