(function(){'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var C={ink:'#16212b',mut:'#5b6874',rule:'#d5dbe2',g:'#13733a',m:'#9b3fb5',r:'#c9302c',a:'#a35c00',b:'#1e55c8'};
var FONT='"IBM Plex Sans KR","Noto Sans KR","Malgun Gothic",sans-serif';
var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function num(v,d){return (v<0?'−':'')+Math.abs(v).toFixed(d)}
function press(list,on){list.forEach(function(b){b.setAttribute('aria-pressed',String(b===on))})}
/* 캔버스: 기기 배율 반영, 보이는 것만 그리기 */
var views=[];
function view(id,draw){var c=$('#'+id),h=+c.getAttribute('height'),v={c:c,h:h,vis:true,draw:draw,live:false};c.style.height=h+'px';
 v.paint=function(dt){var w=c.clientWidth;if(!w)return;var d=window.devicePixelRatio||1;if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}var x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);draw(x,w,h,dt||0)};views.push(v);return v}
function tx(x,s,px,py,o){o=o||{};x.font=(o.b?'700 ':'400 ')+(o.s||13)+'px '+FONT;x.fillStyle=o.c||C.ink;x.textAlign=o.al||'left';x.textBaseline=o.bl||'alphabetic';x.fillText(s,px,py)}
function stamp(x,w,h,s){x.font='500 11.5px '+FONT;var k=x.measureText(s).width+14;x.fillStyle='#fdf3e1';x.fillRect(w-k-8,8,k,21);x.strokeStyle='#d9b06a';x.lineWidth=1;x.strokeRect(w-k-8,8,k,21);tx(x,s,w-15,23,{s:11.5,c:C.a,al:'right'})}
function line(x,p,c,lw,dash){x.beginPath();p.forEach(function(q,i){i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.strokeStyle=c;x.lineWidth=lw||2;x.setLineDash(dash||[]);x.stroke();x.setLineDash([])}
function dot(x,a,b,r,c){x.beginPath();x.arc(a,b,r,0,7);x.fillStyle=c;x.fill()}

/* ① 가. 가중합 */
var WS=[1.2,-.8,.9,-.6],B=.15,SET=[[1.25,.39,1.09,1.06],[1.11,-.69,-.68,-.39],[-.87,-1.09,-1.32,-.47]],X=SET[0].slice(),sub=['₁','₂','₃','₄'];
$('#wsIn').innerHTML=WS.map(function(w,i){return '<div class="ctrl" style="margin:6px 0"><label class="glabel" for="x'+i+'" style="min-width:104px">x'+sub[i]+' <span style="color:'+(w>0?C.a:C.b)+'">(중요도 '+num(w,1)+')</span></label><input type="range" id="x'+i+'" min="-2" max="2" step="0.01"><span class="val" id="xv'+i+'"></span></div>'}).join('');
function sig(z){return 1/(1+Math.exp(-z))}
function wsum(){return X.reduce(function(s,v,i){return s+v*WS[i]},B)}
var vSig=view('cvSig',function(x,w,h){var l=40,r=w-16,t=34,b=h-30,px=function(z){return l+(z+6)/12*(r-l)},py=function(y){return b-y*(b-t)};
 [0,.5,1].forEach(function(y){line(x,[[l,py(y)],[r,py(y)]],C.rule,1);tx(x,String(y),l-8,py(y)+4,{s:12,c:C.mut,al:'right'})});[-5,0,5].forEach(function(z){tx(x,num(z,0),px(z),b+18,{s:12,c:C.mut,al:'center'})});
 var p=[];for(var z=-6;z<=6;z+=.1)p.push([px(z),py(sig(z))]);line(x,p,C.m,2.5);var z0=wsum(),y0=sig(z0);line(x,[[px(z0),b],[px(z0),py(y0)],[l,py(y0)]],C.a,1.5,[4,4]);dot(x,px(z0),py(y0),6,C.a);tx(x,'출력 y',l,20,{s:13,c:C.b,b:1});tx(x,'y = '+y0.toFixed(3),r,20,{s:14,c:C.a,b:1,al:'right'})});
function wsUp(){X.forEach(function(v,i){$('#x'+i).value=v;$('#xv'+i).textContent=num(v,2)});var z=wsum();$('#wsEq').innerHTML=X.map(function(v,i){return '('+num(v,2)+' × '+num(WS[i],1)+')'}).join(' + ')+' + <i>0.15</i> = <b>'+num(z,3)+'</b> → 눌러 담으면 <b>'+sig(z).toFixed(3)+'</b>';vSig.paint()}
WS.forEach(function(_,i){$('#x'+i).addEventListener('input',function(){X[i]=+this.value;wsUp()})});$$('[data-ws]').forEach(function(b){b.onclick=function(){X=SET[+b.dataset.ws].slice();wsUp()}});

/* ① 나. 간격 */
var gap=5,TAU=20,KICK=10;
function peak(g){return KICK*Math.exp(-g/TAU)+KICK}
var vGap=view('cvGap',function(x,w,h){var l=52,r=w-18,t=46,b=h-34,T=110,px=function(s){return l+s/T*(r-l)},py=function(v){return b-(v+72)/20*(b-t)};
 tx(x,'생물 뉴런 모형의 전압 (mV)',l,24,{c:C.b,b:1});stamp(x,w,h,'설명용 모형');
 [-70,-60].forEach(function(v){line(x,[[l,py(v)],[r,py(v)]],C.rule,1);tx(x,num(v,0),l-8,py(v)+4,{s:12,c:C.mut,al:'right'})});line(x,[[l,py(-55)],[r,py(-55)]],C.r,1.5,[6,4]);tx(x,'−55',l-8,py(-55)+4,{s:12,c:C.r,al:'right',b:1});tx(x,'문턱',r,py(-55)-6,{s:12,c:C.r,al:'right'});
 var t1=10,t2=10+gap,fire=peak(gap)>=15,p=[[px(0),py(-70)],[px(t1),py(-70)]],s;for(s=t1;s<t2;s+=.5)p.push([px(s),py(-70+KICK*Math.exp(-(s-t1)/TAU))]);p.push([px(t2),py(-70+KICK*Math.exp(-gap/TAU))]);
 if(fire){p.push([px(t2),t-4],[px(t2)+2,t-4],[px(t2)+2,py(-70)],[r,py(-70)])}else for(s=t2;s<=T;s+=.5)p.push([px(s),py(-70+peak(gap)*Math.exp(-(s-t2)/TAU))]);line(x,p,fire?C.g:C.ink,2.5);
 if(fire)tx(x,'쏨!',px(t2)+9,t+8,{b:1,s:15,c:C.g});[t1,t2].forEach(function(q){x.fillStyle=C.a;x.beginPath();x.moveTo(px(q),b+4);x.lineTo(px(q)-6,b+15);x.lineTo(px(q)+6,b+15);x.fill()});tx(x,'▲ 신호가 온 때',r,b+20,{s:12,c:C.a,al:'right'})});
function gapUp(){$('#gap').value=gap;$('#gapV').textContent=gap+'ms';var p=peak(gap),f=p>=15;$('#gapBio').textContent=num(-70+p,2)+'mV · '+(f?'쏜다':'안 쏜다');$('#gapAI').textContent=sig(KICK+KICK-15).toFixed(3)+' · 늘 같다';$('#gapTxt p').innerHTML=f?'첫 신호가 다 새기 전에 두 번째가 왔다. 오른 전압이 <b>'+p.toFixed(2)+'</b>라 15를 넘는다.':'기다리는 동안 너무 많이 샜다. 오른 전압이 <b>'+p.toFixed(2)+'</b>뿐이라 15를 넘지 못한다. 인공 뉴런은 여전히 10 + 10 − 15 = 5만 본다.';vGap.paint()}
$('#gap').addEventListener('input',function(){gap=+this.value;gapUp()});$$('[data-gap]').forEach(function(b){b.onclick=function(){gap=+b.dataset.gap;gapUp()}});

/* ① 다. 계속 흘리기 */
var ri=20,tau=20,lifOn=!still,lifT=0;
function period(){return ri>15?tau*Math.log(ri/(ri-15)):Infinity}
var vLif=view('cvLif',function(x,w,h,dt){if(lifOn)lifT+=dt*40;var l=52,r=w-18,t=44,b=h-24,T=200,py=function(v){return b-(v+72)/20*(b-t)},P=period();tx(x,'막전압 (mV) · 화면 폭은 200ms',l,24,{c:C.b,b:1});stamp(x,w,h,'설명용 모형');
 line(x,[[l,py(-70)],[r,py(-70)]],C.rule,1);line(x,[[l,py(-55)],[r,py(-55)]],C.r,1.5,[6,4]);tx(x,'−55',l-8,py(-55)+4,{s:12,c:C.r,al:'right'});tx(x,'−70',l-8,py(-70)+4,{s:12,c:C.mut,al:'right'});
 var p=[];for(var i=0;i<=600;i++){var s=i/600*T+(P<1e9?lifT:0),q=P<1e9?s%P:s,v=-70+ri*(1-Math.exp(-q/tau)),xx=l+i/600*(r-l);if(p.length&&P<1e9&&q<p.q){p.push([xx,t-2]);p.push([xx,py(-70)])}p.q=q;p.push([xx,py(Math.min(v,-50))])}line(x,p,ri>15?C.g:C.ink,2.2)});vLif.live=true;
function lifUp(){$('#riV').textContent=ri+'mV';$('#tauV').textContent=tau+'ms';var P=period();$('#lifTxt p').innerHTML=ri>15?'1초에 약 <b>'+Math.round(1000/P)+'번</b> 쏜다 (간격 '+P.toFixed(1)+'ms). 세기와 τ를 하나씩 바꿔 보자. 둘 중 하나만으로는 횟수가 정해지지 않는다.':'전압이 '+num(-70+ri,0)+'mV에서 멈춘다. 새는 양과 들어오는 양이 같아져 문턱에 닿지 못하고, <b>아무리 기다려도 쏘지 않는다.</b>';vLif.paint()}
$('#ri').oninput=function(){ri=+this.value;lifUp()};$('#tau').oninput=function(){tau=+this.value;lifUp()};$('#lifPlay').onclick=function(){lifOn=!lifOn;this.textContent=lifOn?'멈춤':'움직이기'};$('#lifPlay').textContent=lifOn?'멈춤':'움직이기';

/* 3차원 장면 아래: 네 방향 반응 */
var vTune=view('cvTune',function(x,w,h){var K=['a','b','c','d'],DI=[[4,'오른쪽'],[0,'왼쪽'],[2,'위'],[6,'아래']],cc=[C.r,C.b,C.g,C.a],s=w<560;tx(x,'네 방향의 무늬에 대한 반응 (종류마다 가장 큰 값을 1로)',12,20,{s:13,b:1,c:C.b});['T4','T5'].forEach(function(t,ti){K.forEach(function(k,i){var v=EYE3D.tune[t+k],m=Math.max.apply(null,DI.map(function(d){return v[d[0]]})),cw=(w-24)/4,l=12+i*cw,y0=34+ti*88,bw=(cw-18)/4-3;tx(x,t+k,l,y0+10,{s:12.5,b:1});DI.forEach(function(d,j){var q=v[d[0]]/m*58,top=Math.abs(v[d[0]]-m)<1e-6;x.globalAlpha=top?1:.38;x.fillStyle=cc[j];x.fillRect(l+j*(bw+3),y0+76-q,bw,q);x.globalAlpha=1})})});var lx=12;DI.forEach(function(d,j){x.fillStyle=cc[j];x.fillRect(lx,h-17,11,11);tx(x,d[1],lx+15,h-7,{s:12.5});lx+=s?66:84})});
/* ② 숫자 */
var NUM=[['손으로 그린 신경망 (예)',5,C.m],['선충',302,C.r],['초파리 애벌레',3016,C.r],['눈 회로 모델 (③ 단계)',45669,C.m],['초파리 어른의 뇌',139255,C.r]],logS=false;
var vNum=view('cvNum',function(x,w,h){var small=w<520,l=small?12:176,r=w-76,rowH=(h-24)/5;NUM.forEach(function(n,i){var y=14+i*rowH,f=logS?Math.log10(n[1])/Math.log10(200000):n[1]/139255,bw=Math.max(1.5,f*(r-l));if(small){tx(x,n[0],l,y+12,{s:12.5});y+=17}else tx(x,n[0],l-12,y+rowH*.5,{s:13.5,al:'right'});var bh=small?rowH-28:rowH-22,yy=small?y:y+5;x.fillStyle=n[2];x.fillRect(l,yy,bw,bh);tx(x,n[1].toLocaleString('ko-KR')+'개',l+bw+7,yy+bh/2+5,{s:13,b:1,c:n[2]})})});
function numUp(){$('#numTxt p').innerHTML=logS?'한 눈금이 10배다. 작은 것도 보이지만, <b>막대 길이 차이가 실제 차이보다 훨씬 작아 보인다.</b> 눈금을 꼭 확인해야 하는 까닭이다.':'뉴런 5개짜리 막대는 거의 보이지 않는다. 139,255 ÷ 5 = <b>27,851배</b>다.';vNum.paint()}
$$('[data-num]').forEach(function(b){b.onclick=function(){logS=b.dataset.num==='log';press($$('[data-num]'),b);numUp()}});

/* ③ 줄무늬 통 */
var O={dir:1,on:true,play:!still,phi:0,head:0,turn:0,R:0,S:.5,mem:null,n:24,shown:0};
function lum(a){return .5+.5*Math.sin(6*a)}
function optStep(dt){var n=O.n,now=[],i;for(i=0;i<n;i++)now.push(lum(O.head+i*Math.PI*2/n-O.phi));if(!O.mem)O.mem=now.slice();
 var R=0,S=0;for(i=0;i<n;i++){var j=(i+1)%n;R+=O.mem[i]*now[j]-O.mem[j]*now[i];S+=now[i]}O.R=R/n;O.S=S/n;var k=1-Math.exp(-dt/.15);for(i=0;i<n;i++)O.mem[i]+=(now[i]-O.mem[i])*k;
 var want=O.on?O.R*520:0;O.turn+=(want-O.turn)*Math.min(1,dt*6);O.phi+=O.dir*45*Math.PI/180*dt;O.head+=O.turn*Math.PI/180*dt}
function flyTop(x,cx,cy,s,a){x.save();x.translate(cx,cy);x.rotate(a);x.scale(s,s);x.fillStyle='rgba(120,150,190,.35)';x.strokeStyle='#8296b3';x.lineWidth=1;[-1,1].forEach(function(k){x.beginPath();x.ellipse(k*9,14,7,20,k*-.35,0,7);x.fill();x.stroke()});x.strokeStyle='#3b3f4a';x.lineWidth=2;[-1,1].forEach(function(k){[-8,0,8].forEach(function(q){x.beginPath();x.moveTo(k*5,q);x.lineTo(k*16,q*1.7-3);x.lineTo(k*20,q*2.1+2);x.stroke()})});x.fillStyle='#4a4038';x.beginPath();x.ellipse(0,15,7,13,0,0,7);x.fill();x.fillStyle='#6a5a48';x.beginPath();x.ellipse(0,0,8,9,0,0,7);x.fill();x.fillStyle='#3a332c';x.beginPath();x.ellipse(0,-12,8,6,0,0,7);x.fill();x.fillStyle=C.r;[-1,1].forEach(function(k){x.beginPath();x.ellipse(k*6,-13,4,5,0,0,7);x.fill()});x.restore()}
var vOpt=view('cvOpt',function(x,w,h,dt){if(O.play&&dt)for(var q=0;q<4;q++)optStep(dt/4);var cx=w/2,cy=h/2+8,R=Math.min(w*.42,h*.42),a;
 for(var i=0;i<6;i++){a=O.phi+i*Math.PI/3-Math.PI/2;x.beginPath();x.arc(cx,cy,R,a,a+Math.PI/6);x.arc(cx,cy,R-24,a+Math.PI/6,a,true);x.closePath();x.fillStyle='#2b3440';x.fill()}
 x.strokeStyle=C.rule;x.lineWidth=1;[R,R-24].forEach(function(k){x.beginPath();x.arc(cx,cy,k,0,7);x.stroke()});
 line(x,[[cx,cy],[cx+Math.sin(O.head)*(R-34),cy-Math.cos(O.head)*(R-34)]],C.g,2,[5,5]);flyTop(x,cx,cy,Math.min(2.3,R/62),O.head);
 tx(x,'위에서 본 모습',14,24,{c:C.b,b:1});stamp(x,w,h,'설명용 모형');tx(x,'초록 점선: 머리 방향',14,h-12,{s:12,c:C.g});
 O.shown-=dt;if(O.shown<=0||!dt){O.shown=.15;optRead()}});vOpt.live=true;
function optRead(){$('#optR').textContent=(O.R>0.004?'+':'')+num(Math.abs(O.R)<.004?0:O.R,2);$('#optS').textContent=O.S.toFixed(2);$('#optT').textContent=(Math.abs(O.turn)<.6?'0':(O.turn>0?'오른쪽 ':'왼쪽 ')+Math.abs(O.turn).toFixed(0))+'°'}
function optUp(){$('#optTxt p').innerHTML=!O.on?'움직임 보는 세포를 껐다. 무늬가 돌아도 <b>몸은 돌지 않는다.</b> 실제 실험에서 T4·T5를 멈췄을 때와 같은 방향의 결과다.':O.dir===0?'무늬가 멈추면 비교한 값이 0이 되고, 몸도 멈춘다.':'무늬가 '+(O.dir>0?'오른쪽':'왼쪽')+'으로 돌자 비교한 값이 <b>'+(O.dir>0?'+':'−')+'</b>가 되고 몸이 따라 돈다. 지금 밝기만 더한 값은 어느 쪽이든 0.50 그대로다.'}
$$('[data-dir]').forEach(function(b){b.onclick=function(){O.dir=+b.dataset.dir;press($$('[data-dir]'),b);optUp();if(!O.play)settle()}});$('#t45').onclick=function(){O.on=!O.on;this.setAttribute('aria-pressed',String(O.on));this.textContent=O.on?'켜짐':'꺼짐';optUp();if(!O.play)settle()};
function settle(){for(var i=0;i<240;i++)optStep(1/120);vOpt.paint()}
$('#optPlay').textContent=O.play?'멈춤':'움직이기';$('#optPlay').onclick=function(){O.play=!O.play;this.textContent=O.play?'멈춤':'움직이기'};
$('#aiBtn').onclick=function(){var a=$('#aiAns');a.hidden=!a.hidden;this.setAttribute('aria-expanded',String(!a.hidden));this.textContent=a.hidden?'확인할 점 보기':'다시 닫기'};

/* ④ 장난감 학습 */
function wrongWire(T,seed){var W=makeToy(seed+5000,T.NI,T.NH,T.NO,3);return {C:W.C,D:W.D,NI:T.NI,NH:T.NH,NO:T.NO}}
function toySetup(seed){var T=makeToy(seed,10,8,2,3);return{T:T,tr:data(T,200,100+seed),te:data(T,400,200+seed),st:[Student(T,true,300+seed),Student(T,false,300+seed),Student(wrongWire(T,seed),false,300+seed)],rs:[rng(9),rng(9),rng(9)],n:0}}
/* 엉뚱한 배선도 순서에 뜻이 없으므로 '전부 배우기'와 같이 가장 비슷한 짝으로 후하게 채점한다 */
function grade(S,te,best){var e=evalS(S,te);if(!best||S.free)return e;var M=unpack(S),H=te.X.map(function(x){return fwd(M.W,M.b,M.V,M.c,x).h}),t=[],h,j;for(h=0;h<8;h++){var a=te.H.map(function(r){return r[h]}),m=-1;for(j=0;j<8;j++)m=Math.max(m,corr(a,H.map(function(r){return r[j]})));t.push(m)}e.cs=t;e.mean=t.reduce(function(p,q){return p+q},0)/8;return e}
var toy=toySetup(1),toySeed=1,STEPS=3000,busy=false,res=null;
function toyEval(){res=toy.st.map(function(S,i){return grade(S,toy.te,i===2)});return res}
var vToy=view('cvToy',function(x,w,h){var cols=[['진짜 회로',C.r],['전부 배우기',C.m],['배선은 고정',C.g],['엉뚱한 배선',C.mut]],cw=(w-20)/4,K=40;stamp(x,w,h-0,'예시값');
 var X0=toy.te.X.slice(0,K),Hs=[toy.te.H.slice(0,K)];toy.st.forEach(function(S,si){var M=unpack(S),H=X0.map(function(q){return fwd(M.W,M.b,M.V,M.c,q).h});if(si!==1){var all=toy.te.X.map(function(q){return fwd(M.W,M.b,M.V,M.c,q).h}),map=[];for(var a=0;a<8;a++){var t=toy.te.H.map(function(r){return r[a]}),b=-2,bj=0;for(var j=0;j<8;j++){var c=corr(t,all.map(function(r){return r[j]}));if(c>b){b=c;bj=j}}map.push(bj)}H=H.map(function(r){return map.map(function(j){return r[j]})})}Hs.push(H)});
 cols.forEach(function(c,i){var l=12+i*cw,ww=cw-16;tx(x,c[0],l,48,{b:1,s:14,c:c[1]});for(var u=0;u<8;u++){var y=62+u*31,v=Hs[i].map(function(r){return r[u]}),mx=Math.max.apply(null,v)||1;x.fillStyle='#f6f8fa';x.fillRect(l,y,ww,26);line(x,v.map(function(q,k){return[l+k/(K-1)*ww,y+24-q/mx*21]}),c[1],1.5)}});tx(x,'숨은 뉴런 8개의 반응. 가로줄 하나가 뉴런 하나, 왼쪽부터 입력 40개',12,24,{s:13,c:C.b})});
function f2(v){return Math.abs(v)<.005?'0.00':num(v,2)}
function toyTable(){var r=res;[0,1,2].forEach(function(i){$('[data-c="'+i+'a"]').textContent=r?f2(r[i].r2):'—';$('[data-c="'+i+'b"]').innerHTML=r?'<b>'+f2(r[i].mean)+'</b>':'—'})}
function toyReset(s){toySeed=s;toy=toySetup(s);res=null;toyTable();$('#toyN').textContent='';$('#toyTxt p').textContent='학습 시작을 누르면 이 자리에서 실제로 계산한다.';vToy.paint()}
$$('[data-toy]').forEach(function(b){b.onclick=function(){if(busy)return;press($$('[data-toy]'),b);toyReset(+b.dataset.toy)}});
$('#toyRun').onclick=function(){if(busy)return;if(toy.n>=STEPS)toyReset(toySeed);busy=true;var btn=this;btn.disabled=true;(function go(){for(var k=0;k<100;k++)toy.st.forEach(function(S,i){step(S,toy.tr,.01,32,toy.rs[i])});toy.n+=100;$('#toyN').textContent='연습 '+toy.n.toLocaleString('ko-KR')+' / 3,000번';if(toy.n%300===0){toyEval();toyTable();vToy.paint()}if(toy.n<STEPS)return setTimeout(go,still?0:30);busy=false;btn.disabled=false;btn.textContent='다시 학습';toyEval();toyTable();vToy.paint();$('#toyTxt p').innerHTML='전부 배운 모델은 답 <b>'+f2(res[0].r2)+'</b>, 속 <b>'+f2(res[0].mean)+'</b>. 배선을 고정한 모델은 답 <b>'+f2(res[1].r2)+'</b>, 속 <b>'+f2(res[1].mean)+'</b>. 엉뚱한 배선은 답 <b>'+f2(res[2].r2)+'</b>, 속 <b>'+f2(res[2].mean)+'</b>으로 답부터 무너졌다.'})()};

/* ⑤ 가. 신호의 길 */
var way='all',wayT=0;
var vWay=view('cvWay',function(x,w,h,dt){if(!still)wayT+=dt;var ys=[74,164,244],L=150,Rr=w*.56,box=function(a,b,ww,s,n,c,on){x.globalAlpha=on?1:.28;x.fillStyle='#fff';x.strokeStyle=c;x.lineWidth=2;x.beginPath();x.rect(a-ww/2,b-22,ww,44);x.fill();x.stroke();tx(x,s,a,b-3,{b:1,s:13,al:'center',c:c});tx(x,n,a,b+14,{s:12,al:'center',c:C.mut});x.globalAlpha=1};
 var a=86,m=w*.28,c=w*.47,A=way==='all';function path(p,col,on){x.globalAlpha=on?1:.15;line(x,p,col,2.5);if(on){var len=0,seg=[];for(var i=1;i<p.length;i++){var d=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);seg.push(d);len+=d}for(var k=0;k<3;k++){var s=((wayT*.35+k/3)%1)*len,j=0;while(j<seg.length-1&&s>seg[j]){s-=seg[j];j++}var f=s/seg[j];dot(x,p[j][0]+(p[j+1][0]-p[j][0])*f,p[j][1]+(p[j+1][1]-p[j][1])*f,5,col)}}x.globalAlpha=1}
 path([[m,78],[a,150],[m,222]],C.g,A||way==='mid');path([[m+14,78],[m+14,222]],C.r,A||way==='direct');path([[c,222],[c,26],[66,26]],C.b,A||way==='up');tx(x,'몸의 상태',c,242,{s:12.5,b:1,al:'center',c:C.b});
 box(m,60,132,'내려가는 세포','1,328개',C.r,true);box(a,150,128,'중간 세포','13,066개',C.g,A||way!=='direct');box(m,236,132,'근육 움직이는 세포','733개',C.m,A||way!=='up');tx(x,'올라가는 세포 1,862개',c+8,120,{s:12.5,c:C.b});tx(x,'뇌 쪽',14,31,{s:13,b:1,c:C.b});tx(x,'몸통 쪽',14,h-14,{s:13,b:1,c:C.b});
 var gx=w*.66,gs=Math.min(22,(w-gx-14)/10);tx(x,'근육 세포가 받는 입력 100몫',gx-4,46,{s:13,b:1,c:C.b});for(var i=0;i<100;i++){var d=i<7,on=A||way==='up'||(way==='direct'?d:!d);x.globalAlpha=on&&way!=='up'?1:.2;dot(x,gx+(i%10)*gs+5,66+Math.floor(i/10)*18,5.5,d?C.r:'#9fb0a6')}x.globalAlpha=1;tx(x,'뇌에서 곧바로 7',gx,258,{s:13,b:1,c:C.r});tx(x,'그 밖의 길 93',gx+112,258,{s:13,c:C.mut})});vWay.live=true;
var WT={all:'내려가는 세포 1,328개가 중간 세포 13,066개를 거쳐 근육 세포 733개에 닿는다. 수컷 한 마리의 몸통 신경 다발에서 센 값이다.',direct:'근육 세포 무리가 받는 입력 100몫 가운데 뇌에서 <b>곧바로</b> 오는 것은 평균 <b>7</b>몫이다.',mid:'나머지 93몫은 중간 세포나 감각 세포처럼 다른 곳에서 온다. 여기서 다리의 순서와 세기가 맞춰진다.',up:'몸의 상태는 올라가는 세포 1,862개를 통해 다시 뇌로 간다. 한 방향 그림에는 없는 길이다.'};
function wayUp(){$('#wayTxt p').innerHTML=WT[way];vWay.paint()}$$('[data-way]').forEach(function(b){b.onclick=function(){way=b.dataset.way;press($$('[data-way]'),b);wayUp()}});
/* ⑤ 나. 걷기 */
var act='rest',lev=.22,wt=0,pts=(function(){var r=rng(7),p=[];while(p.length<330){var a=r()*2-1,b=r()*2-1,ok=(a*a/.30+b*b/.62<1)||(Math.pow(Math.abs(a)-.74,2)/.055+b*b/.42<1);if(ok)p.push([a,b,r()])}return p})();
function blob(x,cx,cy,sx,sy,f,col){pts.forEach(function(p){var k=f(p);dot(x,cx+p[0]*sx,cy+p[1]*sy,2.6,'#dbe1e8');if(k>0){x.globalAlpha=Math.min(1,k);dot(x,cx+p[0]*sx,cy+p[1]*sy,3.1,col);x.globalAlpha=1}})}
var vWalk=view('cvWalk',function(x,w,h,dt){if(!still)wt+=dt;var goal=act==='walk'?.85:.22;lev=(dt&&!still)?lev+(goal-lev)*Math.min(1,dt*3):goal;var s=w<560,cw=w/2,sx=Math.min(cw*.43,170),cy=h*.47;tx(x,'살아 있는 초파리의 뇌',cw/2,48,{b:1,al:'center',c:C.r});tx(x,'눈 회로 모델',cw*1.5,48,{b:1,al:'center',c:C.m});stamp(x,w,h,'도식 · 방향만 표현');
 blob(x,cw/2,cy,sx,70,function(p){return p[2]<lev?.55+.45*Math.sin(wt*3+p[2]*40):0},C.g);blob(x,cw*1.5,cy,sx,70,function(p){return Math.abs(p[0])>.5&&p[2]<.45?.55+.45*Math.sin(wt*3+p[2]*40):0},C.m);
 line(x,[[cw,62],[cw,h-16]],C.rule,1);x.save();var bx=cw/2+(act==='walk'&&!still?Math.sin(wt*1.2)*50:0);flyTop(x,bx,h-38,.85,act==='walk'?(Math.cos(wt*1.2)>0||still?1.57:-1.57):act==='groom'&&!still?Math.sin(wt*9)*.08:0);x.restore();tx(x,s?'입력: 영상만':'입력은 영상뿐. 걷는지 알 길이 없다',cw*1.5,h-32,{s:13,al:'center',c:C.mut})});vWalk.live=true;
var KT={rest:'가만히 있을 때의 모습이다. 모델에게도 같은 영상을 보여 주고 있다.',groom:'몸을 손질한다. 다리를 분주히 움직이지만 뇌 전체의 활동은 <b>오르지 않았다.</b> 움직임이라고 다 같지 않다.',walk:'걷기 시작하자 뇌 <b>전체</b>의 활동이 올라간다. 모델은 영상이 그대로이므로 <b>아무것도 바뀌지 않는다.</b>'};
function walkUp(){$('#walkTxt p').innerHTML=KT[act];vWalk.paint()}$$('[data-walk]').forEach(function(b){b.onclick=function(){act=b.dataset.walk;press($$('[data-walk]'),b);walkUp()}});

/* 대결 */
var bet=null;$$('[data-bet]').forEach(function(b){b.onclick=function(){bet=b.dataset.bet;press($$('[data-bet]'),b)}});
function face(box,who,mood){var i=$('img',box);i.src=SPRITE[who+'_'+mood+'_192'];i.dataset.mood=mood}
$('#dRun').onclick=function(){var btn=this;btn.disabled=true;btn.textContent='계산하는 중…';setTimeout(function(){var A=[0,0],Q=[0,0],s;for(s=11;s<16;s++){var t=toySetup(s);[0,1].forEach(function(i){for(var k=0;k<STEPS;k++)step(t.st[i],t.tr,.01,32,t.rs[i]);var e=grade(t.st[i],t.te);A[i]+=e.mean/5;Q[i]+=e.r2/5})}
 var win=Math.abs(A[1]-A[0])<.01?'draw':A[1]>A[0]?'fly':'robo';function bar(n,v,c){return '<div class="bar"><span>'+n+'</span><div class="tr"><i style="width:'+Math.max(0,v*100)+'%;background:'+c+'"></i></div><b>'+f2(v)+'</b></div>'}
 $('#dOut').innerHTML='<div class="bars"><b>속의 닮음 (판정 기준)</b>'+bar('초파리 · 배선 고정',A[1],'var(--c-fly)')+bar('주판봇 · 전부 배우기',A[0],'var(--c-robo)')+'<b>답 맞히기 (참고)</b>'+bar('초파리 · 배선 고정',Q[1],'var(--c-fly)')+bar('주판봇 · 전부 배우기',Q[0],'var(--c-robo)')+'</div>'+say('asst','report','회로 다섯 개의 평균이에요. 속의 닮음은 초파리 쪽 '+f2(A[1])+', 주판봇 쪽 '+f2(A[0])+'이고, 답 맞히기는 '+f2(Q[1])+'과 '+f2(Q[0])+'이에요.')+say('doc','judge',win==='fly'?'답이 같다고 속까지 같지는 않다. 초파리 승.':win==='robo'?'이번 회로에서는 전부 배운 쪽이 더 닮았다. 주판봇 승.':'이번 판은 나눠 갖는다.')+(bet?'<p class="glabel">내 예상: '+(bet==='fly'?'초파리':'주판봇')+(win==='draw'?'. 무승부였다.':bet===win?'. 맞혔다.':'. 이번에는 빗나갔다.')+'</p>':'')+'<p class="lim">이 판정은 배선이 완벽하게 맞는 장난감 회로에서만 그렇다. 배선을 잘못 쟀다면 ④ 단계의 마지막 줄처럼 결과가 뒤집힌다.</p>';
 $('#dOut').hidden=false;$('#dClose').hidden=false;btn.disabled=false;btn.textContent='결과 보기';face($('#dF'),'fly',win==='robo'?'type':'arms');face($('#dR'),'robo',win==='fly'?'wow':'happy');crowd(win)},30)};
function crowd(r){var M={wait:{sia:'smile',moa:'smile',x1:'e13',x2:'e13',x3:'e13'},fly:{sia:'proud',moa:'shock',x1:'e01',x2:'e24',x3:'e04'},robo:{sia:'shock',moa:'cheer',x1:'e24',x2:'e01',x3:'e04'},draw:{sia:'smile',moa:'smile',x1:'e09',x2:'e09',x3:'e01'}}[r];$$('#aud img').forEach(function(i){var w=i.dataset.who;i.dataset.mood=M[w];i.src=SPRITE[w+'_'+M[w]+'_96']})}
$('#dClose').onclick=function(){$('#dOut').hidden=true;this.hidden=true;bet=null;press($$('[data-bet]'),null);face($('#dF'),'fly','point');face($('#dR'),'robo','coin');crowd('wait')};
var NM={doc:'박사',asst:'조수 하루'};function say(w,m,t){return '<div class="say" data-who="'+w+'"><img data-who="'+w+'" data-mood="'+m+'" alt="" aria-hidden="true" width="64" height="64" src="'+SPRITE[w+'_'+m+'_96']+'"><div><b class="name">'+NM[w]+'</b><p>'+t+'</p></div></div>'}

/* 퀴즈 */
var QZ={lv1:[['신호 하나가 전압을 10mV 올리고, 쏘려면 15mV가 필요하다. 두 신호의 간격을 5ms에서 40ms로 벌리면?',['합이 20이므로 그대로 쏜다','첫 신호가 새어 나가 쏘지 못한다','더 세게 쏜다'],1,'40ms 뒤에는 첫 신호가 1.4만 남아 11.4가 된다. 15에 못 미친다.','첫 신호가 기다리는 동안 얼마나 남는지 보자.'],['입력 2와 1, 중요도 0.5와 −1, 늘 더하는 값 0.2. 모두 더한 z는?',['0.2','1.7','2.2'],0,'2 × 0.5 = 1, 1 × (−1) = −1, 여기에 0.2를 더하면 0.2다.','곱한 다음 부호를 지키며 더한다.']],
lv2:[['연결 지도만으로 알 수 없는 것은?',['누가 누구와 이어졌는지','시냅스가 몇 개인지','시냅스 하나가 얼마나 세게 전하는지'],2,'지도는 구조를 보여 준다. 세기와 빠르기는 따로 알아내야 한다.','도로 지도와 교통량을 떠올려 보자.'],['시냅스 5,450만 개를 뉴런 139,255개로 나누면 세포 하나에 평균 몇 개쯤일까?',['약 40개','약 390개','약 3,900개'],1,'54,500,000 ÷ 139,255 ≈ 391이다.','14만에 400을 곱하면 5,600만이다.']],
lv3:[['지금 밝기만 더하는 뉴런이 무늬의 방향을 모르는 까닭은?',['빛이 약해서','왼쪽으로 돌든 오른쪽으로 돌든 더한 값이 같아서','뉴런이 너무 많아서'],1,'방향은 무엇이 먼저였는지에 달려 있는데, 지금 값만 더하면 그 순서가 사라진다.','분홍색 숫자가 방향을 바꿀 때 어떻게 되었나?'],['모델이 26편의 실험과 맞는 예측을 냈다. 알맞은 해석은?',['초파리의 작동 원리가 증명되었다','모델이 초파리 뇌 전체를 재현했다','연결과 과제로 세포의 반응을 꽤 잘 좁힐 수 있었다'],2,'맞는 예측을 냈다는 것과 실제로 꼭 그렇게 한다는 것은 다르다. 범위도 눈 쪽 회로다.','AI 판단 코너의 세 가지를 떠올려 보자.']],
lv4:[['배선도에 학습을 더한 모델에서 학습으로 정하는 것은?',['누가 누구와 이어지는가','시냅스의 개수','시냅스 하나의 힘'],2,'연결과 개수는 재어 고정하고, 하나의 힘과 세포의 성질을 배운다.','표에서 “바꾸지 않는다”고 한 것을 빼 보자.'],['입력 2개와 뉴런 3개를 빠짐없이 이으면 연결은 몇 개일까?',['5개','6개','9개'],1,'입력마다 뉴런 3개로 가므로 2 × 3 = 6개다.','입력 하나에서 나가는 선을 먼저 세어 보자.']],
lv5:[['근육 세포가 받는 입력 가운데 뇌에서 곧바로 오는 몫은 무리별 평균 몇 %인가?',['7%','50%','93%'],0,'나머지는 중간 세포나 감각 세포 등에서 온다. 무리에 따라 20%를 넘는 곳도 있다.','100개의 점 가운데 빨간 점을 세어 보자.'],['같은 영상을 보여 주었는데 살아 있는 초파리의 뇌 활동만 달라졌다. 먼저 확인할 것은?',['초파리가 걷고 있었는지','모델의 뉴런 수','화면의 색'],0,'걷는 동안에는 뇌 전체의 활동이 올라간다. 무엇을 하고 있었는지 함께 적어야 공정한 비교가 된다.','모델에는 없고 초파리에게만 있는 것은?']]};
var tot=0,done=0;$$('[data-quiz]').forEach(function(el){el.innerHTML='<h3>확인 퀴즈</h3>';QZ[el.dataset.quiz].forEach(function(q){tot++;var d=document.createElement('div');d.className='qi';d.innerHTML='<p>'+q[0]+'</p><div class="opts">'+q[1].map(function(o,i){return '<button class="bt" data-i="'+i+'">'+o+'</button>'}).join('')+'</div><p class="fb" aria-live="polite"></p>';$$('button',d).forEach(function(b){b.onclick=function(){if(+b.dataset.i===q[2]){b.classList.add('ok');$$('button',d).forEach(function(k){k.disabled=true});$('.fb',d).innerHTML='<b style="color:var(--gfp)">맞아요.</b> '+q[3];done++;$('#stQ').textContent=done}else{b.classList.add('no');$('.fb',d).innerHTML='<b style="color:var(--eye)">다시 볼까요?</b> '+q[4]}}});el.appendChild(d)})});$('#stN').textContent=tot;

/* 용어 */
var GL=__GLOSS__,tip=$('#tip'),cur=null;function hide(){tip.style.display='none';cur=null}
function show(b){var g=GL[b.dataset.t];if(!g)return;cur=b;tip.innerHTML='<b>'+b.dataset.t+'</b>'+g;tip.style.display='block';var r=b.getBoundingClientRect(),w=tip.offsetWidth;tip.style.left=Math.max(12,Math.min(r.left,document.documentElement.clientWidth-w-12))+window.scrollX+'px';tip.style.top=r.bottom+window.scrollY+8+'px'}
$$('.jt').forEach(function(b){b.onclick=function(e){e.stopPropagation();cur===b?hide():show(b)};b.onmouseenter=function(){show(b)};b.onmouseleave=hide});document.addEventListener('click',hide);document.addEventListener('keydown',function(e){if(e.key==='Escape')hide()});
/* 진행 */
function prog(){var d=document.documentElement,p=Math.min(1,window.scrollY/Math.max(1,d.scrollHeight-innerHeight));$('#prog').style.width=p*100+'%';$('#stR').textContent=Math.round(p*100)}addEventListener('scroll',prog,{passive:true});
/* 시작 */
function all(){views.forEach(function(v){v.paint(0)})}wsUp();gapUp();lifUp();numUp();optUp();toyTable();wayUp();walkUp();if(still){settle()}all();prog();var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(all,80)});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(all);
if('IntersectionObserver'in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){views.forEach(function(v){if(v.c===e.target)v.vis=e.isIntersecting})})});views.forEach(function(v){io.observe(v.c)})}
var last=0;if(!still)requestAnimationFrame(function loop(t){var dt=Math.min(.05,(t-last)/1000);last=t;views.forEach(function(v){if(v.live&&v.vis)v.paint(dt)});requestAnimationFrame(loop)});
window.__test={toySetup:toySetup,grade:grade,step:step,O:O,optStep:optStep,peak:peak};
})();
