// Dơi bay qua hang: one-button cave flyer; hold to climb, let go to drop, steer a little fruit bat through a narrowing limestone cave, own art
EXTRA.push({id:"cavefly",title:{vi:"🦇 Dơi bay qua hang",en:"🦇 Fruit bat cave run",zh:"🦇 果蝠穿洞"},
intro:{vi:"Giữ nút ▲ (hoặc phím cách, mũi tên lên) để dơi bay lên, thả ra để hạ xuống. Bay xuyên qua hang đá vôi càng lúc càng hẹp, tránh trần, đáy và nhũ đá. Ăn quả sung để cộng điểm.",en:"Hold ▲ (or space / up arrow) to climb and let go to drop. Fly through a limestone cave that keeps narrowing, avoiding the roof, floor and stalactites. Grab figs for bonus points.",zh:"按住▲（或空格/上方向键）让果蝠上升，松开就下降。穿过越来越窄的石灰岩洞，避开洞顶、洞底和钟乳石。吃无花果加分。"},
make(){const g={running:false},SEG=8,tr=o=>o[LANG]||o.en;
 g.reset=()=>{g.cave=[];g.mid=H/2;g.gap=250;for(let i=0;i<=W/SEG+2;i++)g.cave.push({t:H/2-125,b:H/2+125});g.y=H/2;g.vy=0;g.dist=0;g.score=0;g.obs=[];g.figs=[];g.t=0;g.parts=[];g.hold={l:false}};
 const up=()=>g.hold.l||keys[" "]||keys["ArrowUp"]||keys["w"];
 function grow(){g.gap=Math.max(118,250-g.dist/40);g.mid+=(Math.random()-.5)*26;g.mid=Math.max(g.gap/2+20,Math.min(H-g.gap/2-20,g.mid));const last=g.cave[g.cave.length-1],t=last.t+(g.mid-g.gap/2-last.t)*.25,b=last.b+(g.mid+g.gap/2-last.b)*.25;g.cave.push({t,b})}
 g.step=()=>{g.t++;const sp=2.6+Math.min(3,g.dist/2500);g.dist+=sp;g.off=(g.off||0)+sp;while(g.off>=SEG){g.off-=SEG;g.cave.shift();grow();
   if(Math.random()<.03+g.dist/200000){const c=g.cave[g.cave.length-1],top=Math.random()<.5;g.obs.push({x:W+SEG,top,len:22+Math.random()*Math.min(60,(c.b-c.t)*.35)})}
   if(Math.random()<.02){const c=g.cave[g.cave.length-1];g.figs.push({x:W+SEG,y:c.t+30+Math.random()*(c.b-c.t-60)})}}
  g.obs.forEach(o=>o.x-=sp);g.figs.forEach(f=>f.x-=sp);g.obs=g.obs.filter(o=>o.x>-20);
  g.vy+=up()?-.34:.24;g.vy=Math.max(-4.5,Math.min(4.2,g.vy));g.y+=g.vy;
  const BX=90,i=Math.floor((BX+g.off)/SEG),c=g.cave[i]||g.cave[0];
  if(g.y-8<c.t||g.y+8>c.b)return g.crash();
  for(const o of g.obs){if(Math.abs(o.x-BX)<12){const ci=g.cave[Math.floor((o.x+g.off)/SEG)]||c;if(o.top?g.y-8<ci.t+o.len:g.y+8>ci.b-o.len)return g.crash()}}
  g.figs=g.figs.filter(f=>{if(Math.hypot(f.x-BX,f.y-g.y)<18){g.score+=25;g.parts.push({x:f.x,y:f.y,t:0});return false}return f.x>-20});
  g.parts.forEach(p=>p.t++);g.parts=g.parts.filter(p=>p.t<30);if(g.t%10==0)g.hud()};
 g.crash=()=>{g.score+=Math.floor(g.dist/20);g.end()};
 g.hud=()=>hud(`${tr({vi:"Quãng đường",en:"Distance",zh:"距离"})} <b>${Math.floor((g.dist||0)/20)} m</b> · ${T.score} <b>${g.score||0}</b>`,`${T.best} <b>${store.get("cavefly")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("cavefly"))store.set("cavefly",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{const gr=x.createLinearGradient(0,0,0,H);gr.addColorStop(0,"#2b2440");gr.addColorStop(1,"#14121f");x.fillStyle=gr;x.fillRect(0,0,W,H);
  x.fillStyle="#8a6f5a";x.beginPath();x.moveTo(0,0);g.cave.forEach((c,i)=>x.lineTo(i*SEG-(g.off||0),c.t));x.lineTo(W+20,0);x.fill();
  x.beginPath();x.moveTo(0,H);g.cave.forEach((c,i)=>x.lineTo(i*SEG-(g.off||0),c.b));x.lineTo(W+20,H);x.fill();
  x.strokeStyle="#c9a98a";x.lineWidth=2;x.beginPath();g.cave.forEach((c,i)=>x.lineTo(i*SEG-(g.off||0),c.t));x.stroke();x.beginPath();g.cave.forEach((c,i)=>x.lineTo(i*SEG-(g.off||0),c.b));x.stroke();
  g.obs.forEach(o=>{const c=g.cave[Math.floor((o.x+(g.off||0))/SEG)]||g.cave[0];x.fillStyle="#b89a80";x.beginPath();if(o.top){x.moveTo(o.x-10,c.t);x.lineTo(o.x+10,c.t);x.lineTo(o.x,c.t+o.len)}else{x.moveTo(o.x-10,c.b);x.lineTo(o.x+10,c.b);x.lineTo(o.x,c.b-o.len)}x.fill()});
  g.figs.forEach(f=>{x.fillStyle="#8e44ad";x.beginPath();x.arc(f.x,f.y,7,0,7);x.fill();x.fillStyle="#30b158";x.fillRect(f.x-1,f.y-11,2,5)});
  g.parts.forEach(p=>{x.globalAlpha=1-p.t/30;x.fillStyle="#ffd60a";x.font="700 14px system-ui";x.textAlign="center";x.fillText("+25",p.x,p.y-p.t);x.globalAlpha=1});
  const fl=Math.sin(g.t*(up()?.6:.3))*7;x.save();x.translate(90,g.y);x.rotate(Math.max(-.4,Math.min(.4,g.vy*.06)));x.fillStyle="#1d1b26";x.strokeStyle="#ff5a36";x.lineWidth=1.5;
  x.beginPath();x.moveTo(-4,0);x.quadraticCurveTo(-16,-10-fl,-26,-2+fl*.4);x.quadraticCurveTo(-18,2,-10,6);x.closePath();x.fill();x.stroke();
  x.beginPath();x.moveTo(4,0);x.quadraticCurveTo(16,-10-fl,26,-2+fl*.4);x.quadraticCurveTo(18,2,10,6);x.closePath();x.fill();x.stroke();
  x.fillStyle="#5a3e2b";x.beginPath();x.ellipse(0,1,8,9,0,0,7);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(-3,-2,1.6,0,7);x.arc(3,-2,1.6,0,7);x.fill();x.restore()};
 g.key=()=>{};g.hold={l:false};g.pad=[["▲",null,"l"]];return g}});
