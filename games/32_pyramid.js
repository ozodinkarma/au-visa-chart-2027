// Kim tự tháp bài: pyramid patience, pair cards that add up to 13
EXTRA.push({id:"pyramid",title:{vi:"🔺 Xếp bài kim tự tháp",en:"🔺 Pyramid patience",zh:"🔺 金字塔接龙"},
intro:{vi:"Chọn hai lá bài lộ ra có tổng bằng 13 để bỏ đi (J=11, Q=12, K=13 tự bỏ một mình, A=1). Lá bài lộ ra khi hai lá bên dưới đã bỏ. Chạm chồng bài úp để rút thêm (được lật lại 2 lần). Dọn sạch kim tự tháp là thắng!",en:"Pick two uncovered cards that add up to 13 to remove them (J=11, Q=12, A=1; a King goes on its own). A card is free once both cards below it are gone. Tap the stock to draw (2 redeals). Clear the pyramid to win!",zh:"选出两张未被压住、点数和为13的牌移除（J=11，Q=12，A=1；K可单独移除）。下方两张牌都移走后，这张牌才可用。点击牌堆抽牌（可重洗2次）。清空金字塔即获胜！"},
make(){const g={running:false},CW=44,CH=60,DY=32,TOPY=18,SU=["♠","♥","♦","♣"],RK=["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
 const cx=(r,c)=>W/2-(r+1)*24+c*48+2,cy=r=>TOPY+r*DY,STX=56,STY=330,WAX=118;
 g.reset=()=>{const d=[];for(let s=0;s<4;s++)for(let v=1;v<=13;v++)d.push({v,s});d.sort(()=>Math.random()-.5);
  g.p=[];let k=0;for(let r=0;r<7;r++){g.p.push([]);for(let c=0;c<=r;c++)g.p[r].push(d[k++])}g.stock=d.slice(28);g.waste=[];g.sel=null;g.re=2;g.score=0;g.anim=[];g.msg=0};
 const free=(r,c)=>g.p[r][c]&&(r==6||(!g.p[r+1][c]&&!g.p[r+1][c+1]));
 const valOf=s=>s.w?g.waste[g.waste.length-1].v:g.p[s.r][s.c].v;
 const take=s=>{let cd;if(s.w)cd=g.waste.pop();else{cd=g.p[s.r][s.c];g.p[s.r][s.c]=null}const px=s.w?WAX:cx(s.r,s.c),py=s.w?STY:cy(s.r);g.anim.push({cd,x:px,y:py,t:0});g.score++};
 const moves=()=>{const f=[];for(let r=0;r<7;r++)for(let c=0;c<=r;c++)if(free(r,c))f.push(g.p[r][c].v);if(g.waste.length)f.push(g.waste[g.waste.length-1].v);
  if(f.includes(13))return true;for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++)if(f[i]+f[j]==13)return true;return false};
 g.check=()=>{if(g.p.every(row=>row.every(c=>!c))){g.score+=20;return g.end(true)}if(!g.stock.length&&!g.re&&!moves())g.end(false)};
 g.pickS=s=>{const v=valOf(s);if(v==13){take(s);g.sel=null;g.hud();return g.check()}
  if(!g.sel){g.sel=s;return}const a=g.sel;if(a.w==s.w&&a.r==s.r&&a.c==s.c){g.sel=null;return}
  if(valOf(a)+v==13){if(!a.w&&!s.w&&a.r<s.r){take(s);take(a)}else{take(a);take(s)}g.sel=null;g.hud();g.check()}else g.sel=s};
 g.tap=(px,py)=>{for(let r=6;r>=0;r--)for(let c=0;c<=r;c++){if(!g.p[r][c])continue;const X=cx(r,c),Y=cy(r);if(px>=X&&px<=X+CW&&py>=Y&&py<=Y+CH){if(free(r,c))g.pickS({r,c});else g.msg=30;return}}
  if(py>=STY&&py<=STY+CH){if(px>=STX&&px<=STX+CW){g.sel=null;if(g.stock.length)g.waste.push(g.stock.pop());else if(g.re>0){g.re--;g.stock=g.waste.reverse();g.waste=[]}g.hud();g.check()}
   else if(px>=WAX&&px<=WAX+CW&&g.waste.length)g.pickS({w:1})}};
 g.step=()=>{g.anim.forEach(a=>{a.t++;a.y-=a.t*.6;a.x+=(W-30-a.x)*.08});g.anim=g.anim.filter(a=>a.t<26);if(g.msg>0)g.msg--};
 g.hud=()=>hud(`${{vi:"Đã bỏ",en:"Cleared",zh:"已移除"}[LANG]||"Cleared"} <b>${g.score}</b>`,`${T.best} <b>${store.get("pyramid")}</b>`);
 g.end=win=>{g.running=false;if(g.score>store.get("pyramid"))store.set("pyramid",g.score);g.hud();overlay(win?T.win:T.over,`${{vi:"Đã bỏ",en:"Cleared",zh:"已移除"}[LANG]||"Cleared"}: ${g.score}`,T.again)};
 const card=(cd,X,Y,st)=>{x.save();if(st=="sel"){Y-=6;x.shadowColor="rgba(255,90,54,.5)";x.shadowBlur=10}x.fillStyle="#fff";x.strokeStyle=st=="sel"?C.acc:st=="dim"?C.line:"#cfcac0";x.lineWidth=st=="sel"?2.5:1.2;rr(X,Y,CW,CH,7);x.fill();x.stroke();x.restore();
  const red=cd.s==1||cd.s==2;x.fillStyle=st=="dim"?"#b9b4aa":(red?"#d6362a":"#141414");x.textAlign="left";x.textBaseline="top";x.font="700 13px -apple-system,sans-serif";x.fillText(RK[cd.v-1],X+4,Y+3);x.font="12px serif";x.fillText(SU[cd.s],X+4,Y+17);
  x.textAlign="center";x.textBaseline="middle";x.font="22px serif";x.fillText(SU[cd.s],X+CW/2+4,Y+CH-16)};
 const back=(X,Y)=>{x.fillStyle=C.ink;rr(X,Y,CW,CH,7);x.fill();x.strokeStyle=C.acc;x.lineWidth=2;rr(X+5,Y+5,CW-10,CH-10,5);x.stroke();x.fillStyle=C.acc;x.beginPath();x.moveTo(X+CW/2,Y+20);x.lineTo(X+CW/2+8,Y+CH/2);x.lineTo(X+CW/2,Y+CH-20);x.lineTo(X+CW/2-8,Y+CH/2);x.fill()};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle=C.paper;rr(10,STY-12,W-20,CH+24,16);x.fill();
  for(let r=0;r<7;r++)for(let c=0;c<=r;c++){const cd=g.p[r][c];if(!cd)continue;const s=g.sel&&!g.sel.w&&g.sel.r==r&&g.sel.c==c;card(cd,cx(r,c),cy(r),s?"sel":free(r,c)?"":"dim")}
  if(g.stock.length)back(STX,STY);else{x.strokeStyle=C.line;x.lineWidth=2;x.setLineDash([4,4]);rr(STX,STY,CW,CH,7);x.stroke();x.setLineDash([]);x.fillStyle=C.mute;x.font="20px serif";x.textAlign="center";x.textBaseline="middle";x.fillText(g.re?"↻":"·",STX+CW/2,STY+CH/2)}
  if(g.waste.length)card(g.waste[g.waste.length-1],WAX,STY,g.sel&&g.sel.w?"sel":"");
  x.fillStyle=C.mute;x.font="600 12px -apple-system,sans-serif";x.textAlign="left";x.textBaseline="middle";
  x.fillText(`${g.stock.length} · ↻${g.re}`,STX,STY+CH+22);x.textAlign="right";x.fillText({vi:"Tổng = 13",en:"Sum = 13",zh:"和 = 13"}[LANG]||"Sum = 13",W-22,STY+CH/2);
  if(g.msg>0){x.globalAlpha=g.msg/30;x.fillStyle=C.ink;x.textAlign="center";x.fillText({vi:"Lá này đang bị đè",en:"That card is covered",zh:"这张牌被压住了"}[LANG]||"Covered",W/2,STY-26);x.globalAlpha=1}
  g.anim.forEach(a=>{x.globalAlpha=1-a.t/26;card(a.cd,a.x,a.y,"");x.globalAlpha=1})};
 g.key=()=>{};g.pad=[];return g}});
