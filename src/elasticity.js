/* 강의안의 청바지(14번)와 머그컵(16번). 가격은 만원, 총수입은 만원으로 계산한다.
   보기 1 청바지: 강의안의 네 점을 지나는 직선 Q = 5 − 0.4P. 보기 2 머그컵: (1만원, 20개)를 지나는 직선이고 탄력성 e는 이 점에서 잰 값이다. */
const PM=12.5;
const arc=(p,q,P,Q)=>Math.abs(P-p)<1e-9?null:Math.abs((Q-q)/(Q+q))*(P+p)/Math.abs(P-p);
const pair=(p,q,P,Q)=>{const lo=Math.min(p,P),hi=Math.max(p,P),a=Math.min(q,Q),b=Math.max(q,Q),up=P>p,rise=(hi-lo)*a,wide=lo*(b-a);
  return{p,q,P,Q,R0:p*q,R1:P*Q,e:arc(p,q,P,Q),gain:up?rise:wide,loss:up?wide:rise,dp:P===p?0:Math.abs(P-p)/((P+p)/2)*100,dq:Math.abs(Q-q)<1e-9?0:Math.abs(Q-q)/((Q+q)/2)*100};};
const jean=(p0,p1)=>pair(p0,5-.4*p0,p1,5-.4*p1),mug=(e,r)=>pair(1,20,1+r/100,20*(1-e*r/100));
const tr=(v,d=3)=>{const s=(+v.toFixed(d)).toLocaleString('ko-KR',{maximumFractionDigits:d});return s.replace('-','−');};
const kw=v=>{const n=Math.round(Math.abs(v)*10000),m=Math.floor(n/10000),r=n%10000;return (m?nf(m)+'만 ':'')+(r?(r%1000?nf(r)+'':r/1000+'천 '):'')+(n?'원':'0원');};
const mw=v=>tr(v)+'만원',ww=v=>nf(Math.round(v*10000))+'원';
/* 1에 아주 가까운 값이 1.00으로 보이지 않도록 자릿수를 늘린다 */
const ef=e=>{let d=2;while(d<6&&Math.abs(e-1)>1e-9&&+e.toFixed(d)===1)d++;return nf(e,d);};
const cat=e=>Math.abs(e-1)<1e-9?0:e>1?1:-1,CAT=['비탄력적','단위탄력적','탄력적'],ARC=['1보다 작다','1이다','1보다 크다'];
const pc=v=>nf(v,1)+'%',mk=(a,b)=>mark(a,b,6);
const dir=b=>Math.abs(b.R1-b.R0)<1e-9?'변화 없음':b.R1>b.R0?'증가':'감소',KEY='사각형의 넓이가 총수입이다. <b class="gn">주황</b>은 늘어난 금액, <b class="ls">회색 빗금</b>은 줄어든 금액이다.';
const LESSON={
 base:{view:1,p0:5,p1:5,e:1,r:0},first:v=>v===2?{e:1.5,r:15}:{p0:7.5,p1:9},note:'',
 /* 가격이 그대로이면 탄력성을 잴 수 없으므로, 예측할 때는 방금 바꾼 조건을 한 칸 옮긴다 */
 snap(o,k){this.note='';if(App.mode!=='own')return;
  if(S.view===1&&Math.abs(o.p0-o.p1)<1e-9){o[k]=o[k]>=PM?o[k]-.25:o[k]+.25;this.note='두 가격이 같으면 탄력성을 잴 수 없다. 방금 바꾼 가격을 0.25만원 옮겼다.';}
  if(S.view===2&&!o.r){o.r=1;this.note='가격이 그대로이면 비교할 것이 없다. 가격 변화율을 1%로 바꾸었다.';}},
 lot(){this.note='';},onReset(){this.note='';},
 sliders:[{view:1,k:'p0',t:'처음 가격',h:'비교를 시작하는 가격이다.',u:'만원',dg:2,sd:2,c:'var(--blue)',min:0,max:12.5,step:.25,lo:'0',hi:'12.5'},
  {view:1,k:'p1',t:'바뀐 가격',h:'처음 가격에서 이 가격으로 바꾼다.',u:'만원',dg:2,sd:2,c:'var(--rust)',min:0,max:12.5,step:.25,lo:'0',hi:'12.5'},
  {view:2,k:'e',t:'수요의 가격탄력성',h:'1만원에서 잰 값이다.',u:'탄력성',dg:1,c:'var(--blue)',min:0,max:3,step:.1,lo:'0 완전비탄력',hi:'3'},
  {view:2,k:'r',t:'가격 변화율',h:'1만원에서 몇 % 올리거나 내리는지 정한다.',u:'%',dg:0,c:'var(--rust)',min:-20,max:20,step:1,lo:'−20',hi:'20'}],
 events:[['2.5만원 → 5만원 (강의)',{view:1,p0:2.5,p1:5}],['5만원 → 2.5만원 (강의)',{view:1,p0:5,p1:2.5}],['7.5만원 → 10만원',{view:1,p0:7.5,p1:10}],['10만원 → 7.5만원',{view:1,p0:10,p1:7.5}],['5만원 → 6.25만원',{view:1,p0:5,p1:6.25}],['2.5만원 → 0원',{view:1,p0:2.5,p1:0}],
  ['탄력성 2, 10% 인상 (강의)',{view:2,e:2,r:10}],['탄력성 0.5, 10% 인상 (강의)',{view:2,e:.5,r:10}],['탄력성 1, 10% 인상 (강의)',{view:2,e:1,r:10}],['탄력성 1, 1% 인상 (강의)',{view:2,e:1,r:1}],['탄력성 0.9, 20% 인상',{view:2,e:.9,r:20}],['완전비탄력적 (0), 20% 인상',{view:2,e:0,r:20}]],
 get free(){return '<h2 style="margin:12px 0 0">사례 고르기</h2><div class="evs">'+this.events.map((e,i)=>e[1].view===S.view?`<button data-ev="${i}">${e[0]}</button>`:'').join('')+'</div>';},
 cond:(T,v)=>v===2?`머그컵, 탄력성 ${tr(T.e)}, 가격 ${T.r?Math.abs(T.r)+'% '+(T.r>0?'인상':'인하'):'그대로'}`:`청바지, ${kw(T.p0)}에서 ${kw(T.p1)}으로`,
 ownText:v=>v===2?'1만 원에 20개를 팔 때와 비교하면 어떻게 되는가?':'가격이 바뀌면 수요량과 총수입은 어떻게 되고, 두 점 사이의 탄력성은 얼마쯤인가?',
 own(T,v=S.view){
  if(v===2){const b=mug(T.e,T.r),c=cat(T.e),z=Math.abs(b.Q-20)<1e-9,rq=Math.abs(b.Q-20)/20*100,ups=T.r>0;
   const f1=!T.r?'가격이 그대로이므로 판매량도 그대로이다.':z?'탄력성이 0이면 가격이 변해도 판매량은 20개 그대로이다.':`가격을 ${ups?'올리면':'내리면'} 판매량은 ${ups?'줄어든다':'늘어난다'}. 20개에서 ${tr(b.Q)}개가 된다.`;
   const f2=!T.r?f1:`가격은 ${Math.abs(T.r)}%, 판매량은 ${tr(rq)}% 변한다. 1만 원에서 잰 탄력성 ${tr(T.e)}은 두 변화율의 비율이다.`;
   const f3=!T.r?f1:`늘어난 금액은 ${ww(b.gain)}, 줄어든 금액은 ${ww(b.loss)}이다. 총수입은 200,000원에서 ${ww(b.R1)}이 된다.`+(cat(b.e)!==c?` 1만 원에서 잰 탄력성은 ${tr(T.e)}이지만 두 점 사이의 호탄력성은 ${ef(b.e)}이다.`:'');
   return[{n:'판매량',q:'판매량은?',a:mk(20,b.Q),fb:{up:f1,eq:f1,dn:f1}},{n:'판매량의 변화율',q:'가격보다 판매량의 변화율은?',o:['작다','같다','크다'],a:!T.r?'같다':['작다','같다','크다'][c+1],fb:{'작다':f2,'같다':f2,'크다':f2}},{n:'총수입',q:'총수입은?',a:mk(20,b.R1),fb:{up:f3,eq:f3,dn:f3}}];}
  const b=jean(T.p0,T.p1),same=b.e===null,f1=same?'가격이 그대로이므로 수요량도 그대로이다.':`수요곡선을 따라 ${tr(b.q)}벌에서 ${tr(b.Q)}벌로 움직인다.`,f2=same?f1:`평균을 기준으로 가격은 ${pc(b.dp)}, 수요량은 ${pc(b.dq)} 변한다. 호탄력성은 ${ef(b.e)}이다.`,f3=same?f1:`늘어난 금액은 ${mw(b.gain)}, 줄어든 금액은 ${mw(b.loss)}이다. 총수입은 ${mw(b.R0)}에서 ${mw(b.R1)}이 된다.`;
  return[{n:'수요량',q:'수요량은?',a:mk(b.q,b.Q),fb:{up:f1,eq:f1,dn:f1}},{n:'호탄력성',q:'호탄력성은?',o:ARC,a:same?ARC[1]:ARC[cat(b.e)+1],fb:Object.fromEntries(ARC.map(x=>[x,f2]))},{n:'총수입',q:'총수입은?',a:mk(b.R0,b.R1),fb:{up:f3,eq:f3,dn:f3}}];},
 quiz:[
  {t:'강의에서는 청바지 가격을 2만 5천 원에서 5만 원으로 올렸다. 반대로 5만 원에서 <b>3만 원으로 내린다</b>.',from:{view:1,p0:5,p1:5},set:{p1:3},
   ask:[{n:'수요량',q:'수요량은?',a:'up',fb:{eq:'수요곡선이 오른쪽 아래로 기울어 있으므로 가격이 내리면 수요량이 달라진다.',dn:'가격이 내리면 수요곡선을 따라 오른쪽 아래로 움직인다.'}},{n:'호탄력성',q:'호탄력성은?',o:ARC,a:ARC[0],fb:{'1이다':'가격은 평균 기준으로 50%나 변했지만 수요량은 3벌에서 3.8벌로 23.5% 늘었다.','1보다 크다':'0.8벌은 이미 3벌을 사던 곳에서는 큰 변화가 아니다. 가격의 변화율이 더 크다.'}},{n:'총수입',q:'총수입은?',a:'dn',fb:{up:'많이 팔리기는 하지만 한 벌마다 2만 원씩 덜 받는다.',eq:'호탄력성이 1일 때만 총수입이 그대로이다.'}}],
   why:'0.8벌을 더 팔아 2.4만원이 늘지만, 원래 팔던 3벌에서 6만원을 덜 받는다. 총수입은 15만원에서 11.4만원으로 줄어든다.'},
  {t:'이번에는 청바지가 10만 원일 때 앞 문제와 <b>똑같이 2만 원</b>을 내린다. 새 가격은 8만 원이다.',from:{view:1,p0:10,p1:10},set:{p1:8},
   ask:[{n:'늘어난 수요량',q:'1번보다 늘어난 수요량은?',o:['더 적다','같다','더 많다'],a:'같다',fb:{'더 적다':'직선의 기울기는 어디서나 같다. 2만 원을 내리면 어느 곳에서든 0.8벌이 늘어난다.','더 많다':'직선의 기울기는 어디서나 같다. 2만 원을 내리면 어느 곳에서든 0.8벌이 늘어난다.'}},{n:'호탄력성',q:'호탄력성은?',o:ARC,a:ARC[2],fb:{'1보다 작다':'기울기가 같다고 탄력성도 같지는 않다. 1벌을 사던 곳에서 0.8벌은 큰 변화이다.','1이다':'가격은 22.2%, 수요량은 57.1% 변한다. 두 변화율이 같지 않다.'}},{n:'총수입',q:'총수입은?',a:'up',fb:{dn:'1번과 달리 원래 팔던 양이 1벌뿐이라, 가격을 내려 덜 받는 금액이 작다.',eq:'늘어난 금액과 줄어든 금액이 같지 않다.'}}],
   why:'기울기는 같아도 비싼 곳에서는 2만 원이 작은 변화율이고 0.8벌이 큰 변화율이다. 총수입은 10만원에서 14.4만원으로 늘어난다.'},
  {t:'청바지 가격을 5만 원에서 <b>7만 5천 원으로 올린다</b>. 총수입은 어떻게 되고, 총수입이 가장 큰 가격은 어디에 있을까?',from:{view:1,p0:5,p1:5},set:{p1:7.5},cases:[['6.25만원으로 보기',{p1:6.25}]],
   ask:[{n:'총수입',q:'총수입은?',a:'eq',fb:{up:'한 벌마다 2만 5천 원을 더 받지만 한 벌이 덜 팔린다.',dn:'한 벌이 덜 팔리지만 남은 두 벌에서 더 받는다.'}},{n:'호탄력성',q:'호탄력성은?',o:ARC,a:ARC[1],fb:{'1보다 작다':'가격도 수요량도 평균 기준으로 40%씩 변한다.','1보다 크다':'가격도 수요량도 평균 기준으로 40%씩 변한다.'}},{n:'총수입이 가장 큰 가격',q:'총수입이 가장 큰 가격은?',o:['5만원','두 가격 사이','7.5만원'],a:'두 가격 사이',fb:{'5만원':'5만원에서 조금 올리면 수요가 비탄력적이어서 총수입이 늘어난다.','7.5만원':'7.5만원에서 조금 내리면 수요가 탄력적이어서 총수입이 늘어난다.'}}],
   why:'늘어난 금액과 줄어든 금액이 5만원으로 같다. 총수입은 탄력성이 1인 6.25만원에서 가장 크다. 비용을 빼지 않은 금액이므로 이윤이 가장 큰 가격은 아니다.'},
  {t:'강의에서는 탄력성이 2인 머그컵의 가격을 10% 올렸다. 총수입은 176,000원으로 줄었다. 반대로 <b>10% 내린다</b>.',from:{view:2,e:2,r:0},set:{r:-10},cases:[['탄력성 0.5와 비교',{e:.5,r:-10}]],
   ask:[{n:'판매량의 증가율',q:'판매량의 증가율은?',o:['10% 미만','10%','10% 초과'],a:'10% 초과',fb:{'10% 미만':'탄력성이 1보다 작을 때의 결과이다.','10%':'탄력성이 1일 때의 결과이다. 탄력성이 2이면 판매량은 가격보다 두 배로 민감하게 변한다.'}},{n:'총수입',q:'총수입은?',a:'up',fb:{dn:'한 개마다 1,000원을 덜 받지만 네 개가 더 팔린다.',eq:'네 개를 더 팔아 늘어난 금액이 한 개마다 덜 받은 금액보다 크다.'}}],
   why:'판매량이 20% 늘어 24개가 된다. 9,000원에 24개를 팔아 총수입은 216,000원이다. 탄력성이 0.5였다면 21개만 팔려 189,000원으로 줄어든다.'},
  {t:'이 머그컵을 대신할 물건이 전혀 없어 수요가 <b>완전비탄력적</b>이라고 하자(탄력성 0). 가격을 20% 올린다.',from:{view:2,e:0,r:0},set:{r:20},
   ask:[{n:'판매량',q:'판매량은?',a:'eq',fb:{up:'가격이 오를 때 더 많이 사는 경우가 아니다.',dn:'탄력성이 0이면 가격이 변해도 수요량이 변하지 않는다. 수요곡선이 수직선이다.'}},{n:'총수입의 증가율',q:'총수입의 증가율은?',o:['20% 미만','20%','20% 초과'],a:'20%',fb:{'20% 미만':'판매량이 줄지 않으므로 가격이 오른 만큼 모두 총수입이 된다.','20% 초과':'판매량이 그대로이므로 가격보다 더 빨리 늘어날 수 없다.'}}],
   why:'20개를 12,000원에 팔아 총수입은 240,000원이다. 가격이 계속 오르면 예산 때문에라도 덜 사게 되므로, 현실에서는 일부 가격에서만 나타날 수 있는 극단의 경우이다.'},
  {t:'강의에서는 탄력성이 1인 머그컵의 가격을 10% 올렸다. 총수입은 20만 원이 아니라 198,000원이었다. 반대로 <b>10% 내리면</b> 어떻게 될까?',from:{view:2,e:1,r:0},set:{r:-10},cases:[['1%만 내리면',{e:1,r:-1}]],
   ask:[{n:'판매량의 증가율',q:'판매량의 증가율은?',o:['10% 미만','10%','10% 초과'],a:'10%',fb:{'10% 미만':'1만 원에서 잰 탄력성이 1이므로 판매량도 같은 비율로 변한다.','10% 초과':'1만 원에서 잰 탄력성이 1이므로 판매량도 같은 비율로 변한다.'}},{n:'총수입',q:'총수입은?',a:'dn',fb:{up:'판매량이 늘어난 비율과 가격이 내린 비율이 같다. 0.9와 1.1을 곱하면 1보다 작다.',eq:'가격이 아주 조금 변할 때에만 거의 그대로이다. 10%는 작은 변화가 아니다.'}},{n:'10% 올렸을 때와 비교',q:'10% 올렸을 때보다?',o:['더 적다','같다','더 많다'],a:'같다',fb:{'더 적다':'9,000원에 22개와 11,000원에 18개를 각각 곱해 본다.','더 많다':'9,000원에 22개와 11,000원에 18개를 각각 곱해 본다.'}}],
   why:'이 직선에서는 탄력성이 1인 1만원에서 총수입이 가장 크다. 그래서 올려도 내려도 198,000원으로 줄어든다. 변화의 폭이 작을수록 200,000원에 가깝다.'},
  {t:'탄력성이 0.5일 때 가격을 20% 올리면 18개가 팔려 총수입이 216,000원이 된다. 그런데 바로 옆에 <b>비슷한 머그컵을 파는 가게</b>가 생겼다. 그 뒤에 가격을 20% 올린다.',from:{view:2,e:.5,r:0},set:{e:2,r:20},
   ask:[{n:'탄력성',q:'수요의 탄력성은?',o:['작아진다','그대로이다','커진다'],a:'커진다',fb:{'작아진다':'가격이 오르면 손님이 옆 가게로 옮겨 가기 쉬워졌다.','그대로이다':'탄력성은 재화마다 정해진 값이 아니다. 대체재가 생기면 달라진다.'}},{n:'판매량의 감소 폭',q:'18개로 줄 때보다 감소 폭은?',o:['더 작다','같다','더 크다'],a:'더 크다',fb:{'더 작다':'대체재가 생기면 가격이 오를 때 떠나는 손님이 많아진다.','같다':'같은 20% 인상이라도 대체재가 있으면 떠나는 손님이 많아진다.'}},{n:'총수입',q:'200,000원과 비교한 총수입은?',a:'dn',fb:{up:'옆 가게가 없을 때의 결과이다. 이제는 판매량이 가격보다 더 큰 비율로 줄어든다.',eq:'판매량의 감소율이 가격의 인상률보다 크다.'}}],
   why:'탄력성이 2로 커졌다고 가정하면 12개만 팔려 총수입은 144,000원이다. 대체재가 많거나 조정할 시간이 길수록, 예산에서 차지하는 비중이 클수록 수요는 탄력적이다.'}],
 /* 단계별 설명: 왼쪽은 가격을 올릴 때, 오른쪽은 내릴 때이다. 구한 탄력성은 아래 막대에 계속 남는다.
    s 두 점, n 막대에 채울 줄의 수, avg 평균 기준, rev 총수입, move 움직일 그래프(a 왼쪽, b 오른쪽) */
 steps:[
  {s:{view:1,p0:2.5,p1:5},n:1,move:'a',t:'가격을 2.5만원에서 5만원으로 <b>올린다</b>. 처음 점을 기준으로 가격은 100% 오르고 수요량은 25% 줄어든다. 탄력성은 0.25이다.'},
  {s:{view:1,p0:2.5,p1:5},n:2,move:'b',t:'같은 두 점을 거꾸로 <b>내려온다</b>. 바뀐 폭은 그대로인데 나누는 기준이 달라져, 탄력성이 0.67이 된다.'},
  {s:{view:1,p0:2.5,p1:5},n:3,avg:1,t:'두 점의 <b>평균</b>을 기준으로 나누면 올릴 때도 내릴 때도 0.43이다. 이것이 호탄력성이다.'},
  {s:{view:1,p0:2.5,p1:5},n:3,rev:1,t:'사각형의 넓이가 총수입이다. 올리면 5만원 늘고, 내리면 5만원 줄어든다. <b>크기가 같은 변화</b>인데 처음 점 기준의 탄력성은 두 개이고, 호탄력성은 하나이다.'},
  {s:{view:1,p0:7.5,p1:10},n:3,rev:1,move:'ab',t:'같은 직선의 비싼 곳에서는 호탄력성이 2.33이다. 이번에는 올리면 5만원 줄고, 내리면 5만원 늘어난다.'},
  {s:{view:1,p0:2.5,p1:10},n:3,rev:1,move:'ab',t:'두 점의 총수입이 10만원으로 같다. 처음 점을 기준으로 재면 0.25와 4로 갈리고, <b>둘 다 총수입의 변화를 잘못 알려 준다</b>. 호탄력성은 1이어서 총수입이 그대로임을 알려 준다.'},
  {s:{view:2,e:2,r:10},n:2,rev:1,move:'ab',t:'머그컵 가격을 똑같이 10% 올린다. 1만원에서 잰 탄력성이 2인 완만한 곡선에서는 총수입이 176,000원으로 줄고, 0.5인 가파른 곡선에서는 209,000원으로 늘어난다.'}],
 /* 단계별 설명의 그래프 하나. 가격은 PC, 수요량은 QC로 칠하고 축의 값도 같은 색으로 적는다 */
 panel(id,b,o){const PC='#a5480f',QC='#2f6b2f',k=o.k,big=o.big,F=o.F,cp=b.p+(b.P-b.p)*k,cq=F(cp),end=k>.999,xs=[b.q,b.Q],ys=[b.p,b.P],far=(v,a,d)=>a.every(x=>Math.abs(x-v)>d);
  const g=Plot(id,big?{x:[0,30],y:[0,1.6],xt:5,yt:.4,lw:5.6,right:16,yf:v=>far(v,ys,.13)?nf(v,1):'',xf:v=>far(v,xs,3.4)?nf(v):'',yl:'가격(만원)',xl:'1주 판매량(개)'}:{x:[0,5],y:[0,13],xt:1,yt:2,lw:5.6,right:16,yf:v=>far(v,ys,1.1)?nf(v):'',xf:v=>far(v,xs,.6)?nf(v):'',yl:'가격(만원)',xl:'수요량(벌)'});
  if(!g)return;const f=g.fs,x0=g.X(0),y0=g.Y(0),lo=Math.min(b.p,b.P),hi=Math.max(b.p,b.P),qa=Math.min(b.q,b.Q),qb=Math.max(b.q,b.Q),up=b.P>b.p,M=big?ww:mw;
  g.raw(`<defs><pattern id="hx${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#eef1f2"/><rect width="2.2" height="7" fill="#7b8a90"/></pattern></defs>`);
  if(o.rev){g.area(end?[[0,0],[qa,0],[qa,lo],[0,lo]]:[[0,0],[cq,0],[cq,cp],[0,cp]],'#8b9aa0',.2);if(end){const A=[[0,lo],[qa,lo],[qa,hi],[0,hi]],B=[[qa,0],[qb,0],[qb,lo],[qa,lo]];g.area(up?A:B,'#b5521b',.42).area(up?B:A,`url(#hx${id})`,1);}}
  const top=big?(g.W<430?1.28:1.6):13;g.line([[F(0),0],[F(top),top]].map(([x,y])=>x<0?[0,big?1+1/o.e:PM]:[x,y]),'var(--blue)',2.6);
  const at=big?(o.e>1?1.36:.3):[1.1,6.3,3.9].find(y=>far(y,ys,1.2));g.text(F(at),at,'D','var(--blue)','start',8,-4,'m',1.2);
  const px=(x1,y1,x2,y2,c,w,z='')=>g.raw(`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" ${z}/>`),guide=(q,p,z)=>{px(x0,g.Y(p),g.X(q),g.Y(p),PC,1.7,z);px(g.X(q),g.Y(p),g.X(q),y0,QC,1.7,z);};
  guide(b.q,b.p,'stroke-dasharray="5 4"');if(k>.02)guide(cq,cp,'');
  /* 축의 값: 기준이 되는 값은 색을 채운 칸에 적는다. 가까운 두 값은 서로 밀어 놓는다 */
  const tag=(x,y,t,c,fill,a)=>{const w=f*(fill?String(t).replace(/[가-힣]/g,'00').replace(/[ .]/g,'').length*.56+(String(t).match(/[ .]/g)||[]).length*.3+.75:0),l=a==='end'?x-w:x-w/2;if(fill)g.raw(`<rect class="pill" x="${l}" y="${y-f*.98}" width="${w}" height="${f*1.36}" rx="4" fill="${c}"/>`);g.raw(`<text class="tg" x="${fill?l+w/2:x}" y="${y}" font-size="${f}" text-anchor="${fill?'middle':a}" style="fill:${fill?'#fff;stroke:none':c};font-weight:700">${t}</text>`);};
  const two=(a,z,m)=>{const d=Math.abs(a-z);return d>=m?[a,z]:a<z?[a-(m-d)/2,z+(m-d)/2]:[a+(m-d)/2,z-(m-d)/2];},base=o.calc&&!o.avg,yy=two(g.Y(b.p),g.Y(b.P),f*1.3),xx=two(g.X(b.q),g.X(b.Q),f*2),sm=g.W<430;
  tag(x0-6,yy[0]+f*.35,(base?'기준 ':'')+tr(b.p),PC,base,'end');tag(xx[0],y0+f*1.25,(base?'기준 ':'')+tr(b.q),QC,base,'middle');
  if(end){tag(x0-6,yy[1]+f*.35,tr(b.P),PC,0,'end');tag(xx[1],y0+f*1.25,tr(b.Q),QC,0,'middle');}
  if(o.calc&&o.avg){const mp=(b.p+b.P)/2,mq=(b.q+b.Q)/2;px(x0-5,g.Y(mp),x0+5,g.Y(mp),PC,3);px(g.X(mq),y0-5,g.X(mq),y0+5,QC,3);tag(x0-6,g.Y(mp)+f*.35,'평균 '+tr(mp),PC,1,'end');tag(g.X(mq),y0+f*1.25,(sm?'':'평균 ')+tr(mq),QC,1,'middle');}
  /* 바뀐 폭의 화살표와 변화율의 계산 */
  if(o.calc&&k>.05){const dx=18/(g.X(1)-x0),dy=16/(y0-g.Y(1));g.arrow(dx,b.p,dx,cp,PC).arrow(b.q,dy,cq,dy,QC);
   if(end){const d=o.avg?(b.p+b.P)/2:b.p,dq=o.avg?(b.q+b.Q)/2:b.q,rp=Math.abs(b.P-b.p)/d,rq=Math.abs(b.Q-b.q)/dq,pp=v=>nf(v*100)+'%',T=(x,y,t,c,a,z=1)=>g.raw(`<text x="${x}" y="${y}" font-size="${f*z}" text-anchor="${a}" style="${c?`fill:${c};`:''}font-weight:700">${t}</text>`);
    T(x0+30,(g.Y(b.p)+g.Y(b.P))/2+f*.35,`${up?'▲':'▼'} ${tr(Math.abs(b.P-b.p))} ÷ ${tr(d)} = ${pp(rp)}`,PC,'start',1.04);
    T(g.X(qa)-9,y0-f*.85,`${up?'▼':'▲'} ${tr(Math.abs(b.Q-b.q))} ÷ ${tr(dq)} = ${pp(rq)}`,QC,'end',1.04);
    const r=g.W-g.R;T(r,g.T+f*1.1,o.avg?'호탄력성(평균 기준)':'탄력성(처음 점 기준)','#52666d','end',1);
    T(r,g.T+f*2.9,`<tspan fill="${QC}">${pp(rq)}</tspan> ÷ <tspan fill="${PC}">${pp(rp)}</tspan> = ${nf(rq/rp,2)}`,'','end',1.42);}}
  if(o.rev&&end){const T=(y,t,c,z)=>g.raw(`<text x="${g.W-g.R}" y="${g.T+f*y}" font-size="${f*z}" text-anchor="end" style="fill:${c};font-weight:700">${t}</text>`),d=b.R1-b.R0,z=Math.abs(d)<1e-9;
   T(1.1,`총수입 ${M(b.R0)} → ${M(b.R1)}`,'#153b45',1);T(2.8,z?'변화 없음':`${d>0?'▲':'▼'} ${M(Math.abs(d))} ${d>0?'증가':'감소'}`,z?'#40545b':d>0?'#8c3f14':'#1f619c',1.35);
   const lab=(a,c,y1,y2,t,co)=>{const wd=g.X(c)-g.X(a),ht=g.Y(y1)-g.Y(y2),w=t.length*f*.7;if(wd<w||ht<f*1.5)return;const x=g.X((a+c)/2),y=g.Y((y1+y2)/2);g.raw(`<rect x="${x-w/2}" y="${y-f*.72}" width="${w}" height="${f*1.4}" rx="3" fill="#fff" opacity=".86"/><text x="${x}" y="${y+f*.35}" font-size="${f}" text-anchor="middle" style="fill:${co}">${t}</text>`);};
   lab(0,qa,lo,hi,(up?'+':'−')+M(up?b.gain:b.loss),up?'#8c3f14':'#40545b');lab(qa,qb,0,lo,(up?'−':'+')+M(up?b.loss:b.gain),up?'#40545b':'#8c3f14');}
  /* 곡선 위의 이동 */
  const len=Math.hypot(g.X(cq)-g.X(b.q),g.Y(cp)-g.Y(b.p)),u=len>26?1-8/len:0;if(u)g.arrow(b.q,b.p,b.q+(cq-b.q)*u,b.p+(cp-b.p)*u,'#153b45');
  g.dot(b.q,b.p,'#153b45',5.5,true);if(k>.02)g.dot(cq,cp,'#153b45',6);
  if(!big||!end){g.text(b.q,b.p,'처음','#40545b','start',9,-7);if(end)g.text(b.Q,b.P,'변화 후','#153b45','start',9,-7);}else{g.text(b.q,b.p,'처음','#40545b','start',9,14);g.text(b.Q,b.P,'변화 후','#153b45','start',9,-9);}
  g.done(`${o.name}. 가격 ${kw(b.p)}에서 ${kw(b.P)}, ${big?'판매량':'수요량'} ${tr(b.q)}에서 ${tr(b.Q)}`+(o.rev?`, 총수입 ${M(b.R0)}에서 ${M(b.R1)}`:''));},
 /* 값이 두 점의 범위를 벗어나도 화살표가 그래프 밖으로 나가지 않게 0과 1 사이로 자른다 */
 show(st){const x=st.s,big=x.view===2,k=Math.min(1,Math.max(0,big?S.r/x.r:(S.p1-x.p0)/(x.p1-x.p0))),M=big?ww:mw,kk=c=>(st.move||'').includes(c)?k:1;
  const A=big?mug(2,10):jean(x.p0,x.p1),B=big?mug(.5,10):jean(x.p1,x.p0),st0=b=>Math.abs(b.Q-b.q)/b.q/(Math.abs(b.P-b.p)/b.p),off=st.n<2;
  $('c0').textContent=big?'같은 점을 지나는 두 수요곡선에서 가격을 10% 올릴 때':'같은 두 점 사이에서 가격을 올릴 때와 내릴 때';
  $('key').hidden=false;$('key').innerHTML=st.rev?KEY:'<b style="color:#a5480f">가격</b>과 <b style="color:#2f6b2f">수요량</b>의 바뀐 폭(화살표)을 색을 채운 값으로 나누면 변화율이다.';
  $('t1').innerHTML=big?'완만한 곡선 <span>1만원에서 잰 탄력성 2</span>':`가격을 올릴 때 <span>${tr(x.p0)}만원 → ${tr(x.p1)}만원</span>`;$('t2').innerHTML=big?'가파른 곡선 <span>1만원에서 잰 탄력성 0.5</span>':`가격을 내릴 때 <span>${tr(x.p1)}만원 → ${tr(x.p0)}만원</span>`;
  $('w2').classList.toggle('off',off);
  /* 막대: 구한 탄력성을 지우지 않고 남긴다 */
  const V=big?[A.e,B.e]:[st0(A),st0(B),A.e],mx=Math.max(...V)>1.2?4.3:1.2,say=(e,up)=>cat(e)?((e<1)===up?'증가':'감소'):'변화 없음',got=b=>Math.abs(b.R1-b.R0)<1e-9?'변화 없음':`${M(Math.abs(b.R1-b.R0))} ${b.R1>b.R0?'증가':'감소'}`;
  const N=big?['완만한 곡선, 호탄력성','가파른 곡선, 호탄력성']:['올릴 때, 처음 점 기준','내릴 때, 처음 점 기준','두 방향 모두, 평균 기준'],E=big?[say(A.e,true),say(B.e,true)]:[say(V[0],true),say(V[1],false),cat(A.e)?`올리면 ${say(A.e,true)}, 내리면 ${say(A.e,false)}`:'변화 없음'],G=big?[got(A),got(B)]:[got(A),got(B),cat(A.e)?`올리면 ${got(A)}, 내리면 ${got(B)}`:'변화 없음'],good=big?[1,1]:[say(V[0],true)===dir(A),say(V[1],false)===dir(B),1];
  $('cmp').className=st.rev?'rev':'';$('cmp').innerHTML=`<div class="hd"><span>탄력성 비교</span><i><u style="left:${100/mx}%">1</u></i><span></span>${st.rev?'<span>탄력성으로 짐작한 총수입</span><span>실제 총수입</span>':''}</div>`+N.map((n,i)=>{const on=i<st.n&&(k>.999||!(st.move||'').includes(i>1?'ab':'ab'[i]));return `<div class="rw${i===2||big?' av':''}${on?'':' no'}"><span>${n}</span><i><s style="left:${100/mx}%"></s><b style="width:${on?V[i]/mx*100:0}%"></b></i><strong>${on?nf(V[i],2):'?'}</strong>${st.rev?`<span class="ex">${on?E[i]:''}</span><span class="${good[i]?'ys':'ng'}">${on?(good[i]?'✓ ':'✗ ')+G[i]:''}</span>`:''}</div>`;}).join('');
  const o={big,rev:st.rev,calc:!st.rev,avg:st.avg};this.panel('s1',A,{...o,k:kk('a'),e:2,F:big?p=>20*(1-2*(p-1)):p=>5-.4*p,name:$('t1').textContent});this.panel('s2',B,{...o,calc:o.calc&&!off,k:off?0:kk('b'),e:.5,F:big?p=>20*(1-.5*(p-1)):p=>5-.4*p,name:$('t2').textContent});},
 draw(S){
  if(App.mode==='show'){this.show(Steps.now());return;}
  const v=S.view,quiz=App.mode==='quiz',rev=!hiding(),b=v===2?mug(S.e,S.r):jean(S.p0,S.p1),on=b.e!==null,big=v===2;
  /* 비교할 곡선: 강의 문제에서 탄력성이 바뀐 경우 */
  const re=!big?null:quiz?LESSON.quiz[App.q].from.e:null,ref=re!==null&&Math.abs(re-S.e)>.04?re:null,g0=ref!==null&&on?mug(ref,S.r):null;
  const F=big?p=>20*(1-S.e*(p-1)):p=>5-.4*p,M=big?ww:mw,un=big?'개':'벌',sh=!hiding();
  $('vw').hidden=quiz;$('zn').textContent=App.mode==='own'?this.note:'';$('zn').hidden=!$('zn').textContent;
  $('c0').textContent=big?'머그컵의 수요곡선과 총수입':'청바지의 수요곡선과 총수입';$('key').hidden=!rev;$('key').innerHTML=KEY;
  /* 아래 칸의 높이가 달라지면 그래프의 크기도 달라지므로 먼저 그린다 */
  const chip=(n,x,l)=>`<div class="chip"><span>${n}</span><b>${x}</b>${l?`<em>${l}</em>`:''}</div>`,s0=!big&&on&&b.p>1e-9&&b.q>1e-9?Math.abs(b.Q-b.q)/b.q/(Math.abs(b.P-b.p)/b.p):null;
  $('ev').innerHTML=!sh?'<p class="wait">예측을 확인하면 탄력성과 총수입의 변화가 여기에 나타난다.</p>':!on?'<p class="wait">가격을 바꾸면 두 점 사이의 탄력성을 잴 수 있다.</p>'
   :'<div class="chips">'+chip('호탄력성',ef(b.e),S.e<.005&&big?'완전비탄력적':CAT[cat(b.e)+1])+(big?chip('1만원에서 잰 탄력성',tr(S.e,2)):'')+'</div>'
    +`<p class="sum"><span class="gn">늘어난 금액 ${M(b.gain)}</span> <span>−</span> <span class="ls">줄어든 금액 ${M(b.loss)}</span> <span>=</span> <b>총수입 ${Math.abs(b.R1-b.R0)<1e-9?'변화 없음':M(Math.abs(b.R1-b.R0))+(b.R1>b.R0?' 증가':' 감소')}</b></p>`;
  const g=Plot('c1',big?{x:[0,40],y:[0,2],xt:5,xt2:10,yt:.5,yf:x=>nf(x,1),yl:'가격(만원)',xl:'1주 판매량(개)'}:{x:[0,6],y:[0,14],xt:1,yt:2,yl:'가격(만원)',xl:'수요량(벌)'});
  if(g){const lo=Math.min(b.p,b.P),hi=Math.max(b.p,b.P),qa=Math.min(b.q,b.Q),qb=Math.max(b.q,b.Q),up=b.P>b.p,O='#b5521b';
   g.raw('<defs><pattern id="hx" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#eef1f2"/><rect width="2.2" height="7" fill="#7b8a90"/></pattern></defs>');
   if(rev){g.area([[0,0],[qa,0],[qa,lo],[0,lo]],'#8b9aa0',.2);if(on){const A=[[0,lo],[qa,lo],[qa,hi],[0,hi]],B=[[qa,0],[qb,0],[qb,lo],[qa,lo]];g.area(up?A:B,O,.42).area(up?B:A,'url(#hx)',1);}}
   const L=(e,c,w,x='')=>e<.005?g.line([[20,0],[20,2]],c,w,x):g.line([[20*(1+e),0],[20*(1-e),2]],c,w,x);
   if(ref!==null)L(ref,'var(--blue)',2,'stroke-dasharray="7 5" stroke-opacity=".6"');
   if(big)L(S.e,'var(--blue)',3);else g.line([[5,0],[0,PM]],'var(--blue)',3);
   /* 곡선의 이름은 두 점이 없는 쪽에 둔다 */
   const nm=(f,t,at,z)=>g.text(f(at),at,t,'var(--blue)','start',9,-4,z?'':'m',z?.95:1.3);
   if(!big){const at=[11.6,1.1,6.4,9,3.6].find(y=>Math.abs(y-b.p)>1.3&&Math.abs(y-b.P)>1.3)??11.6;nm(F,'D',at);}
   else{const w=(e,k)=>S.r>0?Math.max(k,1-.85/Math.max(e,.01)):Math.min(2-k,1+.8/Math.max(e,.01));nm(F,'D',w(S.e,.28));if(ref!==null)nm(p=>20*(1-ref*(p-1)),'탄력성 '+tr(ref),w(ref,.12),1);}
   g.drop(b.q,b.p,'#52666d');if(on)g.drop(b.Q,b.P,'#a5480f');
   if(g0&&!hiding()){g.dot(g0.Q,g0.P,'var(--blue)',5,true).text(g0.Q,g0.P,`${tr(g0.Q)}개`,'#174a7a','start',9,-6);}
   /* 가까운 두 점의 이름이 겹치지 않게 위쪽 점의 이름을 더 올린다 */
   const near=on?Math.max(0,20-Math.abs(g.Y(b.p)-g.Y(b.P))*14/g.fs):0,top=b.p>b.P?'p':'P';
   if(on){g.text(b.q,b.p,'처음','#40545b','start',9,-7-(top==='p'?near:0));g.text(b.Q,b.P,'변화 후','#8c3f14','start',10,-7-(top==='P'?near:0)-(g0&&Math.abs(g.X(g0.Q)-g.X(b.Q))<g.fs*6?15:0));}else g.text(b.q,b.p,'처음','#40545b','start',9,-7);
   if(rev&&on){const lab=(x0,x1,y0,y1,t,c)=>{const wd=g.X(x1)-g.X(x0),ht=g.Y(y0)-g.Y(y1);if(wd<=t.length*g.fs*.72||ht<=g.fs*1.7)return;const w=t.length*g.fs*.7;g.raw(`<rect x="${g.X((x0+x1)/2)-w/2}" y="${g.Y((y0+y1)/2)-g.fs*.72}" width="${w}" height="${g.fs*1.4}" rx="3" fill="#fff" opacity=".82"/>`).text((x0+x1)/2,(y0+y1)/2,t,c,'middle',0,5);};
    lab(0,qa,lo,hi,(up?'+':'−')+M(up?b.gain:b.loss),up?'#8c3f14':'#40545b');lab(qa,qb,0,lo,(up?'−':'+')+M(up?b.loss:b.gain),up?'#40545b':'#8c3f14');}
   g.dot(b.q,b.p,'#52666d',6,on);if(on)g.dot(b.Q,b.P,'#a5480f',6.5);
   g.done(on?`가격 ${kw(b.p)}에서 ${kw(b.P)}으로. ${big?'판매량':'수요량'} ${tr(b.q)}${un}에서 ${tr(b.Q)}${un}`:`가격 ${kw(b.p)}에서 ${tr(b.q)}${un}`);}
  $('padbox').hidden=!rev;
  if(rev){const pk=!big?6.25:S.e<.005?9:(1+1/S.e)/2,xm=big?2:PM,h=Plot('pad',{x:[0,xm],y:[0,big?40:20],xt:big?.5:2.5,yt:big?20:10,lw:2.4,right:12,top:26,xf:x=>tr(x),yl:'총수입(만원)',xl:'가격(만원)'});
   if(h){if(pk<xm)h.line([[pk,0],[pk,pk*F(pk)]],'#52666d',1.3,'stroke-dasharray="3 3"');h.fn(p=>p*Math.max(0,F(p)),0,xm,'var(--blue)',2.6,'',120);
    const c=Math.min(pk,xm);if(h.X(c)-h.X(0)>h.fs*4.6)h.text(c/2,0,'비탄력적','#40545b','middle',0,-6,'',.92);const zero=big&&S.e>.005?Math.min(xm,1+1/S.e):xm;if(h.X(zero)-h.X(c)>h.fs*3.4)h.text((c+zero)/2,0,'탄력적','#40545b','middle',0,-6,'',.92);
    h.dot(b.p,b.R0,'#52666d',4.5,on);if(on)h.dot(b.P,b.R1,'#a5480f',5);h.done(`가격에 따른 총수입. 처음 ${M(b.R0)}, 변화 후 ${M(b.R1)}`+(pk<xm?`. 가장 큰 가격 ${tr(pk)}만원`:''));}}
  const D=(x,y)=>{const m=mk(x,y);return m==='eq'?'<span class="eq">변화 없음</span>':`<span class="${m}">${m==='up'?'▲':'▼'} ${big&&(x>1e3||y>1e3)?nf(Math.abs(y-x)):tr(Math.abs(y-x))}</span>`;},W=x=>Math.round(x*10000);
  rows([big?['가격(원)',nf(W(b.p)),nf(W(b.P)),D(W(b.p),W(b.P))]:['가격(만원)',tr(b.p),tr(b.P),D(b.p,b.P)],[big?'판매량(개)':'수요량(벌)',tr(b.q),tr(b.Q),D(b.q,b.Q)],big?['총수입(원)',nf(W(b.R0)),nf(W(b.R1)),D(W(b.R0),W(b.R1))]:['총수입(만원)',tr(b.R0),tr(b.R1),D(b.R0,b.R1)]]);
  const c=on?cat(b.e):0,gu=b.P>b.p,zero=big&&S.e<.005;
  read(!on?['<b>변화 없음:</b> 가격이 그대로이면 탄력성을 잴 수 없다.']:[zero?'<b>완전비탄력적:</b> 가격이 변해도 판매량이 그대로이다. 총수입은 가격과 같은 비율로 변한다.':c===0?'<b>단위탄력적:</b> 두 변화율이 같아 늘어난 금액과 줄어든 금액이 같다.':`<b>${CAT[c+1]}:</b> 수요량의 변화율이 가격의 변화율보다 ${c>0?'크다':'작다'}. 가격을 ${gu?'올리면':'내리면'} 총수입이 ${(c>0)===gu?'줄어든다':'늘어난다'}.`,
   big&&!zero&&cat(S.e)!==c?`<b>두 탄력성의 차이:</b> 1만원에서 잰 탄력성은 ${tr(S.e)}이지만, 가격이 ${Math.abs(S.r)}% 변하면 두 점 사이의 탄력성은 ${ef(b.e)}이다. 총수입의 방향은 호탄력성을 따른다.`:null,
   big?null:'<b>총수입이 가장 큰 가격:</b> 탄력성이 1인 6.25만원이다. 비용을 빼지 않았으므로 이윤이 가장 큰 가격은 아니다.']);
  $('calc').innerHTML=!on?'<p>가격이 그대로이다.</p>':(big?`<p>${gu?'인상':'인하'} 뒤의 판매량 = 20 × (1 ${gu?'−':'+'} ${tr(S.e)} × ${tr(Math.abs(b.P-1),2)}) = ${tr(b.Q)}개</p>`:s0!==null?`<p>처음 점 기준 = 수요량 ${pc(Math.abs(b.Q-b.q)/b.q*100)} ÷ 가격 ${pc(Math.abs(b.P-b.p)/b.p*100)} = ${nf(s0,2)}</p>`:'<p>처음 가격이나 수요량이 0이면 처음 점을 기준으로 변화율을 구할 수 없다.</p>')
   +`<p>호탄력성 = ${big?'판매량':'수요량'} ${pc(b.dq)} ÷ 가격 ${pc(b.dp)} = ${ef(b.e)} (변화율은 두 점의 평균 기준)</p><p>총수입 = ${big?ww(b.P):mw(b.P)} × ${tr(b.Q)}${un} = ${M(b.R1)}</p>`;
 }
};
Object.assign(window.labTest,{jean,mug});
