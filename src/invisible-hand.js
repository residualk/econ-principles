/* 보기 1·2: 강의안의 중고시장. 구매자 가~사의 유보가격 70~10, 판매자 A~G의 유보가격 10~70(만원). 한 사람이 한 대씩 거래하고, 가격이 유보가격과 같아도 거래한다.
   보기 1은 가격 p에서 스스로 거래하는 경우, 보기 2는 거래량 n을 정해 놓은 경우이다. d는 구매자 유보가격의 변화, ord는 사람이 남을 때 거래하는 순서이다.
   보기 3: 강의안의 두 공장. 한계비용(만원)은 오래된 공장 7 + 0.75q², 새 공장 7 − 2.4q + 0.6q², 고정비용은 4억원과 15억원, q는 만 개이다.
   가격 10만원에서 2만 개와 5만 개, 오래된 공장의 최저 평균총비용 10만원, 새 공장의 평균총비용 9만원이 강의안과 같다. */
const cCS='#1f619c',cPS='#a5480f',cPR='#7d5600',cDW='#40338a',cATC='#087d80';
const BN=[...'가나다라마바사'],SN=[...'ABCDEFG'],SV=SN.map((_,i)=>10+10*i),bv=d=>BN.map((_,i)=>Math.max(0,70-10*i+d));
const sum=a=>a.reduce((x,y)=>x+y,0),mn=v=>nf(v,Math.abs(v%1)>.04?1:0)+'만원';
/* 거래의 잉여가 0보다 큰 쌍은 q0개, 0 이상인 쌍은 q1개이다. 균형가격은 40 + d ÷ 2이다 */
const ideal=d=>{const B=bv(d),g=B.map((v,i)=>v-SV[i]);return{B,g,q0:g.filter(x=>x>1e-6).length,q1:g.filter(x=>x>-1e-6).length,ws:sum(g.filter(x=>x>0)),pe:40+d/2};};
const deal=(B,p,buy,sell)=>{const cs=sum(buy.map(i=>B[i]-p)),ps=sum(sell.map(i=>p-SV[i]));return{p,buy,sell,q:buy.length,cs,ps,w:cs+ps};};
function market(p,d,ord='fwd'){const I=ideal(d),{B}=I,D=B.filter(v=>v>=p-1e-6).length,Su=SV.filter(v=>v<=p+1e-6).length,q=Math.min(D,Su),pick=n=>Array.from({length:q},(_,i)=>ord==='rev'?n-1-i:i),r=deal(B,p,pick(D),pick(Su));
  /* 사중손실의 자리: 가장 큰 잉여를 만드는 사람(앞의 q0명) 가운데 거래하지 못한 사람의 칸이다. 대신 거래한 사람과의 유보가격 차이, 또는 함께 거래하지 못한 상대와의 유보가격 차이를 칠한다.
     사람이 남는 쪽의 칸에 그리므로 다른 음영과 겹치지 않는다. 항목은 [칸, 아래, 위, 종류, 구매자, 판매자]이다 */
  const E=[...Array(I.q0).keys()],mb=E.filter(i=>!r.buy.includes(i)),ms=E.filter(i=>!r.sell.includes(i)),up=(a,b)=>a-b,xb=r.buy.filter(i=>i>=I.q0).sort(up),xs=r.sell.filter(i=>i>=I.q0).sort(up),long=D>=Su,lost=[];
  const own=long?mb:ms,rep=long?xb:xs,oth=long?ms:mb,val=long?B:SV;own.forEach((i,k)=>{const j=rep[k],o=oth[k-rep.length];
    if(j!=null)lost.push([i,Math.min(val[i],val[j]),Math.max(val[i],val[j]),long?'b':'s',i,i]);else lost.push(long?[i,SV[o],B[i],'q',i,o]:[i,SV[i],B[o],'q',o,i]);});
  return{...I,...r,D,Su,lost,dwl:I.ws-r.w,st:D>Su?'초과수요':D<Su?'초과공급':'균형'};}
function forced(n,d){const I=ideal(d),k=Array.from({length:n},(_,i)=>i),r=deal(I.B,I.pe,k,k),lost=[];
  for(let i=n;i<I.q0;i++)lost.push([i,SV[i],I.B[i],'q',i,i]);for(let i=I.q1;i<n;i++)lost.push([i,I.B[i],SV[i],'x',i,i]);
  return{...I,...r,D:I.q1,Su:I.q1,lost,dwl:I.ws-r.w,st:n<I.q0?'적다':n>I.q1?'많다':'알맞다'};}
