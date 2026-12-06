// Năm viên xúc xắc: classic five-dice category game (public-domain Yacht family); up to 3 rolls a turn, hold dice, then fill one of 13 boxes
EXTRA.push({id:"dice5",title:{vi:"🎲 Năm viên xúc xắc",en:"🎲 Five dice",zh:"🎲 五颗骰子"},
intro:{vi:"Mỗi lượt được tung tối đa 3 lần (🎲). Chạm xúc xắc để giữ lại. Sau đó chạm một ô trong bảng để ghi điểm, mỗi ô chỉ dùng một lần, 13 lượt. Phần trên đạt từ 63 điểm được thưởng 35.",en:"Each turn you get up to 3 rolls (🎲). Tap dice to hold them. Then tap a box on the card to score it; each box is used once, 13 turns. Score 63+ in the top section for a 35 bonus.",zh:"每轮最多掷3次（🎲），点击骰子可保留。然后点记分表中的一格计分，每格只能用一次，共13轮。上半区达到63分奖励35分。"},
make(){const g={running:false},tr=o=>o[LANG]||o.en,DS=52,DY=40,TY=140,RH=34;
 const CAT=[["1","⚀"],["2","⚁"],["3","⚂"],["4","⚃"],["5","⚄"],["6","⚅"],[tr({vi:"Bộ ba",en:"3 of a kind",zh:"三条"})],[tr({vi:"Bộ bốn",en:"4 of a kind",zh:"四条"})],[tr({vi:"Cù lũ",en:"Full house",zh:"葫芦"})],[tr({vi:"Sảnh nhỏ",en:"Small straight",zh:"小顺"})],[tr({vi:"Sảnh lớn",en:"Large straight",zh:"大顺"})],[tr({vi:"Năm giống",en:"Five alike",zh:"五同"})],[tr({vi:"Tuỳ ý",en:"Chance",zh:"任意"})]];
 g.reset=()=>{g.d=[1,2,3,4,5];g.hold=[0,0,0,0,0];g.rolls=0;g.card=Array(13).fill(null);g.turn=1;g.spin=Array(5).fill(0);g.flash=-1};
 function val(c,d){const cnt=[0,0,0,0,0,0,0];d.forEach(v=>cnt[v]++);const sum=d.reduce((a,b)=>a+b,0),mx=Math.max(...cnt),has=s=>s.every(v=>cnt[v]);
  if(c<6)return cnt[c+1]*(c+1);if(c==6)return mx>=3?sum:0;if(c==7)return mx>=4?sum:0;if(c==8)return cnt.includes(3)&&cnt.includes(2)?25:0;
  if(c==9)return has([1,2,3,4])||has([2,3,4,5])||has([3,4,5,6])?30:0;if(c==10)return has([1,2,3,4,5])||has([2,3,4,5,6])?40:0;if(c==11)return mx==5?50:0;return sum}
 const upper=()=>g.card.slice(0,6).reduce((a,b)=>a+(b||0),0),total=()=>g.card.reduce((a,b)=>a+(b||0),0)+(upper()>=63?35:0);
 g.roll=()=>{if(g.rolls>=3||!g.running)return;g.rolls++;for(let i=0;i<5;i++)if(!g.hold[i]){g.d[i]=1+Math.random()*6|0;g.spin[i]=14}g.hud()};
 const box=c=>{const col=c<6?0:1,row=c<6?c:c-6;return{x:col?W/2+4:10,y:TY+row*RH,w:W/2-14,h:RH-6}};
 g.tap=(px,py)=>{if(py>DY&&py<DY+DS){const i=Math.floor((px-(W-5*DS-4*10)/2)/(DS+10));if(i>=0&&i<5&&g.rolls>0&&g.rolls<3)g.hold[i]^=1;return}
  if(!g.rolls)return;for(let c=0;c<13;c++){const b=box(c);if(g.card[c]==null&&px>b.x&&px<b.x+b.w&&py>b.y&&py<b.y+b.h){g.card[c]=val(c,g.d);g.flash=c;g.ft=20;g.rolls=0;g.hold=[0,0,0,0,0];g.turn++;g.hud();if(g.turn>13)setTimeout(()=>g.end(),700);return}}};
 g.step=()=>{g.spin=g.spin.map(s=>Math.max(0,s-1));if(g.ft>0)g.ft--};
 g.hud=()=>hud(`${tr({vi:"Lượt",en:"Turn",zh:"回合"})} <b>${Math.min(13,g.turn)}/13</b> · ${tr({vi:"Tung",en:"Rolls",zh:"已掷"})} <b>${g.rolls}/3</b>`,`${T.score} <b>${total()}</b> · ${T.best} <b>${store.get("dice5")}</b>`);
 g.end=()=>{g.running=false;const s=total();if(s>store.get("dice5"))store.set("dice5",s);g.hud();overlay(T.over,`${T.score}: ${s}`,T.again)};
 function die(cx,cy,v,held,spin){x.save();x.translate(cx,cy);if(spin)x.rotate(Math.sin(spin)*.4);x.fillStyle=held?C.acc:C.card;x.strokeStyle=held?C.acc:C.line;x.lineWidth=2;rr(-DS/2,-DS/2,DS,DS,12);x.fill();x.stroke();
  x.fillStyle=held?"#fff":C.ink;const P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]}[spin?1+(spin*7%6|0):v];
  P.forEach(([a,b])=>{x.beginPath();x.arc(a*13,b*13,5,0,7);x.fill()});x.restore()}
 function mini(cx,cy,v){x.save();x.translate(cx,cy);x.strokeStyle=C.ink;x.lineWidth=1.5;rr(-10,-10,20,20,5);x.stroke();x.fillStyle=C.ink;({1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]})[v].forEach(([a,b])=>{x.beginPath();x.arc(a*5,b*5,1.8,0,7);x.fill()});x.restore()}
 g.draw=()=>{x.fillStyle=C.paper;x.fillRect(0,0,W,H);const ox=(W-5*DS-4*10)/2;
  g.d.forEach((v,i)=>die(ox+i*(DS+10)+DS/2,DY+DS/2-(g.hold[i]?4:0),v,g.hold[i],g.spin[i]));
  x.fillStyle=C.mute;x.font="600 12px system-ui";x.textAlign="center";x.textBaseline="middle";
  x.fillText(!g.rolls?tr({vi:"Bấm 🎲 để tung",en:"Press 🎲 to roll",zh:"按🎲掷骰"}):g.rolls<3?tr({vi:"Chạm xúc xắc để giữ, hoặc chọn ô ghi điểm",en:"Tap dice to hold, or pick a box",zh:"点骰子保留，或选格计分"}):tr({vi:"Chọn một ô để ghi điểm",en:"Pick a box to score",zh:"选一格计分"}),W/2,DY+DS+22);
  for(let c=0;c<13;c++){const b=box(c),used=g.card[c]!=null,pv=g.rolls&&!used?val(c,g.d):null;x.fillStyle=g.flash==c&&g.ft>0?"rgba(255,90,54,.25)":used?C.line:C.card;rr(b.x,b.y,b.w,b.h,9);x.fill();
   x.textAlign="left";x.fillStyle=C.ink;x.font="600 12.5px system-ui";if(c<6)mini(b.x+20,b.y+b.h/2,c+1);else x.fillText(CAT[c][0],b.x+10,b.y+b.h/2+1);
   x.textAlign="right";x.font="800 15px system-ui";x.fillStyle=used?C.ink:pv?C.acc:C.mute;x.fillText(used?g.card[c]:pv!=null?pv:"·",b.x+b.w-10,b.y+b.h/2+1)}
  const u=upper(),by=TY+6*RH+4;x.textAlign="left";x.font="600 12px system-ui";x.fillStyle=u>=63?"#30b158":C.mute;x.fillText(`${tr({vi:"Thưởng",en:"Bonus",zh:"奖励"})} ${u}/63 → ${u>=63?35:0}`,12,by+12);
  x.textAlign="right";x.fillStyle=C.ink;x.font="800 16px system-ui";x.fillText(`Σ ${total()}`,W-12,TY+7*RH+16)};
 g.key=k=>{if(k==" "||k=="r")g.roll();const n=+k;if(n>=1&&n<=5&&g.rolls>0&&g.rolls<3)g.hold[n-1]^=1};g.pad=[["🎲",()=>g.roll()]];g.padBelow=true;return g}});
