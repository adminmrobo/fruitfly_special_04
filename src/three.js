/* 3차원 비교 장면: 왼쪽 살아 있는 초파리(실제 몸 모형·실제 걸음 기록·실제 세포 위치), 오른쪽 눈 회로 모델(실제 연결로 계산한 반응). 외부 라이브러리 없이 WebGL만 쓴다. */
(function(){'use strict';
var cv=document.getElementById('cv3d');if(!cv)return;var D=FLY3D,Md=EYE3D,$=function(s){return document.querySelector(s)},$$=function(s){return [].slice.call(document.querySelectorAll(s))};
var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var gl=cv.getContext('webgl',{antialias:true,alpha:false});if(!gl){cv.hidden=true;$('#no3d').hidden=false;return}
function dec(s,T){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)}
function prog(v,f){function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o}var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);var o={p:p,u:{},a:{}},i,n;for(i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){n=gl.getActiveUniform(p,i).name.replace('[0]','');o.u[n]=gl.getUniformLocation(p,n)}for(i=0;i<gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);i++){n=gl.getActiveAttrib(p,i).name;o.a[n]=gl.getAttribLocation(p,n)}return o}
var H='precision highp float;';
/* 몸 */
var PB=prog(H+'attribute vec3 v,n;attribute vec2 a;uniform mat4 M;uniform vec3 P[25];uniform vec4 Q[25];uniform vec3 B;uniform float Y;varying vec3 N,W;varying float K;vec3 r(vec4 q,vec3 x){return x+2.*cross(q.xyz,cross(q.xyz,x)+q.w*x);}void main(){int i=int(a.y+.5);vec3 x=r(Q[i],v)+P[i],m=r(Q[i],n);float c=cos(Y),s=sin(Y);mat3 R=mat3(c,s,0,-s,c,0,0,0,1);W=R*x+B;N=R*m;K=a.x;gl_Position=M*vec4(W,1.);}',
 H+'varying vec3 N,W;varying float K;uniform vec3 E;uniform float G;void main(){vec3 n=normalize(N),l=normalize(vec3(.3,-.5,.9)),e=normalize(E-W);if(dot(n,e)<0.)n=-n;vec3 c=K<.5?vec3(.74,.13,.10):K<1.5?vec3(.70,.78,.90):K<2.5?vec3(.66,.47,.27):K<3.5?vec3(.55,.38,.20):K<4.5?vec3(.60,.43,.25):vec3(.34,.25,.18);if(K>2.5&&K<3.5)c*=.72+.28*smoothstep(-.2,.3,sin(W.z*3.+length(W.xy)*9.));float d=.42+.62*max(dot(n,l),0.);float s=pow(max(dot(n,normalize(l+e)),0.),K<.5?40.:22.)*(K<.5?.55:.22);float f=pow(1.-max(dot(n,e),0.),3.)*.25;float al=K>.5&&K<1.5?.38:1.;gl_FragColor=G>.5?vec4(.45,.5,.58,.10+f*.9):vec4(c*d+s+f*vec3(.5,.55,.65),al);}');
