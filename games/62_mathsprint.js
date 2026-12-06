// Tính nhẩm chớp nhoáng: true-or-false mental maths sprint; 60 seconds, each answer decides fast, streaks add time and points, levels move from adding to times tables, own art
EXTRA.push({id:"mathsprint",title:{vi:"➗ Tính nhẩm chớp nhoáng",en:"➗ Mental maths sprint",zh:"➗ 心算冲刺"},
intro:{vi:"Một phép tính hiện ra kèm đáp án. Đúng thì bấm ✔, sai thì bấm ✘ (hoặc chạm nửa phải / nửa trái màn hình, phím mũi tên → và ←). Có 60 giây; trả lời đúng liên tiếp được cộng thêm giờ. Càng lên cao phép tính càng khó.",en:"A sum appears with an answer. Tap ✔ if it's right and ✘ if it's wrong (or tap the right / left half of the screen, or press → / ←). You have 60 seconds; correct streaks add time. The sums get harder as you go.",zh:"屏幕出现一道算式和答案。对就点✔，错就点✘（也可点屏幕右半/左半，或按→/←）。共60秒，连续答对会加时。越往后题目越难。"},
make(){const g={running:false},tr=o=>o[LANG]||o.en,R=n=>Math.random()*n|0;
 function next(){const lv=g.level;let a,b,op,ans;
  if(lv<3){a=R(10)+1+lv*3;b=R(10)+1;op=Math.random()<.5?"+":"−";if(op=="−"&&b>a)[a,b]=[b,a];ans=op=="+"?a+b:a-b}
  else if(lv<6){a=R(9)+2;b=R(9)+2;op=Math.random()<.6?"×":"+";if(op=="+"){a=R(40)+10;b=R(40)+10}ans=op=="×"?a*b:a+b}
  else{const t=Math.random();if(t<.4){a=R(11)+2;b=R(11)+2;op="×";ans=a*b}else if(t<.7){b=R(9)+2;ans=R(11)+2;a=b*ans;op="÷"}else{a=R(90)+10;b=R(60)+10;op="−";if(b>a)[a,b]=[b,a];ans=a-b}}
  const truth=Math.random()<.5,shown=truth?ans:ans+[-10,-2,-1,1,2,10][R(6)];g.q={a,b,op,shown,truth:shown==ans};g.qt=0}
 g.reset=()=>{g.score=0;g.streak=0;g.level=0;g.time=60*60;g.fb=null;g.done=0;next();g.hud()};
 function answer(yes){if(!g.running)return;const ok=yes==g.q.truth;if(ok){g.done++;g.streak++;g.score+=10+Math.min(20,g.streak*2);if(g.streak%5==0)g.time+=180;g.level=Math.floor(g.done/8)}else{g.streak=0;g.time-=120}
  g.fb={ok,t:0};next();g.hud()}
 g.yes=()=>answer(true);g.no=()=>answer(false);
 g.tap=(px,py)=>{if(py<380)answer(px>W/2)};
 g.step=()=>{g.time--;g.qt++;if(g.fb&&++g.fb.t>18)g.fb=null;if(g.time%30==0)g.hud();if(g.time<=0){g.time=0;g.end()}};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ⏱ <b>${Math.ceil(g.time/60)}s</b> · 🔥 <b>${g.streak}</b>`,`${T.best} <b>${store.get("mathsprint")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("mathsprint"))store.set("mathsprint",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score} · ${tr({vi:"Đúng",en:"Correct",zh:"答对"})}: ${g.done}`,T.again)};
 g.draw=()=>{x.fillStyle=C.paper;x.fillRect(0,0,W,H);const p=Math.max(0,Math.min(1,g.time/3600));x.fillStyle=C.line;rr(30,30,W-60,10,5);x.fill();x.fillStyle=p<.2?"#ff3b30":C.acc;rr(30,30,(W-60)*p,10,5);x.fill();
  x.fillStyle=C.card;rr(30,90,W-60,190,26);x.fill();x.strokeStyle=g.fb?(g.fb.ok?"#30b158":"#ff3b30"):C.line;x.lineWidth=g.fb?4:1.5;x.stroke();
  const q=g.q,pop=Math.max(0,1-g.qt/8)*.2;x.save();x.translate(W/2,165);x.scale(1+pop,1+pop);x.fillStyle=C.ink;x.font="800 46px system-ui";x.textAlign="center";x.textBaseline="middle";x.fillText(`${q.a} ${q.op} ${q.b}`,0,0);x.restore();
  x.fillStyle=C.mute;x.font="700 34px system-ui";x.textAlign="center";x.fillText(`= ${q.shown}`,W/2,232);
  x.fillStyle="rgba(255,59,48,.10)";rr(30,300,(W-70)/2,70,18);x.fill();x.fillStyle="rgba(48,177,88,.12)";rr(W/2+5,300,(W-70)/2,70,18);x.fill();
  x.font="800 30px system-ui";x.fillStyle="#ff3b30";x.fillText("✘",30+(W-70)/4,336);x.fillStyle="#30b158";x.fillText("✔",W/2+5+(W-70)/4,336);
  x.fillStyle=C.mute;x.font="600 13px system-ui";x.fillText(tr({vi:"Cấp",en:"Level",zh:"等级"})+" "+(g.level+1),W/2,62)};
 g.key=k=>{if(k=="ArrowRight"||k=="y")g.yes();if(k=="ArrowLeft"||k=="n")g.no()};g.pad=[["✘",()=>g.no()],["✔",()=>g.yes()]];g.padBelow=true;return g}});
