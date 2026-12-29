/* 강의안의 한국 운동화 시장. 국내 균형 5만원·2백만 켤레, 국제가격 7만원이면 생산 3·소비 1, 3만원이면 생산 1·소비 3(백만 켤레)을 지나는 직선이다.
   수요량 = (9 − P) ÷ 2 + dd, 공급량 = (P − 1) ÷ 2 + ds. 가격은 만원, 수량은 백만 켤레이므로 잉여 1은 100억원이다. 한국은 국제가격에 영향을 주지 못한다. */
const cCS='#1f619c',cPS='#a5480f',cGAIN='#0a6e70',cPW='#7d5600';
const z2=v=>{const h=Math.round(v*100);return nf(h/100,h%10?2:h%100?1:0);};
const qD=(p,dd)=>Math.max(0,(9-p)/2+dd),qS=(p,ds)=>Math.max(0,(p-1)/2+ds);
const trade=(pw,dd,ds)=>{const top=9+2*dd,bot=1-2*ds,b0=Math.max(0,bot),P0=5+dd-ds,Q0=2+(dd+ds)/2,
  CS=p=>p>=top?0:50*(top-p)*qD(p,dd),PS=p=>p<=b0?0:50*(p-b0)*(qS(b0,ds)+qS(p,ds)),Qd=qD(pw,dd),Qs=qS(pw,ds),x=Qs-Qd;
  return{top,bot,b0,P0,Q0,Qd,Qs,x,dir:Math.abs(x)<1e-6?'교역 없음':x>0?'수출':'수입',cs0:CS(P0),ps0:PS(P0),cs:CS(pw),ps:PS(pw),w0:CS(P0)+PS(P0),w:CS(pw)+PS(pw)};};
