// Gạch rơi: falling-block puzzle genre, own art
EXTRA.push({id:"blocks",title:{vi:"🧱 Gạch rơi",en:"🧱 Falling bricks",zh:"🧱 落砖"},
intro:{vi:"Xoay và xếp các khối gạch rơi cho kín một hàng để xoá. ◀ ▶ di chuyển, ⟳ xoay, ▼ thả nhanh. Vuốt cũng được.",en:"Rotate and stack falling bricks to fill rows. ◀ ▶ move, ⟳ rotate, ▼ drop. Swipes work too.",zh:"旋转并堆叠落下的砖块填满整行即可消除。◀ ▶移动，⟳旋转，▼快速下落。也可滑动。"},
make(){const CW=10,CH=20,S=22,OX=(W-CW*S)/2,OY=18;const g={running:false};
 const SH=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]],[[1,1,0],[0,1,1]],[[0,1,1],[1,1,0]]];
 const CL=["#0a84ff","#ffcb45","#bf5af2","#ff9f0a","#30b158","#ff5a36","#64d2ff"];
 g.reset=()=>{g.m=Array.from({length:CH},()=>Array(CW).fill(0));g.score=0;g.lines=0;g.t=0;g.next=Math.random()*7|0;spawn()};
 function spawn(){g.k=g.next;g.next=Math.random()*7|0;g.p=SH[g.k].map(r=>r.slice());g.px=(CW-g.p[0].length)/2|0;g.py=0;if(hit(g.p,g.px,g.py))g.end()}
 function hit(p,px,py){return p.some((r,j)=>r.some((v,i)=>v&&(px+i<0||px+i>=CW||py+j>=CH||(py+j>=0&&g.m[py+j][px+i]))))}
 function rot(){const p=g.p[0].map((_,i)=>g.p.map(r=>r[i]).reverse());for(const d of[0,-1,1,-2,2])if(!hit(p,g.px+d,g.py)){g.p=p;g.px+=d;return}}
 function mv(d){if(!hit(g.p,g.px+d,g.py))g.px+=d}
 function lock(){g.p.forEach((r,j)=>r.forEach((v,i)=>{if(v&&g.py+j>=0)g.m[g.py+j][g.px+i]=g.k+1}));let n=0;g.m=g.m.filter(r=>{if(r.every(v=>v)){n++;return false}return true});while(g.m.length<CH)g.m.unshift(Array(CW).fill(0));
  if(n){g.lines+=n;g.score+=[0,100,300,500,800][n];g.flash=10}g.hud();spawn()}
 function down(){if(!hit(g.p,g.px,g.py+1))g.py++;else lock()}
 function drop(){while(!hit(g.p,g.px,g.py+1))g.py++;lock()}
 g.step=()=>{if(++g.t>=Math.max(6,40-g.lines*1.5)){g.t=0;down()}};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ${g.lines}≡`,`${T.best} <b>${store.get("blocks")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("blocks"))store.set("blocks",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 function cell(i,j,k,a){const X=OX+i*S,Y=OY+j*S;x.globalAlpha=a||1;x.fillStyle=CL[k];rr(X+1,Y+1,S-2,S-2,5);x.fill();x.fillStyle="rgba(255,255,255,.35)";rr(X+3,Y+3,S-6,5,3);x.fill();x.globalAlpha=1}
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle=g.flash>0?(g.flash--,C.acc+"22"):C.paper;rr(OX-4,OY-4,CW*S+8,CH*S+8,12);x.fill();
  g.m.forEach((r,j)=>r.forEach((v,i)=>{if(v)cell(i,j,v-1)}));
  if(g.p){let gy=g.py;while(!hit(g.p,g.px,gy+1))gy++;g.p.forEach((r,j)=>r.forEach((v,i)=>{if(v){cell(g.px+i,gy+j,g.k,.18);if(g.py+j>=0)cell(g.px+i,g.py+j,g.k)}}))}};
 g.key=k=>{if(k=="ArrowLeft")mv(-1);if(k=="ArrowRight")mv(1);if(k=="ArrowUp")rot();if(k=="ArrowDown")down();if(k==" ")drop()};
 g.swipe=(dx,dy)=>{if(Math.abs(dx)>Math.abs(dy))mv(Math.sign(dx));else dy>0?drop():rot()};g.tap=()=>rot();
 g.pad=[["◀",()=>mv(-1)],["⟳",()=>rot()],["▼",()=>drop()],["▶",()=>mv(1)]];g.padBelow=true;return g}});
