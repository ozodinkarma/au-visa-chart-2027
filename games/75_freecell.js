// Bốn ô trống: FreeCell-style patience
EXTRA.push({id:"freecell",title:{vi:"🂠 Xếp bài bốn ô trống",en:"🂠 Four free cells patience",zh:"🂠 四格空当接龙"},
intro:{vi:"Đưa cả 52 lá về bốn ô đích theo chất, từ A đến K. Ở các cột, xếp giảm dần và xen kẽ đỏ đen. Chạm lá bài để chọn, chạm cột hay ô để đặt. Chạm lá đang chọn lần nữa để tự đưa về đích. Có 4 ô trống để gửi tạm.",en:"Move all 52 cards to the four foundations by suit, from A to K. In the columns, build down in alternating colours. Tap a card to select it, then tap a column or cell. Tap a selected card again to send it home. Four free cells hold one card each.",zh:"把52张牌按花色从A到K移到四个收牌区。在牌列中按红黑交替递减排列。点牌选中，再点牌列或格子放下。再点一次已选中的牌可自动收牌。四个空当各可暂放一张牌。"},
make(){const g={running:false,padBelow:true},CW=41,CH=58,GAP=3,X0=(W-(8*CW+7*GAP))/2,TY=10,BY=84,SU=["♠","♥","♦","♣"],RK=["","A","2","3","4","5","6","7","8","9","10","J","Q","K"];
 const red=c=>c.s==1||c.s==2,colX=i=>X0+i*(CW+GAP);
 const snap=()=>JSON.stringify([g.col,g.cell,g.home]);
 g.reset=()=>{const d=[];for(let s=0;s<4;s++)for(let r=1;r<=13;r++)d.push({s,r});for(let i=d.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}
  g.col=[[],[],[],[],[],[],[],[]];d.forEach((c,i)=>g.col[i%8].push(c));g.cell=[null,null,null,null];g.home=[0,0,0,0];g.sel=null;g.moves=0;g.hist=[];g.t=0;g.fly=[]};
 const stepY=n=>n<=1?22:Math.min(22,(H-BY-CH-6)/(n-1));
 const seqOk=(a,b)=>red(a)!=red(b)&&a.r==b.r+1;
 const runFrom=(ci,k)=>{const c=g.col[ci];for(let i=k;i<c.length-1;i++)if(!seqOk(c[i],c[i+1]))return false;return true};
 const cap=toEmpty=>{const f=g.cell.filter(c=>!c).length,e=g.col.filter(c=>!c.length).length-(toEmpty?1:0);return (f+1)*Math.pow(2,Math.max(0,e))};
 const canHome=c=>g.home[c.s]==c.r-1;
 const take=()=>{const s=g.sel;if(s.t=="cell"){const c=g.cell[s.i];g.cell[s.i]=null;return[c]}return g.col[s.i].splice(s.k)};
 const selCards=()=>{const s=g.sel;return s.t=="cell"?[g.cell[s.i]]:g.col[s.i].slice(s.k)};
 const push=()=>{g.hist.push(snap());if(g.hist.length>60)g.hist.shift()};
 const autoHome=()=>{let moved=true;while(moved){moved=false;const lim=s=>{const opp=s==1||s==2?[0,3]:[1,2];return Math.min(g.home[opp[0]],g.home[opp[1]])+2};
  for(let i=0;i<4;i++){const c=g.cell[i];if(c&&canHome(c)&&c.r<=lim(c.s)){g.home[c.s]=c.r;g.cell[i]=null;moved=true}}
  for(let i=0;i<8;i++){const col=g.col[i],c=col[col.length-1];if(c&&canHome(c)&&c.r<=lim(c.s)){g.home[c.s]=c.r;col.pop();moved=true}}}
  if(g.home.every(h=>h==13))setTimeout(()=>g.end(),400)};
 const done=()=>{g.sel=null;g.moves++;autoHome();g.hud()};
 g.tap=(px,py)=>{const slot=Math.floor((px-X0)/(CW+GAP));if(slot<0||slot>7)return;
  if(py>=TY&&py<=TY+CH){// top row
   if(slot<4){const i=slot;if(g.sel){const cs=selCards();if(cs.length==1&&!g.cell[i]){push();take();g.cell[i]=cs[0];return done()}g.sel=null;return}if(g.cell[i])g.sel={t:"cell",i};return}
   if(g.sel){const cs=selCards();if(cs.length==1&&canHome(cs[0])){push();take();g.home[cs[0].s]=cs[0].r;return done()}}g.sel=null;return}
  if(py<BY-6)return;const ci=slot,col=g.col[ci],sy=stepY(col.length);let k=-1;for(let i=col.length-1;i>=0;i--){const y=BY+i*sy;if(py>=y&&py<=y+(i==col.length-1?CH:sy)){k=i;break}}
  if(g.sel){if(g.sel.t=="col"&&g.sel.i==ci){// tap selected again -> send home
    const cs=selCards();if(cs.length==1&&canHome(cs[0])){push();take();g.home[cs[0].s]=cs[0].r;return done()}g.sel=null;return}
   const cs=selCards(),top=col[col.length-1];if((!top&&cs.length<=cap(true))||(top&&seqOk(top,cs[0])&&cs.length<=cap(false))){push();g.col[ci].push(...take());return done()}
   g.sel=null;if(k>=0&&runFrom(ci,k))g.sel={t:"col",i:ci,k};return}
  if(k>=0&&runFrom(ci,k))g.sel={t:"col",i:ci,k}};
 g.undo=()=>{if(!g.running||!g.hist.length)return;[g.col,g.cell,g.home]=JSON.parse(g.hist.pop());g.sel=null;g.moves++;g.hud()};
 g.key=k=>{if(k=="u"||k=="z")g.undo()};g.step=()=>{g.t++};
 g.hud=()=>hud(`${{vi:"Nước",en:"Moves",zh:"步数"}[LANG]||"Moves"} <b>${g.moves}</b> · 🏠 <b>${g.home.reduce((a,b)=>a+b,0)}</b>/52`,`${T.best} <b>${store.get("freecell")||"–"}</b>`);
 g.end=()=>{g.running=false;const b=store.get("freecell");if(!b||g.moves<b)store.set("freecell",g.moves);g.hud();overlay(T.win,`${{vi:"Nước",en:"Moves",zh:"步数"}[LANG]||"Moves"}: ${g.moves}`,T.again)};
 const card=(c,X,Y,hi)=>{x.fillStyle="#fffdf8";x.strokeStyle=hi?C.acc:C.line;x.lineWidth=hi?2.5:1.2;rr(X,Y,CW,CH,6);x.fill();x.stroke();
  x.fillStyle=red(c)?"#d1362f":"#26221e";x.textAlign="left";x.textBaseline="top";x.font="700 13px system-ui";x.fillText(RK[c.r],X+3,Y+3);x.font="12px system-ui";x.fillText(SU[c.s],X+3+(c.r==10?16:9),Y+4);
  x.textAlign="center";x.textBaseline="middle";x.font="22px system-ui";x.fillText(SU[c.s],X+CW/2,Y+CH*.62)};
 const slotBox=(X,Y,lab)=>{x.strokeStyle=C.line;x.lineWidth=1.5;x.setLineDash([4,3]);rr(X,Y,CW,CH,6);x.stroke();x.setLineDash([]);if(lab){x.fillStyle=C.line;x.font="20px system-ui";x.textAlign="center";x.textBaseline="middle";x.fillText(lab,X+CW/2,Y+CH/2)}};
 g.draw=()=>{x.fillStyle="#2f6b4f";x.fillRect(0,0,W,H);x.fillStyle="rgba(255,255,255,.04)";for(let i=0;i<W;i+=12)x.fillRect(i,0,1,H);
  for(let i=0;i<4;i++){const X=colX(i);if(g.cell[i])card(g.cell[i],X,TY,g.sel&&g.sel.t=="cell"&&g.sel.i==i);else slotBox(X,TY,"")}
  for(let s=0;s<4;s++){const X=colX(4+s);if(g.home[s])card({s,r:g.home[s]},X,TY,false);else slotBox(X,TY,SU[s])}
  for(let i=0;i<8;i++){const col=g.col[i],sy=stepY(col.length),X=colX(i);if(!col.length)slotBox(X,BY,"");
   col.forEach((c,k)=>card(c,X,BY+k*sy,g.sel&&g.sel.t=="col"&&g.sel.i==i&&k>=g.sel.k))}};
 g.pad=[["↶",()=>g.undo()]];return g}});
