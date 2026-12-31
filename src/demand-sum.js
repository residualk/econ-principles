/* 강의안 제9장 7번의 경상과 진주. 두 사람의 수요는 P = 80 − 10Q(만원, 개)이고, 진주의 최고 지불의사 a는 바꿀 수 있다.
   보기 1: 방에 다는 조명등(사적 재화). 같은 가격에서 수량을 옆으로 더한다. 보기 2: 골목에 다는 가로등(공공재). 같은 수량에서 지불의사를 위로 더한다.
   보기 3: 무임승차. 지불의사를 hJ, hK만큼 낮추어 말한다. 정부는 말한 지불의사의 합이 한계비용 40 + 10Q와 같은 수량을 공급하고, 총비용을 그 수량에서 말한 지불의사에 비례해 나눈다.
   한계비용, 낮추어 말한 금액, 비용을 나누는 방법은 강의안에 없는 가정이다. */
const cK='#1f619c',cJ='#5aa2d6',tJ='#2a6f9f',cSUM='#153b45',cMC='#a5480f',cBEST='#7d5600',cDW='#40338a',AK=80;
const wt=(a,q)=>Math.max(0,a-10*q),qd=(a,p)=>Math.max(0,(a-p)/10),MCq=q=>40+10*q,TCq=q=>40*q+5*q*q,ben=(a,q)=>{const z=Math.min(q,a/10);return a*z-5*z*z;};
/* 두 사람이 말한 최고 지불의사가 u, v일 때 합이 한계비용과 만나는 수량. 낮은 쪽이 0이 되는 곳에서 합이 꺾인다 */
const meet=(u,v)=>{const hi=Math.max(u,v),lo=Math.max(0,Math.min(u,v)),q=(hi+lo-40)/30;return Math.max(0,q<=lo/10?q:(hi-40)/20);};
const priv=(p,a)=>{const k=qd(AK,p),j=qd(a,p);return{k,j,q:k+j,kink:a>.5&&Math.abs(a-AK)>.5?Math.min(a,AK):null};};
const publ=(q,a)=>{const k=wt(AK,q),j=wt(a,q),Qo=meet(AK,a);return{q,k,j,s:k+j,mc:MCq(q),Qo,Po:MCq(Qo)};};
const ride=(hJ,hK)=>{const u=Math.max(0,AK-hK),v=Math.max(0,AK-hJ),Q=meet(u,v),Qo=meet(AK,AK),rk=wt(u,Q),rj=wt(v,Q),r=rk+rj,TC=TCq(Q),pj=Q>1e-9&&r>1e-9?TC*rj/r:0,pk=Q>1e-9?TC-pj:0,W=z=>2*ben(AK,z)-TCq(z),b=ben(AK,Q);
  return{u,v,Q,Qo,rk,rj,TC,pk,pj,b,nk:b-pk,nj:b-pj,w:W(Q),dwl:W(Qo)-W(Q)};};
const n1=v=>nf(v,1).replace(/\.0$/,''),mo=v=>n1(v)+'만원',ea=v=>n1(v)+'개',df=(a,b)=>delta(a,b,[a,b].every(v=>Math.abs(v-Math.round(v))<.05)?0:1);
const who=(k,j)=>k>1e-6?(j>1e-6?'두 사람':'경상만'):j>1e-6?'진주만':'없다';
/* 이름표 배치: 이미 놓은 이름표, 그래프의 끝, 선과 겹치지 않는 자리를 가까운 곳부터 찾는다. 좌표는 화면의 px이다 */
function Names(g){const box=[],pt=[],f=g.fs,wd=t=>[...t].reduce((q,c)=>q+(c>'가'?.97:c===' '?.3:.6),0)*f;
  return{wd,path(p){for(let i=1;i<p.length;i++){const a=[g.X(p[i-1][0]),g.Y(p[i-1][1])],b=[g.X(p[i][0]),g.Y(p[i][1])],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5));for(let k=0;k<=n;k++)pt.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}},
   rect(x,y,w,h){box.push([x,y,w,h]);},
   put(t,x,y,c,r=1){const w=wd(t)+4,h=f*1.25;let best=null;
    for(let d=0;d<9;d++)for(let i=0;i<16;i++){const an=i*Math.PI/8,X=x+Math.cos(an)*(r*f+w/2*Math.abs(Math.cos(an))+d*f*.6),Y=y+Math.sin(an)*(r*f+d*f*.6);
     let s=d*2+(i%8===0?0:.4);if(X-w/2<g.L+2||X+w/2>g.W-1||Y-h/2<g.T-f*.5||Y+h/2>g.H-g.B)s+=900;
     for(const b of box)if(Math.abs(b[0]-X)<(b[2]+w)/2&&Math.abs(b[1]-Y)<(b[3]+h)/2)s+=400;for(const p of pt)if(Math.abs(p[0]-X)<w/2&&Math.abs(p[1]-Y)<h/2)s+=3;if(!best||s<best[0])best=[s,X,Y];}
    if(best[0]>=400)return false;box.push([best[1],best[2],w,h]);g.raw(`<text x="${best[1]}" y="${best[2]+f*.35}" font-size="${f}" text-anchor="middle" style="fill:${c};font-weight:700">${t}</text>`);return true;}};}
