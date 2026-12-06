// Che mưa đá: tap to open shields that pop falling hail before it hits the houses (classic missile-defence genre, own art)
EXTRA.push({id:"hail",title:{vi:"🧊 Che mưa đá",en:"🧊 Hailstorm shield",zh:"🧊 冰雹护盾"},
intro:{vi:"Mưa đá đang rơi xuống bốn mái nhà trong phố. Chạm lên trời để bung một tấm khiên, viên đá nào chạm khiên sẽ vỡ. Tối đa 3 khiên cùng lúc. Mất cả bốn mái là thua!",en:"Hail is falling on the four roofs of your street. Tap the sky to burst open a shield; any hailstone it touches shatters. Up to 3 shields at once. Lose all four roofs and it's over!",zh:"冰雹正砸向街上的四座屋顶。点击天空张开护盾，碰到护盾的冰雹会碎裂。同时最多3个护盾。四座屋顶全毁就输了！"},
make(){const GY=H-60;const g={running:false};
 g.reset=()=>{g.h=[0,1,2,3].map(i=>({x:45+i*90,ok:true}));g.ice=[];g.sh=[];g.bits=[];g.score=0;g.wave=1;g.left=8;g.t=0};
 function spawn(){const tg=g.h.filter(h=>h.ok);if(!tg.length)return;const h=tg[Math.random()*tg.length|0],sx=20+Math.random()*(W-40),v=.55+g.wave*.12+Math.random()*.25,dx=h.x-sx,dy=GY-8,l=Math.hypot(dx,dy);g.ice.push({x:sx,y:-6,sx,sy:-6,vx:dx/l*v,vy:dy/l*v});g.left--}
 g.tap=(px,py)=>{if(py>GY-20||g.sh.length>=3)return;g.sh.push({x:px,y:py,r:2,t:0})};
 g.step=()=>{g.t++;if(g.left>0&&g.t%Math.max(18,70-g.wave*6)==0)spawn();
  if(g.left<=0&&!g.ice.length){g.wave++;g.left=8+g.wave*2;g.score+=g.h.filter(h=>h.ok).length*10;g.hud()}
  g.sh.forEach(s=>{s.t++;s.r=s.t<24?s.t*1.6:Math.max(0,38-(s.t-24)*1.2)});g.sh=g.sh.filter(s=>s.r>0||s.t<24);
  g.ice.forEach(i=>{i.x+=i.vx;i.y+=i.vy;if(g.sh.some(s=>Math.hypot(s.x-i.x,s.y-i.y)<s.r+4)){i.dead=1;g.score+=5;burst(i.x,i.y,"#9fd8ff")}
   else if(i.y>=GY-8){i.dead=1;const h=g.h.find(h=>h.ok&&Math.abs(h.x-i.x)<34);if(h){h.ok=false;burst(h.x,GY-14,C.acc)}}});
  g.ice=g.ice.filter(i=>!i.dead);g.bits.forEach(b=>{b.x+=b.vx;b.y+=b.vy;b.vy+=.15;b.t--});g.bits=g.bits.filter(b=>b.t>0);
  if(g.h.every(h=>!h.ok))g.end();g.hud()};
 function burst(px,py,c){for(let k=0;k<10;k++)g.bits.push({x:px,y:py,vx:(Math.random()-.5)*4,vy:-Math.random()*3,t:30,c})}
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ${{vi:"Đợt",en:"Wave",zh:"波次"}[LANG]||"Wave"} <b>${g.wave}</b>`,`${T.best} <b>${store.get("hail")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("hail"))store.set("hail",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{const sky=x.createLinearGradient(0,0,0,GY);sky.addColorStop(0,"#5b6b7a");sky.addColorStop(1,C.sky);x.fillStyle=sky;x.fillRect(0,0,W,H);
  x.fillStyle="rgba(255,255,255,.18)";for(let k=0;k<4;k++){x.beginPath();x.ellipse(60+k*90,22+(k%2)*10,70,20,0,0,7);x.fill()}
  x.fillStyle=C.card;x.fillRect(0,GY,W,H-GY);x.fillStyle="#30b158";x.fillRect(0,GY,W,6);
  g.h.forEach(h=>{x.save();x.translate(h.x,GY);if(h.ok){x.fillStyle="#f3efe6";rr(-24,-26,48,26,4);x.fill();x.fillStyle=C.acc;x.beginPath();x.moveTo(-30,-24);x.lineTo(0,-46);x.lineTo(30,-24);x.closePath();x.fill();x.fillStyle="#7fb6d9";rr(-14,-18,10,10,2);x.fill();rr(4,-18,10,10,2);x.fill()}
   else{x.fillStyle=C.mute;rr(-24,-12,48,12,3);x.fill()}x.restore()});
  g.ice.forEach(i=>{x.strokeStyle="rgba(255,255,255,.5)";x.lineWidth=1;x.beginPath();x.moveTo(i.sx,i.sy);x.lineTo(i.x,i.y);x.stroke();x.fillStyle="#eaf6ff";x.beginPath();x.arc(i.x,i.y,4.5,0,7);x.fill();x.strokeStyle="#9fd8ff";x.stroke()});
  g.sh.forEach(s=>{x.fillStyle="rgba(255,90,54,.18)";x.strokeStyle=C.acc;x.lineWidth=2.5;x.beginPath();x.arc(s.x,s.y,s.r,Math.PI,0);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(s.x,s.y);x.lineTo(s.x,s.y+s.r*.6);x.stroke()});
  g.bits.forEach(b=>{x.fillStyle=b.c;x.globalAlpha=b.t/30;x.fillRect(b.x,b.y,3,3);x.globalAlpha=1});
  x.fillStyle=C.mute;x.font="600 12px sans-serif";x.textAlign="right";x.fillText("🛡️ "+(3-g.sh.length),W-8,GY+30)};
 g.key=()=>{};g.pad=[];return g}});
