// Nhảy sỏi: classic cross-shaped peg solitaire (33 holes) with undo, own art
EXTRA.push({id:"peg",title:{vi:"🪨 Nhảy sỏi",en:"🪨 Pebble jump",zh:"🪨 跳石子"},
intro:{vi:"Chạm một viên sỏi rồi chạm ô trống cách nó 2 ô (ngang hoặc dọc) để nhảy qua và ăn viên ở giữa. Còn càng ít sỏi càng giỏi; còn đúng 1 viên ở giữa là hoàn hảo!",en:"Tap a pebble, then an empty hole two steps away (across or down) to jump over and remove the pebble in between. The fewer left, the better; one pebble in the centre is perfect!",zh:"点一颗石子，再点相隔两格（横或竖）的空位，跳过并吃掉中间的石子。剩得越少越好；只剩中间一颗就是完美！"},
make(){const g={running:false},S=44,O=(W-7*S)/2,OY=70;const valid=(c,r)=>c>=0&&r>=0&&c<7&&r<7&&((c>=2&&c<=4)||(r>=2&&r<=4));
 g.reset=()=>{g.b={};for(let r=0;r<7;r++)for(let c=0;c<7;c++)if(valid(c,r))g.b[c+","+r]=!(c==3&&r==3);g.sel=null;g.hist=[];g.jump=null};
 const cnt=()=>Object.values(g.b).filter(Boolean).length;
 const canJump=(c,r,dc,dr)=>g.b[c+","+r]&&g.b[(c+dc)+","+(r+dr)]&&valid(c+2*dc,r+2*dr)&&!g.b[(c+2*dc)+","+(r+2*dr)];
 const D=[[1,0],[-1,0],[0,1],[0,-1]];
 function any(){for(const k in g.b){const[c,r]=k.split(",").map(Number);for(const[dc,dr]of D)if(canJump(c,r,dc,dr))return true}return false}
 g.tap=(px,py)=>{if(g.jump)return;const c=Math.floor((px-O)/S),r=Math.floor((py-OY)/S);if(!valid(c,r))return;const k=c+","+r;
  if(g.b[k]){g.sel=g.sel&&g.sel[0]==c&&g.sel[1]==r?null:[c,r];return}
  if(g.sel){const[sc,sr]=g.sel,dc=(c-sc)/2,dr=(r-sr)/2;if(Math.abs(c-sc)+Math.abs(r-sr)==2&&(c==sc||r==sr)&&canJump(sc,sr,dc,dr)){
   g.hist.push(JSON.stringify(g.b));g.b[sc+","+sr]=false;g.b[(sc+dc)+","+(sr+dr)]=false;g.jump={from:[sc,sr],to:[c,r],t:0};g.sel=null}}};
 g.step=()=>{if(g.jump){g.jump.t+=.1;if(g.jump.t>=1){const[c,r]=g.jump.to;g.b[c+","+r]=true;g.jump=null;g.hud();if(!any())setTimeout(()=>g.end(),500)}}};
 g.hud=()=>hud(`${{vi:"Còn",en:"Left",zh:"剩余"}[LANG]} <b>${cnt()+(g.jump?1:0)}</b>`,`${T.best} <b>${store.get("pegL")||"–"}</b>`);
 g.end=()=>{if(!g.running)return;g.running=false;const n=cnt(),best=store.get("pegL");if(!best||n<best)store.set("pegL",n);g.hud();
  overlay(n==1?(g.b["3,3"]?"🏆 "+{vi:"Hoàn hảo!",en:"Perfect!",zh:"完美！"}[LANG]:T.win):T.over,`${{vi:"Còn lại",en:"Pebbles left",zh:"剩余石子"}[LANG]}: ${n}`,T.again)};
 function peb(px,py,on,lift){x.save();x.shadowColor="rgba(0,0,0,.22)";x.shadowBlur=lift?10:4;x.shadowOffsetY=lift?6:2;
  const gr=x.createRadialGradient(px-5,py-6,2,px,py,16);gr.addColorStop(0,on?"#ffb59f":"#d8d2c4");gr.addColorStop(1,on?"#ff5a36":"#9b927f");x.fillStyle=gr;x.beginPath();x.arc(px,py-(lift||0),15,0,7);x.fill();x.restore()}
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle=C.paper;rr(O+2*S-8,OY-8,3*S+16,7*S+16,22);x.fill();rr(O-8,OY+2*S-8,7*S+16,3*S+16,22);x.fill();
  for(const k in g.b){const[c,r]=k.split(",").map(Number),cx=O+c*S+S/2,cy=OY+r*S+S/2;x.fillStyle="rgba(0,0,0,.12)";x.beginPath();x.arc(cx,cy,9,0,7);x.fill();
   if(g.sel&&!g.b[k]){const[sc,sr]=g.sel;if(Math.abs(c-sc)+Math.abs(r-sr)==2&&(c==sc||r==sr)&&canJump(sc,sr,(c-sc)/2,(r-sr)/2)){x.strokeStyle=C.acc;x.lineWidth=2.5;x.setLineDash([4,4]);x.beginPath();x.arc(cx,cy,15,0,7);x.stroke();x.setLineDash([])}}
   if(g.b[k]){const on=g.sel&&g.sel[0]==c&&g.sel[1]==r;peb(cx,cy,on,on?4:0)}}
  if(g.jump){const[a,b]=g.jump.from,[c,d]=g.jump.to,t=g.jump.t;peb(O+(a+(c-a)*t)*S+S/2,OY+(b+(d-b)*t)*S+S/2,true,Math.sin(t*Math.PI)*22)}
  x.fillStyle=C.mute;x.font="600 13px -apple-system,sans-serif";x.textAlign="center";x.textBaseline="alphabetic";x.fillText({vi:"Mục tiêu: chỉ còn 1 viên ở chính giữa",en:"Goal: one pebble left, in the centre",zh:"目标：只剩中间一颗"}[LANG],W/2,OY-24)};
 g.key=k=>{if(k=="u"||k=="Backspace")g.pad[0][1]()};
 g.pad=[["↶",()=>{if(g.jump||!g.hist.length)return;g.b=JSON.parse(g.hist.pop());g.sel=null;g.hud()}]];return g}});
