// Bốn liền: connect-four style drop game vs a lookahead AI
EXTRA.push({id:"four",title:{vi:"🟠 Thả bốn liền",en:"🟠 Drop four",zh:"🟠 四子连珠"},
intro:{vi:"Chạm vào một cột để thả quân cam. Ai xếp được 4 quân liền (ngang, dọc, chéo) trước sẽ thắng.",en:"Tap a column to drop an orange disc. First to connect four (across, down or diagonal) wins.",zh:"点击某一列投下橙色棋子。先连成四子（横、竖、斜）者获胜。"},
make(){const CO=7,RO=6,S=46,OX=(W-S*CO)/2,OY=110;const g={running:false};
 g.wins=store.get("fourW");g.reset=()=>{g.b=Array(CO*RO).fill(0);g.turn=1;g.res=0;g.line=null;g.drop=null;g.wait=0};
 const at=(b,c,r)=>c<0||r<0||c>=CO||r>=RO?-1:b[r*CO+c];
 const rowFor=(b,c)=>{for(let r=RO-1;r>=0;r--)if(!b[r*CO+c])return r;return -1};
 function four(b,c,r,p){for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){let a=[[c,r]];for(let s=1;at(b,c+dx*s,r+dy*s)==p;s++)a.push([c+dx*s,r+dy*s]);for(let s=1;at(b,c-dx*s,r-dy*s)==p;s++)a.unshift([c-dx*s,r-dy*s]);if(a.length>=4)return a}return null}
 function evalB(b){let s=0;for(let c=0;c<CO;c++)for(let r=0;r<RO;r++)for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){let a=0,h=0,ok=true;for(let i=0;i<4;i++){const v=at(b,c+dx*i,r+dy*i);if(v<0){ok=false;break}if(v==2)a++;else if(v==1)h++}if(!ok||(a&&h))continue;s+=a==3?50:a==2?5:0;s-=h==3?60:h==2?5:0}for(let r=0;r<RO;r++)s+=(b[r*CO+3]==2?3:b[r*CO+3]==1?-3:0);return s}
 function nega(b,d,p,al,be){let best=-1e9,mvs=[3,2,4,1,5,0,6];if(d==0)return(p==2?1:-1)*evalB(b);let any=false;for(const c of mvs){const r=rowFor(b,c);if(r<0)continue;any=true;b[r*CO+c]=p;let v;if(four(b,c,r,p))v=1e6+d;else v=-nega(b,d-1,3-p,-be,-al);b[r*CO+c]=0;if(v>best)best=v;if(best>al)al=best;if(al>=be)break}return any?best:0}
 function ai(){let best=-1e9,bc=3;for(const c of[3,2,4,1,5,0,6]){const r=rowFor(g.b,c);if(r<0)continue;g.b[r*CO+c]=2;const v=four(g.b,c,r,2)?1e7:-nega(g.b,4,1,-1e9,1e9)+Math.random();g.b[r*CO+c]=0;if(v>best){best=v;bc=c}}drop(bc,2)}
 function drop(c,p){const r=rowFor(g.b,c);if(r<0)return;g.drop={c,r,p,y:OY-S};g.turn=0}
 function land(){const{c,r,p}=g.drop;g.b[r*CO+c]=p;g.drop=null;const f=four(g.b,c,r,p);if(f){g.res=p;g.line=f;if(p==1){g.wins++;store.set("fourW",g.wins)}setTimeout(()=>g.end(),900)}else if(g.b.every(v=>v)){g.res=3;setTimeout(()=>g.end(),600)}else{g.turn=3-p;if(g.turn==2)g.wait=18}g.hud()}
 g.tap=(px,py)=>{if(g.turn!=1||g.res)return;const c=Math.floor((px-OX)/S);if(c<0||c>=CO)return;drop(c,1)};
 g.key=k=>{if(k>="1"&&k<="7"&&g.turn==1&&!g.res)drop(+k-1,1)};
 g.step=()=>{if(g.drop){g.drop.v=(g.drop.v||0)+1.2;g.drop.y+=g.drop.v;const ty=OY+g.drop.r*S;if(g.drop.y>=ty){g.drop.y=ty;land()}}if(g.wait>0&&--g.wait==0)ai()};
 g.hud=()=>hud(`${{vi:"Lượt",en:"Turn",zh:"轮到"}[LANG]} <b>${g.turn==2?"⚫":"🟠"}</b>`,`${{vi:"Thắng",en:"Wins",zh:"胜"}[LANG]} <b>${g.wins}</b>`);
 g.end=()=>{g.running=false;overlay(g.res==1?T.win:g.res==2?{vi:"Máy thắng!",en:"Computer wins!",zh:"电脑赢了！"}[LANG]:{vi:"Hoà!",en:"Draw!",zh:"平局！"}[LANG],"",T.again)};
 const disc=(cx,cy,p)=>{x.fillStyle=p==1?C.acc:C.ink;x.beginPath();x.arc(cx,cy,S*.38,0,7);x.fill();x.strokeStyle="rgba(255,255,255,.35)";x.lineWidth=2;x.beginPath();x.arc(cx,cy,S*.26,3.6,5.2);x.stroke()};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);
  if(g.drop)disc(OX+g.drop.c*S+S/2,g.drop.y+S/2,g.drop.p);
  g.b.forEach((v,k)=>{if(v)disc(OX+(k%CO)*S+S/2,OY+(k/CO|0)*S+S/2,v)});
  x.fillStyle=C.line;x.beginPath();x.rect(OX-8,OY-8,S*CO+16,S*RO+16);for(let k=0;k<CO*RO;k++){const cx=OX+(k%CO)*S+S/2,cy=OY+(k/CO|0)*S+S/2;x.moveTo(cx+S*.4,cy);x.arc(cx,cy,S*.4,0,7,true)}x.fill("evenodd");
  if(g.line){x.strokeStyle="#ffd60a";x.lineWidth=6;x.lineCap="round";const p=a=>[OX+a[0]*S+S/2,OY+a[1]*S+S/2];x.beginPath();x.moveTo(...p(g.line[0]));x.lineTo(...p(g.line[g.line.length-1]));x.stroke()}
  x.fillStyle=C.mute;x.font="600 13px sans-serif";x.textAlign="center";x.fillText(g.turn==2&&!g.res?{vi:"Máy đang tính…",en:"Thinking…",zh:"电脑思考中…"}[LANG]:"▼",W/2,OY-24)};
 g.pad=[];return g}});
