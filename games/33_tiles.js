// Ghép thẻ ba tầng: mahjong-solitaire style tile matching with Aussie icons
EXTRA.push({id:"tiles",title:{vi:"🀄 Ghép thẻ ba tầng",en:"🀄 Three-layer tile match",zh:"🀄 三层叠牌配对"},
intro:{vi:"Chạm hai thẻ giống nhau đang 'tự do' để bỏ đi. Thẻ tự do là thẻ không bị thẻ khác đè lên và còn trống ít nhất một bên trái hoặc phải. Bí quá thì bấm 🔀 để xáo lại (trừ 20 điểm).",en:"Tap two matching free tiles to remove them. A tile is free if nothing sits on top of it and its left or right side is open. Stuck? Press 🔀 to shuffle (costs 20 points).",zh:"点击两张相同的“自由”牌将其移除。自由牌是指上面没有被压住、且左侧或右侧至少有一边空着的牌。卡住了可以按🔀重新洗牌（扣20分）。"},
make(){const g={running:false,padBelow:true},TW=50,TH=58,OX=30,OY=70,E=["🦘","🐨","🦜","🐊","🦈","🐧","🦉","🐢","🌵","🌊","🍍","🥭","🦀","🐬"];
 const SLOTS=[];for(let r=0;r<6;r++)for(let c=0;c<6;c++)SLOTS.push({l:0,r,c});for(let r=1;r<5;r++)for(let c=1;c<5;c++)SLOTS.push({l:1,r,c});for(let r=2;r<4;r++)for(let c=2;c<4;c++)SLOTS.push({l:2,r,c});
 const at=(l,r,c)=>g.t.find(t=>!t.gone&&t.l==l&&t.r==r&&t.c==c);
 const isFree=t=>!t.gone&&!at(t.l+1,t.r,t.c)&&(!at(t.l,t.r,t.c-1)||!at(t.l,t.r,t.c+1));
 const live=()=>g.t.filter(t=>!t.gone);
 const anyMove=()=>{const f=live().filter(isFree),seen={};for(const t of f){if(seen[t.e])return true;seen[t.e]=1}return false};
 g.deal=()=>{const left=live(),faces=left.map(t=>t.e).sort(()=>Math.random()-.5);left.forEach((t,i)=>t.e=faces[i])};
 g.reset=()=>{const faces=[];E.forEach(e=>{faces.push(e,e,e,e)});faces.sort(()=>Math.random()-.5);g.t=SLOTS.map((s,i)=>({...s,e:faces[i],gone:false,fx:0}));
  let n=0;while(!anyMove()&&n++<30)g.deal();g.sel=null;g.score=0;g.fx=[];g.hint=null};
 const px=t=>OX+t.c*TW-t.l*5,py=t=>OY+t.r*TH-t.l*6;
 g.shuffle=()=>{if(!g.running)return;let n=0;do g.deal();while(!anyMove()&&n++<40);g.score=Math.max(0,g.score-20);g.sel=null;g.hud()};
 g.findHint=()=>{if(!g.running)return;const f=live().filter(isFree);for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++)if(f[i].e==f[j].e){g.hint={a:f[i],b:f[j],t:60};g.score=Math.max(0,g.score-5);g.hud();return}};
 g.tap=(X,Y)=>{const hit=live().filter(t=>X>=px(t)&&X<=px(t)+TW&&Y>=py(t)&&Y<=py(t)+TH).sort((a,b)=>b.l-a.l)[0];if(!hit)return;
  if(!isFree(hit)){hit.fx=12;return}if(!g.sel){g.sel=hit;return}if(g.sel===hit){g.sel=null;return}
  if(g.sel.e==hit.e){[g.sel,hit].forEach(t=>{t.gone=true;g.fx.push({x:px(t)+TW/2,y:py(t)+TH/2,e:t.e,k:0})});g.sel=null;g.score+=10;g.hud();
   if(!live().length){g.score+=100;return g.end(true)}if(!anyMove())g.shuffle()}else g.sel=hit};
 g.step=()=>{g.fx.forEach(f=>f.k++);g.fx=g.fx.filter(f=>f.k<20);g.t.forEach(t=>{if(t.fx>0)t.fx--});if(g.hint&&--g.hint.t<=0)g.hint=null};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ${live().length}`,`${T.best} <b>${store.get("tiles")}</b>`);
 g.end=win=>{g.running=false;if(g.score>store.get("tiles"))store.set("tiles",g.score);g.hud();overlay(win?T.win:T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle=C.paper;rr(16,OY-24,W-32,TH*6+40,20);x.fill();
  [...live()].sort((a,b)=>a.l-b.l||a.r-b.r||a.c-b.c).forEach(t=>{const X=px(t)+(t.fx?Math.sin(t.fx)*2:0),Y=py(t),f=isFree(t),s=g.sel===t,h=g.hint&&(g.hint.a===t||g.hint.b===t)&&g.hint.t%20<10;
   x.fillStyle="#d9d3c6";rr(X+3,Y+4,TW-2,TH-2,9);x.fill();x.fillStyle=s?"#fff1ec":"#fffdf8";x.strokeStyle=s||h?C.acc:"#bdb6a8";x.lineWidth=s||h?2.5:1.2;rr(X,Y,TW-3,TH-4,9);x.fill();x.stroke();
   x.globalAlpha=f?1:.45;x.font="28px serif";x.textAlign="center";x.textBaseline="middle";x.fillText(t.e,X+TW/2-1,Y+TH/2);x.globalAlpha=1});
  g.fx.forEach(f=>{x.globalAlpha=1-f.k/20;x.font=`${28+f.k}px serif`;x.textAlign="center";x.textBaseline="middle";x.fillText(f.e,f.x,f.y-f.k*2);x.globalAlpha=1})};
 g.key=k=>{if(k=="h")g.findHint();if(k=="s")g.shuffle()};
 g.pad=[["💡",()=>g.findHint()],["🔀",()=>g.shuffle()]];return g}});
