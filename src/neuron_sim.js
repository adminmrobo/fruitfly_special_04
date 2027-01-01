/* 실제 뉴런 모양 위에서 전압을 계산한다. 단위: mV, ms, nS, pF, pA. 막·내부 저항은 같은 종류의 세포에서 구한 값(Gouwens & Wilson 2009). */
function NeuronSim(N){
 var n=N.p.length,p=N.p,i,C=new Float64Array(n),gL=new Float64Array(n),gA=new Float64Array(n),A=new Float64Array(n),V=new Float64Array(n),d=new Float64Array(n),b=new Float64Array(n),gs=new Float64Array(n),fire=new Float64Array(n),act=new Uint8Array(n),dist=new Float64Array(n);
 var REST=-60,THR=-45,ES=-10,ENA=40,EK=-75,dt=.025,GS=NeuronSim.GS,ND=.32,KD=.15;
 A[0]=113;for(i=1;i<n;i++){A[i]+=N.A[i]/2;A[p[i]]+=N.A[i]/2;gA[i]=375.8/Math.max(N.R[i],.05)}
 for(i=0;i<n;i++){C[i]=A[i]*.008;gL[i]=A[i]*4.81e-4}
 var q=N.siz,ok=new Uint8Array(n);ok[q]=1;for(i=1;i<n;i++)if(ok[p[i]])ok[i]=1;act=ok;
 var S={V:V,t:0,ev:[],fire:fire,act:act,REST:REST,THR:THR,n:n,spikes:0};
 S.reset=function(){V.fill(REST);fire.fill(-99);S.t=0;S.ev=[];S.spikes=0};
 var sites=[];for(i=0;i<n;i++)if(N.ax[i]==='0')for(var k=0;k<N.po[i];k++)sites.push(i);S.sites=sites;
 S.input=function(t,rnd){var s=[];for(var k=0;k<25;k++)s.push(sites[Math.floor(rnd()*sites.length)]);S.ev.push({t:t,s:s});return s};
 var PK=(function(){var m=0;for(var t=0;t<5;t+=.01)m=Math.max(m,Math.exp(-t/1.1)-Math.exp(-t/.2));return m})();
 S.step=function(){var t=S.t+dt,e,k,g,f;gs.fill(0);
  for(e=0;e<S.ev.length;e++){var u=t-S.ev[e].t;if(u>0&&u<12){g=GS*(Math.exp(-u/1.1)-Math.exp(-u/.2))/PK;for(k=0;k<S.ev[e].s.length;k++)gs[S.ev[e].s[k]]+=g}}
  for(i=0;i<n;i++){g=C[i]/dt;d[i]=g+gL[i]+gs[i];b[i]=g*V[i]+gL[i]*REST+gs[i]*ES;
   if(act[i]){f=t-fire[i];if(f>3.5&&V[i]>=THR){fire[i]=t;f=0;if(i===q)S.spikes++}
    if(f<.45){g=A[i]*ND;d[i]+=g;b[i]+=g*ENA}else if(f<3.5){g=A[i]*KD*(3.5-f)/3.05;d[i]+=g;b[i]+=g*EK}}}
  for(i=1;i<n;i++){d[i]+=gA[i];d[p[i]]+=gA[i]}
  for(i=n-1;i>0;i--){g=gA[i]/d[i];d[p[i]]-=g*gA[i];b[p[i]]+=g*b[i]}
  V[0]=b[0]/d[0];for(i=1;i<n;i++)V[i]=(b[i]+gA[i]*V[p[i]])/d[i];
  S.t=t};
 S.reset();return S}
NeuronSim.GS=.1;
