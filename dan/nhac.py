# nhac nen ban tin: piano dien am, dem day, tram mem, trong choi nhe. Tu viet nen khong dinh ban quyen
import numpy as np,sys,wave
SR=48000;T=float(sys.argv[1]);doi=[float(x) for x in sys.argv[3].split(',')];N=int((T+.2)*SR);M=np.zeros((2,N+SR*4));rng=np.random.default_rng(5)
f=lambda m:440*2**((m-69)/12)
def dat(b,t,v,p=0):
    i=int(t*SR)
    if i<0 or i>=N:return
    e=min(len(b),M.shape[1]-i);M[0,i:i+e]+=b[:e]*v*np.cos((p+1)*np.pi/4);M[1,i:i+e]+=b[:e]*v*np.sin((p+1)*np.pi/4)
def piano(m,d,v):
    n=int((d+1.1)*SR);t=np.arange(n)/SR;w=2*np.pi*f(m);br=.35+.5*v
    y=np.sin(w*t+br*np.exp(-t*5)*np.sin(w*t))+.28*np.sin(2*w*t*1.0007)*np.exp(-t*3.2)+.07*np.sin(5*w*t)*np.exp(-t*11)
    return y*np.exp(-t*(1.15+m/150))*np.minimum(1,t/.006)*np.where(t>d,np.exp(-(t-d)*5),1)
def dem(m,d):
    n=int((d+1.2)*SR);t=np.arange(n)/SR;y=0
    for k in(-.06,0,.07):
        w=2*np.pi*f(m+k)*t+rng.random()*6;y=y+np.sin(w)+.3*np.sin(2*w)+.1*np.sin(3*w)
    return y/3*np.minimum(1,t/.7)*np.minimum(1,np.maximum(0,(d+1.1-t)/1.1))
def tram(m,d):
    n=int((d+.25)*SR);t=np.arange(n)/SR;w=2*np.pi*f(m)*t;return (np.sin(w)+.25*np.sin(2*w)*np.exp(-t*4))*np.minimum(1,t/.012)*np.where(t>d,np.exp(-(t-d)*18),np.exp(-t*.8))
def choi(d=.09):
    n=int(d*2*SR);x=rng.normal(size=n);x=np.diff(x,prepend=0);t=np.arange(n)/SR;return x*np.minimum(1,t/.008)*np.exp(-t/d*3.2)
def trong():
    t=np.arange(int(.28*SR))/SR;return np.sin(2*np.pi*(48*t+14*(1-np.exp(-t*26))/8))*np.exp(-t*13)*np.minimum(1,t/.004)
P=60/94.;O=4*P
HA=[(48,[64,67,71,74]),(45,[60,64,67,71]),(41,[60,64,69,72]),(43,[59,62,67,72])]# Cmaj9 Am7 Fmaj7 Gsus
GD=[[(0,79),(1.5,76),(2.5,74)],[(0,72),(1.5,76),(3,79)],[(.5,81),(2,79),(3,76)],[(0,74),(2,71),(3,74)]]
ng=lambda t,a=.008:t+rng.normal()*a
k=0;t0=0
while t0<T-1.2:
    goc,ha=HA[k%4];cuoi=t0+O>T-2.2
    for i,m in enumerate(ha):dat(dem(m-12 if i<2 else m,O),t0,.10,(-.6,.6,-.3,.3)[i])
    if cuoi:
        for i,m in enumerate([48,55,64,71,74]):dat(piano(m,2.5,.5),t0+i*.05,.2,-.2+i*.1)
        break
    dat(tram(goc-12 if goc>43 else goc,P*1.4),ng(t0,.003),.34);dat(tram(goc-12 if goc>43 else goc,P*.9),ng(t0+2.5*P,.003),.25)
    for b,j in((0,0),(.5,1),(1,2),(1.5,3),(2,2),(2.5,1),(3,2),(3.5,3)):
        sw=.06*P if b%1 else 0;v=.55 if b%2==0 else .36+rng.random()*.08;dat(piano(ha[j],P*.9,v),ng(t0+b*P+sw),.17*v*1.6,-.35+j*.2)
    if k>=1:
        for b,m in GD[k%4]:dat(piano(m,P*1.3,.6),ng(t0+b*P),.12,.35)
        for b in(0,2):dat(trong(),t0+b*P,.34)
        for b in(1,3):dat(choi(.12),ng(t0+b*P,.004),.05,.1)
        for b in np.arange(0,4,.5):dat(choi(.035),ng(t0+b*P+(.06*P if b%1 else 0),.004),.016+.01*(b%1==0),-.25)
    t0+=O;k+=1
for d in doi:# lan gio nhe luc doi canh
    n=int(.9*SR);t=np.arange(n)/SR;x=np.convolve(rng.normal(size=n),np.ones(14)/14,'same');dat(x*np.sin(np.pi*np.minimum(1,t/.9))**3,d-.45,.16);
    for i,m in enumerate((76,79,84,88)):dat(piano(m,.5,.3),d+i*.055,.06,.2)
# vang phong
n=int(1.7*SR);t=np.arange(n)/SR;ir=rng.normal(size=(2,n))*np.exp(-t*3.6);ir=np.array([np.convolve(c,np.ones(9)/9,'same') for c in ir]);ir/=np.sqrt((ir**2).sum(1,keepdims=True))
L=M.shape[1]+n;wet=np.array([np.fft.irfft(np.fft.rfft(M[c],L)*np.fft.rfft(ir[c],L),L)[:M.shape[1]] for c in(0,1)]);M=(M+wet*.3)[:,:N]
t=np.arange(N)/SR;M*=np.minimum(1,t/.25)*np.clip((T-t)/1.3,0,1)**1.2;M=np.tanh(M/np.abs(M).max()*1.25)*.8
w=wave.open(sys.argv[2],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((M.T*32767).astype('<i2').tobytes());w.close()
