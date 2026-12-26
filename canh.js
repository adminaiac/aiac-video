/* Dựng cảnh từ kịch bản của hệ thống (kieu: mo, bang, doi, ds, cuoi), dùng nhân vật và phong cách trong hh.js, nv.js.
   Nền xanh thì vest đỏ, nền đỏ thì áo xanh. Bảng, dòng hiện đúng lúc giọng đọc tới. */
const NEN={
 d1:['d',['#1b0a1e','#5a1524','#c23a26','#f0913f'],[640,760,620,'rgba(255,205,110,.85)'],[VA,'#ff9b6a']],
 d2:['d',['#12050a','#3a0c14','#6e1519','#8f2320'],[300,760,700,'rgba(255,70,60,.3)'],[DO,VA]],
 x1:['x',['#03110d','#07281f','#0d4030','#12523c'],[420,700,700,'rgba(60,200,120,.18)'],[XA,VA]],
 x2:['x',['#02100c','#062a20','#0b4633','#0f5a40'],[540,820,760,'rgba(70,230,130,.28)'],[XA,DO]],
 x3:['x',['#03130e','#07301f','#0e5133','#157044'],[540,820,800,'rgba(120,255,140,.3)'],[XA,DO,VA]]};
const KTX=Object.assign({},KT,{ao:'#1c8a49',the:'#d8232a'}),hoa=s=>String(s||'').toLocaleUpperCase('vi');
/* chữ dài thì xuống dòng, trả về các dòng */
function xuong(s,w,z,nang,toi){g.font=nang+' '+z+'px BV';const r=[];let d='';for(const c of String(s).split(' ')){const n=d?d+' '+c:c;if(g.measureText(n).width>w&&d){r.push(d);d=c}else d=n}if(d)r.push(d);return r.length<=toi?r:z>24?xuong(s,w,z-2,nang,toi):r}
/* hộp quà, dùng khi kịch bản nói chuyện Tết; còn lại là thùng hàng của mẫu */
function qua(x,y,w,h,s){g.save();g.translate(x,y);const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,'#e0323a');q.addColorStop(1,'#a5121c');g.fillStyle=q;g.beginPath();g.roundRect(6,34,w-12,h-34,8);g.fill();g.fillStyle='#ee4a4e';g.beginPath();g.roundRect(-4,18,w+8,40,8);g.fill();g.fillStyle=VA;g.fillRect(w/2-15,18,30,h-18);g.strokeStyle=VA;g.lineWidth=12;g.lineJoin='round';for(const k of[-1,1]){g.beginPath();g.moveTo(w/2,18);g.bezierCurveTo(w/2+k*20,-40,w/2+k*78,-34,w/2+k*62,-4);g.bezierCurveTo(w/2+k*52,14,w/2+k*20,16,w/2,18);g.stroke()}g.fillStyle='#ffe2a0';g.beginPath();g.arc(w/2,16,13,0,7);g.fill();if(s){g.fillStyle='#fff';g.beginPath();g.roundRect(w*.17,h*.5,w*.66,h*.36,10);g.fill();g.fillStyle=DD;g.textAlign='center';const z=chuVua(s,w*.56,h*.28,800);g.fillText(s,w/2,h*.68+z*.36)}g.restore()}
function tich(x,y,w,h,s,g2,u){if(u<=0)return;const k=ra(u/.3);g.save();g.globalAlpha*=k;g.translate(x-(1-k)*60,y);g.fillStyle='rgba(3,16,13,.88)';g.strokeStyle='rgba(92,201,58,.55)';g.lineWidth=3;g.beginPath();g.roundRect(0,0,w,h,18);g.fill();g.stroke();g.strokeStyle=XA;g.lineWidth=9;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(30,h/2+2);g.lineTo(48,h/2+20);g.lineTo(80,h/2-18);g.stroke();let W2=w-140;g.textAlign='right';if(g2){const z=chuVua(g2,w*.38,44,800);g.fillStyle=XA;g.fillText(g2,w-28,h/2+z*.36);W2-=g.measureText(g2).width+24}g.textAlign='left';g.fillStyle='#fff';const z=chuVua(s,W2,42,700);g.fillText(s,112,h/2+z*.36);g.restore()}
/* thẻ hai dòng: nhãn nhỏ, số lớn */
function the2(x,y,w,h,t1,t2,m,u){if(u<=0)return;const k=nay(u/.35);g.save();g.globalAlpha*=kep(u/.15);g.translate(x+w/2,y+h/2);g.scale(.8+.2*k,.8+.2*k);g.translate(-w/2,-h/2);g.fillStyle='rgba(30,6,8,.88)';g.strokeStyle=m;g.lineWidth=4;g.beginPath();g.roundRect(0,0,w,h,22);g.fill();g.stroke();g.textAlign='left';g.fillStyle='#ffe9e4';chuVua(t1,w-60,32,700);g.fillText(t1,30,50);const z=chuVua(t2,w-60,h-78,800);g.fillStyle=m;g.fillText(t2,30,h-24-(h-78-z)/2);g.restore()}
/* một bảng đổi nội dung giữa chừng */
function bangDoi(c,x,y,w,h,mau,t,m2,mau2,som){if(m2&&t>=m2)bang(x,y,w,h,mau2,t-m2,hoa(c.sau.dau),hoa(c.sau.so),c.sau.phu,t);else bang(x,y,w,h,mau,t+(som||0),hoa(c.so?c.dau:c.nhan||'Cần biết'),hoa(c.so||c.dau),c.phu,t)}
const VE={
 mo(c,X,tet){return t=>{san(1330,'#3b1418','#1a0a0e');g.fillStyle='rgba(255,190,110,.12)';g.beginPath();g.moveTo(360,1330);g.lineTo(720,1330);g.lineTo(1060,1920);g.lineTo(20,1920);g.fill();
  nguoi(214,1800,1.3,t,Object.assign({mat:'vui',noi:t<X.e-.3,rim:'rgba(255,190,120,.8)',tayP:[92,172],congP:1,nhin:1},CHU));nguoi(866,1812,1.28,t,Object.assign({lat:1,mat:t>1.7?'vui':'ngac',rim:'rgba(255,190,120,.8)',pha:2,nhin:1,tayP:[112,178],congP:1,ngh:.03},KHACH));
  g.save();g.translate(Math.sin(t*1.3)*4,Math.sin(t*2.1)*3);tet?qua(424,1186,224,194,'TẾT'):thung(424,1190,224,188,DD,c.nhan||'');g.restore();
  bang(70,250,940,280,VA,t+.6,hoa(c.dau),hoa(c.so||c.phu),c.so?c.phu:'',t)}},
 ban(c,X){return t=>{g.fillStyle='rgba(6,30,24,.55)';if(!KH){for(const x of[90,520,950])g.fillRect(x,120,18,1250);g.fillRect(-100,196,1400,12)}san(1290,'#123328','#071712');
  const s=g.createRadialGradient(420,1130,30,420,1130,560);s.addColorStop(0,'rgba(255,214,140,.34)');s.addColorStop(1,'rgba(255,214,140,0)');g.fillStyle=s;g.fillRect(-300,500,1500,900);
  const v0=(X.h[0]??X.s+1)-.5;nguoi(300,1690,1.32,t,Object.assign({ngoi:1,mat:'vui',noi:1,tayP:TH(t,[0,40,238],[v0,86,36,'chi']),congP:1,nhin:1},KT));
  g.fillStyle='#1c4a3a';g.beginPath();g.roundRect(-60,1290,1240,44,10);g.fill();g.fillStyle='#0f2f25';g.fillRect(-60,1334,1240,700);g.fillStyle='#dfe8e2';g.beginPath();g.moveTo(70,1290);g.lineTo(100,1160);g.lineTo(290,1160);g.lineTo(262,1290);g.fill();g.fillStyle='#9fb5a9';g.beginPath();g.arc(180,1226,12,0,7);g.fill();
  const v=ra((t-v0)/.5),n=(c.hang||[]).length;if(v>0&&n){const cao=160+n*150;g.save();g.globalAlpha=v;g.translate(790,890+(1-v)*90);g.rotate(.03+Math.sin(t*1.4)*.01);g.shadowColor='rgba(90,255,140,.55)';g.shadowBlur=46;g.fillStyle='#fff';g.beginPath();g.roundRect(-225,-290,450,cao,16);g.fill();g.shadowBlur=0;g.fillStyle=XD;g.beginPath();g.roundRect(-225,-290,450,92,[16,16,0,0]);g.fill();g.fillStyle='#fff';g.textAlign='center';const d=hoa(c.giay||'GHI NHỚ'),z=chuVua(d,400,44,800);g.fillText(d,0,-244+z*.36);g.textAlign='left';c.hang.forEach((r,i)=>{const a=kep((t-X.h[i])/.25),y=-146+i*150;g.globalAlpha=v*a;g.fillStyle='#55645c';chuVua(r.t,390,30,500);g.fillText(r.t,-195,y);g.fillStyle=r.do?DD:'#0f6b34';const z=chuVua(r.g||'',390,46,800);g.fillText(r.g||'',-195,y+14+z*.9);if(i<n-1){g.fillStyle='#e2e9e4';g.fillRect(-195,y+82,390,3)}});g.restore()}
  bangDoi(c,70,236,940,262,XA,t,X.m2,VA,-X.s+.1)}},
 the(c,X){return t=>{san(1340,'#3a1418','#16080a');const n=(c.hang||[]).length,m=X.kq;
  nguoi(872,1790,1.28,t,Object.assign({mat:'vui',noi:1,lat:1,nhin:1,pha:1,tayP:TH(t,[0,16,262],[X.s+.35,106,42,'chi']),congP:1,rim:'rgba(255,130,120,.7)'},KTX));
  if(!c.so||(n&&t<m))bang(70,236,940,262,VA,t-X.s+.1,hoa(c.nhan||'Cần biết'),hoa(c.dau),c.so?'':c.phu,t);else bang(70,236,940,262,VA,t-(n?m:X.s-.1),hoa(c.dau),hoa(c.so),c.phu,t);
  (c.hang||[]).slice(0,4).forEach((r,i)=>the2(70,548+i*176,520,156,r.t,r.g||'',r.do?DO:VA,t-X.h[i]))}},
 doi(c,X){return t=>{for(let i=0;i<5;i++){g.strokeStyle='rgba(90,220,130,.22)';g.lineWidth=3;g.beginPath();g.roundRect(-40+i*250,560,200,780,12);g.stroke();const r=rnd(i*7+3);for(let k=0;k<18;k++){g.fillStyle=r()>.5?XA:DO;g.globalAlpha=.3+.6*((Math.sin(t*3+k*2+i)+1)/2);g.fillRect(-10+i*250,600+k*40,10,10)}g.globalAlpha=1}san(1340,'#0f2c23','#06130f');
  const H=c.hang.slice(0,2),b=X.h[1]??1e9,a=X.h[0],mm=[XA,c.haiXanh?VA:DO];H.forEach((r,i)=>{const x=60+i*500;bang(x,250,460,300,mm[i],t-X.h[i],r.t,r.g||'',r.p||'',t);const dang=i?t>=b&&t<b+3.4:t>=a&&t<b;if(dang){g.save();g.strokeStyle=mm[i];g.lineWidth=9;g.globalAlpha=.5+.5*Math.sin(t*9);g.beginPath();g.roundRect(x-12,238,484,324,32);g.stroke();g.restore()}});
  const p=em((t-b)/.5);nguoi(540,1838,1.27,t,Object.assign({mat:'tinh',noi:1,nhin:lerp(-1,1,p),tayT:TH(t,[0,-16,262],[a-.3,-126,54,'chi'],[b-.3,-16,262]),congT:-1,tayP:TH(t,[0,16,262],[b-.3,126,54,'chi']),congP:1},GD));
  const D=c.truoc||{dau:'',so:c.dau,phu:''},co=a>X.s+1.2;if(co&&t<a)bang(70,250,940,280,VA,t-X.s+.1,hoa(D.dau),hoa(D.so),D.phu,t);const u=nay((t-(co?a:X.s))/.4);if(t>(co?a:X.s)){g.save();g.translate(540,650);g.scale(.7+.3*u,.7+.3*u);const s=hoa(c.dau),z=chuVua(s,820,44,800),w=g.measureText(s).width+80;g.fillStyle='rgba(255,255,255,.96)';g.beginPath();g.roundRect(-w/2,-44,w,88,44);g.fill();g.fillStyle='#0f6b34';g.textAlign='center';g.fillText(s,0,z*.36);g.restore()}}},
 ds(c,X){return t=>{san(1340,'#17362b','#081914');bang(70,236,940,240,XA,t-X.s+.1,hoa(c.nhan||'Ghi nhớ'),hoa(c.dau),'',t);const H=c.hang.slice(0,4),b=H.length>3?88:98;
  nguoi(540,1862,1.2,t,Object.assign({mat:'vui',noi:1,tayP:TH(t,[0,16,262],...H.map((_,i)=>[X.h[i]-.25,i%2?112:124,i%2?70:52,'xoe'])),congP:1},GD));H.forEach((r,i)=>tich(70,506+i*(b+12),940,b,r.t,r.g,t-X.h[i]))}},
 cuoi(c,X){return t=>{san(1340,'#133a2c','#06130f');const s=g.createRadialGradient(540,1000,60,540,1000,720);s.addColorStop(0,'rgba(110,255,140,.26)');s.addColorStop(1,'rgba(110,255,140,0)');g.fillStyle=s;g.fillRect(-300,200,1700,1300);
  nguoi(268,1800,1.26,t,Object.assign({mat:'vui',noi:t<X.het,tayP:TH(t,[0,16,262],[X.s+.5,92,66,'like']),congP:1},KT));nguoi(820,1800,1.26,t,Object.assign({mat:'vui',lat:1,pha:1.4,tayP:TH(t,[0,16,262],[X.s+.9,84,68,'like']),congP:1},GD));
  const u=nay((t-X.s)/.5);if(t>X.s){g.save();g.translate(540,395);g.scale(.7+.3*u,.7+.3*u);g.globalAlpha=kep((t-X.s)/.2);g.shadowColor=XA;g.shadowBlur=60;g.fillStyle='#fff';g.beginPath();g.roundRect(-330,-165,660,330,34);g.fill();g.shadowBlur=0;const k=Math.min(560/LOGO.width,270/LOGO.height);g.drawImage(LOGO,-LOGO.width*k/2,-LOGO.height*k/2,LOGO.width*k,LOGO.height*k);g.restore()}
  const b=X.s+.7,v=nay((t-b)/.45);if(t>b){g.save();g.translate(540,672);const n=1+.02*Math.sin(t*5);g.scale(v*n,v*n);g.shadowColor=DO;g.shadowBlur=50;g.fillStyle=DD;g.beginPath();g.roundRect(-400,-72,800,144,72);g.fill();g.shadowBlur=0;g.fillStyle='#fff';g.textAlign='center';g.font='800 84px BV';g.fillText('0914 881 612',0,30);g.restore()}}}
};
/* Y: [{c, p:[cụm], q:[mốc cụm, …, hết], s, e, m:[độ mở miệng theo khung]}] */
function nap(Y){
 const sach=s=>String(s||'').toLocaleLowerCase('vi').replace(/[.,;:!?…]/g,'').split(/\s+/).filter(Boolean),PDm=[],het=Y.at(-1).e;
 const tu=Y.map(x=>{const L=[];x.p.forEach((p,i)=>{const w=p.split(' '),a=x.q[i],b=x.q[i+1],n=w.map(s=>s.replace(/[\d.,/%]+/g,'xxxxxxxxx').length+2),tg=n.reduce((a,b)=>a+b,0);let c=a;const d=w.map((s,j)=>{const r=[c,s,c+=(b-a)*n[j]/tg,/\d/.test(s)?XA:null];L.push(r);return r});PDm.push([a,b,d])});return L});
 // tìm giây đọc tới một mẩu lời
 const tim=(L,s,tuGiay)=>{const k=sach(s);if(!k.length)return null;for(let i=0;i<=L.length-k.length;i++)if(L[i][0]>=tuGiay-.01&&k.every((w,j)=>sach(L[i+j][1])[0]===w))return L[i][0];return null};
 const tet=/tết/i.test(Y.map(x=>x.c.loi).join(' '));let xanh=0;MOC=[];TROI=[];canh=Y.map((x,i)=>{const c=x.c,L=tu[i],X={s:x.s,e:x.e,het:x.q.at(-1)},H=c.hang||[];MOC.push(i?x.s-.05:0);
  let truoc=x.s;X.h=H.map((r,j)=>{let m=r.khi?tim(L,r.khi,truoc):null;if(m===null){// dòng không ghi mốc: tìm cụm lời giống chữ của dòng nhất
    const k=new Set(sach(r.t+' '+(r.g||'')));let tot=0;x.p.forEach((p,a)=>{if(x.q[a]<truoc+(j?.4:0))return;const w=sach(p),d=w.filter(z=>k.has(z)).length/Math.sqrt(w.length);if(d>tot+.01){tot=d;m=x.q[a]}});if(tot<.9)m=x.s+(X.het-x.s)*(j+.6)/(H.length+.6)}
   m=Math.max(m,truoc+(j?.4:0));truoc=m;return m-.08});
  if(c.sau)X.m2=tim(L,c.sau.khi,x.s)??(x.s+X.het)/2;X.kq=c.khi?tim(L,c.khi,x.s)??X.het-2:(X.h.at(-1)??x.s)+.6;
  let k=c.kieu,n;if(!VE[k==='bang'?'ban':k])throw Error('Không có kiểu cảnh '+k);if(k==='bang')k=c.nen==='do'||(!c.nen&&!c.sau&&i%2)?'the':'ban';n=k==='mo'?'d1':k==='the'?'d2':k==='cuoi'?'x3':xanh++%2?'x2':'x1';TROI.push(NEN[n]);return VE[k](c,X,tet)});
 window.MIENG=t=>{const x=Y.find(x=>t>=x.s&&t<x.q.at(-1));return x?x.m[Math.floor((t-x.s)*30)]||0:0};PD=PDm;return Y.map((x,i)=>({s:+x.s.toFixed(2),e:+x.e.toFixed(2)}))}
