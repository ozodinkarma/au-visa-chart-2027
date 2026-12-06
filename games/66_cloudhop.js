// Roo nhảy mây: endless vertical bouncer
EXTRA.push({id:"cloudhop",title:{vi:"☁️ Roo nhảy mây",en:"☁️ Roo's cloud hop",zh:"☁️ 小袋鼠跳云朵"},
intro:{vi:"Roo tự bật nhảy. Giữ ◀ ▶, dùng phím mũi tên hoặc kéo ngang trên màn hình để đáp lên mây và lên cao mãi. Rơi xuống là hết.",en:"Roo bounces by itself. Hold ◀ ▶, use the arrow keys or drag sideways to land on clouds and climb forever. Fall and it's over.",zh:"小袋鼠会自己弹跳。按住◀▶、用方向键或左右拖动，让它落在云上不断往上。掉下去就结束。"},
make(){const g={running:false};
 g.mk=y=>({x:Math.random()*(W-74),y,w:74,m:Math.random()<Math.min(.4,.1+g.score/1500)?(Math.random()<.5?-1:1)*1.3:0,b:0});
 g.reset=()=>{g.score=0;g.p={x:W/2,y:H-90,vx:0,vy:-10};g.cam=0;g.pl=[];for(let y=H-40;y>-H;y-=62)g.pl.push(g.mk(y));g.pl[0].x=W/2-37;g.tx=null;g.tt=0;g.hold={l:false,r:false}};
 g.step=()=>{const p=g.p,L=keys.ArrowLeft||keys.a||g.hold.l,R=keys.ArrowRight||keys.d||g.hold.r;
  if(g.tt>0){g.tt--;p.vx=Math.max(-6,Math.min(6,(g.tx-p.x)*.18))}else p.vx=L?-4.6:R?4.6:p.vx*.85;
  p.x+=p.vx;if(p.x<-16)p.x=W+16;if(p.x>W+16)p.x=-16;p.vy=Math.min(p.vy+.4,12);const oy=p.y;p.y+=p.vy;
  g.pl.forEach(q=>{if(q.m){q.x+=q.m;if(q.x<0||q.x>W-q.w)q.m*=-1}if(q.b)q.b--;
   if(p.vy>0&&oy+16<=q.y+2&&p.y+16>=q.y&&p.x>q.x-10&&p.x<q.x+q.w+10){p.vy=-10.6;q.b=10}});
  if(p.y<g.cam+H*.42)g.cam=p.y-H*.42;
  const s=Math.max(0,Math.floor((H-90-p.y)/10));if(s>g.score){g.score=s;g.hud()}
  g.pl=g.pl.filter(q=>q.y<g.cam+H+30);let hi=Math.min(...g.pl.map(q=>q.y));
  while(hi>g.cam-70){hi-=58+Math.min(48,g.score/35)+Math.random()*18;g.pl.push(g.mk(hi))}
  if(p.y>g.cam+H+40)g.end()};
 g.drag=px=>{g.tx=px;g.tt=12};g.tap=px=>{g.tx=px;g.tt=12};g.key=()=>{};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b>`,`${T.best} <b>${store.get("cloudhop")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("cloudhop"))store.set("cloudhop",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{const sky=x.createLinearGradient(0,0,0,H);sky.addColorStop(0,C.sky||C.card);sky.addColorStop(1,C.card);x.fillStyle=sky;x.fillRect(0,0,W,H);
  x.save();x.translate(0,-g.cam);
  g.pl.forEach(q=>{const dy=q.b?Math.sin(q.b/10*Math.PI)*4:0;x.fillStyle="#fff";x.strokeStyle=q.m?C.acc:C.line;x.lineWidth=2;
   x.beginPath();x.arc(q.x+18,q.y+6+dy,12,Math.PI,0);x.arc(q.x+38,q.y+2+dy,15,Math.PI,0);x.arc(q.x+58,q.y+6+dy,12,Math.PI,0);x.lineTo(q.x+70,q.y+14+dy);x.lineTo(q.x+6,q.y+14+dy);x.closePath();x.fill();x.stroke()});
  const p=g.p;x.save();x.translate(p.x,p.y);x.scale(p.vx<0?-1:1,1);x.fillStyle=C.acc;x.strokeStyle=C.ink;x.lineWidth=2;
  x.beginPath();x.ellipse(0,2,11,14,0,0,7);x.fill();x.stroke();x.beginPath();x.ellipse(6,-14,7,6,0,0,7);x.fill();x.stroke();
  x.beginPath();x.ellipse(3,-23,2.5,6,-.2,0,7);x.fill();x.stroke();x.beginPath();x.moveTo(-9,8);x.quadraticCurveTo(-22,14,-20,22);x.stroke();
  x.fillStyle=C.ink;x.beginPath();x.arc(9,-15,1.6,0,7);x.fill();
  x.beginPath();x.moveTo(-4,15);x.lineTo(-6,p.vy<0?22:18);x.moveTo(5,15);x.lineTo(7,p.vy<0?22:18);x.stroke();x.restore();
  x.restore()};
 g.pad=[["◀",null,"l"],["▶",null,"r"]];g.padBelow=true;return g}});
