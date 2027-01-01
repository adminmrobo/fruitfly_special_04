import sys;SEED=sys.argv[1] if len(sys.argv)>1 else '0';sys.argv=['x',SEED];import torch,numpy as np,math,json,base64
exec(open('train.py').read().split("if __name__")[0]);m=M();m.load_state_dict(torch.load('m%s.pt'%SEED));m.eval()
LAM=8.;FR=24;SP_=LAM/(FR*DT)
def run(th,kind='g',Tm=96):
    with torch.no_grad():
        S,_=stimulus(1,Tm,[(kind,th,SP_,LAM,1,0)]);R=m.run(S,warm=60)[:,:,0];O=torch.relu(R[:,oi]);a=m.dec(O.reshape(-1,O.shape[-1])).reshape(Tm,len(hx),2);return torch.relu(R),a
t8={n:[] for n in T if n[:2] in('T4','T5')};ans=[]
for k in range(8):
    R,a=run(k*math.pi/4)
    for n in t8:t8[n].append(R[-FR:,ct==ti[n]].max(0).values.mean().item())
    ans.append((k*45,[round(v,2) for v in a[-FR:].mean((0,1)).tolist()],round(SP_/15*math.cos(k*math.pi/4),2),round(SP_/15*math.sin(k*math.pi/4),2)))
for n,v in t8.items():
    v=np.array(v);z=(v*np.exp(1j*np.arange(8)*np.pi/4)).sum()/max(v.sum(),1e-6);print(n,v.round(2),'선호 %d도 방향성 %.2f'%(np.degrees(np.angle(z))%360,abs(z)),'DSI %.2f'%((v.max()-v[(v.argmax()+4)%8])/(v.max()+v[(v.argmax()+4)%8]+1e-6)))
print('답',ans)
# 처음 보는 속도·간격으로 방향 맞히기
rs=np.random.RandomState(99);e=[];ok_=0;K=60
with torch.no_grad():
    for _ in range(K//10):
        S,Y=stimulus(10,30,None);keep=(Y[:,-1].abs().sum(-1)>0);R=m.run(S,warm=20);O=torch.relu(R[15:][:,oi].permute(0,3,1,2));p=m.dec(O.reshape(-1,O.shape[-1])).reshape(O.shape[:3]+(2,)).mean((0,2))
        for b in range(10):
            if keep[b]:
                d_=math.degrees(abs((math.atan2(p[b,1],p[b,0])-math.atan2(Y[b,-1,1],Y[b,-1,0])+math.pi)%(2*math.pi)-math.pi));e.append(d_)
print('새 자극 방향 오차 중앙값 %.0f도, 45도 안 %.0f%%, n=%d'%(np.median(e),100*np.mean(np.array(e)<45),len(e)))
SH=[('R1',0,0),('L1',1,0),('L2',1,1),('L3',1,2)]+[(n,2,i) for i,n in enumerate(['Mi1','Tm3','Mi4','Mi9'])]+[(n,3,i) for i,n in enumerate(['Tm1','Tm2','Tm4','Tm9'])]+[('T4'+c,4,i) for i,c in enumerate('abcd')]+[('T5'+c,5,i) for i,c in enumerate('abcd')]
sel=[ti[n] for n,_,_ in SH];id_=torch.tensor([[idx[(t,u,v)] for (u,v) in hx] for t in sel])
RR,ar=run(math.pi);ST=run(math.pi,'still')[0];
with torch.no_grad():dk=m.run(torch.full((1,80,len(hx)),.5),warm=60)[:,:,0];DK=torch.relu(dk)
A=RR[-FR:][:,id_].numpy();B=ST[-1:][:,id_].numpy();C=DK[-1:][:,id_].numpy()
al=run(0)[0][-FR:][:,id_].numpy();dev=lambda x:np.abs(x-C);a_,b_=dev(A),dev(al)
hi=np.percentile(np.concatenate([a_,b_]),99.5,axis=(0,2))
for i in (range(12,16),range(16,20)):
    a_[:,list(i)]=np.maximum(A-C,0)[:,list(i)];b_[:,list(i)]=np.maximum(al-C,0)[:,list(i)];hi[list(i)]=np.percentile(np.concatenate([a_,b_])[:,list(i)],99.5)
q=lambda x:np.clip(x/(hi+1e-6)[None,:,None],0,1)
print('오른쪽/왼쪽 평균',[(n[0],round(float(q(a_)[:,i].mean()),2),round(float(q(b_)[:,i].mean()),2)) for i,n in enumerate(SH)])
T4T5={n:[round(float(q(a_)[:,nn].mean()),3),round(float(q(b_)[:,nn].mean()),3)] for nn,(n,g,_) in enumerate(SH) if g>=4}
C2=C.copy();b64=lambda x:base64.b64encode((x*255).round().astype('u1').tobytes()).decode()
nm={n:i for i,(n,_,_) in enumerate(SH)};ed=[]
for e_ in d['edges']:
    if e_['src'] in nm and e_['tar'] in nm and e_['src']!=e_['tar']:
        ga,gb=SH[nm[e_['src']]][1],SH[nm[e_['tar']]][1]
        if gb<=ga:continue
        ed.append([nm[e_['src']],nm[e_['tar']],e_['alpha'],sum(c for _,c in e_['offsets'])])
ed=[x for x in ed if x[3]>=8];mx=max(x[3] for x in ed);ed=[[x[0],x[1],x[2],round(min(1,(x[3]/60)),2)] for x in ed]
v=ar[-FR:].mean((0,1));print('오른쪽 자극의 답',v.tolist(),'연결선',len(ed))
J={'types':[{'n':n,'g':g,'i':i} for n,g,i in SH],'hex':[[round(float(x),3),round(float(y),3)] for x,y in XY],'act':{'right':b64(q(a_)),'left':b64(q(b_)),'dark':b64(q(C*0))},'frames':{'right':FR,'left':FR,'dark':1},'edges':ed,'ans':{'right':'무늬가 오른쪽으로 움직인다','left':'무늬가 왼쪽으로 움직인다','dark':'움직임이 없다','cut':'답하지 못한다'},'meta':{'cells':N,'conn':len(src),'learned':len(sg)+2*len(T),'col':len(hx)},'mean':T4T5,'tune':{n:[round(x,2) for x in v] for n,v in t8.items()},'test':[float(round(np.median(e),1)),len(e),float(np.mean(np.array(e)<45))]}
json.dump(J,open('eye3d%s.json'%SEED,'w'),ensure_ascii=False);print('KB',len(json.dumps(J))//1024,J['meta'])
