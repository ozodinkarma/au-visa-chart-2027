// Tuần tra trời đêm: vertical space shooter with meteors and drones
EXTRA.push({id:"skypatrol",title:{vi:"🚀 Tuần tra trời đêm",en:"🚀 Night sky patrol",zh:"🚀 夜空巡逻"},
intro:{vi:"Kéo ngón tay (hoặc ◀ ▶) để lái tàu; tàu tự bắn. Phá thiên thạch và máy bay lạ, nhặt ngôi sao vàng để bắn ba tia. Bị đâm ba lần là hết lượt.",en:"Drag (or ◀ ▶) to steer; your ship fires on its own. Break meteors and odd drones, grab golden stars for a triple shot. Three hits and you're out.",zh:"拖动（或◀ ▶）操纵飞船，飞船自动射击。击碎陨石和怪飞行器，收集金星获得三连发。被撞三次游戏结束。"},
make(){const g={running:false,padBelow:true};
 g.reset=()=>{g.px=W/2;g.sh=[];g.en=[];g.pts=[];g.st=Array.from({length:40},()=>[Math.random()*W,Math.random()*H,Math.random()*2+.5]);g.t=0;g.score=0;g.lives=3;g.inv=0;g.tri=0;g.hold={l:false,r:false}};
 g.boom=(ex,ey,c)=>{for(let k=0;k<10;k++){const a=Math.random()*7,s=Math.random()*3+1;g.pts.push({x:ex,y:ey,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:30,c})}};
 g.step=()=>{g.t++;if(g.hold.l||keys.ArrowLeft)g.px-=6;if(g.hold.r||keys.ArrowRight)g.px+=6;g.px=Math.max(18,Math.min(W-18,g.px));
  g.st.forEach(s=>{s[1]+=s[2];if(s[1]>H){s[1]=0;s[0]=Math.random()*W}});
  if(g.t%10==0){g.sh.push({x:g.px,y:H-60,vx:0});if(g.tri>0){g.sh.push({x:g.px,y:H-60,vx:-2},{x:g.px,y:H-60,vx:2})}}if(g.tri>0)g.tri--;
  const lvl=1+g.score/300;if(g.t%Math.max(18,50-lvl*6|0)==0){const r=Math.random();g.en.push(r<.08?{k:"star",x:20+Math.random()*(W-40),y:-20,vy:2,r:12,hp:1}:r<.35?{k:"drone",x:20+Math.random()*(W-40),y:-20,vy:1.6+lvl*.3,r:14,hp:2,ph:Math.random()*7}:{k:"rock",x:20+Math.random()*(W-40),y:-20,vy:2+Math.random()*lvl,r:10+Math.random()*12,hp:1,rot:0})}
  g.sh.forEach(s=>{s.y-=9;s.x+=s.vx});g.sh=g.sh.filter(s=>s.y>-10);
  g.en.forEach(e=>{e.y+=e.vy;if(e.k=="drone")e.x+=Math.sin((g.t+e.ph*40)/25)*2;if(e.rot!==undefined)e.rot+=.03;
   g.sh.forEach(s=>{if(!s.dead&&e.k!="star"&&Math.hypot(s.x-e.x,s.y-e.y)<e.r+4){s.dead=1;if(--e.hp<=0){e.dead=1;g.score+=e.k=="drone"?25:10;g.boom(e.x,e.y,e.k=="drone"?C.acc:C.mute);g.hud()}}});
   if(!e.dead&&Math.hypot(g.px-e.x,H-50-e.y)<e.r+14){e.dead=1;if(e.k=="star"){g.tri=360;g.score+=5;g.hud()}else if(!g.inv){g.lives--;g.inv=90;g.boom(g.px,H-50,C.acc);g.hud();if(g.lives<=0)g.end()}}});
  g.sh=g.sh.filter(s=>!s.dead);g.en=g.en.filter(e=>!e.dead&&e.y<H+30);if(g.inv)g.inv--;
  g.pts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.l--});g.pts=g.pts.filter(p=>p.l>0)};
 g.drag=px=>{g.px=px};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ${T.lives} <b>${"♥".repeat(Math.max(0,g.lives))}</b>`,`${T.best} <b>${store.get("skypatrol")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("skypatrol"))store.set("skypatrol",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle="#141824";x.fillRect(0,0,W,H);x.fillStyle="#fff";g.st.forEach(([sx,sy,s])=>{x.globalAlpha=s/3;x.fillRect(sx,sy,s,s)});x.globalAlpha=1;
  x.fillStyle=C.acc;g.sh.forEach(s=>{rr(s.x-2,s.y-8,4,14,2);x.fill()});
  g.en.forEach(e=>{x.save();x.translate(e.x,e.y);if(e.k=="rock"){x.rotate(e.rot);x.fillStyle="#7c7f8a";x.beginPath();for(let k=0;k<7;k++){const a=k/7*Math.PI*2,rr2=e.r*(k%2?.8:1);x.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2)}x.closePath();x.fill();x.fillStyle="#5d606b";x.beginPath();x.arc(e.r*.2,-e.r*.2,e.r*.25,0,7);x.fill()}
   else if(e.k=="drone"){x.fillStyle="#e8e4da";x.beginPath();x.ellipse(0,0,e.r,e.r*.45,0,0,7);x.fill();x.fillStyle=C.acc;x.beginPath();x.arc(0,-4,e.r*.45,Math.PI,0);x.fill();x.fillStyle="#141824";x.fillRect(-e.r*.6,1,e.r*1.2,2)}
   else{x.fillStyle="#ffd34d";x.rotate(g.t/20);x.beginPath();for(let k=0;k<10;k++){const a=k/10*Math.PI*2,rr2=k%2?e.r*.45:e.r;x.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2)}x.fill()}x.restore()});
  g.pts.forEach(p=>{x.globalAlpha=p.l/30;x.fillStyle=p.c;x.fillRect(p.x,p.y,3,3)});x.globalAlpha=1;
  if(!(g.inv&&g.t%10<5)){const py=H-50;x.save();x.translate(g.px,py);x.fillStyle="#f4efe6";x.beginPath();x.moveTo(0,-20);x.quadraticCurveTo(12,-4,14,14);x.lineTo(-14,14);x.quadraticCurveTo(-12,-4,0,-20);x.fill();
   x.fillStyle=C.acc;x.beginPath();x.arc(0,-3,5,0,7);x.fill();x.fillStyle=g.t%6<3?"#ffd34d":C.acc;x.beginPath();x.moveTo(-6,14);x.lineTo(0,24+Math.random()*4);x.lineTo(6,14);x.fill();x.restore()}};
 g.key=()=>{};g.pad=[["◀",null,"l"],["▶",null,"r"]];return g}});
