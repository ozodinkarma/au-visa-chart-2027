// Mật mã hoa: code-breaker logic game, guess the hidden 4-colour code in 10 tries
EXTRA.push({id:"code",title:{vi:"🔐 Phá mật mã hoa",en:"🔐 Crack the flower code",zh:"🔐 破解花朵密码"},
intro:{vi:"Máy giấu một mật mã gồm 4 bông hoa (có thể trùng màu). Chọn 4 bông rồi bấm ✓. Chấm đen: đúng hoa, đúng chỗ. Chấm trắng: đúng hoa, sai chỗ. Bạn có 10 lượt.",en:"A secret code of 4 flowers is hidden (colours can repeat). Pick 4 and press ✓. Black dot: right flower, right spot. White dot: right flower, wrong spot. You have 10 tries.",zh:"电脑藏了一个由4朵花组成的密码（颜色可重复）。选4朵后按✓。黑点：花对、位置对。白点：花对、位置错。共有10次机会。"},
make(){const g={running:false},COL=["#ff5a36","#f6c90e","#2bb3a3","#5e5ce6","#ff8fb1","#141414"],TRY=10,RY=12,RH=31,PX=88,PG=40,PALY=376,BTY=430;
 g.reset=()=>{g.code=Array.from({length:4},()=>Math.random()*6|0);g.rows=[];g.cur=[];g.pop=0;g.reveal=false};
 const score=gs=>{let b=0,w=0;const a=[],c=[];for(let i=0;i<4;i++){if(gs[i]==g.code[i])b++;else{a.push(gs[i]);c.push(g.code[i])}}a.forEach(v=>{const k=c.indexOf(v);if(k>=0){w++;c.splice(k,1)}});return[b,w]};
 g.add=v=>{if(g.cur.length<4){g.cur.push(v);g.pop=8}};
 g.del=()=>{g.cur.pop()};
 g.ok=()=>{if(g.cur.length<4)return;const[b,w]=score(g.cur);g.rows.push({p:g.cur,b,w,t:0});g.cur=[];g.hud();if(b==4)return g.end(true);if(g.rows.length>=TRY)return g.end(false)};
 g.tap=(X,Y)=>{if(Math.abs(Y-PALY)<24){const i=Math.floor((X-15)/55);if(i>=0&&i<6)g.add(i)}else if(Y>BTY-22&&Y<BTY+22){if(X<W/2)g.del();else g.ok()}};
 g.step=()=>{if(g.pop>0)g.pop--;g.rows.forEach(r=>r.t++)};
 g.hud=()=>hud(`${{vi:"Lượt",en:"Try",zh:"次数"}[LANG]||"Try"} <b>${Math.min(TRY,g.rows.length+1)}/${TRY}</b>`,`${T.best} <b>${store.get("code")||"–"}</b>`);
 g.end=win=>{g.running=false;g.reveal=true;const n=g.rows.length,b=store.get("code");if(win&&(!b||n<b))store.set("code",n);g.hud();overlay(win?T.win:T.over,win?`${{vi:"Số lượt",en:"Tries",zh:"次数"}[LANG]||"Tries"}: ${n}`:({vi:"Mật mã ở hàng trên cùng",en:"The code is shown at the top",zh:"密码显示在最上方"}[LANG]||""),T.again)};
 const flower=(X,Y,c,r=11)=>{x.fillStyle=COL[c];for(let k=0;k<5;k++){const a=k*1.2566-1.57;x.beginPath();x.arc(X+Math.cos(a)*r*.55,Y+Math.sin(a)*r*.55,r*.5,0,7);x.fill()}x.fillStyle=c==1?"#c98a00":"#ffe9a8";x.beginPath();x.arc(X,Y,r*.32,0,7);x.fill()};
 const hole=(X,Y)=>{x.fillStyle=C.line;x.beginPath();x.arc(X,Y,5,0,7);x.fill()};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle=C.paper;rr(12,RY-6,W-24,RH*TRY+8,14);x.fill();
  for(let i=0;i<TRY;i++){const y=RY+i*RH+RH/2,row=g.rows[i],cur=i==g.rows.length&&g.running;x.fillStyle=C.mute;x.font="600 11px -apple-system,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(i+1,34,y);
   if(cur){x.fillStyle="rgba(255,90,54,.08)";rr(48,y-RH/2+2,W-64,RH-4,10);x.fill()}
   for(let k=0;k<4;k++){const X=PX+k*PG,v=row?row.p[k]:cur?g.cur[k]:undefined;if(v!=null)flower(X,y,v,cur&&k==g.cur.length-1?11+g.pop*.4:11);else hole(X,y)}
   if(row){const pegs=[...Array(row.b).fill(2),...Array(row.w).fill(1)];for(let k=0;k<4;k++){const X=270+(k%2)*14,Y=y-6+(k/2|0)*12;if(pegs[k]==2){x.fillStyle=C.ink;x.beginPath();x.arc(X,Y,4.5,0,7);x.fill()}else if(pegs[k]==1){x.fillStyle="#fff";x.strokeStyle=C.ink;x.lineWidth=1.5;x.beginPath();x.arc(X,Y,4.5,0,7);x.fill();x.stroke()}else{x.fillStyle=C.line;x.beginPath();x.arc(X,Y,2.5,0,7);x.fill()}}}}
  if(g.reveal){x.fillStyle=C.ink;rr(PX-22,RY-4,PG*3+44,RH-4,10);x.fill();g.code.forEach((v,k)=>flower(PX+k*PG,RY+RH/2-6,v,10))}
  for(let i=0;i<6;i++)flower(15+i*55+27,PALY,i,17);
  [["⌫",W/4],["✓",W*3/4]].forEach(([s,X],k)=>{const on=k==1&&g.cur.length==4;x.fillStyle=on?C.acc:C.paper;x.strokeStyle=on?C.acc:C.line;x.lineWidth=1.5;rr(X-70,BTY-20,140,40,20);x.fill();x.stroke();x.fillStyle=on?"#fff":C.ink;x.font="700 20px -apple-system,sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText(s,X,BTY+1)})};
 g.key=k=>{if(/^[1-6]$/.test(k))g.add(+k-1);if(k=="Backspace")g.del();if(k=="Enter")g.ok()};
 g.pad=[];return g}});
