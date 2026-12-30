/* Chuyện nhà chị Tư: 4 nhân vật kiểu biếm họa, cử động được. Gốc tọa độ ở bàn chân, đi lên là số âm.
   o: t (giây), noi (0..1 độ mở miệng), nhin (-1..1), ngh (nghiêng đầu), tayT, tayP: [x,y,cong] vị trí bàn tay, camT, camP: hàm vẽ đồ cầm */
const W=1080,H=1920,C=document.getElementById('c'),g=C.getContext('2d'),INK='#221a1a';let SW=7,LOGO;
const kep=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,mem=(a,b,x)=>{x=kep((x-a)/(b-a));return x*x*(3-2*x)},em=x=>{x=kep(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},ra=x=>1-Math.pow(1-kep(x),3),nay=x=>{x=kep(x);return 1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2)};
const rnd=s=>()=>(s=s*16807%2147483647)/2147483647;
const net=(w,c=INK)=>{g.lineWidth=w;g.strokeStyle=c;g.lineCap=g.lineJoin='round'};
const P=(d,f,w=SW)=>{const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(w){net(w);g.stroke(p)}};
const F=(d,f)=>P(d,f,0),L=(d,w=SW,c=INK)=>{net(w,c);g.stroke(new Path2D(d))};
const E=(x,y,a,b,f,w=SW)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);if(f){g.fillStyle=f;g.fill()}if(w){net(w);g.stroke()}};
const R=(x,y,w,h,r,f,s=SW)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=f;g.fill();if(s){net(s);g.stroke()}};
const T=(d,w,c)=>{L(d,w+SW*2);L(d,w,c)};
const chu=(s,x,y,z,f,n=800,c='center')=>{g.font=n+' '+z+'px BV';g.textAlign=c;g.fillStyle=f;g.fillText(s,x,y)};
const N=(x,y,a,sx,sy,f)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(sx,sy);f();g.restore()};
/* xoay quanh một điểm */
const Q=(x,y,a,sx,sy,f)=>N(x,y,a,sx,sy,()=>{g.translate(-x,-y);f()});
const chop=(t,k)=>{const c=(t*.55+k)%2.3;return c<.09?Math.max(.08,Math.abs(c/.045-1)):1};
const mat=(x,y,a,b,t,k,o,nx=0,ny=0,tr=11)=>{const h=chop(t,k)*(o.soc?1.16:1),q=o.soc?.6:1;Q(x,y,0,o.soc?1.08:1,h,()=>{E(x,y,a,b,'#fff');E(x+nx+(o.nhin||0)*a*.34,y+ny,tr*q,tr*1.18*q,INK,0);if(!o.soc)E(x+nx+4+(o.nhin||0)*a*.34,y+ny-5,4,4,'#fff',0)})};
const tay=(x0,y0,[x1,y1,cong],w,c)=>{const mx=(x0+x1)/2,my=(y0+y1)/2,dx=x1-x0,dy=y1-y0;T(`M${x0} ${y0} Q${mx-dy*cong} ${my+dx*cong} ${x1} ${y1}`,w,c)};
/* bàn tay: kiểu nam, xoe, chi, like. a là hướng cổ tay (0 là hướng lên) */
function ban(x,y,a,kieu,S,lat=1,s=1){N(x,y,a,lat*s,s,()=>{
 if(kieu==='xoe'){T('M-16 -12 L-36 -48 M-5 -18 L-13 -66 M8 -18 L13 -66 M19 -10 L39 -50',13,S);T('M-20 4 L-46 -2',13,S);E(0,0,30,27,S);F('M-22 -16 L25 -16 L23 0 L-20 0Z',S);L('M-11 8 Q0 17 13 9',4)}
 else if(kieu==='chi'){T('M-12 -14 L-24 -74',15,S);T('M-18 6 L-44 -2',13,S);E(0,0,27,27,S);L('M-1 -20 Q3 -10 -1 -2 M13 -16 Q17 -6 12 2',4)}
 else if(kieu==='like'){T('M-8 -14 L-12 -52',17,S);E(0,0,29,27,S);L('M12 -14 Q24 -10 22 -4 M10 0 Q24 2 20 8',4)}
 else E(0,0,25,23,S)})}
