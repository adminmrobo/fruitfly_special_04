function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gs(r){return Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(6.2831853*r())}
// 진짜 회로: 입력 NI → 숨은 NH(연결은 몇 개뿐, 시냅스 수와 부호) → 출력 NO
function makeToy(seed,NI,NH,NO,K){var r=rng(seed),C=[],D=[],i,h,o;
 for(h=0;h<NH;h++){C.push(new Array(NI).fill(0));var c=0;while(c<K){i=Math.floor(r()*NI);if(C[h][i]===0){C[h][i]=(r()<.6?1:-1)*(1+Math.floor(r()*5));c++}}}
 for(o=0;o<NO;o++){D.push([]);for(h=0;h<NH;h++)D[o].push((r()<.5)?(r()<.5?1:-1)*(1+Math.floor(r()*4)):0)}
 var a=[],b=[];for(h=0;h<NH;h++){a.push(.15+.35*r());b.push(-.2+.6*r())}
 var g=[];for(h=0;h<NH;h++)g.push(.2+.3*r());
 return {C:C,D:D,a:a,b:b,g:g,NI:NI,NH:NH,NO:NO}}
var relu=function(z){return z>0?z:0};
function fwd(W,b,V,c,x){var h=W.map(function(w,j){var z=b[j];for(var i=0;i<x.length;i++)z+=w[i]*x[i];return relu(z)});return {h:h,y:V.map(function(v,o){var z=c[o];for(var j=0;j<h.length;j++)z+=v[j]*h[j];return z})}}
function truthW(T){return {W:T.C.map(function(c,h){return c.map(function(v){return v*T.a[h]})}),b:T.b,V:T.D.map(function(d){return d.map(function(v,h){return v*T.g[h]})}),c:new Array(T.NO).fill(0)}}
function data(T,n,seed){var r=rng(seed),P=truthW(T),X=[],Y=[],H=[];for(var k=0;k<n;k++){var x=[];for(var i=0;i<T.NI;i++)x.push(gs(r));var f=fwd(P.W,P.b,P.V,P.c,x);X.push(x);Y.push(f.y);H.push(f.h)}return{X:X,Y:Y,H:H}}
function corr(a,b){var n=a.length,ma=0,mb=0,i;for(i=0;i<n;i++){ma+=a[i];mb+=b[i]}ma/=n;mb/=n;var s=0,p=0,q=0;for(i=0;i<n;i++){var u=a[i]-ma,v=b[i]-mb;s+=u*v;p+=u*u;q+=v*v}return p*q>1e-12?s/Math.sqrt(p*q):0}
function Student(T,free,seed){var r=rng(seed),h,i,o,S={free:free,T:T};
 if(free){S.p=[];var n=T.NI*T.NH+T.NH+T.NH*T.NO+T.NO;for(i=0;i<n;i++)S.p.push(.35*gs(r))}
 else{S.p=[];for(i=0;i<T.NH;i++)S.p.push(.1+.3*r());for(i=0;i<T.NH;i++)S.p.push(.2*gs(r));for(i=0;i<T.NH;i++)S.p.push(.1+.3*r());for(i=0;i<T.NO;i++)S.p.push(0)}
 S.m=S.p.map(function(){return 0});S.v=S.p.map(function(){return 0});S.t=0;return S}
function unpack(S){var T=S.T,p=S.p,k=0,W=[],b=[],V=[],c=[],h,i,o;
 if(S.free){for(h=0;h<T.NH;h++){W.push(p.slice(k,k+T.NI));k+=T.NI}b=p.slice(k,k+T.NH);k+=T.NH;for(o=0;o<T.NO;o++){V.push(p.slice(k,k+T.NH));k+=T.NH}c=p.slice(k,k+T.NO)}
 else{var H=T.NH;W=T.C.map(function(cc,h){return cc.map(function(v){return v*p[h]})});b=p.slice(H,2*H);V=T.D.map(function(d){return d.map(function(v,h){return v*p[2*H+h]})});c=p.slice(3*H,3*H+T.NO)}
 return{W:W,b:b,V:V,c:c}}
function step(S,D,lr,bs,r){var T=S.T,M=unpack(S),n=S.p.length,G=new Array(n).fill(0),NH=T.NH,NI=T.NI,NO=T.NO;
 for(var q=0;q<bs;q++){var k=Math.floor(r()*D.X.length),x=D.X[k],f=fwd(M.W,M.b,M.V,M.c,x),e=f.y.map(function(y,o){return 2*(y-D.Y[k][o])/bs/NO});
  for(var h=0;h<NH;h++){var bk=0;for(var o=0;o<NO;o++){bk+=e[o]*M.V[o][h];if(S.free)G[NI*NH+NH+o*NH+h]+=e[o]*f.h[h];else G[2*NH+h]+=e[o]*f.h[h]*T.D[o][h]}
   if(f.h[h]>0){if(S.free){for(var i=0;i<NI;i++)G[h*NI+i]+=bk*x[i];G[NI*NH+h]+=bk}else{var z=0;for(i=0;i<NI;i++)z+=T.C[h][i]*x[i];G[h]+=bk*z;G[NH+h]+=bk}}}
  for(o=0;o<NO;o++)G[n-NO+o]+=e[o]}
 S.t++;for(i=0;i<n;i++){S.m[i]=.9*S.m[i]+.1*G[i];S.v[i]=.999*S.v[i]+.001*G[i]*G[i];S.p[i]-=lr*(S.m[i]/(1-Math.pow(.9,S.t)))/(Math.sqrt(S.v[i]/(1-Math.pow(.999,S.t)))+1e-8);if(!S.free&&(i<NH||(i>=2*NH&&i<3*NH)))S.p[i]=Math.max(.005,S.p[i])}}
function evalS(S,D){var M=unpack(S),T=S.T,se=0,va=0,my=new Array(T.NO).fill(0),H=[];
 D.Y.forEach(function(y){y.forEach(function(v,o){my[o]+=v/D.Y.length})});
 D.X.forEach(function(x,k){var f=fwd(M.W,M.b,M.V,M.c,x);H.push(f.h);f.y.forEach(function(v,o){se+=(v-D.Y[k][o])*(v-D.Y[k][o]);va+=(D.Y[k][o]-my[o])*(D.Y[k][o]-my[o])})});
 var col=function(A,j){return A.map(function(r){return r[j]})},cs=[];
 for(var h=0;h<T.NH;h++){var t=col(D.H,h);if(S.free){var best=-1;for(var j=0;j<T.NH;j++)best=Math.max(best,corr(t,col(H,j)));cs.push(best)}else cs.push(corr(t,col(H,h)))}
 return{r2:1-se/va,corr:cs.slice().sort(function(a,b){return a-b}),mean:cs.reduce(function(a,b){return a+b},0)/cs.length,cs:cs}}
