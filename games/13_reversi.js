// Lật cờ: reversi-style disc flipping vs a simple AI (corners matter)
EXTRA.push({id:"flip",title:{vi:"⚫ Lật cờ đen trắng",en:"⚫ Flip discs",zh:"⚫ 黑白翻棋"},
intro:{vi:"Đặt quân đen sao cho kẹp được quân cam của máy giữa hai quân của bạn; các quân bị kẹp sẽ lật màu. Hết bàn, ai nhiều quân hơn thì thắng. Mẹo: góc bàn rất quý!",en:"Place a dark disc so it traps the computer's orange discs between two of yours; trapped discs flip. When the board is full, whoever has more discs wins. Tip: corners are gold!",zh:"放下黑子，把电脑的橙子夹在你的两子之间，被夹的棋子会翻面。棋盘下满时子多者胜。提示：角落很宝贵！"},
make(){const g={running:false},N=8,S=40,OX=20,OY=84,D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],
 WT=[[99,-8,8,6,6,8,-8,99],[-8,-24,-4,-3,-3,-4,-24,-8],[8,-4,7,4,4,7,-4,8],[6,-3,4,0,0,4,-3,6]];
 const w=(i,j)=>WT[j<4?j:7-j][i];
 g.reset=()=>{g.b=Array.from({length:N},()=>Array(N).fill(0));g.b[3][3]=g.b[4][4]=2;g.b[3][4]=g.b[4][3]=1;g.turn=1;g.wait=0;g.f=Array.from({length:N},()=>Array(N).fill(1));g.last=null;g.msg=""};
 g.flips=(b,i,j,p)=>{if(b[j][i])return[];const o=3-p,out=[];for(const[dx,dy]of D){let x2=i+dx,y2=j+dy;const run=[];while(x2>=0&&y2>=0&&x2<N&&y2<N&&b[y2][x2]==o){run.push([x2,y2]);x2+=dx;y2+=dy}
  if(run.length&&x2>=0&&y2>=0&&x2<N&&y2<N&&b[y2][x2]==p)out.push(...run)}return out};
 g.moves=p=>{const m=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const f=g.flips(g.b,i,j,p);if(f.length)m.push([i,j,f])}return m};
 g.play=(i,j,f,p)=>{g.b[j][i]=p;g.f[j][i]=0;f.forEach(([a,c])=>{g.b[c][a]=p;g.f[c][a]=0});g.last=[i,j];g.hud()};
 g.count=p=>g.b.flat().filter(v=>v==p).length;
 g.next=()=>{const me=g.moves(1).length,ai=g.moves(2).length;if(!me&&!ai)return g.end();
  if(g.turn==1&&!me){g.turn=2;g.wait=40;g.msg="pass"}else if(g.turn==2&&!ai){g.turn=1;g.msg="pass"}else if(g.turn==2)g.wait=40};
 g.ai=()=>{const m=g.moves(2);if(!m.length){g.turn=1;return g.next()}let best=null,bs=-1e9;
  m.forEach(([i,j,f])=>{let s=w(i,j)+f.length*1.5+Math.random();if(s>bs){bs=s;best=[i,j,f]}});g.play(best[0],best[1],best[2],2);g.turn=1;g.next()};
 g.step=()=>{for(let j=0;j<N;j++)for(let i=0;i<N;i++)g.f[j][i]+=(1-g.f[j][i])*.18;if(g.turn==2&&g.wait>0&&--g.wait==0)g.ai()};
 g.tap=(px,py)=>{if(g.turn!=1)return;const i=Math.floor((px-OX)/S),j=Math.floor((py-OY)/S);if(i<0||j<0||i>=N||j>=N)return;const f=g.flips(g.b,i,j,1);if(!f.length)return;g.msg="";g.play(i,j,f,1);g.turn=2;g.next()};
 const L={vi:["Bạn","Máy","Máy bỏ lượt","Bạn hết nước, máy đi tiếp"],en:["You","CPU","CPU passes","No move for you, CPU again"],zh:["你","电脑","电脑跳过","你无棋可走，电脑继续"]}[LANG]||["You","CPU","",""];
 g.hud=()=>hud(`⚫ ${L[0]} <b>${g.count(1)}</b> · 🟠 ${L[1]} <b>${g.count(2)}</b>`,`${T.best} <b>${store.get("flip")||"–"}</b>`);
 g.end=()=>{g.running=false;const a=g.count(1),b=g.count(2);if(a>b&&a>store.get("flip"))store.set("flip",a);g.hud();overlay(a>b?T.win:a==b?"🤝":T.over,`${a} – ${b}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle=C.paper;rr(OX-8,OY-8,S*N+16,S*N+16,18);x.fill();x.strokeStyle=C.line;x.lineWidth=1;
  for(let k=0;k<=N;k++){x.beginPath();x.moveTo(OX+k*S,OY);x.lineTo(OX+k*S,OY+N*S);x.stroke();x.beginPath();x.moveTo(OX,OY+k*S);x.lineTo(OX+N*S,OY+k*S);x.stroke()}
  const hint=g.turn==1&&g.running?g.moves(1):[];x.fillStyle=C.acc;x.globalAlpha=.35;hint.forEach(([i,j])=>{x.beginPath();x.arc(OX+i*S+S/2,OY+j*S+S/2,4,0,7);x.fill()});x.globalAlpha=1;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const v=g.b[j][i];if(!v)continue;const cx=OX+i*S+S/2,cy=OY+j*S+S/2,sx=Math.max(.08,Math.abs(Math.cos((1-g.f[j][i])*Math.PI)));
   x.save();x.translate(cx,cy);x.scale(sx,1);x.fillStyle=v==1?C.ink:C.acc;x.beginPath();x.arc(0,0,S*.38,0,7);x.fill();x.fillStyle="rgba(255,255,255,.18)";x.beginPath();x.arc(-4,-5,S*.14,0,7);x.fill();x.restore()}
  if(g.last){x.strokeStyle=C.mute;x.lineWidth=2;x.beginPath();x.arc(OX+g.last[0]*S+S/2,OY+g.last[1]*S+S/2,S*.44,0,7);x.stroke()}
  x.fillStyle=C.mute;x.font="15px system-ui";x.textAlign="center";x.fillText(g.msg=="pass"?(g.turn==1?L[2]:L[3]):(g.turn==2&&g.running?"…":""),W/2,OY+N*S+44)};
 g.key=()=>{};g.pad=[];return g}});
