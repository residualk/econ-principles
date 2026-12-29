/* 강의안의 치즈 포장 회사 자료: 일당 72, 고정비용 200. 모형의 금액 단위는 천원이고(강의안의 1달러를 1,000원으로 적었다),
   화면에서는 가격과 단위비용을 원으로, 임금·비용·이윤을 만원으로 적는다. 조건의 m은 화면 표시 배율이다. */
const OUT=[0,100,207,321,444,558,664,762,854,939,1019,1092,1161,1225,1284,1339,1390,1438,1483,1525,1564,1600,1633,1665,1695,1723,1749,1773,1795,1815,1833];
const MCD=OUT.slice(1).map((q,i)=>72/(q-OUT[i])),mc0=pchip(OUT.slice(1).map((q,i)=>(q+OUT[i])/2),MCD.map((v,i)=>i<8||i>28?v:(MCD[i-1]+2*v+MCD[i+1])/4));
/* 가변비용은 한계비용을 적분해 구한다. 그래서 '이윤극대화 = 한계비용과 가격의 일치'가 정확히 성립한다. */
const DQ=2,VC0=[0];for(let i=1;i<=900;i++)VC0[i]=VC0[i-1]+(mc0(DQ*(i-1))+4*mc0(DQ*(i-.5))+mc0(DQ*i))*DQ/6;
const vc0=q=>{const u=q/DQ,i=Math.min(899,Math.floor(u));return VC0[i]+(VC0[i+1]-VC0[i])*(u-i);};
const F=(w,fc)=>{const k=w/72,mc=q=>k*mc0(q),avc=q=>k*vc0(q)/q,atc=q=>avc(q)+fc/q,qa=bisect(q=>mc(q)-avc(q),450,900),qt=bisect(q=>mc(q)-atc(q),qa,1790);
  return{mc,avc,atc,qa,qt,pa:avc(qa),pt:atc(qt),sup:p=>p<=avc(qa)?0:bisect(q=>mc(q)-p,qa,1790)};};
