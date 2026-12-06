// Echidna qua đường: road-crossing genre (lanes of traffic and floating logs), own art
EXTRA.push({id:"cross",title:{vi:"🦔 Nhím echidna qua đường",en:"🦔 Echidna crossing",zh:"🦔 针鼹过马路"},
intro:{vi:"Đưa chú echidna qua đường và qua sông về tổ. Vuốt hoặc dùng nút mũi tên. Né xe, nhảy lên khúc gỗ trôi. Mỗi lần về tổ, xe chạy nhanh hơn!",en:"Guide the echidna across the road and the creek to its burrow. Swipe or use the arrows. Dodge the cars and hop on the floating logs. Each trip home, traffic speeds up!",zh:"带针鼹穿过马路和小溪回到洞里。滑动或用方向键。躲开汽车，跳上漂浮的木头。每回一次家，车速就会加快！"},
make(){const g={running:false},S=30,CO=12,RO=16,OY=0;
 // rows from top: 0 home, 1-5 creek, 6 grass, 7-13 road, 14-15 grass start
 const LN=[null,{t:"w",v:1.0,len:3,gap:3},{t:"w",v:-1.4,len:2,gap:3},{t:"w",v:.8,len:4,gap:4},{t:"w",v:-1.2,len:3,gap:3},{t:"w",v:1.6,len:2,gap:4},null,{t:"r",v:-1.2,len:1,gap:4},{t:"r",v:1.6,len:2,gap:5},{t:"r",v:-2,len:1,gap:5},{t:"r",v:1,len:1,gap:3},{t:"r",v:-1.4,len:2,gap:4},{t:"r",v:2.2,len:1,gap:6},{t:"r",v:-.9,len:1,gap:3},null,null];
 const CAR=["#ff5a36","#0a84ff","#ffcd00","#30b158","#5e5ce6"];
 g.reset=()=>{g.score=0;g.lives=3;g.lvl=1;g.home=[];build();spawn()};
 function build(){g.lanes=LN.map((l,r)=>{if(!l)return null;const it=[];let px=-Math.random()*S*3;while(px<W+S*8){it.push({x:px,w:l.len*S,c:CAR[(Math.random()*5)|0]});px+=(l.len+l.gap+(Math.random()*2|0))*S}return {...l,it,span:px}})}
 function spawn(){g.p={c:6,r:15,x:6*S+S/2,y:15*S+S/2,dead:0};g.best=15}
 function mv(dx,dy){const p=g.p;if(p.dead)return;p.c=Math.max(0,Math.min(CO-1,Math.round((p.x-S/2)/S)+dx));p.r=Math.max(0,Math.min(RO-1,p.r+dy));p.x=p.c*S+S/2;if(p.r<g.best){g.best=p.r;g.score+=1;g.hud()}
  if(p.r==0){const slot=Math.round(p.c/2.4);if(g.home.includes(slot)||Math.abs(p.c-slot*2.4-1)>1.4){die();return}g.home.push(slot);g.score+=20;if(g.home.length>=5){g.home=[];g.lvl++;g.score+=50}g.hud();spawn()}}
 function die(){if(g.p.dead)return;g.p.dead=40;g.lives--;g.hud()}
 g.step=()=>{const sp=1+(g.lvl-1)*.25;g.lanes.forEach(l=>{if(!l)return;l.it.forEach(o=>{o.x+=l.v*sp;if(l.v>0&&o.x>W+S)o.x-=l.span;if(l.v<0&&o.x+o.w<-S)o.x+=l.span})});
  const p=g.p;if(p.dead){if(--p.dead==0){if(g.lives<=0)return g.end();spawn()}return}
  const l=g.lanes[p.r];if(l){const on=l.it.find(o=>p.x>o.x+4&&p.x<o.x+o.w-4);if(l.t=="r"&&on)die();if(l.t=="w"){if(!on)die();else{p.x+=l.v*sp;if(p.x<4||p.x>W-4)die()}}}};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ${T.lives} <b>${"♥".repeat(Math.max(0,g.lives))}</b>`,`${T.best} <b>${store.get("cross")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("cross"))store.set("cross",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{for(let r=0;r<RO;r++){const y=r*S,l=LN[r];x.fillStyle=r==0?"#5c8a3a":l?(l.t=="w"?"#7cc4e4":"#5a5a5f"):"#9bc46a";x.fillRect(0,y,W,S);
   if(l&&l.t=="r"&&LN[r+1]&&LN[r+1].t=="r"){x.strokeStyle="#ddd";x.setLineDash([12,10]);x.lineWidth=2;x.beginPath();x.moveTo(0,y+S);x.lineTo(W,y+S);x.stroke();x.setLineDash([])}}
  for(let k=0;k<5;k++){const cx=(k*2.4+1)*S+S/2;x.fillStyle=g.home.includes(k)?C.acc:"#3f6328";x.beginPath();x.ellipse(cx,S/2+2,16,11,0,0,7);x.fill();if(g.home.includes(k)){x.fillStyle="#fff";x.font="16px serif";x.textAlign="center";x.textBaseline="middle";x.fillText("🦔",cx,S/2+2)}}
  g.lanes.forEach((l,r)=>{if(!l)return;const y=r*S;l.it.forEach(o=>{if(l.t=="w"){x.fillStyle="#9a6a3c";rr(o.x,y+5,o.w,S-10,9);x.fill();x.strokeStyle="#7a4f28";x.lineWidth=1.5;for(let k=o.x+14;k<o.x+o.w-6;k+=18){x.beginPath();x.arc(k,y+S/2,3,0,7);x.stroke()}}
   else{x.fillStyle=o.c;rr(o.x+2,y+5,o.w-4,S-10,8);x.fill();x.fillStyle="rgba(255,255,255,.75)";const f=l.v>0?o.x+o.w-12:o.x+5;x.fillRect(f,y+8,6,S-16);x.fillStyle="#141414";x.fillRect(o.x+6,y+3,8,3);x.fillRect(o.x+o.w-14,y+3,8,3);x.fillRect(o.x+6,y+S-6,8,3);x.fillRect(o.x+o.w-14,y+S-6,8,3)}})});
  const p=g.p,y=p.r*S+S/2;x.save();x.translate(p.x,y);if(p.dead){x.globalAlpha=p.dead/40;x.rotate(p.dead/6)}
  x.fillStyle="#6b4a2b";x.beginPath();x.ellipse(0,2,11,9,0,0,7);x.fill();x.strokeStyle="#f3e2c0";x.lineWidth=2;for(let a=-2.6;a<=-.5;a+=.35){x.beginPath();x.moveTo(Math.cos(a)*7,2+Math.sin(a)*6);x.lineTo(Math.cos(a)*14,2+Math.sin(a)*12);x.stroke()}
  x.fillStyle="#3a2814";x.beginPath();x.ellipse(0,-6,3,6,0,0,7);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(-3,-2,1.6,0,7);x.arc(3,-2,1.6,0,7);x.fill();x.restore()};
 g.key=k=>{const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k];if(m)mv(...m)};
 g.swipe=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?mv(Math.sign(dx),0):mv(0,Math.sign(dy));
 g.tap=(px,py)=>{const p=g.p,dx=px-p.x,dy=py-(p.r*S+S/2);if(Math.hypot(dx,dy)<14)return;Math.abs(dx)>Math.abs(dy)?mv(Math.sign(dx),0):mv(0,Math.sign(dy))};
 g.padBelow=true;g.pad=[["◀",()=>mv(-1,0)],["▲",()=>mv(0,-1)],["▼",()=>mv(0,1)],["▶",()=>mv(1,0)]];return g}});