var nv=D.nv,V=dec(D.v,Int16Array),Nn=dec(D.n,Int8Array),A=dec(D.a,Uint8Array),F=dec(D.f,Uint16Array),buf=new Float32Array(nv*8),i,j;
for(i=0;i<nv;i++){for(j=0;j<3;j++){buf[i*8+j]=V[i*3+j]/D.sc;buf[i*8+3+j]=Nn[i*3+j]/127}buf[i*8+6]=A[i*2];buf[i*8+7]=A[i*2+1]}
/* 날개(반투명)는 마지막에 그린다 */
var fo=[],fw=[];for(i=0;i<F.length;i+=3)(A[F[i]*2]===1?fw:fo).push(F[i],F[i+1],F[i+2]);var FI=new Uint16Array(fo.concat(fw)),nO=fo.length,nW=fw.length;
function vb(d,dyn){var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);return b}
var bV=vb(buf),bF=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bF);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,FI,gl.STATIC_DRAW);
var gP=dec(D.p,Int16Array),gQ=dec(D.q,Int16Array),NB=D.bones,NF=D.N,uP=new Float32Array(75),uQ=new Float32Array(100);uQ[3]=1;
function pose(f){var a=Math.floor(f)%NF,b=(a+1)%NF,t=f-Math.floor(f),k,c;for(k=0;k<NB;k++){for(c=0;c<3;c++)uP[3+k*3+c]=(gP[(a*NB+k)*3+c]*(1-t)+gP[(b*NB+k)*3+c]*t)/D.sc;var s=0,l=0;for(c=0;c<4;c++)s+=gQ[(a*NB+k)*4+c]*gQ[(b*NB+k)*4+c];s=s<0?-1:1;for(c=0;c<4;c++){var q=gQ[(a*NB+k)*4+c]*(1-t)+s*gQ[(b*NB+k)*4+c]*t;uQ[4+k*4+c]=q;l+=q*q}l=Math.sqrt(l);for(c=0;c<4;c++)uQ[4+k*4+c]/=l}}
/* 점: 뇌세포와 모델 세포 */
var PP=prog(H+'attribute vec3 v;attribute vec4 c;attribute float s;uniform mat4 M;uniform float S;varying vec4 C;void main(){C=c;gl_Position=M*vec4(v,1.);gl_PointSize=max(1.5,S*s/gl_Position.w);}',H+'varying vec4 C;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;gl_FragColor=vec4(C.rgb*(1.08-.22*d),C.a*smoothstep(1.,.75,d));}');
/* 면과 선 */
var PL=prog(H+'attribute vec3 v;attribute vec4 c;uniform mat4 M;varying vec4 C;void main(){C=c;gl_Position=M*vec4(v,1.);}',H+'varying vec4 C;void main(){gl_FragColor=C;}');
var nb=D.bn,bp=dec(D.bp,Int16Array),bc=dec(D.bc,Uint8Array),bs=dec(D.bs,Uint8Array),BS=3.0,BZ=4.55,seed=new Float32Array(nb),bBuf=new Float32Array(nb*8),rr=rng(5);
/* 뇌 좌표: 앞이 +x, 왼쪽이 +y, 위가 +z. 원자료는 아래·뒤가 +. 좌우는 자료의 side 표기에 맞춘다 */
var sgn=0;for(i=0;i<nb;i++)sgn+=(bs[i]?1:-1)*bp[i*3];sgn=sgn>0?-1:1;
for(i=0;i<nb;i++){seed[i]=rr();bBuf[i*8]=-bp[i*3+2]/32000*BS*1.1;bBuf[i*8+1]=sgn*bp[i*3]/32000*BS;bBuf[i*8+2]=BZ-bp[i*3+1]/32000*BS}
var bO=new Float32Array(nb*2);for(i=0;i<nb;i++){bO[i*2]=bBuf[i*8];bO[i*2+1]=bBuf[i*8+1]}var bB=vb(bBuf,true);
/* 모델: 세포 종류마다 육각 판 하나 */
var ty=Md.types,nc=Md.hex.length,nt=ty.length,mn=nt*nc,mBuf=new Float32Array(mn*8),MA={},pos=[],SP=.088;
Object.keys(Md.act).forEach(function(k){MA[k]=dec(Md.act[k],Uint8Array)});
var LX=.62,LY=.785,XS=-6.0,X0=-3.35,X1=-1.0,X2=1.5,X3=4.2,O2=.6,Z4=[4.35,3.15],Z5=[1.65,.45];
ty.forEach(function(t,k){var q=function(x,Z){var s=t.i%2?O2:-O2;return [x+LX*s,LY*s,Z[t.i>>1]]};pos.push(t.g===0?[X0,0,2.4]:t.g===1?[X1,0,3.65-t.i*1.25]:t.g===2?q(X2,Z4):t.g===3?q(X2,Z5):t.g===4?q(X3,Z4):q(X3,Z5))});
var hs=function(g){return g===0?1.6:1.02};
ty.forEach(function(t,k){var s=hs(t.g);Md.hex.forEach(function(h,c){var o=(k*nc+c)*8,l=-h[0]*SP*.62*s;mBuf[o]=pos[k][0]+LX*l;mBuf[o+1]=pos[k][1]+LY*l;mBuf[o+2]=pos[k][2]+h[1]*SP*.62*s})});
var bM=vb(mBuf,true);
function mat(eye,at,fov,asp){var f=1/Math.tan(fov/2),n=.1,r=60,z=[eye[0]-at[0],eye[1]-at[1],eye[2]-at[2]],l=Math.hypot.apply(0,z);z=z.map(function(q){return q/l});var x=[-z[1],z[0],0];l=Math.hypot(x[0],x[1]);x=x.map(function(q){return q/l});var y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];var dt=function(a){return -(a[0]*eye[0]+a[1]*eye[1]+a[2]*eye[2])},a=f/asp,c=(r+n)/(n-r),e=2*r*n/(n-r),X=dt(x),Y=dt(y),Z=dt(z);return new Float32Array([x[0]*a,y[0]*f,z[0]*c,-z[0],x[1]*a,y[1]*f,z[1]*c,-z[1],x[2]*a,y[2]*f,z[2]*c,-z[2],X*a,Y*f,Z*c+e,-Z])}
function proj(M,p,vp){var w=M[3]*p[0]+M[7]*p[1]+M[11]*p[2]+M[15];return [vp[0]+(1+(M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12])/w)/2*vp[2],vp[1]+(1-(M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13])/w)/2*vp[3]]}
var S={dir:1,scene:0,stripe:1,walk:1,light:1,t45:1,speed:.35,play:!still,t:0,step:0,yaw:0,turn:0,phi:0,gx:0,gy:0,wb:0,az:-1.02,el:.24,az2:-1.0,el2:.16,zoom:1,auto:0,lev:0,lit:1,cut:0,arr:0};
/* 장면 */
var SC=[
{n:'무늬만 돈다',st:1,wk:0,li:1,t4:1,txt:'초파리는 쉬고 있고 무늬만 돈다. 움직임을 보는 세포는 <b>양쪽 다</b> 켜진다. 둘이 가장 비슷해 보이는 장면이다.',r:['켜짐','켜짐','낮음','변화 없음','쉬는 중','없음']},
{n:'무늬가 돌고, 걷는다',st:1,wk:1,li:1,t4:1,txt:'초파리가 걷자 <b>뇌 전체</b>가 환해지고, 몸이 무늬를 따라 돈다. 모델은 앞 장면과 <b>완전히 같은</b> 반응을 낸다. 걷는지 알려 줄 입력이 없기 때문이다.',r:['켜짐','켜짐','높음','변화 없음','무늬를 따라 돈다','없음']},
{n:'불을 끄고 걷는다',st:0,wk:1,li:0,t4:1,txt:'볼 것이 없어도 걷는 동안 살아 있는 뇌는 환하다. 모델은 <b>들어올 영상이 없으니</b> 움직임 세포가 조용하다. 둘의 차이가 가장 크게 벌어지는 장면이다.',r:['조용함','조용함','높음','낮음','곧게 걷는다','없음']},
{n:'움직임 세포를 끈다',st:1,wk:1,li:1,t4:0,txt:'양쪽에서 T4·T5만 껐다. 초파리는 걷기는 하지만 <b>무늬를 따라 돌지 못한다.</b> 모델도 움직임의 방향을 답하지 못한다. 같은 이름의 세포가 같은 일을 맡고 있다는 뜻이다.',r:['끔','끔','높음','변화 없음','돌지 못한다','없음']}];
function setScene(k){var c=SC[k];S.scene=k;S.stripe=c.st;S.walk=c.wk;S.light=c.li;S.t45=c.t4;$$('[data-sc3]').forEach(function(b){b.setAttribute('aria-pressed',String(+b.dataset.sc3===k))});$('#t3d p').innerHTML=c.txt;c.r.forEach(function(v,i){var e=$('#r3'+i);e.textContent=v;e.className=/켜짐|높음|돈다|걷는다/.test(v)&&!/못/.test(v)?'on':/끔|못/.test(v)?'off':''});if(!S.play){var h=S.speed;S.speed=.35;S.play=true;for(var q=0;q<90;q++)upd(1/30);S.play=false;S.speed=h;draw()}}
function key(){return !S.light||!S.stripe?'dark':S.dir>0?'right':'left'}
var LUT={};
function upd(dt){if(S.play){var d=dt*S.speed;S.t+=d;S.lev+=((S.walk?1:0)-S.lev)*Math.min(1,dt*2.2);S.lit+=((S.light?1:0)-S.lit)*Math.min(1,dt*3);S.cut+=((S.t45?0:1)-S.cut)*Math.min(1,dt*4);if(S.stripe)S.phi-=S.dir*1.0908*d;
 if(S.walk)S.step=(S.step+d*D.fps)%NF;var want=S.walk&&S.stripe&&S.light&&S.t45?-.72*S.dir:0;S.turn+=(want-S.turn)*Math.min(1,dt*2.5);S.yaw+=S.turn*d;if(S.walk){S.gx+=Math.cos(S.yaw)*D.vx*d;S.gy+=Math.sin(S.yaw)*D.vx*d}}if(S.auto){S.az+=dt*.12;S.az2+=dt*.06}}
