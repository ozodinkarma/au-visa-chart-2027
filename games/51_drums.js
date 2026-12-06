// Gõ trống hội làng: 3-lane rhythm tapping
EXTRA.push({id:"drums",title:{vi:"🥁 Gõ trống hội làng",en:"🥁 Festival drums",zh:"🥁 节庆鼓点"},
intro:{vi:"Chạm đúng làn khi nốt trống rơi tới vạch. Lỡ 5 nốt là hết lượt. Chuỗi liên tiếp càng dài, điểm càng cao.",en:"Tap the right lane when a drum note reaches the line. Miss 5 and it's over. Longer streaks score more.",zh:"鼓点落到线上时点对应的轨道。漏掉5个就结束。连击越长得分越高。"},
make(){const g={running:false},LN=3,LW=W/LN,HY=400,SK={vi:"Chuỗi",en:"Streak",zh:"连击"};
 g.reset=()=>{g.n=[];g.t=0;g.sp=2.2;g.score=0;g.combo=0;g.miss=0;g.fx=[];g.next=40;g.shake=0};
 g.step=()=>{g.t++;g.sp=2.2+g.t/1800;
  if(--g.next<=0){const l=Math.random()*LN|0;g.n.push({l,y:-24});if(g.t>900&&Math.random()<.18)g.n.push({l:(l+1+(Math.random()*2|0))%LN,y:-24});g.next=(Math.max(16,48-g.t/120)+Math.random()*18)|0}
  g.n.forEach(n=>n.y+=g.sp);const lost=g.n.filter(n=>n.y>HY+36);
  if(lost.length){g.miss+=lost.length;g.combo=0;g.shake=8;g.n=g.n.filter(n=>n.y<=HY+36);g.hud();if(g.miss>=5)return g.end()}
  g.fx.forEach(f=>f.a-=.05);g.fx=g.fx.filter(f=>f.a>0);if(g.shake>0)g.shake--};
 g.hit=l=>{if(!g.running)return;let b=null;g.n.forEach(n=>{if(n.l==l&&Math.abs(n.y-HY)<36&&(!b||Math.abs(n.y-HY)<Math.abs(b.y-HY)))b=n});
  if(b){const d=Math.abs(b.y-HY);g.combo++;g.score+=(d<12?3:1)*(1+Math.min(4,g.combo/10|0));g.n.splice(g.n.indexOf(b),1);g.fx.push({l,a:1,p:d<12})}else g.combo=0;g.hud()};
 g.tap=px=>g.hit(Math.max(0,Math.min(LN-1,px/LW|0)));
 g.key=k=>{const m={a:0,ArrowLeft:0,s:1,ArrowDown:1," ":1,d:2,ArrowRight:2}[k];if(m!=null)g.hit(m)};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ${SK[LANG]||SK.en} <b>${g.combo}</b> · <b style="color:var(--acc)">${"♥".repeat(Math.max(0,5-g.miss))}</b>`,`${T.best} <b>${store.get("drums")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("drums"))store.set("drums",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.save();if(g.shake)x.translate((Math.random()-.5)*g.shake,0);
  for(let i=0;i<LN;i++){x.fillStyle=i%2?C.paper:C.card;x.fillRect(i*LW,0,LW,H)}
  x.strokeStyle=C.ink;x.lineWidth=3;x.beginPath();x.moveTo(0,HY);x.lineTo(W,HY);x.stroke();
  for(let i=0;i<LN;i++){const cx=i*LW+LW/2;x.fillStyle=C.card;x.strokeStyle=C.line;x.lineWidth=3;x.beginPath();x.arc(cx,HY,28,0,7);x.fill();x.stroke();
   x.strokeStyle=C.line;x.lineWidth=1.5;x.beginPath();x.moveTo(cx-18,HY+44);x.lineTo(cx-28,HY+70);x.moveTo(cx+18,HY+44);x.lineTo(cx+28,HY+70);x.stroke()}
  g.fx.forEach(f=>{x.globalAlpha=f.a;x.strokeStyle=f.p?C.acc:C.mute;x.lineWidth=5;x.beginPath();x.arc(f.l*LW+LW/2,HY,28+(1-f.a)*24,0,7);x.stroke();x.globalAlpha=1});
  g.n.forEach(n=>{const cx=n.l*LW+LW/2,near=Math.abs(n.y-HY)<36;x.fillStyle=near?C.acc:C.ink;x.beginPath();x.arc(cx,n.y,22,0,7);x.fill();x.fillStyle=C.paper;x.beginPath();x.arc(cx,n.y,8,0,7);x.fill()});
  x.restore()};
 g.pad=[["◀",()=>g.hit(0)],["●",()=>g.hit(1)],["▶",()=>g.hit(2)]];g.padBelow=true;return g}});
