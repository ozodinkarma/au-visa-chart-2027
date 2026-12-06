// Hái chùm hoa: same-colour cluster clearing (SameGame genre); tap a group of 2+ touching flowers, the rest fall down and columns slide left
EXTRA.push({id:"clusters",title:{vi:"🌸 Hái chùm hoa dại",en:"🌸 Wildflower clusters",zh:"🌸 采野花簇"},
intro:{vi:"Chạm một chùm từ 2 bông hoa cùng màu nằm cạnh nhau để hái. Chùm càng to điểm càng cao (n×(n−1)). Hoa phía trên sẽ rơi xuống, cột trống dồn sang trái. Hái sạch cả vườn được thưởng 500!",en:"Tap a cluster of 2 or more touching flowers of the same colour to pick it. Bigger clusters score more (n×(n−1)). Flowers above fall and empty columns slide left. Clear the whole garden for a 500 bonus!",zh:"点击2朵或以上相连的同色花即可采摘。花簇越大分越高（n×(n−1)）。上方的花会落下，空列向左靠拢。清空整个花园奖励500分！"},
make(){const g={running:false},tr=o=>o[LANG]||o.en,NC=8,NR=10,S=W/NC,TOP=H-NR*S-6,COL=["#ff5a36","#ffcb45","#af52de","#30b158","#0a84ff"];
 g.reset=()=>{const k=Math.min(5,4);g.cols=[];for(let c=0;c<NC;c++){const a=[];for(let r=0;r<NR;r++)a.push({k:Math.random()*k|0,rr:r+NR+Math.random()*2,rc:c,p:0});g.cols.push(a)}g.score=0;g.pops=[];g.over=0;g.last=""};
 const at=(c,r)=>g.cols[c]&&g.cols[c][r];
 function group(c,r){const k=at(c,r).k,seen=new Set([c+","+r]),q=[[c,r]];while(q.length){const[a,b]=q.pop();for(const[d,e]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=at(a+d,b+e);const key=(a+d)+","+(b+e);if(n&&n.k==k&&!seen.has(key)){seen.add(key);q.push([a+d,b+e])}}}return[...seen].map(s=>s.split(",").map(Number))}
 function anyMove(){for(let c=0;c<g.cols.length;c++)for(let r=0;r<g.cols[c].length;r++){const k=g.cols[c][r].k;if((at(c+1,r)&&at(c+1,r).k==k)||(at(c,r+1)&&at(c,r+1).k==k))return true}return false}
 g.tap=(px,py)=>{if(g.over)return;const c=Math.floor(px/S),r=Math.floor((TOP+NR*S-py)/S);if(!at(c,r))return;const grp=group(c,r);if(grp.length<2){at(c,r).p=8;return}
  grp.forEach(([a,b])=>{g.pops.push({x:a*S+S/2,y:TOP+(NR-1-b)*S+S/2,k:at(a,b).k,t:0});g.cols[a][b]=null});
  g.cols=g.cols.map(col=>col.filter(Boolean)).filter(col=>col.length);const n=grp.length,pts=n*(n-1);g.score+=pts;g.last=`+${pts}`;g.lt=40;
  if(!g.cols.length){g.score+=500;g.last="+500 🌼";g.lt=60}g.hud();if(!anyMove()){g.over=1;setTimeout(()=>g.end(),1000)}};
 g.step=()=>{g.cols.forEach((col,c)=>col.forEach((o,r)=>{o.rr+=(r-o.rr)*.25;o.rc+=(c-o.rc)*.25;if(o.p>0)o.p--}));g.pops.forEach(p=>p.t++);g.pops=g.pops.filter(p=>p.t<24);if(g.lt>0)g.lt--};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b>`,`${T.best} <b>${store.get("clusters")}</b>`);
 g.end=()=>{g.running=false;const left=g.cols.reduce((a,c)=>a+c.length,0);if(g.score>store.get("clusters"))store.set("clusters",g.score);g.hud();overlay(left?tr({vi:"Hết nước đi!",en:"No more moves!",zh:"无路可走！"}):T.win,`${T.score}: ${g.score} · ${tr({vi:"còn",en:"left",zh:"剩"})} ${left}`,T.again)};
 function flower(cx,cy,R,k,sc){x.save();x.translate(cx,cy);x.scale(sc,sc);x.fillStyle=COL[k];for(let i=0;i<5;i++){const a=i*1.2566-1.57;x.beginPath();x.ellipse(Math.cos(a)*R*.48,Math.sin(a)*R*.48,R*.42,R*.3,a,0,7);x.fill()}
  x.fillStyle="#fff7e0";x.beginPath();x.arc(0,0,R*.26,0,7);x.fill();x.restore()}
 g.draw=()=>{x.fillStyle=C.paper;x.fillRect(0,0,W,H);x.fillStyle=C.card;rr(2,TOP-4,W-4,NR*S+8,16);x.fill();
  g.cols.forEach(col=>col.forEach(o=>{const cx=o.rc*S+S/2+(o.p?Math.sin(o.p*2)*3:0),cy=TOP+(NR-1-o.rr)*S+S/2;if(cy<TOP-S)return;flower(cx,cy,S*.46,o.k,1)}));
  g.pops.forEach(p=>{const q=p.t/24;x.globalAlpha=1-q;flower(p.x,p.y-q*16,S*.46,p.k,1+q*.8);x.globalAlpha=1});
  x.fillStyle=C.ink;x.font="700 15px system-ui";x.textAlign="center";x.textBaseline="middle";
  x.fillText(g.lt>0?g.last:tr({vi:"Chạm chùm hoa cùng màu",en:"Tap a same-colour cluster",zh:"点同色花簇"}),W/2,TOP/2)};
 g.key=()=>{};g.pad=[];return g}});
