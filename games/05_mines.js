// Dò mìn: classic minesweeper genre with own art (gum-nut "mines", flag mode button)
EXTRA.push({id:"mines",title:{vi:"💣 Dò mìn hạt bạch đàn",en:"💣 Gum-nut sweeper",zh:"💣 桉果扫雷"},
intro:{vi:"Chạm để mở ô. Số cho biết có bao nhiêu hạt nổ quanh ô đó. Bấm nút 🚩 để chuyển sang chế độ cắm cờ. Mở hết ô an toàn là thắng!",en:"Tap to open a square. Numbers show how many gum-nuts are hidden around it. Press 🚩 to switch to flag mode. Open every safe square to win!",zh:"点击翻开方块。数字表示周围藏有几颗桉果。按🚩切换插旗模式。翻开所有安全方块即获胜！"},
make(){const CO=9,RO=11,M=14,S=36,OX=(W-CO*S)/2,OY=(H-RO*S)/2;const g={running:false};
 const NC=["","#0a84ff","#30b158","#ff5a36","#5e5ce6","#b8692a","#00a6a6","#141414","#8a8780"];
 g.reset=()=>{g.c=[];for(let i=0;i<CO*RO;i++)g.c.push({m:false,o:false,f:false,n:0,a:0});g.first=true;g.flag=false;g.t0=0;g.time=0;g.done=false;g.boom=-1;upd()};
 const nb=i=>{const cx=i%CO,cy=i/CO|0,r=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const X=cx+dx,Y=cy+dy;if(X>=0&&Y>=0&&X<CO&&Y<RO)r.push(Y*CO+X)}return r};
 function lay(safe){const ban=new Set([safe,...nb(safe)]);let k=0;while(k<M){const i=Math.random()*CO*RO|0;if(ban.has(i)||g.c[i].m)continue;g.c[i].m=true;k++}g.c.forEach((c,i)=>c.n=nb(i).filter(j=>g.c[j].m).length)}
 function open(i){const st=[i];while(st.length){const j=st.pop(),c=g.c[j];if(c.o||c.f)continue;c.o=true;c.a=10;if(!c.n&&!c.m)nb(j).forEach(k=>{if(!g.c[k].o)st.push(k)})}}
 function upd(){if(g.pad[0])g.pad[0][0]=g.flag?"🚩 ✓":"🚩";const b=document.querySelector("#pad button");if(b)b.textContent=g.flag?"🚩 ✓":"🚩"}
 g.toggle=()=>{g.flag=!g.flag;upd()};
 g.tap=(px,py)=>{if(g.done)return;const i=Math.floor((px-OX)/S),j=Math.floor((py-OY)/S);if(i<0||j<0||i>=CO||j>=RO)return;const k=j*CO+i,c=g.c[k];
  if(g.flag){if(!c.o)c.f=!c.f;g.hud();return}if(c.f||c.o)return;
  if(g.first){g.first=false;lay(k);g.t0=performance.now()}
  if(c.m){c.o=true;g.boom=k;g.done=true;g.c.forEach(q=>{if(q.m)q.o=true});setTimeout(()=>g.end(false),900);return}
  open(k);g.hud();if(g.c.every(q=>q.m||q.o)){g.done=true;setTimeout(()=>g.end(true),400)}};
 g.step=()=>{if(!g.first&&!g.done)g.time=(performance.now()-g.t0)/1000|0;if(g.t%15==0)g.hud();g.t=(g.t||0)+1};
 g.hud=()=>hud(`🚩 <b>${M-g.c.filter(c=>c.f).length}</b> · ⏱ <b>${g.time}</b>`,`${T.best} <b>${store.get("mines")||"–"}</b>`);
 g.end=win=>{g.running=false;if(win){const b=store.get("mines");if(!b||g.time<b)store.set("mines",g.time)}g.hud();overlay(win?T.win:T.over,`⏱ ${g.time}s`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.textAlign="center";x.textBaseline="middle";
  g.c.forEach((c,k)=>{const px=OX+(k%CO)*S,py=OY+(k/CO|0)*S;let s=1;if(c.a>0){s=1-c.a/20;c.a--}
   x.save();x.translate(px+S/2,py+S/2);x.scale(s,s);
   if(!c.o){x.fillStyle=C.paper;x.strokeStyle=C.line;x.lineWidth=1.5;rr(-S/2+2,-S/2+2,S-4,S-4,9);x.fill();x.stroke();if(c.f){x.font="18px serif";x.fillText("🚩",0,1)}}
   else{x.fillStyle=k==g.boom?C.acc:C.card;rr(-S/2+2,-S/2+2,S-4,S-4,9);x.fill();
    if(c.m){x.fillStyle="#7a4b22";x.beginPath();x.arc(0,2,8,0,7);x.fill();x.fillStyle="#4d2e12";x.beginPath();x.arc(0,-1,4,0,7);x.fill();x.strokeStyle="#4d2e12";x.lineWidth=2;x.beginPath();x.moveTo(0,-6);x.lineTo(2,-11);x.stroke()}
    else if(c.n){x.fillStyle=NC[c.n];x.font="800 18px -apple-system,sans-serif";x.fillText(c.n,0,1)}}
   x.restore()});
  x.fillStyle=C.mute;x.font="600 13px sans-serif";x.fillText(g.flag?{vi:"Chế độ cắm cờ",en:"Flag mode",zh:"插旗模式"}[LANG]:"",W/2,OY-14)};
 g.key=k=>{if(k=="f")g.toggle()};g.pad=[["🚩",()=>g.toggle()]];g.padBelow=true;return g}});
