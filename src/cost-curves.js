/* 제6장 비용곡선. 보기 1: 치즈 포장 회사의 생산표(강의안 5번 표와 차트 자료)와 비용표(7번), 네 비용곡선(8번). 보기 2: 평균과 한계(8번의 간식 가격, 노트의 학점).
   표의 값을 점으로 찍고 직선으로 잇는다. 한계비용은 강의안처럼 그 행의 생산량에 찍는다. 금액 1은 천원이다(강의안의 1달러를 1,000원으로 적었다). */
const OQ=[0,100,207,321,444,558,664,762,854,939,1019,1092,1161,1225,1284,1339,1390,1438,1483,1525,1564,1600,1633,1665,1695,1723,1749,1773,1795,1815,1833,1850,1866,1881,1895,1908,1920,1931,1934,1834];
const MPQ=OQ.map((q,i)=>i?q-OQ[i-1]:null),cMC='#b5521b',cAT='#087d80',cAV='#1f619c',cAF='#7d5600',cIN='#153b45',NMAX=39;
/* 근로자 n명의 비용. 생산량이 0이면 평균비용이, 생산량이 늘지 않으면 한계비용이 없다(null). */
const cost=(n,w,fc)=>{const q=OQ[n],vc=w*n,tc=vc+fc;return{n,q,mp:MPQ[n],vc,fc,tc,atc:q?tc/q:null,avc:q?vc/q:null,afc:q?fc/q:null,mc:n&&MPQ[n]>0?w/MPQ[n]:null};};
/* 평균비용이 가장 낮은 근로자 수. 분수로 비교해 반올림의 영향을 받지 않는다. */
const lowest=(w,fc)=>{let b=1;for(let n=2;n<NMAX;n++)if((w*n+fc)*OQ[b]<(w*b+fc)*OQ[n])b=n;return b;};
const head=v=>v==null?'–':nf(v*1000),avg=(v,d=1)=>v==null?'–':nf(v*1000,d),cw=v=>nf(v*1000)+'원',ca=(v,d=1)=>nf(v*1000,d)+'원',mw=v=>man(v)+'만원';
/* 두 평균이 0.1원 단위에서 같아 보이면 자릿수를 늘린다 */
const digits=(a,b)=>{let d=1;while(d<4&&a!==b&&(a*1000).toFixed(d)===(b*1000).toFixed(d))d++;return d;};
/* 표의 한 행에 해당하는 작은 점 */
const pt=(g,x,y,c)=>g.raw(`<circle cx="${g.X(x).toFixed(1)}" cy="${g.Y(y).toFixed(1)}" r="2.9" fill="${c}"/>`);
/* 보기 2: 값 네 개와 그때까지의 평균 */
const KIND={snack:{h:'간식을 하나씩 더 살 때의 평균 가격',x:['감자칩','캔디바','세 번째','네 번째'],y:'가격(원)',top:6000,t:1000,f:v=>nf(v*1000),s:v=>nf(v*1000)+'원',one:'새로 산 간식의 가격',m:1000},
 gpa:{h:'학기마다 받은 성적과 전체 평균 학점',x:['1학기','2학기','3학기','4학기'],y:'학점',top:5,t:1,f:v=>nf(v),s:v=>String(+v.toFixed(3)).replace(/^(\d+)$/,'$1.0'),one:'그 학기의 성적',m:1}};
