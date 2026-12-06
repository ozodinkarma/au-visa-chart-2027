// Đua vệt sáng: light-trail duel against an AI rider; never hit a wall or any trail; first to 3 rounds wins the match
EXTRA.push({id:"trails",title:{vi:"🏍️ Đua vệt sáng",en:"🏍️ Light-trail duel",zh:"🏍️ 光迹对决"},
intro:{vi:"Bạn là vệt cam, Kiki là vệt xanh. Mỗi xe để lại một vệt sáng phía sau. Vuốt hoặc dùng mũi tên để rẽ, đừng đâm vào tường hay bất kỳ vệt nào. Ai thắng 3 hiệp trước là thắng trận.",en:"You are the orange trail, Kiki is the blue one. Each rider leaves a glowing trail. Swipe or use the arrows to turn, and never hit a wall or any trail. First to win 3 rounds takes the match.",zh:"你是橙色光迹，琪琪是蓝色。每辆车都会在身后留下光迹。滑动或用方向键转向，不要撞墙或撞上任何光迹。先赢3局者获胜。"},
make(){const g={running:false},tr=o=>o[LANG]||o.en,S=12,NC=W/S,NR=Math.floor((H-24)/S),OY=24,BLUE="#0a84ff";
 g.reset=()=>{g.me=0;g.ai=0;g.wins=store.get("trailsW");round()};
 function round(){g.grid=new Uint8Array(NC*NR);g.p={c:6,r:NR/2|0,dc:1,dr:0,nd:null};g.q={c:NC-7,r:NR/2|0,dc:-1,dr:0};g.grid[g.p.r*NC+g.p.c]=1;g.grid[g.q.r*NC+g.q.c]=2;g.t=0;g.speed=6;g.pause=50;g.boom=null;g.msg=""}
 const ok=(c,r)=>c>=0&&r>=0&&c<NC&&r<NR&&!g.grid[r*NC+c];
 function area(c,r){const seen=new Set([r*NC+c]),q=[[c,r]];while(q.length&&seen.size<350){const[a,b]=q.pop();for(const[d,e]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(b+e)*NC+a+d;if(ok(a+d,b+e)&&!seen.has(k)){seen.add(k);q.push([a+d,b+e])}}}return seen.size}
 function aiTurn(){const q=g.q,opts=[[q.dc,q.dr],[q.dr,-q.dc],[-q.dr,q.dc]];let best=null,bv=-1;
  for(const[dc,dr]of opts){const c=q.c+dc,r=q.r+dr;if(!ok(c,r))continue;let v=area(c,r)+(dc==q.dc&&dr==q.dr?6:0)+Math.random()*4;const dp=Math.abs(c-g.p.c)+Math.abs(r-g.p.r);if(dp<6)v+=dp;if(v>bv){bv=v;best=[dc,dr]}}
  if(best){q.dc=best[0];q.dr=best[1]}}
 g.turn=(dc,dr)=>{const p=g.p;if(dc==-p.dc&&dr==-p.dr)return;p.nd=[dc,dr]};
 function over(who){g.boom=who;if(who=="ai"||who=="both"){}if(who=="ai")g.me++;else if(who=="me")g.ai++;
  g.msg=who=="both"?tr({vi:"Cùng đâm! Hoà hiệp",en:"Both crashed! Draw",zh:"同时撞毁！平局"}):who=="ai"?tr({vi:"Bạn thắng hiệp!",en:"You win the round!",zh:"你赢了这一局！"}):tr({vi:"Kiki thắng hiệp",en:"Kiki wins the round",zh:"琪琪赢了这一局"});g.hud();
  if(g.me>=3||g.ai>=3){if(g.me>=3){g.wins++;store.set("trailsW",g.wins)}setTimeout(()=>g.end(),1000)}else g.pause=-80}
 g.step=()=>{if(g.pause>0){g.pause--;return}if(g.pause<0){if(++g.pause==0)round();return}if(g.boom)return;
  if(++g.t<g.speed)return;g.t=0;const p=g.p,q=g.q;if(p.nd){[p.dc,p.dr]=p.nd;p.nd=null}aiTurn();
  const pc=p.c+p.dc,pr=p.r+p.dr,qc=q.c+q.dc,qr=q.r+q.dr,pd=!ok(pc,pr)||(pc==qc&&pr==qr),qd=!ok(qc,qr)||(pc==qc&&pr==qr);
  if(pd||qd)return over(pd&&qd?"both":pd?"me":"ai");p.c=pc;p.r=pr;q.c=qc;q.r=qr;g.grid[pr*NC+pc]=1;g.grid[qr*NC+qc]=2;g.steps=(g.steps||0)+1;if(g.steps%60==0&&g.speed>3)g.speed--};
 g.hud=()=>hud(`${tr({vi:"Bạn",en:"You",zh:"你"})} <b>${g.me}</b> : <b>${g.ai}</b> Kiki`,`${tr({vi:"Thắng trận",en:"Matches won",zh:"胜场"})} <b>${g.wins}</b>`);
 g.end=()=>{g.running=false;g.hud();overlay(g.me>=3?T.win:tr({vi:"Kiki thắng trận!",en:"Kiki wins the match!",zh:"琪琪赢得比赛！"}),`${g.me} : ${g.ai}`,T.again)};
 g.draw=()=>{x.fillStyle="#141414";x.fillRect(0,0,W,H);x.strokeStyle="rgba(255,255,255,.05)";x.lineWidth=1;for(let c=0;c<=NC;c+=2){x.beginPath();x.moveTo(c*S,OY);x.lineTo(c*S,OY+NR*S);x.stroke()}for(let r=0;r<=NR;r+=2){x.beginPath();x.moveTo(0,OY+r*S);x.lineTo(W,OY+r*S);x.stroke()}
  for(let i=0;i<NC*NR;i++){const v=g.grid[i];if(!v)continue;x.fillStyle=v==1?C.acc:BLUE;rr((i%NC)*S+1,OY+(i/NC|0)*S+1,S-2,S-2,3);x.fill()}
  [[g.p,C.acc],[g.q,BLUE]].forEach(([o,col])=>{const cx=o.c*S+S/2,cy=OY+o.r*S+S/2;x.shadowColor=col;x.shadowBlur=14;x.fillStyle="#fff";x.beginPath();x.arc(cx,cy,S*.55,0,7);x.fill();x.shadowBlur=0});
  if(g.boom){const o=g.boom=="ai"?g.q:g.p;x.strokeStyle="#ffd60a";x.lineWidth=3;const k=(Date.now()/40)%12;x.beginPath();x.arc(o.c*S+S/2,OY+o.r*S+S/2,6+k*2,0,7);x.stroke()}
  x.fillStyle="#fff";x.font="700 14px system-ui";x.textAlign="center";x.textBaseline="middle";x.fillText(g.boom?g.msg:g.pause>0?tr({vi:"Sẵn sàng…",en:"Get ready…",zh:"准备…"}):"",W/2,12)};
 g.key=k=>{const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k];if(m)g.turn(...m)};
 g.swipe=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?g.turn(Math.sign(dx),0):g.turn(0,Math.sign(dy));
 g.pad=[["◀",()=>g.turn(-1,0)],["▲",()=>g.turn(0,-1)],["▼",()=>g.turn(0,1)],["▶",()=>g.turn(1,0)]];g.padBelow=true;return g}});
