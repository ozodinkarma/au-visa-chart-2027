// Golf mini sân sau: tap to aim, tap again to putt
EXTRA.push({id:"putt",title:{vi:"⛳ Golf mini sân sau",en:"⛳ Backyard mini golf",zh:"⛳ 后院迷你高尔夫"},
intro:{vi:"Chạm một điểm để ngắm (càng xa bóng càng mạnh), chạm lại gần điểm đó để đánh. Phím: ◀ ▶ xoay, ▲ ▼ lực, Space đánh. 6 lỗ, càng ít gậy càng giỏi.",en:"Tap a spot to aim (further from the ball = harder), tap near it again to putt. Keys: ◀ ▶ turn, ▲ ▼ power, Space putt. 6 holes, fewer strokes is better.",zh:"点一个位置瞄准（离球越远力度越大），在附近再点一次击球。按键：◀▶转向，▲▼力度，空格击球。共6洞，杆数越少越好。"},
make(){const g={running:false},R=7,HR=11,K={vi:"Lỗ",en:"Hole",zh:"洞"},S={vi:"Gậy",en:"Strokes",zh:"杆数"},
 B=[20,40,340,460],
 LV=[{b:[180,420],h:[180,90],w:[]},
  {b:[80,420],h:[280,100],w:[[20,240,220,16]]},
  {b:[180,420],h:[180,90],w:[[80,250,200,16],[20,150,90,14],[250,150,90,14]]},
  {b:[70,420],h:[290,420],w:[[172,150,16,310]]},
  {b:[180,430],h:[180,80],w:[[20,320,130,14],[210,320,130,14],[90,200,180,14],[20,120,110,14],[230,120,110,14]]},
  {b:[300,430],h:[70,90],w:[[20,340,240,14],[100,230,240,14],[20,130,200,14]]}];
 g.load=()=>{const L=LV[g.lv];g.b={x:L.b[0],y:L.b[1],vx:0,vy:0};g.h={x:L.h[0],y:L.h[1]};g.w=L.w;g.aim={a:-Math.PI/2,p:.5,set:false};g.sink=0;g.hs=0};
 g.reset=()=>{g.lv=0;g.total=0;g.load()};
 g.moving=()=>Math.hypot(g.b.vx,g.b.vy)>.05;
 g.shoot=()=>{if(g.moving()||g.sink)return;const sp=2+g.aim.p*11;g.b.vx=Math.cos(g.aim.a)*sp;g.b.vy=Math.sin(g.aim.a)*sp;g.hs++;g.total++;g.aim.set=false;g.hud()};
 g.tap=(px,py)=>{if(g.moving()||g.sink)return;const a=Math.atan2(py-g.b.y,px-g.b.x),d=Math.hypot(px-g.b.x,py-g.b.y);
  if(g.aim.set&&Math.hypot(px-g.aim.tx,py-g.aim.ty)<40)return g.shoot();g.aim={a,p:Math.min(1,Math.max(.08,d/220)),set:true,tx:px,ty:py}};
 g.key=k=>{if(k=="ArrowLeft")g.aim.a-=.08;if(k=="ArrowRight")g.aim.a+=.08;if(k=="ArrowUp")g.aim.p=Math.min(1,g.aim.p+.06);if(k=="ArrowDown")g.aim.p=Math.max(.08,g.aim.p-.06);if(k==" "||k=="Enter")g.shoot();g.aim.set=true;g.aim.tx=-99};
 g.coll=r=>{const b=g.b,cx=Math.max(r[0],Math.min(b.x,r[0]+r[2])),cy=Math.max(r[1],Math.min(b.y,r[1]+r[3])),dx=b.x-cx,dy=b.y-cy,d=Math.hypot(dx,dy);
  if(d<R){if(d==0){b.vy*=-1;b.y+=b.vy;return}const nx=dx/d,ny=dy/d,dot=b.vx*nx+b.vy*ny;if(dot<0){b.vx-=2*dot*nx*.85;b.vy-=2*dot*ny*.85}b.x=cx+nx*R;b.y=cy+ny*R}};
 g.step=()=>{const b=g.b;if(g.sink){if(++g.sink>50){g.lv++;if(g.lv>=LV.length)return g.end();g.load();g.hud()}return}
  for(let s=0;s<4;s++){b.x+=b.vx/4;b.y+=b.vy/4;if(b.x<B[0]+R){b.x=B[0]+R;b.vx=Math.abs(b.vx)*.85}if(b.x>B[2]-R){b.x=B[2]-R;b.vx=-Math.abs(b.vx)*.85}
   if(b.y<B[1]+R){b.y=B[1]+R;b.vy=Math.abs(b.vy)*.85}if(b.y>B[3]-R){b.y=B[3]-R;b.vy=-Math.abs(b.vy)*.85}g.w.forEach(g.coll)}
  b.vx*=.983;b.vy*=.983;const sp=Math.hypot(b.vx,b.vy);if(sp<.05){b.vx=b.vy=0}
  const dh=Math.hypot(b.x-g.h.x,b.y-g.h.y);if(dh<HR&&sp<6){g.sink=1;b.vx=b.vy=0}else if(dh<HR*2.2&&sp<4){b.vx+=(g.h.x-b.x)*.004;b.vy+=(g.h.y-b.y)*.004}};
 g.hud=()=>hud(`${K[LANG]||K.en} <b>${Math.min(g.lv+1,6)}/6</b> · ${S[LANG]||S.en} <b>${g.total}</b>`,`${T.best} <b>${store.get("putt")||"–"}</b>`);
 g.end=()=>{g.running=false;const b=store.get("putt");if(!b||g.total<b)store.set("putt",g.total);g.lv=5;g.hud();overlay(T.win,`${S[LANG]||S.en}: ${g.total}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle="#7cc576";rr(B[0],B[1],B[2]-B[0],B[3]-B[1],18);x.fill();
  x.strokeStyle="rgba(255,255,255,.18)";x.lineWidth=14;for(let y=B[1]+20;y<B[3];y+=40){x.beginPath();x.moveTo(B[0],y);x.lineTo(B[2],y);x.stroke()}
  x.strokeStyle=C.ink;x.lineWidth=3;rr(B[0],B[1],B[2]-B[0],B[3]-B[1],18);x.stroke();
  g.w.forEach(r=>{x.fillStyle="#a0714f";rr(r[0],r[1],r[2],r[3],5);x.fill();x.strokeStyle=C.ink;x.lineWidth=2;x.stroke()});
  x.fillStyle="#1d2b1d";x.beginPath();x.arc(g.h.x,g.h.y,HR,0,7);x.fill();x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.moveTo(g.h.x,g.h.y);x.lineTo(g.h.x,g.h.y-40);x.stroke();
  x.fillStyle=C.acc;x.beginPath();x.moveTo(g.h.x,g.h.y-40);x.lineTo(g.h.x+20,g.h.y-33);x.lineTo(g.h.x,g.h.y-26);x.fill();
  if(!g.moving()&&!g.sink){const L=30+g.aim.p*90;x.setLineDash([6,6]);x.strokeStyle=g.aim.set?C.acc:"rgba(0,0,0,.35)";x.lineWidth=3;x.beginPath();x.moveTo(g.b.x,g.b.y);x.lineTo(g.b.x+Math.cos(g.aim.a)*L,g.b.y+Math.sin(g.aim.a)*L);x.stroke();x.setLineDash([]);
   if(g.aim.set&&g.aim.tx>0){x.strokeStyle=C.acc;x.beginPath();x.arc(g.aim.tx,g.aim.ty,14,0,7);x.stroke()}}
  if(!g.sink||g.sink<10){const s=g.sink?1-g.sink/10:1;x.fillStyle="#fff";x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.arc(g.b.x,g.b.y,R*s,0,7);x.fill();x.stroke()}
  if(g.sink){x.fillStyle=C.ink;x.font="700 26px system-ui";x.textAlign="center";x.fillText(g.hs==1?"Hole in one! 🎉":"⛳ "+g.hs,W/2,H/2)}};
 g.pad=[["⟲",()=>g.key("ArrowLeft")],["⟳",()=>g.key("ArrowRight")],["＋",()=>g.key("ArrowUp")],["－",()=>g.key("ArrowDown")],["⛳",()=>g.shoot()]];g.padBelow=true;return g}});
