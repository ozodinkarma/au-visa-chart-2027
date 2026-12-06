// Dồn bi thẳng hàng: colour-lines genre; move a marble along a free path, make lines of 5+ (any direction) to clear them, otherwise 3 new marbles appear
EXTRA.push({id:"marbles",title:{vi:"🔵 Dồn bi thẳng hàng",en:"🔵 Marble lines",zh:"🔵 彩珠连线"},
intro:{vi:"Chạm một viên bi rồi chạm ô trống để di chuyển (phải có đường đi). Xếp từ 5 viên cùng màu thành hàng ngang, dọc hoặc chéo để xoá. Nếu không xoá được, 3 viên mới (xem trước ở trên) sẽ xuất hiện. Bàn đầy là hết.",en:"Tap a marble, then an empty cell to move it (there must be a clear path). Line up 5 or more of one colour across, down or diagonally to clear them. If nothing clears, 3 new marbles (previewed at the top) appear. A full board ends the game.",zh:"点一颗彩珠，再点空格移动（必须有通路）。横、竖或斜连成5颗以上同色即可消除。没消除时会出现3颗新珠（上方预览）。棋盘满了游戏结束。"},
make(){const g={running:false},tr=o=>o[LANG]||o.en,N=9,S=37,OX=(W-N*S)/2,OY=92,COL=["#ff5a36","#0a84ff","#30b158","#ffcb45","#af52de","#64d2ff","#8a5a3c"];
 const rnd=()=>Math.random()*COL.length|0;
 g.reset=()=>{g.b=Array(N*N).fill(-1);g.sc=Array(N*N).fill(0);g.score=0;g.sel=-1;g.path=null;g.pops=[];g.next=[rnd(),rnd(),rnd()];spawn(5);g.next=[rnd(),rnd(),rnd()]};
 function spawn(n){for(let k=0;k<n;k++){const e=g.b.map((v,i)=>v<0?i:-1).filter(i=>i>=0);if(!e.length)break;const i=e[Math.random()*e.length|0];g.b[i]=k<3&&n==3?g.next[k]:rnd();g.sc[i]=.01;clear(i)}}
 function bfs(a,b){const prev=new Map([[a,-1]]),q=[a];while(q.length){const c=q.shift();if(c==b)break;const cx=c%N,cy=c/N|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy,n=ny*N+nx;if(nx<0||ny<0||nx>=N||ny>=N||prev.has(n)||g.b[n]>=0)continue;prev.set(n,c);q.push(n)}}
  if(!prev.has(b))return null;const p=[];for(let c=b;c!=-1;c=prev.get(c))p.unshift(c);return p}
 function clear(i){const k=g.b[i];if(k<0)return 0;const cx=i%N,cy=i/N|0,hit=new Set();
  for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const line=[i];for(const s of[1,-1]){let x0=cx+dx*s,y0=cy+dy*s;while(x0>=0&&y0>=0&&x0<N&&y0<N&&g.b[y0*N+x0]==k){line.push(y0*N+x0);x0+=dx*s;y0+=dy*s}}if(line.length>=5)line.forEach(j=>hit.add(j))}
  hit.forEach(j=>{g.pops.push({j,k:g.b[j],t:0});g.b[j]=-1});if(hit.size){g.score+=hit.size*2+(hit.size-5)*hit.size;g.hud()}return hit.size}
 g.tap=(px,py)=>{if(g.path)return;const cx=Math.floor((px-OX)/S),cy=Math.floor((py-OY)/S);if(cx<0||cy<0||cx>=N||cy>=N)return;const i=cy*N+cx;
  if(g.b[i]>=0){g.sel=g.sel==i?-1:i;return}if(g.sel<0)return;const p=bfs(g.sel,i);if(!p){g.bad={i,t:0};return}g.path={p,k:0,col:g.b[g.sel]};g.b[g.sel]=-1;g.sel=-1};
 g.step=()=>{for(let i=0;i<N*N;i++)if(g.sc[i]>0&&g.sc[i]<1)g.sc[i]=Math.min(1,g.sc[i]+.12);g.pops.forEach(p=>p.t++);g.pops=g.pops.filter(p=>p.t<18);if(g.bad&&++g.bad.t>18)g.bad=null;
  if(g.path){g.path.k+=.5;if(g.path.k>=g.path.p.length-1){const d=g.path.p.at(-1);g.b[d]=g.path.col;g.sc[d]=1;g.path=null;if(!clear(d)){spawn(3);g.next=[rnd(),rnd(),rnd()];if(g.b.every(v=>v>=0))setTimeout(()=>g.end(),600)}}}};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b>`,`${T.best} <b>${store.get("marbles")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("marbles"))store.set("marbles",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 function ball(cx,cy,R,k){const gr=x.createRadialGradient(cx-R*.35,cy-R*.4,R*.1,cx,cy,R);gr.addColorStop(0,"#fff");gr.addColorStop(.3,COL[k]);gr.addColorStop(1,COL[k]);x.fillStyle=gr;x.beginPath();x.arc(cx,cy,R,0,7);x.fill()}
 g.draw=()=>{x.fillStyle=C.paper;x.fillRect(0,0,W,H);x.fillStyle=C.card;rr(OX-6,OY-6,N*S+12,N*S+12,14);x.fill();
  for(let i=0;i<N*N;i++){const cx=OX+(i%N)*S,cy=OY+(i/N|0)*S;x.fillStyle=g.bad&&g.bad.i==i?"rgba(255,90,54,.25)":C.line;rr(cx+2,cy+2,S-4,S-4,8);x.fill();
   if(g.b[i]>=0){const bob=g.sel==i?Math.abs(Math.sin(Date.now()/150))*-5:0;ball(cx+S/2,cy+S/2+bob,(S/2-5)*g.sc[i],g.b[i])}}
  if(g.path){const p=g.path.p,k=Math.floor(g.path.k),f=g.path.k-k,a=p[k],b=p[Math.min(k+1,p.length-1)];ball(OX+((a%N)*(1-f)+(b%N)*f)*S+S/2,OY+(((a/N|0))*(1-f)+((b/N|0))*f)*S+S/2,S/2-5,g.path.col)}
  g.pops.forEach(p=>{const q=p.t/18;x.globalAlpha=1-q;ball(OX+(p.j%N)*S+S/2,OY+(p.j/N|0)*S+S/2,(S/2-5)*(1+q*.6),p.k);x.globalAlpha=1});
  x.fillStyle=C.mute;x.font="600 13px system-ui";x.textAlign="right";x.textBaseline="middle";x.fillText(tr({vi:"Sắp tới:",en:"Next:",zh:"下一组："}),W/2-20,48);g.next.forEach((k,i)=>ball(W/2+i*30,48,11,k));
  x.textAlign="center";x.fillText(tr({vi:"5 viên thẳng hàng là xoá",en:"Five in a line clears",zh:"五颗连线即消除"}),W/2,OY+N*S+30)};
 g.key=()=>{};g.pad=[];return g}});