/* ===== đồ cầm ===== */
function phieu(){R(-92,-122,184,244,8,'#fffdf4');F('M-88 -118 H88 V-74 H-88Z','#1f9d4a');L('M-92 -74 H92',5);chu('PHIẾU GIAO HÀNG',0,-90,17.5,'#fff');chu('Ngày giao',0,-46,17,'#5d5552',700);chu('31/12/2026',0,-12,28,'#d8232a');for(let i=0;i<3;i++){L(`M-70 ${10+i*18} H${22-i*14}`,6,'#c9c2b4');L(`M46 ${10+i*18} H70`,6,'#c9c2b4')}N(4,86,-.12,1,1,()=>{g.beginPath();g.roundRect(-76,-20,152,38,7);net(5,'#d8232a');g.stroke();chu('CHƯA CÓ HÓA ĐƠN',0,5,14.5,'#d8232a')})}
function banh(can){E(0,0,44,42,'#f0b04e');E(-10,-12,22,16,'#ffd590',0);L('M-20 10 Q0 24 22 8 M-14 -2 L-14 -2 M6 -6 L6 -6 M16 14 L16 14',5,'#a86a24');if(can){P('M-26 -34 Q-18 -16 -4 -24 Q4 -8 18 -20 Q30 -10 38 -22 L44 -60 L-34 -60Z','#000',0)}}
function banhCan(){P('M-42 8 C-44 -14 -36 -26 -28 -30 Q-18 -12 -4 -22 Q6 -6 18 -18 Q28 -8 38 -18 C46 0 42 40 0 42 C-28 42 -42 26 -42 8Z','#f0b04e');F('M-28 -26 Q-18 -8 -4 -18 Q6 -2 18 -14 Q28 -4 37 -14 L36 -4 Q26 6 18 0 Q4 12 -4 -2 Q-18 8 -30 -10Z','#7a4a1e');L('M-20 22 Q0 32 22 20',5,'#a86a24')}
function hop(x,y,w,h,f){R(x,y,w,h,8,f);F(`M${x+w*.4} ${y+4}h${w*.2}v${h-8}h${-w*.2}Z`,'#ffd45e');E(x+w/2,y+h/2,Math.min(w,h)*.22,Math.min(w,h)*.22,'#fff3c9',4)}
function mayTinh(x,y,w,h){R(x,y,w,h,10,'#3b5566');R(x+12,y+12,w-24,h*.24,4,'#cdeed6',3);chu('2%',x+w*.66,y+h*.27,h*.17,'#1b3b2c');for(let j=0;j<3;j++)for(let i=0;i<3;i++)R(x+13+i*(w-22)/3,y+h*.45+j*h*.17,(w-46)/3,h*.11,3,i+j===4?'#ffc24d':'#fff',0)}
/* khăn rằn */
let KR;function khan(d){if(!KR){const c=document.createElement('canvas');c.width=c.height=18;const q=c.getContext('2d');q.fillStyle='#fbf7ee';q.fillRect(0,0,18,18);q.fillStyle='rgba(42,42,51,.55)';q.fillRect(0,2,18,7);q.fillRect(2,0,7,18);KR=g.createPattern(c,'repeat')}P(d,KR)}
/* chân chạy: hông (x,y), biên độ, pha */
const chanChay=(x,y,b,p,w,c,giay)=>{const fx=x+Math.sin(p)*b,fy=-20-Math.max(0,Math.cos(p))*b*.75,kx=(x+fx)/2+b*.35,ky=(y+fy)/2;T(`M${x} ${y} Q${kx} ${ky} ${fx} ${fy}`,w,c);N(fx,fy+8,Math.sin(p)*-.3,1,1,()=>P('M-34 6 C-38 -22 10 -28 34 -8 L36 6Z',giay))};
/* ===== chị Tư ===== */
function tu(o){const S='#f6bf93',D='#e0313a',H_='#2a1816',t=o.t,b=Math.sin(t*2.6)*3,m=o.noi||0,vui=o.vui;
 if(o.chay!=null){chanChay(-40,-120,60,o.chay,34,'#2f3150','#ffc24d');chanChay(40,-120,60,o.chay+Math.PI,34,'#2f3150','#ffc24d')}else{T('M-48 -120 L-54 -26',34,'#2f3150');T('M48 -120 L56 -26',34,'#2f3150');E(-66,-14,42,17,'#ffc24d');E(68,-14,42,17,'#ffc24d')}
 g.translate(0,b);const dau=f=>Q(0,-370,o.ngh||0,1,1,f);dau(()=>E(0,-520,138,122,H_));
 const tT=o.tayT||[-112,-196,.62],tP=o.tayP||[186,-452,.34];
 if(!o.tayTruoc){if(o.camP)N(tP[0],tP[1],0,1,1,o.camP);tay(80,-340,tP,38,D);ban(tP[0]+(o.lechP||0),tP[1]-28,o.xoayP||0,o.kieuP||'chi',S)}
 P('M-62 -378 C-150 -310 -176 -150 -126 -108 C-70 -78 70 -78 126 -108 C176 -150 150 -310 62 -378 Z',D);F('M74 -340 C140 -290 158 -160 116 -114 C100 -104 80 -100 64 -98 C110 -160 112 -270 74 -340Z','#a81a26');L('M0 -352 C6 -260 4 -180 0 -92',5);for(const y of[-290,-230,-170])E(14,y,8,8,'#ffd45e',4);
 tay(-84,-344,tT,38,D);ban(tT[0]+8,tT[1]+4,0,o.kieuT||'nam',S);
 dau(()=>{P('M0 -628 C-116 -628 -134 -530 -124 -474 C-114 -386 -56 -352 0 -352 C56 -352 114 -386 124 -474 C134 -530 116 -628 0 -628Z',S);
  Q(14,-640,Math.sin(t*5.2)*.025*(1+m*2),1,1,()=>{L('M-86 -728 L116 -650',14);L('M-86 -728 L116 -650',7,'#ffd45e');E(14,-690,80,64,H_);L('M-34 -700 C-20 -734 30 -742 58 -716',7,'#6b4038');L('M-26 -676 C-8 -706 30 -710 52 -690',6,'#6b4038');R(-34,-650,96,20,10,D)});
  P('M-128 -472 C-146 -620 -70 -652 4 -648 C84 -652 148 -610 128 -472 C112 -540 70 -586 26 -596 C-20 -560 -96 -560 -128 -472Z',H_);L('M-92 -560 C-60 -606 -10 -622 30 -622',7,'#6b4038');E(-124,-430,11,15,'#3aa655',4);E(124,-430,11,15,'#3aa655',4);
  mat(-46,-496,30,33,t,.1,o,8,4);mat(50,-500,34,39,t,.1,o,6,6,12);const q=m*7;
  if(vui){L('M-82 -536 Q-50 -558 -18 -540',13);L('M22 -548 Q54 -572 88 -546',13)}else{L(`M-88 ${-530+q} L-18 ${-512+q}`,14);L(`M22 ${-560-q} Q58 ${-588-q} 94 ${-556-q}`,14)}L('M-80 -506 L-92 -514',5);L('M88 -510 L100 -520',5);
  L('M6 -482 Q30 -452 4 -446',6);E(-84,-438,22,14,'#f0705c',0);E(88,-440,22,14,'#f0705c',0);E(66,-404,4,4,INK,0);
  if(m<.06&&!vui)L('M-34 -404 Q4 -424 44 -408',8);else{const h=vui&&m<.06?.55:.35+m*.95;Q(4,-428,0,1-m*.1,h,()=>{P('M-46 -424 Q4 -440 54 -430 Q56 -366 6 -364 Q-42 -368 -46 -424Z','#6e1420',SW/Math.sqrt(h));g.save();g.clip(new Path2D('M-46 -424 Q4 -440 54 -430 Q56 -366 6 -364 Q-42 -368 -46 -424Z'));F('M-50 -440 H60 V-410 Q4 -418 -50 -410Z','#fff');E(8,-368,28,14,'#f0705c',0);g.restore()})}});
 if(o.tayTruoc){const v=()=>o.camP&&N(tP[0],tP[1],0,1,1,o.camP);if(!o.vatTruoc)v();tay(80,-340,tP,38,D);ban(tP[0],tP[1],o.xoayP||0,o.kieuP||'nam',S);if(o.vatTruoc)v()}}
