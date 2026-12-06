// Cờ vua hiên nhà: chess vs a simple AI (Roo plays black)
EXTRA.push({id:"chess",title:{vi:"♞ Cờ vua với Roo",en:"♞ Verandah chess vs Roo",zh:"♞ 与Roo下国际象棋"},
intro:{vi:"Bạn cầm quân trắng, Roo cầm quân đen. Chạm một quân để xem nước đi, chạm ô sáng để đi. Tốt lên hàng cuối tự phong Hậu. Bản rút gọn: không có nhập thành và bắt tốt qua đường.",en:"You play white, Roo plays black. Tap a piece to see its moves, then tap a highlighted square. Pawns promote to a queen. Simplified rules: no castling or en passant.",zh:"你执白，Roo执黑。点一个棋子查看走法，再点高亮的格子落子。兵到底线自动升后。简化规则：无王车易位和吃过路兵。"},
make(){const g={running:false},S=42,OX=12,OY=56,VAL={p:100,n:300,b:320,r:500,q:900,k:20000},GL={k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:"♟"};
 const init=()=>{const b=Array(64).fill(null),back="rnbqkbnr";for(let i=0;i<8;i++){b[i]={t:back[i],c:"b"};b[8+i]={t:"p",c:"b"};b[48+i]={t:"p",c:"w"};b[56+i]={t:back[i],c:"w"}}return b};
 const ON=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
 const pseudo=(b,col)=>{const mv=[];for(let i=0;i<64;i++){const p=b[i];if(!p||p.c!=col)continue;const r=i>>3,c=i&7;
  const add=(rr_,cc)=>{if(!ON(rr_,cc))return false;const j=rr_*8+cc,q=b[j];if(q&&q.c==col)return false;mv.push([i,j]);return !q};
  if(p.t=="p"){const d=col=="w"?-1:1,st=col=="w"?6:1,j=(r+d)*8+c;if(ON(r+d,c)&&!b[j]){mv.push([i,j]);if(r==st&&!b[(r+2*d)*8+c])mv.push([i,(r+2*d)*8+c])}
   for(const dc of[-1,1])if(ON(r+d,c+dc)){const q=b[(r+d)*8+c+dc];if(q&&q.c!=col)mv.push([i,(r+d)*8+c+dc])}}
  else if(p.t=="n"){for(const[a,e]of[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]])add(r+a,c+e)}
  else if(p.t=="k"){for(let a=-1;a<=1;a++)for(let e=-1;e<=1;e++)if(a||e)add(r+a,c+e)}
  else{const dirs=p.t=="r"?[[1,0],[-1,0],[0,1],[0,-1]]:p.t=="b"?[[1,1],[1,-1],[-1,1],[-1,-1]]:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
   for(const[a,e]of dirs){let k=1;while(add(r+a*k,c+e*k))k++}}}return mv};
 const play=(b,[f,t])=>{const n=b.slice();n[t]=n[f];n[f]=null;const p=n[t];if(p.t=="p"&&(t<8||t>55))n[t]={t:"q",c:p.c};return n};
 const attacked=(b,sq,by)=>pseudo(b,by).some(m=>m[1]==sq);
 const inCheck=(b,col)=>{const k=b.findIndex(p=>p&&p.t=="k"&&p.c==col);return k<0||attacked(b,k,col=="w"?"b":"w")};
 const legal=(b,col)=>pseudo(b,col).filter(m=>!inCheck(play(b,m),col));
 const cen=i=>{const r=i>>3,c=i&7;return 6-(Math.abs(3.5-r)+Math.abs(3.5-c))};
 const evalB=b=>{let s=0;for(let i=0;i<64;i++){const p=b[i];if(!p)continue;let v=VAL[p.t]+(p.t!="k"?cen(i)*3:0);if(p.t=="p")v+=(p.c=="b"?(i>>3):7-(i>>3))*4;s+=p.c=="b"?v:-v}return s};
 const search=(b,col,d,a,be)=>{// returns score from black's view
  if(d==0)return evalB(b);const ms=pseudo(b,col);if(!ms.length)return evalB(b);
  if(col=="b"){let best=-1e9;for(const m of ms){if(b[m[1]]&&b[m[1]].t=="k")return 1e6;best=Math.max(best,search(play(b,m),"w",d-1,a,be));a=Math.max(a,best);if(a>=be)break}return best}
  let best=1e9;for(const m of ms){if(b[m[1]]&&b[m[1]].t=="k")return -1e6;best=Math.min(best,search(play(b,m),"b",d-1,a,be));be=Math.min(be,best);if(a>=be)break}return best};
 const ai=()=>{const ms=legal(g.b,"b");if(!ms.length)return null;let best=-1e9,pick=ms[0];
  ms.sort(()=>Math.random()-.5).sort((m,n)=>(g.b[n[1]]?VAL[g.b[n[1]].t]:0)-(g.b[m[1]]?VAL[g.b[m[1]].t]:0));
  for(const m of ms){const v=search(play(g.b,m),"w",2,-1e9,1e9)+Math.random()*6;if(v>best){best=v;pick=m}}return pick};
 g.reset=()=>{g.b=init();g.turn="w";g.sel=-1;g.opts=[];g.last=null;g.think=0;g.moves=0;g.msg="";g.anim=null;g.t=0};
 g.after=()=>{const col=g.turn,ms=legal(g.b,col),chk=inCheck(g.b,col);
  if(!ms.length){setTimeout(()=>g.end(chk?(col=="b"?"win":"lose"):"draw"),600);g.msg=chk?"#":"=";return false}
  g.msg=chk?{vi:"Chiếu!",en:"Check!",zh:"将军！"}[LANG]||"Check!":"";return true};
 g.move=m=>{const p=g.b[m[0]];g.anim={p,f:m[0],t:m[1],k:0};g.b=play(g.b,m);g.last=m;g.turn=g.turn=="w"?"b":"w";if(g.turn=="b")g.moves++;g.hud();if(g.after()&&g.turn=="b")g.think=24};
 g.step=()=>{g.t++;if(g.anim&&(g.anim.k+=.18)>=1)g.anim=null;if(g.think>0&&--g.think==0){const m=ai();if(m)g.move(m)}};
 g.tap=(px,py)=>{if(g.turn!="w"||g.think)return;const c=Math.floor((px-OX)/S),r=Math.floor((py-OY)/S);if(!ON(r,c))return;const i=r*8+c;
  const m=g.opts.find(m=>m[1]==i);if(m){g.sel=-1;g.opts=[];return g.move(m)}
  if(g.b[i]&&g.b[i].c=="w"){g.sel=i;g.opts=legal(g.b,"w").filter(m=>m[0]==i)}else{g.sel=-1;g.opts=[]}};
 g.key=()=>{};
 g.hud=()=>hud(`${{vi:"Nước",en:"Moves",zh:"步数"}[LANG]||"Moves"} <b>${g.moves}</b>`,`${{vi:"Thắng Roo",en:"Wins vs Roo",zh:"胜Roo"}[LANG]||"Wins"} <b>${store.get("chesswins")}</b>`);
 g.end=res=>{g.running=false;if(res=="win")store.set("chesswins",store.get("chesswins")+1);g.hud();
  overlay(res=="win"?T.win:T.over,{win:{vi:"Chiếu hết! Bạn thắng Roo.",en:"Checkmate! You beat Roo.",zh:"将死！你赢了Roo。"},lose:{vi:"Roo chiếu hết. Thử lại nhé!",en:"Roo checkmated you. Try again!",zh:"Roo将死了你，再来一局！"},draw:{vi:"Hết nước đi: hòa.",en:"Stalemate: a draw.",zh:"无子可动：和棋。"}}[res][LANG]||"",T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);
  for(let i=0;i<64;i++){const r=i>>3,c=i&7;x.fillStyle=(r+c)%2?"#c9a77c":"#f0dfc2";x.fillRect(OX+c*S,OY+r*S,S,S)}
  if(g.last)for(const i of g.last){x.fillStyle="rgba(255,90,54,.25)";x.fillRect(OX+(i&7)*S,OY+(i>>3)*S,S,S)}
  if(g.sel>=0){x.strokeStyle=C.acc;x.lineWidth=3;x.strokeRect(OX+(g.sel&7)*S+1.5,OY+(g.sel>>3)*S+1.5,S-3,S-3)}
  x.strokeStyle=C.ink;x.lineWidth=2;x.strokeRect(OX,OY,S*8,S*8);
  x.textAlign="center";x.textBaseline="middle";
  const piece=(p,cx,cy)=>{x.font=`${S*.78}px "Segoe UI Symbol","Noto Sans Symbols 2","DejaVu Sans",serif`;x.lineWidth=2.2;
   if(p.c=="w"){x.strokeStyle=C.ink;x.strokeText(GL[p.t],cx,cy+2);x.fillStyle="#fffaf0";x.fillText(GL[p.t],cx,cy+2)}else{x.fillStyle="#2b2622";x.fillText(GL[p.t],cx,cy+2)}};
  for(let i=0;i<64;i++){const p=g.b[i];if(!p||(g.anim&&i==g.anim.t))continue;piece(p,OX+(i&7)*S+S/2,OY+(i>>3)*S+S/2)}
  if(g.anim){const a=g.anim,e=1-Math.pow(1-Math.min(1,a.k),3),fx=OX+(a.f&7)*S+S/2,fy=OY+(a.f>>3)*S+S/2,tx=OX+(a.t&7)*S+S/2,ty=OY+(a.t>>3)*S+S/2;piece(g.b[a.t]||a.p,fx+(tx-fx)*e,fy+(ty-fy)*e)}
  for(const m of g.opts){const i=m[1],cx=OX+(i&7)*S+S/2,cy=OY+(i>>3)*S+S/2;x.fillStyle=g.b[i]?"rgba(255,90,54,.55)":"rgba(43,38,34,.28)";x.beginPath();x.arc(cx,cy,g.b[i]?S*.42:7,0,7);g.b[i]?(x.lineWidth=3,x.strokeStyle=C.acc,x.stroke()):x.fill()}
  x.fillStyle=C.ink;x.font="600 14px system-ui";
  const who=g.turn=="w"?({vi:"Lượt bạn (trắng)",en:"Your move (white)",zh:"轮到你（白）"}[LANG]||"Your move"):({vi:"Roo đang nghĩ… 🦘",en:"Roo is thinking… 🦘",zh:"Roo在思考…🦘"}[LANG]||"Roo is thinking…");
  x.fillText(who,W/2,28);if(g.msg&&g.msg.length>1){x.fillStyle=C.acc;x.font="800 18px system-ui";x.fillText(g.msg,W/2,OY+S*8+30)}
  x.fillStyle=C.mute;x.font="12px system-ui";"abcdefgh".split("").forEach((f,c)=>x.fillText(f,OX+c*S+S/2,OY+S*8+56))};
 g.pad=[];return g}});
