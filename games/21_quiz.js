// Đố vui nước Úc: multiple-choice quiz on Australian facts (trilingual), 10 questions a round with a timer
EXTRA.push({id:"quiz",title:{vi:"❓ Đố vui nước Úc",en:"❓ Aussie trivia",zh:"❓ 澳洲知识问答"},
intro:{vi:"Mỗi lượt 10 câu hỏi về nước Úc. Chạm vào đáp án đúng trước khi hết giờ. Trả lời nhanh được thêm điểm!",en:"Ten questions about Australia each round. Tap the right answer before time runs out. Faster answers score more!",zh:"每轮10道关于澳洲的题。在时间结束前点选正确答案。答得越快得分越高！"},
make(){const g={running:false},Lg=o=>o[LANG]||o.en;
 const Q=[
 [{vi:"Thủ đô của Úc là?",en:"What is Australia's capital?",zh:"澳洲的首都是？"},["Canberra","Sydney","Melbourne","Brisbane"]],
 [{vi:"Quốc hoa của Úc là?",en:"Australia's national flower is?",zh:"澳洲的国花是？"},[{vi:"Keo vàng",en:"Golden wattle",zh:"金合欢"},{vi:"Hoa hồng",en:"Rose",zh:"玫瑰"},{vi:"Hoa sen",en:"Lotus",zh:"莲花"},{vi:"Hoa tulip",en:"Tulip",zh:"郁金香"}]],
 [{vi:"Số điện thoại khẩn cấp ở Úc?",en:"Australia's emergency number?",zh:"澳洲的紧急电话？"},["000","911","113","999"]],
 [{vi:"Úc có bao nhiêu bang?",en:"How many states does Australia have?",zh:"澳洲有几个州？"},["6","5","7","8"]],
 [{vi:"Bang lớn nhất theo diện tích?",en:"Largest state by area?",zh:"面积最大的州？"},[{vi:"Tây Úc",en:"Western Australia",zh:"西澳"},"Queensland","New South Wales",{vi:"Nam Úc",en:"South Australia",zh:"南澳"}]],
 [{vi:"Liên bang Úc thành lập năm?",en:"Australia federated in?",zh:"澳洲联邦成立于？"},["1901","1788","1945","1850"]],
 [{vi:"Ngọn núi cao nhất lục địa Úc?",en:"Highest mountain on the Australian mainland?",zh:"澳洲大陆最高峰？"},["Kosciuszko","Uluru","Mount Everest","Mount Wellington"]],
 [{vi:"Uluru nằm ở?",en:"Uluru is in?",zh:"乌鲁鲁位于？"},[{vi:"Lãnh thổ Bắc Úc",en:"Northern Territory",zh:"北领地"},{vi:"Tây Úc",en:"Western Australia",zh:"西澳"},"Queensland","Tasmania"]],
 [{vi:"Hai con vật trên quốc huy Úc?",en:"The two animals on Australia's coat of arms?",zh:"澳洲国徽上的两种动物？"},[{vi:"Chuột túi và đà điểu emu",en:"Kangaroo and emu",zh:"袋鼠和鸸鹋"},{vi:"Gấu koala và thú mỏ vịt",en:"Koala and platypus",zh:"考拉和鸭嘴兽"},{vi:"Cá sấu và rắn",en:"Crocodile and snake",zh:"鳄鱼和蛇"},{vi:"Chim ác là và wombat",en:"Magpie and wombat",zh:"喜鹊和袋熊"}]],
 [{vi:"Ngày Anzac là ngày nào?",en:"When is Anzac Day?",zh:"澳新军团日是哪天？"},[{vi:"25/4",en:"25 April",zh:"4月25日"},{vi:"26/1",en:"26 January",zh:"1月26日"},{vi:"11/11",en:"11 November",zh:"11月11日"},{vi:"1/9",en:"1 September",zh:"9月1日"}]],
 [{vi:"Thủ phủ của Tasmania?",en:"Capital of Tasmania?",zh:"塔斯马尼亚的首府？"},["Hobart","Launceston","Darwin","Perth"]],
 [{vi:"Thủ phủ của Lãnh thổ Bắc Úc?",en:"Capital of the Northern Territory?",zh:"北领地的首府？"},["Darwin","Alice Springs","Cairns","Adelaide"]],
 [{vi:"Rạn san hô Great Barrier Reef ở ngoài khơi bang?",en:"The Great Barrier Reef lies off which state?",zh:"大堡礁位于哪个州外海？"},["Queensland","New South Wales","Victoria",{vi:"Tây Úc",en:"Western Australia",zh:"西澳"}]],
 [{vi:"Con vật nào là thú nhưng đẻ trứng?",en:"Which mammal lays eggs?",zh:"哪种哺乳动物下蛋？"},[{vi:"Thú mỏ vịt",en:"Platypus",zh:"鸭嘴兽"},"Koala","Wombat",{vi:"Chuột túi",en:"Kangaroo",zh:"袋鼠"}]],
 [{vi:"Gấu koala chủ yếu ăn gì?",en:"What do koalas mainly eat?",zh:"考拉主要吃什么？"},[{vi:"Lá bạch đàn",en:"Eucalyptus leaves",zh:"桉树叶"},{vi:"Tre",en:"Bamboo",zh:"竹子"},{vi:"Cá",en:"Fish",zh:"鱼"},{vi:"Cỏ",en:"Grass",zh:"草"}]],
 [{vi:"Quốc ca của Úc tên là?",en:"Australia's national anthem is?",zh:"澳洲国歌是？"},["Advance Australia Fair","Waltzing Matilda","Down Under","I Still Call Australia Home"]],
 [{vi:"Quốc hội liên bang Úc có hai viện là?",en:"The two houses of federal Parliament?",zh:"澳洲联邦议会两院是？"},[{vi:"Hạ viện và Thượng viện",en:"House of Representatives and Senate",zh:"众议院和参议院"},{vi:"Quốc hội và Hội đồng",en:"Congress and Council",zh:"国会和理事会"},{vi:"Viện Dân và Viện Quý tộc",en:"Commons and Lords",zh:"下议院和上议院"},{vi:"Chỉ có một viện",en:"Only one house",zh:"只有一院"}]],
 [{vi:"Mỗi bang có bao nhiêu thượng nghị sĩ?",en:"How many senators does each state have?",zh:"每个州有几名参议员？"},["12","6","10","20"]],
 [{vi:"Bầu cử ở Úc bắt buộc từ bao nhiêu tuổi?",en:"From what age is voting compulsory in Australia?",zh:"澳洲从几岁起强制投票？"},["18","16","21","20"]],
 [{vi:"Người đại diện của Nhà vua ở cấp liên bang là?",en:"The monarch's representative at federal level is the?",zh:"联邦层面国王的代表是？"},[{vi:"Toàn quyền",en:"Governor-General",zh:"总督"},{vi:"Thủ tướng",en:"Prime Minister",zh:"总理"},{vi:"Chánh án",en:"Chief Justice",zh:"首席大法官"},{vi:"Chủ tịch Thượng viện",en:"Senate President",zh:"参议院议长"}]],
 [{vi:"Sông dài nhất nước Úc?",en:"Australia's longest river?",zh:"澳洲最长的河流？"},["Murray","Darling","Yarra",{vi:"Sông Swan",en:"Swan River",zh:"天鹅河"}]],
 [{vi:"Nhà hát Opera Sydney khánh thành năm?",en:"The Sydney Opera House opened in?",zh:"悉尼歌剧院于哪年启用？"},["1973","1932","1956","2000"]],
 [{vi:"Úc đổi sang tiền đô la thập phân năm?",en:"Australia switched to decimal dollars in?",zh:"澳洲哪年改用十进制澳元？"},["1966","1901","1988","1950"]],
 [{vi:"Nhiệm kỳ Hạ viện liên bang tối đa là?",en:"Maximum term of the federal House of Representatives?",zh:"联邦众议院最长任期？"},[{vi:"3 năm",en:"3 years",zh:"3年"},{vi:"4 năm",en:"4 years",zh:"4年"},{vi:"5 năm",en:"5 years",zh:"5年"},{vi:"6 năm",en:"6 years",zh:"6年"}]],
 [{vi:"Thủ phủ của Tây Úc?",en:"Capital of Western Australia?",zh:"西澳的首府？"},["Perth","Broome","Fremantle","Adelaide"]],
 [{vi:"Hội đồng địa phương thường lo việc nào?",en:"Which is usually a local council job?",zh:"哪项通常是地方市政的职责？"},[{vi:"Thu gom rác",en:"Rubbish collection",zh:"垃圾收集"},{vi:"Quốc phòng",en:"Defence",zh:"国防"},{vi:"Cấp visa",en:"Issuing visas",zh:"签发签证"},{vi:"In tiền",en:"Printing money",zh:"印钞"}]],
 [{vi:"Bơi an toàn ở bãi biển là bơi ở đâu?",en:"Where is it safest to swim at the beach?",zh:"在海滩哪里游泳最安全？"},[{vi:"Giữa hai lá cờ đỏ vàng",en:"Between the red and yellow flags",zh:"红黄旗之间"},{vi:"Chỗ nước phẳng lặng",en:"Where the water looks calm",zh:"水面平静处"},{vi:"Gần đá",en:"Near the rocks",zh:"礁石附近"},{vi:"Bất cứ đâu",en:"Anywhere",zh:"任何地方"}]],
 [{vi:"Chim nào hay mổ người vào mùa xuân?",en:"Which bird swoops people in spring?",zh:"哪种鸟春天会俯冲攻击人？"},[{vi:"Chim ác là",en:"Magpie",zh:"喜鹊"},{vi:"Vẹt mào",en:"Cockatoo",zh:"凤头鹦鹉"},"Emu",{vi:"Bói cá kookaburra",en:"Kookaburra",zh:"笑翠鸟"}]]];
 const N=10,TL=900;
 g.reset=()=>{const idx=[...Q.keys()].sort(()=>Math.random()-.5).slice(0,N);g.q=idx.map(i=>{const [qq,opts]=Q[i];const o=opts.map((t,k)=>({t,ok:k==0})).sort(()=>Math.random()-.5);return {q:qq,o}});g.i=0;g.score=0;g.right=0;g.t=TL;g.pick=-1;g.wait=0;g.fx=0};
 const txt=t=>typeof t=="string"?t:Lg(t);
 const box=k=>({x:24,y:200+k*64,w:W-48,h:52});
 g.tap=(px,py)=>{if(g.pick>=0)return;const cur=g.q[g.i];for(let k=0;k<4;k++){const b=box(k);if(px>b.x&&px<b.x+b.w&&py>b.y&&py<b.y+b.h){g.pick=k;if(cur.o[k].ok){g.right++;g.score+=10+Math.round(g.t/TL*10);g.fx=20}g.wait=60;g.hud();return}}};
 g.step=()=>{g.fx&&g.fx--;if(g.pick<0){if(--g.t<=0){g.pick=9;g.wait=70}}else if(--g.wait<=0){g.i++;g.pick=-1;g.t=TL;if(g.i>=N)g.end()}};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ✓ <b>${g.right}/${N}</b>`,`${T.best} <b>${store.get("quiz")}</b>`);
 g.end=()=>{g.running=false;g.i=N-1;g.pick=9;if(g.score>store.get("quiz"))store.set("quiz",g.score);g.hud();overlay(g.right>=7?T.win:T.over,`✓ ${g.right}/${N} · ${T.score}: ${g.score}`,T.again)};
 function wrap(s,maxW){const w=s.split(" "),out=[];let l="";for(const p of w){const t=l?l+" "+p:p;if(x.measureText(t).width>maxW&&l){out.push(l);l=p}else l=t}out.push(l);if(out.length==1&&x.measureText(out[0]).width>maxW){const a=[...out[0]],r=[];let c="";for(const ch of a){if(x.measureText(c+ch).width>maxW){r.push(c);c=ch}else c+=ch}r.push(c);return r}return out}
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);const cur=g.q[Math.min(g.i,N-1)];
  for(let k=0;k<N;k++){x.fillStyle=k<g.i?C.acc:k==g.i?C.ink:C.line;rr(24+k*(W-48)/N+2,22,(W-48)/N-4,6,3);x.fill()}
  x.fillStyle=C.line;rr(24,40,W-48,8,4);x.fill();x.fillStyle=g.t<TL*.25?C.acc:C.mute;rr(24,40,(W-48)*Math.max(0,g.t)/TL,8,4);x.fill();
  x.fillStyle=C.ink;x.font="800 21px -apple-system,sans-serif";x.textAlign="center";x.textBaseline="middle";
  const ls=wrap(txt(cur.q),W-60);ls.forEach((l,i)=>x.fillText(l,W/2,120+(i-(ls.length-1)/2)*28));
  cur.o.forEach((o,k)=>{const b=box(k);let bg=C.paper,fg=C.ink,st=C.line;
   if(g.pick>=0){if(o.ok){bg="#30b158";fg="#fff";st=bg}else if(k==g.pick){bg=C.acc;fg="#fff";st=bg}}
   x.fillStyle=bg;x.strokeStyle=st;x.lineWidth=2;rr(b.x,b.y,b.w,b.h,16);x.fill();x.stroke();
   x.fillStyle=fg;x.font="600 16px -apple-system,sans-serif";const s=txt(o.t);x.fillText(x.measureText(s).width>b.w-20?s.slice(0,30)+"…":s,W/2,b.y+b.h/2+1)});
  if(g.fx){x.fillStyle=C.acc;x.globalAlpha=g.fx/20;x.font="800 28px sans-serif";x.fillText("+",W/2,190-(20-g.fx));x.globalAlpha=1}};
 g.key=k=>{const n="1234".indexOf(k);if(n>=0){const b=box(n);g.tap(b.x+5,b.y+5)}};g.pad=[];return g}});
