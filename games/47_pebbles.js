// Sỏi năm hàng: colour-lines puzzle on a 9x9 board; move a pebble along a clear path, line up 5 to clear, 3 new ones arrive otherwise
EXTRA.push({id:"pebbles",title:{vi:"🪨 Xếp sỏi năm hàng",en:"🪨 Five-in-a-row pebbles",zh:"🪨 五子连珠石"},
intro:{vi:"Chạm một viên sỏi rồi chạm ô trống để di chuyển, chỉ đi được nếu có đường trống (không đi chéo). Xếp 5 viên cùng màu thành hàng ngang, dọc hoặc chéo để xoá và ghi điểm. Mỗi lần không xoá được, 3 viên mới xuất hiện (xem trước ở trên). Đầy bàn là hết lượt.",en:"Tap a pebble, then an empty square to move it, as long as a clear path exists (no diagonal steps). Line up 5 of one colour horizontally, vertically or diagonally to clear them and score. Each move that clears nothing brings 3 new pebbles (previewed at the top). A full board ends the game.",zh:"点一颗石子，再点空格移动它，前提是有畅通的路径（不能斜走）。把5颗同色石子连成横、竖或斜线即可消除得分。每次没有消除，就会出现3颗新石子（上方可预览）。棋盘满了游戏结束。"},
make(){const g={running:false},N=9,S=38,OX=(W-N*S)/2,OY=96,tr=o=>o[LANG]||o.en,COL=["#ff5a36","#0a84ff","#30b158","#ffd60a","#af52de","#64d2ff","#8a5a3c"];
 const rnd=()=>Math.random()*COL.length|0,empties=()=>{const e=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(g.b[r][c]<0)e.push([r,c]);return e};
 g.reset=()=>{g.b=Array.from({length:N},()=>Array(N).fill(-1));g.score=0;g.sel=null;g.anim=null;g.pops=[];g.t=0;g.next=[rnd(),rnd(),rnd()];drop(5)};
 function drop(n){const e=empties();const out=[];for(let i=0;i<n&&e.length;i++){const k=Math.random()*e.length|0,[r,c]=e.splice(k,1)[0];g.b[r][c]=i<3&&n==3?g.next[i]:rnd();out.push([r,c])}
  g.next=[rnd(),rnd(),rnd()];out.forEach(([r,c])=>{g.pops.push({r,c,t:0,grow:1})});out.forEach(([r,c])=>clear(r,c,true));if(!empties().length)setTimeout(()=>g.end(),400)}
 function line(r,c){const v=g.b[r][c];if(v<0)return[];let all=[];for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const L=[[r,c]];
   for(const s of[1,-1]){let a=r+dr*s,b=c+dc*s;while(a>=0&&b>=0&&a<N&&b<N&&g.b[a][b]==v){L.push([a,b]);a+=dr*s;b+=dc*s}}if(L.length>=5)all=all.concat(L)}return all}
 function clear(r,c,auto){const L=line(r,c);if(!L.length)return false;const u=new Set(L.map(q=>q.join()));
  u.forEach(k=>{const[a,b]=k.split(",").map(Number);g.pops.push({r:a,c:b,t:0,col:g.b[a][b]});g.b[a][b]=-1});g.score+=u.size*2+(u.size-5)*4;g.hud();return true}
 function path(a,b){const prev=new Map(),q=[a],key=p=>p[0]*N+p[1];prev.set(key(a),null);
  while(q.length){const p=q.shift();if(p[0]==b[0]&&p[1]==b[1]){const out=[];let k=key(p);while(k!=null){out.unshift([k/N|0,k%N]);k=prev.get(k)}return out}
   for(const[dr,dc]of[[0,1],[1,0],[0,-1],[-1,0]]){const r=p[0]+dr,c=p[1]+dc;if(r<0||c<0||r>=N||c>=N||g.b[r][c]>=0||prev.has(r*N+c))continue;prev.set(r*N+c,key(p));q.push([r,c])}}return null}
 g.tap=(px,py)=>{if(g.anim)return;const c=Math.floor((px-OX)/S),r=Math.floor((py-OY)/S);if(r<0||c<0||r>=N||c>=N)return;
  if(g.b[r][c]>=0){g.sel=[r,c];return}if(!g.sel)return;const p=path(g.sel,[r,c]);if(!p){g.nope=20;return}
  const v=g.b[g.sel[0]][g.sel[1]];g.b[g.sel[0]][g.sel[1]]=-1;g.anim={p,v,i:0};g.sel=null};
 g.step=()=>{g.t++;if(g.nope)g.nope--;g.pops.forEach(p=>p.t++);g.pops=g.pops.filter(p=>p.t<18);
  if(g.anim){g.anim.i+=.5;if(g.anim.i>=g.anim.p.length-1){const[r,c]=g.anim.p.at(-1);g.b[r][c]=g.anim.v;g.anim=null;if(!clear(r,c))drop(3)}}};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b>`,`${T.best} <b>${store.get("pebbles")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("pebbles"))store.set("pebbles",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 function peb(X,Y,R,col){x.fillStyle="rgba(0,0,0,.15)";x.beginPath();x.ellipse(X,Y+R*.35,R,R*.7,0,0,7);x.fill();
  const gr=x.createRadialGradient(X-R*.35,Y-R*.4,R*.1,X,Y,R);gr.addColorStop(0,"#fff");gr.addColorStop(.25,col);gr.addColorStop(1,col);x.fillStyle=gr;x.beginPath();x.arc(X,Y,R,0,7);x.fill()}
 g.draw=()=>{x.fillStyle=C.paper;x.fillRect(0,0,W,H);
  x.fillStyle=C.mute;x.font="600 13px system-ui";x.textAlign="left";x.textBaseline="middle";x.fillText(tr({vi:"Lượt sau:",en:"Next:",zh:"下一批："}),OX,44);
  g.next.forEach((v,i)=>peb(OX+96+i*34,44,11,COL[v]));
  if(g.nope){x.fillStyle=C.acc;x.textAlign="right";x.fillText(tr({vi:"Không có đường đi!",en:"No clear path!",zh:"没有通路！"}),W-OX,44)}
  x.fillStyle=C.card;rr(OX-6,OY-6,N*S+12,N*S+12,14);x.fill();
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const X=OX+c*S,Y=OY+r*S;x.fillStyle=C.line;rr(X+2,Y+2,S-4,S-4,9);x.fill();
   const v=g.b[r][c];if(v<0)continue;const sel=g.sel&&g.sel[0]==r&&g.sel[1]==c,bob=sel?Math.abs(Math.sin(g.t/6))*-5:0;
   const pp=g.pops.find(p=>p.grow&&p.r==r&&p.c==c),k=pp?pp.t/18:1;peb(X+S/2,Y+S/2+bob,(S*.36)*k,COL[v])}
  g.pops.forEach(p=>{if(p.grow)return;const k=p.t/18;x.globalAlpha=1-k;x.strokeStyle=COL[p.col];x.lineWidth=3;x.beginPath();x.arc(OX+p.c*S+S/2,OY+p.r*S+S/2,S*.3+k*14,0,7);x.stroke();x.globalAlpha=1});
  if(g.anim){const i=Math.min(g.anim.i,g.anim.p.length-1),a=g.anim.p[Math.floor(i)],b=g.anim.p[Math.min(g.anim.p.length-1,Math.floor(i)+1)],f=i%1;
   peb(OX+(a[1]+(b[1]-a[1])*f)*S+S/2,OY+(a[0]+(b[0]-a[0])*f)*S+S/2,S*.36,COL[g.anim.v])}};
 g.key=()=>{};g.pad=[];return g}});
