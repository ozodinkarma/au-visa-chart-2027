// Tìm ô lệch màu: spot the one tile with a slightly different shade (classic colour-vision genre, own art)
EXTRA.push({id:"odd",title:{vi:"🎨 Tìm ô lệch màu",en:"🎨 Spot the odd tile",zh:"🎨 找不同色块"},
intro:{vi:"Có một ô màu hơi khác các ô còn lại. Chạm đúng ô đó để lên cấp, lưới sẽ to hơn và màu khó phân biệt hơn. Bạn có 60 giây; chạm sai bị trừ 3 giây.",en:"One tile is a slightly different shade. Tap it to level up; the grid grows and the colours get closer. You have 60 seconds; a wrong tap costs 3 seconds.",zh:"有一个色块颜色略有不同。点中它即可升级，网格会变大、颜色更接近。你有60秒；点错扣3秒。"},
make(){const g={running:false},TOP=40,SZ=W-24;
 g.reset=()=>{g.lv=0;g.time=60*60;g.shake=0;g.pop=0;next()};
 function next(){g.n=Math.min(8,2+Math.floor(g.lv/3));g.hue=Math.random()*360;g.sat=55+Math.random()*25;g.li=50+Math.random()*15;g.diff=Math.max(4,24-g.lv*.9);g.odd=Math.random()*g.n*g.n|0;g.pop=10}
 const col=(d)=>`hsl(${g.hue},${g.sat}%,${g.li+d}%)`;
 g.tap=(px,py)=>{const c=SZ/g.n,i=Math.floor((px-12)/c),j=Math.floor((py-TOP)/c);if(i<0||j<0||i>=g.n||j>=g.n)return;if(j*g.n+i==g.odd){g.lv++;next()}else{g.time-=180;g.shake=12}g.hud()};
 g.step=()=>{g.time--;if(g.shake>0)g.shake--;if(g.pop>0)g.pop--;if(g.time%60==0)g.hud();if(g.time<=0)g.end()};
 g.hud=()=>hud(`${{vi:"Cấp",en:"Level",zh:"关卡"}[LANG]||"Level"} <b>${g.lv}</b> · ⏱ <b>${Math.max(0,Math.ceil(g.time/60))}</b>`,`${T.best} <b>${store.get("odd")}</b>`);
 g.end=()=>{g.running=false;if(g.lv>store.get("odd"))store.set("odd",g.lv);g.hud();overlay(T.over,`${{vi:"Cấp",en:"Level",zh:"关卡"}[LANG]||"Level"}: ${g.lv}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);const c=SZ/g.n,gap=Math.max(3,10-g.n),sc=1-g.pop*.02;x.save();x.translate(W/2+(g.shake?Math.sin(g.shake*2)*5:0),TOP+SZ/2);x.scale(sc,sc);x.translate(-W/2,-(TOP+SZ/2));
  for(let k=0;k<g.n*g.n;k++){const i=k%g.n,j=k/g.n|0;x.fillStyle=k==g.odd?col(g.diff*(g.li>58?-1:1)/2.2):col(0);rr(12+i*c+gap/2,TOP+j*c+gap/2,c-gap,c-gap,Math.max(6,c*.18));x.fill()}x.restore();
  const t=Math.max(0,g.time/3600);x.fillStyle=C.line;rr(12,TOP+SZ+20,SZ,10,5);x.fill();x.fillStyle=t<.2?C.acc:C.ink;rr(12,TOP+SZ+20,SZ*t,10,5);x.fill()};
 g.key=()=>{};g.pad=[];return g}});
