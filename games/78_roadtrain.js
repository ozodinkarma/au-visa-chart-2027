// Né xe trên xa lộ: three-lane outback road dodger
EXTRA.push({id:"roadtrain",title:{vi:"🛻 Né road train trên xa lộ",en:"🛻 Outback highway dodge",zh:"🛻 内陆公路躲避"},
intro:{vi:"Lái xe ute trên xa lộ vùng hẻo lánh. Vuốt hoặc chạm nửa trái/phải màn hình để đổi làn. Né road train dài, chuột túi và rào công trình; nhặt can xăng để không hết nhiên liệu.",en:"Drive your ute down an outback highway. Swipe or tap the left/right half to change lanes. Dodge long road trains, kangaroos and roadworks; grab fuel cans so you don't run dry.",zh:"驾驶皮卡行驶在内陆公路上。滑动或点击屏幕左/右半边换道。躲开长长的公路列车、袋鼠和施工路障；捡油桶以免没油。"},
make(){const g={running:false},LN=[W/2-90,W/2,W/2+90],PY=H-80;
 g.reset=()=>{g.lane=1;g.px=LN[1];g.ob=[];g.dist=0;g.speed=4;g.fuel=100;g.t=0;g.spawn=50;g.crash=0;g.dash=0;g.pend=null};
 g.move=d=>{if(g.crash)return;g.lane=Math.max(0,Math.min(2,g.lane+d))};
 g.swipe=(dx,dy)=>{g.pend=null;if(Math.abs(dx)>Math.abs(dy))g.move(dx>0?1:-1)};
 g.tap=px=>{g.pend={d:px<W/2?-1:1,t:7}};
 g.key=k=>{if(k=="ArrowLeft"||k=="a")g.move(-1);if(k=="ArrowRight"||k=="d")g.move(1)};
 const kinds=[{k:"train",h:150,w:44},{k:"roo",h:34,w:30},{k:"cones",h:26,w:60},{k:"fuel",h:26,w:24}];
 g.step=()=>{g.t++;if(g.pend&&--g.pend.t<=0){g.move(g.pend.d);g.pend=null}if(g.crash){if(++g.crash>50)g.end();return}
  g.speed=4+Math.min(6,g.dist/1500);g.dist+=g.speed;g.fuel-=.07+g.speed*.006;g.dash=(g.dash+g.speed)%60;g.px+=(LN[g.lane]-g.px)*.25;
  if(--g.spawn<=0){const r=Math.random(),kd=r<.32?kinds[0]:r<.62?kinds[1]:r<.82?kinds[2]:kinds[3];const free=[0,1,2].filter(l=>!g.ob.some(o=>o.l==l&&o.y<kd.h+60));
   if(free.length){const l=free[Math.random()*free.length|0];g.ob.push({...kd,l,y:-kd.h,hop:Math.random()*6,dir:kd.k=="roo"&&Math.random()<.4?(l==0?1:l==2?-1:(Math.random()<.5?1:-1)):0,x:LN[l]})}
   g.spawn=Math.max(16,46-g.speed*2.6)*(.7+Math.random()*.6)}
  for(const o of g.ob){o.y+=g.speed*(o.k=="train"?.55:1);if(o.k=="roo"&&o.dir&&o.y>80&&!o.jumped){o.jumped=1;o.l=Math.max(0,Math.min(2,o.l+o.dir))}o.x+=(LN[o.l]-o.x)*.06;
   if(Math.abs(o.x-g.px)<(o.w/2+16)&&o.y+o.h>PY-28&&o.y<PY+28){if(o.k=="fuel"){o.gone=1;g.fuel=Math.min(100,g.fuel+30)}else{g.crash=1}}}
  g.ob=g.ob.filter(o=>!o.gone&&o.y<H+20);if(g.fuel<=0){g.fuel=0;g.crash=1}if(g.t%10==0)g.hud()};
 g.hud=()=>hud(`🛣️ <b>${(g.dist/100|0)}</b> km · ⛽ <b>${g.fuel|0}</b>%`,`${T.best} <b>${store.get("roadtrain")}</b>`);
 g.end=()=>{g.running=false;const s=g.dist/100|0;if(s>store.get("roadtrain"))store.set("roadtrain",s);g.hud();overlay(T.over,`🛣️ ${s} km${g.fuel<=0?" · ⛽ 0":""}`,T.again)};
 const ute=(cx,cy,col)=>{x.fillStyle="rgba(0,0,0,.18)";x.beginPath();x.ellipse(cx+3,cy+4,18,30,0,0,7);x.fill();
  x.fillStyle=col;x.strokeStyle=C.ink;x.lineWidth=2;rr(cx-15,cy-28,30,56,8);x.fill();x.stroke();x.fillStyle="#cfe8f5";rr(cx-11,cy-18,22,12,3);x.fill();
  x.fillStyle="rgba(0,0,0,.15)";rr(cx-12,cy+2,24,22,3);x.fill();x.fillStyle="#ffd25a";x.fillRect(cx-12,cy-29,6,3);x.fillRect(cx+6,cy-29,6,3)};
 g.draw=()=>{x.fillStyle="#d9893b";x.fillRect(0,0,W,H);x.fillStyle="#c97a2f";for(let i=0;i<14;i++){const yy=((i*53+g.dist*.9)%(H+40))-20;x.beginPath();x.arc(i%2?18:W-18,yy,6+(i%3)*3,0,7);x.fill()}
  x.fillStyle="#4a4a4f";x.fillRect(W/2-135,0,270,H);x.fillStyle="#f2f2f2";x.fillRect(W/2-135,0,4,H);x.fillRect(W/2+131,0,4,H);
  x.fillStyle="#f6c90e";for(const lx of[W/2-45,W/2+45])for(let y=-60+g.dash;y<H;y+=60)x.fillRect(lx-2,y,4,30);
  for(const o of g.ob){const cx=o.x,y=o.y;
   if(o.k=="train"){for(let s=0;s<3;s++){x.fillStyle=s==0?"#c0462f":"#9aa0a6";x.strokeStyle=C.ink;x.lineWidth=2;rr(cx-21,y+s*50,42,s==0?44:46,6);x.fill();x.stroke()}x.fillStyle="#cfe8f5";rr(cx-15,y+30,30,10,2);x.fill()}
   else if(o.k=="roo"){const hop=Math.abs(Math.sin(g.t/6+o.hop))*6;x.font="30px serif";x.textAlign="center";x.textBaseline="middle";x.fillText("🦘",cx,y+o.h/2-hop)}
   else if(o.k=="cones"){for(let i=-1;i<=1;i++){x.fillStyle=C.acc;x.beginPath();x.moveTo(cx+i*20,y);x.lineTo(cx+i*20-9,y+24);x.lineTo(cx+i*20+9,y+24);x.closePath();x.fill();x.fillStyle="#fff";x.fillRect(cx+i*20-5,y+11,10,4)}}
   else{x.fillStyle="#2f9e5a";x.strokeStyle=C.ink;x.lineWidth=2;rr(cx-10,y,20,26,4);x.fill();x.stroke();x.fillStyle="#fff";x.font="700 12px system-ui";x.textAlign="center";x.textBaseline="middle";x.fillText("⛽",cx,y+14)}}
  if(g.crash&&g.t%6<3){}else ute(g.px,PY,C.acc);
  if(g.crash){x.font="40px serif";x.textAlign="center";x.fillText(g.fuel<=0?"⛽":"💥",g.px,PY-40)}
  x.fillStyle="rgba(0,0,0,.35)";rr(12,12,110,14,7);x.fill();x.fillStyle=g.fuel<25?"#ff5a36":"#5bd17d";rr(14,14,106*g.fuel/100,10,5);x.fill()};
 g.pad=[];return g}});
