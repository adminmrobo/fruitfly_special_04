
/* 실제 뉴런 보기: 전자현미경으로 복원한 모양 위에서 NeuronSim이 계산한 전압을 색으로 칠한다. */
(function(){'use strict';
var N=NEURON3D,cv=document.getElementById('cvNv');if(!cv)return;
var $=function(s){return document.querySelector(s)},$$=function(s){return [].slice.call(document.querySelectorAll(s))};
var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,S=NeuronSim(N),n=S.n,i;
var U={n:4,gap:0,play:!still,vis:false,az:0,el:0,hold:0,rate:0,peak:-60,best:-1,seed:3},T0=1.5,hist=[],TEND=30;
var X=new Float32Array(n*3),R=new Float32Array(n);for(i=0;i<n;i++){X[i*3]=N.x[0][i]/100;X[i*3+1]=N.x[1][i]/100;X[i*3+2]=N.x[2][i]/100;R[i]=N.r[i]/1000}
/* 가지 쪽 가운데(이름표용) */
var dc=[0,0,0],dw=0,top=-1e9,oc=[0,0,0],ow=0;for(i=0;i<n;i++){if(N.ax[i]==='0'&&N.po[i]){for(var c=0;c<3;c++)dc[c]+=X[i*3+c]*N.po[i];dw+=N.po[i]}if(N.ax[i]==='1'&&N.pr[i]){for(c=0;c<3;c++)oc[c]+=X[i*3+c]*N.pr[i];ow+=N.pr[i]}}dc=dc.map(function(v){return v/dw});oc=oc.map(function(v){return v/ow});
var pt=function(k){return [X[k*3],X[k*3+1],X[k*3+2]]},mid=(function(){var k=N.end,q=[];while(k!==N.siz&&k>0){q.push(k);k=N.p[k]}return q[Math.floor(q.length*.62)]})();
var gl=cv.getContext('webgl',{antialias:true,alpha:false}),G=null;
if(!gl){cv.parentNode.style.display='none';$('#noNv').hidden=false}else G=init();
function init(){
 function prog(v,f){function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o}var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);return p}
 var COL='vec3 col(float v){vec3 a=vec3(.60,.64,.71),b=vec3(.96,.66,.16),c=vec3(.84,.16,.13),d=vec3(.60,.02,.20);return v<15.?mix(a,b,smoothstep(.6,13.,v)):v<32.?mix(b,c,(v-15.)/17.):mix(c,d,clamp((v-32.)/60.,0.,1.));}';
 var g={};
 g.L=prog('precision highp float;attribute vec3 a,b;attribute vec4 q;attribute float v;uniform mat4 M;uniform vec2 W;uniform float K;varying float v_,s_,z_;void main(){vec4 A=M*vec4(a,1.),B=M*vec4(b,1.);vec2 d=(B.xy/B.w-A.xy/A.w)*W;float l=length(d);d=l<1e-4?vec2(1.,0.):d/l;vec4 P=q.x<.5?A:B;float r=max(K*q.z/P.w,q.w);vec2 o=vec2(-d.y,d.x)*q.y*r+d*(q.x<.5?-.35:.35)*r;P.xy+=o/W*P.w;v_=v;s_=q.y;z_=P.w;gl_Position=P;}',
  'precision highp float;varying float v_,s_,z_;uniform vec2 Z;'+COL+'void main(){vec3 c=col(v_);float h=sqrt(max(0.,1.-s_*s_));c*=.62+.45*h;float f=clamp((z_-Z.x)/Z.y,0.,1.)*(v_>4.?.18:.45);gl_FragColor=vec4(mix(c,vec3(.985,.99,1.),f),1.);}');
 g.P=prog('precision highp float;attribute vec3 a;attribute vec4 c;attribute float s;uniform mat4 M;uniform float D;varying vec4 C;void main(){C=c;gl_Position=M*vec4(a,1.);gl_Position.z-=.002*gl_Position.w;gl_PointSize=s*D;}','precision highp float;varying vec4 C;void main(){float r=length(gl_PointCoord*2.-1.);if(r>1.)discard;gl_FragColor=vec4(r>.72?vec3(1.):C.rgb,C.a*(1.-smoothstep(.9,1.,r)));}');
 g.B=prog('precision highp float;attribute vec3 a;uniform mat4 M;uniform float S;void main(){gl_Position=M*vec4(a,1.);gl_PointSize=S/gl_Position.w;}','precision highp float;uniform float v;'+COL+'void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float h=sqrt(1.-r),l=clamp(dot(vec3(p.x,-p.y,h),normalize(vec3(-.4,.6,.8))),0.,1.);gl_FragColor=vec4(col(v)*(.6+.5*l),1.);}');
 var m=n-1,st=new Float32Array(m*6*10),o=0,tri=[[0,-1],[0,1],[1,-1],[1,-1],[0,1],[1,1]];
 for(i=1;i<n;i++){var p=N.p[i],r=N.ax[i]==='1'||i<=N.fork?1.5:.9;tri.forEach(function(t){var k=t[0]?i:p;st.set([X[p*3],X[p*3+1],X[p*3+2],X[i*3],X[i*3+1],X[i*3+2],t[0],t[1],Math.min(R[k],1.1)*2.1,r],o);o+=10})}
 g.m=m;g.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,g.b);gl.bufferData(gl.ARRAY_BUFFER,st,gl.STATIC_DRAW);g.v=new Float32Array(m*6);g.bv=gl.createBuffer();g.bp=gl.createBuffer();g.bs=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,g.bs);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([X[0],X[1],X[2]]),gl.STATIC_DRAW);return g}
