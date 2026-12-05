// Nối điểm thành ô: dots and boxes vs a careful AI
EXTRA.push({id:"dots",title:{vi:"▫️ Nối điểm thành ô",en:"▫️ Dots and boxes",zh:"▫️ 点格棋"},
intro:{vi:"Lần lượt nối hai điểm cạnh nhau. Ai vẽ cạnh thứ tư khép kín một ô thì được ô đó và đi thêm lượt. Chạm gần đoạn giữa hai điểm để vẽ. Nhiều ô hơn là thắng.",en:"Take turns joining two neighbouring dots. Whoever draws the fourth side of a box claims it and goes again. Tap near the gap between two dots to draw. Most boxes wins.",zh:"轮流连接相邻的两点。画出第四条边围成方格的一方得到该格并再走一步。点击两点之间的位置画线。格子多者胜。"},
make(){const g={running:false},N=5,B=N-1,SP=66,OX=(W-SP*B)/2,OY=110;
 g.reset=()=>{g.h=Array.from({length:N},()=>Array(B).fill(0));g.v=Array.from({length:B},()=>Array(N).fill(0));g.box=Array.from({length:B},()=>Array(B).fill(0));g.turn=1;g.wait=0;g.sc=[0,0,0];g.anim=[]};
 const sides=(b,i,j)=>(g.h[j][i]?1:0)+(g.h[j+1][i]?1:0)+(g.v[j][i]?1:0)+(g.v[j][i+1]?1:0);
 const adj=(t,i,j)=>t=="h"?[[i,j-1],[i,j]].filter(([a,c])=>c>=0&&c<B):[[i-1,j],[i,j]].filter(([a,c])=>a>=0&&a<B);
 g.lines=()=>{const L=[];for(let j=0;j<N;j++)for(let i=0;i<B;i++)if(!g.h[j][i])L.push(["h",i,j]);for(let j=0;j<B;j++)for(let i=0;i<N;i++)if(!g.v[j][i])L.push(["v",i,j]);return L};
 g.draw1=(t,i,j,p)=>{(t=="h"?g.h:g.v)[j][i]=p;g.anim.push([t,i,j,0]);let got=0;adj(t,i,j).forEach(([a,c])=>{if(!g.box[c][a]&&sides(0,a,c)==4){g.box[c][a]=p;g.sc[p]++;got=1}});g.hud();
  if(g.sc[1]+g.sc[2]==B*B)return g.end();if(!got){g.turn=3-p}if(g.turn==2)g.wait=30};
 g.ai=()=>{const L=g.lines();const score=([t,i,j])=>{let s=0;adj(t,i,j).forEach(([a,c])=>{const n=sides(0,a,c);if(n==3)s+=10;else if(n==2)s-=5});return s+Math.random()};
  L.sort((a,b)=>score(b)-score(a));g.draw1(...L[0],2)};
 g.step=()=>{g.anim.forEach(a=>a[3]=Math.min(1,a[3]+.12));if(g.turn==2&&g.wait>0&&--g.wait==0)g.ai()};
 g.tap=(px,py)=>{if(g.turn!=1)return;let best=null,bd=SP*.45;g.lines().forEach(([t,i,j])=>{const mx=t=="h"?OX+i*SP+SP/2:OX+i*SP,my=t=="h"?OY+j*SP:OY+j*SP+SP/2,d=Math.hypot(px-mx,py-my);if(d<bd){bd=d;best=[t,i,j]}});if(best)g.draw1(...best,1)};
 const Y={vi:"Bạn",en:"You",zh:"你"}[LANG]||"You",A={vi:"Máy",en:"CPU",zh:"电脑"}[LANG]||"CPU";
 g.hud=()=>hud(`<span style="color:var(--ink)">■</span> ${Y} <b>${g.sc[1]}</b> · <span style="color:var(--acc)">■</span> ${A} <b>${g.sc[2]}</b>`,`${T.best} <b>${store.get("dots")||"–"}</b>`);
 g.end=()=>{g.running=false;const a=g.sc[1],b=g.sc[2];if(a>b&&a>store.get("dots"))store.set("dots",a);g.hud();overlay(a>b?T.win:a==b?"🤝":T.over,`${a} – ${b}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);
  for(let j=0;j<B;j++)for(let i=0;i<B;i++){const p=g.box[j][i];if(p){x.fillStyle=p==1?C.ink:C.acc;x.globalAlpha=.85;rr(OX+i*SP+6,OY+j*SP+6,SP-12,SP-12,10);x.fill();x.globalAlpha=1;x.fillStyle="#fff";x.font="22px serif";x.textAlign="center";x.textBaseline="middle";x.fillText(p==1?"🦘":"🦜",OX+i*SP+SP/2,OY+j*SP+SP/2+1)}}
  const seg=(t,i,j,p,k)=>{const x1=OX+i*SP,y1=OY+j*SP,len=SP*k;x.strokeStyle=p==1?C.ink:C.acc;x.lineWidth=5;x.lineCap="round";x.beginPath();if(t=="h"){x.moveTo(x1+SP/2-len/2,y1);x.lineTo(x1+SP/2+len/2,y1)}else{x.moveTo(x1,y1+SP/2-len/2);x.lineTo(x1,y1+SP/2+len/2)}x.stroke()};
  const prog=(t,i,j)=>{const a=g.anim.find(q=>q[0]==t&&q[1]==i&&q[2]==j);return a?a[3]:1};
  for(let j=0;j<N;j++)for(let i=0;i<B;i++){if(g.h[j][i])seg("h",i,j,g.h[j][i],prog("h",i,j));else{x.strokeStyle=C.line;x.lineWidth=1;x.setLineDash([3,6]);x.beginPath();x.moveTo(OX+i*SP,OY+j*SP);x.lineTo(OX+i*SP+SP,OY+j*SP);x.stroke();x.setLineDash([])}}
  for(let j=0;j<B;j++)for(let i=0;i<N;i++){if(g.v[j][i])seg("v",i,j,g.v[j][i],prog("v",i,j));else{x.strokeStyle=C.line;x.lineWidth=1;x.setLineDash([3,6]);x.beginPath();x.moveTo(OX+i*SP,OY+j*SP);x.lineTo(OX+i*SP,OY+j*SP+SP);x.stroke();x.setLineDash([])}}
  x.fillStyle=C.ink;for(let j=0;j<N;j++)for(let i=0;i<N;i++){x.beginPath();x.arc(OX+i*SP,OY+j*SP,5,0,7);x.fill()}
  x.fillStyle=C.mute;x.font="15px system-ui";x.textAlign="center";x.textBaseline="alphabetic";x.fillText(g.running?(g.turn==1?({vi:"Lượt của bạn",en:"Your turn",zh:"轮到你"}[LANG]||""):"…"):"",W/2,OY+B*SP+60)};
 g.key=()=>{};g.pad=[];return g}});
