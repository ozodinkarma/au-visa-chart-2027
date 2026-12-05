// Tắt đèn: lights-out puzzle; tapping toggles a lamp and its four neighbours
EXTRA.push({id:"lights",title:{vi:"💡 Tắt đèn đêm",en:"💡 Lights out",zh:"💡 关灯"},
intro:{vi:"Chạm một bóng đèn sẽ bật/tắt nó và bốn đèn xung quanh. Tắt hết đèn để cả khu phố đi ngủ!",en:"Tapping a lamp switches it and its four neighbours. Turn every light off so the street can sleep!",zh:"点击一盏灯会切换它和周围四盏灯。把所有灯关掉，让整条街入睡！"},
make(){const N=5,P=10,S=(W-40-P*(N-1))/N,OX=20,OY=90;const g={running:false};g.level=1;
 g.reset=()=>{g.b=Array(25).fill(0);g.glow=Array(25).fill(0);const k=2+g.level*2;for(let i=0;i<k;i++)flip(Math.random()*25|0);if(g.b.every(v=>!v))flip(12);g.moves=0};
 function flip(k){const c=k%5,r=k/5|0;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{const X=c+dx,Y=r+dy;if(X>=0&&Y>=0&&X<5&&Y<5)g.b[Y*5+X]^=1})}
 g.tap=(px,py)=>{const i=Math.floor((px-OX)/(S+P)),j=Math.floor((py-OY)/(S+P));if(i<0||j<0||i>4||j>4)return;flip(j*5+i);g.moves++;g.hud();if(g.b.every(v=>!v))setTimeout(()=>g.end(),400)};
 g.step=()=>{g.glow=g.glow.map((v,i)=>v+((g.b[i]?1:0)-v)*.2)};
 g.hud=()=>hud(`${{vi:"Màn",en:"Level",zh:"关卡"}[LANG]} <b>${g.level}</b> · ${{vi:"Bước",en:"Moves",zh:"步数"}[LANG]} <b>${g.moves}</b>`,`${T.best} <b>${store.get("lights")}</b>`);
 g.end=()=>{g.running=false;if(g.level>store.get("lights"))store.set("lights",g.level);g.level++;g.hud();overlay(T.win,`${{vi:"Sang màn",en:"Next level",zh:"下一关"}[LANG]} ${g.level}`,T.again)};
 g.draw=()=>{x.fillStyle="#1b1d24";x.fillRect(0,0,W,H);x.fillStyle="#f6f1e1";x.beginPath();x.arc(300,48,18,0,7);x.fill();x.fillStyle="#1b1d24";x.beginPath();x.arc(292,42,16,0,7);x.fill();
  g.glow.forEach((v,k)=>{const cx=OX+(k%5)*(S+P)+S/2,cy=OY+(k/5|0)*(S+P)+S/2;
   if(v>.02){const gr=x.createRadialGradient(cx,cy,4,cx,cy,S*.75);gr.addColorStop(0,`rgba(255,214,10,${.55*v})`);gr.addColorStop(1,"rgba(255,214,10,0)");x.fillStyle=gr;x.fillRect(cx-S,cy-S,2*S,2*S)}
   x.fillStyle=`rgb(${40+215*v|0},${42+170*v|0},${50+-40*v+40|0})`;rr(cx-S/2+6,cy-S/2+6,S-12,S-12,14);x.fill();x.strokeStyle="#3a3d48";x.lineWidth=2;x.stroke();
   x.fillStyle=v>.5?"#ff5a36":"#3a3d48";x.fillRect(cx-6,cy+S/2-14,12,5)});
  x.fillStyle="#8a8780";x.font="600 13px sans-serif";x.textAlign="center";x.fillText({vi:"Tắt hết đèn",en:"Turn them all off",zh:"关掉所有灯"}[LANG],W/2,OY+5*S+4*P+30)};
 g.key=()=>{};g.pad=[];return g}});
