# 실제 초파리 후각 신경세포(hemibrain DA1)의 모양과 시냅스 위치를 계산용 토막으로 줄인다.
# 사용: python3 neuron.py <navis/data 폴더> <세포 번호> <출력 json>
import sys,csv,json,math,collections
D,ID,OUT=sys.argv[1:4];VX=.008 # 1 voxel = 8 nm → um
P={}
for l in open(f'{D}/swc/{ID}.swc'):
    if l[0]=='#':continue
    i,_,x,y,z,r,p=l.split();P[int(i)]=[float(x)*VX,float(y)*VX,float(z)*VX,max(float(r)*VX,.03),int(p)]
S=list(csv.DictReader(open(f'{D}/synapses/{ID}.csv')))
adj=collections.defaultdict(list)
for i,v in P.items():
    if v[4]>0:adj[i].append(v[4]);adj[v[4]].append(i)
soma=max(P,key=lambda i:P[i][3])
print('점',len(P),'뿌리',[i for i in P if P[i][4]<0],'가장 굵은 점',soma,'반지름 um',round(P[soma][3],2),'이웃',len(adj[soma]))
par={soma:0};order=[soma]
for i in order:
    for j in adj[i]:
        if j not in par:par[j]=i;order.append(j)
ch=collections.defaultdict(list)
for i in order[1:]:ch[par[i]].append(i)
dist=lambda a,b:math.dist(P[a][:3],P[b][:3])
pin={soma};post=collections.Counter();pre=collections.Counter();roi=collections.defaultdict(collections.Counter)
for s in S:
    n=int(s['node_id'])
    if n not in par:continue
    (post if s['type']=='post' else pre)[n]+=1;roi[s['type']][s['roi']]+=1
STEP=1.6;keep={soma:0};acc={soma:0};R=[0];A=[0];L=[0];up={soma:soma};Ra={soma:0};Ar={soma:0};Ln={soma:0};K=[soma]
for i in order[1:]:
    p=par[i];l=dist(i,p);r=(P[i][3]+P[p][3])/2
    b=p in keep;Ra[i]=(0 if b else Ra[p])+l/(math.pi*r*r);Ar[i]=(0 if b else Ar[p])+2*math.pi*r*l;Ln[i]=(0 if b else Ln[p])+l;up[i]=p if b else up[p]
    if len(ch[i])!=1 or Ln[i]>=STEP:
        keep[i]=len(K);K.append(i);R.append(Ra[i]);A.append(Ar[i]);L.append(Ln[i])
near={}
for i in reversed(order):near[i]=i if i in keep else near.get(ch[i][0]) 
pa=[0]+[keep[up[i]] for i in K[1:]]
def cnt(c,f=lambda s:True):
    o=[0]*len(K)
    for n,v in c.items():o[keep[near[n]]]+=v
    return o
po,pr=cnt(post),cnt(pre)
# 아래쪽에 달린 입력·출력 수
so,sp=po[:],pr[:]
for k in range(len(K)-1,0,-1):so[pa[k]]+=so[k];sp[pa[k]]+=sp[k]
kid=collections.defaultdict(list)
for k in range(1,len(K)):kid[pa[k]].append(k)
# 세포 몸에서 내려가다 출력이 몰린 쪽과 입력이 몰린 쪽이 갈라지는 곳
k=0;TO,TP=so[0],sp[0]
while True:
    b=max(kid[k],key=lambda j:sp[j])
    if so[b]<.15*TO:break
    k=b
fork=k;ax=b;d=0;siz=ax
while d<12 and kid[siz]:
    siz=max(kid[siz],key=lambda j:sp[j]);d+=L[siz]
axon=[0]*len(K);axon[ax]=1
for j in range(1,len(K)):
    if axon[pa[j]]:axon[j]=1
# 출력 쪽 끝: 축삭 위에서 가장 먼 출력 자리
dd=[0]*len(K)
for j in range(1,len(K)):dd[j]=dd[pa[j]]+L[j]
end=max((j for j in range(len(K)) if axon[j] and pr[j]),key=lambda j:dd[j])
dend=max((j for j in range(len(K)) if not axon[j] and po[j]>=3),key=lambda j:dd[j]-dd[fork])
print('토막',len(K),'길이 mm',round(sum(L)/1000,2),'표면 um2',round(sum(A)),'입력',sum(post.values()),'출력',sum(pre.values()),dict(roi['post'].most_common(3)),dict(roi['pre'].most_common(3)))
print('갈림',fork,'시작',siz,'끝',end,'가지 끝',dend,'몸→갈림 um',round(dd[fork]),'갈림→끝 um',round(dd[end]-dd[fork]),'축삭 토막',sum(axon),'가지 입력',sum(p for p,a in zip(po,axon) if not a))
import numpy as np
X=np.array([P[i][:3] for i in K]);ps=np.array([0 if x else v for x,v in zip(axon,po)],float);ds=(X*ps[:,None]).sum(0)/ps.sum()
# 보기 좋은 방향: 받는 가지가 왼쪽, 보내는 끝이 오른쪽. 나머지 두 축은 넓게 퍼진 순서
qs=np.array([v if x else 0 for x,v in zip(axon,pr)],float);ou=(X*qs[:,None]).sum(0)/qs.sum();e1=(ou-ds)/np.linalg.norm(ou-ds);Y=X-X.mean(0);Y=Y-np.outer(Y@e1,e1);w,v=np.linalg.eigh(Y.T@Y);e2=v[:,2];e2=e2-e1*(e1@e2);e2/=np.linalg.norm(e2);
if (X[0]-ds)@e2<0:e2=-e2
e3=np.cross(e1,e2);Z=np.stack([X@e1,X@e2,X@e3],1);Z-=(Z.max(0)+Z.min(0))/2;print('크기 um',np.ptp(Z,axis=0).round())
J={'id':ID,'x':[[round(float(z)*100) for z in Z[:,j]] for j in range(3)],'r':[round(P[i][3]*1000) for i in K],'p':pa,'R':[round(v,1) for v in R],'A':[round(v,2) for v in A],'po':po,'pr':pr,'ax':''.join(map(str,axon)),'fork':fork,'siz':siz,'end':end,'dend':dend,'n':[len(P),sum(post.values()),sum(pre.values()),round(sum(L))]}
json.dump(J,open(OUT,'w'),separators=(',',':'));print('KB',len(json.dumps(J,separators=(',',':')))//1024)