/* ===== anh Ba ===== */
function ba(o){const S='#dd9d68',D='#2f86d1',K='#b98a4e',t=o.t,m=o.noi||0,b=Math.sin(t*2.2+1)*(o.soc&&!m?0:3);
 if(o.chay!=null){chanChay(-26,-350,130,o.chay,36,K,'#fff');chanChay(28,-350,130,o.chay+Math.PI,36,K,'#fff')}else if(o.ngoi){T('M-26 -350 Q-110 -340 -96 -200 L-100 -28',36,K);T('M28 -350 Q130 -340 110 -200 L116 -28',36,K);E(-110,-16,40,18,'#fff');E(128,-16,40,18,'#fff')}else{T('M-26 -350 C-60 -240 6 -160 -40 -28',36,K);T('M28 -350 C70 -240 4 -160 60 -28',36,K);P('M-90 -2 C-94 -34 -44 -40 -20 -30 L-18 -2Z','#fff');P('M112 -2 C116 -34 64 -40 40 -30 L38 -2Z','#fff')}g.translate(0,b);
 const tT=o.tayT||[-100,-392,.85],tP=o.tayP||[196,-690,.4];
 const tayP=()=>{tay(56,-560,tP,34,D);if(o.camP)N(tP[0],tP[1],0,1,1,o.camP);ban(tP[0],tP[1]-20,o.xoayP||0,o.kieuP||'xoe',S)};if(!o.tayTruoc)tayP();
 const than='M-58 -590 C-78 -470 -96 -400 -62 -332 L62 -332 C92 -400 80 -480 58 -590Z';P(than,D);g.save();g.clip(new Path2D(than));for(const y of[-520,-460,-400])F(`M-120 ${y-6}H120V${y+6}H-120Z`,'rgba(255,255,255,.88)');g.restore();P(than,null);R(-64,-350,128,22,6,'#5b3a21');R(-14,-354,28,30,5,'#ffd45e',5);
 if(o.camT)N(tT[0],tT[1],0,1,1,o.camT);tay(-56,-556,tT,34,D);ban(tT[0],tT[1],o.xoayT||0,o.kieuT||'nam',S,-1);
 T('M2 -590 L6 -650',36,S);L('M20 -622 Q30 -614 20 -606',5);khan('M-66 -606 C-30 -574 34 -574 70 -606 C80 -584 60 -558 10 -552 C-40 -552 -74 -580 -66 -606Z');Q(20,-566,Math.sin(t*2)*.05,1,1,()=>khan('M2 -566 L38 -566 L52 -480 L10 -474Z'));
 Q(6,-630,o.ngh||0,1,1,()=>{E(-72,-734,20,28,S);E(88,-734,20,28,S);const p=o.phong||0;
  P(`M6 -856 C-72 -856 -80 -790 -70 -730 C${-66-p*34} -654 -34 -626 8 -626 C52 -626 ${82+p*34} -660 86 -730 C94 -800 78 -856 6 -856Z`,S);
  P('M-80 -790 C-90 -920 96 -930 96 -792 C40 -806 -20 -806 -80 -790Z','#e0313a');P('M10 -822 C70 -842 150 -834 172 -812 C130 -800 60 -804 10 -808Z','#a81a26');R(-34,-866,72,38,8,'#fff',5);chu('GIAO',2,-838,24,'#e0313a');if(o.mu)o.mu();
  mat(-26,-748,25,28,t,.9,o,o.soc?0:8,3,10);mat(46,-748,28,32,t,.9,o,o.soc?0:8,3,11);
  if(p>.05){E(-52,-672,20*p,16*p,'#e88a5c',0);E(72,-672,20*p,16*p,'#e88a5c',0)}
  if(!o.ngam){const h=m?.45+m*.95:1;Q(14,-680,0,1-m*.12,h,()=>{const d='M-34 -680 Q14 -672 62 -684 Q58 -632 14 -630 Q-26 -634 -34 -680Z';P(d,m?'#6e1420':'#fff',SW/Math.sqrt(h));g.save();g.clip(new Path2D(d));if(m){F('M-40 -690H70V-668H-40Z','#fff');E(14,-632,24,12,'#f0705c',0)}else L('M14 -672 V-630 M-10 -674 V-636 M38 -676 V-636',3.5);g.restore()})}
  Q(14,-690,0,1,1+(o.ngam?Math.sin(t*16)*.06:0),()=>P('M12 -694 C-10 -712 -44 -696 -62 -672 C-34 -676 -10 -668 12 -676 C36 -668 60 -676 90 -674 C70 -700 34 -712 12 -694Z','#2a1816'));E(14,-714,27,24,'#cf8450');E(6,-722,7,6,'#f3bd8f',0);
  if(o.mo){const u=(t*.6)%1;g.save();g.globalAlpha*=1-u*u;g.translate(100,-770+u*70);P('M0 -20 C14 2 12 18 0 18 C-12 18 -14 2 0 -20Z','#8fd6f7',4);g.restore()}});
 if(o.tayTruoc)tayP()}
