// Cờ đam: draughts/checkers on an 8x8 board vs an alpha-beta AI (forced captures, multi-jumps, kings), own art
EXTRA.push({id:"checkers",title:{vi:"⛀ Cờ đam sân hiên",en:"⛀ Verandah draughts",zh:"⛀ 阳台跳棋"},
intro:{vi:"Bạn cầm quân cam, đi trước. Chạm một quân rồi chạm ô sáng để đi chéo. Có quân ăn được thì bắt buộc phải ăn, ăn liên tiếp được thì ăn hết. Về tới hàng cuối quân thành vua, đi được cả lùi.",en:"You play orange and move first. Tap a piece, then a glowing square to move diagonally. Captures are compulsory, and chains must be completed. Reach the far row to crown a king that can move backwards too.",zh:"你执橙色棋子先走。点一枚棋子，再点发光的格子斜着走。能吃子时必须吃，能连跳就要跳完。走到对方底线升为王，可以后退。"},
make(){const g={running:false},N=8,S=42,OX=12,OY=78,tr=o=>o[LANG]||o.en;
 const dirs=p=>Math.abs(p)==2?[[-1,-1],[-1,1],[1,-1],[1,1]]:p>0?[[-1,-1],[-1,1]]:[[1,-1],[1,1]];
 const cp=b=>b.map(r=>r.slice()),inb=(r,c)=>r>=0&&r<N&&c>=0&&c<N;
 function jumps(b,r,c,path,caps,out){const p=b[r][c];let any=false;
  for(const[dr,dc]of dirs(p)){const mr=r+dr,mc=c+dc,tr2=r+2*dr,tc=c+2*dc;if(!inb(tr2,tc))continue;const m=b[mr][mc];
   if(m&&Math.sign(m)!=Math.sign(p)&&b[tr2][tc]==0){any=true;const nb=cp(b);nb[mr][mc]=0;nb[r][c]=0;let q=p;
    if((q==1&&tr2==0)||(q==-1&&tr2==N-1)){q*=2;nb[tr2][tc]=q;out.push({path:[...path,[tr2,tc]],caps:[...caps,[mr,mc]],b:nb});continue}
    nb[tr2][tc]=q;jumps(nb,tr2,tc,[...path,[tr2,tc]],[...caps,[mr,mc]],out)}}
  if(!any&&path.length>1)out.push({path,caps,b})}
 function moves(b,side){const js=[],ss=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++){const p=b[r][c];if(!p||Math.sign(p)!=side)continue;
   jumps(b,r,c,[[r,c]],[],js);if(js.length)continue;
   for(const[dr,dc]of dirs(p)){const a=r+dr,d=c+dc;if(inb(a,d)&&b[a][d]==0){const nb=cp(b);let q=p;if((q==1&&a==0)||(q==-1&&a==N-1))q*=2;nb[a][d]=q;nb[r][c]=0;ss.push({path:[[r,c],[a,d]],caps:[],b:nb})}}}
  return js.length?js:ss}
 const ev=b=>{let s=0;for(let r=0;r<N;r++)for(let c=0;c<N;c++){const p=b[r][c];if(!p)continue;const v=Math.abs(p)==2?1.75:1+(p>0?(N-1-r):r)*.03;s+=p>0?v:-v}return s};
 function ab(b,d,al,be,side){const ms=moves(b,side);if(!ms.length)return side>0?-99:99;if(!d)return ev(b);
  if(side>0){let v=-1e9;for(const m of ms){v=Math.max(v,ab(m.b,d-1,al,be,-1));al=Math.max(al,v);if(al>=be)break}return v}
  let v=1e9;for(const m of ms){v=Math.min(v,ab(m.b,d-1,al,be,1));be=Math.min(be,v);if(al>=be)break}return v}
 g.reset=()=>{g.b=[];for(let r=0;r<N;r++){g.b.push([]);for(let c=0;c<N;c++)g.b[r].push((r+c)%2?(r<3?-1:r>4?1:0):0)}
  g.turn=1;g.sel=null;g.last=null;g.wait=0;g.t=0;g.ms=moves(g.b,1)};
 g.apply=m=>{g.b=m.b;g.last=m;g.turn=-g.turn;g.sel=null;g.ms=moves(g.b,g.turn);if(!g.ms.length)setTimeout(()=>g.end(g.turn<0),350);else if(g.turn<0)g.wait=28;g.hud()};
 g.ai=()=>{const ms=g.ms;let best=null,bv=1e9;for(const m of ms){const v=ab(m.b,4,-1e9,1e9,1)+Math.random()*.05;if(v<bv){bv=v;best=m}}g.apply(best)};
 g.step=()=>{g.t++;if(g.turn<0&&g.wait>0&&--g.wait==0)g.ai()};
 g.tap=(px,py)=>{if(g.turn!=1)return;const c=Math.floor((px-OX)/S),r=Math.floor((py-OY)/S);if(!inb(r,c))return;
  if(g.sel){const m=g.ms.find(m=>m.path[0][0]==g.sel[0]&&m.path[0][1]==g.sel[1]&&m.path.at(-1)[0]==r&&m.path.at(-1)[1]==c);if(m)return g.apply(m)}
  g.sel=g.ms.some(m=>m.path[0][0]==r&&m.path[0][1]==c)?[r,c]:null};
 const cnt=s=>g.b.flat().filter(p=>Math.sign(p)==s).length;
 g.hud=()=>hud(`<b style="color:${C.acc}">●</b> ${cnt(1)} · ● ${cnt(-1)} · ${g.turn>0?tr({vi:"Lượt bạn",en:"Your move",zh:"轮到你"}):tr({vi:"Máy nghĩ…",en:"Thinking…",zh:"思考中…"})}`,`${tr({vi:"Thắng",en:"Wins",zh:"胜局"})} <b>${store.get("checkers")}</b>`);
 g.end=win=>{g.running=false;if(win)store.set("checkers",store.get("checkers")+1);g.hud();overlay(win?T.win:T.over,win?tr({vi:"Bạn đã chặn hết đường đi của máy!",en:"The computer has no moves left!",zh:"电脑无路可走了！"}):tr({vi:"Máy thắng ván này. Thử lại nhé!",en:"The computer wins this one. Try again!",zh:"这局电脑赢了，再来一次！"}),T.again)};
 g.draw=()=>{x.fillStyle=C.paper;x.fillRect(0,0,W,H);x.fillStyle=C.card;rr(OX-6,OY-6,S*N+12,S*N+12,16);x.fill();
  const tg=g.sel?g.ms.filter(m=>m.path[0][0]==g.sel[0]&&m.path[0][1]==g.sel[1]).map(m=>m.path.at(-1)):[];
  const mov=g.turn==1?new Set(g.ms.map(m=>m.path[0].join())):new Set();
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const X=OX+c*S,Y=OY+r*S;if((r+c)%2){x.fillStyle=C.line;x.fillRect(X,Y,S,S)}
   if(g.last&&g.last.path.some(q=>q[0]==r&&q[1]==c)){x.fillStyle="rgba(255,90,54,.16)";x.fillRect(X,Y,S,S)}
   if(tg.some(q=>q[0]==r&&q[1]==c)){x.fillStyle=C.acc;x.globalAlpha=.35+.25*Math.sin(g.t/6);x.beginPath();x.arc(X+S/2,Y+S/2,9,0,7);x.fill();x.globalAlpha=1}
   const p=g.b[r][c];if(!p)continue;const sel=g.sel&&g.sel[0]==r&&g.sel[1]==c,lift=sel?3:0;
   x.fillStyle="rgba(0,0,0,.18)";x.beginPath();x.arc(X+S/2,Y+S/2+3,S*.37,0,7);x.fill();
   x.fillStyle=p>0?C.acc:C.ink;x.beginPath();x.arc(X+S/2,Y+S/2-lift,S*.37,0,7);x.fill();
   x.strokeStyle=p>0?"rgba(255,255,255,.55)":C.mute;x.lineWidth=2;x.beginPath();x.arc(X+S/2,Y+S/2-lift,S*.25,0,7);x.stroke();
   if(Math.abs(p)==2){x.fillStyle="#ffd60a";x.font="16px serif";x.textAlign="center";x.textBaseline="middle";x.fillText("♛",X+S/2,Y+S/2-lift+1)}
   if(mov.has(r+","+c)&&!sel&&g.ms[0].caps.length){x.strokeStyle="#ffd60a";x.lineWidth=2;x.beginPath();x.arc(X+S/2,Y+S/2,S*.43,0,7);x.stroke()}}
  x.fillStyle=C.mute;x.font="600 13px system-ui";x.textAlign="center";x.textBaseline="alphabetic";
  x.fillText(g.ms&&g.ms.length&&g.ms[0].caps.length&&g.turn>0?tr({vi:"Bắt buộc ăn quân!",en:"You must capture!",zh:"必须吃子！"}):"",W/2,OY-18)};
 g.key=()=>{};g.pad=[];return g}});
