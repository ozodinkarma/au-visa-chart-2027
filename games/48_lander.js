// Hạ cánh: lunar-lander style physics game; land a little capsule gently on the flat pad over the outback, own art
EXTRA.push({id:"lander",title:{vi:"🚀 Hạ cánh xuống sa mạc",en:"🚀 Outback capsule landing",zh:"🚀 内陆太空舱着陆"},
intro:{vi:"Giữ 🔥 để phun lửa đẩy ngược hướng mũi tàu, giữ ⟲ ⟳ để xoay (hoặc phím mũi tên ↑ ← →). Hạ cánh lên bãi đáp có cờ: tàu phải gần thẳng đứng và rơi thật chậm (thanh tốc độ màu xanh). Nhiên liệu có hạn; còn càng nhiều càng được nhiều điểm, màn sau gió mạnh hơn.",en:"Hold 🔥 to fire the engine along the capsule's nose, hold ⟲ ⟳ to rotate (or use the ↑ ← → keys). Touch down on the flagged pad: nearly upright and very slow (speed bar green). Fuel is limited; what's left adds to your score, and each level gets windier.",zh:"按住🔥沿舱头方向喷火，按住⟲ ⟳旋转（或用方向键↑ ← →）。降落在插旗的平台上：舱体要接近竖直且速度很慢（速度条为绿色）。燃料有限，剩余越多得分越高，每关风越大。"},
make(){const g={running:false},tr=o=>o[LANG]||o.en,GR=.035;
 function level(){const pts=[],n=18,pad=3+Math.random()*(n-8)|0;let y=H-90;for(let i=0;i<=n;i++){if(i!=pad+1&&i!=pad+2)y=Math.max(H-200,Math.min(H-40,y+(Math.random()-.5)*70));pts.push([i*W/n,y])}
  g.lp=[pts[pad][0],pts[pad+2][0],pts[pad][1]];pts[pad+1][1]=pts[pad+2][1]=pts[pad][1];g.ground=pts;
  g.s={x:60+Math.random()*(W-120),y:40,vx:(Math.random()-.5)*1.2,vy:0,a:0};g.fuel=100;g.wind=(Math.random()-.5)*.004*g.lvl;g.boom=0;g.ok=0;g.parts=[];
  g.stars=Array.from({length:30},()=>[Math.random()*W,Math.random()*(H-200)])}
 g.reset=()=>{g.lvl=1;g.score=0;level()};
 const gy=px=>{const p=g.ground;for(let i=0;i<p.length-1;i++)if(px>=p[i][0]&&px<=p[i+1][0]){const f=(px-p[i][0])/(p[i+1][0]-p[i][0]);return p[i][1]+(p[i+1][1]-p[i][1])*f}return H};
 g.step=()=>{const s=g.s;g.parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.t++});g.parts=g.parts.filter(p=>p.t<30);
  if(g.boom||g.ok){if(++g.wait>70){if(g.ok){g.lvl++;level()}else g.end()}return}
  const L=keys.ArrowLeft||g.hold.l,R=keys.ArrowRight||g.hold.r,U=(keys.ArrowUp||keys[" "]||g.hold.t)&&g.fuel>0;
  s.a+=(R-L)*.045;s.a=Math.max(-1.6,Math.min(1.6,s.a));
  if(U){s.vx+=Math.sin(s.a)*.085;s.vy-=Math.cos(s.a)*.085;g.fuel=Math.max(0,g.fuel-.28);g.parts.push({x:s.x-Math.sin(s.a)*14,y:s.y+Math.cos(s.a)*14,vx:-Math.sin(s.a)*2+(Math.random()-.5),vy:Math.cos(s.a)*2+Math.random(),t:0})}
  s.vy+=GR;s.vx+=g.wind;s.x+=s.vx;s.y+=s.vy;if(s.x<0)s.x+=W;if(s.x>W)s.x-=W;
  if(s.y+14>=gy(s.x)){const on=s.x>g.lp[0]+6&&s.x<g.lp[1]-6,soft=s.vy<1.1&&Math.abs(s.vx)<.8&&Math.abs(s.a)<.25;
   s.y=gy(s.x)-14;if(on&&soft){g.ok=1;g.wait=0;const b=Math.round(50+g.fuel*2+g.lvl*20);g.score+=b;g.msg="+"+b;s.vx=s.vy=0}
   else{g.boom=1;g.wait=0;for(let i=0;i<40;i++)g.parts.push({x:s.x,y:s.y,vx:(Math.random()-.5)*5,vy:-Math.random()*4,t:Math.random()*10|0,boom:1})}g.hud()}};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ${tr({vi:"Màn",en:"Level",zh:"关卡"})} <b>${g.lvl}</b>`,`${T.best} <b>${store.get("lander")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("lander"))store.set("lander",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{const s=g.s,grd=x.createLinearGradient(0,0,0,H);grd.addColorStop(0,"#1c1c3a");grd.addColorStop(1,"#5a3a5e");x.fillStyle=grd;x.fillRect(0,0,W,H);
  x.fillStyle="rgba(255,255,255,.7)";g.stars.forEach(([a,b])=>x.fillRect(a,b,1.5,1.5));
  x.fillStyle="#c1440e";x.beginPath();x.moveTo(0,H);g.ground.forEach(([a,b])=>x.lineTo(a,b));x.lineTo(W,H);x.closePath();x.fill();
  x.fillStyle="#e07a3a";x.fillRect(g.lp[0],g.lp[2]-3,g.lp[1]-g.lp[0],5);
  x.strokeStyle="#fff";x.lineWidth=2;x.beginPath();x.moveTo(g.lp[0]+4,g.lp[2]-3);x.lineTo(g.lp[0]+4,g.lp[2]-26);x.stroke();x.fillStyle=C.acc;x.beginPath();x.moveTo(g.lp[0]+4,g.lp[2]-26);x.lineTo(g.lp[0]+18,g.lp[2]-21);x.lineTo(g.lp[0]+4,g.lp[2]-16);x.fill();
  g.parts.forEach(p=>{x.globalAlpha=1-p.t/30;x.fillStyle=p.boom?(p.t%2?"#ffd60a":C.acc):"#ffb340";x.beginPath();x.arc(p.x,p.y,p.boom?3:2.5,0,7);x.fill()});x.globalAlpha=1;
  if(!g.boom){x.save();x.translate(s.x,s.y);x.rotate(s.a);x.fillStyle="#f2f2f7";x.beginPath();x.moveTo(0,-16);x.quadraticCurveTo(12,-6,10,8);x.lineTo(-10,8);x.quadraticCurveTo(-12,-6,0,-16);x.fill();
   x.fillStyle="#64d2ff";x.beginPath();x.arc(0,-4,4.5,0,7);x.fill();x.strokeStyle="#c7c7cc";x.lineWidth=2;x.beginPath();x.moveTo(-8,8);x.lineTo(-12,14);x.moveTo(8,8);x.lineTo(12,14);x.stroke();x.restore()}
  const sp=Math.hypot(s.vx,s.vy),good=s.vy<1.1&&Math.abs(s.vx)<.8&&Math.abs(s.a)<.25;
  x.fillStyle="rgba(255,255,255,.15)";rr(12,12,110,8,4);x.fill();x.fillStyle=g.fuel>25?"#30b158":C.acc;rr(12,12,110*g.fuel/100,8,4);x.fill();
  x.fillStyle="rgba(255,255,255,.15)";rr(12,26,110,8,4);x.fill();x.fillStyle=good?"#30b158":"#ff9500";rr(12,26,Math.min(110,sp*40),8,4);x.fill();
  x.fillStyle="#fff";x.font="600 11px system-ui";x.textAlign="left";x.textBaseline="middle";x.fillText(tr({vi:"Nhiên liệu",en:"Fuel",zh:"燃料"}),128,16);x.fillText(tr({vi:"Tốc độ",en:"Speed",zh:"速度"}),128,30);
  if(g.wind){x.textAlign="right";x.fillText(`${tr({vi:"Gió",en:"Wind",zh:"风"})} ${g.wind>0?"→":"←"}`,W-12,16)}
  x.textAlign="center";x.font="800 22px system-ui";if(g.ok){x.fillStyle="#30b158";x.fillText(`${tr({vi:"Đáp êm!",en:"Smooth landing!",zh:"平稳着陆！"})} ${g.msg}`,W/2,H/2-60)}
  if(g.boom){x.fillStyle=C.acc;x.fillText(tr({vi:"Ối, hạ cánh mạnh quá!",en:"Too hard a landing!",zh:"着陆太猛了！"}),W/2,H/2-60)}};
 g.hold={l:false,r:false,t:false};g.key=()=>{};g.pad=[["⟲",null,"l"],["🔥",null,"t"],["⟳",null,"r"]];g.padBelow=true;return g}});
