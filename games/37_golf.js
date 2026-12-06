// Đồi bài: golf-solitaire style patience (7 columns, play one rank up or down onto the pile), own art
EXTRA.push({id:"golf",title:{vi:"🃏 Đồi bài",en:"🃏 Card hills",zh:"🃏 纸牌山丘"},
intro:{vi:"Chạm lá bài trên cùng của một cột nếu nó lớn hơn hoặc nhỏ hơn đúng 1 so với lá ở chồng dưới (K và A nối vòng). Hết nước thì chạm chồng úp để rút. Dọn sạch 35 lá là thắng!",en:"Tap the top card of a column if it is one higher or lower than the pile card (K and A wrap). Stuck? Tap the face-down stock to draw. Clear all 35 cards to win!",zh:"若某列最上面的牌比底下牌堆的牌大1或小1（K与A相连），点它即可移过去。无牌可走时点背面牌堆抽牌。清空35张牌即获胜！"},
make(){const g={running:false},CW=44,CH=62,GAP=(W-7*CW)/8,TOP=24,OVL=22,PY=H-CH-28,SX=W/2+16,WX=W/2-CW-16;
 const R=["A","2","3","4","5","6","7","8","9","10","J","Q","K"],SU=["♠","♥","♦","♣"];
 g.reset=()=>{let d=[];for(let s=0;s<4;s++)for(let r=0;r<13;r++)d.push({r,s});for(let i=d.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}
  g.cols=[];for(let c=0;c<7;c++)g.cols.push(d.splice(0,5));g.waste=[d.pop()];g.stock=d;g.score=0;g.streak=0;g.fly=null;g.shake=0};
 const cx=c=>GAP+c*(CW+GAP),cy=i=>TOP+i*OVL;
 const ok=c=>{const t=g.waste[g.waste.length-1],d=Math.abs(c.r-t.r);return d==1||d==12};
 function movesLeft(){return g.cols.some(col=>col.length&&ok(col[col.length-1]))}
 function card(px,py,c,hi){x.save();x.shadowColor="rgba(0,0,0,.12)";x.shadowBlur=4;x.shadowOffsetY=2;x.fillStyle="#fffdf8";rr(px,py,CW,CH,8);x.fill();x.restore();
  x.strokeStyle=hi?C.acc:C.line;x.lineWidth=hi?2.5:1;rr(px,py,CW,CH,8);x.stroke();
  const red=c.s==1||c.s==2;x.fillStyle=red?"#d93a2b":"#1d1d1f";x.textAlign="left";x.textBaseline="top";x.font="700 14px -apple-system,sans-serif";x.fillText(R[c.r],px+5,py+4);
  x.font="13px sans-serif";x.fillText(SU[c.s],px+5,py+20);x.textAlign="center";x.textBaseline="middle";x.font="24px sans-serif";x.fillText(SU[c.s],px+CW/2+5,py+CH/2+8)}
 function back(px,py){x.fillStyle=C.acc;rr(px,py,CW,CH,8);x.fill();x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=1.5;rr(px+5,py+5,CW-10,CH-10,5);x.stroke();
  x.fillStyle="#fff";x.font="18px sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("🦘",px+CW/2,py+CH/2)}
 g.tap=(px,py)=>{if(g.fly)return;
  if(px>SX&&px<SX+CW&&py>PY&&py<PY+CH){if(g.stock.length){g.fly={c:g.stock.pop(),x0:SX,y0:PY,t:0};g.streak=0}return}
  for(let c=0;c<7;c++){const col=g.cols[c];if(!col.length)continue;const i=col.length-1,X=cx(c),Y=cy(i);
   if(px>X&&px<X+CW&&py>Y&&py<Y+CH){if(ok(col[i])){g.fly={c:col.pop(),x0:X,y0:Y,t:0};g.streak++;g.score+=10*g.streak}else g.shake=12;return}}};
 g.step=()=>{if(g.shake>0)g.shake--;if(g.fly){g.fly.t+=.12;if(g.fly.t>=1){g.waste.push(g.fly.c);g.fly=null;g.hud();
  const left=g.cols.reduce((a,c)=>a+c.length,0);if(!left){g.score+=50*(g.stock.length+1);g.end(true)}else if(!g.stock.length&&!movesLeft())g.end(false)}}};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ${{vi:"Chuỗi",en:"Streak",zh:"连击"}[LANG]} <b>${g.streak}</b>`,`${T.best} <b>${store.get("golf")}</b>`);
 g.end=win=>{g.running=false;if(g.score>store.get("golf"))store.set("golf",g.score);g.hud();overlay(win?T.win:T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);
  for(let c=0;c<7;c++){x.strokeStyle=C.line;x.setLineDash([4,4]);rr(cx(c),TOP,CW,CH,8);x.stroke();x.setLineDash([]);
   g.cols[c].forEach((cd,i)=>{const top=i==g.cols[c].length-1;const sh=top&&g.shake&&!ok(cd)?Math.sin(g.shake)*3:0;card(cx(c)+sh,cy(i),cd,top&&ok(cd)&&!g.fly)})}
  x.fillStyle=C.paper;rr(12,PY-14,W-24,CH+28,18);x.fill();
  const t=g.waste[g.waste.length-1];if(t)card(WX,PY,t,false);
  if(g.stock.length){for(let k=Math.min(3,g.stock.length)-1;k>=0;k--)back(SX+k*3,PY-k*2)}else{x.strokeStyle=C.line;rr(SX,PY,CW,CH,8);x.stroke()}
  x.fillStyle=C.mute;x.font="600 12px -apple-system,sans-serif";x.textAlign="center";x.textBaseline="alphabetic";x.fillText(g.stock.length,SX+CW/2,PY+CH+18);
  if(g.fly){const e=1-Math.pow(1-g.fly.t,3);card(g.fly.x0+(WX-g.fly.x0)*e,g.fly.y0+(PY-g.fly.y0)*e,g.fly.c,false)}};
 g.key=k=>{if(k==" "||k=="Enter")g.tap(SX+2,PY+2)};
 g.pad=[];return g}});
