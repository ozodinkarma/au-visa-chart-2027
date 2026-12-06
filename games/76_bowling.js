// Bowling sân sau: ten-pin bowling with real frame scoring
EXTRA.push({id:"tenpin",title:{vi:"🎳 Bowling mười ki",en:"🎳 Ten-pin bowling",zh:"🎳 十瓶保龄球"},
intro:{vi:"Kéo ngang để chọn vị trí đứng, rồi vuốt lên để lăn bóng (vuốt chéo để lăn xiên). Hoặc chạm vào đường lăn để ném về phía đó. 10 frame, tính điểm strike và spare như thật.",en:"Drag sideways to line up, then swipe up to roll (swipe at an angle to aim). Or tap the lane to bowl towards that spot. Ten frames with real strike and spare scoring.",zh:"左右拖动选择站位，向上滑动出球（斜着滑可以瞄准）。也可以点球道朝该处投球。共10局，按真实规则计算全中和补中。"},
make(){const g={running:false},L=96,R=264,TOPY=52,BALLY=430,BR=11,PR=7;
 const pinPos=()=>{const p=[],cx=(L+R)/2;let k=0;for(let row=0;row<4;row++)for(let i=0;i<=row;i++)p.push({x:cx+(i-row/2)*30,y:150-row*26,vx:0,vy:0,down:false,gone:false,a:0,id:k++});return p};
 g.reset=()=>{g.rolls=[];g.frame=0;g.ri=0;g.pins=pinPos();g.ball={x:(L+R)/2,y:BALLY,vx:0,vy:0,on:false};g.state="aim";g.wait=0;g.t=0;g.msg="";g.pre=0;g.fs=0};
 const score=rs=>{let s=0,i=0;const fr=[];for(let f=0;f<10;f++){if(rs[i]==null)break;if(rs[i]==10){if(rs[i+1]==null||rs[i+2]==null){fr.push(null);break}s+=10+rs[i+1]+rs[i+2];i++}
  else{if(rs[i+1]==null){fr.push(null);break}if(rs[i]+rs[i+1]==10){if(rs[i+2]==null){fr.push(null);break}s+=10+rs[i+2]}else s+=rs[i]+rs[i+1];i+=2}fr.push(s)}return{total:s,fr}};
 const marks=()=>{const out=[];let i=0;const rs=g.rolls;for(let f=0;f<10;f++){const m=[];if(f<9){if(rs[i]==10){m.push("X");i++}else{if(rs[i]!=null)m.push(rs[i]?rs[i]+"":"–");if(rs[i+1]!=null)m.push(rs[i]+rs[i+1]==10?"/":(rs[i+1]?rs[i+1]+"":"–"));i+=2}}
  else{const r=rs.slice(i),f=v=>v?v+"":"–";for(let k=0;k<r.length&&k<3;k++){const v=r[k];let t;
   if(k==0)t=v==10?"X":f(v);else if(k==1)t=r[0]==10?(v==10?"X":f(v)):(r[0]+v==10?"/":f(v));else t=(r[0]==10&&r[1]!=10)?(r[1]+v==10?"/":f(v)):(v==10?"X":f(v));m.push(t)}}out.push(m)}return out};
 g.roll=(dx,spd)=>{if(g.state!="aim")return;const s=Math.max(5.5,Math.min(10,spd));g.ball.vy=-s;g.ball.vx=Math.max(-1.6,Math.min(1.6,dx))*s/6;g.ball.on=true;g.state="roll";g.pre=g.pins.filter(p=>!p.gone).length};
 g.swipe=(dx,dy)=>{g.pend=null;if(dy<-20)g.roll(dx/Math.abs(dy)*6,Math.hypot(dx,dy)/18)};
 g.drag=px=>{if(g.state=="aim")g.ball.x=Math.max(L+BR,Math.min(R-BR,px))};
 g.tap=(px,py)=>{if(g.state!="aim"||py>BALLY-40)return;g.pend={dx:(px-g.ball.x)/(BALLY-py)*6,t:8}};
 g.key=k=>{if(g.state!="aim")return;if(k=="ArrowLeft")g.drag(g.ball.x-8);if(k=="ArrowRight")g.drag(g.ball.x+8);if(k==" "||k=="ArrowUp")g.roll(0,8.5)};
 const settle=()=>{const standing=g.pins.filter(p=>!p.gone&&!p.down).length,knocked=g.pre-standing;g.rolls.push(knocked);g.pins.forEach(p=>{if(p.down)p.gone=true});
  const f=g.frame;let resetPins=false,next=false;
  if(f<9){if(g.ri==0&&knocked==10){g.msg="STRIKE!";next=true}else if(g.ri==1){if(standing==0)g.msg="SPARE!";next=true}else g.ri=1}
  else{const r=g.rolls.slice(g.fs),n=r.length;let done=false;
   if(n==1){if(r[0]==10){g.msg="STRIKE!";resetPins=true}}
   else if(n==2){if(r[0]==10){if(r[1]==10){g.msg="STRIKE!";resetPins=true}}else if(r[0]+r[1]==10){g.msg="SPARE!";resetPins=true}else done=true}
   else{done=true;if(standing==0)g.msg=knocked==10?"STRIKE!":"SPARE!"}
   g.ri=n;if(done){g.score=score(g.rolls).total;g.wait=60;g.state="over";return}}
  if(next){g.frame++;g.ri=0;resetPins=true;if(g.frame==9)g.fs=g.rolls.length}if(resetPins)g.pins=pinPos();g.ball={x:g.ball.x<L||g.ball.x>R?(L+R)/2:Math.max(L+BR,Math.min(R-BR,g.ball.x)),y:BALLY,vx:0,vy:0,on:false};
  if(g.frame>9){g.score=score(g.rolls).total;g.wait=60;g.state="over";return}g.state="aim";g.hud()};
 g.step=()=>{g.t++;if(g.pend&&--g.pend.t<=0){const d=g.pend.dx;g.pend=null;g.roll(d,8)}if(g.state=="over"){if(--g.wait<=0)g.end();return}
  const b=g.ball;if(g.state=="roll"){b.x+=b.vx;b.y+=b.vy;const gutter=b.x<L||b.x>R;if(gutter){b.vx=0;b.x=b.x<L?L-7:R+7}
   if(!gutter)for(const p of g.pins){if(p.gone||p.down)continue;const dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy);if(d<BR+PR){const sp=Math.hypot(b.vx,b.vy);p.down=true;p.vx=dx/d*sp*.9+b.vx*.3;p.vy=dy/d*sp*.9+b.vy*.3;b.vx-=dx/d*.35;b.vy*=.985}}
   if(b.y<TOPY-30){g.state="settle";g.wait=70}}
  for(const p of g.pins){if(!p.down||p.gone)continue;p.x+=p.vx;p.y+=p.vy;p.vx*=.95;p.vy*=.95;p.a+=Math.hypot(p.vx,p.vy)*.15;
   for(const q of g.pins){if(q===p||q.down||q.gone)continue;const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy),sp=Math.hypot(p.vx,p.vy);if(d<PR*2+4&&sp>.35){q.down=true;q.vx=dx/d*sp*.85+p.vx*.25;q.vy=dy/d*sp*.85+p.vy*.25;p.vx*=.7;p.vy*=.7}}}
  if(g.state=="settle"&&--g.wait<=0)settle();if(g.msg&&g.t%80==0)g.msg=""};
 g.hud=()=>hud(`Frame <b>${Math.min(10,g.frame+1)}</b>/10 · ${T.score} <b>${score(g.rolls).total}</b>`,`${T.best} <b>${store.get("tenpin")}</b>`);
 g.end=()=>{g.running=false;const s=score(g.rolls).total;if(s>store.get("tenpin"))store.set("tenpin",s);g.hud();overlay(s>=150?T.win:T.over,`${T.score}: ${s}`,T.again)};
 g.draw=()=>{x.fillStyle="#2a2f38";x.fillRect(0,0,W,H);
  const mk=marks(),sc=score(g.rolls).fr;for(let f=0;f<10;f++){const X=4+f*35.2,w=f==9?36:34;x.fillStyle=f==g.frame&&g.state!="over"?C.acc:C.card;rr(X,4,w,40,6);x.fill();
   x.fillStyle=f==g.frame&&g.state!="over"?"#fff":C.ink;x.textAlign="center";x.textBaseline="middle";x.font="700 10px system-ui";x.fillText((mk[f]||[]).join(" "),X+w/2,15);
   x.font="700 12px system-ui";if(sc[f]!=null)x.fillText(sc[f],X+w/2,33)}
  const lg=x.createLinearGradient(L,0,R,0);lg.addColorStop(0,"#d9a86a");lg.addColorStop(.5,"#ecc48e");lg.addColorStop(1,"#d9a86a");x.fillStyle=lg;x.fillRect(L,TOPY,R-L,H-TOPY);
  x.fillStyle="#1d2128";x.fillRect(L-14,TOPY,14,H-TOPY);x.fillRect(R,TOPY,14,H-TOPY);
  x.strokeStyle="rgba(120,80,30,.25)";x.lineWidth=1;for(let i=L+12;i<R;i+=12){x.beginPath();x.moveTo(i,TOPY);x.lineTo(i,H);x.stroke()}
  x.fillStyle="rgba(90,50,20,.6)";for(let i=0;i<7;i++){const ax=L+18+i*(R-L-36)/6;x.beginPath();x.moveTo(ax,330);x.lineTo(ax-5,342);x.lineTo(ax+5,342);x.fill()}
  for(const p of g.pins){if(p.gone)continue;x.save();x.translate(p.x,p.y);x.rotate(p.down?p.a+1.2:0);x.scale(1,p.down?.6:1);
   x.fillStyle="#fffdf8";x.strokeStyle="#9a8f80";x.lineWidth=1.2;x.beginPath();x.arc(0,0,PR,0,7);x.fill();x.stroke();x.strokeStyle="#d1362f";x.lineWidth=2;x.beginPath();x.arc(0,0,PR-2.5,0,7);x.stroke();x.restore()}
  const b=g.ball;if(b.y>TOPY+4){if(g.state=="aim"){x.strokeStyle="rgba(255,90,54,.5)";x.setLineDash([5,6]);x.lineWidth=2;x.beginPath();x.moveTo(b.x,b.y);x.lineTo(b.x,TOPY+70);x.stroke();x.setLineDash([])}
  x.fillStyle="#3156a8";x.beginPath();x.arc(b.x,b.y,BR,0,7);x.fill();x.fillStyle="rgba(255,255,255,.35)";x.beginPath();x.arc(b.x-3,b.y-3,3.5,0,7);x.fill();
  x.fillStyle="#13213f";for(const[a,c]of[[-2,-1],[2,-2],[0,3]]){x.beginPath();x.arc(b.x+a+Math.sin(b.y/8)*2,b.y+c,1.4,0,7);x.fill()}}
  if(g.msg){x.fillStyle=C.acc;x.font="900 30px system-ui";x.textAlign="center";x.fillText(g.msg,W/2,240+Math.sin(g.t/5)*3)}};
 g.pad=[];return g}});
