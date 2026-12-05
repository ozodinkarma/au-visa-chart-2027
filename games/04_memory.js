// Lật thẻ: memory match with Aussie animal emoji
EXTRA.push({id:"memory",title:{vi:"🃏 Lật thẻ thú Úc",en:"🃏 Aussie animal pairs",zh:"🃏 澳洲动物翻牌"},
intro:{vi:"Lật hai thẻ một lần, tìm đủ các cặp thú giống nhau với ít lượt nhất.",en:"Flip two cards at a time and find all the matching animal pairs in as few moves as possible.",zh:"每次翻两张牌，用最少的步数找出所有相同的动物对。"},
make(){const g={running:false},E=["🦘","🐨","🦜","🐊","🦈","🐍","🦉","🐧"],CO=4,RO=4,P=12,S=(W-P*(CO+1))/CO,TOP=(H-(S*RO+P*(RO-1)))/2;
 g.reset=()=>{const d=[...E,...E].sort(()=>Math.random()-.5);g.c=d.map(e=>({e,up:false,done:false,f:0}));g.sel=[];g.moves=0;g.lock=0};
 g.step=()=>{g.c.forEach(c=>{const t=c.up||c.done?1:0;c.f+=(t-c.f)*.25});if(g.lock>0&&--g.lock==0){g.sel.forEach(i=>g.c[i].up=false);g.sel=[]}};
 g.tap=(px,py)=>{if(g.lock)return;const i=Math.floor((px-P)/(S+P)),j=Math.floor((py-TOP)/(S+P));if(i<0||j<0||i>=CO||j>=RO)return;const k=j*CO+i,c=g.c[k];if(c.up||c.done)return;
  c.up=true;g.sel.push(k);if(g.sel.length==2){g.moves++;g.hud();const[a,b]=g.sel;if(g.c[a].e==g.c[b].e){g.c[a].done=g.c[b].done=true;g.sel=[];if(g.c.every(c=>c.done))setTimeout(()=>g.end(),500)}else g.lock=40}};
 g.hud=()=>hud(`${{vi:"Lượt",en:"Moves",zh:"步数"}[LANG]||"Moves"} <b>${g.moves}</b>`,`${T.best} <b>${store.get("memory")||"–"}</b>`);
 g.end=()=>{g.running=false;const b=store.get("memory");if(!b||g.moves<b)store.set("memory",g.moves);g.hud();overlay(T.win,`${{vi:"Lượt",en:"Moves",zh:"步数"}[LANG]}: ${g.moves}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);g.c.forEach((c,k)=>{const cx=P+(k%CO)*(S+P)+S/2,cy=TOP+(k/CO|0)*(S+P)+S/2,sx=Math.abs(Math.cos(c.f*Math.PI));const face=c.f>.5;
  x.save();x.translate(cx,cy);x.scale(Math.max(.04,sx),1);x.fillStyle=face?(c.done?C.paper:"#fff"):C.ink;x.strokeStyle=c.done?C.acc:C.line;x.lineWidth=2;rr(-S/2,-S/2,S,S,14);x.fill();x.stroke();
  if(face){x.font=`${S*.55}px serif`;x.textAlign="center";x.textBaseline="middle";x.fillText(c.e,0,3)}else{x.fillStyle=C.acc;x.beginPath();x.arc(0,0,6,0,7);x.fill()}x.restore()})};
 g.key=()=>{};g.pad=[];return g}});
