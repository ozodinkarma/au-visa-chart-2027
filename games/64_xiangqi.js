// Cờ tướng: Chinese chess (xiangqi) vs an alpha-beta AI; full move rules (horse leg, elephant eye, cannon screen, palace, river, flying general), tap to select and move, undo, own board art
EXTRA.push({id:"xiangqi",title:{vi:"♟️ Cờ tướng",en:"♟️ River chess (xiangqi)",zh:"♟️ 中国象棋"},
intro:{vi:"Bạn cầm quân Đỏ, đi trước, đấu với máy cầm quân Đen. Chạm một quân để thấy nước đi hợp lệ, chạm chấm để đi. Luật đầy đủ: mã bị cản chân, tượng bị cản mắt và không qua sông, pháo phải có ngòi để ăn, tướng và sĩ ở trong cung, tướng không được đối mặt. Chiếu bí hoặc hết nước đi là thua. Có nút hoàn tác ↶.",en:"You play Red and move first against the computer as Black. Tap a piece to see its legal moves, then tap a dot to move. Full rules: horses can be blocked at the leg, elephants at the eye and can't cross the river, cannons need a screen to capture, generals and advisors stay in the palace, and the generals may never face each other. Checkmate or having no legal move loses. ↶ undoes.",zh:"你执红先行，电脑执黑。点一个棋子查看合法走法，再点圆点走棋。完整规则：蹩马腿、塞象眼、象不过河、炮需炮架吃子、将士不出九宫、将帅不能照面。被将死或无棋可走即负。↶可悔棋。"},
make(){const g={running:false},S=36,L=(W-8*S)/2,TOP=44,tr=o=>o[LANG]||o.en,
 NM={1:{k:"帥",a:"仕",e:"相",h:"傌",r:"俥",c:"炮",p:"兵"},"-1":{k:"將",a:"士",e:"象",h:"馬",r:"車",c:"砲",p:"卒"}},VAL={k:10000,r:90,c:46,h:40,e:20,a:20,p:10};
 function init(){const b=Array.from({length:10},()=>Array(9).fill(null)),back="rheakaehr";for(let c=0;c<9;c++){b[0][c]={t:back[c],s:-1};b[9][c]={t:back[c],s:1}}
  [1,7].forEach(c=>{b[2][c]={t:"c",s:-1};b[7][c]={t:"c",s:1}});[0,2,4,6,8].forEach(c=>{b[3][c]={t:"p",s:-1};b[6][c]={t:"p",s:1}});return b}
 const inB=(r,c)=>r>=0&&r<10&&c>=0&&c<9,pal=(r,c,s)=>c>=3&&c<=5&&(s==1?r>=7:r<=2);
 function gen(b,s){const m=[];for(let r=0;r<10;r++)for(let c=0;c<9;c++){const p=b[r][c];if(!p||p.s!=s)continue;
  const add=(R,Cc)=>{if(!inB(R,Cc))return;const q=b[R][Cc];if(!q||q.s!=s)m.push([r,c,R,Cc])};
  if(p.t=="r"||p.t=="c"){for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){let R=r+dr,Cc=c+dc,jumped=false;while(inB(R,Cc)){const q=b[R][Cc];
     if(!jumped){if(!q)m.push([r,c,R,Cc]);else{if(p.t=="r"){if(q.s!=s)m.push([r,c,R,Cc]);break}jumped=true}}else if(q){if(q.s!=s)m.push([r,c,R,Cc]);break}R+=dr;Cc+=dc}}}
  else if(p.t=="h"){for(const[dr,dc]of[[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]]){const lr=Math.abs(dr)==2?r+dr/2:r,lc=Math.abs(dc)==2?c+dc/2:c;if(inB(lr,lc)&&!b[lr][lc])add(r+dr,c+dc)}}
  else if(p.t=="e"){for(const[dr,dc]of[[2,2],[2,-2],[-2,2],[-2,-2]]){const R=r+dr,Cc=c+dc;if(!inB(R,Cc)||(s==1?R<5:R>4))continue;if(!b[r+dr/2][c+dc/2])add(R,Cc)}}
  else if(p.t=="a"){for(const[dr,dc]of[[1,1],[1,-1],[-1,1],[-1,-1]])if(pal(r+dr,c+dc,s))add(r+dr,c+dc)}
  else if(p.t=="k"){for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]])if(pal(r+dr,c+dc,s))add(r+dr,c+dc);
   for(const dr of[1,-1]){let R=r+dr;while(inB(R,c)&&!b[R][c])R+=dr;if(inB(R,c)&&b[R][c].t=="k")m.push([r,c,R,c])}}
  else if(p.t=="p"){const f=s==1?-1:1;add(r+f,c);if(s==1?r<=4:r>=5){add(r,c-1);add(r,c+1)}}}return m}
 const mk=(b,[a,c,R,Cc])=>{const cap=b[R][Cc];b[R][Cc]=b[a][c];b[a][c]=null;return cap},un=(b,[a,c,R,Cc],cap)=>{b[a][c]=b[R][Cc];b[R][Cc]=cap};
 const inCheck=(b,s)=>gen(b,-s).some(([,,R,Cc])=>b[R][Cc]&&b[R][Cc].t=="k"&&b[R][Cc].s==s);
 const legal=(b,s)=>gen(b,s).filter(mv=>{const cap=mk(b,mv),bad=inCheck(b,s);un(b,mv,cap);return !bad});
 function ev(b){let v=0;for(let r=0;r<10;r++)for(let c=0;c<9;c++){const p=b[r][c];if(!p)continue;let x0=VAL[p.t];if(p.t=="p"&&(p.s==1?r<=4:r>=5))x0+=10+(4-Math.abs(4-c));if(p.t=="h"||p.t=="c")x0+=(4-Math.abs(4-c))*.6;v+=p.s*x0}return v}
 function order(b,ms){return ms.map(m=>[m,b[m[2]][m[3]]?VAL[b[m[2]][m[3]].t]:0]).sort((p,q)=>q[1]-p[1]).map(p=>p[0])}
 function nega(b,d,al,be,s){if(d==0)return s*ev(b);let best=-1e9;for(const mv of order(b,gen(b,s))){const cap=mk(b,mv);let sc;if(cap&&cap.t=="k")sc=50000+d;else sc=-nega(b,d-1,-be,-al,-s);un(b,mv,cap);if(sc>best)best=sc;if(best>al)al=best;if(al>=be)break}return best}
 function ai(){const b=g.b,ms=order(b,legal(b,-1));let best=null,bv=-1e9;for(const mv of ms){const cap=mk(b,mv),sc=-nega(b,2,-1e9,-bv,1)+Math.random()*3;un(b,mv,cap);if(sc>bv){bv=sc;best=mv}}return best}
 g.reset=()=>{g.b=init();g.sel=null;g.dots=[];g.turn=1;g.last=null;g.hist=[];g.busy=false;g.msg="";g.hud()};
 function after(){const s=g.turn;if(!legal(g.b,s).length){g.msg="";setTimeout(()=>g.end(s==-1),300);return false}g.msg=inCheck(g.b,s)?tr({vi:"Chiếu tướng!",en:"Check!",zh:"将军！"}):"";return true}
 g.tap=(px,py)=>{if(g.busy||g.turn!=1)return;const c=Math.round((px-L)/S),r=Math.round((py-TOP)/S);if(!inB(r,c))return;
  const d=g.dots.find(m=>m[2]==r&&m[3]==c);if(d){g.hist.push(JSON.stringify(g.b));mk(g.b,d);g.last=d;g.sel=null;g.dots=[];g.turn=-1;if(!after())return;g.busy=true;
   setTimeout(()=>{const mv=ai();if(mv){mk(g.b,mv);g.last=mv}g.turn=1;g.busy=false;after();g.hud()},60);return}
  const p=g.b[r][c];if(p&&p.s==1){g.sel=[r,c];g.dots=legal(g.b,1).filter(m=>m[0]==r&&m[1]==c)}else{g.sel=null;g.dots=[]}};
 g.undo=()=>{if(g.busy||!g.hist.length)return;g.b=JSON.parse(g.hist.pop());g.turn=1;g.sel=null;g.dots=[];g.last=null;g.msg=""};
 g.step=()=>{};
 g.hud=()=>hud(`${tr({vi:"Lượt",en:"Turn",zh:"轮到"})} <b>${g.turn==1?tr({vi:"Đỏ (bạn)",en:"Red (you)",zh:"红（你）"}):tr({vi:"Đen (máy)",en:"Black (AI)",zh:"黑（电脑）"})}</b>`,`${tr({vi:"Thắng",en:"Wins",zh:"胜局"})} <b>${store.get("xiangqi")}</b>`);
 g.end=win=>{g.running=false;if(win)store.set("xiangqi",store.get("xiangqi")+1);g.hud();overlay(win?T.win:T.over,win?tr({vi:"Bạn chiếu bí máy!",en:"You checkmated the computer!",zh:"你将死了电脑！"}):tr({vi:"Máy thắng ván này.",en:"The computer won this one.",zh:"这局电脑赢了。"}),T.again)};
 g.draw=()=>{x.fillStyle=C.paper;x.fillRect(0,0,W,H);x.fillStyle="#f3d9a4";rr(L-22,TOP-22,8*S+44,9*S+44,14);x.fill();x.strokeStyle="#7a4b1e";x.lineWidth=1.3;
  for(let r=0;r<10;r++){x.beginPath();x.moveTo(L,TOP+r*S);x.lineTo(L+8*S,TOP+r*S);x.stroke()}
  for(let c=0;c<9;c++){x.beginPath();if(c==0||c==8){x.moveTo(L+c*S,TOP);x.lineTo(L+c*S,TOP+9*S)}else{x.moveTo(L+c*S,TOP);x.lineTo(L+c*S,TOP+4*S);x.moveTo(L+c*S,TOP+5*S);x.lineTo(L+c*S,TOP+9*S)}x.stroke()}
  [[0,2],[7,9]].forEach(([a,b2])=>{x.beginPath();x.moveTo(L+3*S,TOP+a*S);x.lineTo(L+5*S,TOP+b2*S);x.moveTo(L+5*S,TOP+a*S);x.lineTo(L+3*S,TOP+b2*S);x.stroke()});
  x.fillStyle="#7a4b1e";x.font="600 16px serif";x.textAlign="center";x.textBaseline="middle";x.fillText("楚 河",L+2*S,TOP+4.5*S);x.fillText("漢 界",L+6*S,TOP+4.5*S);
  if(g.last){[[g.last[0],g.last[1]],[g.last[2],g.last[3]]].forEach(([r,c])=>{x.strokeStyle="rgba(255,90,54,.7)";x.lineWidth=2;x.strokeRect(L+c*S-17,TOP+r*S-17,34,34)})}
  for(let r=0;r<10;r++)for(let c=0;c<9;c++){const p=g.b[r][c];if(!p)continue;const X=L+c*S,Y=TOP+r*S,sel=g.sel&&g.sel[0]==r&&g.sel[1]==c;
   x.fillStyle="rgba(0,0,0,.18)";x.beginPath();x.arc(X+1.5,Y+2.5,16,0,7);x.fill();x.fillStyle=sel?"#fff3c4":"#fdf6e3";x.beginPath();x.arc(X,Y-(sel?3:0),16,0,7);x.fill();
   x.strokeStyle=p.s==1?"#c0392b":"#1d1d1f";x.lineWidth=2;x.stroke();x.beginPath();x.arc(X,Y-(sel?3:0),13,0,7);x.lineWidth=1;x.stroke();
   x.fillStyle=p.s==1?"#c0392b":"#1d1d1f";x.font="700 17px serif";x.fillText(NM[p.s][p.t],X,Y+1-(sel?3:0))}
  g.dots.forEach(([,,r,c])=>{x.fillStyle=g.b[r][c]?"rgba(255,90,54,.85)":"rgba(48,177,88,.85)";x.beginPath();x.arc(L+c*S,TOP+r*S,g.b[r][c]?7:5,0,7);x.fill()});
  x.fillStyle=g.msg?C.acc:C.mute;x.font="700 15px system-ui";x.fillText(g.busy?tr({vi:"Máy đang nghĩ…",en:"Computer is thinking…",zh:"电脑思考中…"}):g.msg||tr({vi:"Chạm quân Đỏ để đi",en:"Tap a Red piece to move",zh:"点红子走棋"}),W/2,TOP+9*S+42)};
 g.key=k=>{if(k=="z"||k=="u")g.undo()};g.pad=[["↶",()=>g.undo()],["⏹",()=>g.end(false)]];g.padBelow=true;return g}});
