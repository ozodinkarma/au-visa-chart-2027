// Possum leo cây: vertical platform jumper (auto-bounce, steer left/right, screen wraps), own art
EXTRA.push({id:"possum",title:{vi:"🌳 Possum leo bạch đàn",en:"🌳 Possum gum-tree climb",zh:"🌳 负鼠爬桉树"},
intro:{vi:"Possum tự bật nhảy. Kéo ngón tay qua lại trên màn hình, giữ nút ◀ ▶ hoặc phím mũi tên để lái. Cành nâu đứng yên, cành xanh trôi ngang, cành khô gãy sau một lần nhún, lò xo hoa keo bật rất cao. Đi ra mép này sẽ hiện ra ở mép kia. Rơi xuống là hết lượt.",en:"The possum bounces on its own. Slide your finger, hold ◀ ▶ or use the arrow keys to steer. Brown branches stay put, green ones drift, dry ones snap after one bounce, and wattle springs launch you high. Exit one side to appear on the other. Fall and it's over.",zh:"负鼠会自动弹跳。在屏幕上左右滑动手指、按住◀ ▶或方向键来控制。棕色树枝不动，绿色的会平移，枯枝踩一次就断，金合欢弹簧能弹得很高。从一侧出去会从另一侧出现。掉下去就结束。"},
make(){const g={running:false},tr=o=>o[LANG]||o.en,PW=62,G=.32,JV=-10.2;
 function plat(y,lvl){const r=Math.random(),t=r<Math.min(.28,.05+lvl*.012)?"move":r<Math.min(.4,.1+lvl*.015)?"dry":"fix";
  return{x:Math.random()*(W-PW),y,t,v:(Math.random()<.5?-1:1)*(1+Math.random()*1.3),spring:t=="fix"&&Math.random()<.08,gone:0}}
 g.reset=()=>{g.p={x:W/2,y:H-80,vx:0,vy:JV,face:1};g.cam=0;g.top=0;g.score=0;g.t=0;g.tx=null;g.ps=[];
  for(let y=H-30;y>-H;y-=58)g.ps.push(plat(y,0));g.ps[0].x=W/2-PW/2;g.ps[0].t="fix";g.leaves=Array.from({length:14},()=>({x:Math.random()*W,y:Math.random()*H,s:.4+Math.random()}))};
 g.drag=px=>{g.tx=px};
 g.step=()=>{g.t++;const p=g.p,L=keys.ArrowLeft||keys.a||g.hold.l,R=keys.ArrowRight||keys.d||g.hold.r;
  if(L||R){g.tx=null;p.vx+=(R-L)*.9}else if(g.tx!=null){p.vx+=Math.max(-1.2,Math.min(1.2,(g.tx-p.x)*.05))}
  p.vx*=.86;p.vx=Math.max(-7,Math.min(7,p.vx));if(Math.abs(p.vx)>.3)p.face=Math.sign(p.vx);
  p.x+=p.vx;if(p.x<-14)p.x=W+14;if(p.x>W+14)p.x=-14;p.vy+=G;const oy=p.y;p.y+=p.vy;
  const lvl=g.score/500;g.ps.forEach(q=>{if(q.t=="move"){q.x+=q.v;if(q.x<0||q.x>W-PW)q.v*=-1}if(q.gone)q.gone++});
  if(p.vy>0)for(const q of g.ps){if(q.gone)continue;if(oy+14<=q.y&&p.y+14>=q.y&&p.x>q.x-10&&p.x<q.x+PW+10){p.y=q.y-14;p.vy=q.spring?JV*1.65:JV;if(q.t=="dry")q.gone=1;break}}
  const lim=H*.42;if(p.y-g.cam<lim){g.cam=p.y-lim}g.score=Math.max(g.score,Math.round(-(g.cam)/4));
  g.ps=g.ps.filter(q=>q.y-g.cam<H+30&&q.gone<25);let hi=Math.min(...g.ps.map(q=>q.y));
  while(hi-g.cam>-60){hi-=52+Math.min(40,lvl*6)+Math.random()*16;g.ps.push(plat(hi,lvl))}
  if(p.y-g.cam>H+30)g.end();if(g.t%10==0)g.hud()};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b>`,`${T.best} <b>${store.get("possum")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("possum"))store.set("possum",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{const grd=x.createLinearGradient(0,0,0,H);grd.addColorStop(0,C.sky||C.card);grd.addColorStop(1,C.paper);x.fillStyle=grd;x.fillRect(0,0,W,H);
  x.globalAlpha=.25;x.fillStyle="#30b158";g.leaves.forEach(l=>{const y=((l.y-g.cam*.3*l.s)%H+H)%H;x.beginPath();x.ellipse(l.x,y,6*l.s,3*l.s,.6,0,7);x.fill()});x.globalAlpha=1;
  x.fillStyle="rgba(120,90,60,.15)";x.fillRect(W/2-18,0,36,H);
  g.ps.forEach(q=>{const y=q.y-g.cam;x.globalAlpha=q.gone?Math.max(0,1-q.gone/20):1;x.fillStyle=q.t=="move"?"#30b158":q.t=="dry"?"#c9b38c":"#8a5a3c";
   rr(q.x,y+(q.gone?q.gone*2:0),PW,10,5);x.fill();if(q.t=="dry"){x.strokeStyle=C.paper;x.lineWidth=2;x.beginPath();x.moveTo(q.x+PW/2-3,y);x.lineTo(q.x+PW/2+2,y+10);x.stroke()}
   if(q.spring){x.fillStyle="#ffd60a";x.beginPath();x.arc(q.x+PW/2,y-5,6,0,7);x.fill();x.fillStyle=C.acc;x.beginPath();x.arc(q.x+PW/2,y-5,2.5,0,7);x.fill()}x.globalAlpha=1});
  const p=g.p,y=p.y-g.cam,sq=p.vy<0?1+Math.min(.15,-p.vy*.01):1;x.save();x.translate(p.x,y);x.scale(p.face,1);x.scale(1/sq,sq);
  x.fillStyle="#8e8e93";x.beginPath();x.ellipse(0,0,13,14,0,0,7);x.fill();
  x.strokeStyle="#8e8e93";x.lineWidth=4;x.lineCap="round";x.beginPath();x.moveTo(-10,6);x.quadraticCurveTo(-24,4,-20,-10);x.stroke();
  x.fillStyle="#d1d1d6";x.beginPath();x.ellipse(2,4,7,8,0,0,7);x.fill();
  x.fillStyle="#8e8e93";x.beginPath();x.ellipse(-6,-13,4,6,-.4,0,7);x.ellipse(7,-13,4,6,.4,0,7);x.fill();
  x.fillStyle=C.ink;x.beginPath();x.arc(-3,-4,2.6,0,7);x.arc(6,-4,2.6,0,7);x.fill();x.fillStyle=C.acc;x.beginPath();x.arc(2,1,2,0,7);x.fill();x.restore();
  x.fillStyle=C.mute;x.font="600 12px system-ui";x.textAlign="right";x.textBaseline="top";x.fillText(`${Math.round(g.score/10)} m`,W-10,8)};
 g.hold={l:false,r:false};g.key=()=>{};g.pad=[["◀",null,"l"],["▶",null,"r"]];g.padBelow=true;return g}});
