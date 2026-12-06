// Tháp Hà Nội: the classic three-rod disc puzzle with growing levels (3 to 7 discs), own art
EXTRA.push({id:"hanoi",title:{vi:"🗼 Tháp Hà Nội",en:"🗼 Tower of Hanoi",zh:"🗼 河内塔"},
intro:{vi:"Chuyển cả chồng đĩa sang cọc bên phải. Chạm cọc để nhấc đĩa trên cùng, chạm cọc khác để đặt xuống. Không được đặt đĩa to lên đĩa nhỏ. Mỗi màn thêm một đĩa!",en:"Move the whole stack to the right-hand rod. Tap a rod to lift its top disc, then tap another rod to drop it. Never put a bigger disc on a smaller one. Each level adds a disc!",zh:"把整叠圆盘移到右边的柱子上。点柱子拿起最上面的圆盘，再点另一根柱子放下。大盘不能放在小盘上。每关增加一个圆盘！"},
make(){const g={running:false},RX=[60,180,300],BASE=400,DH=24,COL=["#ff5a36","#ff9f0a","#ffc21a","#30b158","#64d2ff","#0a84ff","#af52de"];
 g.level=3;g.reset=()=>setup();
 function setup(){g.r=[[],[],[]];for(let i=g.level-1;i>=0;i--)g.r[0].push(i);g.hand=null;g.moves=0;g.anim=null;g.shake=0;g.hud()}
 const wid=d=>36+d*(84/6);
 g.tap=px=>{if(g.anim)return;const k=px<120?0:px<240?1:2;
  if(g.hand==null){if(g.r[k].length)g.hand={d:g.r[k].pop(),from:k}}
  else{const top=g.r[k][g.r[k].length-1];if(top!=null&&top<g.hand.d){g.shake=12;return}g.anim={d:g.hand.d,from:g.hand.from,to:k,t:0};g.hand=null}};
 g.step=()=>{if(g.shake>0)g.shake--;if(g.anim){g.anim.t+=.09;if(g.anim.t>=1){g.r[g.anim.to].push(g.anim.d);if(g.anim.to!=g.anim.from)g.moves++;g.anim=null;g.hud();
  if(g.r[2].length==g.level){const pts=g.level*100+Math.max(0,(Math.pow(2,g.level)-1)*2-g.moves)*10;g.total=(g.total||0)+pts;if(g.total>store.get("hanoi"))store.set("hanoi",g.total);
   const done=g.level>=7,mv=g.moves,mn=Math.pow(2,g.level)-1;if(done){g.level=3;g.total=0}else g.level++;g.running=false;setup();
   overlay(done?"🏆 "+T.win:T.win,`${{vi:"Số bước",en:"Moves",zh:"步数"}[LANG]}: ${mv} (${{vi:"tối thiểu",en:"min",zh:"最少"}[LANG]} ${mn})`,done?T.again:{vi:"Màn tiếp",en:"Next level",zh:"下一关"}[LANG])}}}};
 g.hud=()=>hud(`${{vi:"Màn",en:"Level",zh:"关"}[LANG]} <b>${g.level-2}</b> · ${{vi:"Bước",en:"Moves",zh:"步"}[LANG]} <b>${g.moves||0}</b>`,`${T.best} <b>${store.get("hanoi")}</b>`);
 g.end=()=>{g.running=false};
 function disc(cx,cy,d){const w=wid(d);x.fillStyle=COL[d];rr(cx-w/2,cy-DH+3,w,DH-4,10);x.fill();x.fillStyle="rgba(255,255,255,.3)";rr(cx-w/2+6,cy-DH+6,w-12,5,3);x.fill()}
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle=C.line;rr(16,BASE,W-32,14,7);x.fill();
  RX.forEach((rx,k)=>{x.fillStyle="#b9a88a";rr(rx-5,BASE-200,10,200,5);x.fill();
   g.r[k].forEach((d,i)=>disc(rx,BASE-i*DH,d));x.fillStyle=C.mute;x.font="600 12px -apple-system,sans-serif";x.textAlign="center";x.textBaseline="top";x.fillText(k==2?"🏁":["A","B"][k],rx,BASE+20)});
  if(g.hand){const s=g.shake?Math.sin(g.shake)*4:0;disc(RX[g.hand.from]+s,BASE-230,g.hand.d)}
  if(g.anim){const a=g.anim,t=a.t,e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,y1=BASE-230,y2=BASE-g.r[a.to].length*DH;const cx=RX[a.from]+(RX[a.to]-RX[a.from])*Math.min(1,e*1.4);
   const cy=e<.7?y1:y1+(y2-y1)*((e-.7)/.3);disc(cx,cy,a.d)}
  x.fillStyle=C.mute;x.font="600 13px -apple-system,sans-serif";x.textAlign="center";x.textBaseline="alphabetic";x.fillText({vi:"Số bước tối thiểu: ",en:"Fewest possible moves: ",zh:"最少步数："}[LANG]+(Math.pow(2,g.level)-1),W/2,60)};
 g.key=k=>{const m={"1":30,"2":180,"3":330,ArrowLeft:30,ArrowDown:180,ArrowRight:330}[k];if(m)g.tap(m)};
 g.pad=[];return g}});
