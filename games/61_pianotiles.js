// Phím đàn tre: falling-tile rhythm tapper; tap the dark bamboo keys from the bottom up, never the pale ones; speed keeps rising, own art
EXTRA.push({id:"pianotiles",title:{vi:"🎹 Phím đàn tre",en:"🎹 Bamboo keys",zh:"🎹 竹键快点"},
intro:{vi:"Các phím tre sẫm màu trôi xuống. Chạm đúng phím sẫm thấp nhất, theo thứ tự từ dưới lên. Chạm nhầm ô sáng hoặc để phím sẫm trôi qua đáy là thua. Càng chơi càng nhanh!",en:"Dark bamboo keys scroll down. Tap the lowest dark key each time, in order from the bottom up. Tap a pale tile or let a dark key slip past the bottom and it's over. It keeps speeding up!",zh:"深色竹键不断向下滚动。每次点击最下面的深色键，从下往上依次点。点到浅色格或让深色键滑出底部就输了。速度会越来越快！"},
make(){const g={running:false},CO=4,CW=W/CO,TH=118,tr=o=>o[LANG]||o.en,NOTES=["do","re","mi","fa","sol","la","ti"];
 g.reset=()=>{g.rows=[];for(let i=0;i<6;i++)g.rows.push({col:Math.random()*CO|0,y:H-TH*(i+1)-TH,hit:false});g.score=0;g.sp=2.4;g.flash=null;g.started=false;g.fx=[]};
 g.step=()=>{if(!g.started)return;g.sp=Math.min(9,2.4+g.score*.045);g.rows.forEach(r=>r.y+=g.sp);
  const top=g.rows[g.rows.length-1];if(top.y>-TH)g.rows.push({col:Math.random()*CO|0,y:top.y-TH,hit:false});
  const low=g.rows.find(r=>!r.hit);if(low&&low.y>H){g.flash={x:low.col*CW,y:H-TH,t:0};g.end();return}
  g.rows=g.rows.filter(r=>r.y<H+TH);g.fx.forEach(f=>f.t++);g.fx=g.fx.filter(f=>f.t<20)};
 g.tap=(px,py)=>{const c=Math.floor(px/CW),low=g.rows.find(r=>!r.hit);if(!low)return;
  if(c==low.col&&py>low.y-20&&py<low.y+TH+20){low.hit=true;g.started=true;g.score++;g.fx.push({x:c*CW+CW/2,y:low.y+TH/2,t:0,n:NOTES[g.score%7]});g.hud()}
  else{g.flash={x:c*CW,y:Math.floor(py/TH)*TH,t:0};g.end()}};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ${tr({vi:"Tốc độ",en:"Speed",zh:"速度"})} <b>${(g.sp||2.4).toFixed(1)}</b>`,`${T.best} <b>${store.get("pianotiles")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("pianotiles"))store.set("pianotiles",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.strokeStyle=C.line;x.lineWidth=1;for(let i=1;i<CO;i++){x.beginPath();x.moveTo(i*CW,0);x.lineTo(i*CW,H);x.stroke()}
  g.rows.forEach(r=>{const X=r.col*CW+4,Y=r.y+4,w=CW-8,h=TH-8;if(r.hit){x.fillStyle="rgba(48,177,88,.18)";rr(X,Y,w,h,12);x.fill();return}
   const gr=x.createLinearGradient(X,0,X+w,0);gr.addColorStop(0,"#3d5a3a");gr.addColorStop(.5,"#567a4f");gr.addColorStop(1,"#2f4a2d");x.fillStyle=gr;rr(X,Y,w,h,12);x.fill();
   x.strokeStyle="rgba(255,255,255,.25)";x.lineWidth=2;x.beginPath();x.moveTo(X+6,Y+h*.33);x.lineTo(X+w-6,Y+h*.33);x.moveTo(X+6,Y+h*.7);x.lineTo(X+w-6,Y+h*.7);x.stroke()});
  const low=g.rows.find(r=>!r.hit);if(low&&!g.started){x.fillStyle="#fff";x.font="800 16px system-ui";x.textAlign="center";x.textBaseline="middle";x.fillText(tr({vi:"Bắt đầu",en:"Start",zh:"开始"}),low.col*CW+CW/2,low.y+TH/2)}
  g.fx.forEach(f=>{x.globalAlpha=1-f.t/20;x.fillStyle=C.acc;x.font="800 18px system-ui";x.textAlign="center";x.fillText("♪ "+f.n,f.x,f.y-f.t*2);x.globalAlpha=1});
  if(g.flash){x.fillStyle="rgba(255,90,54,.55)";x.fillRect(g.flash.x,g.flash.y,CW,TH)}};
 g.key=k=>{const m={d:0,f:1,j:2,k:3};if(k in m){const low=g.rows.find(r=>!r.hit);if(low)g.tap(m[k]*CW+CW/2,low.y+TH/2)}};g.pad=[];return g}});