function tri(a,p,q,r,s,c){[p,q,r,p,r,s].forEach(function(v){a.push(v[0],v[1],v[2],c[0],c[1],c[2],c[3])})}
function drawRaw(M,arr,mode){if(!arr.length)return;gl.useProgram(PL.p);gl.uniformMatrix4fv(PL.u.M,false,M);gl.bindBuffer(gl.ARRAY_BUFFER,raw);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);at(PL.a.v,3,28,0);at(PL.a.c,4,28,12);gl.drawArrays(mode,0,arr.length/7)}
var raw=gl.createBuffer();function at(l,n,st,o){if(l<0||l==null)return;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,st,o)}
function off(){for(var k=0;k<8;k++)gl.disableVertexAttribArray(k)}
function pts(M,b,data,n,size){gl.useProgram(PP.p);gl.uniformMatrix4fv(PP.u.M,false,M);gl.uniform1f(PP.u.S,size);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferSubData(gl.ARRAY_BUFFER,0,data);off();at(PP.a.v,3,32,0);at(PP.a.c,4,32,12);at(PP.a.s,1,32,28);gl.drawArrays(gl.POINTS,0,n)}
function fly(M,eye,z,ghost,yaw){gl.useProgram(PB.p);gl.uniformMatrix4fv(PB.u.M,false,M);gl.uniform3fv(PB.u.P,uP);gl.uniform4fv(PB.u.Q,uQ);gl.uniform3f(PB.u.B,0,0,z);gl.uniform1f(PB.u.Y,yaw);gl.uniform3f(PB.u.E,eye[0],eye[1],eye[2]);gl.uniform1f(PB.u.G,ghost?1:0);gl.bindBuffer(gl.ARRAY_BUFFER,bV);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bF);off();at(PB.a.v,3,32,0);at(PB.a.n,3,32,12);at(PB.a.a,2,32,24);if(ghost){gl.depthMask(false);gl.drawElements(gl.TRIANGLES,nO,gl.UNSIGNED_SHORT,0);gl.depthMask(true);return}gl.drawElements(gl.TRIANGLES,nO,gl.UNSIGNED_SHORT,0);gl.depthMask(false);gl.drawElements(gl.TRIANGLES,nW,gl.UNSIGNED_SHORT,nO*2);gl.depthMask(true)}
function mix(a,b,t){return a+(b-a)*t}
function ground(M,R,col){var a=[],k,x,y,g=.9;for(x=-Math.ceil(R/g);x<=Math.ceil(R/g);x++)for(y=-Math.ceil(R/g);y<=Math.ceil(R/g);y++){var px=x*g-(S.gx%g),py=y*g-(S.gy%g),r=Math.hypot(px,py);if(r>R-.15)continue;var s=.045;tri(a,[px-s,py-s,.004],[px+s,py-s,.004],[px+s,py+s,.004],[px-s,py+s,.004],col)}drawRaw(M,a,gl.TRIANGLES)}
function disc(M,R,c,z){var a=[],n=64;for(var k=0;k<n;k++){var p=k/n*6.28318,q=(k+1)/n*6.28318;a.push(0,0,z,c[0],c[1],c[2],c[3],Math.cos(p)*R,Math.sin(p)*R,z,c[0],c[1],c[2],c[3],Math.cos(q)*R,Math.sin(q)*R,z,c[0],c[1],c[2],c[3])}drawRaw(M,a,gl.TRIANGLES)}
function drum(M,R,h,eye){var a=[],n=72,ea=Math.atan2(eye[1],eye[0]);for(var k=0;k<n;k++){var p=k/n*6.28318,q=(k+1)/n*6.28318,m=(p+q)/2,fr=Math.cos(m-ea);if(fr>.15)continue;var on=Math.sin(12*(m-S.phi))>0,l=on?.13:.93,al=mix(.95,.5,Math.max(0,(fr+.35)/.5));l=mix(.07,l,S.lit);tri(a,[Math.cos(p)*R,Math.sin(p)*R,0],[Math.cos(q)*R,Math.sin(q)*R,0],[Math.cos(q)*R,Math.sin(q)*R,h],[Math.cos(p)*R,Math.sin(p)*R,h],[l,l*1.02,l*1.08,1])}drawRaw(M,a,gl.TRIANGLES)}
function bg(vp){var t=S.lit,c=[mix(.13,.985,t),mix(.15,.99,t),mix(.2,1,t)];gl.viewport(vp[0],cv.height-vp[1]-vp[3],vp[2],vp[3]);gl.scissor(vp[0],cv.height-vp[1]-vp[3],vp[2],vp[3]);gl.clearColor(c[0],c[1],c[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}
function left(vp,dpr){bg(vp);var as=vp[2]/vp[3],ds=(as<1.3?14.6/Math.pow(Math.min(as,1)/.89,.6):13.2)/S.zoom,eye=[Math.cos(S.az)*Math.cos(S.el)*ds,Math.sin(S.az)*Math.cos(S.el)*ds,2.75+Math.sin(S.el)*ds],M=mat(eye,[0,0,2.75],.62,as),t=S.lit;
 disc(M,4.4,[mix(.17,.93,t),mix(.19,.945,t),mix(.25,.965,t),1],0);ground(M,4.4,[mix(.34,.74,t),mix(.37,.78,t),mix(.45,.84,t),1]);drum(M,4.4,1.75,eye);
 gl.disable(gl.DEPTH_TEST);var sh=[];for(var k=0;k<24;k++){var p=k/24*6.283,q=(k+1)/24*6.283,c=Math.cos(S.yaw),s=Math.sin(S.yaw),e=function(a){var x=Math.cos(a)*1.45-.25,y=Math.sin(a)*.75;return [c*x-s*y,s*x+c*y,.01]},u=e(p),w=e(q);sh.push(0,0,.01,.1,.12,.2,.20,u[0],u[1],.01,.1,.12,.2,0,w[0],w[1],.01,.1,.12,.2,0)}drawRaw(M,sh,gl.TRIANGLES);gl.enable(gl.DEPTH_TEST);
 pose(S.walk||S.lev>.02?S.step:S.step);fly(M,eye,D.z,false,S.yaw);
 /* 뇌: 걷기·빛·무늬에 따른 밝기는 방향만 나타낸 도식 */
 var vis=S.stripe*S.light,tt=S.t*9,ca=Math.cos(S.az),sa=Math.sin(S.az);for(var i=0;i<nb;i++){var c=bc[i],o=i*8;bBuf[o]=ca*bO[i*2]-sa*bO[i*2+1];bBuf[o+1]=sa*bO[i*2]+ca*bO[i*2+1];var f=.5+.5*Math.sin(tt*(.6+seed[i]*.8)+seed[i]*50),l=seed[i]<(.06+.5*S.lev)?(.35+.65*f):0,r=.10,g=.55,b=.28,sz=1,t4=c>=10;
  if(c===1&&S.light){var vv=seed[i]<(S.stripe?.42:.14)?.35+.5*f:0;l=Math.max(l,vv)}
  if(t4){r=.86;g=.12;b=.42;sz=1.3;var pref=(bs[i]?1:-1)*S.dir>0?c===10:c===11;l=S.cut>.5?0:Math.max(l*.12,vis&&pref?.55+.45*f:vis&&(c===10||c===11)?.06:.05)}
  var base=mix(.34,.80,t),k=Math.min(1,l);bBuf[o+3]=mix(t4?mix(.42,.88,t):base,r,k);bBuf[o+4]=mix(t4?mix(.36,.80,t):base+.01,g+(t<.5?.35*k:0),k);bBuf[o+5]=mix(t4?mix(.44,.86,t):base+.05,b+(t<.5?.15:0),k);bBuf[o+6]=mix(t4&&S.cut>.5?.25:.42,.95,k);bBuf[o+7]=(.032+.022*k)*sz}
 gl.depthMask(false);pts(M,bB,bBuf,nb,vp[3]/Math.tan(.31)*1.0);gl.depthMask(true);return {M:M,eye:eye}}
function right(vp){bg(vp);var as=vp[2]/vp[3],ds=(as<1.3?20.6/Math.pow(Math.min(as,1)/.89,.9):16)/S.zoom,eye=[Math.cos(S.az2)*Math.cos(S.el2)*ds,Math.sin(S.az2)*Math.cos(S.el2)*ds,2.35+Math.sin(S.el2)*ds],M=mat(eye,[-.35,0,2.35],.62,as),t=S.lit,a=[],k,j;
 disc(M,6.6,[mix(.17,.945,t),mix(.19,.95,t),mix(.25,.97,t),1],-.02);
 /* 모델이 보는 화면 */
 for(k=0;k<90;k++){var y0=-1.05+k*2.1/90,y1=y0+2.1/90,on=Math.sin(9.0*(y0+y1)/2+S.phi*12)>0,l=mix(.07,on?.13:.95,t);tri(a,[XS+LX*y0,LY*y0,1.5],[XS+LX*y1,LY*y1,1.5],[XS+LX*y1,LY*y1,3.3],[XS+LX*y0,LY*y0,3.3],[l,l,l*1.06,1])}drawRaw(M,a,gl.TRIANGLES);
 /* 판 바탕과 연결 */
 var q=[];ty.forEach(function(T,i){var p=pos[i],s=hs(T.g)*.60,cut=T.g>=4?S.cut:0,c=[mix(.24,.90,t),mix(.27,.92,t),mix(.34,.955,t),.55*(1-.6*cut)],n=6;for(var u=0;u<n;u++){var A=u/n*6.28318,B2=(u+1)/n*6.28318;var bk=.05,bx=p[0]-LY*bk,by=p[1]+LX*bk,e1=Math.cos(A)*s,e2=Math.cos(B2)*s;q.push(bx,by,p[2],c[0],c[1],c[2],c[3],bx+LX*e1,by+LY*e1,p[2]+Math.sin(A)*s,c[0],c[1],c[2],c[3],bx+LX*e2,by+LY*e2,p[2]+Math.sin(B2)*s,c[0],c[1],c[2],c[3])}});
 var ln=[];Md.edges.forEach(function(e){var p=pos[e[0]],r=pos[e[1]],c=e[2]>0?[.07,.45,.23]:[.79,.19,.17],al=.16+.5*e[3];if(!S.t45&&(ty[e[1]].g>=4))al*=.25;if(t<.5)c=c.map(function(z){return Math.min(1,z+.3)});ln.push(p[0]+.04,p[1],p[2],c[0],c[1],c[2],al,r[0]-.04,r[1],r[2],c[0],c[1],c[2],al)});
 gl.depthMask(false);drawRaw(M,ln,gl.LINES);drawRaw(M,q,gl.TRIANGLES);gl.depthMask(true);
 var kk=key(),Ac=MA[kk],fr=Md.frames[kk],ph=fr>1?((-S.dir*S.phi*12/6.28318)*fr%fr+fr)%fr:0,f0=Math.floor(ph),f1=(f0+1)%fr,w=ph-f0;
 for(k=0;k<nt;k++)for(j=0;j<nc;j++){var o=(k*nc+j)*8,v=(Ac[(f0*nt+k)*nc+j]*(1-w)+Ac[(f1*nt+k)*nc+j]*w)/255,T4=ty[k].g>=4;if(T4)v*=1-S.cut;var R=T4?.86:.10,G2=T4?.12:.55,B3=T4?.42:.28,b0=mix(.40,.78,t);if(t<.5&&!T4){G2+=.3;B3+=.1}mBuf[o+3]=mix(b0,R,v);mBuf[o+4]=mix(b0+.01,G2,v);mBuf[o+5]=mix(b0+.05,B3,v);mBuf[o+6]=.95;mBuf[o+7]=(ty[k].g===0?.155:.098)*(.78+.5*v)}
 pts(M,bM,mBuf,mn,vp[3]/Math.tan(.31)*.5*2*.62);return {M:M,eye:eye}}
/* 이름표 */
var lay=$('#lab3d'),LB=[];function lb(side,p,t,c){var e=document.createElement('span');e.textContent=t;e.className='l3 '+(c||'');lay.appendChild(e);LB.push([side,p,e]);return LB.length-1}
var bl=[lb(0,[0,0,6.15],'뇌 (앞모습, 크게 그림)','h'),lb(0,[0,2.4,5.75],'왼쪽 눈 쪽'),lb(0,[0,-2.4,5.75],'오른쪽 눈 쪽')];
lb(1,[XS,0,1.1],'보이는 무늬');lb(1,[X0,0,3.75],'빛을 받는 세포');lb(1,[X1,0,4.6],'첫 정리');lb(1,[X2,0,5.25],'밝아짐 길');lb(1,[X2,0,-.42],'어두워짐 길');lb(1,[X3,0,5.25],'움직임 T4','t');lb(1,[X3,0,-.42],'움직임 T5','t');
ty.forEach(function(T,k){if(T.g>0)lb(1,[pos[k][0]+LX*.44,pos[k][1]+LY*.44,pos[k][2]-.5],T.n,'s')});
var vL,vR;
function draw(){var d=Math.min(2,window.devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(!w)return;var W=Math.round(w*d),Hh=Math.round(h*d);if(cv.width!==W||cv.height!==Hh){cv.width=W;cv.height=Hh}var col=w<700;vL=col?[0,0,W,Hh>>1]:[0,0,W>>1,Hh];vR=col?[0,Hh>>1,W,Hh-(Hh>>1)]:[W>>1,0,W-(W>>1),Hh];gl.enable(gl.SCISSOR_TEST);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 var L=left(vL,d),R=right(vR);[[1,2.4],[2,-2.4]].forEach(function(z){LB[z[0]][1]=[-Math.sin(S.az)*z[1],Math.cos(S.az)*z[1],5.85]});LB.forEach(function(b){var v=b[0]?vR:vL,q=proj((b[0]?R:L).M,b[1],v);b[2].style.transform='translate(-50%,-50%) translate('+(q[0]/d).toFixed(1)+'px,'+(q[1]/d).toFixed(1)+'px)'});lay.classList.toggle('dk',S.lit<.5);
 var a=Md.ans[S.t45?key():'cut'];$('#ans3').textContent=a}
/* 조작 */
$$('[data-dir3]').forEach(function(b){b.onclick=function(){S.dir=+b.dataset.dir3;$$('[data-dir3]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});setScene(S.scene)}});
$$('[data-sc3]').forEach(function(b){b.onclick=function(){tour=0;setScene(+b.dataset.sc3)}});var pb=$('#play3');function pl(){pb.textContent=S.play?'멈춤':'움직이기'}pl();pb.onclick=function(){S.play=!S.play;pl()};
$('#spd3').oninput=function(){S.speed=+this.value;$('#spdv').textContent=this.value==='1'?'실제 속도':'실제의 '+Math.round(this.value*100)+'%'};
var tour=0;$('#tour3').onclick=function(){S.play=true;pl();tour=.001;setScene(0)};$('#home3').onclick=function(){S.az=-1.02;S.el=.24;S.az2=-1.0;S.el2=.16;S.zoom=1;draw()};
var dr=null;cv.addEventListener('pointerdown',function(e){var r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,col=r.width<700;dr=[e.clientX,e.clientY,col?y>r.height/2:x>r.width/2];cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',function(e){if(!dr)return;var dx=(e.clientX-dr[0])*.008,dy=(e.clientY-dr[1])*.006,m=function(v,a,b){return Math.max(a,Math.min(b,v))};if(dr[2]){S.az2-=dx;S.el2=m(S.el2+dy,.03,1.35)}else{S.az-=dx;S.el=m(S.el+dy,.03,1.35)}dr[0]=e.clientX;dr[1]=e.clientY;if(!S.play)draw()});['pointerup','pointercancel'].forEach(function(k){cv.addEventListener(k,function(){dr=null})});
$('#zoom3').oninput=function(){S.zoom=+this.value;draw()};
var vis=true;if('IntersectionObserver'in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting},{rootMargin:'80px'}).observe(cv);addEventListener('resize',function(){draw()});
S.step=Md.rest||0;setScene(still?1:1);draw();var lt=0;requestAnimationFrame(function loop(t){var dt=Math.min(.05,(t-lt)/1000);lt=t;if(vis){if(tour){tour+=dt;var k=Math.floor(tour/7);if(k>3)tour=0;else if(k!==S.scene)setScene(k)}if(S.play||dr){upd(dt);draw()}}requestAnimationFrame(loop)});
window.__f3={S:S,draw:draw,upd:upd,setScene:setScene};
})();
