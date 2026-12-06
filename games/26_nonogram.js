// Tranh ô số: nonogram/picture-logic puzzles (5x5 and 8x8) of Aussie icons, with fill/mark modes
EXTRA.push({id:"picross",title:{vi:"🖼️ Tranh ô số",en:"🖼️ Picture logic",zh:"🖼️ 数字绘图"},
intro:{vi:"Các con số ở đầu hàng và cột cho biết có bao nhiêu ô liền nhau cần tô. Chạm để tô, bấm ✕ để chuyển sang đánh dấu ô trống. Tô đúng hết để hiện bức tranh!",en:"Numbers by each row and column tell you the runs of filled squares. Tap to fill; press ✕ to switch to marking empty squares. Fill it right to reveal the picture!",zh:"每行每列旁的数字表示连续涂色格子的数量。点击涂色，按✕切换为标记空格。全部涂对就能显示图案！"},
make(){const g={running:false};
 const PZ=[[{vi:"Koala",en:"Koala",zh:"考拉"},["01010","11111","10101","11111","01110"]],[{vi:"Trái tim",en:"Heart",zh:"爱心"},["01010","11111","11111","01110","00100"]],[{vi:"Ngôi nhà",en:"House",zh:"房子"},["00100","01110","11111","10101","10111"]],[{vi:"Boomerang",en:"Boomerang",zh:"回旋镖"},["11000","11100","01110","00111","00011"]],
  [{vi:"Chuột túi",en:"Kangaroo",zh:"袋鼠"},["00000110","00001111","00001100","00111100","01111100","11111110","10011010","00010011"]],[{vi:"Cây bạch đàn",en:"Gum tree",zh:"桉树"},["00111100","01111110","11111111","01111110","00011000","00011000","00011000","01111110"]],[{vi:"Mặt trời",en:"Sun",zh:"太阳"},["10010010","01000100","00111000","10111010","00111000","01000100","10010010","00000000"]],[{vi:"Thuyền buồm",en:"Sailing boat",zh:"帆船"},["00010000","00011000","00011100","00011110","00010000","11111111","01111110","00111100"]]];
 g.lv=0;
 function clues(a){const r=[];let n=0;for(const v of a){if(v)n++;else if(n){r.push(n);n=0}}if(n)r.push(n);return r.length?r:[0]}
 g.reset=()=>{load(0);g.score=0};
 function load(i){g.lv=i%PZ.length;const s=PZ[g.lv][1];g.n=s.length;g.sol=s.map(r=>[...r].map(Number));g.cur=g.sol.map(r=>r.map(()=>0));g.rc=g.sol.map(clues);g.cc=g.sol[0].map((_,c)=>clues(g.sol.map(r=>r[c])));g.mark=false;g.err=0;g.win=0;
  const cw=g.n==5?44:30;g.S=cw;g.OX=W-g.n*cw-16;g.OY=H-g.n*cw-60;upd()}
 function upd(){const b=document.querySelector("#pad button");if(b)b.textContent=g.mark?"✕ ✓":"✕";if(g.pad[0])g.pad[0][0]=g.mark?"✕ ✓":"✕"}
 g.tap=(px,py)=>{if(g.win)return;const c=Math.floor((px-g.OX)/g.S),r=Math.floor((py-g.OY)/g.S);if(c<0||r<0||c>=g.n||r>=g.n)return;const v=g.cur[r][c];
  if(g.mark){g.cur[r][c]=v==2?0:v==0?2:v}else{if(v==1){g.cur[r][c]=0}else{if(!g.sol[r][c]){g.err++;g.cur[r][c]=2;g.flash=12}else g.cur[r][c]=1}}
  g.hud();if(g.sol.every((row,i)=>row.every((s,j)=>!s||g.cur[i][j]==1))){g.win=90;g.score+=Math.max(10,(g.n*g.n)-g.err*5)}};
 g.step=()=>{if(g.flash)g.flash--;if(g.win&&--g.win==0){if(g.lv==PZ.length-1)return g.end();load(g.lv+1);g.hud()}};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ✗ <b>${g.err}</b>`,`${g.lv+1}/${PZ.length} · ${T.best} <b>${store.get("picross")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("picross"))store.set("picross",g.score);g.hud();overlay(T.win,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{const {n,S,OX,OY}=g;x.fillStyle=g.flash?"#ffe9e3":C.card;x.fillRect(0,0,W,H);x.textAlign="center";x.textBaseline="middle";
  x.fillStyle=C.mute;x.font=`700 ${n==5?15:12}px -apple-system,sans-serif`;
  g.rc.forEach((cl,r)=>{const done=g.sol[r].every((s,j)=>!s||g.cur[r][j]==1);x.fillStyle=done?C.line:C.ink;x.textAlign="right";x.fillText(cl.join("  "),OX-8,OY+r*S+S/2)});
  x.textAlign="center";g.cc.forEach((cl,c)=>{const done=g.sol.every((row,i)=>!row[c]||g.cur[i][c]==1);x.fillStyle=done?C.line:C.ink;cl.forEach((v,k)=>x.fillText(v,OX+c*S+S/2,OY-10-(cl.length-1-k)*(n==5?18:15)))});
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){const v=g.cur[r][c],px=OX+c*S,py=OY+r*S;x.fillStyle=v==1?(g.win?C.acc:C.ink):C.paper;rr(px+2,py+2,S-4,S-4,n==5?9:6);x.fill();
   if(v==2){x.strokeStyle=C.mute;x.lineWidth=2;x.beginPath();x.moveTo(px+S*.3,py+S*.3);x.lineTo(px+S*.7,py+S*.7);x.moveTo(px+S*.7,py+S*.3);x.lineTo(px+S*.3,py+S*.7);x.stroke()}}
  x.strokeStyle=C.line;x.lineWidth=2;for(let k=0;k<=n;k+=5){x.beginPath();x.moveTo(OX+k*S,OY);x.lineTo(OX+k*S,OY+n*S);x.moveTo(OX,OY+k*S);x.lineTo(OX+n*S,OY+k*S);x.stroke()}
  if(g.win){x.fillStyle=C.acc;x.font="800 24px -apple-system,sans-serif";x.textAlign="center";x.fillText("✓ "+(PZ[g.lv][0][LANG]||PZ[g.lv][0].en),W/2,40)}};
 g.key=k=>{if(k=="x"||k=="m")g.toggle()};g.toggle=()=>{g.mark=!g.mark;upd()};g.padBelow=true;g.pad=[["✕",()=>g.toggle()]];return g}});
