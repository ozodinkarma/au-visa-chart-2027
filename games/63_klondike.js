// Bài bảy cột: classic klondike patience (draw one); tap a card to pick it up, tap a column or foundation to drop it, tap a picked card again to send it home; undo, own card art
EXTRA.push({id:"klondike",title:{vi:"🂡 Bài bảy cột",en:"🂡 Seven-column patience",zh:"🂡 七列接龙"},
intro:{vi:"Xếp cả bộ bài lên 4 ô đích theo chất, từ A tới K. Ở bảy cột, xếp quân giảm dần, xen kẽ đỏ đen; cột trống chỉ đặt được K. Chạm để chọn một quân (hoặc cả chồng phía dưới nó), rồi chạm nơi muốn đặt. Chạm lại quân đang chọn để tự đưa lên ô đích. Chạm chồng úp để rút bài. Có nút hoàn tác ↶.",en:"Build all four suits up on the foundations from A to K. In the seven columns, build down in alternating red and black; only a King can go in an empty column. Tap a card (or the stack below it) to pick it up, then tap where it should go. Tap a picked card again to send it to a foundation. Tap the face-down pile to draw. ↶ undoes.",zh:"把四种花色从A到K依次收到上方的目标区。七列中按降序、红黑交替叠放；空列只能放K。点一张牌（连同下面的牌）拿起，再点要放的位置。再次点选中的牌可自动收到目标区。点背面牌堆抽牌。↶可撤销。"},
make(){const g={running:false},CW=46,CH=64,GAP=(W-7*CW)/8,TY=34,Y0=112,SU=["♠","♥","♦","♣"],RK=["","A","2","3","4","5","6","7","8","9","10","J","Q","K"],tr=o=>o[LANG]||o.en;
 const cx=i=>GAP+i*(CW+GAP),red=c=>c.s==1||c.s==2;
 g.reset=()=>{const d=[];for(let s=0;s<4;s++)for(let r=1;r<=13;r++)d.push({s,r,up:false});for(let i=d.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}
  g.t=[];for(let i=0;i<7;i++){g.t.push(d.splice(0,i+1));g.t[i][i].up=true}g.stock=d;g.waste=[];g.f=[[],[],[],[]];g.sel=null;g.moves=0;g.hist=[];g.score=0;g.won=0;g.hud()};
 const snap=()=>{g.hist.push(JSON.stringify([g.t,g.stock,g.waste,g.f,g.score]));if(g.hist.length>60)g.hist.shift()};
 g.undo=()=>{if(!g.hist.length)return;[g.t,g.stock,g.waste,g.f,g.score]=JSON.parse(g.hist.pop());g.sel=null;g.moves++;g.hud()};
 const offs=col=>{const avail=H-Y0-CH-8;let dn=7,up=20;const nd=col.filter(c=>!c.up).length,nu=col.length-nd;const need=nd*dn+Math.max(0,nu-1)*up;if(need>avail&&nu>1)up=Math.max(9,(avail-nd*dn)/(nu-1));
  let y=Y0;return col.map((c,i)=>{const r=y;y+=c.up?up:dn;return r})};
 const cards=s=>s.src=="w"?[g.waste.at(-1)]:s.src=="f"?[g.f[s.i].at(-1)]:g.t[s.i].slice(s.k);
 const take=s=>{if(s.src=="w")g.waste.pop();else if(s.src=="f")g.f[s.i].pop();else{g.t[s.i].splice(s.k);const c=g.t[s.i].at(-1);if(c&&!c.up){c.up=true;g.score+=5}}};
 const okT=(cs,i)=>{const top=g.t[i].at(-1),c=cs[0];return top?top.up&&red(top)!=red(c)&&top.r==c.r+1:c.r==13};
 const okF=(cs,i)=>{if(cs.length!=1)return false;const top=g.f[i].at(-1),c=cs[0];return top?top.s==c.s&&top.r+1==c.r:c.r==1};
 function move(s,dst,i){const cs=cards(s);if(dst=="t"?!okT(cs,i):!okF(cs,i))return false;snap();take(s);(dst=="t"?g.t[i]:g.f[i]).push(...cs);g.moves++;if(dst=="f")g.score+=10;g.sel=null;g.hud();
  if(g.f.every(f=>f.length==13)){g.won=1;setTimeout(()=>g.end(true),500)}return true}
 function home(s){for(let i=0;i<4;i++)if(move(s,"f",i))return true;return false}
 g.tap=(px,py)=>{const c=Math.max(0,Math.min(6,Math.floor((px-GAP/2)/(CW+GAP))));
  if(py>=TY&&py<=TY+CH){if(c==0){snap();if(g.stock.length){const k=g.stock.pop();k.up=true;g.waste.push(k)}else{if(!g.waste.length){g.hist.pop();return}g.stock=g.waste.reverse().map(k=>(k.up=false,k));g.waste=[];g.score=Math.max(0,g.score-20)}g.sel=null;g.moves++;g.hud();return}
   if(c==1){if(!g.waste.length)return;if(g.sel&&g.sel.src=="w"){home(g.sel)||(g.sel=null);return}g.sel={src:"w"};return}
   if(c>=3){const i=c-3;if(g.sel&&move(g.sel,"f",i))return;if(g.sel&&g.sel.src=="f"&&g.sel.i==i){g.sel=null;return}g.sel=g.f[i].length?{src:"f",i}:null}return}
  if(py<Y0-10)return;const col=g.t[c],ys=offs(col);let k=-1;for(let j=col.length-1;j>=0;j--)if(py>=ys[j]){k=j;break}
  if(g.sel){if(g.sel.src=="t"&&g.sel.i==c&&g.sel.k==k){home(g.sel)||(g.sel=null);return}if(move(g.sel,"t",c))return}
  if(k>=0&&col[k].up)g.sel={src:"t",i:c,k};else g.sel=null};
 g.step=()=>{};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ${tr({vi:"Nước",en:"Moves",zh:"步数"})} <b>${g.moves}</b>`,`${T.best} <b>${store.get("klondike")}</b>`);
 g.end=win=>{g.running=false;if(win)g.score+=Math.max(0,300-g.moves);if(g.score>store.get("klondike"))store.set("klondike",g.score);g.hud();overlay(win?T.win:T.over,`${T.score}: ${g.score}`,T.again)};
 function card(c,X,Y,hl){x.fillStyle=c.up?"#fffdf8":C.acc;rr(X,Y,CW,CH,7);x.fill();x.strokeStyle=hl?C.acc:"rgba(0,0,0,.18)";x.lineWidth=hl?3:1;x.stroke();
  if(!c.up){x.strokeStyle="rgba(255,255,255,.55)";x.lineWidth=1.5;rr(X+5,Y+5,CW-10,CH-10,5);x.stroke();x.beginPath();x.arc(X+CW/2,Y+CH/2,7,0,7);x.stroke();return}
  x.fillStyle=red(c)?"#d7263d":"#1d1d1f";x.font="800 13px system-ui";x.textAlign="left";x.textBaseline="top";x.fillText(RK[c.r],X+4,Y+3);x.font="12px serif";x.fillText(SU[c.s],X+4,Y+17);
  x.font="24px serif";x.textAlign="center";x.textBaseline="middle";x.fillText(SU[c.s],X+CW/2+4,Y+CH/2+8)}
 function slot(X,Y,t){x.strokeStyle=C.line;x.lineWidth=1.5;x.setLineDash([4,4]);rr(X,Y,CW,CH,7);x.stroke();x.setLineDash([]);if(t){x.fillStyle=C.mute;x.font="18px serif";x.textAlign="center";x.textBaseline="middle";x.fillText(t,X+CW/2,Y+CH/2)}}
 const isSel=(src,i,k)=>g.sel&&g.sel.src==src&&(src=="w"||g.sel.i==i)&&(src!="t"||k>=g.sel.k);
 g.draw=()=>{x.fillStyle="#2f6b4f";x.fillRect(0,0,W,H);x.fillStyle="rgba(255,255,255,.04)";for(let i=0;i<12;i++){x.beginPath();x.arc(60+i*28,H-40,90,0,7);x.fill()}
  if(g.stock.length)card({up:false},cx(0),TY);else slot(cx(0),TY,"↺");
  if(g.waste.length){const n=Math.min(3,g.waste.length);for(let j=n;j>=1;j--){const c=g.waste.at(-j);card(c,cx(1)+(n-j)*4,TY,j==1&&isSel("w"))}}else slot(cx(1),TY,"");
  for(let i=0;i<4;i++){const f=g.f[i];if(f.length)card(f.at(-1),cx(3+i),TY,isSel("f",i));else slot(cx(3+i),TY,"A")}
  g.t.forEach((col,i)=>{if(!col.length)slot(cx(i),Y0,"K");const ys=offs(col);col.forEach((c,k)=>card(c,cx(i),ys[k],isSel("t",i,k)))});
  if(g.won){x.fillStyle="rgba(255,255,255,.9)";x.font="800 28px system-ui";x.textAlign="center";x.fillText("🎉",W/2,H/2)}};
 g.key=k=>{if(k=="z"||k=="u")g.undo()};g.pad=[["↶",()=>g.undo()],["🂠",()=>g.tap(cx(0)+5,TY+5)],["⏹",()=>g.end(false)]];g.padBelow=true;return g}});
