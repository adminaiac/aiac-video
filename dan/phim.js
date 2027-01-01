const tieng=(ai,t)=>{const k=Math.min(AM.length-1,Math.round(t*30)),l=LOI.find(l=>t>=l.s-.05&&t<l.e+.1);return l&&l.ai===ai?{noi:AM[k]<.13?0:AM[k],ro:RO[k]}:{noi:0,ro:.5}};
const ngo=(ai,x,y,s,t,o={})=>nguoi(ai,typeof x==='function'?x:()=>x,y,s,t,{...tieng(ai,t),...o});
const may=(z,x,y,f)=>{g.save();g.translate(540,780);g.scale(z,z);g.translate(-x,-y);f();g.restore()};
const day=(t,a,b,z0=1,z1=1.05)=>lerp(z0,z1,mem(a,b,t));
const gat=(t,...m)=>m.reduce((s,a)=>s+(mem(a,a+.16,t)-mem(a+.16,a+.5,t))*7,0);
const xep=(t,a,b,c=.35)=>mem(a,a+c,t)-mem(b,b+c,t);
const khung=(x,y,w,h,k,f,o={})=>the(x,y,k,()=>{bong(()=>R(-w/2,-h/2,w,h,o.r??30,o.nen||'#fff'),30,12);if(o.vach)R(-w/2,-h/2,14,h,[o.r??30,0,0,o.r??30],o.vach);f()},o.a||0);
const doGr=(h)=>{const b=g.createLinearGradient(0,-h/2,0,h/2);b.addColorStop(0,DOS);b.addColorStop(1,'#8f1016');return b},xaGr=(h)=>{const b=g.createLinearGradient(0,-h/2,0,h/2);b.addColorStop(0,'#49ad52');b.addColorStop(1,'#1f7431');return b};
const tia=(t,r,c)=>{g.save();g.rotate(t*.16);for(let i=0;i<14;i++){g.rotate(PI/7);P(`M${-r*.07} ${-r*.66} L0 ${-r} L${r*.07} ${-r*.66}Z`,c)}g.restore()};
const bongbong=(s,x,y,k,nen,mau,t,z=50,duoi=-1)=>the(x,y+S(t*1.9)*5,k,()=>{g.font=`800 ${z}px BV`;const w=g.measureText(s).width+90;bong(()=>{R(-w/2,-62,w,120,58,nen);P(`M${duoi*w*.22-30} 44 L${duoi*w*.36} 104 L${duoi*w*.22+34} 50Z`,nen)});chu(s,0,z*.3,z,mau)});
const so=(v,d=1)=>v.toFixed(d).replace('.',',');
/* chị Lan: hình tròn, tóc ngắn nâu, áo xanh lá */
function lan(x,y,r,k,t,vui=1,nhan=true){the(x,y,k,()=>{const u=r/100;bong(()=>{g.beginPath();g.arc(0,0,r,0,7);g.fillStyle='#fff';g.fill()},26,8);g.save();g.beginPath();g.arc(0,0,r*.93,0,7);g.fillStyle='#fbe3dc';g.fill();g.clip();g.scale(u*1.12,u*1.12);const n=S(t*1.5)*1.6;g.translate(n,8+S(t*2.1));
 to("-46,-20 -44,-58 -20,-78 10,-80 38,-64 48,-30 50,10 44,34 30,30 -28,30 -44,32 -50,8",'#4a2c22');
 to("-16,20* -16,46 16,46 16,20*",'#f2b48d');to("-66,104* -58,62 -30,46 -14,42* 0,58 14,42* 32,46 60,62 68,104*",XL,1.5,'#1c5f2b');to("-14,42* 0,58 14,42* 8,52 0,72 -8,52",'#fff');
 to("-34,-26 -36,-4 -28,18 -12,32 0,35 12,32 28,18 36,-4 34,-26 20,-50 -18,-50",'#fdd6ba',1.2,'#9a6147');ma([-21,8],12,'247,120,105',.4);ma([21,8],12,'247,120,105',.4);
 const b=1-Math.max(0,1-Math.abs(((t*.31)%1)-.5)/.02),c=.07+.93*b;for(const q of[-1,1]){g.save();g.translate(q*15,-7);g.scale(1,c);tron(0,0,4.6,6,'#2a1713');tron(-1.5,-2.2,1.6,1.9,'#fff');g.restore();ke(q<0?[[-22,-10],[-15,-14.5],[-8,-11]]:[[8,-11],[15,-14.5],[22,-10]],1.8,'#2a1713');ke(vui>0?[[q*22,-21],[q*15,-24],[q*8,-22]]:[[q*22,-19],[q*15,-23],[q*8,-26]],2.3,'#5b3a2e')}
 ke([[-2,6],[0,8],[3,6]],1.2,'#c98466');if(vui>0)miengNu(0,16,0,.15,0);else ke([[-8,20],[0,16.5],[8,20]],2.4,'#a04a47');
 to("-44,30 -50,0 -44,-46 -22,-72 8,-76 36,-62 48,-30 48,18 40,30* 38,2 32,-24 14,-42 -2,-46* -14,-34 -32,-22 -37,2 -38,30*",'#5b372a',1,'#3a211a');ke("2,-72 -4,-58 -2,-46",1.2,'#7d5241');ke("10,-70 30,-50 41,-18 42,12",2.6,'#7d5241');ke("-14,-66 -36,-42 -43,-8",2.2,'#7d5241');
 g.restore();if(nhan){g.font='800 34px BV';const w=g.measureText(PHIM.ten).width+44;R(-w/2,r*.78,w,52,26,XL);chu(PHIM.ten,0,r*.78+38,34,'#fff')}})}
