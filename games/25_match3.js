// Ghép ba trái cây vườn nhà: match-3 swap puzzle (tap two neighbours or swipe), 30 moves per round
EXTRA.push({id:"match3",title:{vi:"🍋 Ghép ba trái cây",en:"🍋 Fruit-bowl match",zh:"🍋 水果三消"},
intro:{vi:"Đổi chỗ hai ô cạnh nhau (chạm lần lượt hoặc vuốt) để xếp 3 trái cây giống nhau thành hàng. Có 30 lượt, ghép càng dài càng nhiều điểm!",en:"Swap two neighbouring tiles (tap both or swipe) to line up 3 or more of the same fruit. You have 30 moves; longer matches score more!",zh:"交换相邻的两格（依次点击或滑动），让3个或更多相同水果连成一线。共30步，连得越长分越高！"},
make(){const g={running:false},N=8,S=40,OX=(W-N*S)/2,OY=90,F=["#ff5a36","#ffcd00","#30b158","#0a84ff","#af52de","#ff9500"];
 const at=(c,r)=>g.b[r*N+c];
 g.reset=()=>{g.b=[];for(let i=0;i<N*N;i++)g.b.push({k:Math.random()*6|0,y:0,pop:0});while(find().length)find().forEach(i=>g.b[i].k=Math.random()*6|0);g.sel=-1;g.moves=30;g.score=0;g.busy=0;g.combo=0;g.ts=null};
 function find(){const m=new Set();for(let r=0;r<N;r++)for(let c=0;c<N;c++){const k=at(c,r).k;if(k<0)continue;if(c<N-2&&at(c+1,r).k==k&&at(c+2,r).k==k){let e=c;while(e<N&&at(e,r).k==k){m.add(r*N+e);e++}}if(r<N-2&&at(c,r+1).k==k&&at(c,r+2).k==k){let e=r;while(e<N&&at(c,e).k==k){m.add(e*N+c);e++}}}return [...m]}
 function swap(a,b){const t=g.b[a].k;g.b[a].k=g.b[b].k;g.b[b].k=t}
 function tryswap(a,b){const ac=a%N,ar=a/N|0,bc=b%N,br=b/N|0;if(Math.abs(ac-bc)+Math.abs(ar-br)!=1)return false;swap(a,b);if(!find().length){swap(a,b);g.shake=12;return true}g.moves--;g.combo=0;g.busy=1;resolve();return true}
 function resolve(){const m=find();if(!m.length){g.busy=0;g.hud();if(g.moves<=0)setTimeout(()=>g.end(),400);return}g.combo++;g.score+=m.length*10*g.combo;m.forEach(i=>{g.b[i].k=-1;g.b[i].pop=10});g.hud();
  setTimeout(()=>{for(let c=0;c<N;c++){let w=N-1;for(let r=N-1;r>=0;r--){const q=at(c,r);if(q.k>=0){if(w!=r){at(c,w).k=q.k;at(c,w).y=(w-r)*S;q.k=-1}w--}}for(let r=w;r>=0;r--){at(c,r).k=Math.random()*6|0;at(c,r).y=(w+1)*S}}setTimeout(resolve,260)},180)}
 const cell=(px,py)=>{const c=Math.floor((px-OX)/S),r=Math.floor((py-OY)/S);return c<0||r<0||c>=N||r>=N?-1:r*N+c};
 g.tap=(px,py)=>{if(g.busy)return;const i=cell(px,py);g.ts={i,x:px,y:py};if(i<0)return;if(g.sel<0){g.sel=i;return}if(g.sel==i){g.sel=-1;return}if(!tryswap(g.sel,i))g.sel=i;else g.sel=-1};
 g.swipe=(dx,dy)=>{if(g.busy||!g.ts||g.ts.i<0)return;const i=g.ts.i,c=i%N,r=i/N|0;let j=-1;if(Math.abs(dx)>Math.abs(dy)){const nc=c+Math.sign(dx);if(nc>=0&&nc<N)j=i+Math.sign(dx)}else{const nr=r+Math.sign(dy);if(nr>=0&&nr<N)j=i+Math.sign(dy)*N}if(j>=0){g.sel=-1;tryswap(i,j)}};
 g.step=()=>{g.b.forEach(q=>{if(q.y>0)q.y=Math.max(0,q.y-9);if(q.pop>0)q.pop--});if(g.shake)g.shake--};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ${({vi:"Lượt",en:"Moves",zh:"步数"})[LANG]||"Moves"} <b>${g.moves}</b>`,`${T.best} <b>${store.get("match3")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("match3"))store.set("match3",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 function fruit(k,cx,cy,s){x.save();x.translate(cx,cy);x.scale(s,s);x.fillStyle=F[k];x.strokeStyle="rgba(0,0,0,.15)";x.lineWidth=2;
  if(k==0){x.beginPath();x.arc(0,2,13,0,7);x.fill();x.stroke();x.strokeStyle="#5a3";x.beginPath();x.moveTo(0,-10);x.lineTo(3,-16);x.stroke()}
  else if(k==1){x.beginPath();x.ellipse(0,0,15,11,0,0,7);x.fill();x.stroke()}
  else if(k==2){x.beginPath();x.moveTo(0,-15);x.lineTo(14,0);x.lineTo(0,15);x.lineTo(-14,0);x.closePath();x.fill();x.stroke()}
  else if(k==3){for(let a=0;a<3;a++){x.beginPath();x.arc(Math.cos(a*2.09)*6,Math.sin(a*2.09)*6+1,7,0,7);x.fill()}}
  else if(k==4){x.beginPath();x.moveTo(0,14);x.bezierCurveTo(-18,0,-10,-16,0,-6);x.bezierCurveTo(10,-16,18,0,0,14);x.fill();x.stroke()}
  else{rr(-12,-12,24,24,7);x.fill();x.stroke()}
  x.fillStyle="rgba(255,255,255,.55)";x.beginPath();x.arc(-5,-5,3.5,0,7);x.fill();x.restore()}
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);const sh=g.shake?Math.sin(g.shake)*3:0;x.fillStyle=C.paper;rr(OX-8+sh,OY-8,N*S+16,N*S+16,18);x.fill();
  g.b.forEach((q,i)=>{const c=i%N,r=i/N|0,cx=OX+c*S+S/2+sh,cy=OY+r*S+S/2-q.y;if(i==g.sel){x.fillStyle=C.line;rr(OX+c*S+2,OY+r*S+2,S-4,S-4,10);x.fill()}
   if(q.k>=0)fruit(q.k,cx,cy,1);else if(q.pop>0){x.strokeStyle=C.acc;x.globalAlpha=q.pop/10;x.lineWidth=2;x.beginPath();x.arc(cx,cy,(10-q.pop)*2+6,0,7);x.stroke();x.globalAlpha=1}});
  if(g.combo>1&&g.busy){x.fillStyle=C.acc;x.font="800 22px sans-serif";x.textAlign="center";x.fillText("×"+g.combo,W/2,OY+N*S+44)}};
 g.key=()=>{};g.pad=[];return g}});