function mul(a,b){var o=new Float32Array(16),r,c,k;for(c=0;c<4;c++)for(r=0;r<4;r++){var s=0;for(k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o}
function at(p,nm,sz,st,of){var l=gl.getAttribLocation(p,nm);if(l<0)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,st*4,of*4)}
var IC=(function(){var s=[X[N.siz*3],X[N.siz*3+1],X[N.siz*3+2]];return [(dc[0]*2+s[0]+X[0])/4,(dc[1]*2+s[1]+X[1])/4-2,(dc[2]*2+s[2]+X[2])/4]})();
function camera(w,h,C0,rad){var as=w/h,f=1/Math.tan(.25),ds=C0?rad/Math.min(as,1)/.2553:Math.max(122/(as*.2553),80/.2553),ca=Math.cos(U.az),sa=Math.sin(U.az),ce=Math.cos(U.el),se=Math.sin(U.el);
 var ro=new Float32Array([ca,se*sa,-ce*sa,0,0,ce,se,0,sa,-se*ca,ce*ca,0,0,C0?0:-4,-ds,1]),ne=Math.max(8,ds-160),fa=ds+160,P=new Float32Array([f/as,0,0,0,0,f,0,0,0,0,-(fa+ne)/(fa-ne),-1,0,0,-2*fa*ne/(fa-ne),0]);var T=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,C0?-C0[0]:0,C0?-C0[1]:0,C0?-C0[2]:0,1]);return {M:mul(mul(P,ro),T),ds:ds,f:f}}
