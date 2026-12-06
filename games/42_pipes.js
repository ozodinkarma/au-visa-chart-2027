// Tưới vườn: rotate pipe tiles so water from the tank reaches every plant (a connect-the-network puzzle).
EXTRA.push({id:"pipes",title:{vi:"🚰 Nối ống tưới vườn",en:"🚰 Garden pipe puzzle",zh:"🚰 花园水管拼接"},
intro:{vi:"Chạm vào một ô để xoay ống 90°. Nối ống sao cho nước từ bồn chứa ở giữa chảy tới mọi cây con 🌱. Ống có nước sẽ đổi màu xanh. Càng ít lượt xoay càng nhiều điểm; vườn sẽ lớn dần qua 4 màn.",en:"Tap a tile to rotate its pipe 90°. Connect the pipes so water from the tank in the middle reaches every seedling 🌱. Pipes with water turn blue. Fewer turns score more; the garden grows over 4 levels.",zh:"点格子把水管旋转90°。把水管接好，让中间水箱的水流到每一株幼苗🌱。有水的管子会变蓝。转得越少分越高，花园会在4关中逐渐变大。"},
make(){const g={running:false},L3=o=>o[LANG]||o.en,DIRS=[[-1,0,1],[0,1,2],[1,0,4],[0,-1,8]],OPP={1:4,2:8,4:1,8:2};
 const rot=m=>((m<<1)|(m>>3))&15;
 function build(n){const m=[...Array(n)].map(()=>Array(n).fill(0)),sr=n>>1,sc=n>>1,seen=new Set([sr+","+sc]),st=[[sr,sc]];
  while(st.length){const[r,c]=st[st.length-1];const opts=DIRS.filter(([a,b])=>{const rr2=r+a,cc=c+b;return rr2>=0&&cc>=0&&rr2<n&&cc<n&&!seen.has(rr2+","+cc)});
   if(!opts.length||(m[r][c]&&[1,2,4,8].filter(b=>m[r][c]&b).length>=3)){st.pop();continue}const[a,b,bit]=opts[Math.random()*opts.length|0];m[r][c]|=bit;m[r+a][c+b]|=OPP[bit];seen.add((r+a)+","+(c+b));st.push([r+a,c+b])}
  if(seen.size<n*n)return build(n);return {m,sr,sc}}
 function setup(){const n=[4,5,6,7][g.lvl-1];g.n=n;g.S=Math.floor(320/n);g.X0=(W-g.S*n)/2;g.Y0=(H-g.S*n)/2+14;const b=build(n);g.sol=b.m;g.sr=b.sr;g.sc=b.sc;
  g.m=b.m.map(row=>row.map(v=>{let k=Math.random()*4|0,w=v;while(k--)w=rot(w);return w}));g.ang=[...Array(n)].map(()=>Array(n).fill(0));g.turns=0;g.wait=0;flow()}
 function flow(){const n=g.n,on=[...Array(n)].map(()=>Array(n).fill(false)),q=[[g.sr,g.sc]];on[g.sr][g.sc]=true;
  while(q.length){const[r,c]=q.pop();DIRS.forEach(([a,b,bit])=>{const rr2=r+a,cc=c+b;if(rr2<0||cc<0||rr2>=n||cc>=n||on[rr2][cc])return;if((g.m[r][c]&bit)&&(g.m[rr2][cc]&OPP[bit])){on[rr2][cc]=true;q.push([rr2,cc])}})}g.on=on;return on.flat().every(Boolean)}
 g.reset=()=>{g.lvl=1;g.score=0;g.t=0;setup()};
 g.tap=(px,py)=>{if(g.wait)return;const c=Math.floor((px-g.X0)/g.S),r=Math.floor((py-g.Y0)/g.S);if(r<0||c<0||r>=g.n||c>=g.n)return;
  g.m[r][c]=rot(g.m[r][c]);g.ang[r][c]-=Math.PI/2;g.turns++;g.hud();if(flow()){const par=g.n*g.n;g.score+=Math.max(10,par*4-g.turns*2);g.wait=70;g.hud()}};
 g.step=()=>{g.t++;for(let r=0;r<g.n;r++)for(let c=0;c<g.n;c++)g.ang[r][c]*=.72;if(g.wait&&--g.wait==0){if(g.lvl>=4)g.end(true);else{g.lvl++;setup();g.hud()}}};
 g.hud=()=>hud(`${L3({vi:"Màn",en:"Level",zh:"关"})} <b>${g.lvl}/4</b> · ${L3({vi:"Lượt xoay",en:"Turns",zh:"旋转"})} <b>${g.turns}</b>`,`${T.score} <b>${g.score}</b> · ${T.best} <b>${store.get("pipes")}</b>`);
 g.end=win=>{if(!g.running)return;g.running=false;if(g.score>store.get("pipes"))store.set("pipes",g.score);g.hud();overlay(win?T.win:T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle="#eef3e6";x.fillRect(0,0,W,H);const S=g.S,n=g.n;x.fillStyle="#6b8f4e";x.font="700 14px -apple-system,sans-serif";x.textAlign="center";x.textBaseline="middle";
  x.fillText(g.wait?L3({vi:"Cả vườn đã có nước! 💧",en:"The whole garden is watered! 💧",zh:"整个花园都浇到水了！💧"}):L3({vi:"Chạm để xoay ống",en:"Tap to rotate pipes",zh:"点击旋转水管"}),W/2,g.Y0-26);
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){const px=g.X0+c*S,py=g.Y0+r*S,cx=px+S/2,cy=py+S/2,m=g.m[r][c],wet=g.on[r][c],ends=[1,2,4,8].filter(b=>m&b).length;
   x.fillStyle=(r+c)%2?"#dfe9cf":"#e7efd9";rr(px+1,py+1,S-2,S-2,8);x.fill();
   x.save();x.translate(cx,cy);x.rotate(g.ang[r][c]);const lw=S*.26;x.lineCap="round";
   [[1,0,-1],[2,1,0],[4,0,1],[8,-1,0]].forEach(([bit,dx,dy])=>{if(m&bit){x.strokeStyle="#9a8f80";x.lineWidth=lw+4;x.beginPath();x.moveTo(0,0);x.lineTo(dx*S/2,dy*S/2);x.stroke()}});
   [[1,0,-1],[2,1,0],[4,0,1],[8,-1,0]].forEach(([bit,dx,dy])=>{if(m&bit){x.strokeStyle=wet?"#3aa0e8":"#d8d1c4";x.lineWidth=lw;x.beginPath();x.moveTo(0,0);x.lineTo(dx*S/2,dy*S/2);x.stroke()}});
   x.restore();
   if(r==g.sr&&c==g.sc){x.fillStyle="#3aa0e8";rr(cx-S*.3,cy-S*.3,S*.6,S*.6,S*.15);x.fill();x.fillStyle="#fff";x.font=`${S*.34}px serif`;x.fillText("💧",cx,cy+2)}
   else if(ends==1){x.fillStyle=wet?"#7bc96f":"#c9bfa9";x.beginPath();x.arc(cx,cy,S*.2,0,7);x.fill();x.font=`${S*.32}px serif`;x.fillText(wet?"🌿":"🌱",cx,cy+1)}
   else if(wet&&g.t%60<30&&ends>0){x.fillStyle="rgba(255,255,255,.6)";x.beginPath();x.arc(cx,cy,2.5,0,7);x.fill()}}};
 g.key=()=>{};g.pad=[];return g}});
