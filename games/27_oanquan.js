// Ô ăn quan: the traditional Vietnamese stone-sowing game (mancala family) against a two-ply AI
EXTRA.push({id:"oanquan",title:{vi:"🪨 Ô ăn quan",en:"🪨 O an quan (mandarin squares)",zh:"🪨 越南播棋（吃官）"},
intro:{vi:"Bạn giữ 5 ô hàng dưới. Chạm một ô có sỏi rồi bấm ◀ hoặc ▶ để rải mỗi ô một viên. Rải hết, nếu ô kế tiếp có sỏi thì bốc lên rải tiếp; nếu ô kế trống và ô sau nữa có sỏi thì ăn ô đó. Quan to tính 10 điểm. Hết hai ô quan thì kết thúc.",en:"You own the 5 bottom squares. Tap a square with stones, then ◀ or ▶ to sow one stone per square. When you run out: if the next square has stones, pick them up and keep sowing; if it is empty and the one after has stones, capture them. A mandarin stone is worth 10. The game ends when both mandarin squares are empty.",zh:"你拥有下方5格。点一格有石子的格子，再按◀或▶，每格播一颗。播完后：若下一格有石子，拿起继续播；若下一格为空而再下一格有石子，就吃掉它们。官子算10分。两个官格都空时游戏结束。"},
make(){const g={running:false},BX=20,BW=W-40,CW=BW/7,BY=150,CH=78;
 // ring: 0 left mandarin, 1..5 top (AI) left->right, 6 right mandarin, 7..11 bottom (you) right->left
 const mine=i=>i>=7,ai=i=>i>=1&&i<=5,isQ=i=>i==0||i==6;
 const pos=i=>i==0?{x:BX+CW/2,y:BY+CH}:i==6?{x:BX+BW-CW/2,y:BY+CH}:i<=5?{x:BX+CW*i+CW/2,y:BY+CH/2}:{x:BX+CW*(12-i)+CW/2,y:BY+CH*1.5};
 const val=(s,i)=>s.c[i]+(s.q[i]?10:0);
 function clone(s){return {c:s.c.slice(),q:s.q.slice(),sc:s.sc.slice()}}
 function sim(s0,i,d,who,rec){const s=clone(s0);let n=s.c[i];s.c[i]=0;let p=i;rec&&rec.push({s:clone(s),h:p});
  for(let guard=0;guard<200;guard++){while(n>0){p=(p+d+12)%12;s.c[p]++;n--;rec&&rec.push({s:clone(s),h:p})}
   const nx=(p+d+12)%12;if(isQ(nx))break;if(s.c[nx]>0){n=s.c[nx];s.c[nx]=0;p=nx;rec&&rec.push({s:clone(s),h:p,pick:1});continue}
   let e=nx,got=false;while(true){const m=(e+d+12)%12;if(val(s,e)!=0||!(s.c[m]>0||s.q[m]))break;s.sc[who]+=val(s,m);s.c[m]=0;s.q[m]=0;got=true;rec&&rec.push({s:clone(s),h:m,cap:1});e=(m+d+12)%12;if(isQ(e)&&false)break}
   break}return s}
 const moves=(s,who)=>{const r=[];for(let i=0;i<12;i++)if((who?ai(i):mine(i))&&s.c[i]>0){r.push([i,1]);r.push([i,-1])}return r};
 function refill(s,who){const own=[...Array(12).keys()].filter(i=>who?ai(i):mine(i));if(own.some(i=>s.c[i]>0))return true;if(s.sc[who]<5){return false}s.sc[who]-=5;own.forEach(i=>s.c[i]=1);return true}
 const over=s=>s.c[0]==0&&!s.q[0]&&s.c[6]==0&&!s.q[6];
 function aiPick(s){let best=-1e9,bm=null;for(const [i,d] of moves(s,1)){const a=sim(s,i,d,1);let worst=0;for(const [j,e] of moves(a,0)){const b=sim(a,j,e,0);worst=Math.max(worst,b.sc[0]-a.sc[0])}const v=(a.sc[1]-s.sc[1])-worst*.8+Math.random()*.3;if(v>best){best=v;bm=[i,d]}}return bm}
 g.reset=()=>{g.s={c:[0,5,5,5,5,5,0,5,5,5,5,5],q:[1,0,0,0,0,0,1,0,0,0,0,0],sc:[0,0]};g.turn=0;g.sel=-1;g.play=[];g.t=0;g.hl=-1;g.msg="";upd()};
 function upd(){}
 function go(i,d,who){const rec=[];const ns=sim(g.s,i,d,who,rec);g.play=rec;g.after=()=>{g.s=ns;g.hl=-1;finish(who)}}
 function finish(who){if(over(g.s)){for(let i=0;i<12;i++){if(mine(i))g.s.sc[0]+=g.s.c[i];if(ai(i))g.s.sc[1]+=g.s.c[i];if(!isQ(i))g.s.c[i]=0}g.hud();return setTimeout(()=>g.end(),600)}
  g.turn=1-who;if(!refill(g.s,g.turn)){for(let i=0;i<12;i++){if(mine(i))g.s.sc[0]+=g.s.c[i];if(ai(i))g.s.sc[1]+=g.s.c[i];g.s.c[i]=isQ(i)?g.s.c[i]:0}g.hud();return setTimeout(()=>g.end(),600)}
  g.hud();if(g.turn==1)g.wait=40}
 g.dir=d=>{if(g.turn!=0||g.play.length||g.sel<0)return;go(g.sel,d,0);g.sel=-1};
 g.tap=(px,py)=>{if(g.turn!=0||g.play.length)return;for(let i=7;i<=11;i++){const p=pos(i);if(Math.abs(px-p.x)<CW/2&&Math.abs(py-p.y)<CH/2){if(g.s.c[i]>0)g.sel=i;return}}};
 g.swipe=(dx,dy)=>{if(Math.abs(dx)>Math.abs(dy)&&g.sel>=0)g.dir(dx<0?1:-1)};
 g.step=()=>{g.t++;if(g.play.length){if(g.t%9==0){const e=g.play.shift();g.view=e.s;g.hl=e.h;g.fx=e.cap?14:0;if(!g.play.length){g.view=null;g.after()}}return}
  if(g.turn==1&&g.wait>0&&--g.wait==0){const m=aiPick(g.s);if(m)go(m[0],m[1],1);else finish(1)}};
 const L3=o=>o[LANG]||o.en;
 g.hud=()=>hud(`${L3({vi:"Bạn",en:"You",zh:"你"})} <b>${g.s.sc[0]}</b> · Kiki <b>${g.s.sc[1]}</b>`,`${T.best} <b>${store.get("oanquan")}</b>`);
 g.end=()=>{g.running=false;const me=g.s.sc[0],k=g.s.sc[1];if(me>store.get("oanquan"))store.set("oanquan",me);g.hud();overlay(me>k?T.win:me==k?"=":T.over,`${me} : ${k}`,T.again)};
 function stones(n,cx,cy,seed,rad){const k=Math.min(n,18);for(let j=0;j<k;j++){const a=(seed*7+j*2.399),r=Math.sqrt(j/18)*rad;x.fillStyle=["#8a8780","#b8a48a","#6f6a62","#a39b8f"][(seed+j)%4];x.beginPath();x.arc(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.8,4.2,0,7);x.fill()}}
 g.draw=()=>{const s=g.view||g.s;x.fillStyle=C.card;x.fillRect(0,0,W,H);x.textAlign="center";x.textBaseline="middle";
  x.fillStyle="#f3e6cf";x.strokeStyle="#9a6a3c";x.lineWidth=3;x.beginPath();x.moveTo(BX+CW,BY);x.lineTo(BX+BW-CW,BY);x.ellipse(BX+BW-CW,BY+CH,CW,CH,0,-Math.PI/2,Math.PI/2);x.lineTo(BX+CW,BY+CH*2);x.ellipse(BX+CW,BY+CH,CW,CH,0,Math.PI/2,Math.PI*1.5);x.closePath();x.fill();x.stroke();
  x.beginPath();x.moveTo(BX+CW,BY+CH);x.lineTo(BX+BW-CW,BY+CH);for(let k=1;k<=6;k++){x.moveTo(BX+CW*k,BY);x.lineTo(BX+CW*k,BY+CH*2)}x.stroke();
  for(let i=0;i<12;i++){const p=pos(i);if(i==g.hl){x.fillStyle=g.fx?"rgba(255,90,54,.35)":"rgba(255,90,54,.18)";if(isQ(i)){x.beginPath();x.ellipse(p.x+(i==0?-6:6),p.y,CW*.8,CH*.8,0,0,7);x.fill()}else{x.fillRect(p.x-CW/2+3,p.y-CH/2+3,CW-6,CH-6)}}
   if(i==g.sel){x.strokeStyle=C.acc;x.lineWidth=3;rr(p.x-CW/2+4,p.y-CH/2+4,CW-8,CH-8,10);x.stroke()}
   const ox=isQ(i)?(i==0?-6:6):0;if(s.q[i]){x.fillStyle=C.acc;x.beginPath();x.arc(p.x+ox,p.y-18,11,0,7);x.fill();x.fillStyle="#fff";x.font="700 10px sans-serif";x.fillText("10",p.x+ox,p.y-18)}
   stones(s.c[i],p.x+ox,p.y+(isQ(i)?10:-2),i,isQ(i)?13:15);
   x.fillStyle=mine(i)?C.ink:C.mute;x.font="800 13px -apple-system,sans-serif";x.fillText(s.c[i],p.x+ox,i<=6&&!isQ(i)?p.y+26:isQ(i)?p.y+38:p.y+28)}
  x.font="600 15px -apple-system,sans-serif";x.fillStyle=C.mute;x.fillText("🦜 Kiki",W/2,BY-28);x.fillStyle=g.turn==0?C.acc:C.mute;
  x.fillText(g.turn==0?(g.sel<0?L3({vi:"Chạm một ô của bạn",en:"Tap one of your squares",zh:"点你的一格"}):L3({vi:"Chọn hướng ◀ ▶",en:"Choose a direction ◀ ▶",zh:"选择方向◀ ▶"})):L3({vi:"Kiki đang nghĩ…",en:"Kiki is thinking…",zh:"琪琪思考中…"}),W/2,BY+CH*2+40);
  x.fillStyle=C.ink;x.font="700 15px -apple-system,sans-serif";x.fillText("🙂 "+L3({vi:"Bạn",en:"You",zh:"你"}),W/2,BY+CH*2+72)};
 g.key=k=>{if(k=="ArrowLeft")g.dir(1);if(k=="ArrowRight")g.dir(-1);const n="12345".indexOf(k);if(n>=0&&g.s.c[11-n]>0)g.sel=11-n};
 g.padBelow=true;g.pad=[["◀",()=>g.dir(1)],["▶",()=>g.dir(-1)]];return g}});
