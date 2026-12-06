// Chim cánh cụt trượt băng: ice-sliding puzzle; the penguin slides until it hits a rock or the edge; reach the burrow in as few moves as possible; random solvable levels via BFS
EXTRA.push({id:"icepenguin",title:{vi:"🐧 Chim cánh cụt trượt băng",en:"🐧 Little penguin ice slide",zh:"🐧 小企鹅滑冰"},
intro:{vi:"Vuốt hoặc dùng phím mũi tên: chú chim cánh cụt nhỏ sẽ trượt mãi cho tới khi đụng tảng đá hoặc mép băng. Hãy dừng đúng ở hang 🏠. Càng ít bước càng nhiều điểm. ↺ để chơi lại màn.",en:"Swipe or use the arrows: the little penguin slides until it hits a rock or the edge of the ice. Stop exactly on the burrow 🏠. Fewer moves, more points. ↺ restarts the level.",zh:"滑动或用方向键：小企鹅会一直滑，直到撞上石头或冰面边缘。要正好停在洞穴🏠上。步数越少分越高。↺重玩本关。"},
make(){const g={running:false},tr=o=>o[LANG]||o.en,NC=9,NR=11,S=37,OX=(W-NC*S)/2,OY=46;
 const free=(c,r)=>c>=0&&r>=0&&c<NC&&r<NR&&!g.rock[r*NC+c];
 function slide(c,r,dc,dr){while(free(c+dc,r+dr)){c+=dc;r+=dr}return[c,r]}
 function gen(){const need=Math.min(9,3+Math.floor(g.lvl/2));for(let tries=0;tries<400;tries++){g.rock=Array(NC*NR).fill(0);const n=12+Math.random()*10|0;for(let k=0;k<n;k++)g.rock[Math.random()*NC*NR|0]=1;
   const s=[Math.random()*NC|0,Math.random()*NR|0];if(g.rock[s[1]*NC+s[0]])continue;const dist=new Map([[s+"",0]]),q=[s];let far=s;
   while(q.length){const [c,r]=q.shift(),d=dist.get(c+","+r);for(const[dc,dr]of[[1,0],[-1,0],[0,1],[0,-1]]){const t=slide(c,r,dc,dr),k=t+"";if(!dist.has(k)){dist.set(k,d+1);q.push(t);if(d+1>dist.get(far+""))far=t}}}
   if(dist.get(far+"")>=need){g.start=s;g.goal=far;g.par=dist.get(far+"");return}}
  g.rock=Array(NC*NR).fill(0);g.start=[0,0];g.goal=[NC-1,NR-1];g.par=2}
 g.load=()=>{gen();g.p=[...g.start];g.rp=[...g.start];g.moves=0;g.anim=null;g.win=0;g.hud()};
 g.reset=()=>{g.lvl=1;g.score=0;g.load()};
 g.move=(dc,dr)=>{if(g.anim||g.win||!g.running)return;const t=slide(g.p[0],g.p[1],dc,dr);if(t[0]==g.p[0]&&t[1]==g.p[1]){g.bump={dc,dr,t:0};return}g.p=t;g.moves++;g.anim=1;g.face=dc||g.face||1;g.hud()};
 g.step=()=>{if(g.bump&&++g.bump.t>10)g.bump=null;if(g.anim){const dx=g.p[0]-g.rp[0],dy=g.p[1]-g.rp[1],d=Math.hypot(dx,dy);if(d<.45){g.rp=[...g.p];g.anim=null;if(g.p[0]==g.goal[0]&&g.p[1]==g.goal[1]){g.win=1;g.wt=0;g.score+=Math.max(10,30+g.lvl*5-(g.moves-g.par)*5);g.hud()}}else{g.rp[0]+=dx/d*.45;g.rp[1]+=dy/d*.45}}
  if(g.win&&++g.wt==55){g.lvl++;g.load()}};
 g.hud=()=>hud(`${tr({vi:"Màn",en:"Level",zh:"关卡"})} <b>${g.lvl}</b> · ${tr({vi:"Bước",en:"Moves",zh:"步数"})} <b>${g.moves}</b>/${g.par}`,`${T.score} <b>${g.score}</b> · ${T.best} <b>${store.get("icepenguin")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("icepenguin"))store.set("icepenguin",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle="#dff1fb";x.fillRect(0,0,W,H);x.fillStyle="#f4fbff";rr(OX-6,OY-6,NC*S+12,NR*S+12,16);x.fill();
  x.strokeStyle="rgba(120,180,210,.25)";x.lineWidth=1;for(let i=0;i<6;i++){x.beginPath();x.moveTo(OX+i*60,OY);x.lineTo(OX+i*60+40,OY+NR*S);x.stroke()}
  for(let i=0;i<NC*NR;i++)if(g.rock[i]){const cx=OX+(i%NC)*S+S/2,cy=OY+(i/NC|0)*S+S/2;x.fillStyle="#7d8b96";x.beginPath();x.ellipse(cx,cy+3,S*.44,S*.36,0,0,7);x.fill();x.fillStyle="#a3b1bc";x.beginPath();x.ellipse(cx-3,cy-1,S*.34,S*.26,0,0,7);x.fill()}
  const gx=OX+g.goal[0]*S+S/2,gy=OY+g.goal[1]*S+S/2;x.fillStyle="#8a5a3c";x.beginPath();x.arc(gx,gy+4,S*.42,Math.PI,0);x.lineTo(gx+S*.42,gy+10);x.lineTo(gx-S*.42,gy+10);x.fill();x.fillStyle="#3b2416";x.beginPath();x.arc(gx,gy+8,S*.22,Math.PI,0);x.fill();
  let px=OX+g.rp[0]*S+S/2,py=OY+g.rp[1]*S+S/2;if(g.bump){px+=g.bump.dc*Math.sin(g.bump.t)*2;py+=g.bump.dr*Math.sin(g.bump.t)*2}
  x.save();x.translate(px,py);x.scale(g.face<0?-1:1,1);const w=g.anim?Math.sin(Date.now()/60)*.12:0;x.rotate(w);
  x.fillStyle="#2c4a6b";x.beginPath();x.ellipse(0,2,13,16,0,0,7);x.fill();x.fillStyle="#fff";x.beginPath();x.ellipse(3,5,8,11,0,0,7);x.fill();
  x.fillStyle=C.ink;x.beginPath();x.arc(5,-6,2,0,7);x.fill();x.fillStyle="#ff9f0a";x.beginPath();x.moveTo(10,-4);x.lineTo(17,-2);x.lineTo(10,0);x.fill();
  x.fillStyle="#ff9f0a";x.beginPath();x.ellipse(-4,18,4,2,0,0,7);x.ellipse(5,18,4,2,0,0,7);x.fill();x.restore();
  x.fillStyle="#2c4a6b";x.font="700 14px system-ui";x.textAlign="center";x.textBaseline="middle";
  x.fillText(g.win?tr({vi:"Về tới hang! 🐟",en:"Home! 🐟",zh:"到家了！🐟"}):tr({vi:`Ít nhất ${g.par} bước`,en:`Can be done in ${g.par} moves`,zh:`最少${g.par}步`}),W/2,24)};
 g.key=k=>{const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k];if(m)g.move(...m)};
 g.swipe=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?g.move(Math.sign(dx),0):g.move(0,Math.sign(dy));
 g.pad=[["◀",()=>g.move(-1,0)],["▲",()=>g.move(0,-1)],["▼",()=>g.move(0,1)],["▶",()=>g.move(1,0)],["↺",()=>{if(!g.anim){g.p=[...g.start];g.rp=[...g.start];g.moves=0;g.win=0;g.hud()}}]];g.padBelow=true;return g}});
