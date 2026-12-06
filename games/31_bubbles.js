// Bong bóng rạn san hô: bubble-shooter puzzle, match 3 or more of a colour
EXTRA.push({id:"bubbles",title:{vi:"🫧 Bắn bong bóng san hô",en:"🫧 Reef bubble pop",zh:"🫧 珊瑚泡泡射击"},
intro:{vi:"Chạm (hoặc kéo rồi thả) để nhắm và bắn. Ghép từ 3 bong bóng cùng màu trở lên để làm vỡ; bong bóng bị treo lơ lửng sẽ rơi theo. Cứ 6 phát trượt, trần lại hạ xuống một hàng. Đừng để bong bóng chạm vạch đỏ!",en:"Tap (or drag and release) to aim and shoot. Join 3 or more of a colour to pop them; anything left hanging drops too. Every 6 misses the ceiling drops a row. Don't let bubbles reach the red line!",zh:"点击（或拖动后松开）瞄准并射击。三个或以上同色泡泡相连就会消除，悬空的泡泡也会掉落。每失误6次，顶部下降一行。别让泡泡碰到红线！"},
make(){const g={running:false},R=20,COLS=9,RH=R*Math.sqrt(3),SX=W/2,SY=H-34,LINE=H-84,COL=["#ff5a36","#2bb3a3","#f6c90e","#5e5ce6","#ff8fb1"];
 const odd=r=>(r+g.par)%2==1,nc=r=>odd(r)?COLS-1:COLS,pos=(r,c)=>({x:R+c*2*R+(odd(r)?R:0),y:R+r*RH+g.top});
 const nb=(r,c)=>{const o=odd(r),a=[[r,c-1],[r,c+1],[r-1,o?c:c-1],[r-1,o?c+1:c],[r+1,o?c:c-1],[r+1,o?c+1:c]];return a.filter(([i,j])=>i>=0&&i<g.g.length&&j>=0&&j<nc(i))};
 const rnd=()=>{const have=new Set();g.g.forEach(row=>row.forEach(v=>v>=0&&have.add(v)));const a=[...have];return a.length?a[Math.random()*a.length|0]:Math.random()*COL.length|0};
 g.newRow=r=>Array.from({length:nc(r)},()=>Math.random()*COL.length|0);
 g.reset=()=>{g.par=0;g.top=0;g.g=[];for(let r=0;r<5;r++)g.g.push(g.newRow(r));for(let r=5;r<14;r++)g.g.push(Array(nc(r)).fill(-1));
  g.cur=rnd();g.nxt=rnd();g.ang=-Math.PI/2;g.shot=null;g.miss=0;g.score=0;g.fall=[];g.pops=[]};
 g.ensure=r=>{while(g.g.length<=r+1)g.g.push(Array(nc(g.g.length)).fill(-1))};
 g.aim=(px,py)=>{let a=Math.atan2(py-SY,px-SX);a=Math.max(-Math.PI+.15,Math.min(-.15,a));g.ang=a};
 g.shoot=()=>{if(g.shot||!g.running)return;g.shot={x:SX,y:SY,vx:Math.cos(g.ang)*10,vy:Math.sin(g.ang)*10,c:g.cur};g.cur=g.nxt;g.nxt=rnd()};
 g.snap=s=>{let best=null,bd=1e9;const r0=Math.round((s.y-R-g.top)/RH);for(let r=Math.max(0,r0-1);r<=r0+1;r++){g.ensure(r);for(let c=0;c<nc(r);c++){if(g.g[r][c]>=0)continue;const p=pos(r,c),d=Math.hypot(p.x-s.x,p.y-s.y);if(d<bd){bd=d;best=[r,c]}}}
  if(!best)return;const[r,c]=best;g.g[r][c]=s.c;
  const grp=[[r,c]],seen=new Set([r+","+c]);for(let i=0;i<grp.length;i++)for(const[a,b]of nb(...grp[i]))if(!seen.has(a+","+b)&&g.g[a][b]==s.c){seen.add(a+","+b);grp.push([a,b])}
  if(grp.length>=3){grp.forEach(([a,b])=>{const p=pos(a,b);g.pops.push({x:p.x,y:p.y,c:g.g[a][b],t:0});g.g[a][b]=-1});g.score+=grp.length*10;
   const keep=new Set(),q=[];for(let cc=0;cc<nc(0);cc++)if(g.g[0][cc]>=0){keep.add("0,"+cc);q.push([0,cc])}
   for(let i=0;i<q.length;i++)for(const[a,b]of nb(...q[i]))if(!keep.has(a+","+b)&&g.g[a][b]>=0){keep.add(a+","+b);q.push([a,b])}
   g.g.forEach((row,a)=>row.forEach((v,b)=>{if(v>=0&&!keep.has(a+","+b)){const p=pos(a,b);g.fall.push({x:p.x,y:p.y,vy:0,c:v});g.g[a][b]=-1;g.score+=20}}))}
  else if(++g.miss>=6){g.miss=0;g.par^=1;g.g.unshift(g.newRow(0))}
  g.hud();if(g.g.every(row=>row.every(v=>v<0))){g.score+=500;return g.end(true)}
  for(let a=0;a<g.g.length;a++)if(g.g[a].some(v=>v>=0)&&pos(a,0).y+R>LINE)return g.end(false)};
 g.step=()=>{const s=g.shot;if(s){for(let k=0;k<2;k++){s.x+=s.vx/2;s.y+=s.vy/2;if(s.x<R){s.x=R;s.vx*=-1}if(s.x>W-R){s.x=W-R;s.vx*=-1}
   let hit=s.y<R+g.top;if(!hit)for(let r=0;r<g.g.length&&!hit;r++)for(let c=0;c<nc(r);c++)if(g.g[r][c]>=0){const p=pos(r,c);if(Math.hypot(p.x-s.x,p.y-s.y)<R*1.8){hit=true;break}}
   if(hit){g.shot=null;g.snap(s);break}}}
  g.fall.forEach(f=>{f.vy+=.5;f.y+=f.vy});g.fall=g.fall.filter(f=>f.y<H+30);g.pops.forEach(p=>p.t++);g.pops=g.pops.filter(p=>p.t<14)};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b>`,`${T.best} <b>${store.get("bubbles")}</b>`);
 g.end=win=>{g.running=false;if(g.score>store.get("bubbles"))store.set("bubbles",g.score);g.hud();overlay(win?T.win:T.over,`${T.score}: ${g.score}`,T.again)};
 const ball=(px,py,c,r=R-1)=>{x.fillStyle=COL[c];x.beginPath();x.arc(px,py,r,0,7);x.fill();x.fillStyle="rgba(255,255,255,.45)";x.beginPath();x.arc(px-r*.35,py-r*.35,r*.3,0,7);x.fill();x.strokeStyle="rgba(0,0,0,.12)";x.lineWidth=1.5;x.beginPath();x.arc(px,py,r,0,7);x.stroke()};
 g.draw=()=>{x.fillStyle=C.sky;x.fillRect(0,0,W,H);x.fillStyle=C.card;x.fillRect(0,LINE,W,H-LINE);
  x.strokeStyle=C.acc;x.setLineDash([6,6]);x.lineWidth=2;x.beginPath();x.moveTo(0,LINE);x.lineTo(W,LINE);x.stroke();x.setLineDash([]);
  g.g.forEach((row,r)=>row.forEach((v,c)=>{if(v>=0){const p=pos(r,c);ball(p.x,p.y,v)}}));
  g.pops.forEach(p=>{x.globalAlpha=1-p.t/14;x.strokeStyle=COL[p.c];x.lineWidth=3;x.beginPath();x.arc(p.x,p.y,R*(1+p.t/10),0,7);x.stroke();x.globalAlpha=1});
  g.fall.forEach(f=>ball(f.x,f.y,f.c));
  if(g.running&&!g.shot){x.strokeStyle=C.mute;x.setLineDash([2,8]);x.lineWidth=3;x.lineCap="round";let px=SX,py=SY,vx=Math.cos(g.ang),vy=Math.sin(g.ang);x.beginPath();x.moveTo(px,py);
   for(let i=0;i<60&&py>g.top+R;i++){px+=vx*8;py+=vy*8;if(px<R||px>W-R)vx*=-1;x.lineTo(px,py)}x.stroke();x.setLineDash([])}
  if(g.shot)ball(g.shot.x,g.shot.y,g.shot.c);else ball(SX,SY,g.cur);ball(SX+56,SY+8,g.nxt,12);
  x.fillStyle=C.mute;x.font="600 11px -apple-system,sans-serif";x.textAlign="center";x.fillText(`${6-g.miss}`,SX-56,SY+4)};
 let dragging=false;
 g.tap=(px,py)=>{if(py<SY-10){g.aim(px,py);dragging=true}};
 g.drag=px=>{};
 cv.addEventListener("pointermove",e=>{if(!dragging||!g.running)return;const r=cv.getBoundingClientRect();g.aim((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height)});
 cv.addEventListener("pointerup",()=>{if(dragging&&game===g&&g.running){dragging=false;g.shoot()}dragging=false});
 g.key=k=>{if(k=="ArrowLeft")g.ang=Math.max(-Math.PI+.15,g.ang-.06);if(k=="ArrowRight")g.ang=Math.min(-.15,g.ang+.06);if(k==" "||k=="ArrowUp")g.shoot()};
 g.pad=[];return g}});
