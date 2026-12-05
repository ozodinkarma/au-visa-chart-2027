// Ô số 9x9: sudoku-style number placement with generated puzzles
EXTRA.push({id:"numgrid",title:{vi:"🔢 Ô số 9×9",en:"🔢 Number grid 9×9",zh:"🔢 九宫数字"},
intro:{vi:"Điền số 1–9 sao cho mỗi hàng, mỗi cột và mỗi ô 3×3 đều có đủ 1–9, không trùng. Chạm một ô trống rồi chọn số ở bàn phím bên dưới. Số trùng sẽ hiện màu cam.",en:"Fill in 1–9 so every row, column and 3×3 box contains each digit once. Tap an empty cell, then pick a number below. Clashing numbers turn orange.",zh:"填入1–9，使每行、每列和每个3×3宫格都恰好包含1–9。点击空格，再从下方选择数字。冲突的数字会变成橙色。"},
make(){const g={running:false,padBelow:true},S=36,OX=18,OY=70;
 const ok=(b,i,v)=>{const r=i/9|0,c=i%9;for(let k=0;k<9;k++){if(b[r*9+k]==v||b[k*9+c]==v)return false}const br=r-r%3,bc=c-c%3;for(let a=0;a<3;a++)for(let d=0;d<3;d++)if(b[(br+a)*9+bc+d]==v)return false;return true};
 const fill=b=>{const i=b.indexOf(0);if(i<0)return true;const vs=[1,2,3,4,5,6,7,8,9].sort(()=>Math.random()-.5);for(const v of vs){if(ok(b,i,v)){b[i]=v;if(fill(b))return true;b[i]=0}}return false};
 g.reset=()=>{const s=Array(81).fill(0);fill(s);g.sol=s;g.b=s.slice();const idx=[...Array(81).keys()].sort(()=>Math.random()-.5);idx.slice(0,44).forEach(i=>g.b[i]=0);g.fix=g.b.map(v=>v>0);g.sel=-1;g.t0=0;g.time=0;g.done=false;g.pop=Array(81).fill(1)};
 g.clash=i=>{const v=g.b[i];if(!v)return false;g.b[i]=0;const r=!ok(g.b,i,v);g.b[i]=v;return r};
 g.put=v=>{if(!g.running||g.sel<0||g.fix[g.sel])return;g.b[g.sel]=v;g.pop[g.sel]=0;if(g.b.every((q,i)=>q&&!g.clash(i)))g.end()};
 g.step=()=>{g.time++;if(g.time%60==0)g.hud();for(let i=0;i<81;i++)g.pop[i]+=(1-g.pop[i])*.2};
 g.tap=(px,py)=>{const c=Math.floor((px-OX)/S),r=Math.floor((py-OY)/S);if(c<0||r<0||c>8||r>8)return;g.sel=r*9+c};
 const fmt=t=>{const s=t/60|0;return`${s/60|0}:${String(s%60).padStart(2,"0")}`};
 g.hud=()=>hud(`⏱ <b>${fmt(g.time)}</b>`,`${T.best} <b>${store.get("numgrid")?fmt(store.get("numgrid")*60):"–"}</b>`);
 g.end=()=>{g.running=false;const s=g.time/60|0,b=store.get("numgrid");if(!b||s<b)store.set("numgrid",s);g.hud();overlay(T.win,`⏱ ${fmt(g.time)}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle=C.paper;rr(OX-6,OY-6,S*9+12,S*9+12,16);x.fill();
  const sr=g.sel>=0?g.sel/9|0:-1,sc=g.sel%9,sv=g.sel>=0?g.b[g.sel]:0;
  for(let i=0;i<81;i++){const r=i/9|0,c=i%9,px=OX+c*S,py=OY+r*S;
   if(g.sel>=0&&(r==sr||c==sc||((r/3|0)==(sr/3|0)&&(c/3|0)==(sc/3|0)))){x.fillStyle=C.line;x.globalAlpha=.35;x.fillRect(px,py,S,S);x.globalAlpha=1}
   if(i==g.sel){x.fillStyle=C.acc;x.globalAlpha=.25;rr(px+2,py+2,S-4,S-4,8);x.fill();x.globalAlpha=1}
   const v=g.b[i];if(v){const cl=g.clash(i);x.save();x.translate(px+S/2,py+S/2+1);const k=.6+.4*g.pop[i];x.scale(k,k);x.fillStyle=cl?C.acc:g.fix[i]?C.ink:(sv&&v==sv?C.acc:C.mute);
    x.font=`${g.fix[i]?"700 ":""}20px system-ui`;x.textAlign="center";x.textBaseline="middle";x.fillText(v,0,0);x.restore()}}
  for(let k=0;k<=9;k++){x.strokeStyle=k%3?C.line:C.ink;x.lineWidth=k%3?1:2;x.beginPath();x.moveTo(OX+k*S,OY);x.lineTo(OX+k*S,OY+9*S);x.stroke();x.beginPath();x.moveTo(OX,OY+k*S);x.lineTo(OX+9*S,OY+k*S);x.stroke()}
  x.fillStyle=C.mute;x.font="13px system-ui";x.textAlign="center";const left=g.b.filter(v=>!v).length;x.fillText({vi:`Còn ${left} ô trống`,en:`${left} cells left`,zh:`还剩${left}格`}[LANG]||left,W/2,OY+9*S+30)};
 g.key=k=>{if(k>="1"&&k<="9")g.put(+k);else if(k=="Backspace"||k=="0")g.put(0);else{const m={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[k];if(m)g.sel=Math.max(0,Math.min(80,(g.sel<0?40:g.sel)+m))}};
 g.pad=[1,2,3,4,5,6,7,8,9].map(n=>[String(n),()=>g.put(n)]).concat([["⌫",()=>g.put(0)]]);return g}});
