// Bóng bàn sân sau: pong-style paddle duel vs the computer
EXTRA.push({id:"paddle",title:{vi:"🏓 Bóng bàn sân sau",en:"🏓 Backyard paddle",zh:"🏓 后院乒乓"},
intro:{vi:"Kéo ngón tay ngang màn hình (hoặc phím ◀ ▶) để di chuyển vợt dưới. Đánh trúng mép vợt để bóng đi xéo. Ai được 7 điểm trước thì thắng.",en:"Drag across the screen (or use ◀ ▶) to move the bottom paddle. Hit with the edge of the paddle to angle the ball. First to 7 wins.",zh:"在屏幕上横向拖动（或用◀ ▶）移动下方球拍。用拍边击球可打出斜线。先得7分者胜。"},
make(){const g={running:false,padBelow:true},PW=72,PH=12;
 g.serve=d=>{g.b={x:W/2,y:H/2,vx:(Math.random()-.5)*4,vy:4*d};g.wait=40};
 g.reset=()=>{g.me=W/2;g.ai=W/2;g.s=[0,0];g.hold={l:false,r:false};g.trail=[];g.serve(1);g.flash=0};
 g.step=()=>{if(g.hold.l||keys.ArrowLeft)g.me-=7;if(g.hold.r||keys.ArrowRight)g.me+=7;g.me=Math.max(PW/2,Math.min(W-PW/2,g.me));
  const b=g.b,sp=3.3+g.s[0]*.25+g.s[1]*.15;const tgt=b.vy<0?b.x+(Math.sin(Date.now()/400)*18):W/2;g.ai+=Math.max(-sp,Math.min(sp,tgt-g.ai));g.ai=Math.max(PW/2,Math.min(W-PW/2,g.ai));
  if(g.flash)g.flash--;if(g.wait>0){g.wait--;return}
  b.x+=b.vx;b.y+=b.vy;g.trail.push([b.x,b.y]);if(g.trail.length>10)g.trail.shift();if(b.x<8||b.x>W-8){b.vx*=-1;b.x=Math.max(8,Math.min(W-8,b.x))}
  const hit=(px,py,dir)=>{if(Math.abs(b.y-py)<PH/2+8&&Math.abs(b.x-px)<PW/2+8&&Math.sign(b.vy)==dir){const off=(b.x-px)/(PW/2);const s=Math.min(11,Math.hypot(b.vx,b.vy)*1.05);b.vx=off*s*.75;b.vy=-dir*Math.sqrt(Math.max(9,s*s-b.vx*b.vx));g.flash=6}};
  hit(g.me,H-36,1);hit(g.ai,36,-1);
  if(b.y>H+10){g.s[1]++;g.trail=[];g.hud();if(g.s[1]>=7)return g.end();g.serve(1)}if(b.y<-10){g.s[0]++;g.trail=[];g.hud();if(g.s[0]>=7)return g.end();g.serve(-1)}};
 g.drag=px=>{g.me=px};
 const Y={vi:"Bạn",en:"You",zh:"你"}[LANG]||"You",A={vi:"Máy",en:"CPU",zh:"电脑"}[LANG]||"CPU";
 g.hud=()=>hud(`${Y} <b>${g.s[0]}</b> – <b>${g.s[1]}</b> ${A}`,`${T.best} <b>${store.get("paddle")}</b>`);
 g.end=()=>{g.running=false;const d=g.s[0]-g.s[1];if(g.s[0]>=7&&d>store.get("paddle"))store.set("paddle",d);g.hud();overlay(g.s[0]>=7?T.win:T.over,`${g.s[0]} – ${g.s[1]}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.strokeStyle=C.line;x.lineWidth=2;x.setLineDash([8,10]);x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.stroke();x.setLineDash([]);
  x.fillStyle=C.line;x.font="700 64px system-ui";x.textAlign="center";x.globalAlpha=.5;x.fillText(g.s[1],W/2,H/2-30);x.fillText(g.s[0],W/2,H/2+80);x.globalAlpha=1;
  x.fillStyle=C.mute;rr(g.ai-PW/2,36-PH/2,PW,PH,6);x.fill();x.fillStyle=g.flash?C.acc:C.ink;rr(g.me-PW/2,H-36-PH/2,PW,PH,6);x.fill();
  g.trail.forEach(([tx,ty],k)=>{x.globalAlpha=k/g.trail.length*.3;x.fillStyle=C.acc;x.beginPath();x.arc(tx,ty,6,0,7);x.fill()});x.globalAlpha=1;
  x.fillStyle=C.acc;x.beginPath();x.arc(g.b.x,g.b.y,8,0,7);x.fill()};
 g.key=()=>{};g.pad=[["◀",null,"l"],["▶",null,"r"]];return g}});
