// Cricket sân sau: batting timing game; Roo bowls, tap or 🏏 when the ball reaches the bat; wheelie-bin stumps, 4 overs, 3 wickets
EXTRA.push({id:"cricket",title:{vi:"🏏 Đánh cricket sân sau",en:"🏏 Backyard cricket batting",zh:"🏏 后院板球击球"},
intro:{vi:"Roo ném bóng, bạn cầm gậy. Chạm màn hình (hoặc 🏏) đúng lúc bóng tới vạch đánh: càng chuẩn càng nhiều điểm, chuẩn nhất là 6! Bỏ lỡ bóng ném thẳng vào thùng rác là mất wicket. 4 over (24 quả), 3 wicket.",en:"Roo bowls, you bat. Tap the screen (or 🏏) just as the ball reaches the batting line: the better the timing, the more runs, up to a six! Miss a ball heading for the wheelie-bin stumps and you're out. 4 overs (24 balls), 3 wickets.",zh:"Roo投球，你击球。在球到达击球线时点屏幕（或🏏）：时机越准得分越多，最高6分！漏掉正对垃圾桶三柱门的球就出局。共4轮（24球），3个出局。"},
make(){const g={running:false},tr=o=>o[LANG]||o.en,BY=392,TOPY=96;
 g.reset=()=>{g.runs=0;g.balls=0;g.wk=0;g.ball=null;g.wait=50;g.swing=0;g.fly=null;g.msg="";g.mt=0;g.log=[]};
 function bowl(){const sp=Math.max(42,78-g.balls*1.3-Math.random()*14),line=(Math.random()-.5)*70,on=Math.abs(line)<22;g.ball={t:0,T:sp,line,on,bounce:.55+Math.random()*.2,hit:false};g.swing=0}
 const by=b=>TOPY+(BY+40-TOPY)*(b.t/b.T);
 g.hit=()=>{if(!g.ball||g.ball.hit||g.swing)return;g.swing=1;const y=by(g.ball),d=Math.abs(y-BY);let r=-1;
  if(d<7)r=6;else if(d<14)r=4;else if(d<22)r=2;else if(d<30)r=1;
  if(r>=0){g.ball.hit=true;g.runs+=r;g.fly={x:W/2+g.ball.line*.6,y,vx:(Math.random()-.5)*(r>=4?9:6),vy:-(r==6?13:r==4?9:5),r};say(r==6?"SIX! 🎉":r==4?"FOUR!":r+tr({vi:" chạy",en:r==1?" run":" runs",zh:"分"}));g.log.push(r);g.hud()}};
 function say(m){g.msg=m;g.mt=55}
 function next(){g.balls++;g.ball=null;g.hud();if(g.wk>=3||g.balls>=24){setTimeout(()=>g.end(),700);g.wait=-1}else g.wait=48}
 g.step=()=>{if(g.mt>0)g.mt--;if(g.swing&&++g.swing>16)g.swing=0;
  if(g.fly){const f=g.fly;f.x+=f.vx;f.y+=f.vy;f.vy+=.32;if(f.y>H+30||f.x<-30||f.x>W+30)g.fly=null}
  if(g.wait>0&&--g.wait==0)bowl();
  const b=g.ball;if(b){if(b.hit){if(!g.fly)next();return}b.t++;if(by(b)>BY+40){if(b.on){g.wk++;say(tr({vi:"Trúng thùng rác! OUT",en:"Bowled! OUT",zh:"击中三柱门！出局"}));g.log.push("W")}else{say(tr({vi:"Bóng chết",en:"Dot ball",zh:"无得分"}));g.log.push(0)}next()}}};
 g.hud=()=>hud(`${tr({vi:"Điểm",en:"Runs",zh:"得分"})} <b>${g.runs}/${g.wk}</b> · ${tr({vi:"Over",en:"Overs",zh:"轮"})} <b>${g.balls/6|0}.${g.balls%6}</b>`,`${T.best} <b>${store.get("cricket")}</b>`);
 g.end=()=>{g.running=false;if(g.runs>store.get("cricket"))store.set("cricket",g.runs);g.hud();overlay(T.over,`${g.runs}/${g.wk} · ${tr({vi:"kỷ lục",en:"best",zh:"纪录"})} ${store.get("cricket")}`,T.again)};
 g.tap=()=>g.hit();
 g.draw=()=>{const t=Date.now();x.fillStyle="#cfe8b8";x.fillRect(0,0,W,H);x.fillStyle="#bfdea3";for(let i=0;i<H;i+=40)x.fillRect(0,i,W,20);
  x.fillStyle="#e8d9b0";rr(W/2-46,TOPY-20,92,BY+70-TOPY,12);x.fill();
  // fence
  x.fillStyle="#b88a5a";for(let i=0;i<W;i+=18)x.fillRect(i,0,12,26);x.fillRect(0,18,W,5);
  // Roo bowler
  const bob=g.ball&&!g.ball.hit&&g.ball.t<10?-g.ball.t:0;x.save();x.translate(W/2,TOPY-34+bob);x.fillStyle="#c98a4b";x.beginPath();x.ellipse(0,0,15,18,0,0,7);x.fill();x.beginPath();x.ellipse(-8,-18,4,9,-.3,0,7);x.ellipse(8,-18,4,9,.3,0,7);x.fill();x.fillStyle=C.ink;x.beginPath();x.arc(-5,-3,2,0,7);x.arc(5,-3,2,0,7);x.fill();x.restore();
  // crease
  x.strokeStyle="#fff";x.lineWidth=3;x.beginPath();x.moveTo(W/2-60,BY);x.lineTo(W/2+60,BY);x.stroke();
  // ball
  const b=g.ball;if(b&&!b.hit){const p=b.t/b.T,y=by(b),bx=W/2+b.line*p,hgt=p<b.bounce?Math.sin(p/b.bounce*Math.PI/2+Math.PI/2)*22:Math.sin((p-b.bounce)/(1-b.bounce)*Math.PI)*16,s=5+p*4;
   x.fillStyle="rgba(0,0,0,.18)";x.beginPath();x.ellipse(bx,y,s,s*.45,0,0,7);x.fill();x.fillStyle="#c8102e";x.beginPath();x.arc(bx,y-hgt,s,0,7);x.fill();x.strokeStyle="#fff";x.lineWidth=1;x.beginPath();x.arc(bx,y-hgt,s*.65,-.6,.6);x.stroke()}
  if(g.fly){x.fillStyle="#c8102e";x.beginPath();x.arc(g.fly.x,g.fly.y,8,0,7);x.fill()}
  // wheelie bin stumps
  x.save();x.translate(W/2,BY+58);x.fillStyle="#2f6b3a";rr(-18,-34,36,44,5);x.fill();x.fillStyle="#ffd60a";rr(-20,-40,40,9,4);x.fill();x.fillStyle=C.ink;x.beginPath();x.arc(-12,12,4,0,7);x.arc(12,12,4,0,7);x.fill();x.restore();
  // batter + bat
  x.save();x.translate(W/2+34,BY+8);x.fillStyle="#fff";x.beginPath();x.arc(0,-34,10,0,7);x.fill();x.fillStyle="#0a84ff";rr(-9,-24,18,30,6);x.fill();
  const a=g.swing?-1.9+Math.min(1,g.swing/6)*2.6:-.5;x.rotate(a);x.fillStyle="#e9c48e";rr(-4,-4,8,44,3);x.fill();x.fillStyle="#8a5a3c";rr(-3,-16,6,14,2);x.fill();x.restore();
  // last balls
  x.textAlign="center";x.textBaseline="middle";x.font="700 13px system-ui";g.log.slice(-6).forEach((v,i,a)=>{const cx=W/2+(i-(a.length-1)/2)*30;x.fillStyle=v=="W"?C.acc:v>=4?"#30b158":C.card;x.beginPath();x.arc(cx,52,12,0,7);x.fill();x.fillStyle=v=="W"||v>=4?"#fff":C.ink;x.fillText(v,cx,53)});
  if(g.mt>0){x.globalAlpha=Math.min(1,g.mt/15);x.fillStyle=C.ink;x.font="900 30px system-ui";x.fillText(g.msg,W/2,240-(55-g.mt)*.5);x.globalAlpha=1}};
 g.key=k=>{if(k==" "||k=="ArrowUp"||k=="Enter")g.hit()};g.pad=[["🏏",()=>g.hit()]];g.padBelow=true;return g}});
