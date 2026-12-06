// Giữ vườn rau: tower-defence lite, place sprinklers to stop snails reaching the veggie patch
EXTRA.push({id:"garden",title:{vi:"🥬 Giữ vườn rau sau nhà",en:"🥬 Save the backyard veggies",zh:"🥬 守护后院菜园"},
intro:{vi:"Ốc sên và sâu bò theo lối đi tới luống rau. Chạm ô cỏ trống để đặt vòi phun (10 xu), chạm vòi phun để nâng cấp (15 xu, tối đa cấp 3). Mỗi con bị đuổi đi được 2 xu. Để lọt 10 con là mất vườn!",en:"Snails and grubs crawl along the path to the veggie patch. Tap an empty grass tile to place a sprinkler (10 coins); tap a sprinkler to upgrade it (15 coins, up to level 3). Each pest shooed away earns 2 coins. Let 10 through and the garden's gone!",zh:"蜗牛和毛虫沿小路爬向菜地。点空草地放置洒水器（10金币），点洒水器升级（15金币，最高3级）。每赶走一只害虫得2金币。漏掉10只菜园就完了！"},
make(){const g={running:false},S=40,CO=9,RO=11,OY=20;
 const WP=[[-1,1],[7,1],[7,4],[1,4],[1,7],[7,7],[7,9],[4,9],[4,11]];
 const path=new Set();for(let k=0;k<WP.length-1;k++){let[a,b]=WP[k];const[c,d]=WP[k+1];while(a!=c||b!=d){if(a>=0&&b<RO)path.add(a+","+b);a+=Math.sign(c-a);b+=Math.sign(d-b)}}
 const ctr=(c,r)=>({x:c*S+S/2,y:OY+r*S+S/2});
 g.reset=()=>{g.tw=[];g.en=[];g.sh=[];g.coins=30;g.lives=10;g.wave=0;g.t=0;g.spawn=0;g.left=0;g.gap=120;g.score=0;g.msg=null};
 g.next=()=>{g.wave++;g.left=6+g.wave*2;g.spawn=0;g.gap=Math.max(26,60-g.wave*2)};
 g.step=()=>{g.t++;if(!g.left&&!g.en.length){if(--g.gap<=0)g.next()}
  else if(g.left&&--g.spawn<=0){g.spawn=g.gap;g.left--;const boss=g.wave%5==0&&g.left==0,hp=(3+g.wave*1.6)*(boss?6:1);g.en.push({k:0,d:0,hp,max:hp,sp:boss?.45:.7+Math.min(.6,g.wave*.03),e:boss?"🐛":g.wave%2?"🐌":"🦗",boss})}
  for(const e of g.en){e.d+=e.sp;while(e.k<WP.length-1){const[a,b]=WP[e.k],[c,d]=WP[e.k+1],L=Math.abs(c-a)+Math.abs(d-b);if(e.d<L*S)break;e.d-=L*S;e.k++}
   if(e.k>=WP.length-1){e.out=1;g.lives-=e.boss?3:1;g.hud();continue}const[a,b]=WP[e.k],[c,d]=WP[e.k+1],f=e.d/S;e.x=(a+Math.sign(c-a)*f)*S+S/2;e.y=OY+(b+Math.sign(d-b)*f)*S+S/2}
  g.en=g.en.filter(e=>!e.out&&e.hp>0);if(g.lives<=0)return g.end();
  for(const t of g.tw){if(t.cd>0){t.cd--;continue}const p=ctr(t.c,t.r),rg=S*(1.6+t.lv*.5);let tg=null,best=-1;for(const e of g.en){if(e.x==null)continue;const pr=e.k*1000+e.d;if(Math.hypot(e.x-p.x,e.y-p.y)<rg&&pr>best){best=pr;tg=e}}
   if(tg){t.cd=Math.max(14,34-t.lv*6);g.sh.push({x:p.x,y:p.y,tg,dm:1+t.lv*.9})}}
  for(const s of g.sh){const e=s.tg;if(e.hp<=0||e.out){s.done=1;continue}const dx=e.x-s.x,dy=e.y-s.y,dist=Math.hypot(dx,dy);if(dist<8){e.hp-=s.dm;s.done=1;if(e.hp<=0){g.coins+=e.boss?15:2;g.score+=e.boss?50:5;g.hud()}}else{s.x+=dx/dist*6;s.y+=dy/dist*6}}
  g.sh=g.sh.filter(s=>!s.done);if(g.msg&&--g.msg.t<=0)g.msg=null};
 g.tap=(X,Y)=>{const c=Math.floor(X/S),r=Math.floor((Y-OY)/S);if(c<0||r<0||c>=CO||r>=RO||path.has(c+","+r))return;const t=g.tw.find(t=>t.c==c&&t.r==r),p=ctr(c,r);
  if(t){if(t.lv>=3)return;if(g.coins<15)return g.say("−",p);g.coins-=15;t.lv++;g.say("▲",p)}else{if(g.coins<10)return g.say("−",p);g.coins-=10;g.tw.push({c,r,lv:1,cd:0});g.say("+",p)}g.hud()};
 g.say=(s,p)=>{g.msg={s,x:p.x,y:p.y,t:30}};
 g.hud=()=>hud(`🪙 <b>${g.coins}</b> · ♥ <b>${Math.max(0,g.lives)}</b> · ${{vi:"Đợt",en:"Wave",zh:"波次"}[LANG]||"Wave"} <b>${g.wave}</b>`,`${T.best} <b>${store.get("garden")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("garden"))store.set("garden",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score} · ${{vi:"Đợt",en:"Wave",zh:"波次"}[LANG]||"Wave"} ${g.wave}`,T.again)};
 g.draw=()=>{x.fillStyle="#cfe3b4";x.fillRect(0,0,W,H);for(let r=0;r<RO;r++)for(let c=0;c<CO;c++){if((r+c)%2){x.fillStyle="#c4dba7";x.fillRect(c*S,OY+r*S,S,S)}}
  path.forEach(k=>{const[c,r]=k.split(",").map(Number);x.fillStyle="#efe2c4";rr(c*S+2,OY+r*S+2,S-4,S-4,10);x.fill()});
  x.fillStyle="#7a5230";rr(4*S-30,OY+RO*S-12,S+60,26,8);x.fill();x.font="18px serif";x.textAlign="center";x.textBaseline="middle";x.fillText("🥬🥕🥬",4*S+S/2,OY+RO*S+1);
  g.tw.forEach(t=>{const p=ctr(t.c,t.r);x.fillStyle="rgba(43,179,163,.10)";x.beginPath();x.arc(p.x,p.y,S*(1.6+t.lv*.5),0,7);x.fill();x.fillStyle="#fff";x.strokeStyle=C.ink;x.lineWidth=2;rr(p.x-15,p.y-15,30,30,9);x.fill();x.stroke();
   x.fillStyle="#2bb3a3";x.beginPath();x.arc(p.x,p.y,7+t.lv,0,7);x.fill();x.fillStyle=C.acc;for(let k=0;k<t.lv;k++){x.beginPath();x.arc(p.x-8+k*8,p.y+11,2.2,0,7);x.fill()}});
  g.sh.forEach(s=>{x.fillStyle="#3aa0ff";x.beginPath();x.arc(s.x,s.y,3.2,0,7);x.fill()});
  g.en.forEach(e=>{if(e.x==null)return;x.font=`${e.boss?28:20}px serif`;x.fillText(e.e,e.x,e.y);x.fillStyle="rgba(0,0,0,.2)";x.fillRect(e.x-12,e.y-17,24,4);x.fillStyle=C.acc;x.fillRect(e.x-12,e.y-17,24*Math.max(0,e.hp/e.max),4)});
  if(g.msg){x.globalAlpha=g.msg.t/30;x.fillStyle=C.ink;x.font="700 18px -apple-system,sans-serif";x.fillText(g.msg.s,g.msg.x,g.msg.y-20-(30-g.msg.t));x.globalAlpha=1}
  if(!g.left&&!g.en.length&&g.running){x.fillStyle=C.ink;x.font="700 15px -apple-system,sans-serif";x.fillText(`${{vi:"Đợt",en:"Wave",zh:"波次"}[LANG]||"Wave"} ${g.wave+1}…`,W/2,OY+S*2.5)}};
 g.key=()=>{};g.pad=[];return g}});