/* ===== bé Na: mèo tam thể mẫu B, chị chọn. Bình thường mắt lim dim, giật mình (soc) hoặc mo_ thì mở to ===== */
function na(o){const N_='#fff',V='#ffc933',t=o.t,m=o.noi||0,b=Math.sin(t*3)*3,d=Math.sin(t*2.4)*.16,mo=o.soc||o.mo_;
 Q(60,-80,d,1,1,()=>T('M60 -76 C150 -60 186 -130 150 -190 C136 -214 150 -236 172 -232',26,N_));
 if(o.chay!=null){chanChay(-28,-80,46,o.chay,30,N_,N_);chanChay(30,-80,46,o.chay+Math.PI,30,N_,N_)}else{E(-38,-12,34,16,N_);E(40,-12,34,16,N_);L('M-48 -12 V-4 M-34 -12 V-3 M32 -12 V-3 M48 -12 V-4',4);T('M-28 -80 L-32 -30',30,N_);T('M30 -80 L34 -30',30,N_)}g.translate(0,b);
 P('M-62 -216 C-94 -150 -90 -96 -78 -70 L78 -70 C90 -96 94 -150 62 -216Z',V);
 Q(0,-200,o.ngh||0,1,1,()=>{g.translate(0,244);
  const v=mo?-.1:Math.sin(t*4.4)>.93?.12:0;for(const k of[-1,1])Q(k*76,-630,v*k,1,1,()=>{P(`M${k*108} -560 L${k*122} -704 L${k*30} -650Z`,N_);F(`M${k*98} -610 L${k*106} -676 L${k*58} -646Z`,'#f7a79a')});
  const dau='M0 -664 C-120 -664 -142 -580 -132 -530 C-120 -462 -60 -436 0 -436 C60 -436 120 -462 132 -530 C142 -580 120 -664 0 -664Z';P(dau,N_);F('M-20 -660 C-60 -650 -112 -630 -124 -570 C-90 -590 -40 -600 -20 -660Z','#f0a04b');F('M40 -658 C70 -650 100 -634 112 -610 C80 -606 50 -620 40 -658Z','#4a3a36');P(dau);
  if(mo)for(const k of[-1,1])Q(k*56,-542,0,1,o.soc?1.1:chop(t,.4),()=>{E(k*56,-542,31,33,'#fff');E(k*56+(o.nhin||0)*9,-540,o.soc?9:16,o.soc?11:20,INK,0);if(!o.soc)E(k*56+6+(o.nhin||0)*9,-548,6,6,'#fff',0)});
  else{L('M-86 -546 Q-56 -526 -28 -544 M28 -544 Q56 -526 86 -546',9);L('M-86 -546 l-12 -10 M86 -546 l12 -10',6);F('M-76 -541 Q-56 -514 -38 -541Z',INK);F('M38 -541 Q56 -514 76 -541Z',INK)}
  const y=mo?-20:-m*5;L(`M-78 ${-580+y} Q-56 ${-594+y} -34 ${-582+y} M34 ${-582+y} Q56 ${-594+y} 78 ${-580+y}`,6);
  if(m)E(0,-482,13+m*4,6+m*15,'#7a1a24',5);else L('M0 -504 Q-12 -486 -28 -496 M0 -504 Q12 -486 28 -496',6);P('M-10 -514 Q0 -522 10 -514 Q0 -500 -10 -514Z','#f07a80',4);
  L('M-104 -510 L-164 -520 M-104 -498 L-162 -492 M104 -510 L164 -520 M104 -498 L162 -492',4);E(-88,-502,17,10,'#ffb3a8',0);E(88,-502,17,10,'#ffb3a8',0)});
 P('M-62 -214 C-30 -188 30 -188 62 -214 L58 -192 C30 -168 -30 -168 -58 -192Z','#d8323a');
 if(!o.tayT)mayTinh(-50,-158,100,116);Q(0,-184,Math.sin(t*4)*.12,1,1,()=>{E(0,-176,17,17,'#ffd45e',5);L('M-10 -176 L10 -176 M0 -174 L0 -164',4)});
 if(o.tayT)for(const[p,k,c]of[[o.tayT,-1,o.camT],[o.tayP,1,o.camP]]){if(c)N(p[0],p[1],0,1,1,c);tay(k*66,-186,p,26,V);E(p[0],p[1],23,20,N_);L(`M${p[0]-7} ${p[1]-14} v9 M${p[0]+7} ${p[1]-14} v9`,4)}else{tay(-70,-186,[-60,-104,.5],26,V);tay(70,-186,[60,-104,-.5],26,V)}if(!o.tayT)for(const k of[-1,1]){E(k*52,-100,22,19,N_);L(`M${k*44} -96 v8 M${k*54} -96 v8`,4)}}
