// Gộp số: slide tiles, equal numbers merge (classic sliding-merge genre, own art)
EXTRA.push({id:"merge",title:{vi:"🔢 Gộp số",en:"🔢 Merge tiles",zh:"🔢 数字合并"},
intro:{vi:"Vuốt (hoặc phím mũi tên) để trượt các ô. Hai ô cùng số chạm nhau sẽ gộp lại. Gộp tới 2048 là thắng!",en:"Swipe (or arrow keys) to slide the tiles. Equal numbers merge. Reach 2048 to win!",zh:"滑动（或方向键）移动方块，相同数字会合并。合成2048即获胜！"},
make(){const N=4,P=14,S=(W-P*(N+1))/N,TOP=28;const g={running:false};
 const col=v=>({2:"#f3efe6",4:"#ece3cf",8:"#ffc29a",16:"#ff9f6b",32:"#ff7a4d",64:"#ff5a36",128:"#ffd56b",256:"#ffcb45",512:"#ffbf1f",1024:"#30b158",2048:"#0a84ff"})[v]||"#141414";
 g.reset=()=>{g.b=Array(16).fill(0);g.score=0;g.anim=[];add();add()};
 function add(){const e=g.b.map((v,i)=>v?-1:i).filter(i=>i>=0);if(!e.length)return;const i=e[Math.random()*e.length|0];g.b[i]=Math.random()<.9?2:4;g.anim[i]=8}
 function line(a){let r=a.filter(v=>v),out=[];for(let i=0;i<r.length;i++){if(r[i]==r[i+1]){out.push(r[i]*2);g.score+=r[i]*2;i++}else out.push(r[i])}while(out.length<4)out.push(0);return out}
 function move(dx,dy){const old=g.b.join();for(let k=0;k<4;k++){let idx=[];for(let j=0;j<4;j++){let x0=dx?(dx>0?3-j:j):k,y0=dy?(dy>0?3-j:j):k;idx.push(y0*4+x0)}const v=line(idx.map(i=>g.b[i]));idx.forEach((i,j)=>g.b[i]=v[j])}
  if(g.b.join()!=old){add();g.hud();if(g.b.includes(2048)&&!g.won){g.won=true}if(!can())g.end()}}
 function can(){if(g.b.includes(0))return true;for(let i=0;i<16;i++){if(i%4<3&&g.b[i]==g.b[i+1])return true;if(i<12&&g.b[i]==g.b[i+4])return true}return false}
 g.hud=()=>hud(`${T.score} <b>${g.score}</b>`,`${T.best} <b>${store.get("merge")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("merge"))store.set("merge",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.step=()=>{};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle=C.line;rr(P/2,TOP-P/2,W-P,W-P+P,20);x.fill();
  for(let i=0;i<16;i++){const v=g.b[i],cx=P+(i%4)*(S+P),cy=TOP+(i/4|0)*(S+P);let sc=1;if(g.anim[i]>0){sc=1-g.anim[i]/16;g.anim[i]--}
   x.save();x.translate(cx+S/2,cy+S/2);x.scale(sc,sc);x.fillStyle=v?col(v):C.paper;rr(-S/2,-S/2,S,S,14);x.fill();
   if(v){x.fillStyle=v>=8&&v!=128&&v!=256&&v!=512?"#fff":"#141414";x.font=`800 ${v<100?34:v<1000?28:22}px -apple-system,sans-serif`;x.textAlign="center";x.textBaseline="middle";x.fillText(v,0,2)}x.restore()}
  if(g.won){x.fillStyle=C.acc;x.font="700 16px sans-serif";x.textAlign="center";x.fillText("2048 ✓",W/2,TOP-24)}};
 g.key=k=>{const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k];if(m)move(...m)};
 g.swipe=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?move(Math.sign(dx),0):move(0,Math.sign(dy));
 g.pad=[["◀",()=>move(-1,0)],["▲",()=>move(0,-1)],["▼",()=>move(0,1)],["▶",()=>move(1,0)]];return g}});