var lay=$('#labNv'),LB=[];function lb(p,t,c){var e=document.createElement('span');e.className='l3 '+(c||'');e.textContent=t;lay.appendChild(e);LB.push([p,e])}
var xm=1;for(i=1;i<n;i++)if(N.ax[i]==='1'&&X[i*3]>X[xm*3])xm=i;
var bx=document.createElement('div');bx.className='nvI';bx.innerHTML='<b>받는 곳을 크게 보면</b>';lay.appendChild(bx);
lb([dc[0]-4,dc[1]+27,dc[2]],'받는 곳','h');var mp=pt(mid);lb([mp[0],mp[1]+9,mp[2]],'보내는 줄 (축삭)','h');var ep=pt(N.end);lb([ep[0],ep[1]+12,ep[2]],'보내는 곳','h');var xp=pt(xm);lb([xp[0]-10,xp[1]-10,xp[2]],'보내는 곳','h');
var nI=LB.length;lb([X[0],X[1]+7.5,X[2]],'세포 몸','h');var sz=pt(N.siz);lb([sz[0]+19,sz[1]+4,sz[2]],'쏘기 시작하는 곳','t');
function box(w,h){return w<520?[w*.25,44,w*.41,h*.5]:[w*.255,42,w*.40,h*.56]}
function fit(c){var d=Math.min(2,window.devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}return [w,h,d]}
function draw3(){if(!G)return;var z=fit(cv),w=z[0],h=z[1],d=z[2];if(!w)return;var V=S.V,k,o=0,I=box(w,h);gl.disable(gl.SCISSOR_TEST);gl.clearColor(.985,.99,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
 for(k=1;k<n;k++){var a=V[N.p[k]]+60,b=V[k]+60;G.v[o++]=a;G.v[o++]=a;G.v[o++]=b;G.v[o++]=b;G.v[o++]=a;G.v[o++]=b}
 gl.bindBuffer(gl.ARRAY_BUFFER,G.bv);gl.bufferData(gl.ARRAY_BUFFER,G.v,gl.DYNAMIC_DRAW);
 one([0,0,w,h],camera(w,h),0,nI,d);one(I,camera(I[2],I[3],IC,31),nI,LB.length,d);bx.style.cssText='left:'+I[0]+'px;top:'+I[1]+'px;width:'+I[2]+'px;height:'+I[3]+'px';
 bar(w,h)}
function one(B,C,l0,l1,d){var M=C.M,V=S.V,w=B[2],h=B[3],k,H=cv.height;gl.viewport(B[0]*d,H-(B[1]+h)*d,w*d,h*d);if(l0){gl.enable(gl.SCISSOR_TEST);gl.scissor(B[0]*d,H-(B[1]+h)*d,w*d,h*d);gl.disable(gl.BLEND);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}
 var p=G.L;gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,G.b);at(p,'a',3,10,0);at(p,'b',3,10,3);at(p,'q',4,10,6);gl.bindBuffer(gl.ARRAY_BUFFER,G.bv);at(p,'v',1,1,0);
 gl.uniformMatrix4fv(gl.getUniformLocation(p,'M'),false,M);gl.uniform2f(gl.getUniformLocation(p,'W'),w/2,h/2);gl.uniform1f(gl.getUniformLocation(p,'K'),C.f*h/2);gl.uniform2f(gl.getUniformLocation(p,'Z'),C.ds-(l0?22:35),l0?55:80);gl.drawArrays(gl.TRIANGLES,0,G.m*6);
 p=G.B;gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,G.bs);at(p,'a',3,3,0);gl.uniformMatrix4fv(gl.getUniformLocation(p,'M'),false,M);gl.uniform1f(gl.getUniformLocation(p,'S'),C.f*h*d*(l0?3.2:4.2));gl.uniform1f(gl.getUniformLocation(p,'v'),V[0]+60);gl.drawArrays(gl.POINTS,0,1);
 /* 받은 시냅스(초록)와 내보내는 끝(보라) */
 var q=[],u,s;S.ev.forEach(function(e){u=S.t-e.t;if(u<-.6||u>5)return;s=u<0?1:Math.max(0,1-u/5);e.s.forEach(function(j){q.push(X[j*3],X[j*3+1],X[j*3+2],.05,.52,.27,.25+.75*s,4+5*s)})});
 for(k=1;k<n;k++)if(N.pr[k]&&N.ax[k]==='1'){u=S.t-S.fire[k]-.6;if(u>0&&u<4){s=1-u/4;q.push(X[k*3],X[k*3+1],X[k*3+2],.45,.18,.72,.2+.8*s,4+4*s)}}
 if(q.length){p=G.P;gl.useProgram(p);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.bindBuffer(gl.ARRAY_BUFFER,G.bp);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q),gl.DYNAMIC_DRAW);at(p,'a',3,8,0);at(p,'c',4,8,3);at(p,'s',1,8,7);gl.uniformMatrix4fv(gl.getUniformLocation(p,'M'),false,M);gl.uniform1f(gl.getUniformLocation(p,'D'),d);gl.drawArrays(gl.POINTS,0,q.length/8)}
 LB.slice(l0,l1).forEach(function(b){var P=b[0],cx=M[0]*P[0]+M[4]*P[1]+M[8]*P[2]+M[12],cy=M[1]*P[0]+M[5]*P[1]+M[9]*P[2]+M[13],cw=M[3]*P[0]+M[7]*P[1]+M[11]*P[2]+M[15],e=b[1],x=(cx/cw+1)*w/2,y=(1-cy/cw)*h/2,hw=e.offsetWidth/2;x=B[0]+Math.max(hw+4,Math.min(w-hw-4,x));y=B[1]+Math.max(l0?34:44,Math.min(h-(l0?12:22),y));e.style.transform='translate('+(x-hw).toFixed(1)+'px,'+(y-8).toFixed(1)+'px)'});}
