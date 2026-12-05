// Nhớ chuỗi: simon-style memory sequence with four bush birds
EXTRA.push({id:"simon",title:{vi:"🎵 Nhớ tiếng chim",en:"🎵 Bird song memory",zh:"🎵 记住鸟鸣"},
intro:{vi:"Bốn chú chim sẽ hót theo một thứ tự. Xem kỹ rồi chạm lại đúng thứ tự đó. Mỗi lượt chuỗi dài thêm một nốt.",en:"Four birds sing in an order. Watch, then tap them back in the same order. Each round the song gets one note longer.",zh:"四只鸟会按顺序鸣叫。仔细看，然后按相同顺序点击。每轮多一个音符。"},
make(){const g={running:false},B=[{c:"#ff5a36",f:330},{c:"#30b158",f:392},{c:"#0a84ff",f:494},{c:"#ffcc00",f:587}],R=78,POS=[[W/2-85,170],[W/2+85,170],[W/2-85,330],[W/2+85,330]];let ac=null;
 function beep(f){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),v=ac.createGain();o.type="sine";o.frequency.value=f;v.gain.setValueAtTime(.15,ac.currentTime);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.35);o.connect(v);v.connect(ac.destination);o.start();o.stop(ac.currentTime+.36)}catch(e){}}
 g.reset=()=>{g.seq=[];g.lit=Array(4).fill(0);g.i=0;g.mode="show";g.t=40;g.score=0;g.seq.push(Math.random()*4|0)};
 function light(k){g.lit[k]=1;beep(B[k].f)}
 g.step=()=>{g.lit=g.lit.map(v=>Math.max(0,v-.05));if(g.mode=="show"){if(--g.t<=0){if(g.i<g.seq.length){light(g.seq[g.i]);g.i++;g.t=Math.max(14,32-g.seq.length)}else{g.mode="play";g.i=0}}}
  else if(g.mode=="next"&&--g.t<=0){g.seq.push(Math.random()*4|0);g.i=0;g.mode="show";g.t=30}};
 g.tap=(px,py)=>{if(g.mode!="play")return;const k=POS.findIndex(p=>Math.hypot(px-p[0],py-p[1])<R);if(k<0)return;light(k);
  if(k!=g.seq[g.i]){g.mode="over";setTimeout(()=>g.end(),500);return}g.i++;if(g.i==g.seq.length){g.score=g.seq.length;g.hud();g.mode="next";g.t=45}};
 g.key=k=>{const n=+k;if(n>=1&&n<=4)g.tap(...POS[n-1])};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b>`,`${T.best} <b>${store.get("simon")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("simon"))store.set("simon",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.strokeStyle=C.line;x.lineWidth=6;x.lineCap="round";x.beginPath();x.moveTo(30,250);x.quadraticCurveTo(W/2,236,W-30,250);x.stroke();
  B.forEach((b,k)=>{const[cx,cy]=POS[k],v=g.lit[k],s=1+v*.08;x.save();x.translate(cx,cy);x.scale(s,s);
   if(v>0){x.fillStyle=b.c;x.globalAlpha=.18*v;x.beginPath();x.arc(0,0,R+14,0,7);x.fill();x.globalAlpha=1}
   x.fillStyle=v>.1?b.c:C.paper;x.strokeStyle=b.c;x.lineWidth=4;x.beginPath();x.arc(0,0,R-8,0,7);x.fill();x.stroke();
   x.fillStyle=v>.1?"#fff":b.c;x.beginPath();x.ellipse(0,6,26,22,0,0,7);x.fill();x.beginPath();x.arc(14,-14,13,0,7);x.fill();
   x.fillStyle=v>.1?b.c:C.ink;x.beginPath();x.arc(18,-16,3,0,7);x.fill();x.fillStyle="#f6a623";x.beginPath();x.moveTo(26,-14);x.lineTo(36,-10+(v>.1?4:0));x.lineTo(26,-8);x.fill();
   if(v>.1){x.strokeStyle=b.c;x.lineWidth=3;for(let i=0;i<3;i++){x.beginPath();x.arc(30,-30,10+i*8,-.9,-.1);x.stroke()}}x.restore()});
  x.fillStyle=C.mute;x.font="600 14px sans-serif";x.textAlign="center";x.fillText(g.mode=="show"?{vi:"Nghe và nhìn…",en:"Watch and listen…",zh:"注意看和听…"}[LANG]:g.mode=="play"?{vi:"Đến lượt bạn",en:"Your turn",zh:"轮到你了"}[LANG]+` (${g.i}/${g.seq.length})`:"",W/2,440)};
 g.pad=[];return g}});
