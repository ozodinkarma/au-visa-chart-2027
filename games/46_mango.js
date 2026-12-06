// Hứng xoài: catch-the-falling-fruit arcade (drag the basket), golden mangoes, avoid falling seed pods, own art
EXTRA.push({id:"mango",title:{vi:"🥭 Hứng xoài mùa hè",en:"🥭 Summer mango catch",zh:"🥭 夏日接芒果"},
intro:{vi:"Kéo ngón tay (hoặc giữ ◀ ▶) để di chuyển rổ. Xoài thường +1, xoài vàng óng +5, đồng hồ cát làm mọi thứ rơi chậm lại. Né quả thông và tổ ong: trúng 3 lần là hết lượt. Bắt liên tiếp không rơi quả nào để nhân điểm.",en:"Slide your finger (or hold ◀ ▶) to move the basket. Mangoes +1, golden mangoes +5, and the hourglass slows everything down. Dodge pine cones and beehives: three hits and you're out. Catch in a row without dropping any for a combo bonus.",zh:"滑动手指（或按住◀ ▶）移动篮子。普通芒果+1，金芒果+5，沙漏能让一切变慢。躲开松果和蜂巢：被砸三次就结束。连续接住不掉落可获得连击加成。"},
make(){const g={running:false},tr=o=>o[LANG]||o.en,BW=74,BY=H-58;
 g.reset=()=>{g.bx=W/2;g.tx=null;g.items=[];g.score=0;g.lives=3;g.t=0;g.combo=0;g.slow=0;g.pops=[];g.shake=0};
 g.drag=px=>{g.tx=px};
 function spawn(){const lvl=g.t/1800,r=Math.random(),k=r<.07?"gold":r<.1?"slow":r<.28+Math.min(.18,lvl*.05)?"bad":"m";
  g.items.push({x:20+Math.random()*(W-40),y:-20,v:1.8+Math.random()*1.2+lvl*.9,k,e:k=="gold"?"🥭":k=="slow"?"⏳":k=="bad"?(Math.random()<.5?"🌰":"🐝"):"🥭",r:0,vr:(Math.random()-.5)*.08})}
 g.step=()=>{g.t++;const L=keys.ArrowLeft||keys.a||g.hold.l,R=keys.ArrowRight||keys.d||g.hold.r;
  if(L||R){g.tx=null;g.bx+=(R-L)*7}else if(g.tx!=null)g.bx+=(g.tx-g.bx)*.35;g.bx=Math.max(BW/2,Math.min(W-BW/2,g.bx));
  const every=Math.max(16,46-g.t/120|0);if(g.t%every==0)spawn();const sp=g.slow>0?.45:1;if(g.slow>0)g.slow--;if(g.shake>0)g.shake--;
  for(const it of g.items){it.y+=it.v*sp;it.r+=it.vr;
   if(!it.done&&it.y>BY-12&&it.y<BY+14&&Math.abs(it.x-g.bx)<BW/2+6){it.done=1;
    if(it.k=="bad"){g.lives--;g.combo=0;g.shake=12;g.pops.push({x:it.x,y:BY,t:0,s:"−♥",c:C.ink});if(g.lives<=0)return g.end()}
    else if(it.k=="slow"){g.slow=300;g.pops.push({x:it.x,y:BY,t:0,s:"⏳",c:C.acc})}
    else{g.combo++;const v=(it.k=="gold"?5:1)*(1+Math.floor(g.combo/10));g.score+=v;g.pops.push({x:it.x,y:BY,t:0,s:"+"+v,c:it.k=="gold"?"#e0a800":C.acc})}g.hud()}
   if(!it.done&&it.y>H+20){it.done=1;if(it.k=="m"||it.k=="gold")g.combo=0}}
  g.items=g.items.filter(it=>!it.done);g.pops.forEach(p=>p.t++);g.pops=g.pops.filter(p=>p.t<40)};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ${T.lives} <b>${"♥".repeat(Math.max(0,g.lives))}</b>${g.combo>=10?` · ×${1+Math.floor(g.combo/10)}`:""}`,`${T.best} <b>${store.get("mango")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("mango"))store.set("mango",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.save();if(g.shake)x.translate((Math.random()-.5)*6,0);const grd=x.createLinearGradient(0,0,0,H);grd.addColorStop(0,C.sky||C.card);grd.addColorStop(1,C.paper);x.fillStyle=grd;x.fillRect(-5,0,W+10,H);
  x.fillStyle="#30b158";x.globalAlpha=.85;for(let i=0;i<7;i++){x.beginPath();x.arc(i*60,-10,48,0,7);x.fill()}x.globalAlpha=1;
  if(g.slow>0){x.fillStyle="rgba(10,132,255,.08)";x.fillRect(0,0,W,H)}
  x.fillStyle=C.line;x.fillRect(0,BY+22,W,H-BY-22);
  x.textAlign="center";x.textBaseline="middle";g.items.forEach(it=>{x.save();x.translate(it.x,it.y);x.rotate(it.r);
   if(it.k=="gold"){x.shadowColor="#ffd60a";x.shadowBlur=16}x.font=it.k=="gold"?"30px serif":"26px serif";x.fillText(it.e,0,0);x.restore()});
  const b=g.bx;x.fillStyle="#b07a4a";x.beginPath();x.moveTo(b-BW/2,BY-8);x.lineTo(b+BW/2,BY-8);x.lineTo(b+BW/2-10,BY+20);x.lineTo(b-BW/2+10,BY+20);x.closePath();x.fill();
  x.strokeStyle="rgba(255,255,255,.35)";x.lineWidth=2;for(let k=0;k<3;k++){x.beginPath();x.moveTo(b-BW/2+4+k*2,BY-1+k*7);x.lineTo(b+BW/2-4-k*2,BY-1+k*7);x.stroke()}
  x.fillStyle=C.acc;rr(b-BW/2-4,BY-12,BW+8,7,4);x.fill();
  g.pops.forEach(p=>{x.globalAlpha=1-p.t/40;x.fillStyle=p.c;x.font="800 18px system-ui";x.fillText(p.s,p.x,p.y-30-p.t)});x.globalAlpha=1;x.restore()};
 g.hold={l:false,r:false};g.key=()=>{};g.pad=[["◀",null,"l"],["▶",null,"r"]];g.padBelow=true;return g}});