const items=o=>o.u==='gpa'?[3,3,o.a,o.b]:[3,1,o.a,o.b],mean=(z,k)=>z.slice(0,k).reduce((a,b)=>a+b,0)/k;
const RISE=['▲ 상승','변화 없음','▼ 하락'];
const F3=t=>({up:t,eq:t,dn:t}),wsl=(only,min,max)=>({view:1,k:'n',t:'근로자 수',h:'하루에 일하는 사람의 수이다.',u:'명',c:cIN,min,max,step:1,lo:String(min),hi:String(max),only});
const LESSON={
 base:{view:1,n:20,w:72,fc:200,a:5,b:4,m:2,u:'snack'},first:v=>v===1?{n:7,w:90,fc:100}:{a:3.5,b:3},
 get sliders(){return S.u==='gpa'&&S.view===2?[]:LESSON.bars;},
 bars:[wsl('free',0,39),wsl('own',1,37),wsl('quiz',0,39),wsl('show',0,39),
  {view:1,k:'w',t:'일당',h:'근로자 한 명이 하루 5시간 일한 일당이다.',u:'만원',m:.1,dg:1,c:cMC,min:5.4,max:10.8,step:.2,lo:'5.4',hi:'10.8'},
  {view:1,k:'fc',t:'고정비용',h:'생산량과 관계없이 드는 하루 비용이다.',u:'만원',m:.1,dg:1,c:cAT,min:0,max:40,step:5,lo:'0',hi:'40'},
  {view:2,k:'m',t:'산 간식의 수',h:'감자칩 3,000원과 캔디바 1,000원을 먼저 산다.',u:'개',c:cIN,min:2,max:4,step:1,lo:'2',hi:'4',only:'free'},
  {view:2,k:'a',t:'세 번째 간식의 가격',h:'감자칩 3,000원과 캔디바 1,000원 다음에 산다.',u:'원',m:1000,c:cMC,min:0,max:6000,step:500,lo:'0',hi:'6,000'},
  {view:2,k:'b',t:'네 번째 간식의 가격',h:'세 번째 간식 다음에 산다.',u:'원',m:1000,c:cMC,min:0,max:6000,step:500,lo:'0',hi:'6,000'}],
 events:[['4명 (강의)',{view:1,n:4,w:72,fc:200}],['10명 (강의)',{view:1,n:10,w:72,fc:200}],['39명 (강의)',{view:1,n:39,w:72,fc:200}],['고정비용이 0원',{view:1,n:17,w:72,fc:0}],
  ['5,000원 오렌지 (강의)',{view:2,a:5,m:3}],['500원 오렌지 (강의)',{view:2,a:.5,m:3}],['공짜 간식 두 개',{view:2,a:0,b:0,m:4}],['평균과 같은 가격',{view:2,a:2,b:2,m:4}]],
 get free(){return '<h2 style="margin:12px 0 0">조건 고르기</h2><div class="evs">'+this.events.map((e,i)=>e[1].view===S.view?`<button data-ev="${i}">${e[0]}</button>`:'').join('')+'</div>'+(S.view===1?'<p class="lab-note">가격에 따른 생산량과 이윤은 ‘시장가격과 기업의 선택’에서 이어진다.</p>':'');},
 cond:(T,v)=>v===1?`근로자 ${nf(T.n)}명, 일당 ${won(T.w)}, 고정비용 ${T.fc?won(T.fc):'0원'}`:`세 번째 간식 ${cw(T.a)}, 네 번째 간식 ${cw(T.b)}`,
 ownText:v=>v===1?'<b>한 명을 더 고용</b>한다. 가장 낮은 생산량은 일당 7만 2천 원, 고정비용 20만 원인 처음과 비교한다.':'감자칩 3,000원과 캔디바 1,000원을 산 뒤이다.',
 target:(T,v)=>v===1?{...T,n:T.n+1}:{...T,m:4},
 own(T,v){
  if(v===2){const z=items(T),A=mean(z,2),B=mean(z,3),C=mean(z,4),t=(x,p,q,s)=>`${s} 간식 ${cw(x)}${x===p?'은 그때까지의 평균과 같다. 평균은 변하지 않는다.':`은 그때까지의 평균 ${cw(p)}보다 ${x>p?'비싸다':'싸다'}. 평균은 ${cw(q)}이 된다.`}`,g=(x,k)=>{const d=x*k-z.slice(0,k).reduce((a,b)=>a+b,0);return Math.abs(d)<1e-9?'eq':d>0?'up':'dn';};
   return[{n:'세 번째를 산 뒤의 평균',q:'세 번째를 사면 평균은?',k:'p',a:g(T.a,2),fb:F3(t(T.a,A,B,'세 번째'))},{n:'네 번째를 산 뒤의 평균',q:'네 번째를 사면 평균은?',k:'p',a:g(T.b,3),fb:F3(t(T.b,B,g(T.b,3)==='eq'?B:C,'네 번째'))}];}
  const n=Math.round(T.n),x=cost(n,T.w,T.fc),y=cost(n+1,T.w,T.fc),k=lowest(T.w,T.fc),z=lowest(72,200),d=digits(x.atc,y.atc),up=y.tc*x.q>x.tc*y.q;
  const f1=`${n+1}명째의 한계생산물 ${nf(y.mp)}개는 ${n}명째의 ${nf(x.mp)}개보다 ${y.mp>x.mp?'많다':'적다'}. 일당은 같으므로 한계비용은 ${y.mp>x.mp?'내려간다':'오른다'}.`,
   f2=`${n+1}명째의 한계비용 ${cw(y.mc)}은 지금까지의 평균총비용 ${ca(x.atc)}보다 ${up?'높다':'낮다'}. 평균은 ${ca(y.atc,d)}으로 ${up?'오른다':'내려간다'}.`,
   f3=`고정비용이 일당에 비해 클수록 많다. 처음은 1,019개, 이 조건은 ${nf(OQ[k])}개이다.`;
  return[{n:'한계비용',q:'한계비용은?',k:'p',a:y.mp>x.mp?'dn':y.mp<x.mp?'up':'eq',fb:F3(f1)},{n:'평균총비용',q:'평균총비용은?',k:'p',a:up?'up':'dn',fb:F3(f2)},
   {n:'평균총비용이 가장 낮은 생산량',q:'평균총비용이 가장 낮은 생산량은?',a:k>z?'up':k<z?'dn':'eq',fb:F3(f3)}];},
 quiz:[
  {t:'근로자를 20명에서 <b>30명으로</b> 늘린다. 기계와 건물은 그대로이다.',set:{n:30},wide:true,
   ask:[{n:'한계생산물',q:'한계생산물은?',a:'dn',fb:{up:'기계와 건물이 그대로이므로 근로자가 늘수록 한 사람이 쓸 수 있는 기계가 줄어든다.',eq:'한 명이 더해 주는 생산량은 20명째 39개, 30명째 18개로 다르다.'}},
    {n:'총생산량',q:'총생산량은?',a:'up',fb:{dn:'한계생산물이 줄어도 0보다 크면 총생산량은 늘어난다. 30명째도 18개를 더 만든다.',eq:'한 명이 더해 주는 생산량이 0일 때에만 변하지 않는다.'}}],
   why:'한계생산물은 39개에서 18개로 줄지만 총생산량은 1,564개에서 1,833개로 늘어난다. 총생산량은 한계생산물이 <b>0보다 작을 때</b> 줄어든다.',cases:[['39명까지 늘리면',{n:39}]]},
  {t:'감자칩 3,000원, 캔디바 1,000원, 오렌지 500원을 사서 평균 가격이 1,500원이다. 여기에 <b>1,000원짜리 간식</b>을 하나 더 산다.',from:{view:2,a:.5,b:1,m:3},set:{m:4},
   ask:[{n:'평균 가격',q:'평균 가격은?',k:'p',a:'dn',fb:{up:'바로 앞에 산 500원보다 비싸지만 지금까지의 평균 1,500원보다는 싸다. 평균과 비교해야 한다.',eq:'평균은 새 값이 지금까지의 평균과 같을 때에만 변하지 않는다.'}}],
   why:'새로 더한 값이 <b>지금까지의 평균</b>보다 낮으면 평균은 내려간다. 바로 앞의 값보다 높아졌는지는 상관이 없다. 평균은 1,375원이 된다.',cases:[['1,500원짜리를 사면',{b:1.5}],['2,000원짜리를 사면',{b:2}]]},
  {t:'1·2학기의 평균 학점은 3.0이고, 3학기에 4.5를 받아 전체 평균이 3.5가 되었다. <b>4학기에는 4.0</b>을 받았다. 학기마다 이수 학점은 같다.',from:{view:2,u:'gpa',a:4.5,b:4,m:3},set:{m:4},
   ask:[{n:'전체 평균 학점',q:'전체 평균은?',k:'p',a:'up',fb:{dn:'지난 학기의 4.5보다 낮지만 지금까지의 평균 3.5보다는 높다. 평균과 비교해야 한다.',eq:'평균은 새 성적이 지금까지의 평균 3.5와 같을 때에만 변하지 않는다.'}}],
   why:'이번 학기의 성적이 <b>지금까지의 평균</b>보다 높으면, 지난 학기보다 떨어졌어도 전체 평균은 오른다. 평균은 3.625가 된다.'},
  {t:'고정비용이 <b>30만 원</b>인 공장이다. 근로자를 6명에서 <b>10명으로</b> 늘린다.',from:{n:6,fc:300},set:{n:10},
   ask:[{n:'한계비용',q:'한계비용은?',k:'p',a:'up',fb:{dn:'한계생산물이 106개에서 80개로 줄었다. 같은 일당으로 덜 만들므로 한 개를 더 만드는 비용은 오른다.',eq:'일당은 같지만 한 명이 더 만드는 양이 줄었다.'}},
    {n:'평균가변비용',q:'평균가변비용은?',k:'p',a:'up',fb:{dn:'한계비용이 이미 평균가변비용보다 높다. 평균보다 높은 값을 더하면 평균은 오른다.',eq:'새로 더한 한계비용이 평균가변비용과 같을 때에만 변하지 않는다.'}},
    {n:'평균총비용',q:'평균총비용은?',k:'p',a:'dn',fb:{up:'한계비용이 오르고 있어도 평균총비용보다 낮으면 평균총비용은 내려간다. 10명째의 한계비용도 900원으로 1,001원보다 낮다.',eq:'한계비용이 평균총비용보다 낮으므로 평균총비용은 내려간다.'}}],
   why:'평균은 한계비용이 오르는지가 아니라 한계비용이 <b>평균보다 높은지</b>에 따라 움직인다. 같은 한계비용이 평균가변비용보다는 높고 평균총비용보다는 낮아서 두 평균이 반대로 움직인다.'},
  {t:'4번의 공장에서 10명이 일할 때 평균총비용은 1,001.0원이다. 11명째의 한계비용은 <b>986원</b>, 12명째의 한계비용은 <b>1,043원</b>이다.',from:{n:10,fc:300},set:{n:12},
   ask:[{n:'11명이 될 때의 평균총비용',q:'11명이 되면 평균총비용은?',k:'p',a:'dn',fb:{up:'986원은 지금까지의 평균 1,001.0원보다 낮다. 평균보다 낮은 값을 더하면 평균은 내려간다.',eq:'986원은 1,001.0원과 다르므로 평균이 조금 움직인다.'}},
    {n:'12명이 될 때의 평균총비용',q:'다시 12명이 되면 평균총비용은?',k:'p',a:'up',fb:{dn:'1,043원은 11명까지의 평균 1,000.0원보다 높다. 평균보다 높은 값을 더하면 평균은 오른다.',eq:'1,043원은 11명까지의 평균 1,000.0원과 다르다.'}}],
   why:'평균총비용은 1,000.0원까지 내려갔다가 1,002.6원으로 오른다. 한계비용이 평균총비용을 <b>넘어서는 곳</b>에서 평균총비용이 가장 낮다. 두 곡선이 그곳에서 만나는 것은 우연이 아니다.'},
  {t:'임대료가 내려 고정비용이 20만 원에서 <b>10만 원으로</b> 줄어든다. 일당은 그대로이다. 근로자 수가 같을 때를 비교한다.',from:{n:17},set:{fc:100},low:true,
   ask:[{n:'한계비용',q:'한계비용은?',k:'p',a:'eq',fb:{dn:'고정비용은 한 개를 더 만들어도 늘어나지 않는 비용이다. 총비용의 변화는 일당뿐이다.',up:'한계비용은 총비용의 변화로 구한다. 고정비용은 변화에 들어가지 않는다.'}},
    {n:'평균총비용',q:'평균총비용은?',k:'p',a:'dn',fb:{up:'같은 생산량에 드는 총비용이 10만 원 줄었다.',eq:'평균총비용에는 평균고정비용이 들어 있다.'}},
    {n:'평균총비용이 가장 낮은 생산량',q:'평균총비용이 가장 낮은 생산량은?',a:'dn',fb:{up:'평균총비용곡선이 내려오면 그대로인 한계비용곡선과 더 일찍 만난다.',eq:'한계비용곡선은 그대로인데 평균총비용곡선이 내려오므로 만나는 곳이 달라진다.'}}],
   why:'한계비용은 그대로이고 평균총비용만 내려간다. 한계비용이 평균총비용을 더 일찍 넘어서므로 가장 낮은 생산량이 1,019개에서 854개로 줄어든다.',cases:[['고정비용이 0원이면',{fc:0}]]},
  {t:'일당이 7만 2천 원에서 <b>9만 원으로</b> 오른다. 고정비용은 그대로이다. 근로자 수가 같을 때를 비교한다.',from:{n:17},set:{w:90},low:true,
   ask:[{n:'한계비용',q:'한계비용은?',k:'p',a:'up',fb:{dn:'한 명을 더 고용하는 비용이 늘었고 한계생산물은 그대로이다.',eq:'일당은 근로자를 늘릴 때마다 드는 비용이므로 한계비용에 들어간다.'}},
    {n:'평균가변비용이 가장 낮은 생산량',q:'평균가변비용이 가장 낮은 생산량은?',a:'eq',fb:{up:'한계비용과 평균가변비용이 같은 비율로 올라 만나는 곳은 그대로이다.',dn:'한계비용과 평균가변비용이 같은 비율로 올라 만나는 곳은 그대로이다.'}},
    {n:'평균총비용이 가장 낮은 생산량',q:'평균총비용이 가장 낮은 생산량은?',a:'dn',fb:{up:'고정비용은 그대로인데 한계비용이 올라 평균총비용을 더 일찍 넘어선다.',eq:'평균총비용에는 오르지 않은 고정비용이 들어 있어 한계비용보다 적게 오른다.'}}],
   why:'한계비용과 평균가변비용은 똑같이 25% 올라 평균가변비용이 가장 낮은 생산량은 558개 그대로이다. 평균총비용은 그보다 적게 오르므로 한계비용이 더 일찍 넘어선다. 가장 낮은 생산량은 1,019개에서 939개로 줄어든다.'}],
 /* 단계별 설명: 강의안의 조건에서 근로자를 한 명씩 늘리다가 멈추는 곳 */
 stops:[
  {n:1,k:'평균총비용의 첫 점',t:'1명이 100개를 만든다. 총비용 27만 2천 원을 100개로 나눈 2,720원이 평균총비용곡선의 첫 점이다.'},
  {n:2,k:'한계비용의 계산',t:'2명째는 107개를 더 만들고 총비용은 7만 2천 원 늘어난다. 7만 2천 원을 107개로 나눈 673원이 한계비용이다.'},
  {n:4,k:'한계비용이 가장 낮다',t:'4명째의 한계생산물이 123개로 가장 많다. 그래서 한계비용은 585원으로 가장 낮다.'},
  {n:5,k:'평균가변비용이 가장 낮다',t:'한계비용이 오르기 시작했지만 632원은 평균가변비용 649원보다 낮다. 그래서 평균가변비용은 645원으로 더 내려가고, 여기가 가장 낮다.'},
  {n:10,k:'평균총비용이 가장 낮다',t:'10명째의 한계비용 900원은 평균총비용 903.1원보다 조금 낮다. 그래서 평균총비용은 902.8원으로 더 내려가고, 여기가 가장 낮다.'},
  {n:17,k:'두 평균이 모두 오른다',t:'11명째부터는 한계비용이 두 평균보다 높아서 두 평균이 모두 오른다. 한계비용이 평균을 넘어서는 곳에서 그 평균이 가장 낮다.'}],
 draw(S){const v=S.view,quiz=App.mode==='quiz',show=App.mode==='show';$('vw').hidden=quiz||show;for(const i of ['m1a','m1b','m1c'])$(i).hidden=v!==1;$('m2').hidden=v!==2;$('one').hidden=App.mode!=='free'||v!==1;
  if(v===2){drawMean(S);return;}
  const own=App.mode==='own',veil=own&&!App.checked,N=veil?Math.round(T.n)+1:Math.max(0,Math.min(NMAX,Math.floor(S.n+1e-6))),Z=quiz?LESSON.quiz[App.q]:null,w=S.w,fc=S.fc,x=cost(N,w,fc),y=N?cost(N-1,w,fc):null;
  const b0=quiz?{...LESSON.base,...Z.from}:LESSON.base,wide=N>20||!!Z?.wide,xm=wide?40:20,I=Array.from({length:N+1},(_,i)=>i);
  /* 생산 */
  let g=Plot('c1',{x:[0,xm],y:[0,2000],xt:xm/4,yt:1000,lw:3.4,top:12,yl:'',xl:'근로자 수(명)'});
  if(g){g.line(I.map(i=>[i,OQ[i]]),cIN,2.4);if(!wide)I.forEach(i=>pt(g,i,OQ[i],cIN));g.dot(N,OQ[N],cIN,6,true).text(xm,0,`${N}명 ${nf(OQ[N])}개`,cIN,'end',0,-8);g.done(`총생산량. 근로자 ${N}명, ${nf(OQ[N])}개`);}
  g=Plot('c2',{x:[0,xm],y:[N===NMAX?-100:0,N===NMAX?200:150],xt:xm/4,yt:N===NMAX?100:50,lw:2.9,top:12,yl:'',xl:'근로자 수(명)'});
  if(g){const h=.38;if(N===NMAX)g.line([[0,0],[xm,0]],'#52666d',1.2);for(const i of I.slice(1))g.area([[i-h,0],[i+h,0],[i+h,MPQ[i]],[i-h,MPQ[i]]],i===N?cIN:'#9db4b9',1);
   if(N){g.text(xm,N===NMAX?200:150,`${N}명째 ${nf(MPQ[N])}개`,cIN,'end',0,8);}g.done(`한계생산물. ${N}명째 ${N?nf(MPQ[N]):'없음'}개`);}
  /* 표: 지금의 행과 바로 앞의 행 */
  const d=y&&y.atc&&x.atc?digits(x.atc,y.atc):1,dv=y&&y.avc&&x.avc?digits(x.avc,y.avc):1,Q='?',row=(c,cl)=>`<tr${cl?` class="${cl}"`:''}><td>${c.n}명</td><td>${nf(c.q)}</td>${veil?`<td class="wd">${Q}</td><td class="wd">${Q}</td><td>${Q}</td><td>${Q}</td><td>${Q}</td>`:`<td class="wd">${man(c.vc)}</td><td class="wd">${man(c.fc)}</td><td>${man(c.tc)}</td><td>${avg(c.avc,dv)}</td><td>${avg(c.atc,d)}</td>`}</tr>`;
  const ar=(a,b)=>a==null||b==null?'':a===b?'<span class="eq">그대로</span>':b>a?'<span class="up">▲ 상승</span>':'<span class="dn">▼ 하락</span>',same=(a,b)=>Math.abs(a-b)<1e-12?a:b;
  $('tb').innerHTML=(y?row(y):'')+row(x,'now2')+(y?`<tr class="df"><td>차이</td><td>${nf(x.q-y.q)}</td>${veil?`<td class="wd">${Q}</td><td class="wd">${Q}</td><td>${Q}</td><td></td><td></td>`:`<td class="wd">${man(w)}</td><td class="wd">0</td><td>${man(w)}</td><td>${ar(y.avc,same(y.avc,x.avc))}</td><td>${ar(y.atc,x.atc)}</td>`}</tr>`:'');
  $('st').innerHTML=veil?'생산량은 미리 볼 수 있다. 비용은 예측을 확인하면 나타난다.':!N?'생산량이 0이면 나눌 수 없으므로 평균비용이 없다. 고정비용은 그래도 든다.':x.mp<=0?`39명째는 생산량이 ${nf(-x.mp)}개 줄어 한계비용을 계산하는 뜻이 없다. 비용곡선은 38명까지만 그린다.`:`한계비용 = 총비용의 차이 ${won(w)} ÷ 생산량의 차이 ${nf(x.mp)}개 = <b>${cw(x.mc)}</b>`;
  /* 비용곡선. 표의 높이가 정해진 뒤에 그린다 */
  g=Plot('c3',{x:[0,2000],y:[0,3000],xt:500,yt:500,lw:3.4,top:12,yf:v=>nf(v),yl:'',xl:'하루 생산량(개)',right:94});
  const C=[['atc','ATC',cAT,2.4,''],['avc','AVC',cAV,2,'stroke-dasharray="8 4"'],['afc','AFC',cAF,1.8,'stroke-dasharray="2 4"'],['mc','MC',cMC,3,'']],path=(k,a,b,W,FC)=>{const p=[];for(let i=a;i<=b;i++){const c=cost(i,W,FC);if(c[k]!=null)p.push([c.q,c[k]*1000]);}return p;};
  if(g){if(veil)g.text(1000,1500,'예측을 확인하면 비용곡선이 그려진다','#52666d','middle');
   else{const full=own||(quiz&&Z.low),M=Math.min(N,NMAX-1),nw=Math.abs(w-b0.w)>.05,nf0=Math.abs(fc-b0.fc)>.05,lo=lowest(Math.round(w),Math.round(fc)),lv=lowest(Math.round(w),0),hi=own?Math.max(M,20):M;
    if((nw||nf0)&&M>1){g.line(path('atc',1,hi,b0.w,b0.fc),cAT,1.5,'stroke-opacity=".55" stroke-dasharray="2 4"');if(nw){g.line(path('mc',1,hi,b0.w,b0.fc),cMC,1.5,'stroke-opacity=".55" stroke-dasharray="2 4"');if(quiz)g.line(path('avc',1,hi,b0.w,b0.fc),cAV,1.5,'stroke-opacity=".5" stroke-dasharray="2 4"');}
     if(full){const j=lowest(b0.w,b0.fc);g.dot(OQ[j],cost(j,b0.w,b0.fc).atc*1000,cAT,4,true);}}
    if(own&&hi>M)for(const [k,,c,u] of C)g.line(path(k,M,hi,w,fc),c,u,'stroke-opacity=".3"');
    for(const [k,,c,u,d] of C){const p=path(k,1,M,w,fc);g.line(p,c,u,d);if(M<=17)p.forEach(a=>a[1]<=3000&&pt(g,a[0],a[1],c));}
    /* 지나온 최저점. 이름표는 끝점의 이름표와 겹치면 위로 올린다 */
    let tag=null;
    if(M>4)g.dot(OQ[4],cost(4,w,fc).mc*1000,cMC,4.5);if(M>lv)g.dot(OQ[lv],cost(lv,w,fc).avc*1000,cAV,4.5);
    if((M>lo||full)&&lo<=hi&&fc>.05){const c=cost(lo,w,fc);g.dot(c.q,c.atc*1000,cAT,4.5);if(full||App.mode==='free')tag={x:g.X(c.q),y:g.Y(c.atc*1000)-g.fs*.85,t:`ATC 최저 ${nf(c.q)}개`};}
    if(quiz&&App.q===6){const c=cost(lv,w,fc);g.text(c.q,c.avc*1000,`AVC 최저 ${nf(c.q)}개`,cAV,'middle',-6,30);}
    if(M){const e=cost(M,w,fc),L=C.map(([k,t,c])=>({t,c,v:e[k]*1000})).map(o=>({...o,y:g.Y(Math.min(o.v,3000)),over:o.v>3000})).sort((a,b)=>a.y-b.y||(a.t==='MC'?-1:1)),gap=g.fs*1.12,floor=g.H-g.B-7;
     L.forEach((o,i)=>{o.z=i?Math.max(o.y,L[i-1].z+gap):Math.max(o.y,g.T+g.fs*.4);});for(let i=L.length-1;i>=0;i--)L[i].z=Math.min(L[i].z,i<L.length-1?L[i+1].z-gap:floor);
     const X=g.X(e.q);for(const o of L){if(!o.over)g.dot(e.q,o.v,o.c,5.5,true);g.raw(`<text x="${o.over?g.W-3:X+10}" y="${o.z+g.fs*.34}" text-anchor="${o.over?'end':'start'}" font-size="${g.fs}" style="fill:${o.c};font-weight:700">${o.t} ${nf(o.v)}${o.over?' ↑':''}</text>`);}
     if(tag){const h=g.fs*3.9;if(tag.x+h>X+6&&tag.x-h<X+g.fs*7)for(const o of [...L].reverse())if(Math.abs(o.z+g.fs*.34-tag.y)<gap*1.05)tag.y=o.z+g.fs*.34-gap*1.1;}}
    if(tag)g.raw(`<text x="${tag.x}" y="${tag.y}" font-size="${g.fs}" text-anchor="middle" style="fill:${cAT}">${tag.t}</text>`);}
   g.done(veil?'비용곡선은 예측을 확인하면 나타난다':`비용곡선. 근로자 ${N}명, 한계비용 ${head(x.mc)}원, 평균총비용 ${avg(x.atc)}원`);}
  if(veil||show){rows([]);read([]);$('calc').innerHTML='';return;}
  /* 결과 */
  const A=own?cost(N-1,w,fc):quiz?cost(b0.n,b0.w,b0.fc):cost(LESSON.base.n,72,200),k0=own||!quiz?lowest(72,200):lowest(b0.w,b0.fc),k1=lowest(Math.round(w),Math.round(fc)),dl=(a,b,p,s=1)=>a==null||b==null?'':delta(a*s,b*s,p),da=digits(A.atc??0,x.atc??0);
  const brief=own||(quiz&&Z.low);
  rows([...(brief?[]:[['총생산량(개)',nf(A.q),nf(x.q),delta(A.q,x.q,0)],['한계생산물(개)',A.mp==null?'–':nf(A.mp),x.mp==null?'–':nf(x.mp),A.mp==null||x.mp==null?'':delta(A.mp,x.mp,0)]]),['한계비용(원)',head(A.mc),head(x.mc),dl(A.mc,x.mc,0,1000)],
   ['평균가변비용(원)',avg(A.avc),avg(x.avc),dl(A.avc,x.avc,1,1000)],['평균총비용(원)',avg(A.atc,da),avg(x.atc,da),dl(A.atc,x.atc,da,1000)],...(quiz&&!Z.low?[]:[['ATC 최저 생산량(개)',nf(OQ[k0]),nf(OQ[k1]),delta(OQ[k0],OQ[k1],0)]]),...(quiz&&App.q===6?[['AVC 최저 생산량(개)',nf(OQ[lowest(b0.w,0)]),nf(OQ[lowest(Math.round(w),0)]),delta(OQ[lowest(b0.w,0)],OQ[lowest(Math.round(w),0)],0)]]:[])]);
  const ups=x.mc!=null&&y&&y.atc?x.mc>y.atc:null;
  read([ups==null?null:`<b>평균총비용:</b> 한계비용 ${cw(x.mc)}이 앞의 평균 ${ca(y.atc)}보다 ${ups?'높아 평균이 오른다':'낮아 평균이 내려간다'}.`,x.mc!=null&&y&&y.avc?`<b>평균가변비용:</b> 앞의 평균 ${ca(y.avc)}보다 ${x.mc>y.avc?'높아 오른다':'낮아 내려간다'}.`:null,fc<.05&&N?'<b>고정비용 0원:</b> 평균총비용과 평균가변비용이 같다.':null,own?`<b>가장 낮은 생산량:</b> 처음은 일당 7만 2천 원, 고정비용 20만 원일 때이다.`:null]);
  $('calc').innerHTML=N?`<p>총비용 = 일당 ${won(w)} × ${N}명 + 고정비용 ${fc>.05?won(fc):'0원'} = ${won(x.tc)}</p><p>평균총비용 = ${won(x.tc)} ÷ ${nf(x.q)}개 = ${ca(x.atc,d)}</p><p>평균총비용 = 평균가변비용 ${ca(x.avc)} + 평균고정비용 ${ca(x.afc)}</p>`:`<p>총비용 = 고정비용 ${fc>.05?won(fc):'0원'}</p>`;
 },
 click(b){if(b.id==='one'&&S.n<NMAX){cancelAnimationFrame(anim);S.n=Math.min(NMAX,Math.floor(S.n)+1);render();}}
};
/* 보기 2의 그림: 점은 새로 더한 값, 선은 그때까지의 평균 */
function drawMean(S){const K=KIND[S.u],z=items(S),k=Math.max(2,Math.min(4,Math.floor(S.m+1e-6))),A=[1,2,3,4].map(i=>mean(z,i)),quiz=App.mode==='quiz',wait=quiz&&!App.checked,sc=S.u==='gpa'?1:1000;
 $('m2h').textContent=K.h;$('m2k').innerHTML=`<b style="color:${cMC}">점</b>은 ${K.one}, <b style="color:${cAT}">선</b>은 그때까지의 평균이다.`;
 const p=A[k-2],n=z[k-1],q=A[k-1],r=Math.abs(n-p)<1e-9;
 $('st2').innerHTML=`평균 = (${z.slice(0,k).map(v=>S.u==='gpa'?K.s(v):nf(v*1000)).join(' + ')}) ÷ ${k} = <b>${K.s(q)}</b>${k>2?` (앞의 평균 ${K.s(p)})`:''}`;
 const g=Plot('c4',{x:[0,4.4],y:[0,K.top],xt:1,yt:K.t,lw:3.4,right:92,xf:v=>K.x[v-1]||'',yf:v=>nf(v),yl:K.y,xl:''});
 if(g){for(let i=2;i<=k;i++)g.line([[i,z[i-1]*sc],[i,A[i-2]*sc]],'#9db4b9',1.6,'stroke-dasharray="3 3"');
  g.line(A.slice(0,k).map((a,i)=>[i+1,a*sc]),cAT,3);A.slice(0,k).forEach((a,i)=>g.dot(i+1,a*sc,cAT,3.5));
  for(let i=0;i<k;i++)g.dot(i+1,z[i]*sc,cMC,6.5);const over=(i,v,a)=>v===a?-13:v>a?(v>K.top*.9?22:-13):(v<K.top*.05?-13:v<K.top*.1?18:23),lb=v=>g.W<430&&S.u!=='gpa'?nf(v*1000):K.s(v);
  if(wait&&k<4){g.dot(4,z[3]*sc,cMC,6.5,true);g.text(4,z[3]*sc,lb(z[3]),cMC,'middle',0,over(3,z[3]*sc,A[k-1]*sc));}
  /* 이름표: 값은 점의 위나 아래에, 평균은 마지막 점의 오른쪽에만 적는다 */
  for(let i=0;i<k;i++)g.text(i+1,z[i]*sc,lb(z[i]),cMC,'middle',0,over(i,z[i]*sc,A[i]*sc));
  g.text(k,A[k-1]*sc,'평균 '+K.s(A[k-1]),cAT,'start',12,5,'',1.05);
  g.done(`${K.h}. ${k}개의 평균 ${K.s(A[k-1])}`);}
 const B=quiz?LESSON.quiz[App.q].from.m:2;
 rows([[S.u==='gpa'?'학기 수':'산 간식(개)',nf(B),nf(k),delta(B,k,0)],[S.u==='gpa'?'전체 평균':'평균 가격(원)',S.u==='gpa'?K.s(A[B-1]):nf(A[B-1]*1000),S.u==='gpa'?K.s(q):nf(q*1000),delta(A[B-1]*sc,q*sc,S.u==='gpa'?3:0)]]);
 read([k>2?`<b>${K.x[k-1]}${S.u==='gpa'?'':' 간식'}:</b> 앞의 평균 ${K.s(p)}${r?'과 같아 평균이 변하지 않는다':`보다 ${n>p?'높아 평균이 오른다':'낮아 평균이 내려간다'}`}.`:'<b>처음:</b> 감자칩과 캔디바의 평균은 2,000원이다.',S.u==='snack'?'<b>비용곡선에서:</b> 새로 산 간식이 한계비용, 평균 가격이 평균비용에 해당한다.':null]);
 $('calc').innerHTML=A.slice(1,k).map((a,i)=>`<p>${i+2}${S.u==='gpa'?'학기':'개'}까지: ${K.s(a)}</p>`).join('');}
