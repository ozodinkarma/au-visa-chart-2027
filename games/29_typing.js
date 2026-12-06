// Gõ chữ rơi: typing game with falling Aussie words and an on-canvas keyboard for phones
EXTRA.push({id:"typing",title:{vi:"⌨️ Gõ chữ trước khi chạm đất",en:"⌨️ Type before they land",zh:"⌨️ 落地前打出来"},
intro:{vi:"Các từ về nước Úc rơi xuống. Gõ đúng từng chữ cái (bàn phím thật hoặc bàn phím trên màn hình) để xóa từ trước khi nó chạm đất. Để lọt 3 từ là thua.",en:"Aussie words are falling. Type them letter by letter (real keyboard or the on-screen one) before they hit the ground. Miss 3 and it's over.",zh:"关于澳洲的单词正在落下。用实体键盘或屏幕键盘逐个字母打出单词，别让它落地。漏掉3个就输了。"},
make(){const g={running:false};
 const WD="KOALA WOMBAT EMU DINGO PERTH HOBART DARWIN CAIRNS MATE ESKY UTE ARVO PHO BANHMI WATTLE GALAH QUOKKA BILBY ECHIDNA PLATYPUS SYDNEY ADELAIDE CANBERRA MAGPIE BARBIE THONGS BEACH OUTBACK BRISBANE TASSIE VISA LEMON MANGO REEF SURF".split(" ");
 const ROWS=["QWERTYUIOP","ASDFGHJKL","ZXCVBNM<"],KT=H-124,KH=36,KW=34,GROUND=KT-10;
 g.reset=()=>{g.w=[];g.buf="";g.score=0;g.lives=3;g.t=0;g.spd=.35;g.flash=[];g.press=null};
 g.add=()=>{const s=WD[Math.random()*WD.length|0];x.font="700 18px -apple-system,sans-serif";const wd=x.measureText(s).width+18;g.w.push({s,x:10+Math.random()*(W-20-wd),y:-10,wd})};
 g.step=()=>{g.t++;if(g.t%Math.max(55,150-g.score*4)==1)g.add();g.spd=.35+g.score*.02;
  g.w.forEach(w=>w.y+=g.spd);const lost=g.w.filter(w=>w.y>GROUND-14);if(lost.length){g.w=g.w.filter(w=>w.y<=GROUND-14);g.lives-=lost.length;g.buf="";g.hud();if(g.lives<=0)return g.end()}
  g.flash=g.flash.filter(f=>++f.t<24)};
 g.type=ch=>{if(!g.running)return;g.press={ch,t:8};if(ch=="<"){g.buf=g.buf.slice(0,-1);return}
  const nb=g.buf+ch,m=g.w.filter(w=>w.s.startsWith(nb));if(!m.length){g.buf="";return}
  g.buf=nb;const done=m.find(w=>w.s==nb);if(done){g.w.splice(g.w.indexOf(done),1);g.flash.push({x:done.x+done.wd/2,y:done.y,t:0});g.score+=done.s.length;g.buf="";g.hud()}};
 g.key=k=>{if(k=="Backspace")return g.type("<");if(/^[a-z]$/i.test(k))g.type(k.toUpperCase())};
 g.tap=(px,py)=>{if(py<KT)return;const r=Math.floor((py-KT)/(KH+4));if(r<0||r>2)return;const row=ROWS[r],off=(W-row.length*(KW+2))/2,i=Math.floor((px-off)/(KW+2));if(i>=0&&i<row.length)g.type(row[i])};
 g.hud=()=>hud(`${T.score} <b>${g.score}</b> · ${T.lives} <b>${"♥".repeat(Math.max(0,g.lives))}</b>`,`${T.best} <b>${store.get("typing")}</b>`);
 g.end=()=>{g.running=false;if(g.score>store.get("typing"))store.set("typing",g.score);g.hud();overlay(T.over,`${T.score}: ${g.score}`,T.again)};
 g.draw=()=>{x.fillStyle=C.card;x.fillRect(0,0,W,H);x.fillStyle=C.sky;x.fillRect(0,0,W,GROUND);
  x.strokeStyle=C.ink;x.lineWidth=2;x.beginPath();x.moveTo(0,GROUND);x.lineTo(W,GROUND);x.stroke();
  x.font="700 18px -apple-system,sans-serif";x.textBaseline="middle";x.textAlign="left";
  g.w.forEach(w=>{const hit=g.buf&&w.s.startsWith(g.buf);x.fillStyle=hit?C.ink:C.card;x.strokeStyle=hit?C.ink:C.line;rr(w.x,w.y-14,w.wd,28,14);x.fill();x.stroke();
   x.fillStyle=hit?C.acc:C.ink;x.fillText(hit?g.buf:"",w.x+9,w.y+1);const bw=hit?x.measureText(g.buf).width:0;x.fillStyle=hit?C.paper:C.ink;x.fillText(w.s.slice(hit?g.buf.length:0),w.x+9+bw,w.y+1)});
  g.flash.forEach(f=>{x.globalAlpha=1-f.t/24;x.strokeStyle=C.acc;x.lineWidth=3;x.beginPath();x.arc(f.x,f.y,8+f.t*1.5,0,7);x.stroke();x.globalAlpha=1});
  x.textAlign="center";x.font="700 15px -apple-system,sans-serif";
  ROWS.forEach((row,r)=>{const off=(W-row.length*(KW+2))/2;[...row].forEach((ch,i)=>{const kx=off+i*(KW+2),ky=KT+r*(KH+4),on=g.press&&g.press.ch==ch&&g.press.t>0;
   x.fillStyle=on?C.ink:(ch=="<"?C.paper:"#fff");x.strokeStyle=C.line;x.lineWidth=1;rr(kx,ky,KW,KH,9);x.fill();x.stroke();x.fillStyle=on?C.paper:C.ink;x.fillText(ch=="<"?"⌫":ch,kx+KW/2,ky+KH/2+1)})});
  if(g.press&&g.press.t>0)g.press.t--};
 g.pad=[];return g}});
