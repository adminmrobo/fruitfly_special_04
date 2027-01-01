"""초파리 눈 회로의 실제 연결(Lappalainen 외 2024 공개 자료)을 고정하고, 지도에 없는 값만 움직임 읽기 과제로 학습하는 작은 재현.
논문의 학습 결과가 아니다. 721기둥·Sintel 영상 대신 127기둥·합성 줄무늬와 가장자리를 쓴다."""
import json,math,sys,time,torch,numpy as np
E_=5;torch.manual_seed(int(sys.argv[1]) if len(sys.argv)>1 else 0);rs=np.random.RandomState(int(sys.argv[1]) if len(sys.argv)>1 else 0);torch.set_num_threads(2)
d=json.load(open('/home/claude/ext/flyvis/flyvis/connectome/fib25-fib19_v2.2.json'));E=5
T=[n['name'] for n in d['nodes']];P=[n['pattern'][1] for n in d['nodes']]
hx=[(u,v) for u in range(-E,E+1) for v in range(-E,E+1) if abs(u+v)<=E];idx={};cells=[]
for t,(n,p) in enumerate(zip(T,P)):
    for (u,v) in hx:
        if u%p[0]==0 and v%p[1]==0: idx[(t,u,v)]=len(cells);cells.append((t,u,v))
ti={n:i for i,n in enumerate(T)};src=[];tar=[];cnt=[];et=[];sg=[]
for k,e in enumerate(d['edges']):
    s,t=ti[e['src']],ti[e['tar']];sg.append(e['alpha'])
    for (du,dv),c in e['offsets']:
        for (u,v) in hx:
            a=idx.get((s,u,v));b=idx.get((t,u+du,v+dv))
            if a is not None and b is not None:src.append(a);tar.append(b);cnt.append(c);et.append(k)
N=len(cells);src,tar,et=map(torch.tensor,(src,tar,et));cnt=torch.tensor(cnt,dtype=torch.float32);sg=torch.tensor(sg,dtype=torch.float32)
ct=torch.tensor([c[0] for c in cells]);XY=np.array([(1.5*v,-math.sqrt(3)*(u+v/2)) for u,v in hx],dtype=np.float32);HX=torch.tensor(XY)
rec=torch.tensor([[idx[(ti['R%d'%r],u,v)] for (u,v) in hx] for r in range(1,9)]);out=[ti[n] for n in d['output_units'] if n[:2] in('T4','T5')];ok=[t for t in out if sum(c[0]==t for c in cells)==len(hx)]
oi=torch.tensor([[idx[(t,u,v)] for t in ok] for (u,v) in hx]);DT=.02
print('세포',N,'연결',len(src),'학습값',len(sg)+2*len(T),flush=True)
tc=torch.zeros(len(T)).index_add(0,ct[tar],cnt)/torch.bincount(ct,minlength=len(T));tt=torch.tensor([ti[e['tar']] for e in d['edges']]);GAIN=2.5
class M(torch.nn.Module):
    def __init__(s):
        super().__init__();mean=torch.zeros(len(sg)).index_add(0,et,cnt)/torch.bincount(et,minlength=len(sg)).clamp(min=1)
        s.lw=torch.nn.Parameter(torch.log(GAIN/tc[tt].clamp(min=8)));
        w0=(sg*torch.exp(s.lw.detach()))[et]*cnt;inp=torch.zeros(len(T)).index_add(0,ct[tar],w0)/torch.bincount(ct,minlength=len(T))*.5;st=torch.tensor([.5 if n[0]=='R' else 0. for n in T])
        s.b=torch.nn.Parameter(.5-inp-st+.03*torch.randn(len(T)));s.lt=torch.nn.Parameter(torch.log(.05*torch.exp(.25*torch.randn(len(T)))))
        s.dec=torch.nn.Sequential(torch.nn.BatchNorm1d(len(ok)),torch.nn.Linear(len(ok),16),torch.nn.Softplus(),torch.nn.Linear(16,2))
    def weights(s):return (sg*torch.exp(s.lw.clamp(max=-1.5)))[et]*cnt
    def run(s,stim,keep=False,warm=25): # stim: B,Time,H
        B,Tm,H=stim.shape;W=torch.sparse_coo_tensor(torch.stack([tar,src]),s.weights(),(N,N)).coalesce() if 0 else None;w=s.weights()
        V=s.b[ct][:,None].expand(N,B).clone();a=(DT/torch.exp(s.lt).clamp(min=DT,max=.3))[ct][:,None];b=s.b[ct][:,None];R=[]
        for t in range(-warm,Tm):
            x=stim[:,max(t,0)] if t>=0 else torch.full((B,H),.5);I=torch.zeros(N,B).index_add(0,rec.reshape(-1),x.T.repeat(8,1))
            I=I.index_add(0,tar,w[:,None]*torch.relu(V)[src]);V=(V+a*(-V+b+I)).clamp(-15,15)
            if t>=0:R.append(V)
        R=torch.stack(R);return R
    def read(s,R):return s.dec(torch.relu(R[:,oi])) # T,H,ok,B -> fix below