/* Bản tin AIAC kiểu hỏi đáp: cảnh vẽ theo PHIM.canh (sang.py, ghep.py tạo ra). Giờ hiện chữ nằm trong c.luc */
const s_=i=>LOI[i].s,e_=i=>LOI[i].e,hoa=s=>String(s||'').toLocaleUpperCase('vi');
/* chữ tự nhỏ lại cho vừa khung */
const vua=(s,x,y,z,f,max,n=800,c='center')=>{s=String(s||'');g.font=`${n} ${z}px BV`;const w=g.measureText(s).width;if(w>max)z=Math.floor(z*max/w);chu(s,x,y,z,f,n,c)};
/* một câu chia 2 dòng cân nhau */
const hai=(s,z,max)=>{const a=String(s||'').split(' ');g.font=`800 ${z}px BV`;if(a.length<2||g.measureText(s).width<=max)return[s];let b=null;for(let k=1;k<a.length;k++){const x=[a.slice(0,k).join(' '),a.slice(k).join(' ')],m=Math.max(...x.map(q=>g.measureText(q).width));if(!b||m<b[0])b=[m,x]}return b[1]};
const dong2=(s,y,z,f,max)=>{const d=hai(s,z,max);d.forEach((q,i)=>vua(q,0,y+(i-(d.length-1)/2)*z*1.25+z*.34,z,f,max))};
const gt=s=>{const m=String(s||'').replace(/\./g,'').match(/([\d,]+)\s*(tỷ|triệu|nghìn)?/);return m?parseFloat(m[1].replace(',','.'))*({'tỷ':1e9,'triệu':1e6,'nghìn':1e3}[m[2]]||1):0};
/* số chạy lên cho tới giá trị thật; chữ không phải số thì giữ nguyên */
const dem=(s,k)=>{const m=String(s).match(/^(\d+)(\s*(?:%|triệu|tỷ|ngày|lần).*)?$/);return m&&k<1&&+m[1]>4?Math.round(m[1]*k)+(m[2]||''):s};
const the2=(x,y,w,h,k,o,mau)=>khung(x,y,w,h,k,()=>{if(!o.g){dong2(o.t,0,52,MUC,w-70);return}vua(o.t,6,-h*.14,44,MUC,w-60,500);vua(o.g,6,h*.3,Math.min(92,h*.42),mau,w-56)},{vach:mau});
/* tay đưa lên khi có chữ mới, hạ xuống khi hết ý */
const tay=(t,ds,giu=1.5)=>Math.max(0,...ds.map(a=>xep(t,a-.1,a+giu)));
const nac=(t,ds,a,b)=>ds.reduce((v,q,i)=>lerp(v,lerp(a,b,ds.length>1?i/(ds.length-1):0),mem(q-.25,q+.1,t)),a);
const NAM=(t,ds,o={})=>ngo('nam',884,1640,.95,t,{lat:-1,tay:tay(t,ds),gio:nac(t,ds,-1.42,-1.14),gat:gat(t,...ds.map(q=>q+.25)),...o});
const VE={
 moc(t,c,i){const H=c.hang||[],q=c.luc.cau-.05,a=H.map((_,j)=>c.luc['hang'+j]-.3),r=mem(q,q+.35,t),n=H.length;may(day(t,c.s,c.e,1,1.07),540,780,()=>{
  H.forEach((h,j)=>the2(775,(n>1?lerp([520,770][j],[455,690][j],r):lerp(680,560,r)),520,210,nay(j?a[j]:Math.min(a[j],.05),.4,t),h,j===n-1&&n>1?DO:XL));
  khung(775,n>1?945:n?830:700,520,n?220:260,nay(n?q:.05,.45,t),()=>dong2(c.cau,0,58,'#fff',460),{nen:doGr(220),a:S(t*2)*.012});
  ngo('nu',250,1880,1.17,t,{tay:xep(t,a[0]??q,q+.9)*.95,gio:-1.3,q:.25,may:r,ngh:mem(q,q+.4,t)*.05,gat:gat(t,q+.2)})})},
 dap(t,c){const h=(c.hang||[])[0]||{},a=c.luc.hang0-.25;may(day(t,c.s,c.e+.3,1.02,1.08),540,780,()=>{the(330,740,nay(a,.5,t),()=>{tia(t,390,'rgba(122,179,46,.34)');bong(()=>R(-265,-170,530,340,44,doGr(340)),40,16);vua(hoa(h.t),0,-62,60,'#ffe0e0',470);vua(dem(h.g,mem(a+.1,a+.6,t)),0,74,108,'#fff',470)},S(t*2.4)*.02);
  ngo('nam',868,1890,1.08,t,{lat:-1,tay:xep(t,a-.25,999),gio:-1.32,may:.7,gat:gat(t,c.s+.15,a+.2)})})},
 chao(t,c){const a=c.s;may(day(t,a,c.e,1,1.03),540,780,()=>{the(540,350,nay(a-.05,.5,t),()=>{bong(()=>R(-350,-165,700,330,38,'#fff'),36,14);g.drawImage(A.logo,-235,-138,470,470*A.logo.height/A.logo.width);R(-312,32,318,100,18,DO);chu('BẢN TIN',-153,103,62,'#fff');R(-4,32,316,100,18,XL);chu('AIAC',154,103,62,'#fff')});
  ngo('nam',300,1398,.64,t,{tay:xep(t,a+.5,c.e-.4),gio:-1.12,vay:S(t*9.5+1)*.13,gat:gat(t,a+.5)});ngo('nu',760,1398,.63,t,{tay:xep(t,a+.2,c.e-.3),gio:-1.12,vay:S(t*9.5)*.13,may:.5})})},
 chuyen(t,c){const h=(c.hang||[])[0],b=h?c.luc.hang0-.25:0,q=c.luc.cau,k=mem(q-.1,q+.3,t);may(day(t,c.s,c.e,1,1.05),540,800,()=>{lan(770,590,150,nay(c.s+.1,.45,t),t,1);
  if(h)the2(770,900,500,190,nay(b,.45,t),h,XL);if(c.cau)bongbong(c.cau,740,h?1130:900,nay(q,.45,t),DO,'#fff',t,c.cau.length>20?40:46);
  ngo('nu',250,1560,.97,t,{tay:xep(t,c.s+.25,Math.max(c.s+1.2,q-.2))*.95,gio:-.62,q:lerp(.45,.1,k),may:k*.9,ngh:k*.05})})},
 hoi(t,c,i){const a=c.s+.1,lo=c.mat==='lo',z=c.cau.length>20?42:48,kieu=lo?0:c.thu%3===2&&c.cau.length>19?0:c.thu%3;
  if(kieu===2)return may(day(t,c.s,c.e,1,1.04),540,800,()=>{lan(540,385,96,nay(a,.4,t),t,1);bongbong(c.cau,540,610,nay(a+.1,.45,t),XL,'#fff',t,44);ngo('nu',195,1398,.68,t,{tay:xep(t,a+.2,c.e-.2),gio:-.75,q:.5,may:.6});ngo('nam',890,1398,.69,t,{lat:-1,q:.4,gat:gat(t,a+.9)})});
  may(day(t,c.s,c.e,1,1.06),540,780,()=>{if(kieu===0){lan(825,560,lo?145:128,nay(a-.05,.4,t),t,lo?-1:1);bongbong(c.cau,780,lo?870:810,nay(a+.05,.4,t),lo?DO:XL,'#fff',t,z,1)}else{bongbong(c.cau,735,560,nay(a,.45,t),'#fff',MUC,t,z);the(800,830,nay(a+.5,.45,t),()=>{bong(()=>{g.beginPath();g.arc(0,0,130,0,7);g.fillStyle=XL;g.fill()},30,10);chu('?',0,72,200,'#fff')},S(t*3)*.08)}
   ngo('nu',282,1895,1.19,t,{tay:kieu===1?xep(t,a+.3,999)*.85:0,gio:-.45,q:.33,may:lo?-.7:.8,ngh:lo?.06:.04})})},
 the(t,c){const H=c.hang,n=H.length,a=H.map((_,j)=>c.luc['hang'+j]-.25),k=c.chot?c.luc.chot-.3:1e9,an=1-mem(k-.1,k+.2,t),co=H.some(h=>h.g),hh=co?[0,0,240,200,165][n]:120,d=hh+(n>3?22:40),y0=n>3?480+hh/2:n>2?475+hh/2:590,m=c.mau==='do'?DO:XL;may(day(t,c.s,c.e,1,1.05),540,800,()=>{
   H.forEach((h,j)=>{const y=y0+j*d;if(h.g)the2(345,y,530,hh,nay(a[j],.45,t)*an,h,j===n-1&&!c.chot?DO:m);else khung(345,y,530,120,nay(a[j],.4,t)*an,()=>{tich(-210,0,mem(a[j]+.2,a[j]+.45,t),31);vua(h.t,-155,17,48,MUC,395,800,'left')},{r:28})});
   if(c.chot)the(330,740,nay(k,.5,t),()=>{tia(t,390,'rgba(122,179,46,.32)');bong(()=>R(-255,-170,510,340,44,doGr(340)),40,16);vua(hoa(c.chot.t),0,-66,58,'#ffe0e0',450);vua(c.chot.g,0,90,150,'#fff',440)},S(t*2)*.016);
   NAM(t,c.chot?[...a,k]:a,{may:c.mau==='do'?-.3:mem(k,k+.2,t)*.8})})},
 tru(t,c){const a=c.luc.goc-.3,b=c.luc.bot-.1,d=Math.max(b+.9,c.luc.con-.3),f=mem(b+.15,b+.85,t),z=mem(d-.25,d+.35,t),G=gt(c.goc.g),tl=Math.max(.18,Math.min(.6,G?gt(c.bot.g)/G:.3)),w=440;may(day(t,c.s,c.e,1,1.04)+.15*z,lerp(540,455,z),lerp(800,840,z),()=>{
   lan(165,478,90,nay(c.s+.16,.4,t),t,1);khung(430,488,360,150,nay(c.s+.3,.45,t),()=>{vua(c.goc.t,0,-22,38,MUC,320,500);the(0,46,nay(a,.35,t),()=>vua(c.goc.g,0,0,62,DO,320))},{r:26});
   the(345,845,nay(Math.max(a+.15,c.s+.5),.5,t),()=>{bong(()=>R(-250,-165,500,350,34,'#fff'),30,12);R(-220,-120,w,120,20,'#f2f4ee');R(-220,-120,w*(1-tl),120,[20,f>0?0:20,f>0?0:20,20],xaGr(120));
    g.save();g.translate(220-w*tl/2+f*Math.min(36,20+50*(1-tl)),-60-f*26);g.rotate(f*.1);bong(()=>R(-w*tl/2,-60,w*tl,120,[0,20,20,0],t>b?doGr(120):xaGr(120)),f*24,f*10);if(t>b)vua(c.bot.nhan||'bớt',0,17,46,'#fff',w*tl-10);g.restore();
    g.save();g.globalAlpha=mem(b,b+.3,t);vua(c.bot.t,125,62,38,MUC,210,500);vua(c.bot.g,125,118,44,DO,220);g.restore();g.save();g.globalAlpha=mem(d,d+.25,t);vua(c.con.t,-105,62,38,MUC,210,500);g.restore();the(-105,110,nay(d,.5,t),()=>vua(c.con.g,0,24,54,XL,225))});
   the(345,1165,nay(d+.25,.5,t),()=>{bong(()=>R(-250,-62,500,124,30,xaGr(124)),26,10);const dv=s=>String(s).split(' ');const[x,u]=dv(c.goc.g),[y,v]=dv(c.bot.g);vua(u===v&&u===dv(c.con.g)[1]?`${x} - ${y} = ${c.con.g}`:`${c.goc.g} - ${c.bot.g}`,0,18,48,'#fff',460)});
   NAM(t,[a,b,d],{tay:Math.max(tay(t,[a,b],1),xep(t,d-.3,999)),may:z*.8})})},
 cong(t,c){const n=c.luc.a-.15,l=Math.max(n+1,c.luc.b-.1),m=Math.max(l+.7,c.luc.tong-.3),x=Math.max(m+.6,c.luc.cau-.1),va=gt(c.a.g),vb=gt(c.b.g),vm=c.moc?gt(c.moc.g):0,dv=c.tong.g.replace(/[\d.,\s]+/,' ').trim(),chia={'tỷ':1e9,'triệu':1e6,'nghìn':1e3}[dv]||1,v=t<l?va*mem(n,n+.9,t):va+vb*mem(l+.1,m+.35,t),qua=vm&&v>vm*1.0005,cao=Math.max(vm,va+vb)*1.08,rung=qua?Math.exp(-(t-m-.2)*5)*S(t*60)*10*(t>m?1:0):0,so=q=>{q/=chia;return(q%1&&q<1000?q.toFixed(String(c.tong.g).match(/,(\d+)/)?.[1].length||0).replace('.',','):Math.round(q).toLocaleString('de-DE'))};
  may(day(t,c.s,c.e,1,1.04)+.12*xep(t,m-.2,x-.15),lerp(540,440,xep(t,m-.2,x-.15))+rung,800,()=>{
   the(340,770,nay(c.s+.2,.5,t),()=>{const H_=440,y0=230,Y=q=>y0-H_*q/cao;bong(()=>R(-265,-290,530,645,38,'#fff'),34,14);R(-215,y0-H_,150,H_,24,'#eef1ea');g.save();g.beginPath();g.roundRect(-215,y0-H_,150,H_,24);g.clip();const bx=Math.min(v,va);g.fillStyle=XL;g.fillRect(-215,Y(bx),150,y0-Y(bx));if(v>va){g.fillStyle=DOS;g.fillRect(-215,Y(v),150,Y(va)-Y(v))}g.restore();
     if(vm){g.setLineDash([14,10]);P(`M-235 ${Y(vm)} H235`,null,5,DO);g.setLineDash([]);vua(c.moc.t,245,Y(vm)-18,34,DO,300,800,'right')}
     g.save();g.globalAlpha=mem(n,n+.3,t);vua(c.a.t,-40,70,38,MUC,285,500,'left');vua(c.a.g,-40,130,54,XL,285,800,'left');g.restore();g.save();g.globalAlpha=mem(l,l+.3,t);vua(c.b.t,-40,-75,38,MUC,285,500,'left');vua('+'+c.b.g,-40,-16,54,DO,285,800,'left');g.restore();vua(`${c.tong.t} ${t>m+.35?c.tong.g:so(v)+' '+dv}`,0,310,58,qua?DO:XL,480)});
   if(c.cau)the(340,1190,nay(x,.5,t),()=>{bong(()=>R(-265,-60,530,120,24,doGr(120)),30,12);vua(c.cau,0,17,46,'#fff',490)},-.03);
   NAM(t,[n,l,m],{may:-mem(x-.1,x+.2,t)*.5})})},
 sosanh(t,c){const a=c.luc.hang0-.25,b=Math.max(a+.6,c.luc.hang1-.25);may(day(t,c.s,c.e,1,1.05),540,800,()=>{
   the2(345,590,530,240,nay(a,.45,t),c.hang[0],'#5f6b5b');the(345,765,nay(b-.15,.35,t),()=>{g.beginPath();g.arc(0,S(t*5)*4,46,0,7);g.fillStyle=XL;g.fill();P(`M0 ${-20+S(t*5)*4} V${20+S(t*5)*4} M-17 ${4+S(t*5)*4} L0 ${21+S(t*5)*4} L17 ${4+S(t*5)*4}`,null,8,'#fff')});
   khung(345,965,530,290,nay(b,.5,t),()=>{vua(c.hang[1].t,0,-50,46,'#ffe0e0',470,500);vua(c.hang[1].g,0,70,100,'#fff',470)},{nen:doGr(290)});NAM(t,[a,b],{may:.2})})},
 viec(t,c){const H=c.hang,n=H.length,a=H.map((_,j)=>c.luc['hang'+j]-.35),h=[0,0,190,180,155][n],d=h+[0,0,35,28,20][n],y0=n>3?480+h/2:n>2?490+h/2:560,hv=nay(c.s+.1,.35,t)*(1-mem(a[0]-.2,a[0],t));may(day(t,c.s,c.e,1,1.05),540,800,()=>{
   if(a[0]>c.s+.7)the(345,760,hv,()=>{tia(t,330,'rgba(122,179,46,.3)');g.beginPath();g.arc(0,0,170,0,7);g.fillStyle=xaGr(340);g.fill();chu(n,0,45,200,'#fff');chu('việc',0,112,54,'#fff')});
   H.forEach((q,j)=>khung(345,y0+j*d,560,h,nay(a[j],.45,t),()=>{const xg=a[j+1]!==undefined?a[j+1]:c.e-.9;g.beginPath();g.arc(-205,0,48,0,7);g.fillStyle=t>xg?XL:DO;g.fill();if(t>xg)P('M-226 2 L-210 18 L-182 -16',null,10,'#fff');else chu(j+1,-205,23,64,'#fff');vua(q.t,-138,q.g?-10:16,42,MUC,395,800,'left');if(q.g)vua(q.g,-138,44,38,MUC,395,500,'left')}));
   NAM(t,a,{may:.4})})},
 cuoi(t,c){const a=c.s+.16,b=c.luc.cau-.15,h=LOI[LOI.length-1].e+.05,q=(c.hang||[])[0]||{};may(day(t,a,HET,1,1.03),540,780,()=>{
   the(540,400,nay(a+.1,.45,t)*(1-mem(b-.15,b+.1,t)),()=>{bong(()=>R(-390,-130,780,260,40,doGr(260)),34,14);vua(q.t,0,-24,58,'#fff',710,500);vua(q.g,0,64,82,'#fff',710)},S(t*2)*.01);
   the(540,345,nay(b,.5,t),()=>{bong(()=>R(-390,-195,780,390,40,'#fff'),36,14);g.drawImage(A.logo,-220,-172,440,440*A.logo.height/A.logo.width);vua(c.cau||'Cần hỏi thêm, nhắn AIAC',0,18,42,MUC,700,500);the(0,100,nay(b+.3,.5,t)*(1+.04*S(t*5)*mem(b+1,b+1.3,t)),()=>{R(-330,-62,660,124,62,xaGr(124));chu('0914 881 612',0,28,80,'#fff')})});
   ngo('nu',300,1398,.645,t,{tay:Math.max(xep(t,a+.2,b-.1)*.9,xep(t,h-.2,999)),gio:t>h-.4?-1.12:-.75,vay:t>h-.4?S(t*9.5)*.13:undefined,q:.15,may:.5});ngo('nam',790,1398,.635,t,{lat:-1,tay:xep(t,h-.1,999),gio:-1.12,vay:S(t*9.5+1)*.13,q:.2,gat:gat(t,a+.8,b+1.2)})})}};
