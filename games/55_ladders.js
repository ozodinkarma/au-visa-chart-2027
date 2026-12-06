// Thang dây và cầu trượt: race to 100 vs Kiki
EXTRA.push({id:"ladders",title:{vi:"🪜 Thang dây và cầu trượt",en:"🪜 Ladders and slides",zh:"🪜 梯子和滑梯"},
intro:{vi:"Đua với Kiki từ ô 1 tới ô 100. Chạm màn hình hoặc nút 🎲 để gieo xúc xắc. Gặp chân thang thì leo lên, gặp đầu cầu trượt thì trượt xuống. Phải gieo vừa đúng 100 mới về đích.",en:"Race Kiki from square 1 to 100. Tap the screen or 🎲 to roll. Land at a ladder's foot to climb, at a slide's top to slide down. You need the exact number to reach 100.",zh:"和琪琪比赛从1格走到100格。点屏幕或🎲掷骰子。落在梯子底部就爬上去，落在滑梯顶部就滑下来。必须正好掷到100才能到终点。"},
make(){const g={running:false},CS=34,OX=10,OY=56,LD={4:25,13:46,33:49,42:63,50:69,62:81,74:92},SL={27:5,40:3,43:18,54:31,66:45,76:58,89:53,99:41},
 TX={you:{vi:"Bạn",en:"You",zh:"你"},kiki:{vi:"Kiki",en:"Kiki",zh:"琪琪"},turn:{vi:"lượt",en:"to roll",zh:"掷骰"},lose:{vi:"Kiki về đích trước!",en:"Kiki got there first!",zh:"琪琪先到了！"}},tx=k=>TX[k][LANG]||TX[k].en;
 const pos=n=>{const r=(n-1)/10|0,c=(n-1)%10,cc=r%2?9-c:c;return{x:OX+cc*CS+CS/2,y:OY+(9-r)*CS+CS/2}};
 g.reset=()=>{g.p=[1,1];g.d=[pos(1),pos(1)];g.t2=0;g.turn=0;g.die=1;g.roll=0;g.path=[];g.wait=0;g.msg=""};
 g.go=()=>{if(g.roll||g.path.length||g.wait)return;g.roll=18};
 g.step=()=>{if(g.roll){g.die=1+(Math.random()*6|0);if(--g.roll==0){const t=g.p[g.turn]+g.die;if(t<=100){for(let k=g.p[g.turn]+1;k<=t;k++)g.path.push(k);const e=LD[t]||SL[t];if(e)g.path.push(-e)}else g.wait=30}}
  else if(g.path.length){if(++g.t2%7==0){const n=g.path.shift();g.p[g.turn]=Math.abs(n);if(!g.path.length){if(g.p[g.turn]==100)return g.end(g.turn==0);g.wait=25}}}
  else if(g.wait){if(--g.wait==0){g.turn=1-g.turn;g.hud();if(g.turn==1)g.ai=35}}
  else if(g.turn==1&&g.ai&&--g.ai==0)g.go();
  [0,1].forEach(i=>{const a=pos(g.p[i]);g.d[i].x+=(a.x-g.d[i].x)*.3;g.d[i].y+=(a.y-g.d[i].y)*.3})};
 g.tap=()=>{if(g.turn==0)g.go()};g.key=k=>{if((k==" "||k=="Enter")&&g.turn==0)g.go()};
 g.hud=()=>hud(`<b>${g.turn?tx("kiki"):tx("you")}</b> ${tx("turn")} · ${tx("you")} <b>${g.p[0]}</b> · ${tx("kiki")} <b>${g.p[1]}</b>`,`🏆 <b>${store.get("ladders")}</b>`);
 g.end=win=>{g.running=false;if(win)store.set("ladders",store.get("ladders")+1);g.hud();overlay(win?T.win:tx("lose"),`${tx("you")} ${g.p[0]} · ${tx("kiki")} ${g.p[1]}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);
  for(let n=1;n<=100;n++){const a=pos(n);x.fillStyle=((n-1)/10|0)%2^(n%2)?C.paper:C.card;x.fillRect(a.x-CS/2,a.y-CS/2,CS,CS);x.fillStyle=C.mute;x.font="9px system-ui";x.textAlign="left";x.fillText(n,a.x-CS/2+3,a.y-CS/2+11)}
  x.strokeStyle=C.line;x.lineWidth=2;x.strokeRect(OX,OY,CS*10,CS*10);
  Object.entries(LD).forEach(([s,e])=>{const a=pos(+s),b=pos(e),dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy),nx=-dy/l*6,ny=dx/l*6;x.strokeStyle="#a0714f";x.lineWidth=3;
   x.beginPath();x.moveTo(a.x+nx,a.y+ny);x.lineTo(b.x+nx,b.y+ny);x.moveTo(a.x-nx,a.y-ny);x.lineTo(b.x-nx,b.y-ny);for(let k=1;k<l/10;k++){const f=k*10/l;x.moveTo(a.x+dx*f+nx,a.y+dy*f+ny);x.lineTo(a.x+dx*f-nx,a.y+dy*f-ny)}x.stroke()});
  Object.entries(SL).forEach(([s,e])=>{const a=pos(+s),b=pos(e),mx=(a.x+b.x)/2+(a.y-b.y)*.25,my=(a.y+b.y)/2;x.strokeStyle=C.acc;x.globalAlpha=.75;x.lineWidth=7;x.lineCap="round";
   x.beginPath();x.moveTo(a.x,a.y);x.quadraticCurveTo(mx,my,b.x,b.y);x.stroke();x.globalAlpha=1;x.lineCap="butt";x.fillStyle=C.acc;x.beginPath();x.arc(a.x,a.y,5,0,7);x.fill()});
  [["#0a84ff",-6,"🙂"],["#ffd60a",6,"🦜"]].forEach(([c,o,e],i)=>{const d=g.d[i];x.fillStyle=c;x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.arc(d.x+o,d.y+o/2,10,0,7);x.fill();x.stroke();x.font="12px serif";x.textAlign="center";x.textBaseline="middle";x.fillText(e,d.x+o,d.y+o/2+1);x.textBaseline="alphabetic"});
  const dx=W/2,dy=440;x.fillStyle="#fff";x.strokeStyle=C.ink;x.lineWidth=2;rr(dx-24,dy-24,48,48,10);x.fill();x.stroke();x.fillStyle=C.ink;
  const P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]}[g.die];
  P.forEach(([a,b])=>{x.beginPath();x.arc(dx+a*12,dy+b*12,4.5,0,7);x.fill()});
  x.fillStyle=g.turn?"#b8860b":"#0a84ff";x.font="700 13px system-ui";x.textAlign="left";x.fillText(g.turn?tx("kiki")+" 🎲":tx("you")+" 🎲",14,445);x.textAlign="center"};
 g.pad=[["🎲",()=>{if(g.turn==0)g.go()}]];return g}});
