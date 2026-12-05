// Cờ caro: gomoku (five in a row) on a 13x13 board against a heuristic AI
EXTRA.push({id:"caro",title:{vi:"✖️ Cờ caro năm con",en:"✖️ Five in a row",zh:"✖️ 五子棋"},
intro:{vi:"Bạn đi quân đỏ, máy đi quân đen. Ai xếp được 5 quân liền nhau (ngang, dọc hoặc chéo) trước sẽ thắng.",en:"You play red, the computer plays black. First to line up five in a row (across, down or diagonal) wins.",zh:"你执红子，电脑执黑子。先连成五子（横、竖或斜）者获胜。"},
make(){const N=13,S=26,OX=(W-S*(N-1))/2,OY=80;const g={running:false};const D=[[1,0],[0,1],[1,1],[1,-1]];
 g.wins=store.get("caroW");g.reset=()=>{g.b=Array(N*N).fill(0);g.turn=1;g.last=-1;g.res=0;g.line=null;g.wait=0;g.n=0};
 const at=(c,r)=>c<0||r<0||c>=N||r>=N?-1:g.b[r*N+c];
 function five(k,p){const c=k%N,r=k/N|0;for(const[dx,dy]of D){let a=[k];for(let s=1;at(c+dx*s,r+dy*s)==p;s++)a.push((r+dy*s)*N+c+dx*s);for(let s=1;at(c-dx*s,r-dy*s)==p;s++)a.unshift((r-dy*s)*N+c-dx*s);if(a.length>=5)return a}return null}
 function sc(k,p){const c=k%N,r=k/N|0;let t=0;for(const[dx,dy]of D){let n=1,open=0;let s=1;while(at(c+dx*s,r+dy*s)==p){n++;s++}if(at(c+dx*s,r+dy*s)==0)open++;s=1;while(at(c-dx*s,r-dy*s)==p){n++;s++}if(at(c-dx*s,r-dy*s)==0)open++;
  t+=n>=5?1e6:n==4?(open==2?5e4:open?4e3:0):n==3?(open==2?2e3:open?150:0):n==2?(open==2?60:open?10:0):open}return t}
 function ai(){let best=-1,mv=[];for(let k=0;k<N*N;k++){if(g.b[k])continue;const c=k%N,r=k/N|0;let near=false;for(let dy=-2;dy<=2&&!near;dy++)for(let dx=-2;dx<=2;dx++)if(at(c+dx,r+dy)>0){near=true;break}if(!near&&g.n)continue;
  const v=sc(k,2)*1.1+sc(k,1)+Math.random();if(v>best){best=v;mv=[k]}}const k=g.n?mv[0]:(N*N>>1);place(k,2)}
 function place(k,p){g.b[k]=p;g.last=k;g.n++;const f=five(k,p);if(f){g.res=p;g.line=f;if(p==1){g.wins++;store.set("caroW",g.wins)}setTimeout(()=>g.end(),1000)}else if(g.n==N*N){g.res=3;setTimeout(()=>g.end(),600)}else{g.turn=3-p;if(g.turn==2)g.wait=20}g.hud()}
 g.tap=(px,py)=>{if(g.turn!=1||g.res)return;const c=Math.round((px-OX)/S),r=Math.round((py-OY)/S);if(c<0||r<0||c>=N||r>=N)return;const k=r*N+c;if(g.b[k])return;place(k,1)};
 g.step=()=>{if(g.wait>0&&--g.wait==0)ai()};
 g.hud=()=>hud(`${{vi:"Lượt",en:"Turn",zh:"轮到"}[LANG]} <b>${g.turn==1?"🔴":"⚫"}</b>`,`${{vi:"Thắng",en:"Wins",zh:"胜"}[LANG]} <b>${g.wins}</b>`);
 g.end=()=>{g.running=false;overlay(g.res==1?T.win:g.res==2?{vi:"Máy thắng!",en:"Computer wins!",zh:"电脑赢了！"}[LANG]:{vi:"Hoà!",en:"Draw!",zh:"平局！"}[LANG],"",T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle=C.paper;rr(OX-S*.6,OY-S*.6,S*(N-1)+S*1.2,S*(N-1)+S*1.2,16);x.fill();
  x.strokeStyle=C.line;x.lineWidth=1.2;for(let i=0;i<N;i++){x.beginPath();x.moveTo(OX+i*S,OY);x.lineTo(OX+i*S,OY+(N-1)*S);x.stroke();x.beginPath();x.moveTo(OX,OY+i*S);x.lineTo(OX+(N-1)*S,OY+i*S);x.stroke()}
  g.b.forEach((v,k)=>{if(!v)return;const cx=OX+(k%N)*S,cy=OY+(k/N|0)*S;x.fillStyle=v==1?C.acc:C.ink;x.beginPath();x.arc(cx,cy,S*.4,0,7);x.fill();if(k==g.last){x.strokeStyle=v==1?C.ink:C.acc;x.lineWidth=2;x.beginPath();x.arc(cx,cy,S*.18,0,7);x.stroke()}});
  if(g.line){x.strokeStyle="#ffd60a";x.lineWidth=5;x.lineCap="round";const p=k=>[OX+(k%N)*S,OY+(k/N|0)*S];x.beginPath();x.moveTo(...p(g.line[0]));x.lineTo(...p(g.line[g.line.length-1]));x.stroke()}
  x.fillStyle=C.mute;x.font="600 13px sans-serif";x.textAlign="center";x.fillText(g.turn==2&&!g.res?{vi:"Máy đang tính…",en:"Thinking…",zh:"电脑思考中…"}[LANG]:{vi:"Chạm vào giao điểm để đặt quân",en:"Tap an intersection to place a stone",zh:"点击交叉点落子"}[LANG],W/2,OY+(N-1)*S+46)};
 g.key=()=>{};g.pad=[];return g}});