/* ===== cô An ===== */
function an(o){const S='#fbd9c0',H_='#1f1412',D='#1f9d4a',t=o.t,m=o.noi||0,b=Math.sin(t*1.8)*2.5;
 Q(0,-812,Math.sin(t*1.2)*.01,1,1,()=>P('M0 -812 C-150 -816 -108 -640 -146 -500 C-152 -462 -110 -450 -84 -462 L84 -462 C110 -450 152 -462 146 -500 C108 -640 150 -816 0 -812Z',H_));T('M-26 -60 L-30 -16',16,S);T('M26 -60 L30 -16',16,S);P('M-54 -2 C-58 -24 -30 -30 -16 -18 L-12 -2Z','#d8323a');P('M54 -2 C58 -24 30 -30 16 -18 L12 -2Z','#d8323a');
 P('M-50 -350 C-86 -240 -92 -130 -74 -56 L74 -56 C92 -130 86 -240 50 -350Z','#20343f');g.translate(0,b);const tP=o.tayP||[76,-404,-.75],tT=o.tayT||[-104,-420,.5];tay(58,-524,tP,28,D);
 P('M-56 -548 C-84 -470 -56 -400 -70 -322 L70 -322 C56 -400 84 -470 56 -548Z',D);P('M-26 -556 L26 -556 L0 -430Z','#fff');P('M-30 -560 L-60 -540 L-40 -500 L-46 -486 L0 -420 L-14 -480Z','#2bb35a',5);P('M30 -560 L60 -540 L40 -500 L46 -486 L0 -420 L14 -480Z','#2bb35a',5);E(6,-384,6,6,'#ffd45e',4);E(6,-350,6,6,'#ffd45e',4);R(-52,-452,34,42,5,'#fff',5);F('M-49 -446h28v10h-28Z','#e0313a');
 Q(0,-590,o.ngh||0,1,1,()=>{T('M0 -560 L0 -600',28,S);P('M0 -782 C-84 -782 -90 -704 -80 -660 C-66 -604 -24 -578 0 -576 C24 -578 66 -604 80 -660 C90 -704 84 -782 0 -782Z',S);P('M-86 -640 C-112 -790 -40 -826 14 -806 C96 -816 112 -760 88 -640 C82 -712 58 -752 26 -776 C-10 -728 -74 -724 -86 -640Z',H_);L('M-66 -730 C-50 -776 -6 -794 20 -790',7,'#5a3a34');
  if(o.mo_){for(const k of[-1,1]){Q(k*36,-668,0,1,chop(t,1.3),()=>{E(k*36,-668,23,19,'#fff',6);E(k*36+3,-667,10,12,INK,0);E(k*36+6,-672,3.5,3.5,'#fff',0)});L(`M${k*16} -684 Q${k*38} -696 ${k*66} -676 L${k*76} -684`,8)}}
  else{L('M-58 -672 Q-34 -658 -12 -670 M14 -670 Q36 -658 60 -672',8);L('M-58 -672 L-70 -682 M60 -672 L72 -682',6);F('M-48 -668 Q-34 -648 -20 -668Z',INK);F('M22 -668 Q36 -648 50 -668Z',INK)}
  L('M-60 -706 Q-36 -720 -14 -708 M14 -708 Q38 -720 62 -706',7);L('M2 -660 Q12 -642 0 -638',5);if(m)E(4,-614,14,5+m*11,'#6e1420',5);else L('M-20 -616 Q4 -600 28 -622',7,'#c4242e');E(-54,-632,16,9,'#f0907c',0);E(56,-632,16,9,'#f0907c',0)});
 ban(tP[0]-8,tP[1],0,o.kieuP||'nam',S,1,.72);tay(-58,-524,tT,28,D);if(!o.kieuT){N(tT[0],tT[1],0,1,1,()=>{E(10,-8,18,17,S);P('M-46 -58 L20 -58 C20 -16 6 -8 -13 -8 C-32 -8 -46 -16 -46 -58Z','#fff');L('M20 -48 Q42 -46 38 -30 Q34 -20 16 -24',6);const s=Math.sin(t*3)*4;L(`M-24 -76 Q${-34+s} -92 -22 -106 M-2 -76 Q${-12+s} -92 0 -106`,5,'#8fa3ad')})}else ban(tT[0],tT[1],0,o.kieuT,S,-1,.8)}
const NHA={tu,ba,na,an};
const ve1=(k,x,y,s,o,sx)=>N(x,y,0,(sx||1)*s,s,()=>NHA[k](o));
