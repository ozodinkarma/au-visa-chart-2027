// Emu chạy đường đất đỏ: endless runner, tap to jump (double jump), dodge spinifex and rocks, collect quandongs
EXTRA.push({id:"emurun",title:{vi:"🏃 Emu chạy đường đất đỏ",en:"🏃 Emu red-dirt run",zh:"🏃 鸸鹋红土狂奔"},
intro:{vi:"Chạm màn hình (hoặc phím cách) để nhảy, chạm thêm lần nữa trên không để nhảy đôi. Né bụi cỏ gai và tảng đá, ăn quả quandong đỏ. Càng chạy càng nhanh!",en:"Tap (or space) to jump, tap again in the air to double-jump. Dodge spinifex and rocks, grab the red quandongs. It keeps getting faster!",zh:"点击屏幕（或空格）跳跃，空中再点一次可二段跳。躲开刺草和石头，收集红色澳洲桃。越跑越快！"},
make(){const g={running:false},GY=H-90;
 g.reset=()=>{g.p={y:GY,v:0,j:0};g.ob=[];g.fr=[];g.t=0;g.sp=4;g.dist=0;g.score=0;g.next=60;g.dust=[]};
 g.jump=()=>{const p=g.p;if(p.j<2){p.v=p.j?-8.5:-10.5;p.j++;for(let i=0;i<5;i++)g.dust.push({x:86,y:GY,vx:-Math.random()*2-1,vy:-Math.random()*1.5,l:20})}};
 g.step=()=>{g.t++;g.sp=Math.min(11,4+g.t/900);g.dist+=g.sp;const p=g.p;p.v+=.55;p.y+=p.v;if(p.y>=GY){p.y=GY;p.v=0;p.j=0}
  if(--g.next<=0){const k=Math.random();g.ob.push(k<.55?{x:W+20,w:28,h:24,t:"s"}:{x:W+20,w:34,h:30+Math.random()*16,t:"r"});if(Math.random()<.5)g.fr.push({x:W+120,y:GY-60-Math.random()*70,got:0});g.next=Math.max(36,90-g.t/60)+Math.random()*50}
  g.ob.forEach(o=>o.x-=g.sp);g.fr.forEach(f=>f.x-=g.sp);g.ob=g.ob.filter(o=>o.x>-50);g.fr=g.fr.filter(f=>f.x>-20&&!f.got);
  g.dust.forEach(d=>{d.x+=d.vx;d.y+=d.vy;d.l--});g.dust=g.dust.filter(d=>d.l>0);
  for(const o of g.ob){if(86+14>o.x+4&&86-14<o.x+o.w-4&&p.y>GY-o.h+6)return g.end()}
  for(const f of g.fr)if(Math.abs(f.x-90)<20&&Math.abs(f.y-(p.y-40))<26){f.got=1;g.score+=5}
  if(g.t%10==0){g.score++;g.hud()}};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b>`,`${T.best} <b>${store.get("emurun")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("emurun"))store.set("emurun",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{const d=g.dist;const sky=x.createLinearGradient(0,0,0,GY);sky.addColorStop(0,"#ffd9a8");sky.addColorStop(1,"#ffefd9");x.fillStyle=sky;x.fillRect(0,0,W,GY);
  x.fillStyle=C.acc;x.beginPath();x.arc(270,110,34,0,7);x.fill();
  x.fillStyle="#e3a76f";for(let i=0;i<4;i++){const mx=((i*200-d*.2)%800+800)%800-150;x.beginPath();x.moveTo(mx,GY);x.quadraticCurveTo(mx+90,GY-90,mx+200,GY);x.fill()}
  x.fillStyle="#c75b2a";x.fillRect(0,GY,W,H-GY);x.fillStyle="#a8481f";for(let i=0;i<12;i++){const sx=((i*47-d)%564+564)%564-20;x.fillRect(sx,GY+20+(i%3)*18,14,3)}
  x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.moveTo(0,GY);x.lineTo(W,GY);x.stroke();
  g.ob.forEach(o=>{if(o.t=="s"){x.strokeStyle="#7a8c3a";x.lineWidth=2.5;for(let k=0;k<9;k++){const a=-Math.PI+k*Math.PI/8;x.beginPath();x.moveTo(o.x+o.w/2,GY);x.lineTo(o.x+o.w/2+Math.cos(a)*o.w*.7,GY+Math.sin(a)*o.h);x.stroke()}}
   else{x.fillStyle="#8a6a55";x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.moveTo(o.x,GY);x.quadraticCurveTo(o.x+2,GY-o.h,o.x+o.w*.5,GY-o.h);x.quadraticCurveTo(o.x+o.w,GY-o.h*.8,o.x+o.w,GY);x.closePath();x.fill();x.stroke()}});
  g.fr.forEach(f=>{x.fillStyle="#e0263a";x.beginPath();x.arc(f.x,f.y+Math.sin(g.t/8+f.x)*3,8,0,7);x.fill();x.fillStyle="#fff";x.globalAlpha=.6;x.beginPath();x.arc(f.x-3,f.y-3,2.5,0,7);x.fill();x.globalAlpha=1});
  g.dust.forEach(q=>{x.fillStyle="rgba(199,91,42,"+q.l/20+")";x.beginPath();x.arc(q.x,q.y,3,0,7);x.fill()});
  const p=g.p,run=p.y>=GY?Math.sin(g.t/3):0;x.save();x.translate(86,p.y);
  x.strokeStyle=C.ink;x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(-2,-30);x.lineTo(-6+run*8,0);x.moveTo(4,-30);x.lineTo(6-run*8,0);x.stroke();
  x.fillStyle="#4a3b30";x.beginPath();x.ellipse(0,-40,20,14,-.1,0,7);x.fill();x.strokeStyle="#4a3b30";x.lineWidth=5;x.beginPath();x.moveTo(12,-46);x.quadraticCurveTo(18,-62,16,-74);x.stroke();
  x.fillStyle="#6c8fb3";x.beginPath();x.ellipse(17,-76,7,6,0,0,7);x.fill();x.fillStyle="#141414";x.beginPath();x.moveTo(22,-78);x.lineTo(31,-75);x.lineTo(22,-73);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(19,-78,2,0,7);x.fill();x.fillStyle="#141414";x.beginPath();x.arc(19.5,-78,1,0,7);x.fill();x.restore()};
 g.tap=()=>g.jump();g.key=k=>{if(k==" "||k=="ArrowUp")g.jump()};g.pad=[];return g}});
