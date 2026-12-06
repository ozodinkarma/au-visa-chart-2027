// Gạt bóng vào lỗ: mini-golf putting over six garden holes with walls; tap to aim (farther = harder), tap the aim mark again or ⛳ to putt, ball bounces off walls, own art
EXTRA.push({id:"putt",title:{vi:"⛳ Gạt bóng vào lỗ",en:"⛳ Backyard putt-putt",zh:"⛳ 后院迷你高尔夫"},
intro:{vi:"Chạm vào sân để ngắm: chạm càng xa quả bóng thì đánh càng mạnh. Chạm lại đúng dấu ngắm (hoặc nút ⛳) để đánh. Bóng nảy khi chạm tường. Đưa bóng vào lỗ với ít gậy nhất qua 6 lỗ; điểm chuẩn (par) ghi ở góc trên.",en:"Tap the course to aim: the farther from the ball you tap, the harder the putt. Tap the aim mark again (or ⛳) to putt. The ball bounces off walls. Sink it in as few strokes as you can over 6 holes; par is shown at the top.",zh:"点球场瞄准：点得离球越远，击球越用力。再点一次瞄准标记（或按⛳）击球。球碰墙会反弹。用最少杆数打完6个洞；标准杆显示在上方。"},
make(){const g={running:false},F={x:20,y:46,w:320,h:400},tr=o=>o[LANG]||o.en,BR=7,HR=11,
 HOLES=[{b:[180,410],h:[180,110],p:2,w:[]},{b:[180,410],h:[180,100],p:3,w:[[80,250,200,16]]},{b:[300,410],h:[70,100],p:3,w:[[20,300,220,16],[120,180,220,16]]},
  {b:[90,410],h:[275,115],p:3,w:[[222,76,16,100],[222,76,100,16],[90,260,180,14]]},{b:[300,420],h:[60,90],p:4,w:[[20,340,240,14],[100,240,240,14],[20,140,240,14]]},
  {b:[180,420],h:[180,90],p:3,w:[[150,200,60,60],[60,310,44,44],[256,310,44,44],[20,140,90,14],[250,140,90,14]]}];
 g.load=()=>{const L=HOLES[g.n];g.ball={x:L.b[0],y:L.b[1],vx:0,vy:0};g.hole={x:L.h[0],y:L.h[1]};g.walls=L.w;g.str=0;g.aim=null;g.sunk=0;g.trail=[];g.hud()};
 g.reset=()=>{g.n=0;g.total=0;g.cards=[];g.load()};
 const still=()=>Math.hypot(g.ball.vx,g.ball.vy)<.05;
 g.shoot=()=>{if(!g.aim||!still()||g.sunk)return;const dx=g.aim.x-g.ball.x,dy=g.aim.y-g.ball.y,d=Math.hypot(dx,dy)||1,pw=Math.min(d,170)/170*11;g.ball.vx=dx/d*pw;g.ball.vy=dy/d*pw;g.str++;g.aim=null;g.hud()};
 g.tap=(px,py)=>{if(!still()||g.sunk)return;if(g.aim&&Math.hypot(px-g.aim.x,py-g.aim.y)<26)return g.shoot();if(px<F.x||px>F.x+F.w||py<F.y||py>F.y+F.h)return;g.aim={x:px,y:py}};
 function hit(b,[rx,ry,rw,rh]){const cx=Math.max(rx,Math.min(b.x,rx+rw)),cy=Math.max(ry,Math.min(b.y,ry+rh)),dx=b.x-cx,dy=b.y-cy,d=Math.hypot(dx,dy);if(d>=BR)return;
  if(d==0){b.vy=-b.vy*.8;b.y+=b.vy;return}const nx=dx/d,ny=dy/d;b.x=cx+nx*BR;b.y=cy+ny*BR;const dot=b.vx*nx+b.vy*ny;if(dot<0){b.vx=(b.vx-2*dot*nx)*.8;b.vy=(b.vy-2*dot*ny)*.8}}
 g.step=()=>{const b=g.ball;if(g.sunk){if(++g.sunk>50){g.cards.push(g.str);g.total+=g.str;g.n++;if(g.n>=HOLES.length)return g.end();g.load()}return}
  for(let k=0;k<4;k++){b.x+=b.vx/4;b.y+=b.vy/4;if(b.x<F.x+BR){b.x=F.x+BR;b.vx=-b.vx*.8}if(b.x>F.x+F.w-BR){b.x=F.x+F.w-BR;b.vx=-b.vx*.8}if(b.y<F.y+BR){b.y=F.y+BR;b.vy=-b.vy*.8}if(b.y>F.y+F.h-BR){b.y=F.y+F.h-BR;b.vy=-b.vy*.8}g.walls.forEach(w=>hit(b,w))}
  b.vx*=.982;b.vy*=.982;const sp=Math.hypot(b.vx,b.vy);if(sp<.05){b.vx=b.vy=0}
  const dh=Math.hypot(b.x-g.hole.x,b.y-g.hole.y);if(dh<HR&&sp<6){g.sunk=1;b.vx=b.vy=0}else if(dh<HR*1.6&&sp<6){b.vx+=(g.hole.x-b.x)*.02;b.vy+=(g.hole.y-b.y)*.02}
  if(sp>.3)g.trail.push({x:b.x,y:b.y,t:0});g.trail.forEach(t=>t.t++);g.trail=g.trail.filter(t=>t.t<18);if(g.str>=12&&still()&&!g.sunk){g.str=12;g.sunk=1}};
 g.hud=()=>hud(`${tr({vi:"Lỗ",en:"Hole",zh:"洞"})} <b>${g.n+1}/6</b> · Par <b>${HOLES[g.n].p}</b> · ${tr({vi:"Gậy",en:"Strokes",zh:"杆数"})} <b>${g.str}</b>`,`${tr({vi:"Tổng",en:"Total",zh:"总杆"})} <b>${g.total}</b> · ${T.best} <b>${store.get("putt")||"–"}</b>`);
 g.end=()=>{g.running=false;const b=store.get("putt");if(g.n>=HOLES.length&&(!b||g.total<b))store.set("putt",g.total);g.hud();const par=HOLES.reduce((s,h)=>s+h.p,0),d=g.total-par;
  overlay(g.n>=HOLES.length?T.win:T.over,`${tr({vi:"Tổng",en:"Total",zh:"总杆"})}: ${g.total} (par ${par}${g.n>=HOLES.length?", "+(d>0?"+":"")+d:""})`,T.again)};
 g.draw=()=>{x.fillStyle=C.paper;x.fillRect(0,0,W,H);x.fillStyle="#3f9b5a";rr(F.x,F.y,F.w,F.h,18);x.fill();x.fillStyle="rgba(255,255,255,.06)";for(let i=0;i<10;i++)x.fillRect(F.x,F.y+i*40,F.w,20);
  x.strokeStyle="#2c6e40";x.lineWidth=4;rr(F.x,F.y,F.w,F.h,18);x.stroke();
  g.walls.forEach(([a,b,w,h])=>{x.fillStyle="#8a5a3c";rr(a,b,w,h,5);x.fill();x.fillStyle="rgba(255,255,255,.18)";rr(a+2,b+2,w-4,Math.min(5,h-4),3);x.fill()});
  x.fillStyle="#1e3d26";x.beginPath();x.arc(g.hole.x,g.hole.y,HR,0,7);x.fill();x.strokeStyle="#fff";x.lineWidth=2;x.beginPath();x.moveTo(g.hole.x,g.hole.y);x.lineTo(g.hole.x,g.hole.y-34);x.stroke();
  x.fillStyle=C.acc;x.beginPath();x.moveTo(g.hole.x,g.hole.y-34);x.lineTo(g.hole.x+16,g.hole.y-28);x.lineTo(g.hole.x,g.hole.y-22);x.fill();
  g.trail.forEach(t=>{x.fillStyle=`rgba(255,255,255,${.4*(1-t.t/18)})`;x.beginPath();x.arc(t.x,t.y,BR*(1-t.t/18),0,7);x.fill()});
  const b=g.ball;if(g.aim&&still()){const dx=g.aim.x-b.x,dy=g.aim.y-b.y,d=Math.hypot(dx,dy),pw=Math.min(d,170)/170;x.setLineDash([5,6]);x.strokeStyle="rgba(255,255,255,.9)";x.lineWidth=2;x.beginPath();x.moveTo(b.x,b.y);x.lineTo(g.aim.x,g.aim.y);x.stroke();x.setLineDash([]);
   x.strokeStyle=C.acc;x.lineWidth=3;x.beginPath();x.arc(g.aim.x,g.aim.y,12,0,7);x.stroke();x.fillStyle="#fff";rr(F.x+10,F.y+F.h-18,100,8,4);x.fill();x.fillStyle=C.acc;rr(F.x+10,F.y+F.h-18,100*pw,8,4);x.fill()}
  if(!g.sunk){x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.arc(b.x+2,b.y+3,BR,0,7);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(b.x,b.y,BR,0,7);x.fill()}
  else{x.fillStyle=C.ink;x.font="800 22px system-ui";x.textAlign="center";x.textBaseline="middle";const p=HOLES[g.n].p,d=g.str-p;x.fillText(g.str==1?tr({vi:"Một gậy vào lỗ!",en:"Hole in one!",zh:"一杆进洞！"}):d<0?tr({vi:"Dưới par!",en:"Under par!",zh:"低于标准杆！"}):d==0?"Par!":"+"+d,W/2,F.y+F.h/2)}
  x.fillStyle=C.mute;x.font="600 12px system-ui";x.textAlign="center";x.textBaseline="middle";x.fillText(g.aim?tr({vi:"Chạm lại dấu ngắm để đánh",en:"Tap the mark again to putt",zh:"再点标记击球"}):tr({vi:"Chạm sân để ngắm",en:"Tap the course to aim",zh:"点球场瞄准"}),W/2,F.y+F.h+18)};
 g.key=k=>{if(k==" "||k=="Enter")g.shoot()};g.pad=[["⛳",()=>g.shoot()],["⏹",()=>g.end()]];g.padBelow=true;return g}});
