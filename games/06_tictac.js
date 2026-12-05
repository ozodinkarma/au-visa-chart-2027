// Cờ ba ô: tic-tac-toe against an unbeatable-ish AI (minimax with a little randomness)
EXTRA.push({id:"tictac",title:{vi:"⭕ Cờ ba ô với Kiki",en:"⭕ Noughts vs Kiki",zh:"⭕ 和琪琪下井字棋"},
intro:{vi:"Bạn là ✕, vẹt Kiki là ◯. Xếp ba ô thẳng hàng để thắng. Kiki rất khôn, hoà được là giỏi rồi!",en:"You are ✕, Kiki the cockatoo is ◯. Get three in a row to win. Kiki is clever: a draw is already good!",zh:"你是✕，凤头鹦鹉琪琪是◯。连成三个即获胜。琪琪很聪明，打平就很厉害了！"},
make(){const S=96,OX=(W-S*3)/2,OY=110;const g={running:false};const LN=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 const win=b=>{for(const l of LN)if(b[l[0]]&&b[l[0]]==b[l[1]]&&b[l[1]]==b[l[2]])return{p:b[l[0]],l};return b.every(v=>v)?{p:"d"}:null};
 function mm(b,p){const w=win(b);if(w)return w.p=="o"?10:w.p=="x"?-10:0;let best=p=="o"?-99:99;for(let i=0;i<9;i++)if(!b[i]){b[i]=p;const v=mm(b,p=="o"?"x":"o");b[i]=0;best=p=="o"?Math.max(best,v):Math.min(best,v)}return best}
 g.score=store.get("tictacW");g.reset=()=>{g.b=Array(9).fill(0);g.turn="x";g.res=null;g.wait=0;g.anim=Array(9).fill(0);g.msg=""};
 g.tap=(px,py)=>{if(g.turn!="x"||g.res)return;const i=Math.floor((px-OX)/S),j=Math.floor((py-OY)/S);if(i<0||j<0||i>2||j>2)return;const k=j*3+i;if(g.b[k])return;g.b[k]="x";g.anim[k]=1;check()||(g.turn="o",g.wait=30);g.hud()};
 function ai(){let best=-99,mv=[];for(let i=0;i<9;i++)if(!g.b[i]){g.b[i]="o";const v=mm(g.b,"x")+(Math.random()<.12?Math.random()*12-6:0);g.b[i]=0;if(v>best){best=v;mv=[i]}else if(v==best)mv.push(i)}const k=mv[Math.random()*mv.length|0];g.b[k]="o";g.anim[k]=1;check()||(g.turn="x");g.hud()}
 function check(){const w=win(g.b);if(!w)return false;g.res=w;if(w.p=="x"){g.score++;store.set("tictacW",g.score)}setTimeout(()=>g.end(),900);return true}
 g.step=()=>{g.anim=g.anim.map(a=>Math.min(1.5,a?a+.08:0));if(g.wait>0&&--g.wait==0)ai()};
 g.hud=()=>hud(`${{vi:"Lượt",en:"Turn",zh:"轮到"}[LANG]} <b>${g.turn=="x"?"✕":"◯"}</b>`,`${{vi:"Thắng",en:"Wins",zh:"胜"}[LANG]} <b>${g.score}</b>`);
 g.end=()=>{g.running=false;g.hud();const p=g.res.p;overlay(p=="x"?T.win:p=="o"?{vi:"Kiki thắng!",en:"Kiki wins!",zh:"琪琪赢了！"}[LANG]:{vi:"Hoà!",en:"Draw!",zh:"平局！"}[LANG],"",T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);
  x.strokeStyle=C.ink;x.lineWidth=4;x.lineCap="round";for(let k=1;k<3;k++){x.beginPath();x.moveTo(OX+k*S,OY+8);x.lineTo(OX+k*S,OY+3*S-8);x.stroke();x.beginPath();x.moveTo(OX+8,OY+k*S);x.lineTo(OX+3*S-8,OY+k*S);x.stroke()}
  g.b.forEach((v,k)=>{if(!v)return;const cx=OX+(k%3)*S+S/2,cy=OY+(k/3|0)*S+S/2,a=Math.min(1,g.anim[k]),r=S*.3;x.lineWidth=9;
   if(v=="x"){x.strokeStyle=C.acc;x.beginPath();x.moveTo(cx-r,cy-r);x.lineTo(cx-r+2*r*Math.min(1,a*2),cy-r+2*r*Math.min(1,a*2));x.stroke();if(a>.5){const b=(a-.5)*2;x.beginPath();x.moveTo(cx+r,cy-r);x.lineTo(cx+r-2*r*b,cy-r+2*r*b);x.stroke()}}
   else{x.strokeStyle=C.ink;x.beginPath();x.arc(cx,cy,r,-1.57,-1.57+6.283*a);x.stroke()}});
  if(g.res&&g.res.l){const l=g.res.l,p=i=>[OX+(i%3)*S+S/2,OY+(i/3|0)*S+S/2];x.strokeStyle=g.res.p=="x"?C.acc:C.ink;x.globalAlpha=.5;x.lineWidth=14;x.beginPath();x.moveTo(...p(l[0]));x.lineTo(...p(l[2]));x.stroke();x.globalAlpha=1}
  // Kiki
  const kx=W/2,ky=OY+3*S+60,bob=Math.sin(Date.now()/300)*3;x.save();x.translate(kx,ky+bob);x.fillStyle="#ffd23f";x.beginPath();x.moveTo(-4,-18);x.lineTo(-12,-34);x.lineTo(0,-22);x.lineTo(2,-36);x.lineTo(6,-20);x.fill();
  x.fillStyle="#fff";x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.ellipse(0,0,20,18,0,0,7);x.fill();x.stroke();x.fillStyle=C.ink;x.beginPath();x.arc(7,-4,2.5,0,7);x.fill();x.fillStyle="#444";x.beginPath();x.moveTo(16,-2);x.quadraticCurveTo(25,3,16,8);x.fill();x.restore();
  x.fillStyle=C.mute;x.font="600 14px sans-serif";x.textAlign="center";x.fillText(g.turn=="o"&&!g.res?{vi:"Kiki đang nghĩ…",en:"Kiki is thinking…",zh:"琪琪在思考…"}[LANG]:"",W/2,ky+44)};
 g.key=()=>{};g.pad=[];return g}});