const pair=z=>`‘${BN[z[4]]}’와 ‘${SN[z[5]]}’`;
/* 두 공장: 0은 오래된 공장, 1은 새 공장 */
const FC=[{n:'오래된 공장',F:4,mc:q=>7+.75*q*q,vc:q=>7*q+.25*q**3},{n:'새 공장',F:15,mc:q=>7-2.4*q+.6*q*q,vc:q=>7*q-1.2*q*q+.2*q**3}];
const tc=(k,q)=>FC[k].F+FC[k].vc(q),atc=(k,q)=>tc(k,q)/q,sup=[p=>p<=7?0:Math.sqrt((p-7)/.75),p=>p<5.2?0:2+Math.sqrt((p-4.6)/.6)],CAP=5;
const price=Q=>bisect(p=>sup[0](p)+sup[1](p)-Q,5.2,30),fit=(Q,x)=>Math.max(Q-CAP,Math.min(Q,x));
function plants(Q,x){const P=price(Q),m=[sup[0](P),Q-sup[0](P)],n=fit(Q,x),q=[Q-n,n],of=a=>({q:a,mc:a.map((z,k)=>FC[k].mc(z)),tc:tc(0,a[0])+tc(1,a[1]),pi:a.map((z,k)=>P*z-tc(k,z))}),b=of(q),z=of(m);return{Q,P,m,...b,best:z,over:b.tc-z.tc};}
/* 정한 배분이 시장의 배분과 0.3만 개 안으로 가까우면 시장의 배분으로 본다 */
const near=(Q,x)=>{const m=plants(Q,x).m[1];return Math.abs(fit(Q,x)-m)<.3?m:fit(Q,x);};
const hm=v=>nf(v,2).replace(/\.?0+$/,''),qy=v=>hm(v)+'만 개',eok=v=>nf(v,1).replace('.0','')+'억원',p1=v=>nf(v,1).replace('.0','')+'만원';
const LESSON={
 base:{view:1,p:40,d:0,ord:'fwd',n:4,Q:7,xn:5},first:v=>v===1?{p:25}:v===2?{n:2}:{Q:6,xn:3},
 snap(o){if(S.view!==3)return;o.xn=App.mode==='own'?fit(o.Q,o.xn):near(o.Q,o.xn);},target:(T,v)=>v===3?{...T,xn:near(T.Q,T.xn)}:T,
 lot(T){if(S.view===1)T.ord=Math.random()<.5?'fwd':'rev';},
 sliders:[{view:1,k:'p',t:'시장가격',h:'모두가 이 가격에 거래한다.',u:'만원',c:cPR,min:10,max:70,step:5,lo:'10',hi:'70'},
  {view:1,k:'d',t:'구매자 유보가격의 변화',h:'일곱 명의 유보가격이 모두 변하는 폭이다.',u:'만원',c:cCS,min:-20,max:20,step:20,lo:'−20',hi:'+20'},
  {view:2,k:'n',t:'거래량',h:'유보가격 순서대로 짝을 지어 거래한다.',u:'대',c:cPR,min:0,max:6,step:1,lo:'0',hi:'6'},
  {view:2,k:'d',t:'구매자 유보가격의 변화',h:'일곱 명의 유보가격이 모두 변하는 폭이다.',u:'만원',c:cCS,min:-20,max:20,step:20,lo:'−20',hi:'+20'},
  {view:3,k:'Q',t:'두 공장의 총생산량',h:'시장에서 필요한 생산량이다.',u:'만 개',c:cPR,min:4,max:8,step:1,lo:'4',hi:'8'},
  {view:3,k:'xn',t:'새 공장의 생산량',h:'나머지는 오래된 공장이 5만 개까지 만든다.',u:'만 개',c:cPS,min:0,max:8,step:.5,dg:2,lo:'0',hi:'8'}],
 events:[['40만원 (강의)',{view:1,p:40,d:0,ord:'fwd'}],['20만원보다 비싸게 못 팔게 함',{view:1,p:20,d:0,ord:'fwd'}],['20만원, 거꾸로 거래',{view:1,p:20,d:0,ord:'rev'}],['60만원보다 싸게 못 팔게 함',{view:1,p:60,d:0,ord:'fwd'}],['30만원',{view:1,p:30,d:0,ord:'fwd'}],['30만원, 거꾸로 거래',{view:1,p:30,d:0,ord:'rev'}],['인기가 올랐는데 40만원 그대로',{view:1,p:40,d:20,ord:'fwd'}],['인기가 떨어졌는데 40만원 그대로',{view:1,p:40,d:-20,ord:'fwd'}],
  ['4대 (강의)',{view:2,n:4,d:0}],['5대째를 억지로 (강의)',{view:2,n:5,d:0}],['2대만 거래',{view:2,n:2,d:0}],['거래 금지',{view:2,n:0,d:0}],['6대까지 거래',{view:2,n:6,d:0}],['인기가 오른 뒤 4대',{view:2,n:4,d:20}],
  ['시장의 배분 (강의)',{view:3,Q:7,xn:5}],['새 공장이 모두 생산 (강의)',{view:3,Q:7,xn:7}],['절반씩 생산',{view:3,Q:7,xn:3.5}],['오래된 공장이 더 많이',{view:3,Q:7,xn:2}],['총생산량 4만 개',{view:3,Q:4,xn:4}],['총생산량 8만 개, 새 공장 5만 개',{view:3,Q:8,xn:5}]],
 get free(){return '<h2 style="margin:12px 0 0">사례 고르기</h2><div class="evs">'+this.events.map((e,i)=>e[1].view===S.view?`<button data-ev="${i}">${e[0]}</button>`:'').join('')+'</div>';},
 cond(T,v){const d=T.d?`, 구매자 유보가격 ${T.d>0?'+':'−'}${Math.abs(T.d)}만원`:'';return v===1?`가격 ${mn(T.p)}, ${T.ord==='rev'?'거꾸로':'유보가격 순서대로'} 거래${d}`:v===2?`거래량 ${T.n}대${d}`:`총생산량 ${T.Q}만 개, 새 공장 ${hm(T.xn)}만 개`;},
 ownText:v=>v===1?'같은 유보가격에서 균형일 때와 비교한다.':v===2?'같은 유보가격에서 균형일 때와 비교한다. 가격은 균형가격이다.':'같은 총생산량을 시장이 배분할 때와 비교한다.',
 own(T,v){const F=(o,f)=>Object.fromEntries(o.map(k=>[k,f])),U=['up','eq','dn'];
  if(v===1){const b=market(T.p,T.d,T.ord),e=market(b.pe,T.d),n=mn(T.p),o=['초과수요','균형','초과공급'],f1=`${n}에 사려는 사람은 ${b.D}명, 팔려는 사람은 ${b.Su}명이다. 균형가격은 ${mn(b.pe)}이다.`,
    f2=b.D===b.Su?`사려는 사람과 팔려는 사람이 ${b.D}명으로 같아 모두 거래한다.`:`거래량은 적은 쪽이 정한다. ${b.D}명과 ${b.Su}명 가운데 적은 ${b.q}명만 거래하고, 균형에서는 ${e.q}대가 거래된다.`;
   const miss=b.lost.filter(z=>z[3]==='q').map(pair),sw=b.lost.some(z=>z[3]!=='q');
   const f3=b.dwl<.5?(b.q<e.q?`사라진 ‘${BN[e.q-1]}’와 ‘${SN[e.q-1]}’의 거래는 두 유보가격이 같아 잉여가 0이다. 잉여가 생기는 거래는 모두 이루어진다.`:'잉여가 생기는 거래가 모두 이루어진다.')
     :[miss.length?`잉여가 생기는 ${miss.join(', ')}의 거래가 사라진다.`:'',sw?(b.st==='초과수요'?'유보가격이 높은 구매자가 사지 못하고 낮은 구매자가 산다.':'유보가격이 낮은 판매자가 팔지 못하고 높은 판매자가 판다.'):''].filter(Boolean).join(' ')+` 사회적 잉여는 ${mn(b.ws)}에서 ${mn(b.w)}이 된다.`;
   return[{n:'시장의 상태',q:'시장의 상태는?',o,a:b.st,fb:F(o,f1)},{n:'거래량',q:'거래량은 균형보다?',a:mark(e.q,b.q,0),fb:F(U,f2)},{n:'사회적 잉여',q:'사회적 잉여는 균형보다?',a:mark(b.ws,b.w,0),fb:F(U,f3)}];}
  if(v===2){const b=forced(T.n,T.d),o=['너무 적다','알맞다','너무 많다'],g=b.g[T.n],z=`‘${BN[T.n]}’의 유보가격은 ${mn(b.B[T.n])}, ‘${SN[T.n]}’의 유보가격은 ${mn(SV[T.n])}이다. `;
   const f1=`구매자의 유보가격이 판매자보다 높은 거래는 ${b.q0}대이고, 두 값이 같아 잉여가 0인 거래가 1대 더 있다. ${T.n}대는 ${b.st==='알맞다'?'이 범위에 있다':b.st==='적다'?'이보다 적다':'이보다 많다'}.`,
    f2=`다음 차례는 ‘${BN[T.n]}’와 ‘${SN[T.n]}’이다. `+z+(g>1e-6?`차이인 ${mn(g)}만큼 잉여가 늘어난다.`:g<-1e-6?`차이인 ${mn(-g)}만큼 잉여가 줄어든다.`:'두 값이 같아 잉여가 변하지 않는다.'),
    f3=b.dwl<.5?'잉여가 생기는 거래가 모두 이루어지고, 잉여를 줄이는 거래는 없다.':b.st==='적다'?`잉여가 생기는 거래 ${b.q0-T.n}대가 이루어지지 않아 ${mn(b.dwl)}이 사라진다.`:`구매자의 유보가격보다 판매자의 유보가격이 높은 거래가 ${T.n-b.q1}대 있어 ${mn(b.dwl)}이 줄어든다.`;
   return[{n:'거래량',q:'거래량은?',o,a:b.st==='알맞다'?'알맞다':'너무 '+b.st,fb:F(o,f1)},{n:'한 대를 더 거래할 때의 사회적 잉여',q:'한 대 더 거래하면 사회적 잉여는?',a:g>1e-6?'up':g<-1e-6?'dn':'eq',fb:F(U,f2)},{n:'균형과 비교한 사회적 잉여',q:'사회적 잉여는 균형보다?',a:mark(b.ws,b.w,0),fb:F(U,f3)}];}
  const x=near(T.Q,T.xn),b=plants(T.Q,x),g=b.mc[1]-b.mc[0],same=b.over<.02,o=['오래된 공장','같다','새 공장'],o2=['적다','같다','많다'],mk=`오래된 공장은 ${qy(b.q[0])}에서 ${p1(b.mc[0])}, 새 공장은 ${qy(b.q[1])}에서 ${p1(b.mc[1])}이다.`,corner=same&&Math.abs(g)>.05;
  const f1='한계비용은 '+mk+(same&&!corner?' 두 값이 같다.':''),f2=same?'시장의 배분과 같으므로 더 줄일 수 있는 비용이 없다.':`한계비용이 큰 ${g>0?'새 공장':'오래된 공장'}에서 ${g>0?'오래된 공장':'새 공장'}으로 생산을 옮기면 비용이 줄어든다.`,
   f3=T.Q===7?'총생산량이 강의와 같은 7만 개이므로 가격도 10만원이다.':`${T.Q}만 개를 스스로 만들게 하는 가격은 ${p1(b.P)}이다. ${T.Q>7?'많이 만들수록 한계비용이 커진다.':'적게 만들면 한계비용이 작다.'}`;
  return[{n:'한계비용이 더 큰 공장',q:'한계비용이 더 큰 공장은?',o,a:same?'같다':g>0?'새 공장':'오래된 공장',fb:F(o,f1)},{n:'총비용',q:'총비용은 시장의 배분보다?',o:o2,a:same?'같다':'많다',fb:F(o2,f2)},{n:'시장가격',q:'시장가격은 10만원보다?',k:'p',a:mark(10,b.P,1),fb:F(U,f3)}];},
 quiz:[
  {t:'강의에서 본 중고시장이다. 40만원에서 4대가 거래되고 사회적 잉여는 120만원이다. 정부가 <b>20만원보다 비싸게 팔지 못하게</b> 한다. 물건은 유보가격이 높은 구매자부터 산다.',set:{p:20},
   ask:[{n:'거래량',q:'거래량은?',a:'dn',fb:{up:'사려는 사람은 늘지만 팔려는 사람이 A와 B 두 명으로 줄어든다.',eq:'20만원에는 C와 D가 팔지 않는다.'}},{n:'소비자잉여',q:'소비자잉여의 합계는?',a:'up',fb:{eq:'산 사람은 전보다 20만원씩 싸게 산다.',dn:'사지 못한 사람도 있지만, ‘가’와 ‘나’가 20만원씩 싸게 사는 이득이 더 크다.'}},{n:'사회적 잉여',q:'사회적 잉여는?',a:'dn',fb:{up:'구매자가 싸게 산 만큼 판매자가 덜 받는다. 새로 생긴 잉여가 없다.',eq:'‘다’와 C의 거래에서 생기던 20만원이 사라진다.'}}],
   why:'거래량은 4대에서 2대로, 사회적 잉여는 120만원에서 100만원으로 줄어든다. 소비자잉여는 90만원으로 늘지만 ‘가’와 ‘나’의 몫이고 ‘다’는 사지 못한다. 줄어든 20만원이 사중손실이다.'},
  {t:'가격은 20만원으로 묶여 있고 팔려는 사람은 두 명이다. 이번에는 먼저 온 사람이 사게 했더니, 하필 <b>유보가격이 낮은 ‘바’와 ‘마’가 샀다.</b> 유보가격이 높은 순서대로 산 경우와 비교한다.',from:{p:20},set:{p:20,ord:'rev'},
   ask:[{n:'거래량',q:'거래량은?',a:'eq',fb:{up:'팔려는 사람은 여전히 A와 B 두 명이다.',dn:'사는 사람만 바뀌었을 뿐 두 대가 거래된다.'}},{n:'소비자잉여',q:'소비자잉여의 합계는?',a:'dn',fb:{up:'‘가’와 ‘나’가 얻던 50만원과 40만원이 0원과 10만원으로 바뀐다.',eq:'가격이 같아도 산 사람의 유보가격이 낮으면 얻는 잉여가 작다.'}},{n:'사회적 잉여',q:'사회적 잉여는?',a:'dn',fb:{up:'물건이 더 낮게 평가하는 사람에게 갔다.',eq:'거래량이 같아도 누가 사는지에 따라 잉여가 달라진다.'}}],
   why:'거래량은 2대 그대로인데 사회적 잉여는 100만원에서 20만원으로 줄어든다. 균형가격은 유보가격이 높은 사람을 저절로 골라낸다. 가격을 묶으면 이 역할도 사라진다.'},
  {t:'이번에는 반대이다. 20만원으로 묶여 있던 가격을 정부가 <b>60만원보다 싸게 팔지 못하게</b> 바꾼다. 두 경우 모두 유보가격 순서대로 거래한다.',from:{p:20},set:{p:60},
   ask:[{n:'거래량',q:'거래량은?',a:'eq',fb:{up:'팔려는 사람은 여섯 명이지만 60만원에 사려는 사람은 ‘가’와 ‘나’뿐이다.',dn:'20만원에서는 팔려는 사람이, 60만원에서는 사려는 사람이 두 명이다.'}},{n:'소비자잉여',q:'소비자잉여의 합계는?',a:'dn',fb:{up:'‘가’와 ‘나’가 20만원 대신 60만원을 낸다.',eq:'사는 사람은 같지만 내는 가격이 40만원 올랐다.'}},{n:'사회적 잉여',q:'사회적 잉여는?',a:'eq',fb:{up:'판매자가 더 받는 만큼 구매자가 더 낸다.',dn:'거래하는 사람이 ‘가’, ‘나’, A, B로 같다. 가격은 잉여를 나누는 몫만 바꾼다.'}}],
   why:'사회적 잉여는 100만원으로 같지만 소비자잉여는 90만원에서 10만원으로, 생산자잉여는 10만원에서 90만원으로 바뀐다. 효율성은 잉여의 크기를, 공평은 잉여의 분배를 묻는다. 어느 쪽이 공평한지는 효율성만으로 답할 수 없다.'},
  {t:'다시 40만원에서 4대가 거래되는 균형이다. 거래가 많을수록 좋다고 생각한 정부가 다음 차례인 <b>‘마’와 E도 40만원에 거래하게</b> 한다. 유보가격은 ‘마’가 30만원, E가 50만원이다.',from:{view:2},set:{view:2,n:5},
   ask:[{n:'‘마’의 잉여',q:'새로 산 ‘마’는?',o:['이득','0','손해'],a:'손해',fb:{'이득':'유보가격이 30만원인데 40만원을 낸다.','0':'유보가격과 가격이 같을 때의 결과이다. 40만원은 유보가격보다 10만원 높다.'}},{n:'사회적 잉여',q:'사회적 잉여는?',a:'dn',fb:{up:'거래가 늘어도 두 사람이 모두 손해를 보면 잉여는 줄어든다.',eq:'E가 50만원으로 평가하는 물건을 30만원으로 평가하는 ‘마’에게 넘겼다.'}}],
   why:'‘마’와 E가 10만원씩 손해를 보아 사회적 잉여가 120만원에서 100만원으로 줄어든다. 강의안 그래프에서 다섯 번째 칸이다. 거래가 너무 적어도, 너무 많아도 사회적 잉여가 줄어든다.'},
  {t:'휴대전화의 인기가 높아져 <b>구매자의 유보가격이 모두 20만원씩 올랐다.</b> 가격이 움직여 새로운 균형에 이른다. 처음의 균형과 비교한다.',set:{d:20,p:50},
   ask:[{n:'균형가격',q:'균형가격은?',k:'p',a:'up',fb:{eq:'40만원에서는 사려는 사람이 여섯 명, 팔려는 사람이 네 명이다. 가격이 오른다.',dn:'사려는 사람이 늘었으므로 가격은 내리지 않는다.'}},{n:'새로 파는 사람',q:'새로 파는 사람은?',o:['없다','E','E와 F'],a:'E',fb:{'없다':'가격이 오르면 팔지 않던 사람도 팔 이유가 생긴다.','E와 F':'균형가격은 50만원이다. F의 유보가격은 60만원이다.'}},{n:'사회적 잉여',q:'사회적 잉여는?',a:'up',fb:{eq:'구매자가 같은 물건을 더 높게 평가하고 거래도 한 대 늘었다.',dn:'새로 생긴 거래에서 손해를 보는 사람은 없다.'}}],
   why:'가격이 50만원으로 오르자 E가 스스로 팔기 시작해 5대가 거래된다. E는 가격만 보고 움직였는데 사회적 잉여가 가장 큰 200만원에 이른다. 이것이 보이지 않는 손이다.'},
  {t:'강의에서 본 두 공장이다. 가격 10만원에서 2만 개와 5만 개를 만든다. 사장이 <b>새 공장에서 7만 개를 모두 만들라고</b> 지시한다. 가격은 그대로이다.',from:{view:3},set:{view:3,xn:7},
   ask:[{n:'한계비용이 더 큰 공장',q:'한계비용이 더 큰 공장은?',o:['오래된 공장','같다','새 공장'],a:'새 공장',fb:{'오래된 공장':'오래된 공장은 멈추어 한계비용이 7만원으로 내려간다.','같다':'지시하기 전의 상태이다. 더 많이 만들면 한계비용이 커진다.'}},{n:'새 공장의 이윤',q:'새 공장의 이윤은?',o:['늘어난다','그대로','손실이 된다'],a:'손실이 된다',fb:{'늘어난다':'늘린 2만 개는 한계비용이 가격보다 커서 팔수록 손해이다.','그대로':'7만 개를 만들면 평균총비용이 10만원보다 높아진다.'}},{n:'두 공장의 총비용',q:'두 공장의 총비용은?',a:'up',fb:{eq:'만드는 양은 같지만 한계비용이 큰 곳으로 생산을 옮겼다.',dn:'추가로 만드는 비용은 평균이 아니라 한계비용으로 비교해야 한다.'}}],
   why:'총비용이 65억원에서 77.8억원으로 늘어난다. 시장에서는 두 공장이 같은 가격에 한계비용을 맞추므로, 지시하는 사람이 없어도 가장 적은 비용으로 만든다.'},
  {t:'제품의 인기가 떨어져 시장에서 필요한 양이 <b>7만 개에서 4만 개로</b> 줄었다. 두 공장은 시장가격만 보고 생산량을 정한다.',from:{view:3},set:{view:3,Q:4,xn:4},
   ask:[{n:'시장가격',q:'시장가격은?',k:'p',a:'dn',fb:{up:'수요가 줄면 가격이 내린다.',eq:'10만원이면 7만 개를 만들어 3만 개가 남는다.'}},{n:'오래된 공장',q:'오래된 공장은?',o:['생산을 멈춘다','조금 줄인다','그대로'],a:'생산을 멈춘다',fb:{'조금 줄인다':'가격이 7만원까지 내린다. 첫 개를 만드는 데에도 7만원이 든다.','그대로':'가격이 내리면 한계비용이 가격보다 커진다.'}},{n:'새 공장의 생산량',q:'새 공장의 생산량은?',a:'dn',fb:{up:'더 만들면 한계비용이 가격보다 커진다.',eq:'가격이 내리면 새 공장도 한계비용이 낮은 곳까지 줄인다.'}}],
   why:'가격이 7만원으로 내려 오래된 공장은 멈춘다. 똑같이 줄이는 것이 아니라 비용이 많이 드는 생산부터 사라진다. 두 공장 모두 손실이므로 이 가격이 이어지면 장기에는 퇴출한다(제6장).'}],
 draw(S){const v=S.view,quiz=App.mode==='quiz',src=App.mode==='own'&&!App.checked?T:S,hid=hiding(),q0=quiz?{...LESSON.base,...LESSON.quiz[App.q].from}:S,th=document.querySelectorAll('#res thead th');
  $('vw').hidden=quiz;$('ow').hidden=v!==1;document.querySelectorAll('[data-ord]').forEach(z=>{z.setAttribute('aria-pressed',z.dataset.ord===src.ord);z.disabled=quiz;});
  $('m1').hidden=v===3;$('m2').hidden=v!==3;$('padbox').hidden=hid;th[1].textContent=quiz?'처음':v===3?'시장의 배분':'균형';th[2].textContent=quiz?'변화 후':'지금';$('barh').textContent=v===3?'같은 양을 만드는 총비용':'사회적 잉여의 크기와 분배';
  $('adj').textContent=v===3?'시장의 배분으로':'균형으로 보내기';
  const tw=z=>[...z].reduce((p,c)=>p+(c>'가'?13:7.5),14),bw=$('bars').clientWidth-82,bar=(l,z,M)=>`<div class="br"><span>${l}</span><div>${z.some(c=>c[0]>.05)?z.map(([w,c,m,u])=>w>.05?`<i style="width:${w/M*100}%;background:${c}">${w/M*bw>tw(m+' '+u)?m+' '+u:w/M*bw>tw(u)?u:''}</i>`:'').join(''):'<b class="non">없음</b>'}</div></div>`;
  if(v===3){this.drawPlants(S,q0,quiz,hid,bar);return;}
  const get=o=>v===1?market(o.p,o.d,o.ord):forced(Math.round(o.n),o.d),b=get(S),a=quiz?get(q0):v===1?market(b.pe,S.d):forced(b.q1,S.d),{B}=b,y1=S.d>.5?100:80;
  $('c0').textContent=v===1?'중고시장: 가격에 따른 거래':'중고시장: 정해진 거래량';
  const g=Plot('c1',{x:[0,8],y:[0,y1],xt:1,yt:y1/8===10?10:20,lw:2.5,yl:'가격, 유보가격(만원)',xl:'거래량(대)'});
  if(g){const kx=g.X(1)-g.X(0),ky=g.Y(0)-g.Y(1),f=g.fs,box=[],hit=(X,Y,w,h)=>box.some(r=>Math.abs(r[0]-X)<(r[2]+w)/2&&Math.abs(r[1]-Y)<(r[3]+h)/2),
    put=(X,Y,t,c,w,wt=700,an='middle')=>{g.raw(`<text x="${X}" y="${Y+f*.35}" font-size="${f}" text-anchor="${an}" style="fill:${c};font-weight:${wt}">${t}</text>`);box.push([an==='end'?X-w/2:X,Y,w,f*1.15]);},
    cell=(i,lo,hi,c,o,tc,n)=>{if(hi-lo<.2)return;g.area([[i,lo],[i+1,lo],[i+1,hi],[i,hi]],c,o);const t=nf(n??hi-lo);if((hi-lo)*ky>f*1.3&&kx>f*1.5)num.push([i,(lo+hi)/2,t,tc]);},num=[];
   for(const i of b.buy)if(B[i]>=b.p)cell(i,b.p,B[i],cCS,.24,'#174a78');for(const i of b.sell)if(SV[i]<=b.p)cell(i,SV[i],b.p,cPS,.24,'#7c350a');
   for(const [i,lo,hi] of b.lost)cell(i,lo,hi,'var(--violet)',.36,cDW);
   g.line([[0,b.p],[8,b.p]],cPR,2.2,'stroke-dasharray="9 5"');
   BN.forEach((n,i)=>{const on=b.buy.includes(i),X=g.X(i+.5);g.line([[i+.04,B[i]],[i+.96,B[i]]],cCS,on?5:4,on?'':'opacity=".45"');put(X,g.Y(B[i])-f*.85,n,on?cCS:'#5f7278',f,on?700:400);});
   SN.forEach((n,i)=>{const on=b.sell.includes(i),X=g.X(i+.5),e=Math.abs(SV[i]-B[i])<.5?2.5:0;g.line([[i+.04,SV[i]],[i+.96,SV[i]]],cPS,on?5:4,(on?'':'opacity=".45" ')+(e?`transform="translate(0 ${e})"`:''));put(X,g.Y(SV[i])+f*.95+e,n,on?cPS:'#5f7278',f,on?700:400);});
   for(const [i,y,t,c] of num)for(const u of[.5,.2,.8]){const X=g.X(i+u),w=f*(t.length*.6+.15);if(X-w/2<g.L||hit(X,g.Y(y),w,f*1.15))continue;put(X,g.Y(y),t,c,w);break;}
   const t=`${g.W<430?'':v===1?'가격 ':'균형가격 '}${mn(b.p)}`,w=[...t].reduce((q,c)=>q+(c>'가'?.95:.58),0)*f,X=g.W-g.R-2;let done=0;
   for(const [dx,dy] of[[0,-.9],[0,.9],[0,-2],[0,2]])if(!done&&!hit(X-dx-w/2,g.Y(b.p)+dy*f,w,f*1.1)&&g.Y(b.p)+dy*f<g.H-g.B-f*.5&&g.Y(b.p)+dy*f>g.T){put(X-dx,g.Y(b.p)+dy*f,t,cPR,w,700,'end');done=1;}
   if(!done)put(X,g.Y(b.p)-f*.9,t,cPR,w,700,'end');
   g.done(`가격 ${mn(b.p)}, 거래량 ${b.q}대, 소비자잉여 ${mn(b.cs)}, 생산자잉여 ${mn(b.ps)}, 사중손실 ${mn(b.dwl)}`);}
  $('st').innerHTML=v===1?`${mn(b.p)}에 사려는 사람 <b>${b.D}명</b>, 팔려는 사람 <b>${b.Su}명</b>. ${b.D===b.Su?'남거나 모자라지 않는다.':`${b.st} ${Math.abs(b.D-b.Su)}명, ${b.st==='초과수요'?'가격이 오르려는':'가격이 내리려는'} 힘이 생긴다.`}`
   :`${b.q?`<b>${b.q}대</b>를 거래한다. ‘${BN[b.q-1]}’와 ‘${SN[b.q-1]}’의 거래까지 이루어진다.`:'거래를 모두 금지한다.'}`;
  const M=Math.max(a.ws,b.ws,b.cs+b.ps+b.dwl*(b.st==='많다'?1:0),1),br=(l,o)=>bar(l,[[o.cs,cCS,'소비자잉여',nf(o.cs)],[o.ps,cPS,'생산자잉여',nf(o.ps)],[o.w<0?0:o.dwl,'#5142a0','사중손실',nf(o.dwl)]],M);
  $('bars').innerHTML=br(quiz?'처음':'균형',a)+br(quiz?'변화 후':'지금',b)+`<p>${b.dwl<.5?`사회적 잉여가 가장 큰 ${mn(b.ws)}이다.`:b.w<0?`억지로 한 거래의 손해가 커서 사회적 잉여가 ${mn(b.w)}이다.`:`사회적 잉여 ${mn(b.w)}, 사중손실 ${mn(b.dwl)}`}</p>`;
  if(!hid){const pts=v===1?Array.from({length:13},(_,i)=>[10+5*i,market(10+5*i,S.d,S.ord).w]):Array.from({length:7},(_,i)=>[i,forced(i,S.d).w]),lo=Math.min(0,...pts.map(z=>z[1])),z=v===1?S.p:Math.round(S.n);
   $('padh').textContent=v===1?'가격과 사회적 잉여':'거래량과 사회적 잉여';$('padn').textContent=v===1?'점선은 균형가격이다.':'점선 사이가 균형의 거래량이다.';
   const h=Plot('pad',{x:v===1?[10,70]:[0,6],y:[lo<0?-60*Math.ceil(-lo/60):0,Math.max(60,Math.ceil(b.ws/60-.01)*60)],xt:v===1?20:1,yt:60,lw:2.9,right:12,top:26,yl:'사회적 잉여(만원)',xl:v===1?'가격(만원)':'거래량(대)'});
   if(h){for(const x of v===1?[b.pe]:[b.q0,b.q1])h.line([[x,-200],[x,400]],cPR,1.3,'stroke-dasharray="3 3"');h.line(pts,'#40545b',2);for(const k of pts)h.dot(k[0],k[1],'#8b9aa0',3);h.dot(z,b.w,cDW,5).done(`사회적 잉여 ${mn(b.w)}`);}}
  const R=(n,k,c)=>[c?`<b style="color:${c}">${n}</b>`:n,nf(a[k]),nf(b[k]),delta(a[k],b[k],0)];
  rows([...(v===1?[['가격(만원)',nf(a.p),nf(b.p),delta(a.p,b.p,0)]]:[]),R('거래량(대)','q'),R('소비자잉여(만원)','cs',cCS),R('생산자잉여(만원)','ps',cPS),R('<b>사회적 잉여(만원)</b>','w'),R('사중손실(만원)','dwl',cDW)]);
  const sw=b.lost.filter(z=>z[3]==='b'||z[3]==='s'),lq=b.lost.filter(z=>z[3]==='q'),ls=z=>mn(sum(z.map(k=>k[2]-k[1])));
  read(v===1?[b.st==='균형'?'<b>균형:</b> 사고 싶은 사람은 모두 사고, 팔고 싶은 사람은 모두 판다.':`<b>${b.st}:</b> ${b.st==='초과수요'?'사지 못한 사람':'팔지 못한 사람'}이 ${Math.abs(b.D-b.Su)}명 있다. 가격이 움직일 수 있으면 ${mn(b.pe)}을 향해 ${b.st==='초과수요'?'오른다':'내린다'}.`,
    lq.length?`<b>사라진 거래:</b> ${lq.map(pair).join(', ')}의 거래에서 생길 ${ls(lq)}이 사라진다.`:null,sw.length?`<b>잘못 간 물건:</b> ${b.st==='초과수요'?'더 높게 평가하는 사람이 사지 못해':'더 적은 비용으로 팔 수 있는 사람이 팔지 못해'} ${ls(sw)}이 사라진다.`:null,
    b.dwl<.5&&b.st!=='균형'?'<b>같은 크기, 다른 몫:</b> 사회적 잉여는 균형과 같고, 구매자와 판매자의 몫만 달라진다.':null]
   :[b.st==='알맞다'?'<b>알맞은 거래량:</b> 잉여가 생기는 거래가 모두 이루어진다. 누군가를 더 좋게 하려면 다른 사람이 손해를 보아야 한다(파레토 효율).':b.st==='적다'?`<b>너무 적은 거래:</b> 모두에게 이로운 거래가 ${b.q0-b.q}대 남아 있다.`:`<b>너무 많은 거래:</b> ${b.lost.map(pair).join(', ')}는 거래하지 않는 편이 낫다.`]);
  const ex=(i,j)=>`${nf(i)} − ${nf(j)}`;
  $('calc').innerHTML=b.q?`<p>소비자잉여: ${b.buy.map(i=>`(${ex(B[i],b.p)})`).join(' + ')} = ${mn(b.cs)}</p><p>생산자잉여: ${b.sell.map(i=>`(${ex(b.p,SV[i])})`).join(' + ')} = ${mn(b.ps)}</p><p>사회적 잉여 = ${mn(b.w)}, 가장 큰 값 ${mn(b.ws)}과의 차이 = ${mn(b.dwl)}</p><p>가격은 두 식에서 지워지므로 사회적 잉여는 누가 사고 누가 파는지로만 정해진다.</p>`:`<p>거래가 없으므로 잉여도 없다. 가장 큰 값은 ${mn(b.ws)}이다.</p>`;
 },
 drawPlants(S,q0,quiz,hid,bar){const b=plants(S.Q,S.xn),a=quiz?plants(q0.Q,q0.xn):{...b,...b.best,over:0};$('c0').textContent=`두 공장이 나누어 만드는 ${qy(b.Q)}`;
  [0,1].forEach(k=>{const F=FC[k],q=b.q[k],m=b.m[k],g=Plot('f'+k,{x:[0,8],y:[0,30],xt:1,xt2:2,yt:5,lw:2.3,yl:'가격, 비용(만원)',xl:'생산량(만 개)'});if(!g)return;
   const f=g.fs,x1=k?8:5.5,kx=g.X(1)-g.X(0);
   /* 시장의 배분에서 벗어나 더 든 비용: 늘린 쪽은 한계비용이 가격보다 큰 만큼, 줄인 쪽은 아낀 비용이 가격보다 작은 만큼 */
   if(b.over>.02){const lo=Math.min(q,m),hi=Math.max(q,m),p=[];for(let i=0;i<=40;i++){const z=lo+(hi-lo)*i/40;p.push([z,F.mc(z)]);}g.area([...p,[hi,b.P],[lo,b.P]],'var(--violet)',.36);}
   g.line([[0,b.P],[8,b.P]],cPR,2.2,'stroke-dasharray="9 5"').fn(F.mc,0,x1,'var(--rust)',3).fn(z=>atc(k,z),k?.55:.17,x1,cATC,2.6);
   if(Math.abs(q-m)>.02)g.line([[m,0],[m,b.P]],'#6d7f85',1.4,'stroke-dasharray="3 3"').dot(m,b.P,'#6d7f85',5,true);
   if(q>.02)g.line([[q,0],[q,F.mc(q)]],'#153b45',1.6,'stroke-dasharray="3 3"');g.dot(q,F.mc(q),'#153b45',6);
   const mx=k?7.3:4.7,ax=k?.95:.262;g.text(mx,F.mc(mx),'MC','var(--rust)','end',-9,0,'m',1.15);g.text(ax,atc(k,ax),'ATC',cATC,'start',8,4,'m',1.1);
   if(!k)g.text(8,b.P,`가격 ${p1(b.P)}`,cPR,'end',-2,16);
   g.done(`${F.n}: 생산량 ${qy(q)}, 한계비용 ${p1(F.mc(q))}, 시장의 배분 ${qy(m)}, 시장가격 ${p1(b.P)}`);
   $('fh'+k).innerHTML=`${F.n} <span>${q<.005?'생산하지 않음':qy(q)}</span>`;});
  const same=b.over<.02,g=b.mc[1]-b.mc[0];
  $('st').innerHTML=`시장가격 <b>${p1(b.P)}</b>에서 두 공장이 스스로 만드는 양의 합이 ${qy(b.Q)}이다. ${same?'지금의 배분이 이와 같다.':`속이 빈 점이 시장의 배분이다.`}`;
  const M=Math.max(a.tc,b.tc),br=(l,o)=>bar(l,[[o.tc-o.over,'#4b6470','가장 적은 비용',eok(o.tc-o.over)],[o.over<.02?0:o.over,'#5142a0','더 든 비용',eok(o.over)]],M);
  $('bars').innerHTML=br(quiz?'처음':'시장',a)+br(quiz?'변화 후':'지금',b)+`<p>${same?'이 양을 만드는 가장 적은 비용이다.':`시장의 배분보다 ${eok(b.over)}이 더 든다.`}</p>`;
  if(!hid){const lo=S.Q-CAP,pts=Array.from({length:51},(_,i)=>{const x=lo+(S.Q-lo)*i/50;return[x,plants(S.Q,x).over];}),mx=Math.max(...pts.map(z=>z[1])),st=mx>80?50:mx>40?25:mx>16?10:5,y1=Math.ceil(mx/st)*st;$('padh').textContent='배분과 더 든 비용';$('padn').textContent='점선은 시장의 배분이다.';
   const h=Plot('pad',{x:[0,8],y:[0,y1],xt:2,yt:y1/st>3?st*2:st,lw:2.9,right:12,top:26,yl:'더 든 비용(억원)',xl:'새 공장의 생산량(만 개)'});if(h)h.line([[b.m[1],0],[b.m[1],y1]],cPR,1.3,'stroke-dasharray="3 3"').line(pts,'var(--violet)',2.6).dot(b.q[1],b.over,cDW,5).done(`더 든 비용 ${eok(b.over)}`);}
  const R=(n,x,y,d,c)=>[c?`<b style="color:${c}">${n}</b>`:n,nf(x,d),nf(y,d),delta(x,y,d)];
  rows([R('시장가격(만원)',a.P,b.P,1),R('오래된 공장 생산량(만 개)',a.q[0],b.q[0],2),R('새 공장 생산량(만 개)',a.q[1],b.q[1],2),R('오래된 공장 한계비용(만원)',a.mc[0],b.mc[0],1),R('새 공장 한계비용(만원)',a.mc[1],b.mc[1],1),R('새 공장 이윤(억원)',a.pi[1],b.pi[1],1),R('<b>총비용(억원)</b>',a.tc,b.tc,1)]);
  read([same?'<b>같은 가격, 같은 한계비용:</b> 두 공장이 시장가격에 한계비용을 맞추면 총비용이 가장 적다.':`<b>옮기면 줄어드는 비용:</b> 한계비용이 ${g>0?'새 공장':'오래된 공장'}에서 더 크다. 생산을 ${g>0?'오래된 공장':'새 공장'}으로 옮기면 비용이 줄어든다.`,b.q[0]<.005?`<b>오래된 공장의 조업중단:</b> 만들지 않아도 고정비용 4억원은 든다.`:b.q[1]<.005?`<b>새 공장의 조업중단:</b> 만들지 않아도 고정비용 15억원은 든다.`:null]);
  $('calc').innerHTML=`<p>오래된 공장: 총비용 = 4 + 7q + 0.25q³, 한계비용 = 7 + 0.75q²</p><p>새 공장: 총비용 = 15 + 7q − 1.2q² + 0.2q³, 한계비용 = 7 − 2.4q + 0.6q²</p><p>지금의 총비용 = ${nf(tc(0,b.q[0]),1)} + ${nf(tc(1,b.q[1]),1)} = ${eok(b.tc)}</p><p>시장의 배분: ${qy(b.m[0])}와 ${qy(b.m[1])}, 총비용 ${eok(b.best.tc)}</p>`;
 },
 click(b){if(b.id==='adj'){goTo(S.view===3?{...S,xn:plants(S.Q,S.xn).m[1]}:S.view===2?{...S,n:ideal(S.d).q1}:{...S,p:ideal(S.d).pe,ord:'fwd'},700);return;}
  if(b.dataset.ord==null||App.mode==='quiz')return;cancelAnimationFrame(anim);if(App.mode==='own'){T.ord=b.dataset.ord;if(App.checked)again(false);drawP();}else S.ord=b.dataset.ord;render();}
};
Object.assign(window.labTest,{market,forced,plants,near});
