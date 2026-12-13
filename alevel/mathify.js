(function(){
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


window.mathify=mathify;document.addEventListener('DOMContentLoaded',function(){document.querySelectorAll('.q p, .q li, .cur, .sol, .fcard, .exp').forEach(function(el){if(!el.closest('.done')){mathify(el,false);el.classList.add('done');}});});})();