const m1=v=>nf(v/10,1),dm=(a,b)=>delta(a/10,b/10,1);
const cache={},firm=(w,fc)=>cache[w.toFixed(2)+'|'+fc.toFixed(1)]??=F(w,fc);
const f0=firm(72,200),LRQ=f0.qt,LRP=f0.pt,K=.0088,Q0=100*LRQ/1000,dem=(p,x)=>Q0-(p-LRP-x)/K;
function market(x,n){const lo=f0.pa;if(n*f0.qa/1000>=dem(lo,x))return{P:lo,Q:dem(lo,x),q:f0.qa,part:true};const P=bisect(p=>dem(p,x)-n*f0.sup(p)/1000,lo+1e-6,4);return{P,Q:dem(P,x),q:f0.sup(P)};}
const lrN=x=>dem(LRP,x)*1000/LRQ;
const prof=(p,w,fc)=>{const f=firm(w,fc),q=f.sup(p);return{q,pi:q?(p-f.atc(q))*q:-fc};};
const LESSON={
 base:{view:1,p:LRP,w:72,fc:200,x:0,n:100},first:v=>v===1?{p:1.2,w:90}:{x:.3},
 snap(o,k){if(o.p!=null&&Math.abs(o.p-LRP)<.012)o.p=LRP;},
 sliders:[{view:1,k:'p',t:'시장가격',h:'시장에서 정해지고 기업은 그대로 받아들인다.',u:'원',m:1000,r:10,c:'var(--violet)',min:500,max:1800,step:50,lo:'500',hi:'1,800'},
  {view:1,k:'w',t:'임금(가변비용)',h:'근로자 한 명이 하루 5시간 일한 일당이다.',u:'만원/일',m:.1,dg:1,c:'var(--rust)',min:5.4,max:10.8,step:.2,lo:'5.4',hi:'10.8'},
  {view:1,k:'fc',t:'고정비용',h:'생산량과 관계없이 드는 하루 비용이다.',u:'만원/일',m:.1,dg:1,c:'var(--green)',min:10,max:40,step:5,lo:'10',hi:'40'},
  {view:2,k:'x',t:'시장수요의 변화',h:'+이면 소비자의 지불의사액이 커진다.',u:'지불의사액, 원',m:1000,r:10,c:'var(--blue)',min:-300,max:600,step:50,lo:'−300',hi:'+600'},
  {view:2,k:'n',t:'시장에 있는 기업 수',h:'비용조건이 같은 기업의 수이다.',u:'개',c:'var(--rust)',min:60,max:180,step:1,lo:'60',hi:'180',only:'free'}],
 events:[['550원',{p:.55}],['750원',{p:.75}],['900원',{p:LRP}],['1,400원',{p:1.4}]],
 get free(){return '<div id="ev"><h2 style="margin:12px 0 0">강의에서 비교한 가격</h2><div class="evs" style="grid-template-columns:repeat(4,1fr)">'+this.events.map((e,i)=>`<button data-ev="${i}">${e[0]}</button>`).join('')+'</div><p class="lab-note">순서대로 조업중단, 손실 생산, 정상이윤, 이윤 구간이다.</p></div>';},
 cond:(T,v)=>v===1?`가격 ${pw(T.p)}, 임금 ${won(T.w)}, 고정비용 ${won(T.fc)}`:`시장수요 ${T.x>0?'+':''}${pw(T.x)}`,
 ownText:v=>v===1?'처음(가격 900원, 임금 7만 2천 원, 고정비용 20만 원, 이윤 0)과 비교해 어떻게 달라지는가?':'진입과 퇴출이 끝난 장기의 결과를 처음과 비교하면 어떠한가?',
 target:(T,v)=>v===1?T:{...T,n:lrN(T.x)},
 own(T,v){if(v===1){const a=prof(LRP,72,200),b=prof(T.p,T.w,T.fc),f=firm(T.w,T.fc);
   const q=[];if(T.p!==LRP)q.push(`가격 ${T.p>LRP?'상승은 생산량을 늘린다':'하락은 생산량을 줄인다'}`);if(T.w!==72)q.push(`임금 ${T.w>72?'상승은 한계비용을 높여 생산량을 줄인다':'하락은 한계비용을 낮춰 생산량을 늘린다'}`);if(T.fc!==200)q.push('고정비용은 단기 생산량에 영향을 주지 않는다');
   const fq=(q.join('. ')||'조건이 처음과 같다')+'.',fp=`평균총비용의 최저점은 ${pw(f.pt)}이다. 가격이 이보다 높으면 이윤, 낮으면 손실이다.`,fs=`평균가변비용의 최저점은 ${pw(f.pa)}이다. 가격이 이보다 낮을 때만 조업을 중단한다.`;
   const sgn=Math.abs(b.pi)<.5?'0':b.pi>0?'양(+)':'음(−)';
   return[{n:'생산량',q:'생산량은?',a:mark(a.q,b.q,0),fb:{up:fq,eq:fq,dn:fq}},{n:'이윤의 부호',q:'경제적 이윤은?',o:['양(+)','0','음(−)'],a:sgn,fb:{'양(+)':fp,'0':fp,'음(−)':fp}},{n:'조업 결정',q:'단기의 선택은?',o:['계속 생산','조업중단'],a:b.q?'계속 생산':'조업중단',fb:{'계속 생산':fs,'조업중단':fs}}];}
  const z=Math.abs(T.x)<1e-9?'eq':T.x>0?'up':'dn',e='진입과 퇴출은 경제적 이윤이 0이 될 때까지 이어진다. 그때 가격은 평균총비용의 최저점으로 돌아온다.';
  return[{n:'기업 수',q:'기업 수는?',a:z,fb:{up:'단기에 손실이 생기면 기업이 퇴출하고, 이윤이 생기면 진입한다.',eq:'단기 이윤이나 손실이 있으면 기업 수가 변한다.',dn:'단기에 손실이 생기면 기업이 퇴출하고, 이윤이 생기면 진입한다.'}},{n:'장기 시장가격',q:'시장가격은?',k:'p',a:'eq',fb:{up:e,dn:e}},{n:'기업당 생산량',q:'기업당 생산량은?',a:'eq',fb:{up:e,dn:e}}];},
 quiz:[
  {t:'시장가격이 900원에서 750원으로 <b>하락</b>한다. 평균총비용보다는 낮고 평균가변비용보다는 높은 수준이다.',set:{p:.75},
   ask:[{n:'생산량',q:'생산량은?',a:'dn',fb:{up:'더 많이 팔아 손실을 메우려 하면 한계비용이 가격보다 높은 단위까지 생산하게 되어 손실이 커진다.',eq:'가격과 한계비용이 같은 지점이 한계비용곡선을 따라 내려온다.'}},{n:'이윤의 부호',q:'경제적 이윤은?',o:['양(+)','0','음(−)'],a:'음(−)',fb:{'양(+)':'가격이 평균총비용의 최저점보다 낮으면 어떤 생산량에서도 이윤이 날 수 없다.','0':'900원이 이윤이 0이 되는 가격이었다.'}},{n:'조업 결정',q:'단기의 선택은?',o:['계속 생산','조업중단'],a:'계속 생산',fb:{'조업중단':'중단하면 고정비용 20만 원을 모두 잃는다. 생산하면 손실이 이보다 작다.'}}],
   why:'가격이 평균가변비용보다 높으므로 생산을 계속해 고정비용의 일부를 회수하는 편이 손실이 작다.'},
  {t:'시장가격이 550원까지 <b>하락</b>한다. 평균가변비용의 최저점보다 낮은 수준이다.',set:{p:.55},
   ask:[{n:'조업 결정',q:'단기의 선택은?',o:['계속 생산','조업중단'],a:'조업중단',fb:{'계속 생산':'한 단위를 팔 때마다 가변비용도 회수하지 못해 손실이 고정비용보다 커진다.'}},{n:'손실의 크기',q:'이때 손실은?',o:['0','고정비용만큼','고정비용보다 큼'],a:'고정비용만큼',fb:{'0':'생산을 멈추어도 단기에는 고정비용을 부담한다.','고정비용보다 큼':'생산을 계속할 때의 손실이다. 중단하면 고정비용으로 그친다.'}}],
   why:'생산량을 0으로 두고 고정비용 20만 원만 부담하는 것이 손실을 가장 작게 만드는 선택이다.'},
  {t:'시장가격은 1,200원이고, 임대료가 올라 고정비용이 20만 원에서 40만 원으로 <b>증가</b>한다.',from:{p:1.2},set:{p:1.2,fc:400},
   ask:[{n:'생산량',q:'생산량은?',a:'eq',fb:{dn:'고정비용은 한 단위를 더 생산하는 비용에 영향을 주지 않는다.',up:'비용을 메우려고 더 생산하면 한계비용이 가격보다 높아져 이윤이 줄어든다.'}},{n:'이윤의 크기',q:'경제적 이윤은?',a:'dn',fb:{eq:'생산량이 같아도 고정비용 증가분만큼 이윤이 줄어든다.',up:'수입은 그대로인데 비용이 늘었다.'}},{n:'곡선의 이동',q:'한계비용곡선은?',o:['위로 이동','이동 없음','아래로 이동'],a:'이동 없음',fb:{'위로 이동':'위로 이동하는 것은 평균총비용곡선이다.','아래로 이동':'고정비용은 한계비용에 영향을 주지 않는다.'}}],
   why:'가격과 한계비용이 일치하는 생산량은 그대로이고, 이윤만 고정비용 증가분인 20만 원만큼 줄어든다.'},
  {t:'시장가격은 1,200원이고, 임금이 7만 2천 원에서 5만 4천 원으로 <b>하락</b>한다.',from:{p:1.2},set:{p:1.2,w:54},
   ask:[{n:'곡선의 이동',q:'한계비용곡선은?',o:['위로 이동','이동 없음','아래로 이동'],a:'아래로 이동',fb:{'위로 이동':'임금이 내려가면 한 단위를 더 생산하는 비용이 줄어든다.','이동 없음':'임금은 가변비용이므로 한계비용을 변화시킨다.'}},{n:'생산량',q:'생산량은?',a:'up',fb:{eq:'한계비용이 낮아져 가격과 같아지는 지점이 오른쪽으로 옮겨 간다.',dn:'한계비용이 낮아지면 더 많이 생산하는 것이 유리하다.'}},{n:'이윤의 크기',q:'경제적 이윤은?',a:'up',fb:{eq:'같은 양을 생산해도 비용이 줄어든다.',dn:'가격은 그대로이고 비용이 줄었다.'}}],
   why:'같은 가격에서 더 많이 생산하는 것이 최적이 된다. 개별 기업의 공급곡선이 오른쪽으로 이동한 것과 같다.'},
  {t:'장기균형에 있던 시장에서 수요가 <b>감소</b>한다. 기업의 퇴출이 모두 끝난 <b>장기</b>의 결과를 처음과 비교한다.',from:{view:2},set:{view:2,x:-.25,get n(){return lrN(-.25);}},
   ask:[{n:'기업 수',q:'기업 수는?',a:'dn',fb:{eq:'단기 손실이 있는 한 퇴출이 이어진다.',up:'손실이 나는 시장에는 진입할 유인이 없다.'}},{n:'장기 시장가격',q:'시장가격은?',k:'p',a:'eq',fb:{dn:'단기의 결과이다. 기업이 퇴출하면 공급이 줄어 가격이 회복된다.',up:'가격이 평균총비용의 최저점보다 높으면 이윤이 생겨 다시 진입이 일어난다.'}},{n:'기업당 생산량',q:'남은 기업의 생산량은?',a:'eq',fb:{dn:'단기의 결과이다. 가격이 회복되면 생산량도 처음으로 돌아온다.',up:'가격이 처음과 같아지므로 생산량도 처음과 같다.'}}],
   why:'단기에는 가격이 하락해 손실이 생긴다. 퇴출이 끝나면 가격은 평균총비용의 최저점까지 회복되고, 거래량의 감소는 기업 수의 감소로 나타난다.',cases:[['퇴출 전(단기)',{n:100}],['퇴출 후(장기)',{get n(){return lrN(-.25);}}]]}],
 draw(S){const v=S.view;$('v1').hidden=v!==1;$('v2').hidden=v!==2;$('views').hidden=App.mode==='quiz';if($('ev'))$('ev').hidden=v!==1;$('lr').hidden=v!==2||App.mode!=='free';
  const cur=(g,f,m)=>{const b=(h,a,c,w,x)=>g.fn(h,a,1790,c,w,x);b(f.avc,60,'var(--blue)',2,'stroke-dasharray="9 4"');b(f.atc,95,'var(--green)',m?2.5:2.2);g.fn(f.mc,20,f.qa,'var(--rust)',1.8,'stroke-dasharray="4 4"');g.fn(f.mc,f.qa,1790,'var(--rust)',m?3.6:3);};
  const lab=(g,f,y)=>g.text(bisect(z=>f.mc(z)-y,f.qa,1790),y,'MC','var(--rust)','end',-7,0,'m',1.15).text(1790,f.atc(1790),'ATC','var(--green)','start',4,-3,'m',1.05).text(1790,f.avc(1790),'AVC','var(--blue)','start',4,12,'m',1.05);
  if(v===1){const f=firm(S.w,S.fc),p=S.p,q=f.sup(p),stop=q===0,b0=App.mode==='quiz'?{...LESSON.base,...LESSON.quiz[App.q].from}:LESSON.base,a=prof(b0.p,b0.w,b0.fc),pi=stop?-S.fc:(p-f.atc(q))*q,vc=stop?0:f.avc(q)*q;
   const g=Plot('c1',{x:[0,1800],y:[0,2.5],xt:300,xt2:600,yt:.5,lw:3.5,yf:v=>nf(v*1000),yl:'가격·비용(원)',xl:'하루 생산량(개)',right:38});
   if(g){if(!stop){g.area([[0,p],[q,p],[q,f.atc(q)],[0,f.atc(q)]],pi>=0?'var(--green)':'var(--rust)',.17);g.drop(q,p);}
    if(Math.abs(S.w-72)>.05)g.fn(f0.mc,20,1790,'var(--rust)',1.5,'stroke-opacity=".5" stroke-dasharray="2 4"');
    if(Math.abs(S.fc-200)>.5||Math.abs(S.w-72)>.05)g.fn(f0.atc,95,1790,'var(--green)',1.5,'stroke-opacity=".5" stroke-dasharray="2 4"');
    cur(g,f,true);g.line([[0,p],[1800,p]],'var(--violet)',2.2);lab(g,f,2.3);g.text(0,p,(g.W<430?'P = ':'P = MR = ')+pw(p),'var(--violet)','start',6,pi<-4&&!stop?16:-6);
    if(!stop){g.dot(q,p,'#153b45',6);if(Math.abs(pi)>30)g.text(q*.64,(p+f.atc(q))/2,(pi>0?'이윤 ':'손실 ')+man(Math.abs(pi))+'만원',pi>0?'#075e60':'#8c3f14','middle',0,5,'',1.05);}else g.dot(0,p,'var(--rust)',6.5);
    g.dot(f.qa,f.pa,'var(--blue)',4).dot(f.qt,f.pt,'var(--green)',4);g.done(`개별 기업. 가격 ${pw(p)}, 생산량 ${nf(q)}개, 이윤 ${man(pi)}만원`);}
   const TR=p*q,mx=Math.max(TR,vc+S.fc,600),bw=$('bars').clientWidth-52,bar=(n,z)=>`<div class="br"><span>${n}</span><div>${z.map(([x,c,t])=>x>0?`<i style="width:${x/mx*100}%;background:${c}">${x/mx*bw>98?t+man(x)+'만원':x/mx*bw>38?t:''}</i>`:'').join('')}</div></div>`;
   const force=(f.atc(f.qa)-p)*f.qa;
   $('bars').innerHTML=bar('총수입',[[TR,'#5142a0','']])+bar('총비용',[[vc,'#1f619c','가변 '],[S.fc,'#0a6e70','고정 ']])+`<p>${stop?`평균가변비용이 가장 낮은 ${nf(f.qa)}개를 생산해도 손실이 ${won(force)}이고, 중단하면 고정비용 ${won(S.fc)}을 잃는다.`:pi<-.5?`생산하면 손실이 ${won(-pi)}이고, 중단하면 고정비용 ${won(S.fc)}을 잃는다.`:Math.abs(pi)<4?'총수입이 총비용과 같다. 정상이윤을 얻는 상태이다.':'총수입이 가변비용과 고정비용을 모두 회수한다.'}</p>`;
   rows([['생산량(개)',nf(a.q),nf(q),delta(a.q,q,0)],['경제적 이윤(만원)',m1(a.pi),m1(pi),dm(a.pi,pi)],['생산자잉여(만원)',m1(a.pi+b0.fc),m1(pi+S.fc),dm(a.pi+b0.fc,pi+S.fc)]]);
   read([stop?`<b>조업중단:</b> 가격이 평균가변비용의 최저점 ${pw(f.pa)}보다 낮다.`:`<b>최적 생산량:</b> 가격과 한계비용이 같은 ${nf(q)}개이다.`,App.mode==='quiz'||stop?null:pi>4?'<b>장기의 함의:</b> 이윤이 있으므로 새로운 기업이 진입할 유인이 있다.':pi<-4?'<b>장기의 함의:</b> 손실이 계속되면 장기에는 기업이 퇴출한다.':'<b>장기의 함의:</b> 이윤이 0이므로 진입과 퇴출의 유인이 없다.',`<b>생산자잉여와 이윤:</b> 둘의 차이는 언제나 고정비용 ${won(S.fc)}이다.`]);
   $('calc').innerHTML=stop?`<p>평균가변비용의 최저점 ${nf(f.pa*1e3)}원 &gt; 가격 ${pw(p)}이므로 생산량은 0이고, 고정비용 ${won(S.fc)}이 손실이 된다.</p>`:`<p>가격 ${nf(p*1e3)}원 = 한계비용(${nf(q)}개) ${nf(f.mc(q)*1e3)}원</p><p>평균총비용(${nf(q)}개) = 평균가변비용 ${nf(f.avc(q)*1e3,1)}원 + 고정비용 ${nf(S.fc*1e3)}원 ÷ ${nf(q)}개 = ${nf(f.atc(q)*1e3,1)}원</p><p>이윤 = (${nf(p*1e3,1)} − ${nf(f.atc(q)*1e3,1)})원 × ${nf(q)}개 ≈ ${man(pi)}만원</p>`;
  }else{const M=market(S.x,S.n),mv=Math.abs(S.x)>.001,nn=Math.abs(S.n-100)>.4,pi=(M.P-f0.atc(M.q))*M.q,z=Math.abs(pi)<6;
   const g=Plot('c3',{x:[0,200],y:[0,2],xt:50,yt:.5,lw:3.5,yf:v=>nf(v*1000),yl:'가격(원)',xl:'시장 거래량(천 개)'});
   if(g){const sup=(n,c,w,x)=>{const p=[[n*f0.qa/1000,f0.pa]];for(let i=0;i<=60;i++){const y=f0.pa+(1.9-f0.pa)*i/60;p.push([n*f0.sup(y+1e-5)/1000,y]);}g.line(p,c,w,x);},D=(x,c,w,s)=>g.line([[dem(1.95,x),1.95],[dem(.1,x),.1]],c,w,s);
    g.line([[0,LRP],[200,LRP]],'var(--green)',1.8,'stroke-dasharray="2 5"');if(mv)D(0,'var(--blue)',1.8,'stroke-opacity=".45" stroke-dasharray="7 5"');if(nn)sup(100,'var(--rust)',1.8,'stroke-opacity=".45" stroke-dasharray="7 5"');
    D(S.x,'var(--blue)',3);sup(S.n,'var(--rust)',3);g.drop(M.Q,M.P,'var(--violet)');const sy=S.n*f0.sup(1.75)/1000<186?1.75:bisect(y=>186-S.n*f0.sup(y)/1000,f0.pa+.01,1.75),dp=Math.min(1.8,LRP+S.x+K*(Q0-10));
    g.text(dem(dp,S.x),dp,mv?'D_2':'D_1','var(--blue)','start',9,4,'m',1.2).text(S.n*f0.sup(sy)/1000,sy,nn?'S_2':'S_1','var(--rust)','start',9,4,'m',1.2).text(M.Q>125?2:200,LRP,'장기 시장공급','#075e60',M.Q>125?'start':'end',0,17);
    if(mv||nn)g.dot(Q0,LRP,'#52666d',5,true);g.dot(M.Q,M.P,'var(--violet)',6.5);g.done(`시장. 가격 ${pw(M.P)}, 거래량 ${nf(M.Q)}천 개`);}
   const h=Plot('c4',{x:[0,1800],y:[0,2],xt:600,yt:.5,lw:3.5,yf:v=>nf(v*1000),yl:'가격·비용(원)',xl:'개별 기업의 생산량(개)',right:38});
   if(h){h.area([[0,M.P],[M.q,M.P],[M.q,f0.atc(M.q)],[0,f0.atc(M.q)]],pi>=0?'var(--green)':'var(--rust)',.18);cur(h,f0);h.line([[0,M.P],[1800,M.P]],'var(--violet)',2.2).drop(M.q,M.P).dot(M.q,M.P,'var(--violet)',6.5);lab(h,f0,1.85);
    if(Math.abs(pi)>30)h.text(M.q*.42,(M.P+f0.atc(M.q))/2,(pi>0?'이윤 ':'손실 ')+man(Math.abs(pi))+'만원',pi>0?'#075e60':'#8c3f14','middle',0,5);h.done(`개별 기업. 생산량 ${nf(M.q)}개, 이윤 ${man(pi)}만원`);}
   rows([['시장가격(원)',nf(wp(LRP)),nf(wp(M.P)),delta(wp(LRP),wp(M.P),0)],['시장 거래량(천 개)',nf(Q0),nf(M.Q),delta(Q0,M.Q,0)],['기업 수(개)','100',nf(S.n),delta(100,S.n,0)],['기업당 생산량(개)',nf(LRQ),nf(M.q),delta(LRQ,M.q,0)],['기업당 이윤(만원)','0.0',m1(pi),dm(0,pi)]]);
   read([M.part?'<b>일부 조업중단:</b> 가격이 평균가변비용의 최저점까지 내려가 일부 기업이 생산을 멈춘다.':z?(mv||nn?'<b>장기균형:</b> 경제적 이윤이 0이 되어 진입과 퇴출이 멈춘다.':'<b>출발점:</b> 이윤이 0인 장기균형이다.'):pi>0?'<b>진입 유인:</b> 경제적 이윤이 양(+)이다. 기업 수가 늘면 이윤이 0에 가까워진다.':'<b>퇴출 유인:</b> 경제적 이윤이 음(−)이다. 기업 수가 줄면 이윤이 0에 가까워진다.',mv&&z?'<b>장기 시장공급:</b> 수요가 변해도 장기가격은 그대로이고 거래량만 변한다.':null]);
   $('calc').innerHTML=`<p>시장공급 = 기업 수 ${nf(S.n,1)} × 기업당 생산량 ${nf(M.q)}개 = ${nf(S.n*M.q/1000,1)}천 개${M.part?' (일부만 조업)':''}</p><p>기업당 이윤 = (가격 ${nf(M.P*1e3,1)} − 평균총비용 ${nf(f0.atc(M.q)*1e3,1)})원 × ${nf(M.q)}개 ≈ ${man(pi)}만원</p><p>장기의 기업 수 = 최저 평균총비용에서의 수요량 ${nf(dem(LRP,S.x),1)}천 개 ÷ ${nf(LRQ)}개 = ${nf(lrN(S.x),1)}개</p>`;}
 },
 click(b){if(b.id==='lr')goTo({...S,n:lrN(S.x)},1100);}
};
Object.assign(window.labTest,{firm,market,lrN,LRP,LRQ,prof});
