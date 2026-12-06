// Xếp khối gỗ: 8x8 block-placement puzzle; pick one of three wooden pieces, tap the board to place it, full rows or columns clear; ends when no piece fits, own art
EXTRA.push({id:"blockfit",title:{vi:"🪵 Xếp khối gỗ",en:"🪵 Timber block fit",zh:"🪵 木块拼放"},
intro:{vi:"Chạm chọn một trong ba khối gỗ ở dưới, rồi chạm vào bàn để đặt (khối nằm quanh ô bạn chạm). Lấp đầy một hàng hoặc một cột để xoá. Đặt hết ba khối thì có ba khối mới. Hết chỗ đặt là thua.",en:"Tap one of the three timber pieces below, then tap the board to place it (the piece centres on the cell you tap). Fill a whole row or column to clear it. Use all three and you get three more. No room left means game over.",zh:"点击下方三块木块之一，再点棋盘放置（木块以你点的格子为中心）。填满整行或整列即可消除。三块都放完会补充三块新的。没有位置可放就结束。"},
make(){const g={running:false},N=8,S=38,L=(W-N*S)/2,TOP=40,TRAY=392,tr=o=>o[LANG]||o.en,
 SH=[[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[0,1],[0,2],[0,3]],
  [[0,0],[0,1],[1,1]],[[1,0],[0,1],[1,1]],[[0,0],[1,0],[0,1]],[[0,0],[1,0],[1,1]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]],[[0,0],[0,1],[0,2],[1,2],[2,2]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[2,0],[3,0],[4,0]]],
 WOOD=["#c98b5a","#b5723f","#d9a066","#a8643a","#e0b07a"];
 const dim=p=>[Math.max(...p.map(c=>c[0]))+1,Math.max(...p.map(c=>c[1]))+1];
 const deal=()=>{g.tray=[0,1,2].map(()=>({p:SH[Math.random()*SH.length|0],c:WOOD[Math.random()*WOOD.length|0]}))};
 g.reset=()=>{g.b=Array.from({length:N},()=>Array(N).fill(null));g.score=0;g.sel=-1;g.fl=[];g.shake=0;deal();g.hud()};
 const fits=(p,cx,cy)=>p.every(([a,b])=>{const X=cx+a,Y=cy+b;return X>=0&&Y>=0&&X<N&&Y<N&&!g.b[Y][X]});
 const canAny=()=>g.tray.some(t=>t&&(()=>{for(let y=0;y<N;y++)for(let x0=0;x0<N;x0++)if(fits(t.p,x0,y))return true;return false})());
 g.tap=(px,py)=>{if(py>=TRAY-10){const i=Math.floor(px/(W/3));if(g.tray[i])g.sel=g.sel==i?-1:i;return}
  if(g.sel<0)return;const t=g.tray[g.sel],[w,h]=dim(t.p),cx=Math.floor((px-L)/S)-Math.floor((w-1)/2),cy=Math.floor((py-TOP)/S)-Math.floor((h-1)/2);
  if(!fits(t.p,cx,cy)){g.shake=12;return}t.p.forEach(([a,b])=>g.b[cy+b][cx+a]={c:t.c,pop:8});g.score+=t.p.length;g.tray[g.sel]=null;g.sel=-1;
  const rows=[],cols=[];for(let i=0;i<N;i++){if(g.b[i].every(v=>v))rows.push(i);if(g.b.every(r=>r[i]))cols.push(i)}
  const n=rows.length+cols.length;if(n){rows.forEach(r=>{for(let i=0;i<N;i++)g.fl.push({x:i,y:r,t:0,c:g.b[r][i].c})});cols.forEach(c=>{for(let i=0;i<N;i++)g.fl.push({x:c,y:i,t:0,c:g.b[i][c].c})});
   rows.forEach(r=>g.b[r].fill(null));cols.forEach(c=>g.b.forEach(r=>r[c]=null));g.score+=n*n*10}
  if(g.tray.every(v=>!v))deal();g.hud();if(!canAny())setTimeout(()=>g.end(),600)};
 g.step=()=>{g.fl.forEach(f=>f.t++);g.fl=g.fl.filter(f=>f.t<24);if(g.shake)g.shake--;g.b.forEach(r=>r.forEach(v=>{if(v&&v.pop)v.pop--}))};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b>`,`${T.best} <b>${store.get("blockfit")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("blockfit"))store.set("blockfit",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 function tile(X,Y,s,c,a){x.globalAlpha=a;x.fillStyle=c;rr(X+1.5,Y+1.5,s-3,s-3,s*.22);x.fill();x.strokeStyle="rgba(90,50,20,.35)";x.lineWidth=1;x.beginPath();x.moveTo(X+s*.22,Y+s*.38);x.lineTo(X+s*.78,Y+s*.34);x.moveTo(X+s*.2,Y+s*.64);x.lineTo(X+s*.8,Y+s*.6);x.stroke();
  x.fillStyle="rgba(255,255,255,.25)";rr(X+3,Y+3,s-6,s*.22,4);x.fill();x.globalAlpha=1}
 g.draw=()=>{x.fillStyle=C.paper;x.fillRect(0,0,W,H);const sh=g.shake?Math.sin(g.shake*2)*4:0;x.fillStyle=C.card;rr(L-6+sh,TOP-6,N*S+12,N*S+12,14);x.fill();x.strokeStyle=C.line;x.lineWidth=1.5;x.stroke();
  for(let y=0;y<N;y++)for(let i=0;i<N;i++){const v=g.b[y][i],X=L+i*S+sh,Y=TOP+y*S;if(v){const k=v.pop?1+v.pop*.02:1;x.save();x.translate(X+S/2,Y+S/2);x.scale(k,k);tile(-S/2,-S/2,S,v.c,1);x.restore()}else{x.fillStyle=C.line;x.globalAlpha=.35;rr(X+3,Y+3,S-6,S-6,7);x.fill();x.globalAlpha=1}}
  g.fl.forEach(f=>{const k=1-f.t/24;tile(L+f.x*S+S/2-S*k/2,TOP+f.y*S+S/2-S*k/2,S*k,f.c,k)});
  g.tray.forEach((t,i)=>{const cx=W/6+i*W/3;if(g.sel==i){x.strokeStyle=C.acc;x.lineWidth=2.5;rr(cx-54,TRAY-6,108,84,14);x.stroke()}if(!t)return;const[w,h]=dim(t.p),s=Math.min(16,64/Math.max(w,h));
   t.p.forEach(([a,b])=>tile(cx-w*s/2+a*s,TRAY+36-h*s/2+b*s,s,t.c,1))});
  x.fillStyle=C.mute;x.font="600 12px system-ui";x.textAlign="center";x.textBaseline="middle";x.fillText(g.sel<0?tr({vi:"Chọn một khối bên dưới",en:"Pick a piece below",zh:"先选下方的木块"}):tr({vi:"Chạm vào bàn để đặt",en:"Tap the board to place",zh:"点棋盘放置"}),W/2,TOP+N*S+22)};
 g.key=k=>{if(k=="1"||k=="2"||k=="3")g.sel=+k-1};g.pad=[["⏹",()=>g.end()]];g.padBelow=true;return g}});
