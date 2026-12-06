// Bốc que diêm: misère Nim against Roo; tap a match to select it and every match to its right, then ✔ to take them; whoever takes the last match loses
EXTRA.push({id:"matches",title:{vi:"🔥 Bốc que diêm với Roo",en:"🔥 Matchstick duel with Roo",zh:"🔥 和Roo抽火柴"},
intro:{vi:"Mỗi lượt, lấy bao nhiêu que tuỳ thích nhưng chỉ trong MỘT hàng: chạm một que để chọn nó và các que bên phải, rồi bấm ✔. Ai phải lấy que cuối cùng là thua. Roo khá khôn đấy!",en:"Each turn, take as many matches as you like but from ONE row only: tap a match to select it and those to its right, then press ✔. Whoever takes the last match loses. Roo is pretty clever!",zh:"每轮可以拿任意根火柴，但只能从同一行拿：点一根火柴选中它及右边的火柴，再按✔。拿到最后一根的人输。Roo可不笨！"},
make(){const g={running:false},tr=o=>o[LANG]||o.en,SP=34,RY=120,RH=72;
 g.wins=store.get("matchesW");
 function deal(){for(;;){const h=[0,0,0,0].map(()=>1+Math.random()*7|0);if(h.reduce((a,b)=>a^b)!=0&&h.reduce((a,b)=>a+b)>=12)return h}}
 g.reset=()=>{g.h=deal();g.turn="me";g.sel=null;g.fx=[];g.wait=0;g.res=null;g.msg=tr({vi:"Lượt của bạn",en:"Your turn",zh:"轮到你"})};
 const sx=(r,i)=>W/2-(g.h[r]-1)*SP/2+i*SP;
 function take(r,n,who){for(let i=g.h[r]-n;i<g.h[r];i++)g.fx.push({x:sx(r,i),y:RY+r*RH,t:0,who});g.h[r]-=n;g.sel=null;
  if(g.h.every(v=>!v)){g.res=who=="me"?"lose":"win";if(g.res=="win"){g.wins++;store.set("matchesW",g.wins)}g.hud();setTimeout(()=>g.end(),900);return}
  g.turn=who=="me"?"roo":"me";g.msg=g.turn=="me"?tr({vi:"Lượt của bạn",en:"Your turn",zh:"轮到你"}):tr({vi:"Roo đang nghĩ…",en:"Roo is thinking…",zh:"Roo在思考…"});if(g.turn=="roo")g.wait=50;g.hud()}
 function ai(){const h=g.h,x=h.reduce((a,b)=>a^b),big=h.filter(v=>v>1).length,nz=h.map((v,i)=>v?i:-1).filter(i=>i>=0);let r,keep;
  if(Math.random()<.18){r=nz[Math.random()*nz.length|0];keep=Math.random()*h[r]|0;return take(r,h[r]-keep,"roo")}
  if(big==0){r=nz[0];keep=0}
  else if(big==1){r=h.findIndex(v=>v>1);const ones=h.filter(v=>v==1).length;keep=ones%2?0:1}
  else if(x==0){r=nz[Math.random()*nz.length|0];keep=h[r]-1}
  else{r=h.findIndex(v=>(v^x)<v);keep=h[r]^x}
  take(r,h[r]-keep,"roo")}
 g.tap=(px,py)=>{if(g.turn!="me"||g.res)return;const r=Math.round((py-RY)/RH);if(r<0||r>3||!g.h[r])return;
  let i=Math.round((px-sx(r,0))/SP);if(i<0||i>=g.h[r]||Math.abs(py-(RY+r*RH))>34)return;
  g.sel=g.sel&&g.sel.r==r&&g.sel.i==i?null:{r,i}};
 g.ok=()=>{if(g.turn!="me"||!g.sel||g.res)return;take(g.sel.r,g.h[g.sel.r]-g.sel.i,"me")};
 g.step=()=>{g.fx.forEach(f=>f.t++);g.fx=g.fx.filter(f=>f.t<40);if(g.wait>0&&--g.wait==0)ai()};
 g.hud=()=>hud(`${tr({vi:"Còn",en:"Left",zh:"剩余"})} <b>${g.h.reduce((a,b)=>a+b)}</b>`,`${tr({vi:"Thắng",en:"Wins",zh:"胜"})} <b>${g.wins}</b>`);
 g.end=()=>{g.running=false;g.hud();overlay(g.res=="win"?T.win:tr({vi:"Bạn lấy que cuối, Roo thắng!",en:"You took the last match. Roo wins!",zh:"你拿了最后一根，Roo赢了！"}),tr({vi:"Mẹo: cố để lại cho Roo một số lẻ hàng chỉ có 1 que.",en:"Tip: try to leave Roo an odd number of single-match rows.",zh:"提示：尽量给Roo留下奇数个只有1根的行。"}),T.again)};
 function stick(cx,cy,hl,a){x.save();x.globalAlpha=a;x.translate(cx,cy);x.fillStyle=hl?"#ffd9a8":"#e9c48e";rr(-5,-22,10,48,4);x.fill();x.strokeStyle="rgba(0,0,0,.12)";x.lineWidth=1;x.stroke();
  x.fillStyle=hl?C.acc:"#c8332b";x.beginPath();x.ellipse(0,-24,7,9,0,0,7);x.fill();x.fillStyle="rgba(255,255,255,.45)";x.beginPath();x.arc(-2,-27,2.2,0,7);x.fill();x.restore()}
 g.draw=()=>{x.fillStyle=C.paper;x.fillRect(0,0,W,H);
  for(let r=0;r<4;r++){const y=RY+r*RH;x.fillStyle=C.line;rr(24,y+28,W-48,6,3);x.fill();
   for(let i=0;i<g.h[r];i++){const hl=g.sel&&g.sel.r==r&&i>=g.sel.i;stick(sx(r,i),y-(hl?8:0)+Math.sin(Date.now()/400+i+r)*(hl?2:0),hl,1)}}
  g.fx.forEach(f=>{const p=f.t/40;stick(f.x+(f.who=="me"?-1:1)*p*60,f.y-p*90,0,1-p)});
  x.fillStyle=C.ink;x.font="700 16px system-ui";x.textAlign="center";x.textBaseline="middle";x.fillText(g.msg,W/2,44);
  // Roo face
  const t=Date.now()/300,ry=H-62;x.save();x.translate(W/2,ry+Math.sin(t)*2);x.fillStyle="#c98a4b";x.beginPath();x.ellipse(-14,-22,6,14,-.3,0,7);x.ellipse(14,-22,6,14,.3,0,7);x.fill();
  x.beginPath();x.ellipse(0,0,24,20,0,0,7);x.fill();x.fillStyle="#f3dcc0";x.beginPath();x.ellipse(0,8,13,9,0,0,7);x.fill();x.fillStyle=C.ink;x.beginPath();x.arc(-8,-4,2.6,0,7);x.arc(8,-4,2.6,0,7);x.fill();x.beginPath();x.arc(0,4,3,0,7);x.fill();x.restore();
  if(g.sel){x.fillStyle=C.acc;x.font="600 13px system-ui";x.fillText(tr({vi:`Lấy ${g.h[g.sel.r]-g.sel.i} que → bấm ✔`,en:`Take ${g.h[g.sel.r]-g.sel.i} → press ✔`,zh:`拿${g.h[g.sel.r]-g.sel.i}根 → 按✔`}),W/2,70)}};
 g.key=k=>{if(k=="Enter"||k==" ")g.ok()};g.pad=[["✔",()=>g.ok()]];g.padBelow=true;return g}});
