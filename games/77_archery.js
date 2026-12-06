// Bắn cung giữa rừng: timing archery with a swaying sight and wind
EXTRA.push({id:"archery",title:{vi:"🎯 Bắn cung giữa rừng",en:"🎯 Bush archery",zh:"🎯 丛林射箭"},
intro:{vi:"Tâm ngắm đung đưa theo nhịp thở. Chạm màn hình (hoặc phím cách) đúng lúc để bắn. Nhớ trừ hao gió! 10 mũi tên, hồng tâm được 10 điểm.",en:"The sight sways as you breathe. Tap (or press space) at the right moment to shoot. Allow for the wind! Ten arrows, 10 points for the bullseye.",zh:"准星会随呼吸摆动。在合适的时机点击屏幕（或按空格）射箭。别忘了风的影响！共10支箭，正中靶心得10分。"},
make(){const g={running:false},TX=W/2,TY=190,RING=13;
 g.reset=()=>{g.arrows=10;g.score=0;g.t=0;g.hits=[];g.fly=null;g.newWind();g.last=null;g.ph=Math.random()*6};
 g.newWind=()=>{g.wind=Math.round((Math.random()*2-1)*10)/2};
 g.aim=()=>{const sp=1+(10-g.arrows)*.06,t=g.t*.035*sp+g.ph;return{x:TX+Math.sin(t*1.3)*52+Math.sin(t*3.1)*8,y:TY+Math.sin(t*1.9+1)*40+Math.cos(t*2.7)*6}};
 g.shoot=()=>{if(g.fly||g.arrows<=0)return;const a=g.aim();g.fly={sx:W/2,sy:H-40,tx:a.x+g.wind*6,ty:a.y+3,k:0};g.arrows--};
 g.tap=()=>g.shoot();g.key=k=>{if(k==" ")g.shoot()};
 g.step=()=>{g.t++;if(g.fly){g.fly.k+=.06;if(g.fly.k>=1){const f=g.fly,d=Math.hypot(f.tx-TX,f.ty-TY),pts=Math.max(0,10-Math.floor(d/RING));g.score+=pts;g.hits.push({x:f.tx,y:f.ty,p:pts,t:0});g.last=pts;g.fly=null;g.hud();g.newWind();if(g.arrows<=0)setTimeout(()=>g.end(),700)}}g.hits.forEach(h=>h.t++)};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · 🏹 <b>${g.arrows}</b>`,`${T.best} <b>${store.get("archery")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("archery"))store.set("archery",g.score);g.hud();overlay(g.score>=80?T.win:T.over,`${T.score}: ${g.score}/100`,T.again)};
 g.draw=()=>{const sky=x.createLinearGradient(0,0,0,H);sky.addColorStop(0,C.sky);sky.addColorStop(1,"#dfe9c8");x.fillStyle=sky;x.fillRect(0,0,W,H);
  x.fillStyle="#9bb77a";for(let i=0;i<7;i++){x.beginPath();x.ellipse(i*60,340,70,40,0,Math.PI,0);x.fill()}
  for(const[tx,s]of[[30,1],[330,1.1],[70,.7],[290,.75]]){x.fillStyle="#d8d0c4";x.fillRect(tx-3*s,250-60*s,6*s,90*s);x.fillStyle="#6f8f55";x.beginPath();x.arc(tx,240-70*s,30*s,0,7);x.arc(tx-18*s,250-55*s,22*s,0,7);x.arc(tx+18*s,250-55*s,22*s,0,7);x.fill()}
  x.fillStyle="#b9cf95";x.fillRect(0,330,W,H-330);
  x.strokeStyle="#7a5a3a";x.lineWidth=5;x.beginPath();x.moveTo(TX-40,TY+120);x.lineTo(TX-22,TY+40);x.moveTo(TX+40,TY+120);x.lineTo(TX+22,TY+40);x.stroke();
  const cols=["#fffdf8","#fffdf8","#26221e","#26221e","#3a8fd8","#3a8fd8","#d1362f","#d1362f","#f6c90e","#f6c90e"];
  for(let i=0;i<10;i++){const r=RING*(10-i);x.fillStyle=cols[i];x.beginPath();x.arc(TX,TY,r,0,7);x.fill();x.strokeStyle=i==2||i==3?"#777":"#26221e";x.lineWidth=.8;x.stroke()}
  x.fillStyle="#26221e";x.beginPath();x.arc(TX,TY,1.5,0,7);x.fill();
  for(const h of g.hits){x.strokeStyle="#5a3d22";x.lineWidth=2.5;x.beginPath();x.moveTo(h.x,h.y);x.lineTo(h.x+7,h.y+12);x.stroke();x.fillStyle=C.acc;x.beginPath();x.moveTo(h.x+7,h.y+12);x.lineTo(h.x+3,h.y+18);x.lineTo(h.x+11,h.y+16);x.fill();
   if(h.t<50){x.globalAlpha=1-h.t/50;x.fillStyle=h.p>=9?C.acc:C.ink;x.font="900 22px system-ui";x.textAlign="center";x.fillText(h.p?"+"+h.p:"✗",h.x,h.y-14-h.t*.4);x.globalAlpha=1}}
  if(g.fly){const f=g.fly,e=f.k,px=f.sx+(f.tx-f.sx)*e,py=f.sy+(f.ty-f.sy)*e-Math.sin(e*Math.PI)*40,sc=1-e*.6;x.save();x.translate(px,py);x.rotate(Math.atan2(f.ty-f.sy,f.tx-f.sx)+Math.PI/2);x.scale(sc,sc);
   x.strokeStyle="#5a3d22";x.lineWidth=3;x.beginPath();x.moveTo(0,-22);x.lineTo(0,22);x.stroke();x.fillStyle="#555";x.beginPath();x.moveTo(0,-28);x.lineTo(-4,-20);x.lineTo(4,-20);x.fill();x.fillStyle=C.acc;x.fillRect(-4,16,8,8);x.restore()}
  else if(g.arrows>0&&g.running){const a=g.aim();x.strokeStyle=C.acc;x.lineWidth=2;x.beginPath();x.arc(a.x,a.y,14,0,7);x.moveTo(a.x-22,a.y);x.lineTo(a.x-6,a.y);x.moveTo(a.x+6,a.y);x.lineTo(a.x+22,a.y);x.moveTo(a.x,a.y-22);x.lineTo(a.x,a.y-6);x.moveTo(a.x,a.y+6);x.lineTo(a.x,a.y+22);x.stroke()}
  x.fillStyle=C.card;rr(W/2-70,20,140,34,17);x.fill();x.fillStyle=C.ink;x.textAlign="center";x.textBaseline="middle";x.font="700 14px system-ui";
  const wv=g.wind,arrow=wv>0?"→".repeat(Math.ceil(Math.abs(wv)/2)):wv<0?"←".repeat(Math.ceil(Math.abs(wv)/2)):"·";x.fillText(`🍃 ${arrow} ${Math.abs(wv).toFixed(1)}`,W/2,37);
  x.strokeStyle="#6b4a2a";x.lineWidth=4;x.beginPath();x.arc(W/2,H-20,46,Math.PI*1.15,Math.PI*1.85);x.stroke();x.strokeStyle="#eee";x.lineWidth=1;x.beginPath();x.moveTo(W/2-38,H-46);x.lineTo(W/2,H-28+(g.fly?0:6));x.lineTo(W/2+38,H-46);x.stroke()};
 g.pad=[];return g}});
