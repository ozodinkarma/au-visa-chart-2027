// Đá sa mạc: asteroid-style shooter in an outback night sky
EXTRA.push({id:"rocks",title:{vi:"☄️ Đá bay trên sa mạc",en:"☄️ Outback space rocks",zh:"☄️ 荒漠太空岩石"},
intro:{vi:"Lái phi thuyền nhỏ, bắn vỡ những tảng đá đỏ bay qua bầu trời sa mạc. Giữ ⟲ ⟳ để xoay, ▲ để tăng tốc, ● để bắn (hoặc chạm màn hình). Bàn phím: mũi tên và phím cách.",en:"Pilot a little ship and blast the red rocks drifting across the outback sky. Hold ⟲ ⟳ to turn, ▲ to thrust, ● to fire (or tap the screen). Keyboard: arrows and space.",zh:"驾驶小飞船，击碎飘过荒漠夜空的红色岩石。按住⟲ ⟳旋转，▲加速，●射击（或点击屏幕）。键盘：方向键和空格。"},
make(){const g={running:false,padBelow:true};g.hold={};
 const wrap=o=>{o.x=(o.x+W)%W;o.y=(o.y+H)%H};
 g.rock=(px,py,r)=>{const n=9,pts=[];for(let i=0;i<n;i++)pts.push(.75+Math.random()*.35);const a=Math.random()*7,v=.6+Math.random()*(1.6-r/40);return{x:px,y:py,r,vx:Math.cos(a)*v,vy:Math.sin(a)*v,rot:0,vr:(Math.random()-.5)*.04,pts}};
 g.wave=()=>{g.lv++;for(let i=0;i<2+g.lv;i++){let px,py;do{px=Math.random()*W;py=Math.random()*H}while(Math.hypot(px-g.s.x,py-g.s.y)<120);g.r.push(g.rock(px,py,38))}};
 g.reset=()=>{g.s={x:W/2,y:H/2,a:-Math.PI/2,vx:0,vy:0};g.b=[];g.r=[];g.p=[];g.score=0;g.lives=3;g.lv=0;g.cd=0;g.inv=90;g.t=0;
  g.stars=Array.from({length:40},()=>({x:Math.random()*W,y:Math.random()*H,s:Math.random()*1.6+.4}));g.wave()};
 g.fire=()=>{if(!g.running||g.cd>0)return;g.cd=9;const s=g.s;g.b.push({x:s.x+Math.cos(s.a)*14,y:s.y+Math.sin(s.a)*14,vx:Math.cos(s.a)*7+s.vx,vy:Math.sin(s.a)*7+s.vy,l:55})};
 g.step=()=>{g.t++;const s=g.s,h=g.hold,L=keys.ArrowLeft||h.l,R=keys.ArrowRight||h.r,U=keys.ArrowUp||h.u;if(keys[" "])g.fire();
  if(g.cd>0)g.cd--;if(g.inv>0)g.inv--;s.a+=(R?.075:0)-(L?.075:0);if(U){s.vx+=Math.cos(s.a)*.12;s.vy+=Math.sin(s.a)*.12;if(g.t%3==0)g.p.push({x:s.x-Math.cos(s.a)*12,y:s.y-Math.sin(s.a)*12,vx:-Math.cos(s.a)*2+(Math.random()-.5),vy:-Math.sin(s.a)*2+(Math.random()-.5),l:18,c:C.acc})}
  s.vx*=.99;s.vy*=.99;const sp=Math.hypot(s.vx,s.vy);if(sp>5){s.vx*=5/sp;s.vy*=5/sp}s.x+=s.vx;s.y+=s.vy;wrap(s);
  g.b.forEach(b=>{b.x+=b.vx;b.y+=b.vy;b.l--;wrap(b)});g.b=g.b.filter(b=>b.l>0);
  g.r.forEach(r=>{r.x+=r.vx;r.y+=r.vy;r.rot+=r.vr;wrap(r)});g.p.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.l--});g.p=g.p.filter(p=>p.l>0);
  for(const b of g.b)for(const r of g.r)if(!r.dead&&Math.hypot(b.x-r.x,b.y-r.y)<r.r*.9){b.l=0;r.dead=1;g.score+=r.r>30?20:r.r>18?50:100;
   for(let k=0;k<10;k++){const a=Math.random()*7;g.p.push({x:r.x,y:r.y,vx:Math.cos(a)*2.2,vy:Math.sin(a)*2.2,l:22,c:"#c8743a"})}
   if(r.r>16){g.r.push(g.rock(r.x,r.y,r.r/1.7));g.r.push(g.rock(r.x,r.y,r.r/1.7))}g.hud();break}
  g.r=g.r.filter(r=>!r.dead);if(!g.r.length)g.wave();
  if(g.inv<=0)for(const r of g.r)if(Math.hypot(s.x-r.x,s.y-r.y)<r.r*.8+8){g.lives--;g.hud();for(let k=0;k<16;k++){const a=Math.random()*7;g.p.push({x:s.x,y:s.y,vx:Math.cos(a)*3,vy:Math.sin(a)*3,l:30,c:C.ink})}
   if(g.lives<=0)return g.end();Object.assign(s,{x:W/2,y:H/2,vx:0,vy:0});g.inv=120;break}};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ${T.lives} <b>${"♥".repeat(Math.max(0,g.lives))}</b>`,`${T.best} <b>${store.get("rocks")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("rocks"))store.set("rocks",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle="#141824";x.fillRect(0,0,W,H);g.stars.forEach(st=>{x.fillStyle=`rgba(255,255,255,${.35+.3*Math.sin(g.t/30+st.x)})`;x.fillRect(st.x,st.y,st.s,st.s)});
  x.fillStyle="#2a1a12";x.beginPath();x.moveTo(0,H);for(let i=0;i<=W;i+=40)x.lineTo(i,H-18-Math.sin(i*.05)*8);x.lineTo(W,H);x.fill();
  g.r.forEach(r=>{x.save();x.translate(r.x,r.y);x.rotate(r.rot);x.fillStyle="#c8743a";x.strokeStyle="#f3d2b3";x.lineWidth=2;x.beginPath();r.pts.forEach((k,i)=>{const a=i/r.pts.length*Math.PI*2;x.lineTo(Math.cos(a)*r.r*k,Math.sin(a)*r.r*k)});x.closePath();x.fill();x.stroke();
   x.fillStyle="rgba(0,0,0,.18)";x.beginPath();x.arc(r.r*.25,-r.r*.2,r.r*.18,0,7);x.arc(-r.r*.3,r.r*.25,r.r*.12,0,7);x.fill();x.restore()});
  g.b.forEach(b=>{x.fillStyle="#ffd23f";x.beginPath();x.arc(b.x,b.y,2.6,0,7);x.fill()});
  g.p.forEach(p=>{x.globalAlpha=p.l/30;x.fillStyle=p.c;x.fillRect(p.x-1.5,p.y-1.5,3,3)});x.globalAlpha=1;
  const s=g.s;if(!(g.inv>0&&g.t%10<5)){x.save();x.translate(s.x,s.y);x.rotate(s.a);x.fillStyle="#fff";x.strokeStyle=C.acc;x.lineWidth=2.5;x.beginPath();x.moveTo(15,0);x.lineTo(-10,-10);x.lineTo(-5,0);x.lineTo(-10,10);x.closePath();x.fill();x.stroke();x.restore()}};
 g.key=k=>{if(k==" ")g.fire()};g.tap=()=>g.fire();
 g.pad=[["⟲",null,"l"],["⟳",null,"r"],["▲",null,"u"],["●",()=>g.fire()]];return g}});
