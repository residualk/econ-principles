/* 강의안의 조세귀착 사례. 가격은 만원, 수량은 천 개, 금액(잉여·조세수입)은 만원 × 천 개 = 1,000만원 단위로 계산한다.
   세전 균형 (2만원, 4천 개)을 지나는 직선이고, 탄력성은 이 점에서 잰 값이다. 탄력성 1, 세금 1이면 강의안의 숫자가 된다. */
const P0=2,Q0=4;
const tax=(t,ed,es)=>{const c=t*es/(ed+es),Q=Q0-Q0/P0*ed*c;return{c,p:t-c,Pc:P0+c,Pp:P0+c-t,Q,rev:t*Q*1000,dwl:t*(Q0-Q)/2*1000,dCS:c*(Q0+Q)/2*1000,dPS:(t-c)*(Q0+Q)/2*1000};};
const pD=(q,ed)=>P0+P0*(1-q/Q0)/ed,pS=(q,es)=>P0+P0*(q/Q0-1)/es;
const mw=v=>nf(v)+'만원',per=v=>nf(Math.round(v*1000)*10)+'원',e1=v=>nf(v,1);
const side=(ed,es)=>Math.abs(ed-es)<.05?'같다':es>ed?'소비자':'생산자',WHO={s:'생산자',d:'소비자'};
const LESSON={
 base:{t:1,ed:1,es:1,who:'s'},first:()=>({t:1.5,ed:.4,es:1.2,who:'d'}),
 sliders:[{k:'t',t:'재화 1개당 세금',h:'1개를 거래할 때마다 붙는 세금이다.',u:'만원',dg:1,c:'var(--violet)',min:0,max:2,step:.1,lo:'0',hi:'2'},
  {k:'ed',t:'수요의 가격탄력성',h:'클수록 소비자가 가격에 민감하다.',u:'세전 균형 기준',dg:1,c:'var(--blue)',min:.2,max:2,step:.2,lo:'0.2',hi:'2'},
  {k:'es',t:'공급의 가격탄력성',h:'클수록 생산자가 가격에 민감하다.',u:'세전 균형 기준',dg:1,c:'var(--rust)',min:.2,max:2,step:.2,lo:'0.2',hi:'2'}],
 events:[['생산자에게 과세 (강의)',{t:1,ed:1,es:1,who:'s'}],['소비자에게 과세 (강의)',{t:1,ed:1,es:1,who:'d'}],['공급이 더 탄력적 (강의)',{t:1,ed:1,es:2}],['공급이 덜 탄력적',{t:1,ed:1,es:.4}],['수요가 더 탄력적 (강의)',{t:1,ed:2,es:1}],['탄력적인 시장의 높은 세금',{t:1.6,ed:2,es:2}]],
 get free(){return '<h2 style="margin:12px 0 0">사례 고르기</h2><div class="evs">'+this.events.map((e,i)=>`<button data-ev="${i}">${e[0]}</button>`).join('')+'</div>';},
 cond:T=>`${WHO[T.who]}에게 1개당 ${T.t?won(T.t*10):'0원'}, 수요 탄력성 ${e1(T.ed)}, 공급 탄력성 ${e1(T.es)}`,
 ownText:()=>'부담이 더 큰 쪽은 누구이고, 조세수입과 사중손실은 강의의 경우(생산자에게 1만 원, 두 탄력성 1)와 비교해 어떠한가?',
 own(T){const a=tax(1,1,1),b=tax(T.t,T.ed,T.es),k=T.ed*T.es/(T.ed+T.es);
  const fb=T.t<.05?'세금이 없으면 두 쪽 모두 부담이 없다.':`수요 탄력성은 ${e1(T.ed)}, 공급 탄력성은 ${e1(T.es)}이다. ${side(T.ed,T.es)==='같다'?'둘이 같으면 절반씩 부담한다.':'덜 탄력적인 쪽이 더 많이 부담한다.'} 누구에게 과세하는지는 부담에 영향을 주지 않는다.`;
  const w=[];if(Math.abs(T.t-1)>.05)w.push(`세금이 ${T.t>1?'크면':'작으면'} 사중손실이 ${T.t>1?'커진다':'작아진다'}`);if(Math.abs(k-.5)>.01)w.push(`거래량이 세금에 ${k>.5?'더':'덜'} 민감하면 사중손실이 ${k>.5?'커진다':'작아진다'}`);
  const fd=T.t<.05?'세금이 없으면 거래량이 줄지 않아 사중손실도 없다.':(w.length?w.join('. ')+'.':'세금과 두 탄력성이 강의의 경우와 같다.')+` 사중손실은 ${mw(b.dwl)}이다.`,fr=T.t<.05?'세금이 없으면 조세수입도 없다.':`조세수입은 세금 ${per(T.t)}에 거래량 ${nf(b.Q*1000)}개를 곱한 ${mw(b.rev)}이다.`;
  return[{n:'더 많이 부담하는 쪽',q:'더 많이 부담하는 쪽은?',o:['소비자','같다','생산자'],a:T.t<.05?'같다':side(T.ed,T.es),fb:{'소비자':fb,'같다':fb,'생산자':fb}},{n:'사중손실',q:'사중손실은?',a:mark(a.dwl,b.dwl,0),fb:{up:fd,eq:fd,dn:fd}},{n:'조세수입',q:'조세수입은?',a:mark(a.rev,b.rev,0),fb:{up:fr,eq:fr,dn:fr}}];},
 quiz:[
  {t:'강의에서는 생산자에게 1개당 1만 원을 과세한 경우를 먼저 보았다. 반대로 같은 세금을 <b>소비자</b>에게 부과한다. 소비자가 내는 가격은 세금을 포함하고, 생산자가 받는 가격은 세금을 뺀 금액이다.',set:{who:'d'},
   ask:[{n:'소비자가 내는 가격',q:'소비자가 내는 가격은?',k:'p',a:'eq',fb:{up:'세금을 직접 내더라도 그만큼 시장 거래가격이 내려가므로 소비자의 총부담은 커지지 않는다.',dn:'시장 거래가격은 내려가지만 소비자는 여기에 세금을 더해 낸다.'}},{n:'생산자가 받는 가격',q:'생산자가 받는 가격은?',k:'p',a:'eq',fb:{up:'생산자가 세금을 직접 내지 않아도 시장 거래가격이 내려가므로 받는 금액은 그대로이다.',dn:'전에는 2만 5천 원을 받아 1만 원을 세금으로 냈다. 이제는 1만 5천 원을 받고 세금을 내지 않는다.'}},{n:'시장 거래가격',q:'시장 거래가격은?',k:'p',a:'dn',fb:{up:'소비자가 세금을 따로 내므로 생산자에게 건네는 가격은 그만큼 낮아진다.',eq:'움직이는 곡선이 공급곡선에서 수요곡선으로 바뀌어 거래가격이 달라진다.'}}],
   why:'세금은 두 가격 사이를 1만 원만큼 벌려 놓는다. 누구에게 부과하든 소비자는 2만 5천 원을 내고 생산자는 1만 5천 원을 받는다. 달라지는 것은 시장에서 주고받는 가격뿐이다.'},
  {t:'강의에서는 세금이 1개당 1만 원이었다. 세금을 5천 원으로 <b>절반</b>만 줄이면 사중손실과 조세수입도 절반만 줄어들까?',set:{t:.5},
   ask:[{n:'소비자가 내는 가격',q:'소비자가 내는 가격은?',k:'p',a:'dn',fb:{up:'세금이 줄면 두 가격의 차이가 좁아진다.',eq:'소비자가 부담하던 세금도 함께 줄어든다.'}},{n:'사중손실의 감소 폭',q:'사중손실의 감소 폭은?',o:['절반 미만','절반','절반 초과'],a:'절반 초과',fb:{'절반':'사중손실은 세금과 줄어든 거래량을 곱한 값의 절반이다. 세금이 절반이면 줄어든 거래량도 절반이 된다.','절반 미만':'삼각형의 밑변과 높이가 함께 줄어들므로 넓이는 더 빠르게 줄어든다.'}},{n:'조세수입의 감소 폭',q:'조세수입의 감소 폭은?',o:['절반 미만','절반','절반 초과'],a:'절반 미만',fb:{'절반':'세금이 줄면 거래량이 3,000개에서 3,500개로 늘어난다.','절반 초과':'거래량이 늘어나므로 조세수입은 세금만큼 빠르게 줄지 않는다.'}}],
   why:'사중손실은 500만원에서 125만원으로 4분의 1이 되고, 조세수입은 3,000만원에서 1,750만원으로 줄어든다. 사중손실은 세금의 제곱에 비례한다.'},
  {t:'강의에서는 수요가 더 탄력적일 때 생산자가 더 많이 부담하는 경우를 보았다. 반대로 마땅한 대체재가 없어 수요가 <b>덜 탄력적</b>이다(탄력성 1 → 0.4). 세금은 1만 원 그대로이다.',set:{ed:.4},
   ask:[{n:'더 많이 부담하는 쪽',q:'더 많이 부담하는 쪽은?',o:['소비자','같다','생산자'],a:'소비자',fb:{'같다':'두 탄력성이 같을 때만 절반씩 부담한다.','생산자':'수요가 더 탄력적일 때의 결과이다. 대체재가 없는 소비자는 가격이 올라도 계속 구입한다.'}},{n:'생산자가 받는 가격',q:'생산자가 받는 가격은?',k:'p',a:'up',fb:{eq:'소비자가 세금을 더 많이 떠안으면 생산자의 부담은 그만큼 가벼워진다.',dn:'세금의 크기는 같고 소비자의 몫이 커졌으므로 생산자의 몫은 작아진다.'}},{n:'사중손실',q:'사중손실은?',a:'dn',fb:{up:'사중손실은 거래량이 많이 줄수록 커진다. 수요가 비탄력적이면 거래량이 적게 줄어든다.',eq:'같은 세금이라도 줄어드는 거래량이 달라진다.'}}],
   why:'소비자가 1만 원 가운데 약 7,100원을 부담한다. 거래량이 적게 줄어 사중손실도 500만원에서 286만원으로 작아진다.'},
  {t:'수요와 공급이 <b>모두 두 배로 탄력적</b>이다(탄력성 1 → 2). 세금은 1만 원 그대로이다.',set:{ed:2,es:2},
   ask:[{n:'더 많이 부담하는 쪽',q:'더 많이 부담하는 쪽은?',o:['소비자','같다','생산자'],a:'같다',fb:{'소비자':'부담의 비율은 탄력성의 크기가 아니라 두 탄력성의 상대적 크기로 정해진다.','생산자':'부담의 비율은 탄력성의 크기가 아니라 두 탄력성의 상대적 크기로 정해진다.'}},{n:'사중손실',q:'사중손실은?',a:'up',fb:{eq:'부담의 비율은 같지만 거래량은 1,000개가 아니라 2,000개 줄어든다.',dn:'소비자와 생산자가 모두 민감하게 반응하면 거래량이 더 많이 줄어든다.'}},{n:'조세수입',q:'조세수입은?',a:'dn',fb:{eq:'세금은 같아도 거래량이 3,000개에서 2,000개로 줄어든다.',up:'조세수입은 세금에 거래량을 곱한 값이다. 거래량이 더 줄었다.'}}],
   why:'부담은 여전히 절반씩이다. 그러나 거래량이 더 많이 줄어 사중손실은 1,000만원으로 커지고 조세수입은 2,000만원으로 줄어든다.'},
  {t:'어느 시장에 1만 원의 세금을 부과했더니 소비자가 내는 가격이 2만 원에서 <b>2만 2천 원</b>으로만 올랐다. 이 시장은 어떤 시장인가?',from:{t:0},set:{t:1,ed:1.6,es:.4},
   ask:[{n:'더 많이 부담하는 쪽',q:'더 많이 부담하는 쪽은?',o:['소비자','같다','생산자'],a:'생산자',fb:{'소비자':'소비자의 부담은 가격이 오른 폭인 2천 원이다. 나머지 8천 원은 누가 부담하는가?','같다':'절반씩 부담하면 소비자가 내는 가격은 2만 5천 원이 된다.'}},{n:'더 탄력적인 쪽',q:'더 탄력적인 쪽은?',o:['수요','같다','공급'],a:'수요',fb:{'공급':'더 탄력적인 쪽이 덜 부담한다. 여기서는 소비자가 덜 부담했다.','같다':'두 탄력성이 같으면 부담도 같아야 한다.'}}],
   why:'소비자는 2천 원, 생산자는 8천 원을 부담한다. 생산자의 부담이 네 배이므로 수요가 공급보다 네 배 탄력적이다. 가격의 변화에서 거꾸로 시장의 성질을 추론한 것이다.'}],
 draw(S){const {t,ed,es,who}=S,b=tax(t,ed,es),b0=App.mode==='quiz'?{...LESSON.base,...LESSON.quiz[App.q].from}:LESSON.base,a=tax(b0.t,b0.ed,b0.es),on=t>.005,src=App.mode==='own'&&!App.checked?T:S;
  document.querySelectorAll('[data-who]').forEach(x=>{x.setAttribute('aria-pressed',x.dataset.who===src.who);x.disabled=App.mode==='quiz';});
  /* 막대의 설명이 줄바꿈되면 그림 높이가 달라지므로 막대를 먼저 그린다 */
  const bw=$('bars').clientWidth-78,bar=(n,z)=>{const s=z.reduce((x,y)=>x+y[0],0);return `<div class="br"><span>${n}</span><div>${s>1e-6?z.map(([x,c,l,v])=>x>1e-6?`<i style="width:${x/s*100}%;background:${c}">${x/s*bw>112?l+' '+v:x/s*bw>62?l:''}</i>`:'').join(''):''}</div></div>`;};
  $('bars').innerHTML=bar('세금 부담',b.Q<.005?[]:[[b.c,'#1f619c','소비자',per(b.c)],[b.p,'#a5480f','생산자',per(b.p)]])+bar('줄어든 잉여',[[b.rev,'#0a6e70','조세수입',mw(b.rev)],[b.dwl,'#5142a0','사중손실',mw(b.dwl)]])+`<p>${b.Q<.005?`세금이 너무 높아 거래가 사라졌다. 조세수입은 없고, 세전 잉여 ${mw(b.dwl)}이 모두 사중손실이 된다.`:on?`소비자잉여는 ${mw(b.dCS)}, 생산자잉여는 ${mw(b.dPS)} 줄었다. 이 가운데 사중손실 ${mw(b.dwl)}은 누구에게도 돌아가지 않는다.`:'세금이 없으면 줄어드는 잉여도 없다.'}</p>`;
  const g=Plot('c1',{x:[0,5],y:[0,5],xt:1,yt:1,lw:2.2,xf:v=>nf(v*1000),yl:'가격(만원)',xl:'거래량(개)'});
  if(g){const D=(e,s,c,w,x)=>g.line([[0,pD(0,e)-s],[5,pD(5,e)-s]],c,w,x),U=(e,s,c,w,x)=>g.line([[0,pS(0,e)+s],[5,pS(5,e)+s]],c,w,x);
   if(on){g.area([[0,P0],[b.Q,P0],[b.Q,b.Pc],[0,b.Pc]],'var(--blue)',.2).area([[0,P0],[b.Q,P0],[b.Q,b.Pp],[0,b.Pp]],'var(--rust)',.2).area([[b.Q,b.Pc],[Q0,P0],[b.Q,b.Pp]],'var(--violet)',.38);}
   if(Math.abs(ed-b0.ed)>.02)D(b0.ed,0,'var(--blue)',1.6,'stroke-opacity=".45" stroke-dasharray="2 4"');if(Math.abs(es-b0.es)>.02)U(b0.es,0,'var(--rust)',1.6,'stroke-opacity=".45" stroke-dasharray="2 4"');
   D(ed,0,'var(--blue)',3);U(es,0,'var(--rust)',3);
   if(on){if(who==='s')U(es,t,'var(--rust)',2.2,'stroke-dasharray="8 5"');else D(ed,t,'var(--blue)',2.2,'stroke-dasharray="8 5"');
    g.line([[0,b.Pc],[b.Q,b.Pc]],'#52666d',1.3,'stroke-dasharray="3 3"').line([[0,b.Pp],[b.Q,b.Pp]],'#52666d',1.3,'stroke-dasharray="3 3"').line([[b.Q,b.Pc],[b.Q,0]],'#52666d',1.3,'stroke-dasharray="3 3"').line([[b.Q,b.Pp],[b.Q,b.Pc]],'var(--violet)',4);}
   g.line([[0,P0],[Q0,P0]],'#8b9aa0',1.2,'stroke-dasharray="3 3"').dot(Q0,P0,'#52666d',5,on).text(Q0,P0,'E','#40545b','start',8,5,'m',1.15);
   /* 곡선 이름은 그림 안에 남는 위치에 둔다 */
   const dq=Math.max(.15,Q0*(1-ed*(4.6-P0)/P0)),sq=Math.min(4.75,Q0*(1+es*(4.6-P0)/P0));
   g.text(dq,pD(dq,ed),'D','var(--blue)','start',9,ed>.5?-8:4,'m',1.25).text(sq,pS(sq,es),'S','var(--rust)',sq>4.7?'middle':'start',sq>4.7?0:8,sq>4.7?-13:4,'m',1.25);
   if(on&&t>.25){if(who==='s'){const q=Math.max(.3,Math.min(4.6,Q0*(1+es*(4.6-t-P0)/P0)));g.text(q,Math.min(4.6,pS(q,es)+t),'S_tax','var(--rust)','end',-9,2,'m',1.15);}else{const q=Math.min(4.8,Q0*(1-ed*(.35+t-P0)/P0));g.text(q,Math.max(.35,pD(q,ed)-t),'D_tax','var(--blue)','end',-9,4,'m',1.15);}}
   const tall=h=>Math.abs(g.Y(0)-g.Y(h)),mid=b.Q*.5;
   if(on&&b.Q>.9){if(tall(b.c)>g.fs*1.5)g.text(mid,P0+b.c/2,'소비자 부담','#174a7a','middle',0,5);if(tall(b.p)>g.fs*1.5)g.text(mid,P0-b.p/2,'생산자 부담','#8c3f14','middle',0,5);}
   if(on&&b.dwl>700)g.text((b.Q*2+Q0)/3,(b.Pc+b.Pp+P0)/3,'사중손실','#40338a','middle',0,-6);else if(on&&b.dwl>40)g.text(b.Q,b.Pp,'사중손실','#40338a','start',8,19);
   if(on)g.dot(b.Q,b.Pc,'var(--blue)',5.5).dot(b.Q,b.Pp,'var(--rust)',5.5);
   if(on&&b.c>.12)g.raw(`<text x="${g.L+4}" y="${g.Y(b.Pc)-6}" font-size="${g.fs}" style="fill:#174a7a;font-weight:700">${nf(b.Pc,2)}</text>`);if(on&&b.p>.12)g.raw(`<text x="${g.L+4}" y="${g.Y(b.Pp)+g.fs*1.15}" font-size="${g.fs}" style="fill:#8c3f14;font-weight:700">${nf(b.Pp,2)}</text>`);
   g.done(on?`세금 ${per(t)}. 소비자가 내는 가격 ${nf(b.Pc,2)}만원, 생산자가 받는 가격 ${nf(b.Pp,2)}만원, 거래량 ${nf(b.Q*1000)}개`:'세금이 없는 균형. 2만원, 4,000개');}
  $('padbox').hidden=hiding();
  if(!hiding()){const h=Plot('pad',{x:[0,2],y:[0,8000],xt:.5,yt:4000,lw:3.7,right:10,top:26,xf:v=>nf(v,1),yl:'만원',xl:'1개당 세금(만원)'});if(h){h.fn(x=>tax(x,ed,es).rev,0,2,'var(--green)',2.6).fn(x=>tax(x,ed,es).dwl,0,2,'var(--violet)',2.6,'stroke-dasharray="7 4"').dot(t,b.rev,'var(--green)',5).dot(t,b.dwl,'var(--violet)',5).done(`세금에 따른 조세수입과 사중손실. 현재 ${mw(b.rev)}, ${mw(b.dwl)}`);}}
  const mk=(w,r)=>w==='s'?r.Pc:r.Pp;
  rows([['시장 거래가격(만원)',nf(mk(b0.who,a),2),nf(mk(who,b),2),delta(mk(b0.who,a),mk(who,b),2)],['소비자가 내는 가격(만원)',nf(a.Pc,2),nf(b.Pc,2),delta(a.Pc,b.Pc,2)],['생산자가 받는 가격(만원)',nf(a.Pp,2),nf(b.Pp,2),delta(a.Pp,b.Pp,2)],['거래량(개)',nf(a.Q*1000),nf(b.Q*1000),delta(a.Q*1000,b.Q*1000,0)],['조세수입(만원)',nf(a.rev),nf(b.rev),delta(a.rev,b.rev,0)],['사중손실(만원)',nf(a.dwl),nf(b.dwl),delta(a.dwl,b.dwl,0)]]);
  const k=ed*es/(ed+es),top=1/k;
  read(b.Q<.005?['<b>거래의 소멸:</b> 세금이 소비자의 최대 지불의사액과 생산자의 최저 수용가격의 차이만큼 커서 아무도 거래하지 않는다.','<b>조세수입:</b> 거래가 없으므로 세금을 낼 사람도 없다.']:[!on?'<b>세금이 없는 균형:</b> 소비자가 내는 가격과 생산자가 받는 가격이 같다.':`<b>부담의 비율:</b> 소비자 ${nf(b.c/t*100)}%, 생산자 ${nf(b.p/t*100)}%이다. ${side(ed,es)==='같다'?'두 탄력성이 같으면 절반씩 부담한다.':'덜 탄력적인 쪽이 더 많이 부담한다.'}`,on?`<b>과세 대상:</b> ${WHO[who]}에게 부과했지만 부담의 비율은 탄력성이 정한다.`:null,on&&t>top+.05?`<b>조세수입:</b> 세금이 ${won(top*10)}보다 높아 세금을 더 올리면 조세수입이 오히려 줄어든다.`:null]);
  $('calc').innerHTML=`<p>소비자 부담 = 세금 × 공급 탄력성 ÷ (수요 탄력성 + 공급 탄력성) = ${per(t)} × ${e1(es)} ÷ ${e1(ed+es)} = ${per(b.c)}</p><p>거래량 = 4,000 − 2,000 × ${e1(ed)} × ${nf(b.c,3)} = ${nf(b.Q*1000)}개</p><p>조세수입 = ${per(t)} × ${nf(b.Q*1000)}개 = ${mw(b.rev)}</p><p>사중손실 = ½ × ${per(t)} × (4,000 − ${nf(b.Q*1000)})개 = ${mw(b.dwl)}</p>`;
 },
 click(b){if(b.dataset.who==null||App.mode==='quiz')return;cancelAnimationFrame(anim);if(App.mode==='own'){T.who=b.dataset.who;if(App.checked)again(false);drawP();}else S.who=b.dataset.who;render();}
};
Object.assign(window.labTest,{tax});
