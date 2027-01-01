import numpy as np,pickle,json,base64,pandas as pd,fast_simplification as fs,trimesh
bn,G=pickle.load(open('geo.pkl','rb'));z=np.load('body.npz');PP,RR=z['PP'],z['RR'];n=len(PP)
L=['lf','lm','lh','rf','rm','rh'];FPS=82.5
# 발끝(마디5 메시의 가장 먼 꼭짓점)
tip=[]
for l in L:
    b=bn.index(l+'_tarsus5');V=next(g[1] for g in G if g[4]==l+'_tarsus5');v=V[np.argmax(np.linalg.norm(V,axis=1))];tip.append(PP[:,b]+np.einsum('tij,j->ti',RR[:,b],v))
tip=np.array(tip).transpose(1,0,2);print('발높이 최저/최고',tip[...,2].min(0).round(2),tip[...,2].max(0).round(2))
# 디딘 발로 몸의 이동 추정: 높이가 낮고 가장 느리게 오르내리는 발
ground=np.percentile(tip[...,2],12,axis=0);st=tip[...,2]<ground+.22;vel=np.zeros((n,3))
for t in range(n-1):
    i=np.where(st[t]&st[t+1])[0]
    if len(i)<2:vel[t]=np.nan;continue
    p,q=tip[t,i,:2],tip[t+1,i,:2];A=[];y=[]
    for a,b in zip(p,q):A+= [[-1,0,a[1]],[0,-1,-a[0]]];y+=list(b-a)
    vel[t]=np.linalg.lstsq(np.array(A),np.array(y),rcond=None)[0]
vel[-1]=np.nan;v=vel*FPS;print('앞으로 mm/s 중앙값 %.1f 옆 %.1f 회전 %.0f도/s'%(np.nanmedian(v[:,0]),np.nanmedian(v[:,1]),np.degrees(np.nanmedian(v[:,2]))),'디딘 발 평균',st.sum(1).mean())
# 반복 구간
legb=[bn.index(l+'_'+s) for l in L for s in('coxa','trochanterfemur','tibia','tarsus1')];F=PP[:,legb].reshape(n,-1);DF=np.gradient(F,axis=0)*4
best=min(((np.linalg.norm(F[a]-F[b])+np.linalg.norm(DF[a]-DF[b]),a,b) for a in range(0,n-40) for b in range(a+55,n)),key=lambda x:x[0]-.006*(x[2]-x[1]));_,a,b=best;print('반복',a,b,(b-a)/FPS,'초 오차',best[0])
Z=-np.median(ground);N=b-a;bl=6
pos=PP[a:b,legb].copy();rot=RR[a:b,legb].copy()
def quat(R):
    from scipy.spatial.transform import Rotation as S;q=S.from_matrix(R.reshape(-1,3,3)).as_quat().reshape(R.shape[:-2]+(4,));
    for k in range(q.shape[1]):
        for t in range(1,len(q)):
            if (q[t,k]*q[t-1,k]).sum()<0:q[t,k]*=-1
    return q
q=quat(rot)
for k in range(bl): # 이음매 부드럽게
    w=(k+1)/(bl+1)*.999;t=N-bl+k;s=a-(bl-k)
    if s>=0:
        pos[t]=(1-w)*pos[t]+w*PP[s,legb];qs=quat(RR[s:s+1,legb])[0];qs*=np.sign((qs*q[t]).sum(-1,keepdims=True));q[t]=(1-w)*q[t]+w*qs;q[t]/=np.linalg.norm(q[t],axis=-1,keepdims=True)
# 메시: 몸통은 하나로, 다리는 24토막으로
def simp(V,F,tgt):
    V,F=trimesh.Trimesh(V,F,process=True).vertices,trimesh.Trimesh(V,F,process=True).faces
    if len(F)>tgt:V,F=fs.simplify(V.astype(np.float32),F.astype(np.int32),1-tgt/len(F))
    return np.asarray(V),np.asarray(F)
