// Giữ ao khỏi cóc mía: tower defence lite
EXTRA.push({id:"toads",title:{vi:"🐸 Giữ ao khỏi cóc mía",en:"🐸 Keep the toads from the pond",zh:"🐸 守护池塘挡蔗蟾"},
intro:{vi:"Đàn cóc mía theo lối đất tiến về ao. Chạm ô cỏ để đặt vòi phun nước (10 xu), chạm vòi đã có để nâng cấp (15 xu). Nước làm cóc quay đầu về nhà. Để lọt 10 con là thua.",en:"Cane toads hop along the dirt track to the pond. Tap grass to place a sprinkler (10 coins), tap a sprinkler to upgrade it (15 coins). The water sends toads hopping home. Let 10 through and you lose.",zh:"蔗蟾沿着土路跳向池塘。点草地放置洒水器（10金币），点已有洒水器升级（15金币）。水会把蔗蟾赶回家。漏过10只就输了。"},
make(){const g={running:false},TS=40,CO=9,RO=12,WP=[[0,1],[7,1],[7,4],[1,4],[1,7],[7,7],[7,10],[-1,10]],
 WV={vi:"Đợt",en:"Wave",zh:"波"},CN={vi:"Xu",en:"Coins",zh:"金币"},LF={vi:"Ao",en:"Pond",zh:"池塘"},t=o=>o[LANG]||o.en;
 const path=new Set();for(let i=0;i<WP.length-1;i++){let [c,r]=WP[i];const [c2,r2]=WP[i+1];while(c!=c2||r!=r2){path.add(c+","+r);c+=Math.sign(c2-c);r+=Math.sign(r2-r)}path.add(c2+","+r2)}
 const P=WP.map(([c,r])=>({x:c*TS+TS/2,y:r*TS+TS/2}));
 g.reset=()=>{g.wave=0;g.coins=30;g.life=10;g.tw=[];g.td=[];g.sh=[];g.fx=[];g.next=1;g.left=0;g.gap=90;g.score=0};
 g.startWave=()=>{g.wave++;g.left=5+g.wave*2;g.spawnT=0;g.hp=2+g.wave*1.2;g.sp=.55+g.wave*.05;g.hud()};
 g.step=()=>{if(!g.left&&!g.td.length){if(--g.gap<=0){if(g.wave)g.coins+=5+g.wave;g.startWave();g.gap=120}}
  if(g.left&&--g.spawnT<=0){g.td.push({x:P[0].x-TS,y:P[0].y,i:1,hp:g.hp,mx:g.hp,h:0});g.left--;g.spawnT=Math.max(22,46-g.wave*2)}
  g.td.forEach(d=>{const q=P[d.i],dx=q.x-d.x,dy=q.y-d.y,l=Math.hypot(dx,dy);d.h+=.25;if(l<g.sp){d.x=q.x;d.y=q.y;d.i++}else{d.x+=dx/l*g.sp;d.y+=dy/l*g.sp}
   if(d.i>=P.length){d.out=1;g.life--;g.hud()}});
  g.td=g.td.filter(d=>!d.out&&d.hp>0);if(g.life<=0)return g.end();
  g.tw.forEach(w=>{if(w.cd>0){w.cd--;return}const rg=70+w.lv*10;let best=null,bi=-1;g.td.forEach(d=>{const dd=Math.hypot(d.x-w.x,d.y-w.y);if(dd<rg&&d.i>bi){best=d;bi=d.i}});
   if(best){w.cd=Math.max(12,34-w.lv*7);g.sh.push({x:w.x,y:w.y,d:best,dm:w.lv});w.a=Math.atan2(best.y-w.y,best.x-w.x)}});
  g.sh.forEach(s=>{const dx=s.d.x-s.x,dy=s.d.y-s.y,l=Math.hypot(dx,dy);if(l<6||s.d.hp<=0||s.d.out){if(s.d.hp>0&&!s.d.out){s.d.hp-=s.dm;if(s.d.hp<=0){g.coins+=2;g.score++;g.fx.push({x:s.d.x,y:s.d.y,a:1});g.hud()}}s.done=1}else{s.x+=dx/l*7;s.y+=dy/l*7}});
  g.sh=g.sh.filter(s=>!s.done);g.fx.forEach(f=>{f.a-=.03;f.y-=.6});g.fx=g.fx.filter(f=>f.a>0)};
 g.tap=(px,py)=>{const c=px/TS|0,r=py/TS|0;if(c<0||r<0||c>=CO||r>=RO||path.has(c+","+r))return;const w=g.tw.find(w=>w.c==c&&w.r==r);
  if(w){if(w.lv<3&&g.coins>=15){g.coins-=15;w.lv++}}else if(g.coins>=10){g.coins-=10;g.tw.push({c,r,x:c*TS+TS/2,y:r*TS+TS/2,lv:1,cd:0,a:0})}g.hud()};
 g.key=()=>{};
 g.hud=()=>hud(`${t(WV)} <b>${g.wave}</b> · ${t(CN)} <b>${g.coins}</b> · ${t(LF)} <b>${"♥".repeat(Math.max(0,g.life))}</b>`,`${T.best} <b>${store.get("toads")}</b>`);
 g.end=()=>{g.running=false;const s=Math.max(0,g.wave-1);if(s>store.get("toads"))store.set("toads",s);g.hud();overlay(T.over,`${t(WV)}: ${g.wave} · 🐸 ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle="#9ccc65";x.fillRect(0,0,W,H);x.fillStyle="rgba(255,255,255,.12)";for(let r=0;r<RO;r++)for(let c=0;c<CO;c++)if((r+c)%2)x.fillRect(c*TS,r*TS,TS,TS);
  x.strokeStyle="#c9a26b";x.lineWidth=TS-6;x.lineJoin="round";x.lineCap="round";x.beginPath();x.moveTo(P[0].x-TS,P[0].y);P.forEach(q=>x.lineTo(q.x,q.y));x.stroke();
  x.strokeStyle="#b48a55";x.lineWidth=2;x.setLineDash([4,10]);x.beginPath();x.moveTo(P[0].x-TS,P[0].y);P.forEach(q=>x.lineTo(q.x,q.y));x.stroke();x.setLineDash([]);x.lineCap="butt";
  x.fillStyle="#4fc3f7";x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.ellipse(14,10*TS+TS/2,30,26,0,0,7);x.fill();x.stroke();
  g.tw.forEach(w=>{x.fillStyle="#fff";x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.arc(w.x,w.y,13,0,7);x.fill();x.stroke();x.save();x.translate(w.x,w.y);x.rotate(w.a);x.fillStyle=C.acc;rr(2,-4,14,8,3);x.fill();x.restore();
   x.fillStyle=C.ink;for(let k=0;k<w.lv;k++){x.beginPath();x.arc(w.x-6+k*6,w.y+19,2,0,7);x.fill()}});
  g.sh.forEach(s=>{x.fillStyle="#0a84ff";x.beginPath();x.arc(s.x,s.y,3.5,0,7);x.fill()});
  g.td.forEach(d=>{const hop=Math.abs(Math.sin(d.h))*4;x.fillStyle="#8d6e3f";x.strokeStyle=C.ink;x.lineWidth=1.5;x.beginPath();x.ellipse(d.x,d.y-hop,11,9,0,0,7);x.fill();x.stroke();
   x.fillStyle="#fff";x.beginPath();x.arc(d.x-4,d.y-7-hop,3,0,7);x.arc(d.x+4,d.y-7-hop,3,0,7);x.fill();x.fillStyle=C.ink;x.beginPath();x.arc(d.x-4,d.y-7-hop,1.3,0,7);x.arc(d.x+4,d.y-7-hop,1.3,0,7);x.fill();
   x.fillStyle=C.acc;x.fillRect(d.x-10,d.y+11,20*Math.max(0,d.hp/d.mx),3)});
  g.fx.forEach(f=>{x.globalAlpha=f.a;x.font="16px serif";x.textAlign="center";x.fillText("💦",f.x,f.y);x.globalAlpha=1});
  if(!g.left&&!g.td.length&&g.running){x.fillStyle="rgba(0,0,0,.55)";x.font="700 16px system-ui";x.textAlign="center";x.fillText(`${t(WV)} ${g.wave+1} …`,W/2,H-12)}};
 g.pad=[];return g}});