function bar(w,h){var C=camera(w,h),px=50*C.f*h/2/C.ds;if(!U.bar){U.bar=document.createElement('span');U.bar.className='l3 s';U.bar.style.cssText='bottom:10px;left:14px;top:auto;border-top:2px solid #33414d;padding-top:2px;font-size:12px;opacity:1';U.bar.textContent='0.05mm';lay.appendChild(U.bar)}U.bar.style.width=px.toFixed(0)+'px'}
var F='"Noto Sans KR",sans-serif',SE=[['dend','받은 가지','#0d8546'],['siz','쏘기 시작하는 곳','#c62828'],['soma','세포 몸','#6b7686'],['end','축삭 끝','#6a2fb0']];
function ctx(c){var z=fit(c),x=c.getContext('2d');x.setTransform(z[2],0,0,z[2],0,0);x.clearRect(0,0,z[0],z[1]);return [x,z[0],z[1]]}
function drawS(){var z=ctx($('#cvNs')),x=z[0],w=z[1],h=z[2];if(!w)return;var u=99;S.ev.forEach(function(e){var t=S.t-e.t;if(t>-1.2)u=Math.min(u,t)});/* 가장 최근 신호 뒤로 흐른 시간 */
 var cx=w/2,y1=h*.46,y2=h*.66,i,r=rng(9);x.font='700 13px '+F;x.fillStyle='#33414d';x.textAlign='left';x.fillText('시냅스 하나를 크게 보면',12,20);x.font='12px '+F;x.fillStyle='#8a4b00';x.textAlign='right';x.fillText('도식',w-12,20);
 x.fillStyle='#e3e8f5';x.strokeStyle='#6a2fb0';x.lineWidth=2;x.beginPath();x.moveTo(cx-26,32);x.bezierCurveTo(cx-26,h*.26,cx-84,h*.22,cx-78,y1);x.lineTo(cx+78,y1);x.bezierCurveTo(cx+84,h*.22,cx+26,h*.26,cx+26,32);x.fill();x.stroke();
 var hot=u>=0&&u<6?Math.exp(-u/2.2):0;x.fillStyle='rgb('+Math.round(232+10*hot)+','+Math.round(236-70*hot)+','+Math.round(242-150*hot)+')';x.strokeStyle='#33414d';x.beginPath();x.rect(-4,y2,w+8,h);x.fill();x.stroke();
 var open=u>.15&&u<3.2;for(i=-2;i<=2;i++){var gx=cx+i*30;x.clearRect(gx-5,y2-4,10,10);x.fillStyle=open?'#0d8546':'#9aa5b1';x.fillRect(gx-(open?9:6),y2-7,5,15);x.fillRect(gx+(open?4:1),y2-7,5,15)}
 for(i=0;i<5;i++){var bx=cx-48+i*24,by=h*.34+(i%2)*9,f=u<-1.2||u>6?0:Math.max(0,Math.min(1,(u+1)/1)),go=i%2===0;if(go)by+=(y1-8-by)*f;if(go&&u>0&&u<4)continue;x.beginPath();x.arc(bx,by,8,0,7);x.fillStyle='#fff';x.fill();x.stroke();x.fillStyle='#0d8546';for(var k=0;k<4;k++){x.beginPath();x.arc(bx+Math.cos(k*1.57)*3.4,by+Math.sin(k*1.57)*3.4,1.7,0,7);x.fill()}}
 if(u>0&&u<4){x.fillStyle='#0d8546';for(i=0;i<26;i++){var a=r(),b=r(),c=r(),q=Math.min(1,u/(.3+.9*b));x.globalAlpha=Math.max(0,1-u/4);x.beginPath();x.arc(cx-54+a*108+(c-.5)*26*q,y1+4+(y2-y1-12)*q*(.35+.65*b),2.2,0,7);x.fill()}x.globalAlpha=1}
 if(open){x.fillStyle='#d8571c';for(i=0;i<5;i++){var ph=(u*.9+i*.37)%1;x.beginPath();x.arc(cx+(i-2)*30,y2-4+ph*34,2.8,0,7);x.fill()}}
 x.font='12px '+F;x.textAlign='left';x.fillStyle='#6a2fb0';x.fillText('앞 세포',12,h*.38);x.fillStyle='#33414d';x.fillText('이 뉴런의 가지',12,h-12);x.textAlign='right';x.fillStyle=open?'#b3460f':'#33414d';x.fillText(open?'문이 열리고 전하가 들어온다':u>-1.2&&u<=.15?'화학물질이 나온다':'문이 닫혀 있다',w-12,h-12)}
