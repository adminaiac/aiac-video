// node nhac.mjs hoi.json nhac.wav : cho tập bất kỳ, mỗi tập một tông, một nhịp. tự soạn nhạc nền hài nhẹ (đàn gảy, mộc cầm, trầm), đổi điệu đúng lúc đổi cảnh. Tự viết nên không dính bản quyền.
import fs from'fs';const[hf,ra]=process.argv.slice(2),J=JSON.parse(fs.readFileSync(hf)),SR=48000,N=Math.ceil((J.HET+.1)*SR),L=new Float32Array(N),R=new Float32Array(N);
let hat=12345+J.so*7;const TONG=[0,2,-2,3,-3,1][J.so%6],NH=[1,1.05,.96,1.08][J.so%4];const ng=()=>(hat=hat*16807%2147483647)/1073741823.5-1,f=m=>440*2**((m+TONG-69)/12);
const dat=(b,t,v,pan)=>{const i=Math.round(t*SR),l=v*Math.cos((pan+1)*Math.PI/4),r=v*Math.sin((pan+1)*Math.PI/4);for(let k=0;k<b.length&&i+k<N;k++)if(i+k>=0){L[i+k]+=b[k]*l;R[i+k]+=b[k]*r}};
const nho={};
function gay(m,d,sang){const K='g'+[m,d,sang];if(nho[K])return nho[K];const p=SR/f(m),n=Math.floor(p),b=new Float32Array(Math.round((d+.12)*SR)),v=new Float32Array(n+1);let q=0;for(let i=0;i<=n;i++){q+=(ng()-q)*sang;v[i]=q}let y=0;const g=.996**(n/200);for(let i=0;i<b.length;i++){const a=i%n,c=(a+1)%n;b[i]=v[a];y=(v[a]+v[c])*.5*g;v[a]=y}const D=d*SR;for(let i=0;i<b.length;i++)if(i>D)b[i]*=Math.exp(-(i-D)/(SR*.025));let M=0;for(const x of b)M=Math.max(M,Math.abs(x));for(let i=0;i<b.length;i++)b[i]/=M;return nho[K]=b}
function moCam(m){const K='m'+m;if(nho[K])return nho[K];const w=2*Math.PI*f(m)/SR,b=new Float32Array(SR*.7|0);for(let i=0;i<b.length;i++){const t=i/SR;b[i]=(Math.sin(w*i)*Math.exp(-t*7)+.28*Math.sin(3.93*w*i)*Math.exp(-t*22)+.1*Math.sin(9.2*w*i)*Math.exp(-t*50))*Math.min(1,i/60)}return nho[K]=b}
function go(k){const K='x'+k;if(nho[K])return nho[K];const b=new Float32Array(SR*.09|0);let q=0;for(let i=0;i<b.length;i++){const t=i/SR;if(k==='lac'){const x=ng();b[i]=(x-q)*.5*Math.exp(-t*60);q=x}else b[i]=(Math.sin(2*Math.PI*(k==='moc'?820:1180)*t)+.4*Math.sin(2*Math.PI*2130*t))*Math.exp(-t*70)}return nho[K]=b}
const tram=(t,m,v=.55,d=.22)=>dat(gay(m,d,.28),t,v,0),dan=(t,m,v=.3,d=.16,p=-.25)=>dat(gay(m,d,.6),t,v,p),moc_=(t,m,v=.3,p=.3)=>dat(moCam(m),t,v,p),hop=(t,ms,v=.2,d=.14)=>ms.forEach((m,i)=>dan(t+i*.011,m,v,d,-.3+i*.08));
const HA={C:[60,64,67,72],Am:[57,60,64,69],F:[57,60,65,69],G:[55,59,62,67],Dm:[57,62,65,69],E:[56,59,64,68],Am7:[57,60,64,67]},GOC={C:48,Am:45,F:41,G:43,Dm:50,E:40,Am7:45};
/* vui: bùm chát, giai điệu mộc cầm; mỗi số là nốt, 0 là nghỉ */
const GD=[72,0,76,79,0,76,72,0, 74,0,77,81,0,77,74,0, 76,0,79,84,0,83,79,76, 74,79,0,77,74,71,72,0];
function vui(s,e,bpm,hv,gd,v=1){const b=60/bpm;for(let i=0;s+i*b/2<e-.05;i++){const t=s+i*b/2,H=hv[Math.floor(i/8)%hv.length],k=i%8;if(k%4===0)tram(t,GOC[H]+(k===4?(H==='F'||H==='G'?7:-5):0),.5*v);if(k%4===2)hop(t,HA[H],.17*v);if(k%2)dat(go('lac'),t,.09*v,.4);const n=gd[i%gd.length];if(n)moc_(t+(i%2?.02:0),n,.24*v)}}
/* rón rén: trầm gảy đi từng bước, gõ mộc xen kẽ */
const RR=[45,0,48,0,52,0,51,0,52,0,48,0,45,0,44,0, 43,0,47,0,50,0,49,0,50,0,47,0,44,0,40,0];
function ronRen(s,e,bpm,v=1){const b=60/bpm;for(let i=0;s+i*b/2<e-.05;i++){const t=s+i*b/2,n=RR[i%32];if(n)tram(t,n,.55*v,.12);if(i%4===3)dat(go(i%8===3?'moc':'cao'),t,.09*v,.35);if(i%16===6||i%16===7)moc_(t,i%16===6?76:75,.17*v);if(i%16===14)hop(t,[60,64,69],.12*v,.07)}}
/* rượt đuổi: phi nước đại */
const RD=[69,71,72,74,76,0,76,0,75,76,75,76,72,0,69,0, 67,69,71,72,74,0,74,0,73,74,73,74,71,0,68,0];
function ruot(s,e,bpm){const b=60/bpm;for(let i=0;s+i*b/4<e-.05;i++){const t=s+i*b/4,H=['Am','Am','G','E'][Math.floor(i/16)%4];if(i%4===0)tram(t,GOC[H]+(i%8?7:0),.52,.1);if(i%4===2)hop(t,HA[H],.17,.07);if(i%2===0)dat(go('lac'),t,.1,.4);const n=RD[i%32];if(n)moc_(t,n+12*(Math.floor(i/64)%2),.2)}}
/* ấm: rải chậm, nhường lời cô An */
function am(s,e,bpm,hv,v=1){const b=60/bpm;for(let i=0;s+i*b/2<e-.05;i++){const t=s+i*b/2,H=hv[Math.floor(i/8)%hv.length],k=i%8;if(k===0)tram(t,GOC[H],.42*v,.7);dan(t,HA[H][[0,2,1,3,2,1,3,2][k]],.2*v,.45);if(k===4)moc_(t,HA[H][3]+12,.12*v)}}
const ket=(t,ns,v=.3)=>ns.forEach((n,i)=>{moc_(t+i*.09,n,v);dan(t+i*.09,n-12,v*.8,.3)});
const BO=[['C','Am','F','G'],['C','G','Am','F'],['F','G','C','Am'],['C','F','Dm','G']][J.so%4],DE=[[79,0,79,81,79,0,84,0,83,0,81,79,84,0,0,0],[84,0,83,84,81,0,79,0,76,0,77,79,72,0,0,0],[72,76,79,0,84,0,79,0,81,77,74,0,72,0,0,0]][J.so%3],GD2=J.so%2?GD:[...GD.slice(16),...GD.slice(0,16)];let vuiLan=0;
/* câu giận: khựng nhạc rồi dội một tiếng trầm */
const dap=h=>h.loi.filter(l=>l[3]==='gian'&&l[4]!=='an').forEach(l=>{tram(l[2]+.03,40,.5,.15)});
J.hoi.forEach((h,k)=>{const{s,e}=h,truoc=J.hoi[k-1];
 if(h.loai==='mo'){tram(s+.05,33,.6,.5);moc_(s+.07,75,.2);ronRen(s+.4,e-.1,128*NH);dap(h)}
 else if(h.loai==='de')vui(s+.05,e,138*NH,BO,DE);
 else if(h.loai==='moc'){for(let i=0;i<14;i++)moc_(s+i*.07,(i%2?79:72)+i%5,.15,i/7-1);tram(s+1.02,45,.5,.2)}
 else if(h.loai==='goi'){for(let c=0;c<2;c++)for(let i=0;i<5;i++)moc_(s+.05+c*.27+i*.045,i%2?88:84,.13);ronRen(s+.6,e,114*NH)}
 else if(h.loai==='ruot')ruot(s,e,148*NH);
 else if(h.loai==='dung'){tram(s+.02,33,.5,.8);for(let i=0;i<4;i++)moc_(s+.5+i*.13,[72,76,79,84][i],.15);am(s+1.05,e,88,['C','Am7','F','G'])}
 else if(h.loai==='viec'){am(s+.05,e,92,['C','G','Am','F']);for(const t of h.gv||[])ket(t-.04,[79,84],.14)}
 else if(h.loai==='ket'){ronRen(s,h.loi.at(-1)[2],98*NH,.95);const t=h.loi.at(-1)[2];tram(t+.08,40,.55,.15);tram(t+.3,33,.6,.6);moc_(t+.32,75,.18)}
 else if(h.loai==='moi')am(s+.1,e,96,['C','G','Am','F']);
 else if(h.loai==='het'){vui(s,e-.85,138*NH,['C','F','G','C'],DE);hop(e-.8,[60,64,67,72],.26,.6);tram(e-.8,36,.55,.7);moc_(e-.8,84,.26)}
 else if(h.loi.some(l=>['lo','gian','soc'].includes(l[3]))||h.nen==='dem')ronRen(s,e-.05,(h.nen==='dem'?92:112)*NH,h.nen==='dem'?.8:1),dap(h);
 else vui(s,e-.05,124*NH,BO,GD2,vuiLan++%2?.85:1)});
/* phòng vang ngắn, chuẩn âm lượng */
for(const[X,ds]of[[L,[1553,2417,3331]],[R,[1693,2239,3571]]]){const g=X.slice();for(const d of ds){const e=new Float32Array(N);let q=0;for(let i=d;i<N;i++){q+=((g[i-d]+e[i-d]*.42)-q)*.35;e[i]=q}for(let i=0;i<N;i++)X[i]+=e[i]*.13}}
let M=0;for(let i=0;i<N;i++)M=Math.max(M,Math.abs(L[i]),Math.abs(R[i]));const o=Buffer.alloc(44+N*4);o.write('RIFF',0);o.writeUInt32LE(36+N*4,4);o.write('WAVEfmt ',8);o.writeUInt32LE(16,16);o.writeUInt16LE(1,20);o.writeUInt16LE(2,22);o.writeUInt32LE(SR,24);o.writeUInt32LE(SR*4,28);o.writeUInt16LE(4,32);o.writeUInt16LE(16,34);o.write('data',36);o.writeUInt32LE(N*4,40);for(let i=0;i<N;i++){o.writeInt16LE(L[i]/M*30000|0,44+i*4);o.writeInt16LE(R[i]/M*30000|0,46+i*4)}fs.writeFileSync(ra,o);