def stimulus(B,Tm,fixed=None):
    S=np.zeros((B,Tm,len(hx)),np.float32);Y=np.zeros((B,Tm,2),np.float32)
    for b in range(B):
        if fixed:kind,th,sp,lam,con,ph=fixed[b]
        else:kind=rs.choice(['g','on','off','still','flick'],p=[.35,.25,.25,.08,.07]);th=rs.rand()*6.2832;sp=rs.uniform(5,25);lam=rs.uniform(6,14);con=rs.uniform(.4,1);ph=rs.rand()*6.28
        ph2=(-10.5 if fixed else rs.uniform(-10,0));n=np.array([math.cos(th),math.sin(th)]);q=XY@n;st=0 if fixed else rs.randint(0,6)
        for t in range(Tm):
            m=max(0,t-st)*DT;mv=t>=st
            if kind=='g':S[b,t]=.5+.5*con*np.clip(2.5*np.sin(6.2832*(q-sp*m)/lam+ph),-1,1)
            elif kind in('on','off'):
                z=1/(1+np.exp(-(sp*m-12*.0-q-(0 if fixed else 0)+ph2)*3));S[b,t]=.5+(.5*con if kind=='on' else -.5*con)*z
            elif kind=='still':S[b,t]=.5+.5*con*np.sign(np.sin(6.2832*q/lam+ph));mv=False
            else:S[b,t]=.5+.5*con*math.sin(6.2832*t*DT*3);mv=False
            if mv:Y[b,t]=n*sp/15
    return torch.tensor(S),torch.tensor(Y)
if __name__=='__main__':
    m=M();steps=int(sys.argv[2]);opt=torch.optim.Adam([{'params':[m.lw],'lr':2e-2},{'params':[m.b],'lr':1e-2},{'params':[m.lt],'lr':2e-2},{'params':m.dec.parameters(),'lr':5e-3}]);t0=time.time();L=[]
    sch=torch.optim.lr_scheduler.OneCycleLR(opt,[2e-2,1e-2,2e-2,8e-3],total_steps=steps,pct_start=.15)
    for it in range(steps):
        S,Y=stimulus(6,30);R=m.run(S,warm=12);O=torch.relu(R[8:][:,oi].permute(0,3,1,2));p=m.dec(O.reshape(-1,O.shape[-1])).reshape(O.shape[:3]+(2,))  # T,B,H,2
        y=Y[:,8:].permute(1,0,2)[:,:,None].expand_as(p);loss=((p-y)**2).mean();act=torch.relu(R).mean();l=loss+.02*torch.relu(act-1.5)**2+.002*(R**2).mean().clamp(max=50)*0
        opt.zero_grad();l.backward();torch.nn.utils.clip_grad_norm_(m.parameters(),1.);opt.step();sch.step()
        with torch.no_grad():m.lt.clamp_(math.log(DT),math.log(.3))
        L.append(loss.item())
        if it%20==0:print(it,'손실 %.3f'%np.mean(L[-20:]),'활동 %.2f'%act.item(),'%ds'%(time.time()-t0),flush=True);torch.save(m.state_dict(),'m%s.pt'%sys.argv[1])
    torch.save(m.state_dict(),'m%s.pt'%sys.argv[1]);print('끝',time.time()-t0)
