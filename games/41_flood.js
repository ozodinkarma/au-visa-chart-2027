// Tràn màu cánh đồng: flood-fill colour puzzle. Spread from the top-left corner to cover the board within the move limit.
EXTRA.push({id:"floodfield",title:{vi:"🎨 Tràn màu cánh đồng",en:"🎨 Paddock paint flood",zh:"🎨 牧场颜色蔓延"},
intro:{vi:"Bắt đầu từ góc trên bên trái. Mỗi lần chọn một màu (nút bên dưới hoặc chạm vào ô có màu đó), vùng của bạn đổi sang màu ấy và nuốt các ô cùng màu bên cạnh. Phủ kín cả bàn trước khi hết lượt!",en:"Start from the top-left corner. Each time you pick a colour (buttons below, or tap a square of that colour), your area changes to it and swallows the matching squares next to it. Cover the whole board before you run out of moves!",zh:"从左上角开始。每次选一种颜色（下方按钮或点击该颜色的格子），你的区域会变成该颜色，并吞并相邻同色格子。在步数用完前占满整个棋盘！"},
make(){const g={running:false,padBelow:true},PAL=["#ff3b30","#ff9500","#ffcc00","#34c759","#0a84ff","#af52de"],L3=o=>o[LANG]||o.en;
 g.reset=()=>{g.lvl=1;g.score=0;setup()};
 function setup(){g.n=Math.min(14,8+g.lvl*2);g.max=Math.round(g.n*1.75)+2;g.S=Math.floor(312/g.n);g.X0=(W-g.S*g.n)/2;g.Y0=70;g.b=[...Array(g.n)].map(()=>[...Array(g.n)].map(()=>Math.random()*6|0));g.moves=0;g.age=[...Array(g.n)].map(()=>Array(g.n).fill(99));g.t=0;g.wait=0;g.hud&&g.hud()}
 function region(){const c0=g.b[0][0],seen=new Set(["0,0"]),q=[[0,0]];while(q.length){const[r,c]=q.pop();[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const rr2=r+a,cc=c+b,k=rr2+","+cc;if(rr2>=0&&cc>=0&&rr2<g.n&&cc<g.n&&!seen.has(k)&&g.b[rr2][cc]==c0){seen.add(k);q.push([rr2,cc])}})}return seen}
 function choose(col){if(!g.running||g.wait||col==g.b[0][0])return;const reg=region();g.moves++;reg.forEach(k=>{const[r,c]=k.split(",").map(Number);g.b[r][c]=col;g.age[r][c]=0});
  const after=region();after.forEach(k=>{const[r,c]=k.split(",").map(Number);if(!reg.has(k))g.age[r][c]=0});g.hud();
  if(after.size==g.n*g.n){g.score+=(g.max-g.moves)*10+g.n*5;g.hud();g.wait=50;g.win=true}else if(g.moves>=g.max){g.wait=50;g.win=false}}
 g.tap=(px,py)=>{const c=Math.floor((px-g.X0)/g.S),r=Math.floor((py-g.Y0)/g.S);if(r>=0&&c>=0&&r<g.n&&c<g.n)choose(g.b[r][c])};
 g.step=()=>{g.t++;for(let r=0;r<g.n;r++)for(let c=0;c<g.n;c++)if(g.age[r][c]<99)g.age[r][c]++;if(g.wait&&--g.wait==0){if(g.win){if(g.lvl>=4){g.end(true)}else{g.lvl++;setup()}}else g.end(false)}};
 g.hud=()=>hud(`${L3({vi:"Lượt",en:"Moves",zh:"步数"})} <b>${g.moves}/${g.max}</b> · ${L3({vi:"Màn",en:"Level",zh:"关"})} <b>${g.lvl}</b>`,`${T.score} <b>${g.score}</b> · ${T.best} <b>${store.get("floodfield")}</b>`);
 g.end=win=>{if(!g.running)return;g.running=false;if(g.score>store.get("floodfield"))store.set("floodfield",g.score);g.lvl=1;g.hud();overlay(win?T.win:T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);const S=g.S;
  for(let r=0;r<g.n;r++)for(let c=0;c<g.n;c++){const a=g.age[r][c],k=a<12?.55+.45*Math.min(1,a/12):1,px=g.X0+c*S+S/2,py=g.Y0+r*S+S/2,sz=(S-2)*k;x.fillStyle=PAL[g.b[r][c]];rr(px-sz/2,py-sz/2,sz,sz,Math.min(8,S/4));x.fill()}
  const p=g.moves/g.max;x.fillStyle=C.line;rr(24,g.Y0+g.n*S+16,W-48,8,4);x.fill();x.fillStyle=p>.8?C.acc:"#34c759";rr(24,g.Y0+g.n*S+16,(W-48)*(1-p),8,4);x.fill();
  x.fillStyle=C.mute;x.font="600 13px -apple-system,sans-serif";x.textAlign="center";x.fillText(L3({vi:"Bắt đầu ở góc ↖",en:"You start at the ↖ corner",zh:"从↖角开始"}),W/2,44);
  if(g.wait&&g.win){x.fillStyle="rgba(255,255,255,.75)";x.fillRect(0,H/2-30,W,60);x.fillStyle=C.ink;x.font="800 22px -apple-system,sans-serif";x.fillText(g.lvl>=4?"🏆":L3({vi:"Qua màn! →",en:"Level clear! →",zh:"过关！→"}),W/2,H/2+8)}};
 g.key=k=>{const n="123456".indexOf(k);if(n>=0)choose(n)};g.pad=["🔴","🟠","🟡","🟢","🔵","🟣"].map((e,i)=>[e,()=>choose(i)]);return g}});
