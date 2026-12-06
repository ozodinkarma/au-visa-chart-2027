// Thoát bãi đỗ: sliding-car gridlock puzzle (6x6), puzzles generated and checked by a BFS solver, own art
EXTRA.push({id:"carpark",title:{vi:"🚙 Đưa xe ute ra khỏi bãi",en:"🚙 Ute car-park escape",zh:"🚙 皮卡逃出停车场"},
intro:{vi:"Xe ute màu cam phải ra lối thoát bên phải. Xe chỉ chạy tới lui theo chiều dài của nó. Chạm một xe để chọn, rồi vuốt theo hướng muốn đi, hoặc chạm vào ô trống cùng hàng/cột. Càng ít bước càng tốt; màn sau khó hơn.",en:"Get the orange ute out of the exit on the right. Cars only slide forwards and backwards along their length. Tap a car to select it, then swipe the way it should go, or tap an empty square in its row or column. Fewer moves is better; each level is harder.",zh:"让橙色皮卡从右侧出口开出去。车辆只能沿车身方向前后滑动。点一辆车选中它，然后朝要去的方向滑动，或点同一行/列的空格。步数越少越好，关卡越来越难。"},
make(){const g={running:false},N=6,S=52,OX=(W-N*S)/2,OY=92,tr=o=>o[LANG]||o.en,COL=["#0a84ff","#30b158","#af52de","#ffd60a","#64d2ff","#8e8e93","#8a5a3c","#ff2d55","#5e5ce6","#34c759","#ff9500","#c7c7cc"];
 const occ=cs=>{const o=Array.from({length:N},()=>Array(N).fill(-1));cs.forEach((c,i)=>{for(let k=0;k<c.l;k++)o[c.h?c.r:c.r+k][c.h?c.c+k:c.c]=i});return o};
 const enc=cs=>cs.map(c=>c.h?c.c:c.r).join(",");
 function solve(cs){const start=cs.map(c=>c.h?c.c:c.r),seen=new Set([start.join()]);let fr=[start],d=0;
  while(fr.length&&d<60){const nx=[];for(const st of fr){const cur=cs.map((c,i)=>({...c,[c.h?"c":"r"]:st[i]}));if(cur[0].c+cur[0].l==N)return d;const o=occ(cur);
    cur.forEach((c,i)=>{for(const s of[-1,1]){let p=st[i];for(;;){p+=s;const a=c.h?c.r:p+(s>0?c.l-1:0),b=c.h?p+(s>0?c.l-1:0):c.c;if(p<0||p+c.l>N||o[a][b]!=-1)break;
      const ns=st.slice();ns[i]=p;const k=ns.join();if(!seen.has(k)){seen.add(k);nx.push(ns)}}}})}fr=nx;d++;if(seen.size>60000)return -1}return -1}
 function gen(minD){for(let tries=0;tries<400;tries++){const cs=[{r:2,c:Math.random()*2|0,l:2,h:1}],n=8+Math.min(5,g.lvl);
   for(let k=0;k<n*6&&cs.length<n;k++){const h=Math.random()<.45,l=Math.random()<.25?3:2,r=Math.random()*(h?N:N-l+1)|0,c=Math.random()*(h?N-l+1:N)|0;if(h&&r==2)continue;
    const o=occ(cs);let ok=true;for(let q=0;q<l;q++)if(o[h?r:r+q][h?c+q:c]!=-1)ok=false;if(ok)cs.push({r,c,l,h:h?1:0})}
   const d=solve(cs);if(d>=minD)return{cs,d}}return null}
 g.load=()=>{let p=null,m=Math.min(18,5+g.lvl*2);while(!p){p=gen(m);m=Math.max(3,m-2)}g.cs=p.cs;g.par=p.d;g.moves=0;g.sel=null;g.win=0;g.anim=g.cs.map(c=>({x:c.c,y:c.r}));g.hud()};
 g.reset=()=>{g.lvl=1;g.score=0;g.load()};
 function slide(i,s){const c=g.cs[i],o=occ(g.cs);let n=0,p=c.h?c.c:c.r;for(let k=0;k<Math.abs(s);k++){const q=p+Math.sign(s),a=c.h?c.r:q+(s>0?c.l-1:0),b=c.h?q+(s>0?c.l-1:0):c.c;if(q<0||q+c.l>N||o[a][b]!=-1)break;p=q;n++}
  if(!n)return;if(c.h)c.c=p;else c.r=p;g.moves++;g.hud();if(i==0&&c.c+c.l==N){g.win=1;g.wt=0}}
 g.tap=(px,py)=>{if(g.win)return;const c=Math.floor((px-OX)/S),r=Math.floor((py-OY)/S);if(r<0||c<0||r>=N||c>=N)return;const o=occ(g.cs),i=o[r][c];
  if(i>=0){g.sel=i;return}if(g.sel==null)return;const car=g.cs[g.sel];
  if(car.h&&r==car.r)slide(g.sel,c<car.c?c-car.c:c-(car.c+car.l-1));else if(!car.h&&c==car.c)slide(g.sel,r<car.r?r-car.r:r-(car.r+car.l-1))};
 g.swipe=(dx,dy)=>{if(g.sel==null||g.win)return;const car=g.cs[g.sel],sc=cv.getBoundingClientRect().width/W,d=car.h?dx:dy;if(car.h?Math.abs(dx)<Math.abs(dy):Math.abs(dy)<Math.abs(dx))return;
  slide(g.sel,Math.sign(d)*Math.max(1,Math.round(Math.abs(d)/sc/S)))};
 g.step=()=>{g.cs.forEach((c,i)=>{const a=g.anim[i];a.x+=(c.c-a.x)*.3;a.y+=(c.r-a.y)*.3});if(g.win){g.anim[0].x+=.15*g.wt;if(++g.wt==40){const b=Math.max(10,100-(g.moves-g.par)*5);g.score+=b;g.lvl++;g.load()}}};
 g.hud=()=>hud(`${tr({vi:"Màn",en:"Level",zh:"关卡"})} <b>${g.lvl}</b> · ${tr({vi:"Bước",en:"Moves",zh:"步数"})} <b>${g.moves||0}</b> / ${g.par||"–"}`,`${T.score} <b>${g.score}</b> · ${T.best} <b>${store.get("carpark")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("carpark"))store.set("carpark",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle=C.paper;x.fillRect(0,0,W,H);x.fillStyle=C.ink;rr(OX-10,OY-10,N*S+20,N*S+20,18);x.fill();x.fillStyle=C.card;rr(OX-4,OY-4,N*S+8,N*S+8,14);x.fill();
  x.fillStyle=C.card;x.fillRect(OX+N*S-6,OY+2*S+4,20,S-8);x.fillStyle=C.acc;x.font="700 20px system-ui";x.textAlign="center";x.textBaseline="middle";x.fillText("➜",OX+N*S+16,OY+2.5*S);
  x.strokeStyle=C.line;x.lineWidth=1;x.setLineDash([4,6]);for(let k=1;k<N;k++){x.beginPath();x.moveTo(OX+k*S,OY);x.lineTo(OX+k*S,OY+N*S);x.moveTo(OX,OY+k*S);x.lineTo(OX+N*S,OY+k*S);x.stroke()}x.setLineDash([]);
  g.cs.forEach((c,i)=>{const a=g.anim[i],X=OX+a.x*S+4,Y=OY+a.y*S+4,w=(c.h?c.l*S:S)-8,h=(c.h?S:c.l*S)-8;
   x.fillStyle="rgba(0,0,0,.18)";rr(X+2,Y+4,w,h,12);x.fill();x.fillStyle=i==0?C.acc:COL[(i-1)%COL.length];rr(X,Y,w,h,12);x.fill();
   x.fillStyle="rgba(255,255,255,.55)";if(c.h){rr(X+w*.55,Y+6,w*.22,h-12,5)}else{rr(X+6,Y+h*.55,w-12,h*.22,5)}x.fill();
   x.fillStyle=C.ink;[[.15,0],[.8,0],[.15,1],[.8,1]].forEach(([u,v])=>{c.h?x.fillRect(X+w*u,Y+(v?h-3:-1),10,4):x.fillRect(X+(v?w-3:-1),Y+h*u,4,10)});
   if(g.sel==i){x.strokeStyle=C.ink;x.lineWidth=3;rr(X-2,Y-2,w+4,h+4,14);x.stroke()}});
  x.fillStyle=C.mute;x.font="600 13px system-ui";x.textAlign="center";x.fillText(tr({vi:"Lời giải ngắn nhất: ",en:"Shortest solution: ",zh:"最短解法："})+g.par+tr({vi:" bước",en:" moves",zh:" 步"}),W/2,OY+N*S+34);
  if(g.win){x.fillStyle="#30b158";x.font="800 22px system-ui";x.fillText(tr({vi:"Thoát rồi! 🎉",en:"Out! 🎉",zh:"出来了！🎉"}),W/2,52)}};
 g.key=k=>{if(k=="r"){g.load()}};g.pad=[["↺",()=>{g.load()}],["⏹",()=>g.end()]];g.padBelow=true;return g}});
