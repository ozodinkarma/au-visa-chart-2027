// Tìm chữ: word search with Aussie English words and translations; tap the first and last letter of each word
EXTRA.push({id:"wordfind",title:{vi:"🔎 Tìm chữ tiếng Anh Úc",en:"🔎 Aussie word search",zh:"🔎 澳洲英语找单词"},
intro:{vi:"Tìm 6 từ tiếng Anh trong bảng chữ (ngang, dọc hoặc chéo). Chạm chữ đầu rồi chạm chữ cuối của từ. Mỗi từ có nghĩa tiếng Việt bên dưới để học luôn!",en:"Find the 6 English words hidden in the grid (across, down or diagonal). Tap the first letter, then the last. Each word shows its meaning below!",zh:"在字母表中找出6个英文单词（横、竖或斜）。先点首字母，再点末字母。每个单词下方附中文意思！"},
make(){const g={running:false},N=10,S=32,OX=(W-N*S)/2,OY=40,AB="ABCDEFGHIJKLMNOPRSTUWY";
 const WL=[["BEACH",{vi:"bãi biển",zh:"海滩"}],["KOALA",{vi:"gấu koala",zh:"考拉"}],["WATTLE",{vi:"hoa keo vàng",zh:"金合欢"}],["OUTBACK",{vi:"vùng hẻo lánh",zh:"内陆"}],["VISA",{vi:"thị thực",zh:"签证"}],["CITIZEN",{vi:"công dân",zh:"公民"}],["COUNCIL",{vi:"hội đồng địa phương",zh:"市政"}],["MEDICARE",{vi:"bảo hiểm y tế công",zh:"公共医保"}],["RENT",{vi:"tiền thuê nhà",zh:"房租"}],["SUBURB",{vi:"khu ngoại ô",zh:"郊区"}],["TRAM",{vi:"tàu điện",zh:"有轨电车"}],["SURF",{vi:"lướt sóng",zh:"冲浪"}],["EMU",{vi:"đà điểu emu",zh:"鸸鹋"}],["WOMBAT",{vi:"gấu túi wombat",zh:"袋熊"}],["VOTE",{vi:"bỏ phiếu",zh:"投票"}],["WORK",{vi:"công việc",zh:"工作"}],["SCHOOL",{vi:"trường học",zh:"学校"}],["HARBOUR",{vi:"bến cảng",zh:"海港"}],["PAVLOVA",{vi:"bánh pavlova",zh:"奶油蛋白饼"}],["TAX",{vi:"thuế",zh:"税"}],["BUSH",{vi:"rừng bụi",zh:"丛林"}],["REEF",{vi:"rạn san hô",zh:"珊瑚礁"}],["MATE",{vi:"bạn bè",zh:"朋友"}],["PARK",{vi:"công viên",zh:"公园"}]];
 const DIRS=[[1,0],[0,1],[1,1],[1,-1]];
 g.reset=()=>{g.score=0;g.round=0;g.t0=performance.now();build()};
 function build(){for(let tries=0;tries<50;tries++){const pick=[...WL].sort(()=>Math.random()-.5).slice(0,6);const gr=Array(N*N).fill("");const pl=[];let ok=true;
   for(const [w,tr] of pick){let done=false;for(let a=0;a<200&&!done;a++){const [dx,dy]=DIRS[Math.random()*4|0];const c0=Math.random()*N|0,r0=Math.random()*N|0,c1=c0+dx*(w.length-1),r1=r0+dy*(w.length-1);if(c1<0||c1>=N||r1<0||r1>=N)continue;
     let fit=true;for(let k=0;k<w.length;k++){const v=gr[(r0+dy*k)*N+c0+dx*k];if(v&&v!=w[k]){fit=false;break}}if(!fit)continue;for(let k=0;k<w.length;k++)gr[(r0+dy*k)*N+c0+dx*k]=w[k];pl.push({w,tr,c0,r0,c1,r1,f:0});done=true}if(!done){ok=false;break}}
   if(ok){g.gr=gr.map(v=>v||AB[Math.random()*AB.length|0]);g.pl=pl;g.a=-1;return}}}
 const cell=(px,py)=>{const c=Math.floor((px-OX)/S),r=Math.floor((py-OY)/S);return c<0||r<0||c>=N||r>=N?-1:r*N+c};
 g.tap=(px,py)=>{const i=cell(px,py);if(i<0)return;if(g.a<0){g.a=i;return}const a=g.a;g.a=-1;const c0=a%N,r0=a/N|0,c1=i%N,r1=i/N|0;
  const w=g.pl.find(p=>!p.f&&((p.c0==c0&&p.r0==r0&&p.c1==c1&&p.r1==r1)||(p.c0==c1&&p.r0==r1&&p.c1==c0&&p.r1==r0)));if(w){w.f=1;g.score+=w.w.length*5;g.pop=20;g.hud();if(g.pl.every(p=>p.f)){g.round++;g.score+=20;setTimeout(()=>{if(g.round>=3)g.end();else build()},700)}}else{g.a=i;g.bad=10}};
 g.step=()=>{if(g.pop)g.pop--;if(g.bad)g.bad--;g.time=(performance.now()-g.t0)/1000|0;if(g.time%1==0&&(g.lt!=g.time)){g.lt=g.time;g.hud()}};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ⏱ <b>${g.time||0}</b>`,`${(g.round||0)+1}/3 · ${T.best} <b>${store.get("wordfind")}</b>`);
 g.end=()=>{g.running=false;const sc=Math.max(0,g.score+Math.max(0,300-g.time));g.score=sc;if(sc>store.get("wordfind"))store.set("wordfind",sc);g.hud();overlay(T.win,`${T.score}: ${sc} · ⏱ ${g.time}s`,T.again)};
 const COL=["#ff5a36","#0a84ff","#30b158","#af52de","#ff9500","#00a6a6"];
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle=C.paper;rr(OX-6,OY-6,N*S+12,N*S+12,14);x.fill();
  g.pl.forEach((p,k)=>{if(!p.f)return;x.strokeStyle=COL[k];x.globalAlpha=.3;x.lineWidth=S*.78;x.lineCap="round";x.beginPath();x.moveTo(OX+p.c0*S+S/2,OY+p.r0*S+S/2);x.lineTo(OX+p.c1*S+S/2,OY+p.r1*S+S/2);x.stroke();x.globalAlpha=1});
  x.textAlign="center";x.textBaseline="middle";x.font="700 17px -apple-system,sans-serif";
  g.gr.forEach((ch,i)=>{const c=i%N,r=i/N|0,cx=OX+c*S+S/2,cy=OY+r*S+S/2;if(i==g.a){x.fillStyle=g.bad?C.acc:C.ink;x.beginPath();x.arc(cx,cy,S*.42,0,7);x.fill();x.fillStyle="#fff"}else x.fillStyle=C.ink;x.fillText(ch,cx,cy+1)});
  const y0=OY+N*S+22;g.pl.forEach((p,k)=>{const col=k%2,row=k/2|0,px=col?W*.75:W*.25,py=y0+row*36;x.fillStyle=p.f?COL[k]:C.ink;x.font="800 15px -apple-system,sans-serif";x.fillText(p.w,px,py);
   x.fillStyle=C.mute;x.font="500 12px -apple-system,sans-serif";x.fillText(LANG=="en"?"":(p.tr[LANG]||""),px,py+15);if(p.f){x.strokeStyle=COL[k];x.lineWidth=2;const tw=x.measureText(p.w).width;x.beginPath();x.moveTo(px-30,py);x.lineTo(px+30,py);x.stroke()}})};
 g.key=()=>{};g.pad=[];return g}});
