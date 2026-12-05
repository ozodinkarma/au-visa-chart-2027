"""Generate visa_chart_2027.html from visa_data.json (keeps the chart and the app in sync)."""
import json, sys
from pathlib import Path
here = Path(__file__).parent
data = json.loads((here / "visa_data.json").read_text(encoding="utf-8"))
blob = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
html = r"""<!DOCTYPE html>
<html lang="vi" id="root"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Visa chart Úc 2027</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
/* VOICE: a careful legal reference card, clinical and calm
   IDEA: the visa label in a passport: grid of fields, a stamp, machine-readable strip
   PICTURE: a large "visa label" holding the 2026-27 thresholds, stamped with the as-at date
   COLOUR and TYPE: passport blue ground, paper white, one red-earth stamp; Archivo + Inter
   LAYOUT: label band full width, then filter row and the chart as a stacking table, then changes, points, sources */
:root{color-scheme:light dark;--bg:light-dark(#f6f7f9,#0d1b2e);--ink:light-dark(#0d1b2e,#e9eef5);--mut:light-dark(#4b5b70,#9fb0c6);--card:light-dark(#fff,#13263f);--line:light-dark(#d9dfe7,#24395a);--blue:#123a6b;--stamp:#d4472a;--chip:light-dark(#e7edf5,#1b3254)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:Archivo,Inter,sans-serif;line-height:1.08;text-wrap:balance;margin:0 0 .4em}
h1{font-size:clamp(32px,5vw,50px);font-weight:800}h2{font-size:26px;font-weight:700;margin-top:1.2em}
.band{padding:clamp(28px,4vw,56px) max(5vw,16px)}.wrap{max-width:1240px;margin:0 auto}
.hero{background:var(--blue);color:#fff}.hero p{color:#cfdbea;max-width:68ch}
.label{position:relative;margin-top:24px;background:#f3f6fa;color:#0d1b2e;border-radius:14px;padding:22px clamp(16px,3vw,32px) 0;box-shadow:0 18px 40px rgba(0,0,0,.35);overflow:hidden}
.label .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:18px 28px}
.f small{display:block;font-size:13px;color:#4b5b70}.f b{font:800 clamp(26px,3.4vw,38px)/1.1 Archivo,sans-serif;white-space:nowrap}
.f span{font-size:13px;color:#4b5b70}
.stampx{position:absolute;right:clamp(12px,3vw,36px);top:14px;border:3px solid var(--stamp);color:var(--stamp);border-radius:10px;padding:6px 12px;font:700 15px Archivo,sans-serif;transform:rotate(-8deg);background:#f3f6facc}
.mrz{margin:22px calc(-1*clamp(16px,3vw,32px)) 0;padding:10px clamp(16px,3vw,32px);background:#e3e9f1;font:500 13px ui-monospace,monospace;letter-spacing:.06em;overflow-wrap:anywhere;color:#2c3e57}
.warn{border-left:4px solid var(--stamp);background:var(--card);padding:12px 16px;border-radius:8px;margin:0 0 18px;max-width:900px}
.langs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:18px}.lb{min-height:40px;padding:0 14px;border-radius:20px;border:1px solid #6f8db5;background:transparent;color:#fff;font:600 14px Inter,sans-serif;cursor:pointer}.lb[aria-pressed=true]{background:#fff;color:#123a6b}
.ctl{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px}
.ctl input{font:16px Inter,sans-serif;padding:10px 14px;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--ink);min-height:44px;flex:1 1 220px}
.chip{min-height:44px;padding:0 14px;border-radius:22px;border:1px solid var(--line);background:var(--chip);color:var(--ink);font:500 15px Inter,sans-serif;cursor:pointer}
.chip[aria-pressed=true]{background:var(--blue);color:#fff;border-color:var(--blue)}
button:focus-visible,input:focus-visible{outline:3px solid var(--stamp);outline-offset:2px}
table{width:100%;border-collapse:collapse;background:var(--card);border-radius:12px;overflow:hidden}
th,td{text-align:left;vertical-align:top;padding:12px;border-bottom:1px solid var(--line);font-size:14.5px}
th{font:600 13px Inter,sans-serif;color:var(--mut);background:var(--chip)}
td ul{margin:0;padding-left:1.1em}td li{margin:2px 0}
.sc{font:800 20px Archivo,sans-serif;white-space:nowrap}.fee{white-space:nowrap;text-align:right;font-weight:600}
.chk{color:var(--stamp);font-weight:700}.mut{color:var(--mut);font-size:13px}
.new li{color:light-dark(#7a2a18,#ffb4a2)}
.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:24px}
.box{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px 18px}
.pts td,.pts th{font-size:14px;padding:7px 10px}.pts td:last-child{text-align:right}
a{color:light-dark(#0f4c9a,#8fc2ff)}
.scroll{overflow-x:auto}
@media(max-width:600px){table{font-size:13px}.stack thead{display:none}.stack tr{display:grid;padding-block:10px}.stack td{display:flow-root;border:0;padding:3px 0;padding-inline-start:8em;text-align:start}.stack td::before{content:attr(data-l);float:inline-start;width:7.5em;margin-inline-start:-8em;white-space:normal;color:var(--mut);font-size:12px}.stack td:empty{display:none}.stack tr{border-bottom:1px solid var(--line);padding-inline:12px}.stampx{position:static;display:inline-block;margin-bottom:10px}}
</style><script>new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})</script></head><body>
<header class="band hero"><div class="wrap">
<div class="langs" role="group" aria-label="Language"><button class="lb" data-lang="vi">Tiếng Việt</button><button class="lb" data-lang="en">English</button><button class="lb" data-lang="zh">中文</button></div>
<h1 data-i="h1"></h1>
<p data-i="lead"></p>
<p data-i="credit" style="font-size:15px;color:#fff;opacity:.9;margin-top:6px"></p>
<div class="label" role="img" aria-label="Các ngưỡng chính 2026–27">
<div class="stampx" id="stamp"></div>
<div class="grid" id="th"></div>
<div class="mrz" id="mrz"></div>
</div></div></header>
<main class="band"><div class="wrap">
<p class="warn" id="disc"></p>
<h2 style="margin-top:0" data-i="tbl"></h2>
<div class="ctl"><input id="q" type="search" placeholder="" aria-label="Search"><div id="chips" class="ctl" style="margin:0"></div></div>
<p class="mut" id="feenote"></p>
<table class="stack"><thead><tr><th data-i="c0"></th><th data-i="c1"></th><th data-i="c2"></th><th data-i="c3"></th><th data-i="c4"></th><th data-i="c5"></th></tr></thead><tbody id="rows"></tbody></table>
<p class="mut" data-i="warn"></p>
<div class="cols">
<section><h2 data-i="sysh"></h2><div class="box" id="sys"></div></section>
<section><h2 data-i="ptsh"></h2><div class="box"><p class="mut" id="ptnote"></p><div class="scroll"><table class="pts" id="pts"></table></div></div></section>
</div>
<h2 data-i="srch"></h2><ul id="src"></ul>
</div></main>
<script id="data" type="application/json">__DATA__</script>
<script>{
const D=JSON.parse(document.getElementById('data').textContent);
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=v=>Number(v).toLocaleString('en-AU');
const UI={
vi:{credit:'🎓 Đồ án tốt nghiệp của Liam Nguyen, sinh viên ngành Luật Di trú và Thạc sĩ Trí tuệ nhân tạo',h1:'Visa chart Úc 2027: những gì đã đổi so với chart cũ',lead:'Bảng ôn tập các visa chính theo Schedule 1 và Schedule 2, Migration Regulations 1994, cập nhật ngưỡng lương và lệ phí từ 1/7/2026 cùng các thay đổi tháng 10 và 11/2026.',tbl:'Bảng visa',q:'Tìm subclass, tên, tiêu chí…',c0:'Subclass',c1:'Visa',c2:'Sch 1 item · nơi nộp',c3:'Phí từ 1/7/2026 (AUD)',c4:'Tiêu chí chính (Sch 2)',c5:'Mới thay đổi',warn:'⚠ = chưa đối chiếu được với nguồn 2026; kiểm tra lại trong Migration Regulations hiện hành.',sysh:'Thay đổi của hệ thống',ptsh:'Points test (Schedule 6D, đang áp dụng)',srch:'Nguồn',stamp:'Cập nhật',check:'Kiểm tra',none:'Không có visa nào khớp.',plan:'Kế hoạch PR 2026–27',planu:'chỗ, 132.240 Skill',yr:'AUD/năm',pt:'điểm',agemax:'Tuổi tối đa (dưới)',ptsl:'Điểm tối thiểu 189/190/491',
 pr:['Tuổi','Tiếng Anh Proficient / Superior','Kinh nghiệm nước ngoài (3/5/8 năm)','Kinh nghiệm tại Úc (1/3/5/8 năm)','Tổng điểm kinh nghiệm tối đa','Tiến sĩ / Cử nhân-Thạc sĩ / Diploma-nghề','Specialist education (STEM nghiên cứu)','Australian study / Professional year / NAATI CCL / Regional study','Độc thân hoặc vợ/chồng là công dân-PR; hoặc vợ/chồng skilled','Vợ/chồng có Competent English','Đề cử 190 / 491'],each:'5 mỗi mục',crit:'Tiêu chí',pts:'Điểm',old:'Visa chart cũ (Victoria University, khoảng 2019–2020) trong thư mục dự án'},
en:{credit:'🎓 Graduation project by Liam Nguyen, Migration Law student and Master of Artificial Intelligence',h1:'Australian visa chart 2027: what changed since the old chart',lead:'Revision chart of the main visas under Schedule 1 and Schedule 2 of the Migration Regulations 1994, updated with salary thresholds and fees from 1 July 2026 and the October–November 2026 changes.',tbl:'Visa table',q:'Search subclass, name, criteria…',c0:'Subclass',c1:'Visa',c2:'Sch 1 item · where to apply',c3:'Fee from 1 Jul 2026 (AUD)',c4:'Key criteria (Sch 2)',c5:'Recent changes',warn:'⚠ = not confirmed against 2026 sources; check the current Migration Regulations.',sysh:'System-wide changes',ptsh:'Points test (Schedule 6D, in force)',srch:'Sources',stamp:'Updated',check:'Check',none:'No visa matches.',plan:'PR program 2026–27',planu:'places, 132,240 Skill',yr:'AUD/year',pt:'points',agemax:'Age limit (under)',ptsl:'Minimum points 189/190/491',
 pr:['Age','English Proficient / Superior','Overseas employment (3/5/8 yrs)','Australian employment (1/3/5/8 yrs)','Employment points cap','Doctorate / Bachelor-Masters / Diploma-trade','Specialist education (STEM research)','Australian study / Professional year / NAATI CCL / Regional study','Single or partner is citizen-PR; or skilled partner','Partner with Competent English','Nomination 190 / 491'],each:'5 each',crit:'Criterion',pts:'Points',old:'Old visa chart (Victoria University, c. 2019–2020) in the project folder'},
zh:{credit:'🎓 移民法专业学生、人工智能硕士 Liam Nguyen 的毕业设计作品',h1:'2027澳洲签证一览表：与旧表相比的变化',lead:'依据《1994年移民条例》附表1和附表2整理的主要签证复习表，已更新2026年7月1日起的薪资门槛和费用，以及2026年10–11月的变化。',tbl:'签证表',q:'搜索类别、名称、标准…',c0:'类别',c1:'签证',c2:'附表1条款 · 递交地点',c3:'2026年7月1日起费用（澳元）',c4:'主要标准（附表2）',c5:'最新变化',warn:'⚠ = 未能与2026年资料核实，请核对现行《移民条例》。',sysh:'制度性变化',ptsh:'打分表（附表6D，现行）',srch:'资料来源',stamp:'更新于',check:'待核实',none:'没有匹配的签证。',plan:'2026–27永居计划',planu:'个名额，技术类132,240',yr:'澳元/年',pt:'分',agemax:'年龄上限（未满）',ptsl:'189/190/491最低分',
 pr:['年龄','英语 Proficient / Superior','海外工作经验（3/5/8年）','澳洲工作经验（1/3/5/8年）','工作经验分数上限','博士 / 学士-硕士 / 文凭-技工','专业教育（STEM研究型）','澳洲学习 / 职业年 / NAATI CCL / 偏远地区学习','单身或配偶为公民-永居；或技术配偶','配偶有Competent英语','提名 190 / 491'],each:'各5分',crit:'标准',pts:'分数',old:'项目文件夹中的旧签证表（维多利亚大学，约2019–2020年）'}};
let lang='vi';try{const s=localStorage.getItem('vc-lang');if(UI[s])lang=s}catch(_){}
const L=x=>(x&&typeof x==='object'&&!Array.isArray(x))?(x[lang]??x.vi):x;
const T=D.thresholds_2026_27;
const groups=[...new Set(D.visas.map(v=>v.group.vi))];let on=new Set(groups),q='';
const chips=document.getElementById('chips');
chips.addEventListener('click',ev=>{const b=ev.target.closest('.chip');if(!b)return;const g=groups[b.dataset.i];on.has(g)?on.delete(g):on.add(g);b.setAttribute('aria-pressed',on.has(g));draw()});
document.getElementById('q').addEventListener('input',ev=>{q=ev.target.value.toLowerCase();draw()});
document.querySelector('.langs').addEventListener('click',ev=>{const b=ev.target.closest('.lb');if(!b)return;lang=b.dataset.lang;try{localStorage.setItem('vc-lang',lang)}catch(_){}render()});
const li=a=>a&&a.length?`<ul>${a.map(x=>`<li>${e(x)}</li>`).join('')}</ul>`:'';
function draw(){const u=UI[lang];const rows=D.visas.filter(v=>on.has(v.group.vi)&&(!q||JSON.stringify(v).toLowerCase().includes(q)));
document.getElementById('rows').innerHTML=rows.length?rows.map(v=>`<tr><td class="sc">${e(v.subclass)}</td><td><b>${e(v.name_en)}</b>${lang!=='en'?'<br>'+e(L(v.name)):''}<br><span class="mut">${e(L(v.type))} · ${e(L(v.group))}</span></td><td>${e(L(v.sch1))}${v.sch1_verify==='check'?' <span class="chk">⚠</span>':''}<br><span class="mut">${e(L(v.location))}</span></td><td class="fee">${v.vac?n(v.vac):`<span class="chk">${e(u.check)}</span>`}${L(v.vac_note)?`<br><span class="mut" style="white-space:normal;font-weight:400">${e(L(v.vac_note))}</span>`:''}</td><td>${li(L(v.key_criteria))}</td><td class="new">${li(L(v.changes))}</td></tr>`).join(''):`<tr><td colspan="6">${e(u.none)}</td></tr>`}
function render(){const u=UI[lang];
document.getElementById('root').lang=lang==='zh'?'zh-Hans':lang;document.title=lang==='vi'?'Visa chart Úc 2027':lang==='en'?'Australian visa chart 2027':'2027澳洲签证一览表';
for(const b of document.querySelectorAll('.lb'))b.setAttribute('aria-pressed',b.dataset.lang===lang);
for(const el of document.querySelectorAll('[data-i]'))el.textContent=u[el.dataset.i];
document.getElementById('q').placeholder=u.q;
document.getElementById('stamp').textContent=u.stamp+' '+D.meta.as_at.split('-').reverse().join('/');
const show=[['CSIT','CSIT (482 Core, 186)',u.yr],['SSIT','SSIT (482 Specialist)',u.yr],['TSMIT','TSMIT (494)',u.yr],['POINTS_PASS',u.ptsl,u.pt],['SKILLED_AGE',u.agemax,'189/190/491/186']];
document.getElementById('th').innerHTML=show.map(([k,l,un])=>`<div class="f"><small>${e(l)}</small><b>${n(T[k].value)}</b><br><span>${e(un)}</span></div>`).join('')+`<div class="f"><small>${e(u.plan)}</small><b>185,000</b><br><span>${e(u.planu)}</span></div>`;
document.getElementById('mrz').textContent='VISA<AUS<<2027<<CSIT<'+T.CSIT.value+'<<SSIT<'+T.SSIT.value+'<<ART<REPLACED<AAT<<482<SID<<<<<<<<';
document.getElementById('disc').textContent=L(D.meta.disclaimer);
document.getElementById('feenote').textContent=L(D.meta.fee_note);
chips.innerHTML=groups.map((g,i)=>`<button class="chip" aria-pressed="${on.has(g)}" data-i="${i}">${e(L(D.visas.find(v=>v.group.vi===g).group))}</button>`).join('');
draw();
document.getElementById('sys').innerHTML=D.system_changes.map(c=>`<p><b>${e(L(c.topic))}.</b> ${e(L(c.text))}${c.verify==='check'?' <span class="chk">⚠</span>':''}</p>`).join('');
const P=D.points_test_schedule_6D;document.getElementById('ptnote').textContent=L(P.note);
const vals=[P.age.map(a=>a[0]+'–'+a[1]+': '+a[2]).join(' · '),'10 / 20','5 / 10 / 15','5 / 10 / 15 / 20',P.employment_cap,'20 / 15 / 10',P.specialist_education,u.each,'10','5','5 / 15'];
document.getElementById('pts').innerHTML=`<tr><th>${e(u.crit)}</th><th>${e(u.pts)}</th></tr>`+u.pr.map((r,i)=>`<tr><td>${e(r)}</td><td>${e(vals[i])}</td></tr>`).join('');
document.getElementById('src').innerHTML=Object.values(D.sources).filter(s=>s.url.startsWith('http')).map(s=>`<li><a href="${e(s.url)}">${e(s.title)}</a></li>`).join('')+`<li>${e(u.old)}</li>`;
}
render();
}</script></body></html>"""
out = here / "visa_chart_2027.html"
out.write_text(html.replace("__DATA__", blob), encoding="utf-8")
print(out, out.stat().st_size)
