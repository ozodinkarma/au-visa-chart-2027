// Trượt trên băng: sliding ice puzzle, slide until you hit a rock
EXTRA.push({id:"iceslide",title:{vi:"🐧 Chim cánh cụt trượt băng",en:"🐧 Penguin ice slide",zh:"🐧 企鹅滑冰"},
intro:{vi:"Chim cánh cụt nhỏ ở đảo Phillip trượt mãi cho tới khi chạm đá. Vuốt, dùng phím mũi tên hoặc nút để đưa nó tới con cá. Mỗi màn khó hơn một chút.",en:"The little penguin slides until it hits a rock. Swipe, use the arrow keys or buttons to reach the fish. Each level is a little harder.",zh:"小企鹅会一直滑到撞上石头。滑动、用方向键或按钮把它送到鱼那里。每关会难一点。"},
make(){const g={running:false},CO=9,RO=11,CS=36,OX=(W-CO*CS)/2,OY=(H-RO*CS)/2,DIR=[[0,-1],[0,1],[-1,0],[1,0]],
 LV={vi:"Màn",en:"Level",zh:"关"},MV={vi:"Bước",en:"Moves",zh:"步"},lv=k=>({lv:LV,mv:MV}[k][LANG]||{lv:LV,mv:MV}[k].en);

 const bfs=(R,s,t)=>{const seen=new Map([[s+"",0]]),q=[s];while(q.length){const u=q.shift(),k=seen.get(u+"");if(u[0]==t[0]&&u[1]==t[1])return k;
   for(const d of DIR){let [c,r]=u;while(true){const nc=c+d[0],nr=r+d[1];if(nc<0||nr<0||nc>=CO||nr>=RO||R[nr][nc])break;c=nc;r=nr;if(c==t[0]&&r==t[1])break}const v=[c,r];if(!seen.has(v+"")){seen.set(v+"",k+1);q.push(v)}}}return -1};
 g.gen=()=>{const need=Math.min(4+g.lv,11);for(let tries=0;tries<4000;tries++){const R=[...Array(RO)].map(()=>Array(CO).fill(0)),dens=.12+Math.min(.1,g.lv*.01);
   for(let r=0;r<RO;r++)for(let c=0;c<CO;c++)if(Math.random()<dens)R[r][c]=1;const fr=()=>[Math.random()*CO|0,Math.random()*RO|0];const s=fr(),t=fr();if(R[s[1]][s[0]]||R[t[1]][t[0]]||s+""==t+"")continue;
   const k=bfs(R,s,t);if(k>=need-2&&k<=need+2){g.R=R;g.s=s;g.t=t;g.par=k;return}}g.lv=0;g.gen()};
 g.load=()=>{g.gen();g.c=g.s[0];g.r=g.s[1];g.dx=g.c;g.dy=g.r;g.moves=0;g.win=0};
 g.reset=()=>{g.lv=0;g.total=0;g.load()};
 g.move=i=>{if(!g.running||g.win||Math.abs(g.dx-g.c)+Math.abs(g.dy-g.r)>.05)return;const d=DIR[i];let [c,r]=[g.c,g.r];
  while(true){const nc=c+d[0],nr=r+d[1];if(nc<0||nr<0||nc>=CO||nr>=RO||g.R[nr][nc])break;c=nc;r=nr;if(c==g.t[0]&&r==g.t[1])break}
  if(c==g.c&&r==g.r)return;g.c=c;g.r=r;g.moves++;g.hud();if(c==g.t[0]&&r==g.t[1])g.win=1};
 g.step=()=>{g.dx+=Math.sign(g.c-g.dx)*Math.min(.45,Math.abs(g.c-g.dx));g.dy+=Math.sign(g.r-g.dy)*Math.min(.45,Math.abs(g.r-g.dy));
  if(g.win&&Math.abs(g.dx-g.c)+Math.abs(g.dy-g.r)<.01&&++g.win>30){g.lv++;g.total=Math.max(g.total,g.lv);if(g.lv>store.get("iceslide"))store.set("iceslide",g.lv);g.load();g.hud()}};
 g.swipe=(dx,dy)=>g.move(Math.abs(dx)>Math.abs(dy)?(dx<0?2:3):(dy<0?0:1));
 g.key=k=>{const m={ArrowUp:0,w:0,ArrowDown:1,s:1,ArrowLeft:2,a:2,ArrowRight:3,d:3}[k];if(m!=null)g.move(m);if(k=="r"&&!g.win){g.c=g.s[0];g.r=g.s[1];g.dx=g.c;g.dy=g.r;g.moves=0;g.hud()}};
 g.hud=()=>hud(`${lv("lv")} <b>${g.lv+1}</b> · ${lv("mv")} <b>${g.moves}</b> / ${g.par}`,`${T.best} <b>${store.get("iceslide")}</b>`);
 g.end=()=>{g.running=false;g.hud();overlay(T.over,`${lv("lv")}: ${g.lv+1}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle="#dff3fb";rr(OX-4,OY-4,CO*CS+8,RO*CS+8,14);x.fill();
  x.strokeStyle="rgba(255,255,255,.8)";x.lineWidth=2;for(let k=0;k<8;k++){x.beginPath();x.moveTo(OX+k*44,OY+10);x.lineTo(OX+k*44+30,OY+RO*CS-10);x.stroke()}
  for(let r=0;r<RO;r++)for(let c=0;c<CO;c++)if(g.R[r][c]){const px=OX+c*CS,py=OY+r*CS;x.fillStyle="#8e8e93";x.strokeStyle=C.ink;x.lineWidth=2;rr(px+3,py+4,CS-6,CS-7,9);x.fill();x.stroke();x.fillStyle="rgba(255,255,255,.35)";rr(px+8,py+8,10,6,3);x.fill()}
  const tx=OX+g.t[0]*CS+CS/2,ty=OY+g.t[1]*CS+CS/2,bob=Math.sin(Date.now()/250)*2;x.fillStyle=C.acc;x.beginPath();x.ellipse(tx-2,ty+bob,10,6,0,0,7);x.fill();x.beginPath();x.moveTo(tx+6,ty+bob);x.lineTo(tx+14,ty-6+bob);x.lineTo(tx+14,ty+6+bob);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(tx-7,ty-1+bob,1.6,0,7);x.fill();
  const px=OX+g.dx*CS+CS/2,py=OY+g.dy*CS+CS/2;x.fillStyle="#3a4a6b";x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.ellipse(px,py+2,12,15,0,0,7);x.fill();x.stroke();
  x.fillStyle="#fff";x.beginPath();x.ellipse(px,py+5,7,10,0,0,7);x.fill();x.fillStyle=C.ink;x.beginPath();x.arc(px-4,py-7,1.6,0,7);x.arc(px+4,py-7,1.6,0,7);x.fill();
  x.fillStyle="#ff9500";x.beginPath();x.moveTo(px-3,py-3);x.lineTo(px+3,py-3);x.lineTo(px,py+1);x.fill();
  if(g.win){x.fillStyle=C.ink;x.font="700 24px system-ui";x.textAlign="center";x.fillText("🐟 +1",W/2,OY-10)}};
 g.pad=[["◀",()=>g.move(2)],["▲",()=>g.move(0)],["▼",()=>g.move(1)],["▶",()=>g.move(3)],["↺",()=>g.key("r")]];g.padBelow=true;return g}});
