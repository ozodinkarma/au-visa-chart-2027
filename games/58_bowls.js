// Bowls trên cỏ: lawn bowls vs Kiki, curved bowls, closest to the jack scores
EXTRA.push({id:"bowls",title:{vi:"🟤 Bowls trên cỏ",en:"🟤 Lawn bowls",zh:"🟤 草地滚球"},
intro:{vi:"Lăn bi gần bi chủ (jack) màu trắng hơn Kiki. Chạm lần 1 chốt hướng, chạm lần 2 chốt lực. Bi lệch dần sang phải khi chậm lại, nên hãy ngắm hơi lệch trái. 4 lượt, mỗi bên 3 bi.",en:"Roll your bowls closer to the white jack than Kiki. First tap locks direction, second tap locks power. Bowls curve right as they slow, so aim a little left. 4 ends, 3 bowls each.",zh:"把球滚得比琪琪更靠近白色目标球。第一次点击锁定方向，第二次锁定力度。球变慢时会向右弯，所以瞄偏左一点。共4局，每方3个球。"},
make(){const g={running:false},BR=11,JR=6,SX=W/2,SY=440,F=.985,BIAS=.003,EN={vi:"Lượt",en:"End",zh:"局"},YO={vi:"Bạn",en:"You",zh:"你"},KI={vi:"Kiki",en:"Kiki",zh:"琪琪"},LO={vi:"Kiki thắng!",en:"Kiki wins!",zh:"琪琪赢了！"},t=o=>o[LANG]||o.en;
 g.reset=()=>{g.end_=0;g.sc=[0,0];g.newEnd()};
 g.newEnd=()=>{g.end_++;g.jack={x:SX+(Math.random()-.5)*80,y:110+Math.random()*90,vx:0,vy:0,r:JR};g.b=[];g.turn=(g.end_+1)%2;g.left=[3,3];g.st="aim";g.ph=0;g.msg=0;g.ai=0;g.hud()};
 g.sim=(a,p)=>{let o={x:SX,y:SY,vx:Math.sin(a)*p,vy:-Math.cos(a)*p};for(let i=0;i<1200;i++){o.x+=o.vx;o.y+=o.vy;const s=Math.hypot(o.vx,o.vy);o.vx+=BIAS*s*(1-s/7);o.vx*=F;o.vy*=F;if(s<.06)break}return o};
 g.roll=(a,p)=>{g.b.push({x:SX,y:SY,vx:Math.sin(a)*p,vy:-Math.cos(a)*p,r:BR,o:g.turn});g.left[g.turn]--;g.st="roll"};
 g.press=()=>{if(!g.running||g.turn!=0)return;if(g.st=="aim"){g.a=Math.sin(g.ph)*.35;g.st="pow";g.ph=-Math.PI/2}else if(g.st=="pow"){g.roll(g.a,2.5+(Math.sin(g.ph)+1)/2*4)}};
 g.tap=()=>g.press();g.key=k=>{if(k==" "||k=="Enter")g.press()};
 g.all=()=>[g.jack,...g.b];
 g.step=()=>{if(g.msg){if(--g.msg==0){if(g.end_>=4)return g.end();g.newEnd()}return}
  if(g.st=="aim"||g.st=="pow"){g.ph+=g.st=="aim"?.04:.06;if(g.turn==1){if(!g.ai)g.ai=40;else if(--g.ai==0){let best=null,bd=1e9;for(let a=-.35;a<=.35;a+=.01)for(let p=2.5;p<=6.5;p+=.05){const o=g.sim(a,p),d=Math.hypot(o.x-g.jack.x,o.y-g.jack.y);if(d<bd){bd=d;best=[a,p]}}
    g.roll(best[0]+(Math.random()-.5)*.03,best[1]*(1+(Math.random()-.5)*.05))}}return}
  if(g.st=="roll"){const A=g.all();let moving=false;A.forEach(o=>{const s=Math.hypot(o.vx,o.vy);if(s<.06){o.vx=o.vy=0;return}moving=true;o.x+=o.vx;o.y+=o.vy;if(o.r==BR)o.vx+=BIAS*s*(1-s/7);o.vx*=F;o.vy*=F});
   for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const p=A[i],q=A[j],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy),m=p.r+q.r;if(d>0&&d<m){const nx=dx/d,ny=dy/d,mp=p.r*p.r,mq=q.r*q.r,rv=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny;
    if(rv<0){const J=-1.8*rv/(1/mp+1/mq);p.vx-=J/mp*nx;p.vy-=J/mp*ny;q.vx+=J/mq*nx;q.vy+=J/mq*ny}const ov=(m-d)/2;p.x-=nx*ov;p.y-=ny*ov;q.x+=nx*ov;q.y+=ny*ov}}
   g.b=g.b.filter(o=>o.x>20&&o.x<W-20&&o.y>20);if(g.jack.x<20||g.jack.x>W-20||g.jack.y<20){g.jack.x=SX;g.jack.y=150;g.jack.vx=g.jack.vy=0}
   if(!moving){if(g.left[0]+g.left[1]==0)return g.score();g.turn=g.left[1-g.turn]?1-g.turn:g.turn;g.st="aim";g.ph=0;g.hud()}}};
 g.score=()=>{const d=g.b.map(o=>({o:o.o,d:Math.hypot(o.x-g.jack.x,o.y-g.jack.y)})).sort((a,b)=>a.d-b.d);let w=-1,n=0;if(d.length){w=d[0].o;for(const e of d){if(e.o!=w)break;n++}g.sc[w]+=n}
  g.last=w<0?"–":`${w?t(KI):t(YO)} +${n}`;g.msg=110;g.hud()};
 g.hud=()=>hud(`${t(EN)} <b>${Math.min(g.end_,4)}/4</b> · ${t(YO)} <b>${g.sc[0]}</b> · ${t(KI)} <b>${g.sc[1]}</b>`,`🏆 <b>${store.get("bowls")}</b>`);
 g.end=()=>{g.running=false;const win=g.sc[0]>g.sc[1];if(win)store.set("bowls",store.get("bowls")+1);g.hud();overlay(win?T.win:g.sc[0]==g.sc[1]?"🤝":t(LO),`${t(YO)} ${g.sc[0]} · ${t(KI)} ${g.sc[1]}`,T.again)};
 g.draw=()=>{x.fillStyle="#5fae5a";x.fillRect(0,0,W,H);x.fillStyle="rgba(255,255,255,.08)";for(let k=0;k<W;k+=40)x.fillRect(k,0,20,H);
  x.strokeStyle="#fff";x.lineWidth=2;x.strokeRect(20,20,W-40,H-30);x.fillStyle="#e8e2d0";rr(SX-30,SY-8,60,16,4);x.fill();
  const J=g.jack;x.fillStyle="#fff";x.strokeStyle=C.ink;x.lineWidth=1.5;x.beginPath();x.arc(J.x,J.y,JR,0,7);x.fill();x.stroke();
  g.b.forEach(o=>{x.fillStyle=o.o?"#ffd60a":"#3a3a3c";x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.arc(o.x,o.y,BR,0,7);x.fill();x.stroke();x.strokeStyle=o.o?"#b8860b":"#8e8e93";x.beginPath();x.arc(o.x,o.y,5,0,7);x.stroke()});
  if(g.st=="aim"||g.st=="pow"){const a=g.st=="aim"?Math.sin(g.ph)*.35:g.a;if(g.turn==0||g.st=="aim"){x.setLineDash([5,7]);x.strokeStyle=g.turn?"rgba(255,214,10,.8)":"#fff";x.lineWidth=2;x.beginPath();x.moveTo(SX,SY);x.lineTo(SX+Math.sin(a)*170,SY-Math.cos(a)*170);x.stroke();x.setLineDash([])}
   if(g.st=="pow"){const p=(Math.sin(g.ph)+1)/2;x.fillStyle="rgba(0,0,0,.25)";rr(W-34,250,16,170,8);x.fill();x.fillStyle=C.acc;rr(W-34,250+170*(1-p),16,170*p,8);x.fill()}
   x.fillStyle=g.turn?"#ffd60a":"#3a3a3c";x.strokeStyle=C.ink;x.beginPath();x.arc(SX,SY,BR,0,7);x.fill();x.stroke()}
  x.font="700 13px system-ui";x.textAlign="left";x.fillStyle="#fff";x.fillText(`${t(YO)} ${"●".repeat(g.left[0])}`,26,H-14);x.textAlign="right";x.fillText(`${"●".repeat(g.left[1])} ${t(KI)}`,W-26,H-14);
  if(g.msg){x.fillStyle="rgba(0,0,0,.55)";rr(W/2-90,H/2-30,180,60,14);x.fill();x.fillStyle="#fff";x.font="700 20px system-ui";x.textAlign="center";x.fillText(g.last,W/2,H/2+7)}};
 g.pad=[["🟤",()=>g.press()]];g.padBelow=true;return g}});