const eok=v=>nf(v)+'억원',sg=v=>Math.round(v)?(v>0?'+':'')+nf(v)+'억원':'변화 없음';
const chg=(a,b)=>{const m=mark(a,b,2);return m==='eq'?'<span class="eq">변화 없음</span>':`<span class="${m}">${m==='up'?'▲':'▼'} ${z2(Math.abs(b-a))}</span>`;};
const LESSON={
 base:{pw:7,dd:0,ds:0},first:()=>({pw:4,dd:1,ds:0}),
 sliders:[{k:'pw',t:'국제가격',h:'세계시장에서 정해진 운동화 한 켤레의 가격이다.',u:'만원',c:cPW,min:1,max:9,step:1,lo:'1',hi:'9'},
  {k:'dd',t:'국내 수요의 변화',h:'모든 가격에서 국내 수요량이 변하는 폭이다.',u:'백만 켤레',c:cCS,min:-2,max:2,step:1,lo:'−2',hi:'+2'},
  {k:'ds',t:'국내 공급의 변화',h:'모든 가격에서 국내 공급량이 변하는 폭이다.',u:'백만 켤레',c:cPS,min:-2,max:2,step:1,lo:'−2',hi:'+2'}],
 events:[['국제가격 7만원 (강의)',{pw:7,dd:0,ds:0}],['국제가격 3만원 (강의)',{pw:3,dd:0,ds:0}],['국제가격이 국내와 같음',{pw:5,dd:0,ds:0}],['국내 소비가 없음',{pw:9,dd:0,ds:0}],['국내 생산이 없음',{pw:1,dd:0,ds:0}],['국내 수요의 증가',{pw:6,dd:2,ds:0}],['국내 공급의 감소',{pw:7,dd:0,ds:-1}],['국내 공급의 증가',{pw:4,dd:0,ds:2}]],
 get free(){return '<h2 style="margin:12px 0 0">사례 고르기</h2><div class="evs">'+this.events.map((e,i)=>`<button data-ev="${i}">${e[0]}</button>`).join('')+'</div>';},
 cond:T=>`국제가격 ${nf(T.pw)}만원, 국내 수요 ${T.dd>0?'+':''}${nf(T.dd)}, 국내 공급 ${T.ds>0?'+':''}${nf(T.ds)}(백만 켤레)`,
 ownText:()=>'교역을 하지 않을 때와 비교한다. 국내 수요와 공급은 정한 조건 그대로이다.',
 own(T){const b=trade(T.pw,T.dd,T.ds),n=b.dir==='교역 없음',e=b.dir==='수출',p=`교역이 없을 때의 국내 가격은 ${nf(b.P0)}만원이고 국제가격은 ${nf(T.pw)}만원이다. `;
  const f1=p+(n?'두 가격이 같아 수출하거나 수입할 이유가 없다.':e?'더 비싸게 팔 수 있으므로 수출한다.':'더 싸게 살 수 있으므로 수입한다.');
  const f2=n?'가격이 변하지 않으므로 이득이나 손해를 보는 쪽이 없다.':e?'국내 가격이 국제가격까지 오른다. 비싸게 파는 생산자가 이득을 보고, 소비자는 더 비싸게 산다.':'국내 가격이 국제가격까지 내린다. 싸게 사는 소비자가 이득을 보고, 생산자는 더 싸게 판다.';
  const f3=n?'교역이 일어나지 않으므로 총잉여도 그대로이다.':`이득을 보는 쪽의 증가가 다른 쪽의 감소보다 ${eok(b.w-b.w0)} 크다. 수출이든 수입이든 총잉여는 늘어난다.`;
  return[{n:'교역의 방향',q:'교역의 방향은?',o:['수출','교역 없음','수입'],a:b.dir,fb:{'수출':f1,'교역 없음':f1,'수입':f1}},{n:'이득을 보는 쪽',q:'이득을 보는 쪽은?',o:['소비자','없음','생산자'],a:n?'없음':e?'생산자':'소비자',fb:{'소비자':f2,'없음':f2,'생산자':f2}},{n:'총잉여',q:'총잉여는?',a:n?'eq':'up',fb:{up:f3,eq:f3,dn:f3}}];},
 quiz:[
  {t:'강의에서 국제가격이 7만원일 때 운동화 2백만 켤레를 수출했다. 국제가격이 <b>6만원</b>으로 내려 국내 균형가격 5만원과의 차이가 절반이 된다. 7만원일 때와 비교한다.',set:{pw:6},
   ask:[{n:'수출량',q:'수출량은?',o:['절반 초과','절반','절반 미만'],a:'절반',fb:{'절반 초과':'가격 차이가 절반이면 수출량도 절반이 된다.','절반 미만':'수요곡선과 공급곡선이 직선이므로 수출량은 가격 차이에 비례한다.'}},{n:'소비자잉여',q:'소비자잉여는?',a:'up',fb:{eq:'국내 소비자도 국제가격을 내고 산다. 가격이 7만원에서 6만원으로 내렸다.',dn:'가격이 내리면 소비자잉여는 커진다.'}},{n:'교역의 이득',q:'교역으로 늘어난 총잉여는?',o:['절반 초과','절반','절반 미만'],a:'절반 미만',fb:{'절반 초과':'이득은 삼각형 ‘라’의 넓이인데 밑변과 높이가 모두 줄어든다.','절반':'삼각형 ‘라’는 밑변뿐 아니라 높이도 절반이 되었다.'}}],
   why:'수출량은 1백만 켤레로 절반이 되지만, 교역으로 늘어난 총잉여는 200억원에서 50억원으로 4분의 1이 된다. 가격 차이가 커질수록 교역의 이득은 더 빠르게 커진다.'},
  {t:'국제가격이 7만원에서 <b>3만원</b>으로 크게 내린다. 국내 균형가격 5만원과의 차이는 2만원으로 같다. 7만원일 때와 비교한다.',set:{pw:3},
   ask:[{n:'교역의 방향',q:'교역의 방향은?',o:['수출','교역 없음','수입'],a:'수입',fb:{'수출':'해외에서 3만원에 팔리는 운동화를 5만원에 만들어 팔 수 없다.','교역 없음':'국제가격이 국내 균형가격과 같을 때의 결과이다.'}},{n:'생산자잉여',q:'생산자잉여는?',a:'dn',fb:{up:'국내에서도 3만원에 팔아야 하므로 생산량과 가격이 모두 줄어든다.',eq:'국내 생산자도 국제가격으로 팔아야 한다.'}},{n:'총잉여',q:'총잉여는?',a:'eq',fb:{up:'소비자잉여가 800억원 늘지만 생산자잉여도 800억원 줄어든다.',dn:'줄어든 생산자잉여와 늘어난 소비자잉여의 크기가 같다.'}}],
   why:'총잉여는 1,000억원으로 같다. 교역의 이득은 국제가격이 높은지 낮은지가 아니라 국내 가격과 얼마나 다른지에 달려 있다. 다만 이득을 보는 쪽이 생산자에서 소비자로 바뀐다.'},
  {t:'이번에는 국제가격이 7만원에서 국내 균형가격과 같은 <b>5만원</b>으로 내린다. 7만원일 때와 비교한다.',set:{pw:5},
   ask:[{n:'수출량',q:'수출량은?',o:['0이 된다','줄지만 남는다','변화 없음'],a:'0이 된다',fb:{'줄지만 남는다':'5만원에서는 국내 생산량과 국내 소비량이 2백만 켤레로 같다. 수출할 것이 남지 않는다.','변화 없음':'가격이 내리면 생산은 줄고 국내 소비는 늘어난다.'}},{n:'소비자잉여',q:'소비자잉여는?',a:'up',fb:{eq:'국내 소비자가 내는 가격이 7만원에서 5만원으로 내렸다.',dn:'가격이 내렸으므로 소비자는 이득을 본다.'}},{n:'총잉여',q:'총잉여는?',a:'dn',fb:{up:'소비자잉여는 300억원 늘지만 생산자잉여는 500억원 줄어든다.',eq:'수출로 얻던 이득 ‘라’가 사라진다.'}}],
   why:'시장을 열어 두어도 두 가격이 같으면 교역이 일어나지 않는다. 총잉여는 1,000억원에서 교역이 없을 때와 같은 800억원으로 줄어든다. 교역은 가격이 다르기 때문에 생긴다.'},
  {t:'국제가격이 6만원이어서 운동화를 1백만 켤레 수출하고 있다. 운동화의 인기가 높아져 <b>국내 수요가 모든 가격에서 2백만 켤레 늘어난다.</b>',from:{pw:6},set:{pw:6,dd:2},
   ask:[{n:'국내 가격',q:'국내 가격은?',k:'p',a:'eq',fb:{up:'교역이 없을 때의 결과이다. 수입할 수 있으므로 국제가격보다 비싸게 팔 수 없다.',dn:'수요가 늘어 가격이 내릴 이유가 없다.'}},{n:'국내 생산량',q:'국내 생산량은?',a:'eq',fb:{up:'생산자가 받는 가격이 6만원 그대로이므로 생산량도 그대로이다.',dn:'공급곡선과 가격이 변하지 않았다.'}},{n:'교역의 방향',q:'교역의 방향은?',o:['수출','교역 없음','수입'],a:'수입',fb:{'수출':'국내 소비량이 3.5백만 켤레로 늘어 생산량 2.5백만 켤레보다 많아진다.','교역 없음':'수요가 1백만 켤레 늘었을 때의 결과이다.'}}],
   why:'국내 가격은 국제가격으로 정해지므로 늘어난 수요는 교역량을 바꾼다. 1백만 켤레를 수출하던 나라가 1백만 켤레를 수입한다. 교역이 없었다면 가격이 5만원에서 7만원으로 올랐을 것이다.'},
  {t:'국제가격은 7만원이고 2백만 켤레를 수출하고 있다. 재료비가 올라 <b>국내 공급이 모든 가격에서 1백만 켤레 줄어든다.</b>',set:{ds:-1},
   ask:[{n:'수출량',q:'수출량은?',a:'dn',fb:{eq:'7만원에서 만들 수 있는 양이 3백만에서 2백만 켤레로 줄었다.',up:'생산이 줄면 해외에 팔 수 있는 양도 줄어든다.'}},{n:'소비자잉여',q:'소비자잉여는?',a:'eq',fb:{up:'가격과 수요곡선이 변하지 않았다.',dn:'교역이 없을 때의 결과이다. 국내 가격이 국제가격으로 정해져 있어 공급이 줄어도 오르지 않는다.'}},{n:'생산자잉여',q:'생산자잉여는?',a:'dn',fb:{eq:'가격은 그대로이지만 비용이 늘고 생산량이 줄었다.',up:'가격이 오르지 않으므로 늘어난 비용을 생산자가 모두 부담한다.'}}],
   why:'국내 가격이 7만원 그대로이므로 소비자는 영향을 받지 않는다. 줄어든 공급은 수출량을 2백만에서 1백만 켤레로 줄이고, 생산자잉여는 900억원에서 400억원이 된다. 교역은 국내의 충격이 소비자에게 전달되는 것을 막는다.'}],
 draw(S){const {pw,dd,ds}=S,b=trade(pw,dd,ds),quiz=App.mode==='quiz',q0=quiz?{...LESSON.base,...LESSON.quiz[App.q].from}:S,z=trade(q0.pw,q0.dd,q0.ds),ex=b.x>1e-6,im=b.x<-1e-6,on=ex||im;
  const a=quiz?{P:q0.pw,Qd:z.Qd,Qs:z.Qs,x:z.x,cs:z.cs,ps:z.ps,w:z.w}:{P:b.P0,Qd:b.Q0,Qs:b.Q0,x:0,cs:b.cs0,ps:b.ps0,w:b.w0},th=document.querySelectorAll('#res thead th');
  th[1].textContent=quiz?'처음':'교역 없음';th[2].textContent=quiz?'변화 후':'교역';
  const x1=Math.max(5,b.Qd,b.Qs),y1=Math.max(10,b.top),g=Plot('c1',{x:[0,x1],y:[0,y1],xt:1,yt:1,lw:2.2,right:20,yl:'가격(만원)',xl:'수량(백만 켤레)'});
  if(g){const {top,bot,b0,P0,Q0,Qd,Qs}=b,D=p=>(9-p)/2+dd,Sq=p=>(p-1)/2+ds,q0s=qS(b0,ds),lo=Math.min(P0,pw),hi=Math.max(P0,pw);
   /* 가: 교역한 뒤에도 소비자의 몫(수입은 처음의 소비자잉여), 나: 옮겨 간 잉여, 다: 생산자의 몫, 라: 새로 생긴 잉여. 강의안의 구역과 같다 */
   const A=[],put=(k,p,c,o,x,y,v)=>{if(v<.5)return;g.area(p,c,o);A.push([k,x,y,v,c]);},pU=ex?Math.min(pw,top):P0,pL=im?Math.max(pw,b0):P0;
   put('가',[[0,top],[0,pU],[qD(pU,dd),pU]],cCS,.2,qD(pU,dd)/3,pU+(top-pU)/3,b.cs0&&(ex?b.cs:b.cs0));
   if(ex)put('나',[[0,pU],[0,P0],[Q0,P0],[D(pU),pU]],cPS,.42,(D(pU)+Q0)/4,(pU+P0)/2,b.cs0-b.cs);
   if(im)put('나',[[0,pL],[0,P0],[Q0,P0],[Sq(pL),pL]],cCS,.42,(Sq(pL)+Q0)/4,(pL+P0)/2,b.ps0-b.ps);
   put('다',[[0,pL],[Sq(pL),pL],[q0s,b0],[0,b0]],cPS,.2,(Sq(pL)+q0s)/3.4,pL-(pL-b0)*.36,im?b.ps:b.ps0);
   if(ex)put('라',pw>top?[[Q0,P0],[0,top],[0,pw],[Qs,pw]]:[[Q0,P0],[Qd,pw],[Qs,pw]],cGAIN,.34,pw>top?Qs*.5:(Q0+Qd+Qs)/3,(P0+2*pw)/3,b.w-b.w0);
   if(im)put('라',pw<b0?[[Q0,P0],[q0s,b0],[0,pw],[Qd,pw]]:[[Q0,P0],[Qs,pw],[Qd,pw]],cGAIN,.34,pw<b0?Qd*.5:(Q0+Qd+Qs)/3,(P0+2*pw)/3,b.w-b.w0);
   const shift=Math.abs(dd)>.02||Math.abs(ds)>.02;
   if(Math.abs(dd)>.02)g.line([[0,9],[4.5,0]],'#9fb0b4',1.6,'stroke-dasharray="5 4"');if(Math.abs(ds)>.02)g.line([[0,1],[x1,1+2*x1]],'#9fb0b4',1.6,'stroke-dasharray="5 4"');
   g.line([[0,top],[top/2,0]],cCS,3).line([[Math.max(0,-bot/2),Math.max(0,bot)],[x1,bot+2*x1]],cPS,3);
   g.line([[0,P0],[Q0,P0]],'#6d7f85',1.3,'stroke-dasharray="3 3"');
   if(on)for(const q of[Qd,Qs])if(q>.02)g.line([[q,0],[q,pw]],'#52666d',1.2,'stroke-dasharray="3 3"');
   g.line([[0,pw],[x1,pw]],cPW,2.2,'stroke-dasharray="9 5"');
   const kx=(g.W-g.L-g.R)/x1,ky=(g.H-g.B-g.T)/y1,f=g.fs;
   /* 구역의 이름과 금액. 자리가 좁으면 이름만, 더 좁으면 적지 않는다. 다른 이름과 겹치면 뒤의 것을 뺀다 */
   const box=[],hit=(X,Y,w,h)=>box.some(r=>Math.abs(r[0]-X)<(r[2]+w)/2&&Math.abs(r[1]-Y)<(r[3]+h)/2);
   const pwL=`국제가격 ${z2(pw)}만원`,pwW=f*7.4,pwx=g.W-g.R-pwW/2,pwy=g.Y(pw)+(ex?1:-1)*f*.95;
   g.raw(`<text x="${g.W-g.R-2}" y="${pwy+f*.35}" font-size="${f}" text-anchor="end" style="fill:${cPW};font-weight:700">${pwL}</text>`);box.push([pwx,pwy,pwW,f*1.2]);
   /* 곡선 이름: 곡선의 끝에서 안쪽으로 옮기며 다른 이름과 겹치지 않는 자리를 찾는다 */
   const name=(n,c,q0,fn,sx,sy)=>{for(let i=0;i<12;i++){const q=q0-i*.12,X=g.X(q)+sx*f,Y=g.Y(fn(q))+sy*f;if(i===11||!hit(X,Y,f*1.3,f*1.5)){g.raw(`<text class="m" x="${X}" y="${Y+f*.35}" font-size="${f*1.15}" text-anchor="middle" style="fill:${c}">${n}</text>`);box.push([X,Y,f*1.1,f*1.3]);return;}}};
   name('S',cPS,Math.min(x1,(y1-bot)/2)-.12,q=>bot+2*q,-.95,-.3);name('D',cCS,Math.min(top/2-f/ky,x1-f*1.6/kx),q=>top-2*q,.85,-.6);
   if(on&&Math.abs(b.x)*kx>f*2){const t=`${ex?'수출':'수입'} ${z2(Math.abs(b.x))}백만`;g.span(Qd,Qs,pw,'#40545b',t,im);box.push([g.X((Qd+Qs)/2),g.Y(pw)+(im?1:-1)*f*1.3,Math.max(Math.abs(b.x)*kx,f*6),f*1.3]);}
   for(const [k,x,y,v,c] of A){const X=g.X(x),Y=g.Y(y),wide=k==='가'?qD(y,dd):k==='다'?qS(y,ds):k==='나'?(ex?D(y):Sq(y)):Math.abs(qS(y,ds)-qD(y,dd)),full=`${k} ${nf(v)}억`,fw=[...full].reduce((q,c)=>q+(c>'가'?.95:.58),0)*f,px=wide*kx,hh=k==='나'?Math.abs(pU-pL)*ky:f*2;if(hh<f*1.1)continue;
    for(const [t,w] of[[full,fw],[k,f]])if(px>w+4&&!hit(X,Y,w,f*1.15)){g.raw(`<text x="${X}" y="${Y+f*.35}" font-size="${f}" text-anchor="middle" style="fill:${c==='#1f619c'?'#174a78':c==='#a5480f'?'#7c350a':'#075456'};font-weight:700">${t}</text>`);box.push([X,Y,w,f*1.15]);break;}}
   if(on)g.dot(Q0,P0,'#8b9aa0',4.5).dot(Qd,pw,cCS,5).dot(Qs,pw,cPS,5);else g.dot(Q0,P0,'#153b45',6);
   g.done(`국제가격 ${z2(pw)}만원, 국내 소비 ${z2(Qd)}백만 켤레, 국내 생산 ${z2(Qs)}백만 켤레, ${on?`${b.dir} ${z2(Math.abs(b.x))}백만 켤레`:'교역 없음'}. 총잉여 ${eok(b.w)}`);}
  /* 잉여 막대 */
  const M=Math.max(a.w,b.w,1),bw=$('bars').clientWidth-78,tw=s=>[...s].reduce((q,c)=>q+(c>'가'?13:7.5),14),seg=(v,c,n)=>{const px=v/M*bw,t=`${n} ${eok(v)}`;return v<.5?'':`<i style="width:${v/M*100}%;background:${c}">${px>tw(t)?t:px>tw(eok(v))?eok(v):''}</i>`;},bar=(n,o)=>`<div class="br"><span>${n}</span><div>${seg(o.cs,cCS,'소비자잉여')}${seg(o.ps,cPS,'생산자잉여')}</div></div>`;
  const dc=b.cs-a.cs,dp=b.ps-a.ps,dw=b.w-a.w;
  $('bars').innerHTML=bar(quiz?'처음':'교역 없음',a)+(quiz&&hiding()?'<div class="br"><span>변화 후</span><div></div></div>':bar(quiz?'변화 후':'교역',b))+`<p>${quiz&&hiding()?'교역이 없으면 소비자잉여와 생산자잉여는 400억원씩이다.':Math.abs(dc)<.5&&Math.abs(dp)<.5?'두 잉여가 모두 변하지 않는다.':`소비자잉여 ${sg(dc)}, 생산자잉여 ${sg(dp)}, 총잉여 ${sg(dw)}`}</p>`;
  $('padbox').hidden=hiding();
  if(!hiding()){let m=0;const G=[];for(let i=0;i<=80;i++){const p=1+i*.1,d=trade(p,dd,ds);G.push([p,d.w-d.w0]);m=Math.max(m,d.w-d.w0);}const t=m<=800?800:m<=1600?1600:m<=2400?2400:3200,h=Plot('pad',{x:[1,9],y:[0,t],xt:2,yt:t/2,lw:3.4,right:12,top:26,yl:'교역의 이득(억원)',xl:'국제가격(만원)'});
   if(h)h.line([[b.P0,0],[b.P0,t]],'#6d7f85',1.4,'stroke-dasharray="3 3"').line(G,cGAIN,2.6).dot(pw,b.w-b.w0,cGAIN,5).done(`국제가격에 따른 교역의 이득. 현재 ${eok(b.w-b.w0)}`);}
  const tr=x=>Math.abs(x)<1e-6?'없음':(x>0?'수출 ':'수입 ')+z2(Math.abs(x)),same=a.x*b.x>-1e-9,R=(n,x,y)=>[n,z2(x),z2(y),chg(x,y)],E=(n,x,y)=>[n,nf(x),nf(y),delta(x,y,0)];
  rows([R('국내 가격(만원)',a.P,pw),R('국내 소비량(백만 켤레)',a.Qd,b.Qd),R('국내 생산량(백만 켤레)',a.Qs,b.Qs),['교역량(백만 켤레)',tr(a.x),tr(b.x),same?chg(Math.abs(a.x),Math.abs(b.x)):'<b>방향 전환</b>'],E(`<b style="color:${cCS}">소비자잉여(억원)</b>`,a.cs,b.cs),E(`<b style="color:${cPS}">생산자잉여(억원)</b>`,a.ps,b.ps),E(`<b style="color:${cGAIN}">총잉여(억원)</b>`,a.w,b.w)]);
  const c0=b.cs-b.cs0,p0=b.ps-b.ps0;
  read([on?`<b>${b.dir}:</b> 국제가격이 교역이 없을 때의 국내 가격 ${z2(b.P0)}만원보다 ${ex?'높아 해외에 판다':'낮아 해외에서 산다'}.`:`<b>교역 없음:</b> 국제가격이 국내 균형가격 ${z2(b.P0)}만원과 같다.`,
   on?`<b>${ex?'생산자':'소비자'}의 이득:</b> ${eok(ex?p0:c0)} 늘어난다. ${(ex?-c0:-p0)>.5?`${ex?'소비자':'생산자'}의 손해 ${eok(ex?-c0:-p0)}보다 ${eok(b.w-b.w0)} 크므로 보상하고도 남는다. 그러나 보상이 저절로 이루어지지는 않는다.`:`${ex?'소비자':'생산자'}의 손해는 없다.`}`:null,
   b.Qs<1e-6?'<b>국내 생산 없음:</b> 국제가격이 낮아 모두 수입한다.':b.Qd<1e-6?'<b>국내 소비 없음:</b> 국제가격이 높아 모두 수출한다.':null]);
  const tm=v=>Math.abs(v)<.005?'':v>0?` + ${z2(v)}`:` − ${z2(-v)}`;
  $('calc').innerHTML=`<p>교역이 없을 때: (9 − P) ÷ 2${tm(dd)} = (P − 1) ÷ 2${tm(ds)} → P = ${z2(b.P0)}만원, Q = ${z2(b.Q0)}백만 켤레</p><p>국내 소비량 = (9 − ${z2(pw)}) ÷ 2${tm(dd)} = ${z2((9-pw)/2+dd)}${(9-pw)/2+dd<-1e-9?' → 0':''}</p><p>국내 생산량 = (${z2(pw)} − 1) ÷ 2${tm(ds)} = ${z2((pw-1)/2+ds)}${(pw-1)/2+ds<-1e-9?' → 0':''}</p><p>교역의 이득 = 총잉여 ${nf(b.w)} − ${nf(b.w0)} = ${eok(b.w-b.w0)}</p>`;
 }
};
Object.assign(window.labTest,{trade});