function drawG(){var z=ctx($('#cvNg')),x=z[0],w=z[1],h=z[2];if(!w)return;var L=40,Ri=10,Tp=62,B=24,lo=-66,hi=45,X_=function(t){return L+(w-L-Ri)*t/TEND},Y=function(v){return Tp+(h-Tp-B)*(hi-v)/(hi-lo)};
 x.font='700 13px '+F;x.fillStyle='#33414d';x.fillText('네 곳에서 잰 전압 (mV)',12,18);x.font='12px '+F;SE.forEach(function(s,i){var bx=12+(i%2)*w*.42,by=36+(i>>1)*16;x.fillStyle=s[2];x.fillRect(bx,by-5,12,3);x.fillText(s[1],bx+17,by)});
 x.textAlign='right';x.fillStyle='#5b6875';x.strokeStyle='#e3e7ec';x.lineWidth=1;[-60,-45,0,40].forEach(function(v){x.beginPath();x.moveTo(L,Y(v));x.lineTo(w-Ri,Y(v));x.stroke();x.fillText(v<0?'−'+(-v):v,L-5,Y(v)+4)});
 x.strokeStyle='#c62828';x.setLineDash([5,4]);x.beginPath();x.moveTo(L,Y(-45));x.lineTo(w-Ri,Y(-45));x.stroke();x.setLineDash([]);x.fillStyle='#c62828';x.fillText('문턱',w-Ri,Y(-45)-4);x.fillStyle='#5b6875';x.fillText(TEND+'ms',w-Ri,h-7);x.textAlign='left';x.fillText('0',L,h-7);
 S.ev.forEach(function(e){if(e.t<=S.t){x.fillStyle='#0d8546';x.beginPath();x.moveTo(X_(e.t),h-B-1);x.lineTo(X_(e.t)-4,h-B+7);x.lineTo(X_(e.t)+4,h-B+7);x.fill()}});
 SE.forEach(function(s,k){x.strokeStyle=s[2];x.lineWidth=k===1?2.4:1.7;x.beginPath();hist.forEach(function(q,i){x[i?'lineTo':'moveTo'](X_(q[0]),Y(q[k+1]))});x.stroke()})}
var SAY={};
function stage(){var t=S.t,f=S.fire[N.siz],u=99;S.ev.forEach(function(e){if(t>=e.t-1)u=Math.min(u,t-e.t)});if(f>0)return t-f<.1?3:4;if(u===99)return -1;if(t>S.ev[S.ev.length-1].t+4.5)return 5;return u<.1?0:u<1?1:2}
function panel(){var g=stage();if(g!==U.best){U.best=g;$$('#nvS li').forEach(function(e,i){e.classList.toggle('on',g===i||g===5&&i===3);e.classList.toggle('no',g===5&&i===4)})}
 $('#nvT').textContent=S.t.toFixed(1)+'ms'+(U.rate?' · 실제보다 '+(Math.round(1000/U.rate/50)*50).toLocaleString()+'배 느리게':'')}
/* 결과는 미리 끝까지 계산해 글로 적는다 */
function result(){var Q=NeuronSim(N);Q.ev=S.ev;var pk=-60;while(Q.t<TEND){Q.step();pk=Math.max(pk,Q.V[N.siz])}var f=Q.spikes>0,z=2*U.n-7,y=1/(1+Math.exp(-z));
 $('#nvBio').textContent=(f?'쏜다':'안 쏜다')+' · '+(f?'문턱 −45mV를 넘음':'−'+(-pk).toFixed(1)+'mV');$('#nvAI').textContent=y.toFixed(3)+(U.n>1?' · 간격과 무관':'');
 var t=U.n===1?'앞 세포 하나로는 약 5mV만 올라 문턱에 못 미친다. 가지에서는 색이 번지지만 축삭 끝은 그대로다.':f&&U.gap===0?'신호 '+U.n+'개가 한꺼번에 닿아 서로 더해졌다. 문턱을 넘자 축삭을 따라 끝까지 전해지고, 끝에서 다음 세포로 넘어간다.':f?'조금씩 어긋나 왔지만 새는 것보다 빨리 쌓여 문턱을 넘었다.':U.gap===0?'신호 '+U.n+'개가 더해졌지만 아직 모자란다. 하나 더 보태 보자.':U.n<4?'신호 '+U.n+'개는 한꺼번에 와도 모자란다. 사이까지 벌어져 먼저 온 몫이 새니 문턱에서 더 멀어졌다.':'신호는 '+U.n+'개 그대로인데, 사이가 벌어져 먼저 온 몫이 새어 버렸다. 문턱에 못 미친다.';
 if(f&&U.n>=4&&U.gap===0)t+=' 간격을 벌리면 결과가 달라진다.';$('#nvTxt').innerHTML='<p>'+t+'</p>'}
