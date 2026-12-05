// Phá tường: paddle-and-ball brick breaker genre, own art
EXTRA.push({id:"breakout",title:{vi:"🏏 Phá tường",en:"🏏 Brick buster",zh:"🏏 打砖块"},
intro:{vi:"Kéo ngón tay (hoặc ◀ ▶) để di chuyển thanh chắn, giữ bóng không rơi và phá hết gạch.",en:"Drag your finger (or ◀ ▶) to move the paddle, keep the ball up and clear every brick.",zh:"拖动手指（或◀ ▶）移动挡板，接住球并打碎所有砖块。"},
make(){const g={running:false},PW=74,R=7;const CL=["#ff5a36","#ff9f0a","#ffcb45","#30b158","#0a84ff","#bf5af2"];
 g.reset=()=>{g.px=W/2;g.lives=3;g.score=0;g.level=1;build();serve()};
 function build(){g.br=[];const cols=8,bw=(W-20)/cols;for(let j=0;j<5+Math.min(3,g.level-1);j++)for(let i=0;i<cols;i++)g.br.push({x:10+i*bw,y:60+j*20,w:bw-4,h:16,c:CL[j%6],hp:j<g.level-1?2:1})}
 function serve(){g.bx=g.px;g.by=H-114;const a=-Math.PI/2+(Math.random()-.5)*.8,sp=4.2+g.level*.4;g.vx=Math.cos(a)*sp;g.vy=Math.sin(a)*sp;g.wait=40}
 g.hold={l:false,r:false};
 g.step=()=>{if(keys.ArrowLeft||g.hold.l)g.px-=7;if(keys.ArrowRight||g.hold.r)g.px+=7;g.px=Math.max(PW/2,Math.min(W-PW/2,g.px));
  if(g.wait>0){g.wait--;g.bx=g.px;return}
  g.bx+=g.vx;g.by+=g.vy;if(g.bx<R||g.bx>W-R)g.vx*=-1;if(g.by<R)g.vy=Math.abs(g.vy);
  if(g.by>H-100-R&&g.by<H-90&&Math.abs(g.bx-g.px)<PW/2+R&&g.vy>0){const f=(g.bx-g.px)/(PW/2),sp=Math.hypot(g.vx,g.vy);g.vx=sp*Math.sin(f*1.05);g.vy=-sp*Math.cos(f*1.05)}
  for(const b of g.br){if(b.hp>0&&g.bx>b.x-R&&g.bx<b.x+b.w+R&&g.by>b.y-R&&g.by<b.y+b.h+R){b.hp--;g.score+=10;const ox=Math.min(g.bx-b.x+R,b.x+b.w+R-g.bx),oy=Math.min(g.by-b.y+R,b.y+b.h+R-g.by);ox<oy?g.vx*=-1:g.vy*=-1;g.hud();break}}
  if(g.br.every(b=>b.hp<=0)){g.level++;build();serve();g.hud()}
  if(g.by>H+10){g.lives--;g.hud();if(g.lives<=0)return g.end();serve()}};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ${T.lives} <b>${"♥".repeat(Math.max(0,g.lives))}</b>`,`${T.best} <b>${store.get("breakout")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("breakout"))store.set("breakout",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);
  for(const b of g.br)if(b.hp>0){x.fillStyle=b.c;x.globalAlpha=b.hp>1?1:.85;rr(b.x,b.y,b.w,b.h,5);x.fill();x.fillStyle="rgba(255,255,255,.35)";rr(b.x+3,b.y+3,b.w-6,4,2);x.fill();x.globalAlpha=1}
  x.fillStyle=C.ink;rr(g.px-PW/2,H-100,PW,10,5);x.fill();x.fillStyle=C.acc;x.beginPath();x.arc(g.bx,g.by,R,0,7);x.fill()};
 g.drag=px=>{g.px=px};g.pad=[["◀",null,"l"],["▶",null,"r"]];return g}});
