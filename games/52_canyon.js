// Bay qua hẻm núi: hold-to-climb cave flyer
EXTRA.push({id:"canyon",title:{vi:"🛩️ Kiki bay qua hẻm núi",en:"🛩️ Kiki's canyon glide",zh:"🛩️ 琪琪飞越峡谷"},
intro:{vi:"Giữ nút ▲ (hoặc phím Space, hay chạm màn hình liên tục) để Kiki bay lên, thả ra để hạ xuống. Đừng chạm vách đá đỏ.",en:"Hold ▲ (or Space, or keep tapping the screen) to climb, let go to sink. Don't touch the red canyon walls.",zh:"按住▲（或空格，或连续点屏幕）让琪琪上升，松开下降。别碰红色崖壁。"},
make(){const g={running:false},SW=8,N=Math.ceil(W/SW)+3,PX=90,M={vi:"m",en:"m",zh:"米"};
 g.reset=()=>{g.y=H/2;g.v=0;g.d=0;g.t=0;g.boost=0;g.score=0;g.c=[];for(let i=0;i<N;i++)g.c.push({m:H/2,g:320});g.trail=[];g.hold={u:false}};
 g.seg=()=>{const L=g.c[g.c.length-1],gap=Math.max(140,320-g.t/10);let m=L.m+(Math.random()-.5)*28;m=Math.max(gap/2+16,Math.min(H-gap/2-16,m));g.c.push({m,g:gap})};
 g.step=()=>{g.t++;const up=keys[" "]||keys.ArrowUp||keys.w||g.hold.u||g.boost>0;if(g.boost>0)g.boost--;
  g.v+=up?-.36:.3;g.v=Math.max(-5,Math.min(5,g.v));g.y+=g.v;g.d+=2.6+g.t/2400;
  while(g.d>=SW){g.d-=SW;g.c.shift();g.seg();g.score++;if(g.score%5==0)g.hud()}
  g.trail.push(g.y);if(g.trail.length>16)g.trail.shift();
  const s=g.c[Math.floor((PX+g.d)/SW)];if(g.y-7<s.m-s.g/2||g.y+7>s.m+s.g/2)g.end()};
 g.tap=()=>{g.boost=12};g.key=()=>{};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> ${M[LANG]||"m"}`,`${T.best} <b>${store.get("canyon")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("canyon"))store.set("canyon",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle="#c8553d";
  x.beginPath();x.moveTo(0,0);g.c.forEach((s,i)=>x.lineTo(i*SW-g.d,s.m-s.g/2));x.lineTo(W+SW*2,0);x.fill();
  x.beginPath();x.moveTo(0,H);g.c.forEach((s,i)=>x.lineTo(i*SW-g.d,s.m+s.g/2));x.lineTo(W+SW*2,H);x.fill();
  x.strokeStyle=C.ink;x.lineWidth=2;[-1,1].forEach(sg=>{x.beginPath();g.c.forEach((s,i)=>x.lineTo(i*SW-g.d,s.m+sg*s.g/2));x.stroke()});
  x.strokeStyle=C.acc;x.globalAlpha=.35;x.lineWidth=3;x.beginPath();g.trail.forEach((y,i)=>x.lineTo(PX-(g.trail.length-i)*4,y));x.stroke();x.globalAlpha=1;
  x.save();x.translate(PX,g.y);x.rotate(g.v/10);x.fillStyle="#fff";x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.ellipse(0,0,13,9,0,0,7);x.fill();x.stroke();
  x.fillStyle="#ffd60a";x.beginPath();x.moveTo(-4,-8);x.lineTo(-10,-18);x.lineTo(2,-9);x.fill();
  x.fillStyle=C.ink;x.beginPath();x.arc(6,-2,1.8,0,7);x.fill();x.fillStyle="#555";x.beginPath();x.moveTo(12,0);x.lineTo(18,3);x.lineTo(11,5);x.fill();
  x.fillStyle="#fff";x.beginPath();x.ellipse(-3,2,8,4,(g.t%20<10?.5:-.3),0,7);x.fill();x.stroke();x.restore()};
 g.pad=[["▲",null,"u"]];g.padBelow=true;return g}});
