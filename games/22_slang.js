// Đoán từ lóng Úc: hangman-style letter guessing with Aussie slang words and a hint in your language (a gum tree loses leaves instead of a gallows)
EXTRA.push({id:"slang",title:{vi:"🔤 Đoán từ lóng Úc",en:"🔤 Guess the Aussie slang",zh:"🔤 猜澳洲俚语"},
intro:{vi:"Đoán từ lóng tiếng Anh kiểu Úc từng chữ cái một, có gợi ý tiếng Việt. Mỗi lần sai, cây bạch đàn rụng một chiếc lá. Rụng hết 6 lá là thua.",en:"Guess the Aussie slang word one letter at a time, with a hint. Each wrong guess, the gum tree drops a leaf. Lose all 6 leaves and it's over.",zh:"逐个字母猜澳洲英语俚语，附中文提示。每猜错一次，桉树掉一片叶子，掉光6片就输了。"},
make(){const g={running:false},Lg=o=>o[LANG]||o.en;
 const WD=[["ARVO",{vi:"buổi chiều",en:"afternoon",zh:"下午"}],["BREKKIE",{vi:"bữa sáng",en:"breakfast",zh:"早餐"}],["SERVO",{vi:"trạm xăng",en:"petrol station",zh:"加油站"}],["THONGS",{vi:"dép tông",en:"flip-flops",zh:"人字拖"}],["SUNNIES",{vi:"kính râm",en:"sunglasses",zh:"墨镜"}],["ESKY",{vi:"thùng giữ lạnh",en:"cooler box",zh:"冰桶"}],["BARBIE",{vi:"tiệc nướng",en:"barbecue",zh:"烧烤"}],["MOZZIE",{vi:"con muỗi",en:"mosquito",zh:"蚊子"}],["RELLIES",{vi:"họ hàng",en:"relatives",zh:"亲戚"}],["SMOKO",{vi:"giờ giải lao",en:"work break",zh:"工间休息"}],["TRADIE",{vi:"thợ",en:"tradesperson",zh:"技工"}],["POSTIE",{vi:"người đưa thư",en:"postal worker",zh:"邮递员"}],["BOTTLEO",{vi:"tiệm bán rượu",en:"bottle shop",zh:"酒类商店"}],["CUPPA",{vi:"tách trà",en:"cup of tea",zh:"一杯茶"}],["DOONA",{vi:"chăn bông",en:"quilt",zh:"羽绒被"}],["BICKIE",{vi:"bánh quy",en:"biscuit",zh:"饼干"}],["AMBO",{vi:"nhân viên cứu thương",en:"paramedic",zh:"急救员"}],["FOOTY",{vi:"bóng bầu dục",en:"football",zh:"橄榄球"}],["HEAPS",{vi:"rất nhiều",en:"a lot",zh:"很多"}],["REGO",{vi:"đăng ký xe",en:"car registration",zh:"车辆注册"}],["UTE",{vi:"xe bán tải",en:"pick-up truck",zh:"皮卡"}],["MATE",{vi:"bạn",en:"friend",zh:"朋友"}],["DUNNY",{vi:"nhà vệ sinh",en:"toilet",zh:"厕所"}],["SWIMMERS",{vi:"đồ bơi",en:"swimsuit",zh:"泳衣"}],["CHOOK",{vi:"con gà",en:"chicken",zh:"鸡"}],["BUSHWALK",{vi:"đi bộ đường rừng",en:"hike",zh:"丛林徒步"}],["SICKIE",{vi:"ngày nghỉ ốm",en:"sick day",zh:"病假"}]];
 const AB="ABCDEFGHIJKLMNOPQRSTUVWXYZ",KC=7,KS=44,KG=6,KX=(W-(KC*KS+(KC-1)*KG))/2,KY=268;
 g.reset=()=>{g.round=0;g.score=0;g.bag=[...WD.keys()].sort(()=>Math.random()-.5);next()};
 function next(){const [w,h]=WD[g.bag[g.round%g.bag.length]];g.w=w;g.h=h;g.used=new Set();g.miss=0;g.fall=[];g.done=0}
 const solved=()=>[...g.w].every(c=>g.used.has(c));
 function guess(c){if(g.done||g.used.has(c))return;g.used.add(c);if(!g.w.includes(c)){g.miss++;g.fall.push({x:180+(Math.random()-.5)*80,y:110,v:0,r:Math.random()*6});if(g.miss>=6){g.done=-90}}else if(solved()){g.score+=10+(6-g.miss)*2;g.done=60}g.hud()}
 g.tap=(px,py)=>{for(let i=0;i<26;i++){const cx=KX+(i%KC)*(KS+KG),cy=KY+(i/KC|0)*(KS+KG);if(px>cx&&px<cx+KS&&py>cy&&py<cy+KS)return guess(AB[i])}};
 g.key=k=>{k=k.toUpperCase();if(k.length==1&&AB.includes(k))guess(k)};
 g.step=()=>{g.fall.forEach(f=>{f.v+=.15;f.y+=f.v;f.r+=.05});if(g.done>0){if(--g.done==0){g.round++;next()}}else if(g.done<0){if(++g.done==0)g.end()}};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · 🍃 <b>${6-g.miss}</b>`,`${T.best} <b>${store.get("slang")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("slang"))store.set("slang",g.score);g.hud();overlay(T.over,`${g.w} = ${Lg(g.h)} · ${T.score}: ${g.score}`,T.again)};
 function tree(){x.strokeStyle="#b8692a";x.lineWidth=8;x.lineCap="round";x.beginPath();x.moveTo(180,150);x.lineTo(180,90);x.moveTo(180,110);x.lineTo(150,80);x.moveTo(180,100);x.lineTo(212,74);x.stroke();
  const L=[[140,70],[160,56],[186,50],[210,60],[226,78],[200,84]];for(let i=0;i<6-g.miss;i++){x.fillStyle="#30b158";x.save();x.translate(...L[i]);x.rotate(i);x.beginPath();x.ellipse(0,0,14,7,0,0,7);x.fill();x.restore()}
  g.fall.forEach(f=>{if(f.y<H){x.fillStyle="#9bbf6a";x.save();x.translate(f.x,f.y);x.rotate(f.r);x.beginPath();x.ellipse(0,0,12,6,0,0,7);x.fill();x.restore()}});
  x.fillStyle=C.line;rr(120,148,120,8,4);x.fill()}
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);tree();x.textAlign="center";x.textBaseline="middle";
  x.fillStyle=C.mute;x.font="600 15px -apple-system,sans-serif";x.fillText("💡 "+Lg(g.h),W/2,180);
  const n=g.w.length,bw=Math.min(34,(W-40)/n-6),sx=W/2-(n*(bw+6)-6)/2;
  [...g.w].forEach((c,i)=>{const px=sx+i*(bw+6);x.fillStyle=C.ink;x.fillRect(px,236,bw,3);if(g.used.has(c)||g.done<0){x.fillStyle=g.used.has(c)?C.ink:C.acc;x.font=`800 ${bw*.8}px -apple-system,sans-serif`;x.fillText(c,px+bw/2,218)}});
  for(let i=0;i<26;i++){const c=AB[i],cx=KX+(i%KC)*(KS+KG),cy=KY+(i/KC|0)*(KS+KG),u=g.used.has(c),ok=g.w.includes(c);
   x.fillStyle=u?(ok?"#30b158":C.line):C.paper;x.strokeStyle=C.line;x.lineWidth=1.5;rr(cx,cy,KS,KS,12);x.fill();x.stroke();
   x.fillStyle=u?(ok?"#fff":C.mute):C.ink;x.font="700 18px -apple-system,sans-serif";x.fillText(c,cx+KS/2,cy+KS/2+1)}
  if(g.done>0){x.fillStyle=C.acc;x.font="800 22px sans-serif";x.fillText("✓ "+g.w,W/2,466)}};
 g.pad=[];return g}});
