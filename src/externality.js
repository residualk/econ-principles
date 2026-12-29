/* 강의안의 두 시장. 보기 1: 전기(부정적 외부효과), 보기 2: 교육(긍정적 외부효과). 한계편익과 한계비용은 강의안 그래프의 직선이다.
   전기: MB = 450 − 0.5Q, MC = 50 + 0.5Q (원/kWh, 억 kWh). 교육: MB = 350 − 0.5Q, MC = 50 + 0.5Q (만원/년, 만 년).
   두 시장 모두 가격 × 수량의 단위가 억원이다. x는 한계외부비용(편익), t는 1단위당 세금(보조금)이다. */
const cREV='#0a6e70',cEXP='#a3245c',cOPT='#7d5600';
const U={1:{p:'원',q:'억 kWh',ext:'외부비용',full:'외부비용(=오염피해)',pol:'세금',one:'1kWh',A:450,Q:400},2:{p:'만원',q:'만 년',ext:'외부편익',full:'외부편익(=파급효과)',pol:'보조금',one:'1년',A:350,Q:300}};
const MB=(v,q)=>U[v].A-.5*q,MC=q=>50+.5*q;
const ext=(v,x,t,pol)=>{const Q=v===1?400-t:300+t,Qo=v===1?400-x:300+x;return{Q,Qo,P:MB(v,Q),Po:v===1?MB(1,Qo):MC(Qo),gov:v===1?(pol==='sub'?-t*(400-Q):t*Q):-t*Q,tot:x*Q,dwl:(x-t)**2/2,max:Qo*Qo/2};};
const eok=v=>{const w=Math.round(Math.abs(v)),j=Math.floor(w/10000),r=w%10000;return (j?nf(j)+'조'+(r?' ':''):'')+(r||!j?nf(r)+'억':'')+'원';};
const pr=(v,z)=>v===1||Math.abs(z)<.5?nf(z)+'원':nf(z)+'만 원',polN=(v,pol)=>v===2?'보조금':pol==='sub'?'감축 보조금':'세금';
const gap=(b,v)=>Math.abs(b.Q-b.Qo)<.5?'같다':b.Q>b.Qo?'많다':'적다';
const LESSON={
 base:{view:1,x:100,t:0,pol:'tax'},first:v=>v===1?{x:120,t:60}:{x:80,t:120},
 sliders:[{view:1,k:'x',t:'한계외부비용',h:'1kWh를 더 생산할 때 생기는 오염피해이다.',u:'원',c:'var(--violet)',min:0,max:200,step:10,lo:'0',hi:'200'},
  {view:1,k:'t',t:'정책의 크기',h:'1kWh당 세금 또는 감축 보조금이다.',u:'원',c:'var(--rust)',min:0,max:200,step:10,lo:'0 정책 없음',hi:'200'},
  {view:2,k:'x',t:'한계외부편익',h:'교육을 1년 더 받을 때 생기는 파급효과이다.',u:'만원',c:'var(--violet)',min:0,max:200,step:10,lo:'0',hi:'200'},
  {view:2,k:'t',t:'보조금의 크기',h:'교육 1년당 소비자에게 주는 금액이다.',u:'만원',c:'var(--blue)',min:0,max:200,step:10,lo:'0 정책 없음',hi:'200'}],
 events:[['교정적 세금 (강의)',{view:1,x:100,t:100,pol:'tax'}],['교정적 보조금 (강의)',{view:2,x:100,t:100}],['세금이 외부비용의 절반',{view:1,x:100,t:50,pol:'tax'}],['보조금이 너무 적음',{view:2,x:100,t:30}],['세금이 외부비용의 두 배',{view:1,x:100,t:200,pol:'tax'}],['보조금이 너무 많음',{view:2,x:100,t:180}],['외부비용이 없는데 과세',{view:1,x:0,t:100,pol:'tax'}],['감축 보조금 (강의 심화)',{view:1,x:100,t:100,pol:'sub'}]],
 get free(){return '<h2 style="margin:12px 0 0">사례 고르기</h2><div class="evs">'+this.events.map((e,i)=>`<button data-ev="${i}">${e[0]}</button>`).join('')+'</div>';},
 cond:(T,v)=>`${v===1?'전기시장':'교육시장'}, ${U[v].one}당 ${U[v].ext} ${pr(v,T.x)}, ${T.t?polN(v,T.pol)+' '+pr(v,T.t):'정책 없음'}`,
 ownText:()=>'거래량은 사회적 최적과, 나머지는 정책이 없을 때와 비교한다.',
 own(T,v){const a=ext(v,T.x,0,T.pol),b=ext(v,T.x,T.t,T.pol),n=polN(v,T.pol),d=Math.abs(T.x-T.t),E=U[v].ext;
  const f1=d<1?`${T.t?`${n}이 ${E}과 같아`:`${E}이 없으므로`} 거래량이 사회적 최적과 일치한다.`:T.t<T.x?`${T.t?`${n}이 ${E}보다 작아`:'정책이 없어'} ${v===1?'여전히 너무 많이':'여전히 너무 적게'} 거래된다.`:`${n}이 ${E}보다 커서 ${v===1?'지나치게 줄어든다':'지나치게 늘어난다'}.`;
  const f2=`사중손실은 ${n}과 ${E}의 차이가 클수록 커진다. 그 차이가 ${pr(v,T.x)}에서 ${pr(v,d)}으로 ${Math.abs(d-T.x)<1?'그대로이다':d<T.x?'줄었다':'커졌다'}.`.replace(/차이가 (.+?)에서 \1으로 그대로이다/,'차이가 $1으로 그대로이다');
  const f3=T.t?(v===1?(T.pol==='sub'?'생산을 줄이면 보조금을 받으므로 생산자는 생산량을 줄이고, 그만큼 가격이 오른다.':'세금이 한계비용에 더해져 생산량이 줄고 소비자가 내는 가격이 오른다.'):'보조금을 받으면 소비자가 실제로 내는 가격이 내려가고 교육을 더 많이 받는다.'):'정책이 없으므로 가격이 변하지 않는다.';
  return[{n:'최적과 비교한 거래량',q:'거래량은 최적보다?',o:['적다','같다','많다'],a:gap(b,v),fb:{'적다':f1,'같다':f1,'많다':f1}},{n:'사중손실',q:'사중손실은?',a:mark(a.dwl,b.dwl,0),fb:{up:f2,eq:f2,dn:f2}},{n:'소비자가 내는 가격',q:'소비자 가격은?',k:'p',a:mark(a.P,b.P,1),fb:{up:f3,eq:f3,dn:f3}}];},
 quiz:[
  {t:'강의에서 본 전기시장이다. 1kWh를 생산할 때마다 100원의 외부비용(=\u2060오염피해)이 생긴다. 정부가 외부비용과 <b>똑같은 100원</b>의 세금을 부과하면 오염이 모두 사라질까?',set:{t:100},
   ask:[{n:'최적과 비교한 거래량',q:'거래량은 최적보다?',o:['적다','같다','많다'],a:'같다',fb:{'적다':'세금이 외부비용보다 클 때의 결과이다.','많다':'세금이 외부비용보다 작을 때의 결과이다. 여기서는 생산자가 외부비용을 모두 고려하게 된다.'}},{n:'외부비용(=오염피해)',q:'외부비용 (=\u2060오염피해)은?',o:['0이 된다','줄지만 남는다','변화 없음'],a:'줄지만 남는다',fb:{'0이 된다':'사회적 최적에서도 300억 kWh를 생산한다. 전기에서 얻는 편익이 오염의 피해보다 큰 만큼은 생산하는 것이 낫다.','변화 없음':'생산량이 400억에서 300억 kWh로 줄어 오염도 줄어든다.'}}],
   why:'거래량은 사회적 최적인 300억 kWh가 되고 사중손실이 사라진다. 그래도 외부비용(=\u2060오염피해)은 4조원에서 3조원으로 줄어들 뿐 남는다. 달라진 것은 생산자가 그 비용을 세금으로 부담한다는 점이다. 최적은 오염이 없는 상태가 아니다.'},
  {t:'강의에서는 외부비용과 같은 100원의 세금을 보았다. 정부가 외부비용을 잘못 측정해 <b>두 배인 200원</b>을 부과한다. 정책이 없을 때와 비교한다.',set:{t:200},
   ask:[{n:'최적과 비교한 거래량',q:'거래량은 최적보다?',o:['적다','같다','많다'],a:'적다',fb:{'같다':'세금이 외부비용과 같을 때만 최적과 일치한다.','많다':'정책이 없을 때의 결과이다. 세금이 너무 크면 반대로 지나치게 줄어든다.'}},{n:'사중손실',q:'사중손실은?',a:'eq',fb:{dn:'거래량이 최적보다 100억 kWh 많던 것이 이제는 100억 kWh 적어졌다. 벗어난 크기가 같다.',up:'세금이 외부비용의 두 배를 넘으면 그렇게 된다. 200원은 정확히 두 배이다.'}},{n:'외부비용(=오염피해)',q:'외부비용 (=\u2060오염피해)은?',a:'dn',fb:{eq:'생산량이 절반으로 줄었으므로 오염도 절반으로 줄어든다.',up:'생산량이 줄면 오염도 줄어든다.'}}],
   why:'오염은 더 줄었지만 사중손실은 5,000억원으로 정책이 없을 때와 같다. 너무 많이 생산하는 비효율이 너무 적게 생산하는 비효율로 바뀌었을 뿐이다.'},
  {t:'이번에는 <b>외부비용이 없는</b> 시장이다. 여기에 같은 100원의 세금을 부과하면 어떻게 될까?',from:{x:0},set:{x:0,t:100},
   ask:[{n:'최적과 비교한 거래량',q:'거래량은 최적보다?',o:['적다','같다','많다'],a:'적다',fb:{'같다':'외부비용이 없으면 세금을 부과하기 전의 시장균형이 이미 사회적 최적이다.','많다':'세금은 거래량을 줄인다.'}},{n:'사중손실',q:'사중손실은?',a:'up',fb:{dn:'외부비용이 있을 때의 결과이다. 여기서는 바로잡을 비효율이 없다.',eq:'편익이 비용보다 큰 거래까지 사라진다.'}}],
   why:'사중손실이 0에서 5,000억원으로 커진다. 제10장에서 본 세금의 효과이다. 같은 세금이라도 외부비용이 있으면 사중손실을 없애고, 없으면 새로 만든다.'},
  {t:'반대 방향의 외부효과이다. 교육에 100만 원의 외부편익(=\u2060파급효과)이 있어 같은 크기의 보조금을 주고 있다. 새로운 연구에서 <b>외부편익이 200만 원</b>으로 밝혀졌지만 보조금은 그대로이다.',from:{view:2,x:100,t:100},set:{view:2,x:200,t:100},
   ask:[{n:'거래량',q:'실제 거래량은?',a:'eq',fb:{up:'소비자는 외부편익을 고려하지 않는다. 보조금이 그대로이면 선택도 그대로이다.',dn:'가격과 보조금이 변하지 않았다.'}},{n:'사회적 최적 거래량',q:'사회적 최적은?',a:'up',fb:{eq:'사회가 얻는 편익이 커졌으므로 더 많이 교육받는 것이 바람직하다.',dn:'외부편익이 커지면 한계사회편익곡선이 위로 이동한다.'}},{n:'사중손실',q:'사중손실은?',a:'up',fb:{eq:'전에는 최적이었지만 이제는 최적보다 100만 년 부족하다.',dn:'최적과 실제의 차이가 새로 생겼다.'}}],
   why:'실제 거래량은 400만 년 그대로인데 사회적 최적은 500만 년으로 늘어난다. 그래서 사중손실이 0에서 5,000억원으로 커진다. 보조금도 200만 원으로 올려야 최적이 된다.'},
  {t:'다시 전기시장이다. 100원의 세금을 부과하는 대신, 생산을 1kWh <b>줄일 때마다 100원의 보조금</b>을 준다. 세금을 부과했을 때와 비교한다.',from:{t:100,pol:'tax'},set:{t:100,pol:'sub'},
   ask:[{n:'거래량',q:'거래량은?',a:'eq',fb:{up:'1kWh를 더 생산하면 보조금 100원을 포기해야 한다. 이 기회비용은 세금 100원과 같다.',dn:'포기하는 보조금과 내야 하는 세금의 크기가 같다.'}},{n:'사중손실',q:'사중손실은?',a:'eq',fb:{up:'거래량이 최적과 같으므로 사중손실이 없다.',dn:'세금을 부과했을 때 이미 0이다.'}},{n:'정부 재정',q:'정부 재정은?',o:['개선','변화 없음','악화'],a:'악화',fb:{'개선':'보조금은 정부가 지출하는 돈이다.','변화 없음':'세금은 수입이고 보조금은 지출이므로 정부 재정에 미치는 영향이 반대이다.'}}],
   why:'효율성은 같지만 분배가 다르다. 세금이면 정부가 3조원을 걷고, 감축 보조금이면 1조원을 지출한다. 누가 비용을 부담해야 하는지는 효율성만으로 답할 수 없다.'}],
 draw(S){const {view:v,x,t,pol}=S,u=U[v],b=ext(v,x,t,pol),q0=App.mode==='quiz'?{...LESSON.base,...LESSON.quiz[App.q].from}:{...S,t:0},a=ext(q0.view,q0.x,q0.t,q0.pol),on=t>.5,src=App.mode==='own'&&!App.checked?T:S,n=polN(v,pol),d=b.Q-b.Qo,same=Math.abs(d)<.5;
  $('vw').hidden=App.mode==='quiz';$('pw').hidden=v!==1;document.querySelectorAll('[data-pol]').forEach(z=>{z.setAttribute('aria-pressed',z.dataset.pol===src.pol);z.disabled=App.mode==='quiz';});
  $('c0').textContent=v===1?'전기시장: 부정적 외부효과':'교육시장: 긍정적 외부효과';document.querySelector('#res thead th:nth-child(2)').textContent=App.mode==='quiz'?'처음':'정책 없음';
  const tw=z=>[...z].reduce((p,c)=>p+(c>'가'?13:7.5),14),bw=$('bars').clientWidth-126,bar=(l,z)=>{const s=z.reduce((p,c)=>p+c[0],0);return `<div class="br"><span>${l}</span><div>${s>.5?z.map(([w,c,m])=>w>.5?`<i style="width:${w/s*100}%;background:${c}">${w/s*bw>tw(m+' '+eok(w))?m+' '+eok(w):w/s*bw>tw(m)?m:''}</i>`:'').join(''):'<span style="padding-left:7px;font-weight:400">없음</span>'}</div></div>`;};
  $('bars').innerHTML=bar('사회적 잉여',[[b.max-b.dwl,'#4b6470','달성한 잉여'],[b.dwl,'#5142a0','사중손실']])+(v===1?bar(u.full,[[x*b.Q,'#6b5a4a','남은 피해'],[x*(400-b.Q),'#8a9ea3','줄어든 피해']]):bar(u.full,[[x*300,'#6b5a4a','원래의 효과'],[x*(b.Q-300),'#1f619c','늘어난 효과']]))+
   `<p>${same?v===1&&x>.5&&on?`사중손실이 없다. ${u.full.replace('=','=\u2060')} ${eok(b.tot)}은 남지만 생산자가 ${pol==='sub'?'이를 고려해 생산한다':'세금으로 부담한다'}.`:'거래량이 사회적 최적과 같아 사중손실이 없다.':`거래량이 사회적 최적보다 ${nf(Math.abs(d))}${u.q} ${d>0?'많아':'적어'} 사중손실 ${eok(b.dwl)}이 생긴다.`}</p>`;
  const g=Plot('c1',{x:[0,700],y:[0,500],xt:100,xt2:200,yt:100,lw:2.6,yl:`가격(${v===1?'원/kWh':'만원/년'})`,xl:`거래량(${u.q})`});
  if(g){const L=(f,c,w,z)=>g.line([[0,f(0)],[700,f(700)]],c,w,z),mb=q=>MB(v,q),so=v===1?q=>MC(q)+x:q=>mb(q)+x,pl=v===1?q=>MC(q)+t:q=>mb(q)+t;
   /* 정부 수입(청록)과 지출(자주): 강의안 심화 슬라이드와 같은 모양이다 */
   if(on){if(v===1&&pol==='sub')g.area([[b.Q,MC(b.Q)],[400,MC(400)],[400,MC(400)+t],[b.Q,MC(b.Q)+t]],cEXP,.2);else g.area([[0,MB(v,b.Q)],[b.Q,MB(v,b.Q)],[b.Q,MC(b.Q)],[0,MC(b.Q)]],v===1?cREV:cEXP,.2);}
   if(!same)g.area([[b.Qo,b.Po],[b.Q,v===1?mb(b.Q):so(b.Q)],[b.Q,v===1?so(b.Q):MC(b.Q)]],'var(--violet)',.36);
   g.line([[b.Qo,0],[b.Qo,b.Po]],cOPT,1.6,'stroke-dasharray="3 3"').line([[b.Q,0],[b.Q,Math.max(mb(b.Q),MC(b.Q),same?0:so(b.Q))]],'#52666d',1.4,'stroke-dasharray="3 3"').line([[0,b.P],[b.Q,b.P]],'#52666d',1.2,'stroke-dasharray="3 3"');
   L(mb,'var(--blue)',3);L(MC,'var(--rust)',3);if(x>.5)L(so,'var(--violet)',2.6);if(on)L(pl,v===1?'var(--rust)':'var(--blue)',2.2,'stroke-dasharray="8 5"');
   /* 곡선 이름: 올라가는 선은 위쪽 끝, 내려가는 선은 오른쪽 아래에 둔다 */
   const up=(f,s,c,z,k='m')=>{const y=Math.min(z,f(690));g.text(2*(y-f(0)),y,s,c,'end',-8,2,k,k?1.1:1);},dn=(f,s,c,q,k='m')=>g.text(q,f(q),s,c,'start',8,-5,k,k?1.1:1);
   /* 두 곡선이 가까우면 위 곡선의 이름은 위쪽에, 아래 곡선의 이름은 아래쪽에 둔다 */
   const nar=$('c1').clientWidth<480,near=on&&x>.5&&(Math.abs(x-t)<45||(nar&&t<x)),px=Math.abs(d)/700*($('c1').clientWidth-55),
    lo1=(f,s,c,k)=>{const y=Math.min(400,f(520));g.text(2*(y-f(0)),y,s,c,'start',8,15,k,k?1.1:1);},lo2=(f,s,c,k)=>g.text(660,f(660),s,c,'end',-8,15,k,k?1.1:1);
   if(v===1){const n1='MC + '+(pol==='sub'?'보조금':'세금');const qc=nar?90:630;g.text(qc,MC(qc),'MC','var(--rust)','start',8,14,'m',1.1);dn(mb,'MB','var(--blue)',610);if(x>.5)(near&&t>x?lo1(so,'MSC','var(--violet)','m'):up(so,'MSC','var(--violet)',470));if(on)(near&&t<=x?lo1(pl,n1,'var(--rust)',''):up(pl,n1,'var(--rust)',455,''));}
   else{g.text(690,MC(690),'MC','var(--rust)','end',-6,-14,'m',1.1);g.text(70,mb(70),'MB','var(--blue)','end',-4,14,'m',1.1);if(x>.5)(near&&t>x?lo2(so,'MSB','var(--violet)','m'):dn(so,'MSB','var(--violet)',600));if(on)(near&&t<=x?lo2(pl,'MB + 보조금','var(--blue)',''):dn(pl,'MB + 보조금','var(--blue)',nar||t>x?Math.max(40,2*(t-110)):560,''));}
   if(!same){const hi=so(b.Q),lw=v===1?mb(b.Q):MC(b.Q),ym=(hi+lw)/2;if(px>=76)g.text(b.Qo+d*.64,b.Po*.36+ym*.64,'사중손실','#40338a','middle',0,5);else if(px>=20)g.text(b.Q,ym,'사중손실','#40338a',d>0?'start':'end',d>0?7:-7,5);}
   g.dot(b.Qo,b.Po,'#a87400',6);if(!same)g.dot(b.Q,b.P,'#153b45',5.5);
   g.text(b.Qo,b.Po,same?'최적 달성':'최적',cOPT,!same&&d>0?'end':'start',!same&&d>0?-10:10,5);
   if(on){const amt=eok(b.gov),c=b.gov>0?cREV:cEXP;
    if(v===1&&pol==='sub'){const n=(nar?'지출 ':'보조금 지출 ')+amt;/* 최적 표시와 가까우면 두 곡선이 만나는 점 아래에 둔다 */
     if(g.Y(250)-g.Y(b.Po)>g.fs*1.5)g.text(440,250,n,c,'start',0,5);else g.text(400,250-[...n].length*(nar?9:5),n,c,'middle',0,14);}
    else{const n1=(v===1?(nar?'세수 ':'조세수입 '):nar?'지출 ':'보조금 지출 ')+amt,f=g.fs,tx=[...n1].reduce((p,z)=>p+(z>'가'?.95:.6),0)*f,qp=700/(g.W-g.L-g.R),lo=Math.min(MB(v,b.Q),MC(b.Q)),hi=lo+t,yh=(g.Y(lo)-g.Y(hi)),ls=[MC,mb,so,pl],w=tx*qp;
     if(yh<f*1.35)g.text(0,lo,n1,c,'start',8,16);
     else{let best=null;const sx=!same&&d<0&&px<76?b.Q-62*qp:b.Q,sy=g.Y((so(b.Q)+(v===1?mb(b.Q):MC(b.Q)))/2);
      for(let i=0;i<=12;i++)for(let j=0;j<=6;j++){const q=8*qp+j*Math.max(0,b.Q-w-14*qp)/6,y=g.Y(hi)+f*.75+i*(yh-f*1.5)/12;let m=Math.min(y-g.Y(hi),g.Y(lo)-y);
       for(const fn of ls)for(const e of[0,.25,.5,.75,1])m=Math.min(m,Math.abs(g.Y(fn(q+e*w))-y));if(v===1&&q+w>sx&&Math.abs(y-sy)<f*1.2)m-=99;if(d>0&&!same&&q<b.Qo&&q+w>b.Qo-46*qp&&Math.abs(y-g.Y(b.Po))<f*1.3)m-=99;
       const sc=Math.min(m,f*1.1)-j*.4-Math.abs(i-6)*.05;if(!best||sc>best[0])best=[sc,q,y];}
      if(best[0]<-20)g.text(0,lo,n1,c,'start',8,16);else g.raw(`<text x="${g.X(best[1])}" y="${best[2]+f*.35}" font-size="${f}" style="fill:${c}">${n1}</text>`);}}}
   if(!same&&px>=60)g.span(b.Q,b.Qo,18,'#40545b',`${nf(Math.abs(d))} ${d>0?'과다':'과소'}`);
   g.done(`${v===1?'전기시장':'교육시장'}. 거래량 ${nf(b.Q)}${u.q}, 사회적 최적 ${nf(b.Qo)}${u.q}, 사중손실 ${eok(b.dwl)}`);}
  $('padbox').hidden=hiding();
  if(!hiding()){$('padn').textContent=`${n}이 ${u.ext}과 같을 때 가장 작다.`;const h=Plot('pad',{x:[0,200],y:[0,20000],xt:50,yt:10000,lw:4.3,right:12,top:26,yl:'사중손실(억원)',xl:`${n}(${u.p})`});if(h)h.line([[x,0],[x,20000]],cOPT,1.5,'stroke-dasharray="3 3"').line([[0,x*x/2],[200,x*x/2]],'#8b9aa0',1.2,'stroke-dasharray="3 3"').fn(z=>(x-z)**2/2,0,200,'var(--violet)',2.6).dot(t,b.dwl,'var(--violet)',5).done(`정책의 크기에 따른 사중손실. 현재 ${eok(b.dwl)}`);}
  rows([[`소비자가 내는 가격(${u.p})`,nf(a.P),nf(b.P),delta(a.P,b.P,0)],[`거래량(${u.q})`,nf(a.Q),nf(b.Q),delta(a.Q,b.Q,0)],['사회적 최적 거래량',nf(a.Qo),nf(b.Qo),delta(a.Qo,b.Qo,0)],[u.full.replace(')',', 억원)').replace('=','=\u2060'),nf(a.tot),nf(b.tot),delta(a.tot,b.tot,0)],[`<b style="color:${b.gov<0||(!b.gov&&a.gov<0)?cEXP:cREV}">정부 재정(억원)</b>`,nf(a.gov),nf(b.gov),delta(a.gov,b.gov,0)],['<b style="color:#40338a">사중손실(억원)</b>',nf(a.dwl),nf(b.dwl),delta(a.dwl,b.dwl,0)]]);
  const N=v===1?'외부비용':'외부편익';
  read([x<.5?(on?`<b>바로잡을 비효율이 없는 시장:</b> ${N}이 없으므로 ${n}이 오히려 사중손실을 만든다.`:`<b>${N}이 없는 시장:</b> 시장균형이 사회적 최적과 같다.`):!on?`<b>정책이 없는 시장:</b> ${v===1?'생산자가 외부비용을 고려하지 않아 너무 많이':'소비자가 외부편익을 고려하지 않아 너무 적게'} 거래된다.`:same?`<b>외부효과의 내부화:</b> ${n}이 ${N}과 같아 당사자가 사회의 ${v===1?'비용':'편익'}까지 고려해 선택한다.`:`<b>${n}의 크기:</b> ${N}보다 ${pr(v,Math.abs(x-t))} ${t<x?'작다. 더 올리면 사중손실이 줄어든다':'크다. 낮추면 사중손실이 줄어든다'}.`,x>.5&&t>2*x+.5?`<b>과도한 정책:</b> ${n}이 ${N}의 두 배보다 커서 정책이 없을 때보다 사중손실이 크다.`:null,on?`<b style="color:${b.gov<0?cEXP:cREV}">${b.gov<0?'보조금 지출':'조세수입'}:</b> 그래프의 ${b.gov<0?'자주색':'청록색'} 면적인 ${eok(b.gov)}이다.`:null]);
  $('calc').innerHTML=v===1?`<p>거래량: 450 − 0.5Q = 50 + 0.5Q + ${nf(t)} → Q = ${nf(b.Q)}</p><p>사회적 최적: 450 − 0.5Q = 50 + 0.5Q + ${nf(x)} → Q = ${nf(b.Qo)}</p><p>사중손실 = ½ × |${nf(x)} − ${nf(t)}| × |${nf(b.Q)} − ${nf(b.Qo)}| = ${eok(b.dwl)}</p><p>${pol==='sub'?`보조금 지출 = ${nf(t)}원 × 줄인 생산량 ${nf(400-b.Q)}억 kWh`:`조세수입 = ${nf(t)}원 × ${nf(b.Q)}억 kWh`} = ${eok(b.gov)}</p>`:`<p>거래량: 350 − 0.5Q + ${nf(t)} = 50 + 0.5Q → Q = ${nf(b.Q)}</p><p>사회적 최적: 350 − 0.5Q + ${nf(x)} = 50 + 0.5Q → Q = ${nf(b.Qo)}</p><p>사중손실 = ½ × |${nf(x)} − ${nf(t)}| × |${nf(b.Q)} − ${nf(b.Qo)}| = ${eok(b.dwl)}</p><p>보조금 지출 = ${nf(t)}만원 × ${nf(b.Q)}만 년 = ${eok(b.gov)}</p>`;
 },
 click(b){if(b.dataset.pol==null||App.mode==='quiz')return;cancelAnimationFrame(anim);if(App.mode==='own'){T.pol=b.dataset.pol;if(App.checked)again(false);drawP();}else S.pol=b.dataset.pol;render();}
};
Object.assign(window.labTest,{ext});
