// Xếp số 15: classic sliding 15-puzzle (always solvable shuffle)
EXTRA.push({id:"slide15",title:{vi:"🧩 Xếp số 15",en:"🧩 Slide 15",zh:"🧩 数字华容道"},
intro:{vi:"Chạm vào ô cạnh chỗ trống (hoặc vuốt) để trượt. Xếp lại các số từ 1 đến 15 theo thứ tự với ít bước nhất.",en:"Tap a tile next to the gap (or swipe) to slide it. Put 1 to 15 back in order in as few moves as possible.",zh:"点击空格旁的方块（或滑动）移动它。用最少的步数把1到15按顺序排好。"},
make(){const N=4,P=10,S=(W-40-P*(N-1))/N,OX=20,OY=70;const g={running:false};
 g.reset=()=>{g.b=[...Array(15).keys()].map(i=>i+1).concat(0);let e=15;for(let i=0;i<400;i++){const n=[e-4,e+4,e%4?e-1:-1,e%4<3?e+1:-1].filter(k=>k>=0&&k<16);const k=n[Math.random()*n.length|0];g.b[e]=g.b[k];g.b[k]=0;e=k}
  g.moves=0;g.pos={};g.b.forEach((v,i)=>{if(v)g.pos[v]={x:i%4,y:i/4|0}})};
 function mv(k){const e=g.b.indexOf(0);if(k<0||k>15)return;const ok=(Math.abs(k-e)==4)||(Math.abs(k-e)==1&&(k/4|0)==(e/4|0));if(!ok)return;g.b[e]=g.b[k];g.b[k]=0;g.moves++;g.hud();
  if(g.b.slice(0,15).every((v,i)=>v==i+1))setTimeout(()=>g.end(),350)}
 g.tap=(px,py)=>{const i=Math.floor((px-OX)/(S+P)),j=Math.floor((py-OY)/(S+P));if(i<0||j<0||i>3||j>3)return;mv(j*4+i)};
 g.swipe=(dx,dy)=>{const e=g.b.indexOf(0);if(Math.abs(dx)>Math.abs(dy)){if(dx>0&&e%4)mv(e-1);if(dx<0&&e%4<3)mv(e+1)}else{if(dy>0)mv(e-4);else mv(e+4)}};
 g.key=k=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(m)g.swipe(m[0]*30,m[1]*30)};
 g.step=()=>{g.b.forEach((v,i)=>{if(!v)return;const p=g.pos[v],tx=i%4,ty=i/4|0;p.x+=(tx-p.x)*.35;p.y+=(ty-p.y)*.35})};
 g.hud=()=>hud(`${{vi:"Bước",en:"Moves",zh:"步数"}[LANG]} <b>${g.moves}</b>`,`${T.best} <b>${store.get("slide15")||"–"}</b>`);
 g.end=()=>{g.running=false;const b=store.get("slide15");if(!b||g.moves<b)store.set("slide15",g.moves);g.hud();overlay(T.win,`${{vi:"Bước",en:"Moves",zh:"步数"}[LANG]}: ${g.moves}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle=C.paper;rr(OX-8,OY-8,W-2*OX+16,4*S+3*P+16,22);x.fill();
  for(const v in g.pos){const p=g.pos[v],cx=OX+p.x*(S+P),cy=OY+p.y*(S+P),home=g.b[v-1]==+v;x.fillStyle=home?C.acc:C.ink;rr(cx,cy,S,S,16);x.fill();
   x.fillStyle=home?"#fff":C.paper;x.font="800 30px -apple-system,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(v,cx+S/2,cy+S/2+2)}
  x.fillStyle=C.mute;x.font="600 13px sans-serif";x.fillText({vi:"Ô cam = đã đúng chỗ",en:"Orange = in place",zh:"橙色 = 位置正确"}[LANG],W/2,OY+4*S+3*P+34)};
 g.pad=[];return g}});
