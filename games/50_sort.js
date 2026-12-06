// Phân loại sỏi màu: ball-sort puzzle; tap a jar to lift its top pebble, tap another jar to drop it on an empty jar or the same colour; undo and growing levels, own art
EXTRA.push({id:"sortjar",title:{vi:"🫙 Phân loại sỏi vào hũ",en:"🫙 Pebble jar sort",zh:"🫙 石子分瓶"},
intro:{vi:"Chạm một hũ để nhấc viên sỏi trên cùng, rồi chạm hũ khác để thả vào: chỉ thả được vào hũ trống hoặc lên viên cùng màu, mỗi hũ chứa tối đa 4 viên. Xếp sao cho mỗi hũ chỉ còn một màu. Có nút hoàn tác ↶ và chơi lại màn ↺.",en:"Tap a jar to lift its top pebble, then tap another jar to drop it: only onto an empty jar or the same colour, with at most 4 per jar. Sort until every jar holds a single colour. Use ↶ to undo and ↺ to restart the level.",zh:"点一个瓶子拿起最上面的石子，再点另一个瓶子放下：只能放进空瓶或同色石子上，每瓶最多4颗。直到每个瓶子只剩一种颜色。↶可撤销，↺重玩本关。"},
make(){const g={running:false},CAP=4,tr=o=>o[LANG]||o.en,COL=["#ff5a36","#0a84ff","#30b158","#ffd60a","#af52de","#64d2ff","#8a5a3c","#ff2d55","#8e8e93"];
 function deal(){const n=Math.min(9,2+g.lvl),bag=[];for(let i=0;i<n;i++)for(let k=0;k<CAP;k++)bag.push(i);
  for(;;){bag.sort(()=>Math.random()-.5);const js=[];for(let i=0;i<n;i++)js.push(bag.slice(i*CAP,i*CAP+CAP));if(!js.some(j=>j.every(v=>v==j[0])))return[...js,[],[]]}}
 g.load=()=>{g.js=deal();g.start=g.js.map(j=>j.slice());g.hist=[];g.sel=-1;g.moves=0;g.win=0;g.fly=null;g.hud()};
 g.reset=()=>{g.lvl=1;g.score=0;g.load()};
 const lay=()=>{const n=g.js.length,per=n>6?Math.ceil(n/2):n,rows=Math.ceil(n/per),w=Math.min(56,(W-20)/per-10),gap=(W-per*w)/(per+1),h=CAP*36+24;
  return g.js.map((_,i)=>{const r=i/per|0,inRow=r<rows-1?per:n-per*(rows-1),gp=(W-inRow*w)/(inRow+1),c=i%per;return{x:gp+c*(w+gp),y:rows==1?150:70+r*(h+40),w,h}})};
 const done=()=>g.js.every(j=>!j.length||(j.length==CAP&&j.every(v=>v==j[0])));
 g.tap=(px,py)=>{if(g.win)return;const L=lay(),i=L.findIndex(b=>px>=b.x-6&&px<=b.x+b.w+6&&py>=b.y-50&&py<=b.y+b.h+10);if(i<0){g.sel=-1;return}
  if(g.sel<0){if(g.js[i].length)g.sel=i;return}if(i==g.sel){g.sel=-1;return}
  const a=g.js[g.sel],b=g.js[i],v=a.at(-1);if(b.length<CAP&&(!b.length||b.at(-1)==v)){g.hist.push(g.js.map(j=>j.slice()));b.push(a.pop());g.moves++;g.fly={i,t:0};g.sel=-1;g.hud();
   if(done()){g.win=1;g.wt=0}}else{g.shake={i,t:0};g.sel=-1}};
 g.undo=()=>{if(g.hist.length&&!g.win){g.js=g.hist.pop();g.moves++;g.sel=-1;g.hud()}};
 g.step=()=>{if(g.fly&&++g.fly.t>10)g.fly=null;if(g.shake&&++g.shake.t>14)g.shake=null;if(g.win&&++g.wt==60){g.score+=Math.max(10,40+g.lvl*10-g.moves);g.lvl++;g.load()}};
 g.hud=()=>hud(`${tr({vi:"Màn",en:"Level",zh:"关卡"})} <b>${g.lvl}</b> · ${tr({vi:"Bước",en:"Moves",zh:"步数"})} <b>${g.moves}</b>`,`${T.score} <b>${g.score}</b> · ${T.best} <b>${store.get("sortjar")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("sortjar"))store.set("sortjar",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle=C.paper;x.fillRect(0,0,W,H);const L=lay();
  L.forEach((b,i)=>{const sh=g.shake&&g.shake.i==i?Math.sin(g.shake.t*1.8)*4:0,X=b.x+sh,full=g.js[i].length==CAP&&g.js[i].every(v=>v==g.js[i][0]);
   x.fillStyle=full?"rgba(48,177,88,.14)":C.card;rr(X,b.y,b.w,b.h,b.w/2.6);x.fill();x.strokeStyle=full?"#30b158":C.line;x.lineWidth=2.5;x.stroke();
   x.fillStyle=C.line;rr(X-4,b.y-6,b.w+8,10,5);x.fill();
   const R=Math.min(b.w*.36,15);g.js[i].forEach((v,k)=>{let Y=b.y+b.h-14-R-k*(R*2+5);const top=k==g.js[i].length-1;
    if(top&&g.sel==i)Y=b.y-36;if(top&&g.fly&&g.fly.i==i)Y-=(10-g.fly.t)*3;
    const cx=X+b.w/2,gr=x.createRadialGradient(cx-R*.35,Y-R*.4,R*.1,cx,Y,R);gr.addColorStop(0,"#fff");gr.addColorStop(.28,COL[v]);gr.addColorStop(1,COL[v]);x.fillStyle=gr;x.beginPath();x.arc(cx,Y,R,0,7);x.fill()})});
  x.fillStyle=C.mute;x.font="600 13px system-ui";x.textAlign="center";x.textBaseline="middle";
  x.fillText(g.win?tr({vi:"Hoàn hảo! Sang màn mới…",en:"Sorted! Next level…",zh:"完成！进入下一关…"}):tr({vi:"Mỗi hũ một màu",en:"One colour per jar",zh:"每瓶一种颜色"}),W/2,30)};
 g.key=k=>{if(k=="z"||k=="u")g.undo()};g.pad=[["↶",()=>g.undo()],["↺",()=>{g.js=g.start.map(j=>j.slice());g.hist=[];g.moves=0;g.sel=-1;g.hud()}],["⏹",()=>g.end()]];g.padBelow=true;return g}});
