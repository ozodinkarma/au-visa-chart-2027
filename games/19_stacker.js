// Tháp bánh tầng: timing stacker, tap to drop the sliding layer
EXTRA.push({id:"stacker",title:{vi:"🎂 Xếp tháp bánh tầng",en:"🎂 Layer cake tower",zh:"🎂 叠叠蛋糕塔"},
intro:{vi:"Lớp bánh trượt qua lại. Chạm màn hình (hoặc phím cách) để thả. Phần thừa ra ngoài sẽ bị cắt bỏ, nên thả càng khít càng tốt. Thả trùng khớp hoàn hảo để được thưởng!",en:"A cake layer slides back and forth. Tap (or press space) to drop it. Any overhang is sliced off, so line it up as closely as you can. Perfect drops earn a bonus!",zh:"蛋糕层左右滑动。点击屏幕（或空格键）放下。超出部分会被切掉，尽量对齐。完美对齐有奖励！"},
make(){const g={running:false},LH=22,COL=["#f6c1c9","#fbe3a1","#c9e4c5","#c7d8f5","#e9d3f2","#ffd8b5"];
 g.reset=()=>{g.st=[{x:W/2-70,w:140}];g.cur={x:0,w:140,d:1};g.sp=2.2;g.cam=0;g.score=0;g.bits=[];g.perf=0;g.combo=0};
 g.drop=()=>{if(!g.running)return;const top=g.st[g.st.length-1],c=g.cur;let l=Math.max(c.x,top.x),r=Math.min(c.x+c.w,top.x+top.w);
  if(r-l<=0){g.bits.push({x:c.x,w:c.w,y:g.st.length,vy:0});return g.end()}
  if(Math.abs(c.x-top.x)<4){l=top.x;r=top.x+top.w;g.combo++;g.perf=30;g.score+=2;if(g.combo>=3){l=Math.max(0,l-4);r=Math.min(W,r+4)}}else{g.combo=0;const cutX=c.x<top.x?c.x:r,cutW=c.w-(r-l);g.bits.push({x:cutX,w:cutW,y:g.st.length,vy:0})}
  g.st.push({x:l,w:r-l});g.score++;g.sp=Math.min(6,g.sp+.12);g.cur={x:g.st.length%2?-(r-l):W,w:r-l,d:g.st.length%2?1:-1};g.hud()};
 g.step=()=>{const c=g.cur;c.x+=c.d*g.sp;if(c.x+c.w>W+20&&c.d>0)c.d=-1;if(c.x<-20&&c.d<0)c.d=1;
  const want=Math.max(0,(g.st.length-12)*LH);g.cam+=(want-g.cam)*.1;g.bits.forEach(b=>{b.vy+=.4;b.fall=(b.fall||0)+b.vy});g.bits=g.bits.filter(b=>(b.fall||0)<600);if(g.perf)g.perf--};
 g.tap=()=>g.drop();
 g.hud=()=>hud(`${T.score} <b>${g.score}</b>`,`${T.best} <b>${store.get("stacker")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("stacker"))store.set("stacker",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 const Y=i=>H-40-(i+1)*LH+g.cam;
 g.layer=(lx,ly,w,i)=>{x.fillStyle=COL[i%COL.length];rr(lx,ly,w,LH-2,6);x.fill();x.fillStyle="rgba(255,255,255,.55)";x.fillRect(lx+4,ly+3,Math.max(0,w-8),3)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle=C.line;rr(W/2-100,H-40+g.cam,200,10,5);x.fill();
  g.st.forEach((s,i)=>{const y=Y(i);if(y>-LH&&y<H)g.layer(s.x,y,s.w,i)});
  g.bits.forEach(b=>{x.globalAlpha=.8;g.layer(b.x,Y(b.y)+(b.fall||0),b.w,b.y);x.globalAlpha=1});
  if(g.running)g.layer(g.cur.x,Y(g.st.length),g.cur.w,g.st.length);
  x.fillStyle=C.acc;x.beginPath();const t=g.st[g.st.length-1];x.arc(t.x+t.w/2,Y(g.st.length-1)-4,4,0,7);x.fill();
  if(g.perf){x.globalAlpha=g.perf/30;x.fillStyle=C.acc;x.font="700 22px system-ui";x.textAlign="center";x.fillText(g.combo>=3?"PERFECT ×"+g.combo:"PERFECT",W/2,70);x.globalAlpha=1}};
 g.key=k=>{if(k==" "||k=="Enter")g.drop()};g.pad=[];return g}});
