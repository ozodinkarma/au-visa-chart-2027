// Săn hạm đội: sea-battle guessing game vs a hunt-and-target AI on 8x8 grids, own art
EXTRA.push({id:"fleet",title:{vi:"⚓ Hải chiến rạn san hô",en:"⚓ Reef fleet battle",zh:"⚓ 珊瑚礁海战"},
intro:{vi:"Mỗi bên giấu 5 tàu (dài 4, 3, 3, 2, 2). Chạm vào lưới lớn để bắn. Trúng thì được bắn tiếp, trượt thì tới lượt máy bắn vào lưới nhỏ của bạn. Đánh chìm hết tàu đối phương trước là thắng.",en:"Each side hides 5 ships (lengths 4, 3, 3, 2, 2). Tap the big grid to fire. A hit earns another shot; a miss hands the turn to the computer, which fires at your small grid. Sink the whole enemy fleet first to win.",zh:"双方各藏5艘船（长度4、3、3、2、2）。点击大网格开炮。命中可以继续开炮，落空则轮到电脑向你的小网格开炮。先击沉对方全部船只者获胜。"},
make(){const g={running:false},N=8,S=40,OX=20,OY=12,s=16,MX=20,MY=346,tr=o=>o[LANG]||o.en,LEN=[4,3,3,2,2];
 function place(){const grid=Array.from({length:N},()=>Array(N).fill(-1)),ships=[];
  LEN.forEach((l,i)=>{for(;;){const h=Math.random()<.5,r=Math.random()*(h?N:N-l+1)|0,c=Math.random()*(h?N-l+1:N)|0,cells=[];
   for(let k=0;k<l;k++)cells.push(h?[r,c+k]:[r+k,c]);
   if(cells.every(([a,b])=>grid[a][b]<0&&[[0,1],[1,0],[0,-1],[-1,0]].every(([dr,dc])=>{const y=a+dr,z=b+dc;return y<0||z<0||y>=N||z>=N||grid[y][z]<0||grid[y][z]==i}))){cells.forEach(([a,b])=>grid[a][b]=i);ships.push({cells,hits:0});break}}});
  return{grid,ships,shot:Array.from({length:N},()=>Array(N).fill(0))}}
 g.reset=()=>{g.me=place();g.foe=place();g.turn=1;g.shots=0;g.wait=0;g.q=[];g.fx=[];g.msg=""};
 const sunk=sd=>sd.ships.filter(sh=>sh.hits==sh.cells.length).length;
 function fire(sd,r,c){if(sd.shot[r][c])return null;const i=sd.grid[r][c];if(i<0){sd.shot[r][c]=1;return"miss"}
  sd.shot[r][c]=2;const sh=sd.ships[i];sh.hits++;if(sh.hits==sh.cells.length){sh.cells.forEach(([a,b])=>sd.shot[a][b]=3);return"sunk"}return"hit"}
 g.tap=(px,py)=>{if(g.turn!=1||g.wait)return;const c=Math.floor((px-OX)/S),r=Math.floor((py-OY)/S);if(r<0||c<0||r>=N||c>=N)return;
  const res=fire(g.foe,r,c);if(!res)return;g.shots++;g.fx.push({X:OX+c*S+S/2,Y:OY+r*S+S/2,t:0,hit:res!="miss"});
  g.msg=tr(res=="miss"?{vi:"Trượt!",en:"Miss!",zh:"落空！"}:res=="hit"?{vi:"Trúng! Bắn tiếp",en:"Hit! Fire again",zh:"命中！继续"}:{vi:"Đánh chìm một tàu! 🎉",en:"Ship sunk! 🎉",zh:"击沉一艘！🎉"});
  if(sunk(g.foe)==LEN.length)return setTimeout(()=>g.end(true),500);if(res=="miss"){g.turn=-1;g.wait=40}g.hud()};
 g.ai=()=>{const sd=g.me;let t=null;while(g.q.length){const[a,b]=g.q.pop();if(a>=0&&b>=0&&a<N&&b<N&&!sd.shot[a][b]){t=[a,b];break}}
  if(!t){const cand=[];for(let a=0;a<N;a++)for(let b=0;b<N;b++)if(!sd.shot[a][b]&&(a+b)%2==0)cand.push([a,b]);if(!cand.length)for(let a=0;a<N;a++)for(let b=0;b<N;b++)if(!sd.shot[a][b])cand.push([a,b]);t=cand[Math.random()*cand.length|0]}
  const[a,b]=t,res=fire(sd,a,b);g.fx.push({X:MX+b*s+s/2,Y:MY+a*s+s/2,t:0,hit:res!="miss",small:1});
  if(res=="hit")g.q.push([a-1,b],[a+1,b],[a,b-1],[a,b+1]);if(res=="sunk")g.q=[];
  if(sunk(sd)==LEN.length)return setTimeout(()=>g.end(false),500);
  if(res=="miss"){g.turn=1;g.msg=tr({vi:"Lượt bạn",en:"Your turn",zh:"轮到你"})}else g.wait=30;g.hud()};
 g.step=()=>{g.fx.forEach(f=>f.t++);g.fx=g.fx.filter(f=>f.t<30);if(g.turn<0&&g.wait>0&&--g.wait==0)g.ai()};
 g.hud=()=>hud(`${tr({vi:"Phát bắn",en:"Shots",zh:"炮数"})} <b>${g.shots}</b> · ${tr({vi:"Chìm",en:"Sunk",zh:"击沉"})} <b>${sunk(g.foe)}/5</b>`,`${T.best} <b>${store.get("fleet")||"–"}</b>`);
 g.end=win=>{g.running=false;if(win){const b=store.get("fleet");if(!b||g.shots<b)store.set("fleet",g.shots)}g.hud();
  overlay(win?T.win:T.over,win?`${tr({vi:"Số phát bắn",en:"Shots fired",zh:"开炮次数"})}: ${g.shots}`:tr({vi:"Máy đã đánh chìm hạm đội của bạn.",en:"The computer sank your fleet.",zh:"电脑击沉了你的舰队。"}),T.again)};
 function cell(X,Y,z,st,ship,show){x.fillStyle=st==0?(show&&ship?C.ink:C.card):st==1?C.paper:st==2?C.acc:C.ink;rr(X+1.5,Y+1.5,z-3,z-3,z/5);x.fill();
  if(st==1){x.fillStyle=C.mute;x.beginPath();x.arc(X+z/2,Y+z/2,z/9,0,7);x.fill()}
  if(st>=2){x.strokeStyle=st==3?C.acc:"#fff";x.lineWidth=z/10;x.beginPath();x.moveTo(X+z*.3,Y+z*.3);x.lineTo(X+z*.7,Y+z*.7);x.moveTo(X+z*.7,Y+z*.3);x.lineTo(X+z*.3,Y+z*.7);x.stroke()}}
 g.draw=()=>{x.fillStyle=C.paper;x.fillRect(0,0,W,H);x.fillStyle=C.sky||C.line;x.globalAlpha=.25;rr(OX-6,OY-6,S*N+12,S*N+12,16);x.fill();x.globalAlpha=1;
  for(let r=0;r<N;r++)for(let c=0;c<N;c++)cell(OX+c*S,OY+r*S,S,g.foe.shot[r][c],0,0);
  for(let r=0;r<N;r++)for(let c=0;c<N;c++)cell(MX+c*s,MY+r*s,s,g.me.shot[r][c],g.me.grid[r][c]>=0,1);
  x.fillStyle=C.ink;x.font="700 14px system-ui";x.textAlign="left";x.textBaseline="top";x.fillText(tr({vi:"Hạm đội của bạn",en:"Your fleet",zh:"你的舰队"}),MX+s*N+16,MY+4);
  x.font="600 13px system-ui";x.fillStyle=C.mute;x.fillText(`${tr({vi:"Còn",en:"Afloat",zh:"剩余"})}: ${5-sunk(g.me)}/5`,MX+s*N+16,MY+26);
  x.fillStyle=g.turn>0?C.acc:C.mute;x.fillText(g.msg||tr({vi:"Chạm lưới lớn để bắn",en:"Tap the big grid to fire",zh:"点击大网格开炮"}),MX+s*N+16,MY+50);
  if(g.turn<0){x.fillStyle=C.mute;x.fillText(tr({vi:"Máy đang ngắm…",en:"Computer aiming…",zh:"电脑瞄准中…"}),MX+s*N+16,MY+72)}
  g.fx.forEach(f=>{const k=f.t/30,R=(f.small?10:24)*k;x.strokeStyle=f.hit?C.acc:C.mute;x.globalAlpha=1-k;x.lineWidth=3;x.beginPath();x.arc(f.X,f.Y,R,0,7);x.stroke();x.globalAlpha=1})};
 g.key=()=>{};g.pad=[];return g}});