parts=[];COL={'eye':0,'wing':1,'body':2,'abd':3,'leg':4,'dark':5};T={'c_thorax':900,'c_head':900,'c_abdomen12':350,'c_abdomen3':260,'c_abdomen4':260,'c_abdomen5':240,'c_abdomen6':220,'l_eye':350,'r_eye':350,'l_wing':220,'r_wing':220}
def add(name,V,F,c,bone):parts.append((name,V,F,c,bone))
for (b_,V,Fc,col,name) in G:
    i=bn.index(name)
    if name.split('_')[0] in L and name.split('_')[1] in('coxa','trochanterfemur','tibia','tarsus1','tarsus2','tarsus3','tarsus4','tarsus5'):
        s=name.split('_')[1];base=name.split('_')[0]+'_'+('tarsus1' if s.startswith('tarsus') else s);j=bn.index(base)
        W=V@RR[a,i].T+PP[a,i];W=(W-PP[a,j])@RR[a,j];V2,F2=simp(W,Fc,{'coxa':110,'trochanterfemur':130,'tibia':90}.get(s,34));add(name,V2,F2,COL['leg'],1+legb.index(j))
    else:
        W=V@RR[a,i].T+PP[a,i];V2,F2=simp(W,Fc,T.get(name,70));c='eye' if 'eye' in name else 'wing' if 'wing' in name else 'abd' if 'abdomen' in name else 'dark' if 'arista' in name or 'haltere' in name or 'haust' in name else 'body';add(name,V2,F2,COL[c],0)
nv=sum(len(p[1]) for p in parts);nf=sum(len(p[2]) for p in parts);print('꼭짓점',nv,'삼각형',nf)
VV=np.concatenate([p[1] for p in parts]);NN=np.concatenate([trimesh.Trimesh(p[1],p[2],process=False).vertex_normals for p in parts]);FF=[];o=0
for p in parts:FF.append(p[2]+o);o+=len(p[1])
FF=np.concatenate(FF);att=np.concatenate([np.tile([p[3],p[4]],(len(p[1]),1)) for p in parts])
b64=lambda x,t:base64.b64encode(np.asarray(x).astype(t).tobytes()).decode();SC=8000
D={'sc':SC,'nv':nv,'v':b64(np.round(VV*SC),'<i2'),'n':b64(np.round(NN*127),'i1'),'f':b64(FF,'<u2'),'a':b64(att,'u1'),'N':N,'fps':FPS,'bones':24,'p':b64(np.round(pos*SC),'<i2'),'q':b64(np.round(q*32000),'<i2'),'z':float(Z),'vx':float(np.nanmean(v[a:b,0])),'yaw':float(np.nanmean(v[a:b,2])),'st':b64(st[a:b],'u1')}
assert np.abs(VV).max()*SC<32767 and np.abs(pos).max()*SC<32767,(np.abs(VV).max(),np.abs(pos).max())
# 뇌: 실제 신경세포의 대표 위치
df=pd.read_csv('/home/claude/ext/flywire_annotations/supplemental_files/Supplemental_file1_neuron_annotations.tsv',sep='\t',low_memory=False);print(len(df),df.super_class.value_counts().to_dict(),df.side.value_counts().to_dict())
ct=df.cell_type.fillna('');t45=ct.str.fullmatch('T[45][abcd]');print('T4/T5',t45.sum(),ct[t45].value_counts().to_dict())
X=df[['pos_x','pos_y','pos_z']].to_numpy(float)*[4,4,40]/1000;ok=np.isfinite(X).all(1);c0=X[ok&(df.super_class=='central')].mean(0);print('범위 um',np.ptp(X[ok],axis=0))
rs=np.random.RandomState(1);cls=np.full(len(df),0);sc=df.super_class;cls[sc.isin(['optic'])]=1;cls[sc.isin(['visual_projection','visual_centrifugal'])]=2;cls[sc=='central']=3;cls[sc=='sensory']=4;cls[sc=='ascending']=5;cls[sc.isin(['descending','motor'])]=6
lr=(X[:,0]>c0[0]).astype(int)
for k,l in enumerate('abcd'):cls[ct.isin(['T4'+l,'T5'+l]).to_numpy()]=10+k
pick=[]
for c,k in ((0,0),(1,3000),(2,1300),(3,3200),(4,900),(5,500),(6,700),(10,700),(11,700),(12,450),(13,450)):
    i=np.where((cls==c)&ok)[0];pick.append(rs.permutation(i)[:k])
pick=np.concatenate(pick);Q=(X[pick]-c0);S=Q.copy();m=np.abs(S).max();print('점',len(pick),'최대',m)
D['bn']=len(pick);D['bm']=float(m);D['bp']=b64(np.round(S/m*32000),'<i2');D['bc']=b64(cls[pick],'u1')
sl=df.side.to_numpy()[pick];right=(sl=='right');print('오른쪽 x평균',S[right&(cls[pick]==1),0].mean(),'왼쪽',S[(sl=='left')&(cls[pick]==1),0].mean());D['bs']=b64(right,'u1')
json.dump(D,open('fly3d.json','w'));print('크기 KB',len(json.dumps(D))//1024)
