// Đập wombat: whack-a-mole genre; wombats pop out of burrows, avoid the echidna
EXTRA.push({id:"wombat",title:{vi:"🔨 Chào wombat",en:"🔨 Boop the wombat",zh:"🔨 敲袋熊"},
intro:{vi:"Chạm nhẹ vào mũi những chú wombat thò lên khỏi hang (chúng chỉ bị nhột thôi!). Tránh chạm vào thú lông nhím. Bạn có 30 giây.",en:"Tap the noses of wombats popping out of their burrows (they're only tickled!). Don't touch the echidna. You have 30 seconds.",zh:"轻点从洞里探出头的袋熊鼻子（它们只是被挠痒痒！）。别碰针鼹。你有30秒。"},
make(){const g={running:false},HO=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)HO.push({x:70+c*110,y:150+r*105});
 g.reset=()=>{g.h=HO.map(()=>({t:0,up:0,kind:0,hit:0}));g.score=0;g.time=30*60;g.spawn=0;g.fx=[]};
 g.step=()=>{g.time--;if(g.time<=0)return g.end();g.spawn--;const sp=Math.max(18,48-g.score);if(g.spawn<=0){g.spawn=sp;const free=g.h.filter(h=>!h.t);if(free.length){const h=free[Math.random()*free.length|0];h.t=Math.max(40,90-g.score*1.5);h.kind=Math.random()<.18?1:0;h.hit=0}}
  g.h.forEach(h=>{if(h.t>0){h.t--;h.up=Math.min(1,h.up+.18)}else h.up=Math.max(0,h.up-.2);if(h.hit>0)h.hit--});g.fx=g.fx.filter(f=>--f.t>0);if(g.time%30==0)g.hud()};
 g.tap=(px,py)=>{g.h.forEach((h,i)=>{const o=HO[i];if(h.t>0&&!h.hit&&Math.abs(px-o.x)<42&&py>o.y-62&&py<o.y+16){h.hit=12;h.t=6;if(h.kind){g.score=Math.max(0,g.score-3);g.fx.push({x:o.x,y:o.y-60,s:"-3",t:30})}else{g.score++;g.fx.push({x:o.x,y:o.y-60,s:"+1",t:30})}g.hud()}})};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ⏱ <b>${Math.ceil(g.time/60)}</b>`,`${T.best} <b>${store.get("wombat")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("wombat"))store.set("wombat",g.score);g.hud();overlay({vi:"Hết giờ!",en:"Time's up!",zh:"时间到！"}[LANG],`${T.score}: ${g.score}`,T.again)};
 function wombat(h){x.fillStyle="#8b6a4f";x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.ellipse(0,-26,30,28,0,0,7);x.fill();x.stroke();x.beginPath();x.arc(-20,-48,7,0,7);x.arc(20,-48,7,0,7);x.fill();
  x.fillStyle=C.ink;if(h.hit){x.lineWidth=2.5;x.beginPath();x.moveTo(-14,-34);x.lineTo(-6,-30);x.moveTo(14,-34);x.lineTo(6,-30);x.stroke()}else{x.beginPath();x.arc(-10,-32,3,0,7);x.arc(10,-32,3,0,7);x.fill()}
  x.fillStyle="#3d2b1f";x.beginPath();x.ellipse(0,-20,10,7,0,0,7);x.fill();if(h.hit){x.fillStyle="#ff9eb5";x.beginPath();x.arc(-18,-20,5,0,7);x.arc(18,-20,5,0,7);x.fill()}}
 function echidna(h){x.fillStyle="#3d2b1f";for(let a=-2.8;a<=-.3;a+=.25){x.beginPath();x.moveTo(Math.cos(a)*22,-22+Math.sin(a)*22);x.lineTo(Math.cos(a)*38,-22+Math.sin(a)*38);x.lineTo(Math.cos(a+.12)*22,-22+Math.sin(a+.12)*22);x.fill()}
  x.fillStyle="#c9a27a";x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.ellipse(0,-22,26,22,0,0,7);x.fill();x.stroke();x.fillStyle=C.ink;x.beginPath();x.arc(-9,-28,2.5,0,7);x.arc(9,-28,2.5,0,7);x.fill();x.strokeStyle=C.ink;x.lineWidth=4;x.beginPath();x.moveTo(0,-18);x.lineTo(0,-4);x.stroke()}
 g.draw=()=>{x.fillStyle="#cfe3c2";x.fillRect(0,0,W,H);x.fillStyle="#b9d4a8";for(let i=0;i<14;i++){x.beginPath();x.arc((i*71)%W,(i*137)%H,18,0,7);x.fill()}
  g.h.forEach((h,i)=>{const o=HO[i];x.fillStyle="#6b4a2e";x.beginPath();x.ellipse(o.x,o.y,44,14,0,0,7);x.fill();
   if(h.up>0){x.save();x.beginPath();x.rect(o.x-60,o.y-120,120,120);x.clip();x.translate(o.x,o.y+62*(1-h.up));h.kind?echidna(h):wombat(h);x.restore()}
   x.fillStyle="#a07a52";x.beginPath();x.ellipse(o.x,o.y+4,46,10,0,0,Math.PI);x.fill()});
  g.fx.forEach(f=>{x.globalAlpha=f.t/30;x.fillStyle=f.s[0]=="+"?C.acc:C.ink;x.font="800 22px sans-serif";x.textAlign="center";x.fillText(f.s,f.x,f.y-(30-f.t));x.globalAlpha=1})};
 g.key=k=>{const n=+k;if(n>=1&&n<=9){const o=HO[n-1];g.tap(o.x,o.y-30)}};g.pad=[];return g}});
