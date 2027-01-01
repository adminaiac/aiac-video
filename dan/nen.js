const C=document.getElementById('c'),g=C.getContext('2d'),W=1080,H=1920;
const DO='#b3161d',DOS='#d8232a',XL='#2f9440',XS='#7ab32e',XD='#14532b',MUC='#20261f';
const kep=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,mem=(a,b,x)=>{x=kep((x-a)/(b-a));return x*x*(3-2*x)},nay=(a,d,t)=>{const x=kep((t-a)/d);return x<=0?0:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2)},S=Math.sin,PI=Math.PI;
const N=(x,y,a,s,f,sy=s)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s,sy);f();g.restore()};
const P=(d,f,w=0,c=MUC,k=g)=>{const p=new Path2D(d);if(f){k.fillStyle=f;k.fill(p)}if(w){k.lineWidth=w;k.strokeStyle=c;k.lineCap=k.lineJoin='round';k.stroke(p)}};
const R=(x,y,w,h,r,f,s=0,c=MUC)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill()}if(s){g.lineWidth=s;g.strokeStyle=c;g.stroke()}};
const bong=(f,b=28,y=10,c='rgba(20,50,25,.2)')=>{g.save();g.shadowColor=c;g.shadowBlur=b;g.shadowOffsetY=y;f();g.restore()};
const chu=(s,x,y,z,f,n=800,c='center')=>{g.font=n+' '+z+'px BV';g.textAlign=c;g.fillStyle=f;g.fillText(s,x,y)};
const A={};for(const k of['logo','logot','logotd']){A[k]=new Image();A[k].src=k+'.png'}
const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
/* ===== trường quay: trắng, đỏ, xanh lá theo logo ===== */
function nen(t,sang=0){const b=g.createLinearGradient(0,0,0,H);b.addColorStop(0,'#ffffff');b.addColorStop(.72,'#eef6e6');b.addColorStop(1,'#ffffff');g.fillStyle=b;g.fillRect(0,0,W,H);
 const k=S(t*.5)*26;P(`M1080 0 V${640+k} C930 ${520+k} 900 ${230-k} 560 0Z`,'#e4f1d6');P(`M1080 0 V${410-k} C960 ${330+k} 900 130 700 0Z`,'#cfe6b6');P(`M0 ${930+k} C150 ${1010-k} 190 1230 150 1470 H0Z`,'#f8e0e0');
 g.save();g.globalAlpha=.55;for(let i=0;i<9;i++){const x=(i*137+t*12)%1180-50,y=520+((i*211)%760)+S(t*.8+i)*18;g.beginPath();g.arc(x,y,5+i%3*3,0,7);g.fillStyle=i%2?'#cfe6b6':'#f3c9ca';g.fill()}g.restore()}
function duoi(t){const k=S(t*1.1)*5;g.save();g.translate(0,-14);P(`M0 ${1408+k} C300 ${1368-k} 720 ${1462+k} 1080 ${1392-k} V1500 H0Z`,DO);P(`M0 ${1432+k} C320 ${1392-k} 740 ${1484+k} 1080 ${1420-k} V1530 H0Z`,XS);P(`M0 ${1448+k} C320 ${1408-k} 740 ${1500+k} 1080 ${1438-k} V1960 H0Z`,'#fff');g.restore()}
const the=(x,y,s,f,a=0)=>{if(s>.01)N(x,y,a,s,f)};
function tieu(s,mau,k){if(k<.02)return;let z=54;g.font='800 54px BV';let w=g.measureText(s).width;if(w>900){z=Math.floor(54*900/w);g.font=`800 ${z}px BV`;w=g.measureText(s).width}w+=76;g.save();g.beginPath();g.rect(540-w/2*k-4,240,w*k+8,120);g.clip();bong(()=>R(540-w/2,252,w,92,18,mau),16,6);chu(s,540,298+z*.35,z,'#fff');g.restore()}
const tich=(x,y,k,r=27)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=XL;g.fill();g.save();g.translate(x,y);g.scale(r/27,r/27);g.setLineDash([46*k,99]);P('M-12 1 L-3 10 L13 -9',null,7,'#fff');g.restore()};
