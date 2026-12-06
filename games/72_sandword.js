// Lâu đài cát: hangman-style word guess with Aussie words; each miss lets a wave wash part of the castle away
EXTRA.push({id:"sandword",title:{vi:"🏖️ Đoán chữ giữ lâu đài cát",en:"🏖️ Sandcastle word guess",zh:"🏖️ 猜词守护沙堡"},
intro:{vi:"Đoán từng chữ cái của một từ tiếng Anh về nước Úc. Mỗi lần đoán sai, sóng cuốn mất một phần lâu đài cát. Sai 6 lần là hết! Có gợi ý bằng tiếng Việt.",en:"Guess the letters of an Aussie English word. Every wrong letter lets a wave wash away part of your sandcastle. Six misses and it's gone! A hint is shown.",zh:"逐个猜出一个与澳洲有关的英文单词的字母。每猜错一次，海浪就冲走沙堡的一部分。错6次就没了！有提示。"},
make(){const g={running:false};
 const WD=[["KOALA",{vi:"Ngủ tới 20 tiếng mỗi ngày, ăn lá bạch đàn",en:"Sleeps up to 20 hours, eats gum leaves",zh:"每天睡20小时，吃桉树叶"}],
  ["WOMBAT",{vi:"Thú đào hang, phân hình khối vuông",en:"Burrowing marsupial with cube-shaped poo",zh:"会挖洞的有袋动物，便便是方的"}],
  ["PLATYPUS",{vi:"Thú mỏ vịt, đẻ trứng",en:"Duck-billed, egg-laying mammal",zh:"鸭嘴、会下蛋的哺乳动物"}],
  ["ECHIDNA",{vi:"Thú lông nhím đẻ trứng",en:"Spiny egg-laying mammal",zh:"浑身是刺、会下蛋"}],
  ["KOOKABURRA",{vi:"Chim có tiếng kêu như tiếng cười",en:"Bird whose call sounds like laughter",zh:"叫声像笑声的鸟"}],
  ["BARBIE",{vi:"Tiệc nướng kiểu Úc",en:"An Aussie barbecue",zh:"澳式烧烤"}],
  ["THONGS",{vi:"Dép tông",en:"Flip-flops, Aussie style",zh:"人字拖"}],
  ["ARVO",{vi:"Buổi chiều (tiếng lóng)",en:"Afternoon (slang)",zh:"下午（俚语）"}],
  ["BRISBANE",{vi:"Thủ phủ bang Queensland",en:"Capital of Queensland",zh:"昆士兰州首府"}],
  ["CANBERRA",{vi:"Thủ đô nước Úc",en:"Australia's capital",zh:"澳洲首都"}],
  ["ULURU",{vi:"Khối đá đỏ khổng lồ ở trung tâm nước Úc",en:"Great red rock in the Red Centre",zh:"澳洲中部的巨大红岩"}],
  ["LAMINGTON",{vi:"Bánh bông lan phủ sô-cô-la và dừa",en:"Sponge cake in chocolate and coconut",zh:"裹巧克力和椰丝的海绵蛋糕"}],
  ["PAVLOVA",{vi:"Bánh trứng đường với kem và trái cây",en:"Meringue dessert with cream and fruit",zh:"蛋白霜甜点配奶油水果"}],
  ["VEGEMITE",{vi:"Món phết bánh mì màu đen, vị mặn",en:"Salty black spread on toast",zh:"抹面包的黑色咸酱"}],
  ["CROCODILE",{vi:"Bò sát lớn ở miền Bắc",en:"Big reptile of the north",zh:"北部的大型爬行动物"}],
  ["MAGPIE",{vi:"Chim hay mổ người vào mùa xuân",en:"Bird that swoops in spring",zh:"春天会俯冲啄人的鸟"}],
  ["BILLABONG",{vi:"Hồ nước tù ven sông",en:"Waterhole beside a river",zh:"河边的死水潭"}],
  ["SWAGMAN",{vi:"Người lang thang vác bọc đồ thời xưa",en:"Old-time wanderer with a bedroll",zh:"背着铺盖流浪的旧时人"}],
  ["CITIZENSHIP",{vi:"Quốc tịch",en:"Becoming a national",zh:"公民身份"}],
  ["MEDICARE",{vi:"Hệ thống y tế công của Úc",en:"Australia's public health system",zh:"澳洲公共医疗体系"}],
  ["SURFING",{vi:"Lướt sóng",en:"Riding waves on a board",zh:"冲浪"}],
  ["CRICKET",{vi:"Môn thể thao gậy và bóng mùa hè",en:"Summer bat-and-ball sport",zh:"夏季的板球运动"}],
  ["JACARANDA",{vi:"Cây hoa tím nở mùa thi",en:"Purple-flowering tree at exam time",zh:"考试季开紫花的树"}],
  ["KANGAROO",{vi:"Biểu tượng nước Úc, nhảy bằng hai chân",en:"Hopping national icon",zh:"跳跃的国家象征"}]];
 const KS=40,KG=6,KX=22,KY=298,ROWS=["ABCDEFG","HIJKLMN","OPQRSTU","VWXYZ"];
 const keyAt=(px,py)=>{for(let r=0;r<4;r++){const row=ROWS[r],ox=KX+(7-row.length)*(KS+KG)/2;for(let i=0;i<row.length;i++){const kx=ox+i*(KS+KG),ky=KY+r*(KS+KG);if(px>=kx&&px<=kx+KS&&py>=ky&&py<=ky+KS)return row[i]}}return null};
 g.next=()=>{let w;do{w=WD[Math.random()*WD.length|0]}while(g.w&&w[0]==g.w[0]);g.w=w;g.got=new Set();g.miss=[];g.wait=0;g.solved=false;g.waves=[]};
 g.reset=()=>{g.score=0;g.t=0;g.w=null;g.next()};
 g.guess=L=>{if(g.wait||g.got.has(L)||g.miss.includes(L))return;if(g.w[0].includes(L)){g.got.add(L);if([...g.w[0]].every(c=>g.got.has(c))){g.solved=true;g.score++;g.hud();g.wait=70}}
  else{g.miss.push(L);g.waves.push({t:0});if(g.miss.length>=6){g.wait=-90}}};
 g.step=()=>{g.t++;g.waves.forEach(w=>w.t++);if(g.wait>0&&--g.wait==0)g.next();if(g.wait<0&&++g.wait==0)g.end()};
 g.tap=(px,py)=>{const L=keyAt(px,py);if(L)g.guess(L)};
 g.key=k=>{if(/^[a-z]$/i.test(k))g.guess(k.toUpperCase())};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b>`,`${T.best} <b>${store.get("sandword")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("sandword"))store.set("sandword",g.score);g.hud();overlay(T.over,`${{vi:"Từ cần đoán",en:"The word was",zh:"答案是"}[LANG]||"The word was"}: ${g.w[0]} · ${T.score}: ${g.score}`,T.again)};
 const castle=(n,t)=>{// n = parts remaining 0..6
  const bx=180,by=236;x.fillStyle="#e8c27a";x.strokeStyle="#b48a3e";x.lineWidth=2;
  const parts=[()=>{rr(bx-70,by-40,140,40,4)},()=>{rr(bx-62,by-80,34,40,3)},()=>{rr(bx+28,by-80,34,40,3)},()=>{rr(bx-22,by-96,44,56,3)},
   ()=>{x.beginPath();x.moveTo(bx-22,by-96);x.lineTo(bx,by-124);x.lineTo(bx+22,by-96);x.closePath()},()=>{x.beginPath();x.moveTo(bx,by-124);x.lineTo(bx,by-146);x.moveTo(bx,by-146);x.lineTo(bx+18,by-140);x.lineTo(bx,by-134)}];
  for(let i=0;i<n;i++){parts[i]();if(i==5){x.strokeStyle=C.ink;x.stroke();x.fillStyle=C.acc;x.beginPath();x.moveTo(bx,by-146);x.lineTo(bx+18,by-140);x.lineTo(bx,by-134);x.fill()}else{x.fill();x.stroke()}x.fillStyle="#e8c27a";x.strokeStyle="#b48a3e"}
  if(n>0){x.fillStyle="#8a6a2a";rr(bx-8,by-22,16,22,8);x.fill()}};
 g.draw=()=>{const sky=x.createLinearGradient(0,0,0,250);sky.addColorStop(0,C.sky);sky.addColorStop(1,C.card);x.fillStyle=sky;x.fillRect(0,0,W,H);
  x.fillStyle="#ffd25a";x.beginPath();x.arc(316,40,18,0,7);x.fill();
  const sea=Math.sin(g.t/30)*4;x.fillStyle="#5ab4d6";x.beginPath();x.moveTo(0,150+sea);for(let i=0;i<=W;i+=20)x.lineTo(i,150+sea+Math.sin(i/30+g.t/20)*3);x.lineTo(W,250);x.lineTo(0,250);x.fill();
  x.fillStyle="#f3dca8";x.fillRect(0,236,W,64);
  castle(6-g.miss.length,g.t);
  g.waves.forEach(w=>{if(w.t<60){const a=1-w.t/60;x.fillStyle=`rgba(255,255,255,${a*.8})`;x.beginPath();x.ellipse(180,236-w.t*.4,40+w.t*1.8,10,0,0,7);x.fill()}});
  x.fillStyle=C.ink;x.textAlign="center";x.textBaseline="middle";x.font="600 13px system-ui";
  x.fillText("💡 "+(g.w[1][LANG]||g.w[1].en),W/2,22);
  const wd=g.w[0],n=wd.length,cw=Math.min(30,(W-30)/n),sx=W/2-cw*n/2;x.font=`800 ${Math.min(24,cw*.8)}px system-ui`;
  for(let i=0;i<n;i++){const cx=sx+i*cw+cw/2,show=g.got.has(wd[i])||g.wait<0;x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.moveTo(cx-cw*.36,272);x.lineTo(cx+cw*.36,272);x.stroke();
   if(show){x.fillStyle=g.got.has(wd[i])?C.ink:C.acc;x.fillText(wd[i],cx,258)}}
  if(g.solved&&g.wait>0){x.fillStyle=C.acc;x.font="800 18px system-ui";x.fillText("🎉 +1",W/2,60+Math.sin(g.t/6)*3)}
  for(let r=0;r<4;r++){const row=ROWS[r],ox=KX+(7-row.length)*(KS+KG)/2;for(let i=0;i<row.length;i++){const L=row[i],kx=ox+i*(KS+KG),ky=KY+r*(KS+KG),hit=g.got.has(L),bad=g.miss.includes(L);
   x.fillStyle=hit?C.ink:bad?C.line:C.card;x.strokeStyle=C.line;x.lineWidth=1.5;rr(kx,ky,KS,KS,12);x.fill();x.stroke();
   x.fillStyle=hit?C.paper:bad?C.mute:C.ink;x.font="700 18px system-ui";x.fillText(L,kx+KS/2,ky+KS/2+1)}}
  x.fillStyle=C.mute;x.font="12px system-ui";x.fillText("❌ ".repeat(g.miss.length)+"· ".repeat(6-g.miss.length),W/2,290)};
 g.pad=[];return g}});