function start(){var r=rng(U.seed),k;S.reset();hist=[];U.hold=0;TEND=Math.max(20,Math.ceil((T0+(U.n-1)*U.gap+14)/5)*5);for(k=0;k<U.n;k++)S.input(T0+k*U.gap,r);$('#nvNv').textContent=U.n+'개';$('#nvGv').textContent=U.gap?U.gap+'ms':'한꺼번에';$$('[data-nv]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.nv===U.n+','+U.gap)});U.best=-9}
function again(){start();result();if(still&&!U.play){adv(6);paint()}}
function adv(ms){var e=Math.min(TEND,S.t+ms),c=0;while(S.t<e-1e-9){S.step();if(c++%4===0)hist.push([S.t,S.V[N.dend],S.V[N.siz],S.V[0],S.V[N.end]])}}
var deb=0;function upd(dt){if(S.t>=TEND-.03){U.hold+=dt;if(U.hold>1.6)start();return}
 /* 빠르게 지나가는 순간(받을 때, 쏠 때)은 더 천천히 보여 준다 */
 var f=S.t-S.fire[N.siz],near=S.ev.some(function(e){var u=S.t-e.t;return u>-1&&u<2.5}),q=f>=0&&f<.55?.3:f>=0&&f<3?1.2:S.V[N.siz]>-48&&f>9?.9:near?1.6:5;if(U.rate)q=U.rate+(q-U.rate)*Math.min(1,dt*(q<U.rate?30:5));U.rate=q;deb+=q*dt;var s=Math.floor(deb/.025)*.025;deb-=s;if(s>0)adv(s)}
function paint(){draw3();drawS();drawG();panel()}
$$('[data-nv]').forEach(function(b){b.onclick=function(){var a=b.dataset.nv.split(',');U.n=+a[0];U.gap=+a[1];$('#nvN').value=U.n;$('#nvG').value=U.gap;go()}});
function go(){again();if(!still){U.play=true;$('#nvPlay').textContent='멈춤'}}
$('#nvN').oninput=function(){U.n=+this.value;again()};$('#nvG').oninput=function(){U.gap=+this.value;again()};$('#nvRe').onclick=function(){start();U.play=true;$('#nvPlay').textContent='멈춤'};$('#nvPlay').onclick=function(){U.play=!U.play;this.textContent=U.play?'멈춤':'재생'};if(still)$('#nvPlay').textContent='재생';
var dr=null;cv.addEventListener('pointerdown',function(e){dr=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',function(e){if(!dr)return;U.az+=(e.clientX-dr[0])*.008;U.el=Math.max(-1.2,Math.min(1.2,U.el+(e.clientY-dr[1])*.006));dr=[e.clientX,e.clientY];U.man=true;if(!U.play)paint()});['pointerup','pointercancel'].forEach(function(t){cv.addEventListener(t,function(){dr=null})});
var last=0,cl=0;function loop(t){if(!U.vis)return;var dt=Math.min(.05,(t-last)/1000||0);last=t;if(U.play){upd(dt);cl+=dt;if(!U.man){U.az=Math.sin(cl*.25)*.38;U.el=Math.sin(cl*.17)*.12}}paint();requestAnimationFrame(loop)}
again();new IntersectionObserver(function(e){var v=e[e.length-1].isIntersecting;if(v&&!U.vis){U.vis=true;last=performance.now();requestAnimationFrame(loop)}else if(!v)U.vis=false},{rootMargin:'80px'}).observe($('#nvBox'));
window.__nv={U:U,S:S,start:start,adv:adv,paint:paint,upd:upd};
})();