let thu=0;const CANH=PHIM.canh.map((c,i)=>{if(c.kieu==='hoi')c.thu=c.mat==='lo'?0:thu++;return Object.assign(c,{d:i,chao:c.kieu==='chao',tieu:['chuyen','the','tru','cong','sosanh','viec'].includes(c.kieu)?hoa(c.dau):'',mau:c.kieu==='chuyen'||c.kieu==='viec'?XL:c.mau==='xanh'?XL:DO,ve:t=>VE[c.kieu](t,c,i)})});
CANH.forEach((c,i)=>{c.s=i?Math.max(s_(i)-.16,e_(i-1)+.04):0});CANH.forEach((c,i)=>{c.e=i<CANH.length-1?CANH[i+1].s:HET;if(c.kieu==='tru')c.an=Math.max(c.luc.bot+.8,c.luc.con-.3)-.25;if(c.kieu==='cong')c.an=Math.max(c.luc.a+1.5,c.luc.tong-.3)-.2});
const TRUOT=CANH.flatMap((c,i)=>i&&(c.chao||['chuyen','cuoi'].includes(c.kieu)||CANH[i-1].chao)?[i]:[]);
/* ===== phụ đề: ngắt theo dấu câu, tối đa 2 dòng ===== */
const TRANG=[];{const c=document.createElement('canvas').getContext('2d');const lam=()=>{c.font='800 56px BV';for(const l of LOI){let p=[],r=()=>{if(p.length){TRANG.push({s:p[0][1],e:p[p.length-1][2],tu:p});p=[]}};const rong=q=>c.measureText(q.map(x=>x[0]).join(' ')).width;
  for(const w of l.tu){if(p.length&&dong([...p,w]).length>2){let k=-1;p.forEach((x,i)=>{if(/,$/.test(x[0])&&i>1)k=i});if(k<0)p.forEach((x,i)=>{if(i>3&&i<p.length-1&&/^(có|được|thì|là|khi|mà)$/.test(p[i+1][0]))k=i});if(k>=0&&k<p.length-1){const du=p.splice(k+1);r();p=du}else r()}p.push(w);if(/[.!?]$/.test(w[0])||/,$/.test(w[0])&&rong(p)>760)r()}r()}
  TRANG.forEach((p,i)=>{p.s-=.12;p.d=dong(p.tu);const n=TRANG[i+1];p.e=Math.min(p.e+.7,n?n.tu[0][1]-.12:HET)})};
 var dong=ds=>{const R_=[];let r=[];for(const w of ds){if(r.length&&c.measureText([...r,w].map(x=>x[0]).join(' ')).width>940){R_.push(r);r=[]}r.push(w)}R_.push(r);if(R_.length===2){let best=null;for(let k=1;k<ds.length;k++){const a=c.measureText(ds.slice(0,k).map(x=>x[0]).join(' ')).width,b=c.measureText(ds.slice(k).map(x=>x[0]).join(' ')).width,m=Math.max(a,b)+(/[,.]$/.test(ds[k-1][0])?-120:0);if(Math.max(a,b)<=940&&(!best||m<best[0]))best=[m,k]}if(best)return[ds.slice(0,best[1]),ds.slice(best[1])]}return R_};var lamTrang=lam}
