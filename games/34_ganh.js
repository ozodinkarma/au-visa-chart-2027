// Cờ gánh: traditional Vietnamese capture-by-conversion board game vs a simple AI
EXTRA.push({id:"ganh",title:{vi:"⚫ Cờ gánh",en:"⚫ Cờ gánh (Vietnamese carry chess)",zh:"⚫ 越南担子棋"},
intro:{vi:"Trò chơi dân gian Việt Nam. Mỗi bên 8 quân, đi một bước theo đường kẻ. 'Gánh': đi vào giữa hai quân địch thẳng hàng thì cả hai đổi sang màu bạn. 'Vây': quân địch không còn đường đi cũng đổi màu. Ăn hết quân đối thủ là thắng. Bạn cầm quân cam, đi trước.",en:"A traditional Vietnamese game. Each side has 8 stones that move one step along the lines. 'Carry': step between two enemy stones in a line and both flip to your colour. 'Trap': enemy stones with no way to move flip too. Convert every enemy stone to win. You play orange and go first.",zh:"越南传统棋类。每方8枚棋子，沿线走一步。“担”：走到两枚成一直线的敌子中间，两枚敌子都变成你的颜色。“围”：无路可走的敌子也会变色。把对方棋子全部变成你的即获胜。你执橙子先行。"},
make(){const g={running:false},N=5,SP=70,OX=40,OY=110,P=1,A=2;
 const adj=(i,j)=>{const d=[[1,0],[-1,0],[0,1],[0,-1]];if((i+j)%2==0)d.push([1,1],[1,-1],[-1,1],[-1,-1]);return d.map(([a,b])=>[i+a,j+b,a,b]).filter(([a,b])=>a>=0&&b>=0&&a<N&&b<N)};
 const clone=b=>b.map(r=>r.slice());
 const apply=(b,m,who)=>{const o=who==P?A:P,[fi,fj,ti,tj]=m;b=clone(b);b[fj][fi]=0;b[tj][ti]=who;let got=0;
  for(const[a,c,di,dj]of adj(ti,tj)){if(di<0||(di==0&&dj<0))continue;const bi=ti-di,bj=tj-dj;if(bi<0||bj<0||bi>=N||bj>=N)continue;if(b[c][a]==o&&b[bj][bi]==o){b[c][a]=who;b[bj][bi]=who;got+=2}}
  const seen=new Set();for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(b[j][i]!=o||seen.has(i+","+j))continue;const grp=[[i,j]],s2=new Set([i+","+j]);let lib=false;
   for(let k=0;k<grp.length;k++)for(const[a,c]of adj(...grp[k])){if(b[c][a]==0)lib=true;else if(b[c][a]==o&&!s2.has(a+","+c)){s2.add(a+","+c);grp.push([a,c])}}
   s2.forEach(v=>seen.add(v));if(!lib){grp.forEach(([a,c])=>b[c][a]=who);got+=grp.length}}
  return{b,got}};
 const movesOf=(b,who)=>{const ms=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(b[j][i]==who)for(const[a,c]of adj(i,j))if(b[c][a]==0)ms.push([i,j,a,c]);return ms};
 const count=(b,who)=>b.flat().filter(v=>v==who).length;
 g.reset=()=>{g.b=[[A,A,A,A,A],[A,0,0,0,A],[A,0,0,0,P],[P,0,0,0,P],[P,P,P,P,P]];g.turn=P;g.sel=null;g.last=null;g.flash=[];g.wait=0;g.n=0;g.hud()};
 g.ai=()=>{const ms=movesOf(g.b,A);if(!ms.length)return g.end(true);let best=-1e9,pick=ms[0];
  for(const m of ms){const r=apply(g.b,m,A);let worst=0;for(const om of movesOf(r.b,P)){const rr2=apply(r.b,om,P);worst=Math.max(worst,rr2.got)}const sc=r.got*10-worst*9+Math.random()*2;if(sc>best){best=sc;pick=m}}
  g.doMove(pick,A)};
 g.doMove=(m,who)=>{const before=clone(g.b),r=apply(g.b,m,who);g.b=r.b;g.last=m;g.n++;g.flash=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(before[j][i]&&before[j][i]!=g.b[j][i])g.flash.push({i,j,t:30});
  g.turn=who==P?A:P;g.hud();if(!count(g.b,A))return g.end(true);if(!count(g.b,P))return g.end(false);
  if(!movesOf(g.b,g.turn).length)return g.end(g.turn==A);if(g.n>=160)return g.end(null);if(g.turn==A)g.wait=28};
 g.tap=(X,Y)=>{if(g.turn!=P)return;const i=Math.round((X-OX)/SP),j=Math.round((Y-OY)/SP);if(i<0||j<0||i>=N||j>=N||Math.hypot(X-OX-i*SP,Y-OY-j*SP)>30)return;
  if(g.b[j][i]==P){g.sel=[i,j];return}if(g.sel&&g.b[j][i]==0&&adj(...g.sel).some(([a,c])=>a==i&&c==j)){const m=[...g.sel,i,j];g.sel=null;g.doMove(m,P)}};
 g.step=()=>{g.flash.forEach(f=>f.t--);if(g.wait>0&&--g.wait==0&&g.running)g.ai()};
 g.hud=()=>hud(`🟠 <b>${count(g.b,P)}</b> · ⚫ <b>${count(g.b,A)}</b>`,`${T.best} <b>${store.get("ganh")}</b>`);
 g.end=win=>{g.running=false;const sc=count(g.b,P);if(win&&sc>store.get("ganh"))store.set("ganh",sc);g.hud();overlay(win?T.win:win===null?({vi:"Hòa",en:"Draw",zh:"平局"}[LANG]||"Draw"):T.over,`🟠 ${count(g.b,P)} · ⚫ ${count(g.b,A)}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle="#f3e7cf";rr(OX-26,OY-26,SP*4+52,SP*4+52,18);x.fill();
  x.strokeStyle="#8a6a3e";x.lineWidth=2;x.lineCap="round";for(let k=0;k<N;k++){x.beginPath();x.moveTo(OX,OY+k*SP);x.lineTo(OX+4*SP,OY+k*SP);x.stroke();x.beginPath();x.moveTo(OX+k*SP,OY);x.lineTo(OX+k*SP,OY+4*SP);x.stroke()}
  x.beginPath();[[0,0,4,4],[4,0,0,4],[2,0,4,2],[4,2,2,4],[2,4,0,2],[0,2,2,0]].forEach(([a,b,c,d])=>{x.moveTo(OX+a*SP,OY+b*SP);x.lineTo(OX+c*SP,OY+d*SP)});x.stroke();
  if(g.last){x.strokeStyle=C.acc;x.lineWidth=4;x.globalAlpha=.35;x.beginPath();x.moveTo(OX+g.last[0]*SP,OY+g.last[1]*SP);x.lineTo(OX+g.last[2]*SP,OY+g.last[3]*SP);x.stroke();x.globalAlpha=1}
  if(g.sel){for(const[a,c]of adj(...g.sel))if(g.b[c][a]==0){x.fillStyle=C.acc;x.globalAlpha=.35;x.beginPath();x.arc(OX+a*SP,OY+c*SP,10,0,7);x.fill();x.globalAlpha=1}}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const v=g.b[j][i];if(!v)continue;const X=OX+i*SP,Y=OY+j*SP,fl=g.flash.find(f=>f.i==i&&f.j==j&&f.t>0),s=g.sel&&g.sel[0]==i&&g.sel[1]==j;
   const rad=22+(fl?Math.sin(fl.t/3)*3:0)+(s?3:0);x.fillStyle="rgba(0,0,0,.15)";x.beginPath();x.arc(X+2,Y+3,rad,0,7);x.fill();
   x.fillStyle=v==P?C.acc:"#1d1d1d";x.beginPath();x.arc(X,Y,rad,0,7);x.fill();x.fillStyle="rgba(255,255,255,.28)";x.beginPath();x.arc(X-7,Y-7,rad*.32,0,7);x.fill();
   if(s){x.strokeStyle=C.ink;x.lineWidth=2.5;x.beginPath();x.arc(X,Y,rad+5,0,7);x.stroke()}}
  x.fillStyle=C.mute;x.font="600 13px -apple-system,sans-serif";x.textAlign="center";x.textBaseline="middle";
  x.fillText(g.turn==P?({vi:"Lượt bạn",en:"Your move",zh:"轮到你"}[LANG]||"Your move"):({vi:"Máy đang nghĩ…",en:"Thinking…",zh:"电脑思考中…"}[LANG]||"Thinking…"),W/2,OY+4*SP+60)};
 g.key=()=>{};g.pad=[];return g}});