/* 막대: 가로 막대는 같은 가격에서 수량을, 세로 막대는 같은 수량에서 지불의사를 나타낸다 */
const hbar=(g,x0,x1,y,c,px)=>{if(x1-x0<1e-6)return;const h=px/2/(g.Y(0)-g.Y(1));g.area([[x0,y-h],[x1,y-h],[x1,y+h],[x0,y+h]],c,1);};
const vbar=(g,x,y0,y1,c,px)=>{if(y1-y0<1e-6)return;const h=px/2/(g.X(1)-g.X(0));g.area([[x-h,y0],[x+h,y0],[x+h,y1],[x-h,y1]],c,1);};
const inbar=(g,N,x,y,t,c,room)=>{const w=N.wd(t);if(room<w+4)return;g.raw(`<text x="${x}" y="${y+g.fs*.35}" font-size="${g.fs}" text-anchor="middle" style="fill:${c};font-weight:700;stroke:none">${t}</text>`);N.rect(x,y,w,g.fs*1.2);};
const sumH=a=>{const hi=Math.max(AK,a),lo=Math.min(AK,a);return lo<.5||hi-lo<.5?[[0,hi],[(hi+(lo<.5?0:lo))/10,0]]:[[0,hi],[(hi-lo)/10,lo],[(hi+lo)/10,0]];};
const sumV=(u,v)=>{const hi=Math.max(u,v),lo=Math.min(u,v);return lo<.5||hi-lo<.5?[[0,hi+lo],[hi/10,0]]:[[0,hi+lo],[lo/10,hi-lo],[hi/10,0]];};
const DASH='stroke-dasharray="7 5"',DOT='stroke-dasharray="3 3"';
const LESSON={
 base:{view:1,p:40,a:80,q:4,hJ:0,hK:0},first:v=>v===1?{p:60,a:100}:v===2?{q:2,a:40}:{hJ:50,hK:20},
 sliders:[{view:1,k:'p',t:'조명등의 가격',h:'두 사람이 같은 가격을 낸다.',u:'만원',c:cBEST,min:0,max:120,step:10,lo:'0',hi:'120'},
  {view:1,k:'a',t:'진주의 최고 지불의사',h:'첫 번째 등을 사기 직전의 지불의사이다. 경상은 80만원이다.',u:'만원',c:tJ,min:0,max:120,step:10,lo:'0 수요 없음',hi:'120'},
  {view:2,k:'q',t:'가로등의 수',h:'골목에 달아 두 사람이 함께 쓴다.',u:'개',c:cBEST,min:0,max:12,step:1,lo:'0',hi:'12'},
  {view:2,k:'a',t:'진주의 최고 지불의사',h:'첫 번째 등을 달기 직전의 지불의사이다. 경상은 80만원이다.',u:'만원',c:tJ,min:0,max:120,step:10,lo:'0 수요 없음',hi:'120'},
  {view:3,k:'hJ',t:'진주가 낮추어 말한 금액',h:'실제 지불의사와 말한 지불의사의 차이이다.',u:'만원',c:tJ,min:0,max:80,step:10,lo:'0 사실대로',hi:'80'},
  {view:3,k:'hK',t:'경상이 낮추어 말한 금액',h:'실제 지불의사와 말한 지불의사의 차이이다.',u:'만원',c:cK,min:0,max:80,step:10,lo:'0 사실대로',hi:'80'}],
 events:[['두 사람의 수요가 같음 (강의)',{view:1,p:40,a:80}],['진주의 지불의사가 낮음',{view:1,p:40,a:50}],['진주의 지불의사가 높음',{view:1,p:90,a:110}],['꺾이는 가격',{view:1,p:80,a:110}],['진주의 수요가 0',{view:1,p:40,a:0}],['공짜일 때',{view:1,p:0,a:80}],
  ['효율적인 수량',{view:2,q:4,a:80}],['가로등이 부족함',{view:2,q:2,a:80}],['가로등이 너무 많음',{view:2,q:6,a:80}],['진주의 지불의사가 높음',{view:2,q:5,a:110}],['진주의 지불의사가 낮음',{view:2,q:3,a:50}],['진주의 수요가 0',{view:2,q:2,a:0}],
  ['모두 사실대로',{view:3,hJ:0,hK:0}],['진주만 30만원 (강의)',{view:3,hJ:30,hK:0}],['두 사람 모두 30만원',{view:3,hJ:30,hK:30}],['진주가 전혀 내지 않음',{view:3,hJ:80,hK:0}],['두 사람 모두 60만원',{view:3,hJ:60,hK:60}],['조금씩 낮춤 (10만원)',{view:3,hJ:10,hK:10}]],
 get free(){return '<h2 style="margin:12px 0 0">사례 고르기</h2><div class="evs">'+this.events.map((e,i)=>e[1].view===S.view?`<button data-ev="${i}">${e[0]}</button>`:'').join('')+'</div>';},
 cond:(T,v)=>v===1?`방의 조명등, 가격 ${mo(T.p)}, 진주의 최고 지불의사 ${mo(T.a)}`:v===2?`골목의 가로등 ${T.q}개, 진주의 최고 지불의사 ${mo(T.a)}`:`낮추어 말한 금액 진주 ${mo(T.hJ)}, 경상 ${mo(T.hK)}`,
 ownText:v=>v===1?'시장수요량은 두 사람의 지불의사가 같을 때와 비교한다.':v===2?'효율적인 수량은 두 사람의 지불의사가 같을 때와 비교한다.':'사중손실은 진주만 30만원 낮추어 말할 때와 비교한다.',
 own(T,v){const F=(o,f)=>Object.fromEntries(o.map(k=>[k,f])),U=['up','eq','dn'],W=['경상만','진주만','두 사람','없다'];
  if(v===1){const b=priv(T.p,T.a),z=priv(T.p,AK),K=['80만원보다 낮다','80만원','꺾이지 않는다'];
   const f1=`경상은 80만원보다 쌀 때 산다. 진주는 ${T.a?mo(T.a)+'보다 쌀 때 산다':'어떤 가격에서도 사지 않는다'}. 가격은 ${mo(T.p)}이다.`,
    f2=`경상은 ${ea(b.k)}로 같다. 진주는 ${ea(z.j)}에서 ${ea(b.j)}로 ${Math.abs(b.j-z.j)<.05?'그대로이다':b.j>z.j?'늘어난다':'줄어든다'}.`,
    f3=b.kink==null?(T.a?'두 사람이 같은 가격에서 사기 시작하므로 꺾이지 않는다.':'진주의 수요가 없으므로 시장수요곡선은 경상의 수요곡선과 같다.'):`${mo(b.kink)}보다 비싸면 ${T.a>AK?'진주':'경상'}만 산다. 그 아래에서는 두 사람의 수요량을 더하므로 기울기가 바뀐다.`;
   return[{n:'사는 사람',q:'이 가격에 사는 사람은?',o:W,a:who(b.k,b.j),fb:F(W,f1)},{n:'시장수요량',q:'시장수요량은?',a:mark(z.q,b.q,1),fb:F(U,f2)},{n:'꺾이는 가격',q:'시장수요곡선이 꺾이는 가격은?',o:K,a:b.kink==null?K[2]:b.kink<AK?K[0]:K[1],fb:F(K,f3)}];}
  if(v===2){const b=publ(T.q,T.a),C=['작다','같다','크다'],f1=`경상 ${mo(b.k)}, 진주 ${mo(b.j)}이다.`,
    f2=`지불의사의 합은 ${mo(b.s)}, 한계비용은 ${mo(b.mc)}이다.`,f3=Math.abs(T.a-AK)<.5?'두 사람의 지불의사가 같으므로 4개 그대로이다.':`진주의 지불의사가 ${T.a>AK?'높아져':'낮아져'} 합이 한계비용과 같은 수량이 ${ea(b.Qo)}로 바뀐다.`;
   return[{n:'지불의사가 있는 사람',q:'지불의사가 있는 사람은?',o:W,a:who(b.k,b.j),fb:F(W,f1)},{n:'지불의사의 합',q:'합은 한계비용보다?',o:C,a:Math.abs(b.s-b.mc)<.05?'같다':b.s>b.mc?'크다':'작다',fb:F(C,f2)},{n:'효율적인 수량',q:'효율적인 수량은?',a:mark(4,b.Qo,1),fb:F(U,f3)}];}
  const b=ride(T.hJ,T.hK),z=ride(30,0),O=['4개 그대로','줄지만 남는다','0개가 된다'],N=['경상','같다','진주'],d=b.nj-b.nk;
  const f1=b.Q<1e-6?'말한 지불의사의 합이 첫 번째 등의 한계비용인 40만원을 넘지 않는다.':T.hJ+T.hK?`말한 지불의사의 합과 한계비용이 같은 수량은 ${ea(b.Q)}이다.`:'두 사람 모두 사실대로 말하므로 효율적인 수량이 공급된다.',
   f2=`공급량이 효율적인 4개보다 ${b.Q>3.999?'적지 않아 사중손실이 없다':`${ea(4-b.Q)} 적어 사중손실이 ${mo(b.dwl)}이다`}. 진주만 30만원 낮추면 1개 적어 ${mo(z.dwl)}이다.`,
   f3=b.Q<1e-6?'가로등이 없으므로 두 사람 모두 편익도 부담도 없다.':`가로등에서 얻는 편익은 두 사람이 같다. 부담금은 경상 ${mo(b.pk)}, 진주 ${mo(b.pj)}이다.`;
  return[{n:'가로등의 공급량',q:'가로등의 공급량은?',o:O,a:b.Q>3.999?O[0]:b.Q<1e-6?O[2]:O[1],fb:F(O,f1)},{n:'사중손실',q:'사중손실은?',a:mark(z.dwl,b.dwl,1),fb:F(U,f2)},{n:'순편익이 더 큰 사람',q:'순편익이 더 큰 사람은?',o:N,a:Math.abs(d)<.05?N[1]:d>0?N[2]:N[0],fb:F(N,f3)}];},
 quiz:[
  {t:'경상과 진주가 자기 방에 달 조명등을 산다. 가격이 40만원이면 각자 4개씩 산다. <b>진주의 최고 지불의사가 80만원에서 50만원으로 낮아졌다.</b> 가격은 그대로이다.',set:{a:50},
   ask:[{n:'경상의 수요량',q:'경상의 수요량은?',a:'eq',fb:{up:'진주가 덜 산다고 경상의 지불의사나 가격이 변하지는 않는다.',dn:'경상의 수요량은 자신의 지불의사와 가격으로 정해진다. 두 가지 모두 그대로이다.'}},{n:'시장수요량',q:'시장수요량은?',o:['4개','5개','8개'],a:'5개',fb:{'4개':'진주도 50만원보다 싸면 산다. 가격이 40만원이면 1개를 산다.','8개':'진주의 수요량이 4개에서 1개로 줄었다.'}}],
   why:'시장수요량은 같은 가격에서 두 사람의 수요량을 더한 4 + 1 = 5개이다. 방의 조명등은 각자 따로 쓰는 사적 재화이므로 수량을 더한다.'},
  {t:'이번에는 조명등의 가격이 90만원이어서 아무도 사지 않는다. <b>진주의 최고 지불의사가 80만원에서 110만원으로 높아졌다.</b> 경상은 80만원 그대로이다.',from:{p:90},set:{p:90,a:110},
   ask:[{n:'시장수요량',q:'시장수요량은?',o:['1개','2개','3개'],a:'2개',fb:{'1개':'두 사람의 식을 그대로 더하면 1개가 나온다. 경상의 식에 90만원을 넣으면 −1개가 되는데, 수요량은 0보다 작을 수 없다.','3개':'가격이 80만원일 때 진주가 사는 양이다.'}},{n:'꺾이는 가격',q:'시장수요곡선이 꺾이는 가격은?',o:['80만원','110만원','꺾이지 않는다'],a:'80만원',fb:{'110만원':'진주가 사기 시작하는 가격이다. 여기서 시장수요곡선이 시작한다.','꺾이지 않는다':'80만원보다 비싸면 진주만 사고, 그보다 싸면 두 사람이 산다.'}}],
   why:'경상이 사기 시작하는 80만원에서 시장수요곡선이 꺾인다. 제4장의 철수와 영희는 두 사람 모두 가격 6에서 수요량이 0이 되어 꺾이지 않았다.'},
  {t:'두 사람의 지불의사는 다시 같다. 가격이 40만원이면 방에 4개씩, 모두 8개를 달았다. 이제 <b>가로등 4개를 골목에 달아 함께 쓴다.</b>',from:{view:2,q:0},set:{view:2,q:4},veil:1,
   ask:[{n:'한 사람이 쓰는 등',q:'한 사람이 쓰는 가로등은?',o:['2개','4개','8개'],a:'4개',fb:{'2개':'가로등은 나누어 갖지 않는다. 한 사람이 쓴다고 다른 사람이 쓸 양이 줄지 않는다.','8개':'골목에 있는 등은 4개이다. 두 사람이 쓰는 양을 더하면 같은 등을 두 번 세게 된다.'}},{n:'지불의사의 합',q:'네 번째 등에 대한 지불의사의 합은?',o:['40만원','80만원','160만원'],a:'80만원',fb:{'40만원':'한 사람의 지불의사이다. 같은 등을 진주도 쓴다.','160만원':'첫 번째 등을 달기 직전의 합이다. 수량이 늘면 지불의사가 줄어든다.'}}],
   why:'같은 4개를 두 사람이 함께 쓰므로 수량은 더하지 않는다. 대신 네 번째 등에 대한 지불의사 40만원과 40만원을 위로 더한다. 가로등은 함께 쓸 수 있는(비경합적인) 공공재이다.'},
  {t:'골목에 가로등이 3개 있다. 여기서 한 개를 더 다는 비용은 약 70만원이고, 각자의 지불의사는 약 50만원이다. <b>한 개를 더 달아야 할까?</b>',from:{view:2,q:3},set:{view:2,q:4},veil:1,
   ask:[{n:'혼자 비용을 낼 사람',q:'혼자 비용을 모두 내고 달 사람은?',o:['없다','한 사람','두 사람'],a:'없다',fb:{'한 사람':'누구의 지불의사도 70만원보다 작다.','두 사람':'각자 50만원의 편익을 얻으려고 70만원을 내지는 않는다.'}},{n:'사회적으로 바람직한 선택',q:'사회적으로 바람직한 선택은?',o:['더 단다','그대로 둔다','줄인다'],a:'더 단다',fb:{'그대로 둔다':'한 사람의 지불의사만 비용과 비교한 결과이다. 등 하나가 두 사람 모두에게 편익을 준다.','줄인다':'지불의사의 합이 비용보다 크므로 줄이면 손해이다.'}}],
   why:'지불의사의 합 100만원이 비용 70만원보다 크므로 더 다는 것이 바람직하다. 합과 한계비용이 80만원으로 같아지는 4개가 효율적인 수량이다. 한 사람이 혼자 결정하면 2개에서 멈춘다.'},
  {t:'가로등은 효율적인 수량인 4개이다. 그런데 <b>진주가 이사해 진주의 수요가 0이 되었다.</b> 경상의 지불의사와 한계비용은 그대로이다.',from:{view:2},set:{view:2,q:2,a:0},
   ask:[{n:'효율적인 수량',q:'효율적인 수량은?',o:['4개','2개','0개'],a:'2개',fb:{'4개':'합한 지불의사에서 진주의 몫이 사라졌다.','0개':'경상의 지불의사는 첫 번째 등에서 한계비용보다 크다.'}},{n:'두 시장수요곡선',q:'방의 조명등과 골목의 가로등, 두 시장수요곡선은?',o:['같아진다','여전히 다르다'],a:'같아진다',fb:{'여전히 다르다':'0은 옆으로 더해도, 위로 더해도 그대로이다. 두 곡선 모두 경상의 수요곡선이 된다.'}}],
   cases:[['방의 조명등 보기',{view:1,p:40,a:0}],['골목의 가로등 보기',{view:2,q:2,a:0}]],
   why:'쓰는 사람이 한 명이면 사적 재화와 공공재를 더하는 방법에 차이가 없다. 두 방법은 여러 사람이 함께 쓸 때 달라진다.'},
  {t:'정부는 두 사람이 <b>말한</b> 지불의사의 합에 맞추어 가로등을 공급하고, 비용을 말한 지불의사에 비례해 나눈다. 진주가 30만원 낮추어 말해 3개가 공급되었다. 이제 진주는 <b>전혀 낼 뜻이 없다고</b> 말한다.',from:{view:3,hJ:30},set:{view:3,hJ:80},
   ask:[{n:'가로등의 공급량',q:'가로등의 공급량은?',o:['3개 그대로','줄지만 남는다','0개가 된다'],a:'줄지만 남는다',fb:{'3개 그대로':'말한 지불의사의 합이 줄어들면 한계비용과 같아지는 수량도 줄어든다.','0개가 된다':'경상의 지불의사만으로도 2개까지는 한계비용보다 작지 않다.'}},{n:'진주의 부담금',q:'진주의 부담금은?',o:['그대로','줄지만 남는다','0원이 된다'],a:'0원이 된다',fb:{'그대로':'부담금은 말한 지불의사에 비례한다.','줄지만 남는다':'말한 지불의사가 0이므로 나누어 낼 몫도 0이다.'}},{n:'사중손실',q:'사중손실은?',o:['그대로','두 배','네 배'],a:'네 배',fb:{'그대로':'공급량이 효율적인 4개에서 더 멀어졌다.','두 배':'부족한 수량이 두 배가 되면, 등 하나마다 놓치는 이득도 함께 커진다.'}}],
   why:'2개가 공급되고 비용 100만원은 경상이 모두 낸다. 진주는 한 푼도 내지 않고 같은 등을 쓴다. 부족한 수량이 1개에서 2개로 늘어 사중손실은 15만원에서 60만원이 된다.'},
  {t:'두 사람 모두 사실대로 말해 가로등 4개가 공급되고, 각자의 순편익은 120만원이다. 혼자 30만원 낮추어 말하면 자신의 순편익이 148만원으로 늘어난다. 이를 알게 된 <b>두 사람이 모두 30만원씩 낮추어 말한다.</b>',from:{view:3},set:{view:3,hJ:30,hK:30},
   ask:[{n:'가로등의 공급량',q:'가로등의 공급량은?',o:['2개','3개','4개'],a:'2개',fb:{'3개':'한 사람만 30만원 낮추어 말할 때의 결과이다.','4개':'말한 지불의사의 합이 60만원 줄었다.'}},{n:'진주의 순편익',q:'진주의 순편익은 120만원에서?',a:'dn',fb:{up:'혼자 낮추어 말할 때에만 늘어난다. 이번에는 상대도 부담을 떠맡지 않는다.',eq:'부담금은 줄지만 가로등이 4개에서 2개로 줄어 편익이 더 크게 줄어든다.'}}],
   cases:[['진주만 낮출 때',{view:3,hJ:30,hK:0}],['두 사람 모두 낮출 때',{view:3,hJ:30,hK:30}]],
   why:'상대가 사실대로 말하든 낮추어 말하든, 자신은 낮추어 말하는 편이 유리하다. 그러나 두 사람이 모두 그렇게 하면 순편익은 90만원으로 줄어든다. 그래서 공공재는 스스로 충분히 공급되기 어렵다.'}],
 steps:[
  {s:{sq:2,z1:0,z2:0,zc:0},t:'두 사람은 등이 60만원이면 2개를 사고, 두 번째 등에 60만원까지 낼 뜻이 있다.'},
  {s:{sq:2,z1:1,z2:0,zc:0},t:'방의 등은 각자 따로 쓰므로 <b>같은 가격</b>에서 <b>수량</b>을 더한다.'},
  {s:{sq:2,z1:1,z2:1,zc:0},t:'골목의 등은 함께 쓰므로 <b>같은 수량</b>에서 <b>지불의사</b>를 더한다.'},
  {s:{sq:5,z1:1,z2:1,zc:0},t:'다른 점 (5개, 30만원)에서도 같은 방법으로 더한다.'},
  {s:{sq:5,z1:1,z2:1,zc:1},t:'같은 두 사람이라도 함께 쓰는 재화인지에 따라 시장수요곡선이 달라진다.'}],
 /* 막대나 설명의 줄 수가 바뀌면 그래프의 높이가 달라지므로 한 번 더 그린다 */
 draw(S){this.paint(S);const c=$(App.mode==='show'?'s1':'c3'),g=c.querySelector('svg');if(g&&Math.abs(g.getAttribute('height')-c.clientHeight)>1)this.paint(S);},
 paint(S){const show=App.mode==='show';$('m1').hidden=show;$('m2').hidden=!show;if(show){$('barbox').hidden=true;this.drawShow(S);return;}
  const v=S.view,quiz=App.mode==='quiz',hid=hiding(),qz=quiz?this.quiz[App.q]:null,q0=quiz?{...this.base,...qz.from}:null,veil=!!qz?.veil&&hid,th=document.querySelectorAll('#res thead th');
  $('vw').hidden=quiz;$('barbox').hidden=v!==3;th[1].textContent=quiz?'처음':v===3?'사실대로':'같을 때';th[2].textContent=quiz?'변화 후':'지금';
  const nar=$('c3').clientWidth<480,sml={xt:2,xt2:4,lw:2.5,right:10,xl:'수량(개)'};
  $('padbox').hidden=hid||(quiz&&(App.q<2||App.q===5));
  if(v===1){const b=priv(S.p,S.a),a=quiz?priv(q0.p,q0.a):priv(S.p,AK);
   $('c0').textContent='방에 다는 조명등: 옆으로 더한다';$('key').innerHTML=`막대의 길이가 수요량이다. <b style="color:${cK}">경상</b>과 <b style="color:${tJ}">진주</b>의 막대를 같은 가격에서 옆으로 잇는다.`;
   [['c1',AK,b.k,cK,'경상',cK],['c2',S.a,b.j,cJ,'진주',cJ]].forEach(([id,A,q,c,n,tc],i)=>{$('t'+(i+1)).innerHTML=`${n}의 수요 <span>${q>1e-6?ea(q):'사지 않음'}</span>`;const g=Plot(id,{...sml,x:[0,12],y:[0,120],yt:40,yl:'가격(만원)'});if(!g)return;
    g.line([[0,S.p],[12,S.p]],cBEST,1.6,DASH);hbar(g,0,q,S.p,c,10);if(A>.5)g.line([[0,A],[A/10,0]],tc,2.6);if(q>1e-6)g.dot(q,S.p,tc,4.5);g.done(`${n}의 수요곡선. 가격 ${mo(S.p)}에서 ${ea(q)}`);});
   $('t3').innerHTML='시장수요 <span>두 사람의 합</span>';
   const g=Plot('c3',{x:[0,20],y:[0,120],xt:2,xt2:4,yt:20,lw:2.5,yl:'가격(만원)',xl:'수량(개)'});
   if(g){const N=Names(g),L=sumH(S.a),A0=quiz?q0.a:AK;if(!hid&&Math.abs(A0-S.a)>.5)g.line(sumH(A0),'#8b9aa0',1.6,DOT);
    g.line([[0,S.p],[20,S.p]],cBEST,2,DASH);hbar(g,0,b.k,S.p,cK,22);hbar(g,b.k,b.q,S.p,cJ,22);g.line(L,cSUM,3);N.path(L);N.path([[0,S.p],[20,S.p]]);N.rect((g.X(0)+g.X(b.q))/2,g.Y(S.p),g.X(b.q)-g.X(0),22);
    const s=(x0,x1,n,c)=>inbar(g,N,(g.X(x0)+g.X(x1))/2,g.Y(S.p)-(S.p<4?6:0),g.X(x1)-g.X(x0)>N.wd(`${n} 00개`)+4?`${n} ${ea(x1-x0)}`:n,c,g.X(x1)-g.X(x0));if(b.k>1e-6)s(0,b.k,'경상','#fff');if(b.j>1e-6)s(b.k,b.q,'진주','#0c2f45');
    if(b.kink!=null){const x=Math.abs(S.a-AK)/10;g.dot(x,b.kink,cSUM,5,true);N.rect(g.X(x),g.Y(b.kink),12,12);if(Math.abs(b.kink-S.p)>1)N.put(`꺾이는 점 ${mo(b.kink)}`,g.X(x),g.Y(b.kink),cSUM);}
    if(b.q>1e-6){g.dot(b.q,S.p,cSUM,6);N.put(`시장수요량 ${ea(b.q)}`,g.X(b.q),g.Y(S.p),cSUM);}
    N.put(`가격 ${mo(S.p)}`,g.X(17.4),g.Y(S.p),cBEST,1.2);g.done(`시장수요곡선. 가격 ${mo(S.p)}에서 경상 ${ea(b.k)}, 진주 ${ea(b.j)}, 합계 ${ea(b.q)}`);}
   $('st').innerHTML=b.q>1e-6?`가격 ${mo(S.p)}에서 경상 <b>${ea(b.k)}</b>, 진주 <b>${ea(b.j)}</b>를 사므로 시장수요량은 <b>${ea(b.q)}</b>이다.`:`가격 ${mo(S.p)}에서는 아무도 사지 않는다.`;
   rows([['가격(만원)',nf(a===b?S.p:quiz?q0.p:S.p),nf(S.p),df(quiz?q0.p:S.p,S.p)],['진주의 최고 지불의사(만원)',nf(quiz?q0.a:AK),nf(S.a),df(quiz?q0.a:AK,S.a)],[`<b style="color:${cK}">경상의 수요량(개)</b>`,n1(a.k),n1(b.k),df(a.k,b.k)],[`<b style="color:${tJ}">진주의 수요량(개)</b>`,n1(a.j),n1(b.j),df(a.j,b.j)],['<b>시장수요량(개)</b>',n1(a.q),n1(b.q),df(a.q,b.q)]]);
   read([b.kink==null?(S.a>.5?'<b>같은 지불의사:</b> 두 사람이 같은 가격에서 사기 시작하므로 시장수요곡선이 꺾이지 않는다.':'<b>수요가 0인 사람:</b> 시장수요곡선이 경상의 수요곡선과 같다.'):`<b>꺾이는 점:</b> ${mo(b.kink)}보다 비싸면 ${S.a>AK?'진주':'경상'}만 산다. 그 아래에서는 두 사람이 산다.`,b.k<1e-6!==b.j<1e-6?`<b>한 사람의 수요:</b> 지금 가격에서는 ${b.k>1e-6?'경상':'진주'}만 산다.`:null]);
   const eq=(A,q)=>A<.5?'0 (수요 없음)':A<S.p-1e-6?`(${nf(A)} − ${nf(S.p)}) ÷ 10은 0보다 작으므로 0`:`(${nf(A)} − ${nf(S.p)}) ÷ 10 = ${n1(q)}`;$('calc').innerHTML=`<p>경상: ${eq(AK,b.k)}</p><p>진주: ${eq(S.a,b.j)}</p><p>시장수요량 = ${n1(b.k)} + ${n1(b.j)} = ${n1(b.q)}개</p>`;
  }else if(v===2){const b=publ(S.q,S.a),a=quiz?publ(q0.q,q0.a):publ(S.q,AK);
   $('c0').textContent='골목에 다는 가로등: 위로 더한다';$('key').innerHTML=`막대의 높이가 지불의사이다. <b style="color:${cK}">경상</b>과 <b style="color:${tJ}">진주</b>의 막대를 같은 수량에서 위로 쌓는다.`;
   if(veil){$('c0').textContent='골목에 다는 가로등';$('key').textContent='두 사람의 합은 확인한 뒤에 나타난다.';}
   [['c1',AK,b.k,cK,'경상',cK],['c2',S.a,b.j,cJ,'진주',cJ]].forEach(([id,A,p,c,n,tc],i)=>{$('t'+(i+1)).innerHTML=`${n}의 지불의사 <span>${mo(p)}</span>`;const g=Plot(id,{...sml,x:[0,12],y:[0,120],yt:40,yl:'지불의사(만원)'});if(!g)return;
    vbar(g,S.q,0,p,c,10);if(A>.5)g.line([[0,A],[A/10,0]],tc,2.6);g.dot(S.q,p,tc,4.5);g.done(`${n}의 지불의사. ${ea(S.q)}에서 ${mo(p)}`);});
   $('t3').innerHTML=veil?'가로등의 한계비용':'지불의사의 합과 한계비용';
   const g=Plot('c3',{x:[0,12],y:[0,200],xt:1,xt2:2,yt:40,lw:2.5,yl:'지불의사, 비용(만원)',xl:'가로등의 수(개)'});
   if(g){const N=Names(g),L=sumV(AK,S.a),A0=quiz?q0.a:AK,M=[[0,40],[12,160]];
    if(!veil){if(!hid&&Math.abs(A0-S.a)>.5)g.line(sumV(AK,A0),'#8b9aa0',1.6,DOT);vbar(g,S.q,0,b.k,cK,24);vbar(g,S.q,b.k,b.s,cJ,24);g.line(L,cSUM,3);N.path(L);if(b.s>1)N.rect(g.X(S.q),(g.Y(0)+g.Y(b.s))/2,26,g.Y(0)-g.Y(b.s));}
    g.line(M,cMC,2.8);N.path(M);N.rect(g.X(S.q),g.Y(b.mc),14,14);g.dot(S.q,b.mc,cMC,5);
    if(!veil){g.dot(b.Qo,b.Po,'#a87400',7);N.rect(g.X(b.Qo),g.Y(b.Po),14,14);if(Math.abs(S.q-b.Qo)>.05){g.dot(S.q,b.s,cSUM,6);N.rect(g.X(S.q),g.Y(b.s),14,14);N.put(`합 ${mo(b.s)}`,g.X(S.q),g.Y(b.s),cSUM);}
     N.put(`효율적인 수량 ${ea(b.Qo)}`,g.X(b.Qo),g.Y(b.Po),cBEST);
     if(!nar){if(b.k>18)N.put('경상 '+n1(b.k),g.X(S.q),g.Y(b.k/2),cK,1.1);if(b.j>18)N.put('진주 '+n1(b.j),g.X(S.q),g.Y(b.k+b.j/2),tJ,1.1);}
     const h=Math.max(.6,Math.min(1.6,(AK+S.a)/60));N.put('지불의사의 합',g.X(h),g.Y(wt(AK,h)+wt(S.a,h)),cSUM);}
    N.put('한계비용',g.X(10.6),g.Y(146),cMC);g.done(veil?`가로등의 한계비용. ${ea(S.q)}에서 ${mo(b.mc)}`:`가로등 ${ea(S.q)}에서 지불의사의 합 ${mo(b.s)}, 한계비용 ${mo(b.mc)}, 효율적인 수량 ${ea(b.Qo)}`);}
   const d=b.s-b.mc;$('st').innerHTML=veil?`가로등 <b>${ea(S.q)}</b>를 두 사람이 함께 쓴다. 지불의사는 경상 ${mo(b.k)}, 진주 ${mo(b.j)}이다.`:`${ea(S.q)}에서 지불의사의 합은 <b>${mo(b.s)}</b>, 한계비용은 <b>${mo(b.mc)}</b>이다. ${Math.abs(d)<.05?'두 값이 같다.':d>0?'더 달면 이득이 늘어난다.':'줄이면 이득이 늘어난다.'}`;
   rows([['가로등의 수(개)',n1(a.q),n1(b.q),df(a.q,b.q)],[`<b style="color:${cK}">경상의 지불의사(만원)</b>`,n1(a.k),n1(b.k),df(a.k,b.k)],[`<b style="color:${tJ}">진주의 지불의사(만원)</b>`,n1(a.j),n1(b.j),df(a.j,b.j)],['<b>지불의사의 합(만원)</b>',n1(a.s),n1(b.s),df(a.s,b.s)],[`<b style="color:${cMC}">한계비용(만원)</b>`,n1(a.mc),n1(b.mc),df(a.mc,b.mc)],[`<b style="color:${cBEST}">효율적인 수량(개)</b>`,n1(a.Qo),n1(b.Qo),df(a.Qo,b.Qo)]]);
   read([Math.abs(S.q-b.Qo)<.05?'<b>효율적인 수량:</b> 지불의사의 합과 한계비용이 같다.':S.q<b.Qo?'<b>부족한 가로등:</b> 한 사람의 지불의사가 한계비용보다 작아도 합이 크면 더 다는 것이 바람직하다.':'<b>너무 많은 가로등:</b> 지불의사의 합이 한계비용보다 작다.',S.a<.5?'<b>수요가 0인 사람:</b> 합이 경상의 지불의사와 같다. 방의 조명등과 같은 곡선이다.':null]);
   const lo=Math.min(AK,S.a),one=lo<.5||b.Qo>lo/10+1e-6;$('calc').innerHTML=`<p>지불의사: 경상 ${b.k>0?`80 − 10 × ${n1(S.q)} = ${n1(b.k)}`:'0'}, 진주 ${b.j>0?`${nf(S.a)} − 10 × ${n1(S.q)} = ${n1(b.j)}`:'0'}</p><p>합 = ${n1(b.k)} + ${n1(b.j)} = ${n1(b.s)}만원, 한계비용 = 40 + 10 × ${n1(S.q)} = ${n1(b.mc)}만원</p><p>효율적인 수량: ${one?`${nf(Math.max(AK,S.a))} − 10Q`:`${nf(AK+S.a)} − 20Q`} = 40 + 10Q → Q = ${n1(b.Qo)}${one&&lo>.5?` (${n1(lo/10)}개보다 많으면 한 사람의 지불의사만 남는다)`:''}</p>`;
  }else{const b=ride(S.hJ,S.hK),a=quiz?ride(q0.hJ,q0.hK):ride(0,0),any=S.hJ+S.hK>.5;
   $('c0').textContent='무임승차: 지불의사를 낮추어 말하면';$('key').innerHTML=`실선은 실제 지불의사, <b>점선</b>은 말한 지불의사이다. <b style="color:${cDW}">보라색</b>은 사중손실이다.`;
   [['c1',S.hK,b.u,b.rk,cK,'경상',cK],['c2',S.hJ,b.v,b.rj,cJ,'진주',cJ]].forEach(([id,h,A,p,c,n,tc],i)=>{$('t'+(i+1)).innerHTML=`${n} <span>${h>.5?`${mo(h)} 낮추어 말함`:'사실대로 말함'}</span>`;const g=Plot(id,{...sml,xt2:2,x:[0,8],y:[0,80],yt:20,yl:'지불의사(만원)'});if(!g)return;
    vbar(g,b.Q,0,p,c,10);g.line([[0,AK],[8,0]],tc,2.6);if(h>.5&&A>.5)g.line([[0,A],[A/10,0]],tc,2.2,DASH);if(b.Q>1e-6)g.dot(b.Q,p,tc,4.5);g.done(`${n}의 실제 지불의사와 말한 지불의사. 공급량에서 말한 지불의사 ${mo(p)}`);});
   $('t3').innerHTML='두 사람의 합과 한계비용';
   const g=Plot('c3',{x:[0,8],y:[0,160],xt:1,yt:40,lw:2.5,yl:'지불의사, 비용(만원)',xl:'가로등의 수(개)'});
   if(g){const N=Names(g),L=sumV(AK,AK),R=sumV(b.u,b.v),M=[[0,40],[8,120]],gap=b.Qo-b.Q>.03;
    if(gap)g.area([[b.Q,MCq(b.Q)],[b.Q,2*wt(AK,b.Q)],[b.Qo,80]],'var(--violet)',.36);
    g.line([[b.Qo,0],[b.Qo,80]],'#a87400',1.4,DOT);if(gap&&b.Q>.01)g.line([[b.Q,0],[b.Q,MCq(b.Q)]],'#52666d',1.4,DOT);
    g.line(L,cSUM,3).line(M,cMC,2.8);if(any&&b.u+b.v>.5)g.line(R,'#40545b',2.4,DASH);N.path(L);N.path(M);if(any)N.path(R);
    g.dot(b.Qo,80,'#a87400',7);N.rect(g.X(b.Qo),g.Y(80),14,14);if(gap){g.dot(b.Q,MCq(b.Q),cSUM,6);N.rect(g.X(b.Q),g.Y(MCq(b.Q)),14,14);}
    if(gap){const x=(2*b.Q+b.Qo)/3,y=(MCq(b.Q)+2*wt(AK,b.Q)+80)/3,t='사중손실',tall=g.Y(MCq(b.Q))-g.Y(2*wt(AK,b.Q));if((g.X(b.Qo)-g.X(b.Q))*.62>N.wd(t)&&tall>g.fs*3)inbar(g,N,g.X(x)-2,g.Y(y),t,cDW,999);else N.put(t,g.X(b.Qo-(b.Qo-b.Q)*.45),g.Y(80+(2*wt(AK,b.Q)-80)*.45),cDW,1.2);}
    N.put(gap?`효율적인 수량 4개`:'효율적인 수량 4개를 공급',g.X(b.Qo),g.Y(80),cBEST);if(gap)N.put(`공급량 ${ea(b.Q)}`,g.X(b.Q),g.Y(MCq(b.Q)),cSUM);
    N.put(any?'실제 지불의사의 합':'지불의사의 합',g.X(1.1),g.Y(138),cSUM);N.put('한계비용',g.X(6.9),g.Y(109),cMC);if(any&&b.u+b.v>25){const x=(b.u+b.v)/75;N.put('말한 지불의사의 합',g.X(x),g.Y(wt(b.u,x)+wt(b.v,x)),'#40545b');}
    g.done(`공급량 ${ea(b.Q)}, 효율적인 수량 4개, 사중손실 ${mo(b.dwl)}`);}
   $('st').innerHTML=b.Q<1e-6?'말한 지불의사의 합이 첫 번째 등의 한계비용 40만원을 넘지 않아 <b>가로등이 공급되지 않는다.</b>':`말한 지불의사의 합이 한계비용 ${mo(MCq(b.Q))}과 같아지는 <b>${ea(b.Q)}</b>를 공급한다.${gap0(b)}`;
   const tw=z=>[...z].reduce((p,c)=>p+(c>'가'?13:7.5),14),bw=$('bars').clientWidth-50,bar=(l,p,n,c)=>`<div class="br"><span>${l}</span><div>${p+n<.05?'<b class="non">편익도 부담도 없음</b>':[[p,'#52666d','부담금 '+n1(p),n1(p)],[n,c,'순편익 '+n1(n),n1(n)]].map(([w,k,m,s])=>w>.05?`<i style="width:${w/240*100}%;background:${k}">${w/240*bw>tw(m)?m:w/240*bw>tw(s)?s:''}</i>`:'').join('')}</div></div>`;
   $('bars').innerHTML=bar('경상',b.pk,b.nk,cK)+bar('진주',b.pj,b.nj,'#2a6f9f');
   const R=(n,k,c)=>[c?`<b style="color:${c}">${n}</b>`:n,n1(a[k]),n1(b[k]),df(a[k],b[k])];
   rows([R('<b>가로등의 공급량(개)</b>','Q'),R('경상의 부담금(만원)','pk',cK),R('진주의 부담금(만원)','pj',tJ),R('경상의 순편익(만원)','nk',cK),R('진주의 순편익(만원)','nj',tJ),R('사중손실(만원)','dwl',cDW)]);
   read([!any?'<b>사실대로 말할 때:</b> 효율적인 수량이 공급되고 사중손실이 없다.':b.Q<1e-6?'<b>사라진 공공재:</b> 두 사람 모두 원하는 가로등이 하나도 공급되지 않는다.':Math.abs(b.pj-b.pk)<.05?'<b>같은 부담:</b> 두 사람이 똑같이 낮추어 말해 부담은 같고 공급량만 줄어든다.':`<b>무임승차:</b> ${b.pj<b.pk?'진주':'경상'}가 덜 내고 같은 가로등을 쓴다.`.replace('경상가','경상이'),b.dwl>.05?`<b>과소공급:</b> 효율적인 수량보다 ${ea(4-b.Q)} 적다.`:null]);
   $('calc').innerHTML=b.Q<1e-6?`<p>말한 지불의사의 합은 첫 번째 등에서 ${nf(b.u)} + ${nf(b.v)} = ${nf(b.u+b.v)}만원 이하이다. 한계비용은 40만원부터 시작한다.</p><p>사중손실 = ½ × 4 × (160 − 40) = 240만원</p>`:`<p>공급량: 말한 지불의사 ${n1(b.rk)} + ${n1(b.rj)} = ${n1(b.rk+b.rj)}만원, 한계비용 40 + 10 × ${nf(b.Q,2).replace(/\.?0+$/,'')} = ${n1(MCq(b.Q))}만원</p><p>총비용 ${n1(b.TC)}만원 = 경상 ${n1(b.pk)} + 진주 ${n1(b.pj)}</p><p>한 사람의 편익 ${n1(b.b)}만원. 순편익 = 편익 − 부담금</p><p>사중손실 = ½ × (4 − ${n1(b.Q)}) × (${n1(2*wt(AK,b.Q))} − ${n1(MCq(b.Q))}) = ${n1(b.dwl)}만원</p>`;
  }
  if(v===3){const on=(j,k)=>Math.abs(S.hJ-j)<.5&&Math.abs(S.hK-k)<.5?' class="here"':'',c=(j,k)=>{const r=ride(j,k);return `<td${on(j,k)}><b style="color:${cK}">${nf(r.nk)}</b>, <b style="color:${tJ}">${nf(r.nj)}</b></td>`;};
   $('padh').textContent='선택에 따른 순편익(만원)';$('pad').innerHTML=`<table><tr><th></th><th>진주<br>사실대로</th><th>진주<br>30 낮춤</th></tr><tr><th>경상 사실대로</th>${c(0,0)}${c(30,0)}</tr><tr><th>경상 30 낮춤</th>${c(0,30)}${c(30,30)}</tr></table><p class="lab-note">칸마다 경상, 진주의 순서이다.</p>`;}
  else{$('padh').textContent='두 방법의 차이';$('pad').innerHTML='<table><tr><th></th><th>방의 조명등</th><th>골목의 가로등</th></tr><tr><th>쓰는 방식</th><td>각자 따로</td><td>함께</td></tr><tr><th>같은 것</th><td>가격</td><td>수량</td></tr><tr><th>더하는 것</th><td>수량</td><td>지불의사</td></tr></table>';}
 },
 /* 단계별 설명: 두 사람의 수요곡선 위 같은 점을 옆으로, 위로 더하는 과정을 나란히 보여 준다. 두 그래프의 눈금은 같다 */
 drawShow(S){const q=S.sq,p=wt(AK,q),o={x:[0,16],y:[0,160],xt:2,xt2:4,yt:20,lw:2.8,xl:'수량(개)',yl:'가격, 지불의사(만원)'},px=Math.max(14,Math.min(26,$('s1').clientHeight/20)),D=[[0,AK],[8,0]],near=Math.abs(q-Math.round(q))<.02;
  const one=(id,f)=>{const g=Plot(id,o);if(!g)return;const N=Names(g);g.line(D,cK,2.4,DASH);N.path(D);f(g,N);};
  const two=t=>`<b style="color:${cK}">${t}</b> + <b style="color:${tJ}">${t}</b>`;
  $('s1h').innerHTML=S.z1>.99?`가격 ${mo(p)}에서 ${two(ea(q))} = <b>${ea(2*q)}</b>`:'각자 따로 쓴다';$('s2h').innerHTML=S.z2>.99?`가로등 ${ea(q)}에서 ${two(mo(p))} = <b>${mo(2*p)}</b>`:'함께 쓴다';
  one('s1',(g,N)=>{const L=[[0,80],[16,0]];if(S.zc>.02){g.line(L,cSUM,3,`opacity="${S.zc}"`);N.path(L);}
   if(S.z1>.02){hbar(g,0,q,p,cK,px);hbar(g,q,q+q*S.z1,p,cJ,px);N.rect((g.X(0)+g.X(2*q))/2,g.Y(p),g.X(2*q)-g.X(0),px);}else g.drop(q,p,'#52666d');
   if(q>2.5&&near){g.dot(4,60,cSUM,5,true);N.rect(g.X(4),g.Y(60),12,12);}
   g.dot(q,p,cK,6,true);N.rect(g.X(q),g.Y(p),14,14);if(S.z1>.99){g.dot(2*q,p,cSUM,6.5);if(near){N.put(ea(2*q),g.X(2*q),g.Y(p),cSUM);if(q>2.5){const r=g.X(q)-g.X(0);inbar(g,N,g.X(q/2),g.Y(p),'경상 '+ea(q),'#fff',r);inbar(g,N,g.X(q*1.5),g.Y(p),'진주 '+ea(q),'#0c2f45',r);}else if(g.X(q)-g.X(0)>N.wd('경상 0개')){N.put('경상 '+ea(q),(g.X(0)+g.X(q))/2,g.Y(p),cK,1.4);N.put('진주 '+ea(q),(g.X(q)+g.X(2*q))/2,g.Y(p),tJ,1.4);}}}else if(near)N.put(`(${ea(q)}, ${mo(p)})`,g.X(q),g.Y(p),cK);
   if(q>2.5){const t='한 사람의 수요',w=N.wd(t);g.raw(`<text x="${g.X(5.9)}" y="${g.Y(10)+g.fs*.35}" font-size="${g.fs}" text-anchor="end" style="fill:${cK};font-weight:700">${t}</text>`);N.rect(g.X(5.9)-w/2,g.Y(10),w,g.fs*1.25);}else N.put('한 사람의 수요',g.X(6.6),g.Y(14),cK);if(S.zc>.98)N.put('시장수요 P = 80 − 5Q',g.X(12),g.Y(20),cSUM);g.done(`방의 조명등. 가격 ${mo(p)}에서 한 사람 ${ea(q)}${S.z1>.99?`, 두 사람 ${ea(2*q)}`:''}`);});
  one('s2',(g,N)=>{const L=[[0,160],[8,0]];if(S.zc>.02){g.line(L,cSUM,3,`opacity="${S.zc}"`);N.path(L);}
   if(S.z2>.02){vbar(g,q,0,p,cK,px);vbar(g,q,p,p+p*S.z2,cJ,px);N.rect(g.X(q),(g.Y(0)+g.Y(2*p))/2,px,g.Y(0)-g.Y(2*p));}else g.drop(q,p,'#52666d');
   if(q>2.5&&near){g.dot(2,120,cSUM,5,true);N.rect(g.X(2),g.Y(120),12,12);}
   g.dot(q,p,cK,6,true);N.rect(g.X(q),g.Y(p),14,14);if(S.z2>.99){g.dot(q,2*p,cSUM,6.5);if(near){N.put('경상 '+mo(p),g.X(q),g.Y(p/2),cK,1.4);N.put('진주 '+mo(p),g.X(q),g.Y(p*1.5),tJ,1.4);N.put(mo(2*p),g.X(q),g.Y(2*p),cSUM);}}else if(near)N.put(`(${ea(q)}, ${mo(p)})`,g.X(q),g.Y(p),cK);
   if(S.zc>.98)N.put('시장수요 P = 160 − 20Q',g.X(3),g.Y(100),cSUM);N.put('한 사람의 수요',g.X(6.6),g.Y(14),cK);g.done(`골목의 가로등. ${ea(q)}에서 한 사람 ${mo(p)}${S.z2>.99?`, 두 사람 ${mo(2*p)}`:''}`);});},
};
const gap0=b=>b.dwl>.05?` 효율적인 수량보다 ${ea(b.Qo-b.Q)} 적다.`:'';
/* ‘단계별 설명’ 화면. 위쪽 단추나 주소 끝의 ?mode=show로 연다. 공통 엔진은 고치지 않고 함수를 감싸서 쓴다. */
const Show={i:0,go(i,ms=900){const L=LESSON.steps;if(i<0||i>=L.length)return;Show.i=i;drawP();goTo({...S,...L[i].s},ms);}};
{const mode0=setMode,pred0=drawP,start0=start;
 document.querySelector('.lab-actions').insertAdjacentHTML('afterbegin','<button id="show" aria-pressed="false">단계별 설명</button>');
 setMode=m=>{const b=$('show'),on=m==='show';b.setAttribute('aria-pressed',on);b.textContent=on?'설명 닫기':'단계별 설명';if(!on){mode0(m);return;}
  Sub.open=false;cancelAnimationFrame(anim);App.mode='show';App.picks={};App.checked=true;App.shown=[];document.body.className='m-show';for(const z of document.querySelectorAll('[data-mode]'))z.setAttribute('aria-pressed',false);Object.assign(S,LESSON.steps[0].s);Show.go(0,0);};
 drawP=()=>{if(App.mode!=='show'){pred0();return;}const n=LESSON.steps.length,i=Show.i;
  $('pred').innerHTML=`<p class="stn">단계 ${i+1} / ${n}</p><p class="stt" aria-live="polite">${LESSON.steps[i].t}</p><div class="row"><button data-step="-1" ${i?'':'disabled'}>이전</button>${i<n-1?'<button class="main" data-step="1">다음</button>':'<button class="main" data-mode="quiz">강의 문제로</button>'}</div>`;};
 start=()=>{start0();if(new URLSearchParams(location.search).get('mode')==='show')setMode('show');};
 $('show').addEventListener('click',()=>setMode(App.mode==='show'?'quiz':'show'));
 document.addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(!b)return;const d=+b.dataset.step;Show.go(Show.i+d);(document.querySelector(`#pred [data-step="${d}"]:not(:disabled)`)||document.querySelector('#pred .main'))?.focus();});
 document.addEventListener('keydown',e=>{if(App.mode!=='show'||e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;const d={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[e.key];if(d){e.preventDefault();Show.go(Show.i+d);}});}
Object.assign(window.labTest,{priv,publ,ride});
