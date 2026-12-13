// แปลงโจทย์ + ตัวเลือกของชุดดัดแปลง (ชุด 2 ขึ้นไป) เป็นรูป JPG พื้นขาว แบบหน้ากระดาษ ทปอ.
// ใช้หลัง build.py:  node tools/render_jpg.js   (build.py เรียกให้อัตโนมัติ)
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {chromium}=require(process.env.PW||'/opt/node22/lib/node_modules/playwright');
const A=path.resolve(__dirname,'..');
const appjs=fs.readFileSync(A+'/app.js','utf8');
const mf=appjs.match(/function esc\(s\)[^\n]*/)[0]+'\n'+appjs.slice(appjs.indexOf('/* เศษส่วนซ้อนระดับ HTML'),appjs.indexOf('/* ---------- ทำข้อสอบ'));
const H=s=>crypto.createHash('md5').update(s).digest('hex').slice(0,10);
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:760,height:600},deviceScaleFactor:1.5});
  await p.goto('file://'+A+'/tools/render.html');
  await p.addScriptTag({content:mf+';window.mathify=mathify;'});
  await p.evaluate(()=>document.fonts.ready);
  const only=process.argv[2];let made=0,kept=0;
  for(const f of fs.readdirSync(A+'/data').filter(f=>/^6[89]-\w+\.json$/.test(f))){
    const id=f.slice(0,-5);if(only&&id!==only)continue;
    const fp=A+'/data/'+f,ex=JSON.parse(fs.readFileSync(fp));
    const [yy,subj]=id.split('-');const dir=`img/${yy}/${subj}/v`;fs.mkdirSync(A+'/'+dir,{recursive:true});
    const isMath=/^math/.test(subj);const used=new Set();
    for(const set of ex.sets){if(set.n<2)continue;
      for(const q of set.q){if(!q.text)continue;
        const ch=(q.t==='mc'&&q.ch)?q.ch:null;
        const html=`<div class="paper rq"><div class="qrow"><span class="qno">${q.n}.</span><div class="qbody"><div class="qtext">${q.text}</div>${q.fig?'<div class="figslot"></div>':''}${ch?'<div class="chs">'+ch.map((c,i)=>`<div class="c"><span class="k">${i+1}.</span><span class="tx">${c}</span></div>`).join('')+'</div>':''}</div></div></div>`;
        const name=`${dir}/s${set.n}q${q.n}_${H(html+(q.fig||'')+isMath)}.jpg`;used.add(path.basename(name));
        if(!fs.existsSync(A+'/'+name)){
          await p.evaluate(([h,fig,m])=>{const o=document.getElementById('out');o.innerHTML=h;o.querySelectorAll('.qtext,.tx').forEach(e=>mathify(e,m));const s=o.querySelector('.figslot');if(s)s.innerHTML=fig;},[html,q.fig||'',isMath]);
          await p.evaluate(()=>document.fonts.ready);
          await (await p.$('#out')).screenshot({path:A+'/'+name,type:'jpeg',quality:82});made++;
        }else kept++;
        q.qimg=name;
        if(q.pass){const ph=`<div class="paper rp">${q.pass}</div>`;const pn=`${dir}/p_${H(ph)}.jpg`;used.add(path.basename(pn));
          if(!fs.existsSync(A+'/'+pn)){await p.evaluate(h=>{document.getElementById('out').innerHTML=h;},ph);await (await p.$('#out')).screenshot({path:A+'/'+pn,type:'jpeg',quality:82});made++;}
          q.passimg=pn;}
      }}
    for(const x of fs.readdirSync(A+'/'+dir))if(!used.has(x))fs.unlinkSync(A+'/'+dir+'/'+x);
    fs.writeFileSync(fp,JSON.stringify(ex));
  }
  console.log('made',made,'kept',kept);await b.close();
})();
