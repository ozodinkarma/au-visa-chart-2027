// Mê cung bụi rậm: random maze race against the clock
EXTRA.push({id:"maze",title:{vi:"🌿 Mê cung bụi rậm",en:"🌿 Bush maze",zh:"🌿 灌木迷宫"},
intro:{vi:"Dẫn chú gấu túi nhỏ ra tới lá cờ cam trong 90 giây. Mỗi mê cung qua được sẽ lớn hơn một chút. Vuốt, dùng phím mũi tên hoặc nút bên dưới (giữ để chạy liên tục).",en:"Guide the little wombat to the orange flag. You have 90 seconds; each maze you clear gets a little bigger. Swipe, use the arrow keys or the buttons (hold to keep moving).",zh:"带小袋熊走到橙色旗子处。限时90秒，每过一关迷宫都会变大一点。滑动、方向键或下方按钮（按住可连续移动）。"},
make(){const g={running:false,padBelow:true};
 g.gen=n=>{const c=n,r=Math.round(n*1.3);g.c=c;g.r=r;g.cell=Array.from({length:c*r},()=>({n:1,e:1,s:1,w:1,v:0}));const st=[0];g.cell[0].v=1;
  while(st.length){const k=st[st.length-1],i=k%c,j=k/c|0,nb=[];if(j>0&&!g.cell[k-c].v)nb.push(["n",k-c,"s"]);if(i<c-1&&!g.cell[k+1].v)nb.push(["e",k+1,"w"]);if(j<r-1&&!g.cell[k+c].v)nb.push(["s",k+c,"n"]);if(i>0&&!g.cell[k-1].v)nb.push(["w",k-1,"e"]);
   if(!nb.length){st.pop();continue}const[d,m,o]=nb[Math.random()*nb.length|0];g.cell[k][d]=0;g.cell[m][o]=0;g.cell[m].v=1;st.push(m)}
  g.S=Math.min(320/c,420/r);g.ox=(W-g.S*c)/2;g.oy=(H-g.S*r)/2;g.p=[0,0];g.a=[0,0];g.trail=[]};
 g.reset=()=>{g.lvl=0;g.time=90*60;g.score=0;g.gen(6);g.hold={};g.cool=0};
 g.go=(dx,dy)=>{if(!g.running)return;const[i,j]=g.p,k=j*g.c+i,cl=g.cell[k],d=dx>0?"e":dx<0?"w":dy>0?"s":"n";if(cl[d])return;g.trail.push([i,j]);if(g.trail.length>40)g.trail.shift();g.p=[i+dx,j+dy];
  if(g.p[0]==g.c-1&&g.p[1]==g.r-1){g.score++;g.lvl++;g.time+=8*60;g.gen(Math.min(14,6+g.lvl));g.hud()}};
 g.step=()=>{g.a=g.a.map((v,k)=>v+(g.p[k]-v)*.4);if(--g.time<=0)return g.end();if(g.time%60==0)g.hud();
  if(g.cool>0)g.cool--;else{const h=g.hold;const d=h.l?[-1,0]:h.r?[1,0]:h.u?[0,-1]:h.d?[0,1]:null;if(d){g.go(...d);g.cool=7}}};
 const Lv={vi:"Mê cung",en:"Mazes",zh:"迷宫"}[LANG]||"Mazes";
 g.hud=()=>hud(`⏱ <b>${Math.max(0,g.time/60|0)}</b> · ${Lv} <b>${g.score}</b>`,`${T.best} <b>${store.get("maze")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("maze"))store.set("maze",g.score);g.hud();overlay(T.over,`${Lv}: ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);const S=g.S,ox=g.ox,oy=g.oy;x.fillStyle=C.paper;rr(ox-6,oy-6,S*g.c+12,S*g.r+12,12);x.fill();
  x.fillStyle=C.acc;x.globalAlpha=.18;g.trail.forEach(([i,j])=>{x.beginPath();x.arc(ox+i*S+S/2,oy+j*S+S/2,S*.15,0,7);x.fill()});x.globalAlpha=1;
  x.strokeStyle="#4f7a4a";x.lineWidth=Math.max(2,S*.14);x.lineCap="round";x.beginPath();
  g.cell.forEach((cl,k)=>{const i=k%g.c,j=k/g.c|0,px=ox+i*S,py=oy+j*S;if(cl.n){x.moveTo(px,py);x.lineTo(px+S,py)}if(cl.w){x.moveTo(px,py);x.lineTo(px,py+S)}if(j==g.r-1&&cl.s){x.moveTo(px,py+S);x.lineTo(px+S,py+S)}if(i==g.c-1&&cl.e){x.moveTo(px+S,py);x.lineTo(px+S,py+S)}});x.stroke();
  const fx=ox+(g.c-1)*S+S/2,fy=oy+(g.r-1)*S+S/2;x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.moveTo(fx-S*.2,fy+S*.3);x.lineTo(fx-S*.2,fy-S*.3);x.stroke();x.fillStyle=C.acc;x.beginPath();x.moveTo(fx-S*.2,fy-S*.3);x.lineTo(fx+S*.3,fy-S*.15);x.lineTo(fx-S*.2,fy);x.fill();
  const cx=ox+g.a[0]*S+S/2,cy=oy+g.a[1]*S+S/2,rad=S*.32;x.fillStyle="#8a6a52";x.beginPath();x.ellipse(cx,cy,rad,rad*.85,0,0,7);x.fill();x.beginPath();x.arc(cx-rad*.6,cy-rad*.7,rad*.3,0,7);x.arc(cx+rad*.6,cy-rad*.7,rad*.3,0,7);x.fill();
  x.fillStyle=C.ink;x.beginPath();x.arc(cx-rad*.3,cy-rad*.1,rad*.12,0,7);x.arc(cx+rad*.3,cy-rad*.1,rad*.12,0,7);x.fill();x.beginPath();x.ellipse(cx,cy+rad*.25,rad*.22,rad*.15,0,0,7);x.fill()};
 g.key=k=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(m)g.go(...m)};
 g.swipe=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?g.go(Math.sign(dx),0):g.go(0,Math.sign(dy));
 g.pad=[["◀",null,"l"],["▲",null,"u"],["▼",null,"d"],["▶",null,"r"]];return g}});