/* ‘단계별 설명’: 앞에서 멈춘 곳부터 근로자를 한 명씩 늘리며 다음에 멈출 곳까지 간다. 공통 엔진의 함수를 이 파일에서만 감싼다.
   위쪽 단추나 ?mode=show로 연다. 단추, 방향키, PageUp·PageDown으로 넘기고, 움직이는 중에 누르면 멈출 곳으로 바로 간다. */
const Walk={i:0,on:false,PACE:420,
 end(){cancelAnimationFrame(anim);Walk.on=false;S.n=LESSON.stops[Walk.i].n;drawP();render();},
 go(i){const L=LESSON.stops;if(i<0||i>=L.length)return;cancelAnimationFrame(anim);const fwd=i===Walk.i+1,from=fwd?L[Walk.i].n:i?L[i].n:0;Walk.i=i;Object.assign(S,LESSON.base,{n:from});
  if(calm.matches||from>=L[i].n){Walk.end();return;}
  Walk.on=true;drawP();render();const t0=performance.now(),step=t=>{const n=Math.min(L[i].n,from+Math.max(0,Math.floor((t-t0)/Walk.PACE)));if(n!==S.n){S.n=n;render();}if(n>=L[i].n)Walk.end();else anim=requestAnimationFrame(step);};anim=requestAnimationFrame(step);},
 move(d){if(Walk.on)Walk.end();else Walk.go(Walk.i+d);}};
{const mode0=setMode,pred0=drawP,ctl0=renderControls,start0=start;
 document.querySelector('.lab-actions').insertAdjacentHTML('afterbegin','<button id="show" aria-pressed="false">단계별 설명</button>');
 setMode=m=>{Walk.on=false;$('show').setAttribute('aria-pressed',m==='show');$('show').textContent=m==='show'?'설명 닫기':'단계별 설명';if(m!=='show'){if(App.mode==='show')Object.assign(S,LESSON.base);mode0(m);return;}
  Sub.open=false;cancelAnimationFrame(anim);App.mode='show';App.picks={};App.checked=true;App.shown=[];document.body.className='m-show';for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',false);Object.assign(S,LESSON.base,{n:0});buildControls();Walk.go(0);};
 drawP=()=>{if(App.mode!=='show'){pred0();return;}const L=LESSON.stops,i=Walk.i,n=L.length;
  $('pred').innerHTML=`<p class="stn">단계 ${i+1} / ${n}</p><p class="stt" aria-live="polite">${Walk.on?`<span class="eq">근로자를 ${L[i].n}명까지 한 명씩 늘린다.</span>`:L[i].t}</p><div class="row"><button data-walk="-1" ${i?'':'disabled'}>이전</button>${i<n-1||Walk.on?`<button class="main" data-walk="1">${Walk.on?'바로 보기':'다음'}</button>`:'<button class="main" data-mode="quiz">강의 문제로</button>'}</div><ul class="stl">${L.slice(0,Walk.on?i:i+1).map((s,j)=>`<li${j===i?' class="cur"':''}><b>${s.n}명</b><span>${s.k}</span></li>`).join('')}</ul>`;};
 renderControls=f=>{ctl0(f);if(App.mode!=='show')return;for(const c of sliders())$('r-'+c.k).disabled=$('n-'+c.k).disabled=true;$('lock').textContent='단계별 설명에서는 조건이 정해져 있다.';};
 start=()=>{start0();if(new URLSearchParams(location.search).get('mode')==='show')setMode('show');};
 $('show').addEventListener('click',()=>setMode(App.mode==='show'?'quiz':'show'));
 document.addEventListener('click',e=>{const b=e.target.closest('[data-walk]');if(b){const d=+b.dataset.walk;Walk.move(d);(document.querySelector(`#pred [data-walk="${d}"]:not(:disabled)`)||document.querySelector('#pred .main'))?.focus();}});
 document.addEventListener('keydown',e=>{if(App.mode!=='show'||e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;const d={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[e.key];if(d){e.preventDefault();Walk.move(d);}});}
Object.assign(window.labTest,{cost,lowest,items,mean,Walk});
