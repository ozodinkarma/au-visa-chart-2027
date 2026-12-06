// Trượt tuyết qua cổng: endless downhill slalom (classic skiing genre, own art)
EXTRA.push({id:"slalom",title:{vi:"⛷️ Trượt tuyết Snowy",en:"⛷️ Snowy slalom",zh:"⛷️ 雪山回转"},
intro:{vi:"Trượt xuống dốc núi Snowy. Giữ ◀ ▶, phím mũi tên hoặc kéo ngón tay để lái. Đi qua giữa hai cờ được điểm; trượt cổng hoặc đâm cây mất một mạng. Càng xuống càng nhanh!",en:"Ski down the Snowy Mountains. Hold ◀ ▶, use arrow keys or drag your finger to steer. Pass between the flags to score; miss a gate or hit a tree and you lose a life. It gets faster as you go!",zh:"从雪山滑下。按住◀▶、方向键或拖动手指转向。从两面旗之间穿过得分；漏过旗门或撞树会失去一条命。越往下越快！"},
make(){const SY=120;const g={running:false,hold:{l:false,r:false}};
 g.reset=()=>{g.x=W/2;g.vx=0;g.tx=null;g.v=2.4;g.d=0;g.score=0;g.lives=3;g.obj=[];g.next=200;g.inv=0;g.trail=[];g.snow=Array.from({length:30},()=>({x:Math.random()*W,y:Math.random()*H}))};
 function add(y){if(Math.random()<.65){const gap=Math.max(70,120-g.score*1.5),cx=40+gap/2+Math.random()*(W-80-gap);g.obj.push({t:"gate",x:cx,w:gap,y,done:false,k:g.obj.length%2})}
  else g.obj.push({t:"tree",x:20+Math.random()*(W-40),y})}
 g.step=()=>{const L=g.hold.l||keys.ArrowLeft,R=g.hold.r||keys.ArrowRight;if(L||R){g.tx=null;g.vx+=(R?.45:-.45)}else if(g.tx!=null)g.vx+=Math.max(-.45,Math.min(.45,(g.tx-g.x)*.03));g.vx*=.9;g.x=Math.max(14,Math.min(W-14,g.x+g.vx));
  g.v=Math.min(6.5,2.4+g.d/3000);g.d+=g.v;g.next-=g.v;if(g.next<=0){add(H+30);g.next=110+Math.random()*60}if(g.inv>0)g.inv--;
  g.trail.push([g.x,SY]);g.trail.forEach(p=>p[1]-=g.v);g.trail=g.trail.filter(p=>p[1]>-10);g.snow.forEach(s=>{s.y-=g.v*.5;if(s.y<0){s.y=H;s.x=Math.random()*W}});
  g.obj.forEach(o=>{o.y-=g.v;if(o.t=="gate"&&!o.done&&o.y<SY){o.done=true;if(Math.abs(g.x-o.x)<o.w/2-6){g.score++;o.ok=1}else hit()}
   if(o.t=="tree"&&!o.hit&&Math.abs(o.y-SY)<14&&Math.abs(o.x-g.x)<16){o.hit=1;hit()}});g.obj=g.obj.filter(o=>o.y>-40);g.hud()};
 function hit(){if(g.inv>0)return;g.lives--;g.inv=60;if(g.lives<=0)g.end()}
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ${T.lives} <b>${"♥".repeat(Math.max(0,g.lives))}</b>`,`${T.best} <b>${store.get("slalom")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("slalom"))store.set("slalom",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle="#f7fbff";x.fillRect(0,0,W,H);x.fillStyle="#dfeaf2";g.snow.forEach(s=>{x.beginPath();x.arc(s.x,s.y,1.6,0,7);x.fill()});
  x.strokeStyle="#c9d9e6";x.lineWidth=2;x.beginPath();g.trail.forEach(([a,b],i)=>i?x.lineTo(a-4,b):x.moveTo(a-4,b));x.stroke();x.beginPath();g.trail.forEach(([a,b],i)=>i?x.lineTo(a+4,b):x.moveTo(a+4,b));x.stroke();
  g.obj.forEach(o=>{if(o.t=="tree"){x.fillStyle="#7a5a3a";x.fillRect(o.x-2,o.y,4,8);x.fillStyle="#1f7a4d";x.beginPath();x.moveTo(o.x,o.y-22);x.lineTo(o.x-12,o.y+2);x.lineTo(o.x+12,o.y+2);x.closePath();x.fill()}
   else{const c=o.k?C.acc:"#0a84ff";[o.x-o.w/2,o.x+o.w/2].forEach(fx=>{x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.moveTo(fx,o.y+6);x.lineTo(fx,o.y-18);x.stroke();x.fillStyle=c;x.beginPath();x.moveTo(fx,o.y-18);x.lineTo(fx+(fx<o.x?10:-10),o.y-13);x.lineTo(fx,o.y-8);x.closePath();x.fill()});
    if(o.ok){x.fillStyle="#30b158";x.font="700 13px sans-serif";x.textAlign="center";x.fillText("+1",o.x,o.y-20)}}});
  if(g.inv%10<6){x.save();x.translate(g.x,SY);x.rotate(-g.vx*.06);x.strokeStyle=C.ink;x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(-6,-6);x.lineTo(-6,12);x.moveTo(6,-6);x.lineTo(6,12);x.stroke();
   x.fillStyle=C.acc;rr(-7,-16,14,14,5);x.fill();x.fillStyle="#f1c9a5";x.beginPath();x.arc(0,-21,5,0,7);x.fill();x.fillStyle="#0a84ff";x.beginPath();x.arc(0,-23,5,Math.PI,0);x.fill();x.restore()}};
 g.key=()=>{};g.drag=px=>{g.tx=px};g.pad=[["◀",null,"l"],["▶",null,"r"]];return g}});