function phude(t){const p=TRANG.find(p=>t>=p.s&&t<p.e);if(!p)return;const k=mem(p.s,p.s+.12,t);g.save();g.globalAlpha=k;g.font='800 56px BV';g.textAlign='left';p.d.forEach((r,j)=>{const w=g.measureText(r.map(x=>x[0]).join(' ')).width;let x=540-w/2;for(const c of r){g.fillStyle=t>c[2]+.03?MUC:t>=c[1]-.04?DOS:'#9aa396';g.fillText(c[0],x,(p.d.length>1?1522:1556)+j*74+(1-k)*8);x+=g.measureText(c[0]+' ').width}});g.restore()}
const VUA=f=>{g.save();g.translate(540,166);g.scale(.87,.87);g.translate(-540,0);f();g.restore()};
function ve(t){g.setTransform(1,0,0,1,0,0);nen(t);const X=CANH.map(c=>c.s),xc=TRUOT.find(i=>Math.abs(t-X[i])<.3),i=CANH.findIndex(c=>t<c.e),c=CANH[i<0?CANH.length-1:i];
 if(xc===undefined)VUA(()=>c.ve(t));else{const k=ss(0,1,(t-X[xc]+.3)/.6);for(const[j,dx]of[[xc-1,-1180*k],[xc,1180*(1-k)]]){g.save();g.translate(dx,0);VUA(()=>CANH[j].ve(t));g.restore()}const x=1230-k*1500;for(const[d,m,w]of[[0,DO,26],[40,XL,16]]){g.beginPath();g.moveTo(x+d+150,-20);g.bezierCurveTo(x+d-60,420,x+d+190,860,x+d,1420);g.lineWidth=w;g.strokeStyle=m;g.stroke()}}
 duoi(t);if(!c.chao&&!(c.kieu==='cuoi'&&t>c.luc.cau-.3)){g.drawImage(A.logo,56,300,214,214*A.logo.height/A.logo.width);chu('0914 881 612',1028,330,34,XD,500,'right');if(PHIM.vidu)chu('Ví dụ minh họa',1028,366,26,'#6c7a68',500,'right')}
 if(c.tieu&&(xc===undefined||t>c.s+.1))VUA(()=>tieu(c.tieu,c.mau,mem(c.s+.1,c.s+.4,t)*(c.an?1-mem(c.an,c.an+.25,t):1)));phude(t);
 g.fillStyle='rgba(20,83,43,.12)';g.fillRect(0,1910,W,10);g.fillStyle=XL;g.fillRect(0,1910,W*t/HET,10)}
const SAN=Promise.all([...['Áộ','A'].flatMap(c=>[800,500].map(w=>document.fonts.load(w+' 50px BV',c))),...Object.values(A).map(i=>i.decode())]).then(()=>lamTrang());
