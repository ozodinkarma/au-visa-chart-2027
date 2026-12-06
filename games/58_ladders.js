// Rắn và thang: snakes and ladders against Roo; roll the die, climb ladders, slide down snakes; overshoot 100 and you bounce back
EXTRA.push({id:"ladders",title:{vi:"🐍 Rắn và thang với Roo",en:"🐍 Snakes and ladders with Roo",zh:"🐍 和Roo玩蛇梯棋"},
intro:{vi:"Bấm 🎲 (hoặc chạm bàn cờ) để gieo. Gặp chân thang thì leo lên, gặp đầu rắn thì trượt xuống. Ai tới ô 100 trước thắng; gieo dư thì phải lùi lại. Trò may rủi vui cả nhà!",en:"Press 🎲 (or tap the board) to roll. Land at the foot of a ladder to climb, on a snake's head to slide down. First to square 100 wins; roll too high and you bounce back. A family game of pure luck!",zh:"按🎲（或点棋盘）掷骰。停在梯子底部就往上爬，停在蛇头就滑下去。先到100格者获胜；点数超出要往回退。全家都能玩的运气游戏！"},
make(){const g={running:false},tr=o=>o[LANG]||o.en,S=34,OX=(W-10*S)/2,OY=14;
 const LAD={3:22,8:30,17:44,28:76,36:57,51:72,63:81,71:91},SNK={32:10,48:26,62:18,88:24,95:56,97:78,54:34,75:59};
 const xy=n=>{const i=n-1,row=i/10|0,col=row%2?9-i%10:i%10;return[OX+col*S+S/2,OY+(9-row)*S+S/2]};
 g.wins=store.get("laddersW");
 g.reset=()=>{g.pos=[0,0];g.draw0=[[OX-14,OY+9.5*S],[OX-14,OY+9.5*S]];g.turn=0;g.die=1;g.spin=0;g.path=[];g.wait=0;g.msg=tr({vi:"Lượt bạn: gieo đi!",en:"Your turn: roll!",zh:"轮到你：掷骰！"});g.res=null};
 g.roll=()=>{if(g.turn!=0||g.spin||g.path.length||g.res)return;go()};
 function go(){g.spin=18}
 function land(){const who=g.turn;let n=g.pos[who],p=[];const d=g.die;for(let k=1;k<=d;k++){const t=n+k;p.push(t>100?200-t:t)}let end=p.at(-1);
  const extra=LAD[end]||SNK[end];if(extra){p.push(-extra)}g.path=p;g.pt=0}
 function after(){const who=g.turn,n=g.pos[who];if(n==100){g.res=who?"roo":"me";if(!who){g.wins++;store.set("laddersW",g.wins)}g.msg=who?tr({vi:"Roo về đích!",en:"Roo made it!",zh:"Roo到终点了！"}):T.win;g.hud();setTimeout(()=>g.end(),900);return}
  g.turn=1-who;g.msg=g.turn?tr({vi:"Roo đang gieo…",en:"Roo is rolling…",zh:"Roo在掷骰…"}):tr({vi:"Lượt bạn: gieo đi!",en:"Your turn: roll!",zh:"轮到你：掷骰！"});if(g.turn)g.wait=40;g.hud()}
 g.tap=()=>g.roll();
 g.step=()=>{if(g.spin){g.die=1+Math.random()*6|0;if(--g.spin==0)land();return}
  if(g.path.length){if(++g.pt>=9){g.pt=0;const v=g.path.shift();const who=g.turn;if(v<0){g.pos[who]=-v;g.msg=(LAD[g.prevLand]?tr({vi:"Leo thang! 🪜",en:"Up the ladder! 🪜",zh:"爬梯子！🪜"}):tr({vi:"Trượt rắn! 🐍",en:"Down the snake! 🐍",zh:"被蛇滑下！🐍"}))}else{g.pos[who]=v;g.prevLand=v}if(!g.path.length)after()}}
  else if(g.wait>0&&--g.wait==0)go();
  for(let k=0;k<2;k++){const t=g.pos[k]?xy(g.pos[k]):[OX-14,OY+9.5*S],d=g.draw0[k];d[0]+=(t[0]-d[0])*.3;d[1]+=(t[1]-d[1])*.3}};
 g.hud=()=>hud(`${tr({vi:"Bạn",en:"You",zh:"你"})} <b>${g.pos[0]}</b> · Roo <b>${g.pos[1]}</b>`,`${tr({vi:"Thắng",en:"Wins",zh:"胜"})} <b>${g.wins}</b>`);
 g.end=()=>{g.running=false;g.hud();overlay(g.res=="me"?T.win:tr({vi:"Roo thắng ván này!",en:"Roo wins this one!",zh:"这局Roo赢了！"}),"",T.again)};
 function ladder(a,b){const[x1,y1]=xy(a),[x2,y2]=xy(b),ang=Math.atan2(y2-y1,x2-x1),nx=-Math.sin(ang)*6,ny=Math.cos(ang)*6,len=Math.hypot(x2-x1,y2-y1);
  x.strokeStyle="#8a5a3c";x.lineWidth=3;x.lineCap="round";[1,-1].forEach(s=>{x.beginPath();x.moveTo(x1+nx*s,y1+ny*s);x.lineTo(x2+nx*s,y2+ny*s);x.stroke()});
  x.lineWidth=2.5;for(let t=14;t<len;t+=14){const px=x1+(x2-x1)*t/len,py=y1+(y2-y1)*t/len;x.beginPath();x.moveTo(px+nx,py+ny);x.lineTo(px-nx,py-ny);x.stroke()}}
 function snake(a,b,i){const[x1,y1]=xy(a),[x2,y2]=xy(b),len=Math.hypot(x2-x1,y2-y1),ang=Math.atan2(y2-y1,x2-x1),nx=-Math.sin(ang),ny=Math.cos(ang),col=["#30b158","#2e8b57","#7cb342","#43a047"][i%4];
  x.strokeStyle=col;x.lineWidth=6;x.lineCap="round";x.beginPath();for(let t=0;t<=1.0001;t+=.04){const w=Math.sin(t*Math.PI*4)*8*(1-t*.5),px=x1+(x2-x1)*t+nx*w,py=y1+(y2-y1)*t+ny*w;t?x.lineTo(px,py):x.moveTo(px,py)}x.stroke();
  x.fillStyle=col;x.beginPath();x.ellipse(x1,y1,7,5.5,ang,0,7);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(x1+Math.cos(ang+1.9)*3,y1+Math.sin(ang+1.9)*3,1.6,0,7);x.arc(x1+Math.cos(ang-1.9)*3,y1+Math.sin(ang-1.9)*3,1.6,0,7);x.fill()}
 g.draw=()=>{x.fillStyle=C.paper;x.fillRect(0,0,W,H);
  for(let n=1;n<=100;n++){const[cx,cy]=xy(n);x.fillStyle=(n+((n-1)/10|0))%2?C.card:C.line;x.fillRect(cx-S/2,cy-S/2,S,S);x.fillStyle=C.mute;x.font="600 9px system-ui";x.textAlign="left";x.textBaseline="top";x.fillText(n,cx-S/2+2,cy-S/2+2)}
  const[fx,fy]=xy(100);x.font="16px system-ui";x.textAlign="center";x.textBaseline="middle";x.fillText("🏁",fx,fy+3);
  Object.entries(LAD).forEach(([a,b])=>ladder(+a,b));Object.entries(SNK).forEach(([a,b],i)=>snake(+a,b,i));
  [[1,"#0a84ff"],[0,C.acc]].forEach(([k,col])=>{const[dx,dy]=g.draw0[k];const o=k?5:-5;x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.ellipse(dx+o,dy+9,8,3,0,0,7);x.fill();x.fillStyle=col;x.beginPath();x.arc(dx+o,dy,8,0,7);x.fill();x.strokeStyle="#fff";x.lineWidth=2;x.stroke();x.fillStyle="#fff";x.font="700 9px system-ui";x.fillText(k?"R":"✦",dx+o,dy+.5)});
  const by=OY+10*S+22;x.fillStyle=C.card;x.strokeStyle=C.line;x.lineWidth=2;rr(W/2-26,by,52,52,12);x.fill();x.stroke();
  const P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]}[g.die];
  x.fillStyle=g.turn?"#0a84ff":C.acc;P.forEach(([a,b])=>{x.beginPath();x.arc(W/2+a*13,by+26+b*13,5,0,7);x.fill()});
  x.fillStyle=C.ink;x.font="700 14px system-ui";x.fillText(g.msg,W/2,by+70)};
 g.key=k=>{if(k==" "||k=="Enter")g.roll()};g.pad=[["🎲",()=>g.roll()]];g.padBelow=true;return g}});
