// Đẩy thùng: sokoban-style warehouse puzzle (4 hand-made levels)
EXTRA.push({id:"crates",title:{vi:"📦 Đẩy thùng kho hàng",en:"📦 Warehouse crates",zh:"📦 仓库推箱"},
intro:{vi:"Đẩy hết thùng hàng vào các ô đánh dấu tròn. Chỉ đẩy được, không kéo được, nên tính trước kẻo kẹt góc! Vuốt, dùng phím mũi tên hoặc nút bên dưới; ↶ để đi lại một bước.",en:"Push every crate onto a ringed spot. You can push but never pull, so plan ahead or you'll get stuck in a corner! Swipe, use the arrow keys or the buttons; ↶ undoes a move.",zh:"把所有箱子推到圆圈标记上。只能推不能拉，提前规划，免得卡在角落！滑动、方向键或下方按钮操作；↶撤销一步。"},
make(){const g={running:false,padBelow:true},LV=[
 ["######","#@   #","# $  #","#   .#","######"],
 ["#######","#  .  #","# $#$ #","#  @  #","#  .  #","#######"],
 ["########","#.  $  #","#   @  #","# $  . #","#      #","########"],
 ["#######","# .#  #","#  $  #","## # ##","#  $ .#","#  @  #","#######"]];
 g.load=n=>{const m=LV[n];g.w=new Set();g.goal=new Set();g.box=[];g.R=m.length;g.Cn=m[0].length;
  m.forEach((row,j)=>[...row].forEach((ch,i)=>{const k=i+","+j;if(ch=="#")g.w.add(k);if(ch==".")g.goal.add(k);if(ch=="$")g.box.push([i,j]);if(ch=="@")g.p=[i,j]}));
  g.S=Math.min(44,Math.floor(320/g.Cn),Math.floor(340/g.R));g.ox=(W-g.S*g.Cn)/2;g.oy=(H-40-g.S*g.R)/2+30;g.hist=[];g.anim=[...g.p];g.banim=g.box.map(b=>[...b])};
 g.reset=()=>{g.lv=0;g.moves=0;g.total=0;g.load(0);g.clear=0};
 g.bi=(i,j)=>g.box.findIndex(b=>b[0]==i&&b[1]==j);
 g.move=(dx,dy)=>{if(!g.running||g.clear)return;const nx=g.p[0]+dx,ny=g.p[1]+dy;if(g.w.has(nx+","+ny))return;const b=g.bi(nx,ny);
  if(b>=0){const bx=nx+dx,by=ny+dy;if(g.w.has(bx+","+by)||g.bi(bx,by)>=0)return;g.hist.push([[...g.p],g.box.map(q=>[...q])]);g.box[b]=[bx,by]}else g.hist.push([[...g.p],g.box.map(q=>[...q])]);
  g.p=[nx,ny];g.moves++;g.hud();if(g.box.every(([i,j])=>g.goal.has(i+","+j)))g.clear=50};
 g.undo=()=>{if(!g.running||!g.hist.length||g.clear)return;const[p,b]=g.hist.pop();g.p=p;g.box=b;g.moves++;g.hud()};
 g.step=()=>{g.anim=g.anim.map((v,k)=>v+(g.p[k]-v)*.35);g.banim=g.box.map((b,n)=>{const a=g.banim[n]||b;return[a[0]+(b[0]-a[0])*.35,a[1]+(b[1]-a[1])*.35]});
  if(g.clear&&--g.clear==0){g.total+=g.moves;if(g.lv+1<LV.length){g.lv++;g.moves=0;g.load(g.lv);g.hud()}else g.end()}};
 const Lw={vi:"Màn",en:"Level",zh:"关卡"}[LANG]||"Level",Mv={vi:"Bước",en:"Moves",zh:"步数"}[LANG]||"Moves";
 g.hud=()=>hud(`${Lw} <b>${g.lv+1}/${LV.length}</b> · ${Mv} <b>${g.moves}</b>`,`${T.best} <b>${store.get("crates")||"–"}</b>`);
 g.end=()=>{g.running=false;const b=store.get("crates");if(!b||g.total<b)store.set("crates",g.total);g.hud();overlay(T.win,`${Mv}: ${g.total}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);const S=g.S,ox=g.ox,oy=g.oy;
  for(let j=0;j<g.R;j++)for(let i=0;i<g.Cn;i++){const k=i+","+j,px=ox+i*S,py=oy+j*S;if(g.w.has(k)){x.fillStyle=C.ink;rr(px+2,py+2,S-4,S-4,8);x.fill()}else{x.fillStyle=C.paper;x.fillRect(px,py,S,S)}
   if(g.goal.has(k)){x.strokeStyle=C.acc;x.lineWidth=3;x.beginPath();x.arc(px+S/2,py+S/2,S*.22,0,7);x.stroke()}}
  g.banim.forEach(([bx,by],n)=>{const on=g.goal.has(g.box[n][0]+","+g.box[n][1]),px=ox+bx*S,py=oy+by*S;x.fillStyle=on?C.acc:"#d9a066";rr(px+5,py+5,S-10,S-10,7);x.fill();
   x.strokeStyle="rgba(0,0,0,.25)";x.lineWidth=2;x.beginPath();x.moveTo(px+9,py+9);x.lineTo(px+S-9,py+S-9);x.moveTo(px+S-9,py+9);x.lineTo(px+9,py+S-9);x.stroke()});
  const[ax,ay]=g.anim,cx=ox+ax*S+S/2,cy=oy+ay*S+S/2;x.fillStyle="#b07a4f";x.beginPath();x.ellipse(cx-6,cy-S*.28,3.5,8,-.3,0,7);x.ellipse(cx+6,cy-S*.28,3.5,8,.3,0,7);x.fill();
  x.beginPath();x.arc(cx,cy,S*.28,0,7);x.fill();x.fillStyle=C.ink;x.beginPath();x.arc(cx-4,cy-2,2,0,7);x.arc(cx+4,cy-2,2,0,7);x.fill();
  if(g.clear){x.fillStyle=C.acc;x.font="700 26px system-ui";x.textAlign="center";x.fillText("✓",W/2,oy-12)}};
 g.key=k=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]}[k];if(m)g.move(...m);if(k=="z"||k=="Backspace")g.undo()};
 g.swipe=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?g.move(Math.sign(dx),0):g.move(0,Math.sign(dy));
 g.pad=[["◀",()=>g.move(-1,0)],["▲",()=>g.move(0,-1)],["▼",()=>g.move(0,1)],["▶",()=>g.move(1,0)],["↶",()=>g.undo()]];return g}});
