// Giữ vườn rau: tower-defence lite. Possums march along the garden path; place sprinklers to shoo them away
EXTRA.push({id:"veggiedef",title:{vi:"🥕 Giữ vườn rau khỏi thú có túi",en:"🥕 Veggie patch defence",zh:"🥕 守护菜园"},
intro:{vi:"Những chú thú có túi (possum) đói bụng đi theo lối mòn vào vườn rau. Chạm ô cỏ trống để đặt vòi tưới (10 xu), chạm vòi tưới để nâng cấp (15 xu). Phun nước cho chúng chạy về nhà! Mất hết 10 cây rau là thua.",en:"Hungry possums follow the path into your veggie patch. Tap an empty grass tile to place a sprinkler (10 coins), tap a sprinkler to upgrade it (15 coins). Spray them back home! Lose all 10 veggies and it's over.",zh:"饥饿的负鼠沿着小路走进菜园。点空草地放置洒水器（10金币），点洒水器升级（15金币）。用水把它们赶回家！10棵菜全没了就输了。"},
make(){const g={running:false},CS=40,COLS=9,ROWS=10,TOP=40;
 const PATH=[[0,1],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[7,1],[7,2],[7,3],[6,3],[5,3],[4,3],[3,3],[2,3],[1,3],[1,4],[1,5],[1,6],[2,6],[3,6],[4,6],[5,6],[6,6],[7,6],[7,7],[7,8],[6,8],[5,8],[4,8],[3,8],[3,9]];
 const onPath=new Set(PATH.map(([c,r])=>r*COLS+c));const pts=PATH.map(([c,r])=>({x:c*CS+CS/2,y:TOP+r*CS+CS/2}));pts.unshift({x:-20,y:pts[0].y});pts.push({x:pts[pts.length-1].x,y:H+20});
 g.reset=()=>{g.tw=[];g.en=[];g.sh=[];g.fx=[];g.coins=30;g.lives=10;g.wave=0;g.spawn=0;g.left=0;g.cool=150;g.t=0;g.msg="";g.score=0};
 g.startWave=()=>{g.wave++;g.left=6+g.wave*2;g.spawn=0;g.hp=8+g.wave*4;g.spd=.7+Math.min(.9,g.wave*.05);g.hud()};
 g.step=()=>{g.t++;
  if(g.left==0&&!g.en.length){if(g.cool>0){g.cool--;if(g.cool==0)g.startWave()}else{g.cool=150;g.coins+=5+g.wave}}
  if(g.left>0&&--g.spawn<=0){g.en.push({d:0,hp:g.hp,mx:g.hp,sp:g.spd*(.85+Math.random()*.3),run:0});g.left--;g.spawn=48}
  for(const e of g.en){if(e.run){e.run--;continue}e.d+=e.sp;let s=e.d,i=0;while(i<pts.length-1){const L=Math.hypot(pts[i+1].x-pts[i].x,pts[i+1].y-pts[i].y);if(s<=L){const f=s/L;e.x=pts[i].x+(pts[i+1].x-pts[i].x)*f;e.y=pts[i].y+(pts[i+1].y-pts[i].y)*f;e.a=Math.atan2(pts[i+1].y-pts[i].y,pts[i+1].x-pts[i].x);break}s-=L;i++}
   if(i>=pts.length-1){e.gone=1;g.lives--;g.fx.push({x:pts[pts.length-2].x,y:H-30,t:0,s:"🥕"});g.hud();if(g.lives<=0)return g.end()}}
  for(const t of g.tw){if(t.cd>0){t.cd--;continue}const rng=62+t.lv*14;let tg=null,bd=-1;for(const e of g.en){if(e.gone||e.x==null)continue;if(Math.hypot(e.x-t.x,e.y-t.y)<rng&&e.d>bd){bd=e.d;tg=e}}
   if(tg){g.sh.push({x:t.x,y:t.y,e:tg,dm:2+t.lv*1.5});t.cd=Math.max(10,26-t.lv*5);t.ang=Math.atan2(tg.y-t.y,tg.x-t.x)}}
  for(const s of g.sh){const dx=s.e.x-s.x,dy=s.e.y-s.y,d=Math.hypot(dx,dy);if(d<8||s.e.gone){if(!s.e.gone){s.e.hp-=s.dm;s.e.run=4;if(s.e.hp<=0){s.e.gone=1;g.coins+=2;g.score+=1;g.fx.push({x:s.e.x,y:s.e.y,t:0,s:"💨"})}}s.done=1;g.fx.push({x:s.x,y:s.y,t:0,s:"·"})}else{s.x+=dx/d*7;s.y+=dy/d*7}}
  g.sh=g.sh.filter(s=>!s.done);g.en=g.en.filter(e=>!e.gone);g.fx.forEach(f=>f.t++);g.fx=g.fx.filter(f=>f.t<30);
  if(g.t%10==0)g.hud()};
 g.tap=(px,py)=>{const c=Math.floor(px/CS),r=Math.floor((py-TOP)/CS);if(c<0||c>=COLS||r<0||r>=ROWS)return;const k=r*COLS+c;if(onPath.has(k))return;
  const t=g.tw.find(t=>t.k==k);if(t){if(t.lv<3&&g.coins>=15){g.coins-=15;t.lv++;g.fx.push({x:t.x,y:t.y-20,t:0,s:"⬆"})}else g.msg=t.lv>=3?"MAX":"💰";}
  else if(g.coins>=10){g.coins-=10;g.tw.push({k,x:c*CS+CS/2,y:TOP+r*CS+CS/2,lv:1,cd:0,ang:0})}else g.msg="💰";g.hud()};
 g.key=()=>{};
 g.hud=()=>hud(`🌊 <b>${g.wave}</b> · 🪙 <b>${g.coins}</b> · 🥕 <b>${Math.max(0,g.lives)}</b>`,`${T.best} <b>${store.get("veggiedef")}</b>`);
 g.end=()=>{g.running=false;const sc=g.wave;if(sc>store.get("veggiedef"))store.set("veggiedef",sc);g.hud();overlay(T.over,`${{vi:"Bạn giữ vườn được",en:"You held out for",zh:"你守住了"}[LANG]||"Waves"} ${sc} ${{vi:"đợt",en:"waves",zh:"波"}[LANG]||"waves"}`,T.again)};
 g.score=0;
 const possum=(e)=>{x.save();x.translate(e.x,e.y);x.rotate(e.a||0);const wob=Math.sin(g.t/4+e.d)*1.5;
  x.strokeStyle="#5a5048";x.lineWidth=3;x.beginPath();x.moveTo(-10,0);x.quadraticCurveTo(-20,8+wob,-16,14);x.stroke();
  x.fillStyle=e.run?"#9db7c6":"#8a8178";x.beginPath();x.ellipse(0,0,11,8,0,0,7);x.fill();x.beginPath();x.ellipse(10,0,6,5.5,0,0,7);x.fill();
  x.fillStyle="#f1c9b8";x.beginPath();x.arc(9,-5,2.6,0,7);x.arc(9,5,2.6,0,7);x.fill();x.fillStyle="#1d1a17";x.beginPath();x.arc(13,-2,1.3,0,7);x.arc(13,2,1.3,0,7);x.arc(16,0,1.4,0,7);x.fill();x.restore();
  const w=20*Math.max(0,e.hp/e.mx);x.fillStyle=C.line;x.fillRect(e.x-10,e.y-16,20,3);x.fillStyle=C.acc;x.fillRect(e.x-10,e.y-16,w,3)};
 g.draw=()=>{x.fillStyle="#cfe3b0";x.fillRect(0,0,W,H);
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const k=r*COLS+c,X=c*CS,Y=TOP+r*CS;if(onPath.has(k)){x.fillStyle="#e7cf9f";x.fillRect(X,Y,CS,CS)}else{x.fillStyle=(r+c)%2?"#c4dba2":"#cfe3b0";x.fillRect(X,Y,CS,CS)}}
  x.fillStyle="#7a5a3a";x.fillRect(0,0,W,TOP);x.fillStyle="#fff";x.font="600 13px system-ui";x.textAlign="left";x.textBaseline="middle";
  x.fillText(g.left>0||g.en.length?`🦡 ×${g.left+g.en.length}`:`⏳ ${Math.ceil(g.cool/60)}s`,10,TOP/2);x.textAlign="right";x.fillText("🥕".repeat(Math.max(0,g.lives)),W-8,TOP/2);
  x.textAlign="center";x.font="22px serif";x.fillText("🏡",pts[pts.length-2].x,H-14);
  for(const t of g.tw){x.save();x.translate(t.x,t.y);x.fillStyle=C.card;x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.arc(0,0,13,0,7);x.fill();x.stroke();
   x.rotate(t.ang);x.fillStyle="#2f8fd8";rr(0,-4,16,8,4);x.fill();x.restore();for(let i=0;i<t.lv;i++){x.fillStyle=C.acc;x.beginPath();x.arc(t.x-6+i*6,t.y+18,2.4,0,7);x.fill()}}
  for(const e of g.en)if(e.x!=null)possum(e);
  for(const s of g.sh){x.fillStyle="#57b6f0";x.beginPath();x.arc(s.x,s.y,3.2,0,7);x.fill()}
  for(const f of g.fx){x.globalAlpha=1-f.t/30;x.font="16px serif";x.fillText(f.s=="·"?"💧":f.s,f.x,f.y-f.t*.6);x.globalAlpha=1}
  if(g.msg){x.fillStyle=C.acc;x.font="700 14px system-ui";x.fillText(g.msg=="💰"?({vi:"Chưa đủ xu",en:"Not enough coins",zh:"金币不足"}[LANG]||"Not enough coins"):"MAX",W/2,TOP+16);if(g.t%90==0)g.msg=""}};
 g.pad=[];return g}});
