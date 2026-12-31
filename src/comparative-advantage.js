/* 강의안의 경상이와 진주. 하루 8시간에 경상 프로그램 16개 또는 웹사이트 w개, 진주 프로그램 8개 또는 웹사이트 16개. 각자 두 가지를 240개씩 갖추어야 한다.
   r은 교역조건(프로그램 1개와 바꾸는 웹사이트의 수)이다. 두 사람이 주고받는 양이 같도록, 먼저 240개를 채우는 쪽에 맞춰 교환량을 정한다. 모자라는 것은 직접 만든다. */
const cK='#1f619c',cJ='#a5480f',cSAVE='#0a6e70',GOAL=240;
const z2=v=>{const h=Math.round(v*100);return nf(h/100,h%10?2:h%100?1:0);};
const deal=(w,r)=>{const oK=w/16,oJ=2,lo=Math.min(oK,oJ),hi=Math.max(oK,oJ),none=hi-lo<1e-6,on=!none&&r>lo-1e-9&&r<hi+1e-9,s=none?0:oK<oJ?1:-1,n=on?Math.min(GOAL,GOAL/r):0;
  /* s = 1이면 경상이 프로그램을, −1이면 웹사이트를 판다. n은 교환하는 프로그램의 수이다. */
  const K={p:GOAL+s*n,w:GOAL-s*n*r},J={p:GOAL-s*n,w:GOAL+s*n*r},dK=K.p/16+K.w/w,dJ=J.p/8+J.w/16,aK=GOAL/16+GOAL/w,aJ=GOAL/8+GOAL/16;
  return{oK,oJ,lo,hi,none,on,s,n,K,J,dK,dJ,aK,aJ,gK:Math.max(0,aK-dK),gJ:Math.max(0,aJ-dJ),uK:on?Math.abs(r-oK):0,uJ:on?Math.abs(oJ-r):0,no:none||on?'':(r<lo)===(oK<oJ)?'경상':'진주'};};
const sgnG=g=>g>1e-6?'dn':'eq',day=v=>nf(v,1)+'일';
const LESSON={
 base:{w:24,r:1},first:()=>({w:16,r:1.5}),
 sliders:[{k:'w',t:'경상의 웹사이트 능력',h:'하루 종일 웹사이트만 만들 때의 개수이다. 프로그램만 만들면 16개이다.',u:'개',c:cK,min:8,max:48,step:4,lo:'8',hi:'48'},
  {k:'r',t:'교역조건',h:'프로그램 1개와 바꾸는 웹사이트의 수이다.',u:'개',c:cSAVE,min:.5,max:3,step:.05,sd:2,dg:2,lo:'0.5',hi:'3'}],
 events:[['처음의 능력, 1대 1 (강의)',{w:8,r:1}],['능력 향상, 1대 1 (강의)',{w:24,r:1}],['1개당 이득이 같음',{w:24,r:1.75}],['줄어든 일수가 같음',{w:24,r:1.8}],['경상의 기회비용과 같음',{w:24,r:1.5}],['진주의 기회비용과 같음',{w:24,r:2}],['비교우위가 없음',{w:32,r:2}],['비교우위가 바뀜',{w:48,r:2.5}]],
 get free(){return '<h2 style="margin:12px 0 0">사례 고르기</h2><div class="evs">'+this.events.map((e,i)=>`<button data-ev="${i}">${e[0]}</button>`).join('')+'</div>';},
 /* 조건 뽑기: 교역이 이루어지지 않는 조합만 나오지 않도록 절반 정도는 두 기회비용 사이에서 뽑는다 */
 lot(T){const b=deal(T.w,1);if(!b.none&&Math.random()<.5)T.r=+(b.lo+.05*Math.floor(Math.random()*(Math.round((b.hi-b.lo)/.05)+1))).toFixed(2);},
 cond:T=>`경상의 웹사이트 하루 ${nf(T.w)}개, 교역조건 ${z2(T.r)}`,
 ownText:()=>'노동일수는 두 가지를 모두 혼자 만들 때와 비교한다.',
 own(T){const b=deal(T.w,T.r),oc=`프로그램 1개를 만들려면 경상이는 웹사이트 ${z2(b.oK)}개, 진주는 2개를 포기한다. `;
  const f1=oc+(b.none?'기회비용이 같으므로 비교우위가 없다.':b.s>0?'경상이의 기회비용이 더 작으므로 프로그램에 비교우위가 있다.':'진주의 기회비용이 더 작으므로 진주가 프로그램에, 경상이가 웹사이트에 비교우위가 있다.');
  const out=b.none?'두 사람의 기회비용이 같아 교역으로 얻는 것이 없다. 혼자 일할 때와 같다.':!b.on?`교역조건(${z2(T.r)})이 두 기회비용(${z2(b.lo)}, ${z2(b.hi)}) 사이에 있지 않다. ${b.no==='경상'?'경상이가':'진주가'} 손해를 보게 되어 거절하므로 두 사람 모두 혼자 일할 때와 같다.`:'';
  const why=(n,o,g,sell)=>out||(g<1e-6?`교역조건(${z2(T.r)})이 ${n}의 기회비용과 같아 직접 만들 때와 차이가 없다.`:sell?`${n}는 프로그램 1개를 만드는 동안 포기하는 웹사이트가 ${z2(o)}개인데, 교역하면 ${z2(T.r)}개를 받는다.`:`${n}가 프로그램 1개를 직접 만들려면 웹사이트 ${z2(o)}개를 포기해야 하는데, 교역하면 ${z2(T.r)}개만 주면 된다.`);
  const f2=why('경상이',b.oK,b.gK,b.s>0),f3=why('진주',2,b.gJ,b.s<0),F=f=>({up:f,eq:f,dn:f});
  return[{n:'경상의 비교우위',q:'경상의 비교우위는?',o:['프로그램','없음','웹사이트'],a:b.none?'없음':b.s>0?'프로그램':'웹사이트',fb:{'프로그램':f1,'없음':f1,'웹사이트':f1}},{n:'경상의 노동일수',q:'경상의 노동일수는?',a:sgnG(b.gK),fb:F(f2)},{n:'진주의 노동일수',q:'진주의 노동일수는?',a:sgnG(b.gJ),fb:F(f3)}];},
 quiz:[
  {t:'강의에서 두 가지를 모두 더 잘 만드는 경상이는 1대 1로 바꾸자는 제안을 거절했다. 교역조건이 <b>프로그램 1개당 웹사이트 1.75개</b>로 바뀌면 어떻게 될까? 혼자 일할 때와 비교한다.',alone:1,set:{r:1.75},
   ask:[{n:'경상의 노동일수',q:'경상의 노동일수는?',a:'dn',fb:{up:'프로그램 1개를 포기하면 혼자서는 웹사이트 1.5개, 교역하면 1.75개를 얻는다.',eq:'교역조건이 경상이의 기회비용인 1.5와 같을 때의 결과이다.'}},{n:'진주의 노동일수',q:'진주의 노동일수는?',a:'dn',fb:{up:'프로그램 1개를 얻으려면 혼자서는 웹사이트 2개, 교역하면 1.75개를 포기한다.',eq:'교역조건이 진주의 기회비용인 2와 같을 때의 결과이다.'}},{n:'1개당 이득이 큰 쪽',q:'프로그램 1개당 이득이 큰 쪽은?',o:['경상','같다','진주'],a:'같다',fb:{'경상':'교역조건이 2에 더 가까울 때 그렇다.','진주':'교역조건이 1.5에 더 가까울 때 그렇다.'}}],
   why:'모두 더 잘하는 경상이도 이득을 본다. 프로그램 1개당 이득은 웹사이트 0.25개로 같지만, 줄어든 노동일수는 경상 1.4일, 진주 2.1일이다. 같은 수의 웹사이트를 만드는 데 진주가 더 오래 걸리기 때문이다.'},
  {t:'교역조건이 1.75에서 <b>2</b>로 오른다. 경상이는 프로그램 1개를 주고 웹사이트를 2개 받는다. 교역조건이 1.75일 때와 비교한다.',from:{w:24,r:1.75},set:{w:24,r:2},
   ask:[{n:'경상의 이득',q:'경상의 이득은?',a:'up',fb:{eq:'프로그램 1개를 주고 받는 웹사이트가 1.75개에서 2개로 늘어났다.',dn:'경상이는 프로그램을 파는 쪽이다. 프로그램의 값이 오르면 유리하다.'}},{n:'진주의 이득',q:'진주의 이득은?',o:['0이 된다','줄지만 남는다','변화 없음'],a:'0이 된다',fb:{'줄지만 남는다':'진주가 직접 만들 때 포기하는 웹사이트도 2개이다. 직접 만들 때와 차이가 없다.','변화 없음':'같은 프로그램을 얻으려고 웹사이트를 더 많이 주어야 한다.'}},{n:'1개당 이득의 합',q:'프로그램 1개당 이득의 합은?',a:'eq',fb:{up:'합은 두 기회비용의 차이인 0.5개이다. 교역조건은 이것을 나누는 비율만 바꾼다.',dn:'진주의 이득이 0.25개 줄어든 만큼 경상의 이득이 0.25개 늘어난다.'}}],
   why:'교역조건이 상대방의 기회비용에 가까울수록 이득이 크다. 2에서는 이득을 경상이가 모두 가져가고, 진주는 혼자 일할 때와 같은 45일이 걸린다.'},
  {t:'반대로 교역조건이 1.75에서 <b>1.25</b>로 내려간다. 진주가 프로그램 1개에 웹사이트를 1.25개만 주겠다고 한 것이다. 교역조건이 1.75일 때와 비교한다.',from:{w:24,r:1.75},set:{w:24,r:1.25},
   ask:[{n:'경상의 선택',q:'경상의 선택은?',o:['교역한다','거절한다'],a:'거절한다',fb:{'교역한다':'경상이가 직접 만들면 프로그램 1개 대신 웹사이트 1.5개를 만들 수 있다. 1.25개만 받는 교역은 손해이다.'}},{n:'진주의 노동일수',q:'진주의 노동일수는?',a:'up',fb:{dn:'경상이가 받아들일 때만 그렇다. 거절하면 진주도 프로그램을 모두 직접 만들어야 한다.',eq:'교역이 이루어지지 않으므로 1.75일 때 얻던 이득이 사라진다.'}}],
   why:'교역조건이 경상이의 기회비용보다 낮아 교역이 이루어지지 않는다. 진주의 노동일수도 42.9일에서 45일로 늘어난다. 자신에게 지나치게 유리한 조건을 요구하면 자신의 이득까지 잃는다.'},
  {t:'경상이의 웹사이트 능력이 하루 24개에서 <b>32개</b>로 더 높아진다. 이제 두 가지를 모두 진주의 두 배씩 만든다.',alone:1,from:{w:24,r:1.75},set:{w:32,r:1.75},
   ask:[{n:'웹사이트의 비교우위',q:'웹사이트에 비교우위가 있는 쪽은?',o:['경상','없음','진주'],a:'없음',fb:{'경상':'두 배 더 많이 만드는 것은 절대우위이다. 웹사이트 1개의 기회비용은 두 사람 모두 프로그램 0.5개로 같다.','진주':'경상이가 24개를 만들 때는 그랬다. 32개가 되면 두 사람의 기회비용이 같아진다.'}},{n:'모두 이득인 교역조건',q:'모두 이득을 보는 교역조건은?',o:['있다','없다'],a:'없다',fb:{'있다':'교역조건은 두 기회비용 사이에 있어야 한다. 두 값이 모두 2이므로 그 사이가 없다.'}}],
   why:'능력의 차이가 커도 두 재화에서 똑같이 두 배이면 기회비용이 같다. 두 사람의 생산가능곡선을 합쳐도 꺾이지 않는 직선이 된다. 교역의 이득은 능력의 차이가 아니라 기회비용의 차이에서 생긴다.'},
  {t:'경상이의 웹사이트 능력이 <b>48개</b>까지 높아지고, 교역조건은 <b>2.5</b>로 정해진다. 혼자 일할 때와 비교한다.',alone:1,from:{w:24,r:1.75},set:{w:48,r:2.5},
   ask:[{n:'경상이 파는 재화',q:'경상이가 파는 재화는?',o:['프로그램','없음','웹사이트'],a:'웹사이트',fb:{'프로그램':'프로그램 1개의 기회비용이 이제 웹사이트 3개로 진주의 2개보다 크다.','없음':'능력이 32개일 때의 결과이다.'}},{n:'진주가 만드는 프로그램',q:'진주가 만드는 프로그램은?',a:'up',fb:{dn:'능력이 24개일 때의 결과이다. 이제는 진주가 프로그램에 비교우위가 있다.',eq:'진주는 웹사이트를 받는 대신 프로그램을 더 만들어 판다.'}},{n:'진주의 노동일수',q:'진주의 노동일수는?',a:'dn',fb:{up:'프로그램 1개를 만들며 포기하는 웹사이트는 2개인데 2.5개를 받는다.',eq:'교역조건이 진주의 기회비용인 2와 같을 때의 결과이다.'}}],
   why:'능력이 32개를 넘으면 비교우위가 바뀌어 교역의 방향이 반대가 된다. 진주는 여전히 모든 일을 경상이보다 느리게 하지만, 프로그램을 팔아 노동일수를 3일 줄인다.'}],
 draw(S){const {w,r}=S,b=deal(w,r),quiz=App.mode==='quiz'?LESSON.quiz[App.q]:null,q0=quiz?{...LESSON.base,...quiz.from}:S,ref=quiz&&!quiz.alone?deal(q0.w,q0.r):null;
  const solo={dK:b.aK,dJ:b.aJ,K:{p:GOAL,w:GOAL},J:{p:GOAL,w:GOAL}},a=ref||solo,th=document.querySelectorAll('#res thead th');th[1].textContent=ref?'처음':'혼자';th[2].textContent=ref?'변화 후':'교역';
  /* 생산가능곡선 */
  const X1=w<=24.01?40:64,g=App.mode==='show'?Show.chart():Plot('c1',{x:[0,X1],y:[0,26],xt:4,xt2:8,yt:4,lw:2.2,yl:'프로그램(개/일)',xl:'웹사이트(개/일)'});
  if(g){const good=b.s>=0?[16,16]:[w,8],bad=b.s>=0?[w,8]:[16,16],E=[16+w,0];
   if(!b.none)g.area([[0,24],good,E,bad],cSAVE,.13).line([[0,24],bad,E],'#6d7f85',1.8,'stroke-dasharray="4 5"');
   g.line([[0,16],[w,0]],cK,2.2).line([[0,8],[16,0]],cJ,2.2).line([[0,24],good],b.s>=0?cJ:cK,3.6).line([good,E],b.s>=0?cK:cJ,3.6);
   g.text(w*.2,12.8,'경상',cK,'start',7,1).text(.6,2.4,'진주',cJ,'start',0,0).dot(0,24,'#153b45',5).dot(...E,'#153b45',5).text(0,24,'A','','start',9,-5,'m',1.1).text(E[0],0,'C','','start',6,-7,'m',1.1);
   if(b.none)g.text(16,16,'한 직선이 된다','','start',8,-6);else g.dot(...good,'#153b45',6).text(...good,'T','','start',8,-7,'m',1.15);
   g.done(`하루에 만들 수 있는 조합. 경상은 프로그램 16개 또는 웹사이트 ${nf(w)}개, 진주는 프로그램 8개 또는 웹사이트 16개. ${b.none?'두 사람의 기회비용이 같다':`각자 비교우위에 전문화하면 웹사이트 ${nf(good[0])}개와 프로그램 ${nf(good[1])}개`}`);}
  /* 교역조건의 범위(강의안 11번 그림): 두 기회비용 사이를 교역조건이 나눈다 */
  const el=$('tl'),W=el.clientWidth;if(W){const f=parseFloat(getComputedStyle(document.documentElement).fontSize),H=f*6.4,p=f*1.2,x=v=>p+v/3.4*(W-2*p),y=f*2.9,cl=v=>Math.max(f*4,Math.min(W-f*4,v)),lowK=b.oK<=b.oJ,c1=lowK?cK:cJ,c2=lowK?cJ:cK,seg=(A,B,c,v)=>x(B)-x(A)<.6?'':`<rect x="${x(A)}" y="${y-f*.72}" width="${x(B)-x(A)}" height="${f*1.44}" fill="${c}"/>${x(B)-x(A)>f*2.6?`<text x="${(x(A)+x(B))/2}" y="${y+f*.36}" font-size="${f}" text-anchor="middle" style="fill:#fff;stroke:none;font-weight:700">${z2(v)}</text>`:''}`;
   let s='';for(let i=0;i<=3;i+=.5)s+=`<line x1="${x(i)}" x2="${x(i)}" y1="${y}" y2="${y+f*.5}" stroke="#9fb0b4"/>`;
   s+=`<line x1="${p*.6}" x2="${W-p*.6}" y1="${y}" y2="${y}" stroke="#9fb0b4" stroke-width="1.5"/>`;
   if(!b.none&&!b.on)s+=`<rect x="${x(b.lo)}" y="${y-f*.72}" width="${x(b.hi)-x(b.lo)}" height="${f*1.44}" fill="#dfe7e7"/>`;
   if(b.on)s+=seg(b.lo,r,c1,r-b.lo)+seg(r,b.hi,c2,b.hi-r);
   const tag=(v,n,c,e)=>`<line x1="${x(v)}" x2="${x(v)}" y1="${y-f*.72}" y2="${y+f*1.35}" stroke="${c}" stroke-width="2.4"/><text x="${x(v)+(e==='end'?f*.2:-f*.2)}" y="${y+f*2.5}" font-size="${f}" text-anchor="${e}" style="fill:${c};font-weight:700">${n} ${z2(v)}</text>`;
   s+=b.none?`<line x1="${x(2)}" x2="${x(2)}" y1="${y-f*.72}" y2="${y+f*1.35}" stroke="#153b45" stroke-width="2.4"/><text x="${x(2)}" y="${y+f*2.5}" font-size="${f}" text-anchor="middle" style="font-weight:700"><tspan style="fill:${cK}">경상</tspan>과 <tspan style="fill:${cJ}">진주</tspan> 모두 2</text>`:tag(b.lo,lowK?'경상':'진주',c1,'end')+tag(b.hi,lowK?'진주':'경상',c2,'start');
   s+=`<path d="M${x(r)} ${y-f*.75}l${-f*.5} ${-f*.75}h${f}Z" fill="${cSAVE}"/><text x="${cl(x(r))}" y="${y-f*1.78}" font-size="${f}" text-anchor="middle" style="fill:${cSAVE};font-weight:700">교역조건 ${z2(r)}</text>`;
   el.style.height=H+'px';el.innerHTML=`<svg role="img" aria-label="교역조건 ${z2(r)}. 경상의 기회비용 ${z2(b.oK)}, 진주의 기회비용 2" width="${W}" height="${H}">${s}</svg>`;}
  $('tn').innerHTML=b.none?'두 기회비용이 같아 나눌 이득이 없다.':b.on?`프로그램 1개당 이득은 <b style="color:${cK}">경상</b> 웹사이트 ${z2(b.uK)}개, <b style="color:${cJ}">진주</b> ${z2(b.uJ)}개이다.`:`교역조건이 두 기회비용 사이에 있지 않아 ${b.no==='경상'?'경상이가':'진주가'} 거절한다.`;
  /* 노동일수 막대: 가장 긴 45일 옆에 줄어든 일수를 적을 자리를 남긴다 */
  const L=54,bw=$('bars').clientWidth-88,tw=z=>[...z].reduce((q,c)=>q+(c>'가'?13:7.5),14),sg=(d,c,n,k='')=>{const px=d/L*bw,t1=`${n} ${day(d)}`;if(k)return d<.02?'':`<i class="${k}" style="width:${d/L*100}%;padding:0"></i>`;return d<.02?'':`<i style="width:${d/L*100}%;background:${c}">${px>tw(t1)?t1:px>tw(day(d))-6?day(d):''}</i>`;},
   bar=(n,z)=>`<div class="br"><span>${n}</span><div>${z}</div></div>`,P1='#40545b',P2='#7f949a',who=(n,c,m,pd,wd,sv,al)=>bar(`<b style="color:${c}">${n}</b> 혼자`,sg(GOAL/pd,P1,'프로그램')+sg(GOAL/wd,P2,'웹사이트'))+bar(`<b style="color:${c}">${n}</b> 교역`,b.on?sg(m.p/pd,P1,'프로그램')+sg(m.w/wd,P2,'웹사이트')+sg(sv,cSAVE,'','sv')+(sv>1e-6?`<u>−${day(sv)}</u>`:''):'<em>교역하지 않는다</em>');
  $('bars').innerHTML=who('경상',cK,b.K,16,w,b.gK)+who('진주',cJ,b.J,8,16,b.gJ);
  $('padbox').hidden=hiding();
  if(!hiding()){let m=0;const G=[];for(let i=0;i<=100;i++){const v=.5+i*.025,d=deal(w,v);G.push([v,d.gK,d.gJ,d.on]);m=Math.max(m,d.gK,d.gJ);}
   const top=m<=6?6:m<=12?12:24,h=Plot('pad',{x:[.5,3],y:[0,top],xt:.5,yt:top/3,xf:z2,lw:2,right:14,top:26,yl:'줄어든 노동일수(일)',xl:'교역조건'});
   if(h){if(!b.none){const E=[b.lo,...G.map(v=>v[0]).filter(v=>v>b.lo&&v<b.hi),b.hi].map(v=>[v,deal(w,v)]);h.area([[b.lo,0],[b.lo,top],[b.hi,top],[b.hi,0]],'#6d7f85',.09).line(E.map(([v,d])=>[v,d.gJ]),cJ,2.6,'stroke-dasharray="7 4"').line(E.map(([v,d])=>[v,d.gK]),cK,2.6);}
    if(ref&&App.checked)h.dot(q0.r,ref.gJ,cJ,4.5,true).dot(q0.r,ref.gK,cK,4.5,true);h.line([[r,0],[r,top]],cSAVE,1.4,'stroke-dasharray="3 3"').dot(r,b.gJ,cJ,5).dot(r,b.gK,cK,5).done(`교역조건에 따라 줄어든 노동일수. 현재 경상 ${day(b.gK)}, 진주 ${day(b.gJ)}`);}}
  const R=(n,x,y,d)=>[n,nf(x,d),nf(y,d),delta(x,y,d)];
  rows([R('<b>경상의 노동일수(일)</b>',a.dK,b.dK,1),R('<b>진주의 노동일수(일)</b>',a.dJ,b.dJ,1),R('경상의 프로그램(개)',a.K.p,b.K.p,0),R('경상의 웹사이트(개)',a.K.w,b.K.w,0),R('진주의 프로그램(개)',a.J.p,b.J.p,0),R('진주의 웹사이트(개)',a.J.w,b.J.w,0)]);
  read([b.none?'<b>비교우위 없음:</b> 두 사람의 기회비용이 같다. 경상이가 모든 일에 절대우위가 있어도 교역의 이득은 없다.':`<b>비교우위:</b> 프로그램은 ${b.s>0?'경상이':'진주'}에게, 웹사이트는 ${b.s>0?'진주':'경상이'}에게 있다.`,b.none?null:b.on?`<b>교환량:</b> ${b.s>0?'경상이의 프로그램':'진주의 프로그램'} ${nf(b.n)}개와 ${b.s>0?'진주의 웹사이트':'경상이의 웹사이트'} ${nf(b.n*r)}개를 바꾼다.`:`<b>교역하지 않음:</b> ${z2(b.lo)}보다 크고 ${z2(b.hi)}보다 작은 교역조건이면 두 사람 모두 이득을 본다.`,b.on?(b.gK<1e-6||b.gJ<1e-6?`<b>이득의 배분:</b> 교역조건이 ${b.gK<1e-6?'경상이':'진주'}의 기회비용과 같아 이득이 모두 ${b.gK<1e-6?'진주':'경상이'}에게 돌아간다.`:`<b>이득의 배분:</b> 교역조건이 상대방의 기회비용에 가까울수록 자신의 이득이 커진다.`):null]);
  const F=(n,m,pd,wd,d)=>`<p>${n}: ${nf(m.p)} ÷ ${nf(pd)} + ${nf(m.w)} ÷ ${nf(wd)} = ${day(d)}</p>`;
  $('calc').innerHTML=`<p>경상의 기회비용 = ${nf(w)} ÷ 16 = 웹사이트 ${z2(b.oK)}개, 진주의 기회비용 = 16 ÷ 8 = 2개</p>`+(b.on?`<p>교환하는 프로그램: 240개와 240 ÷ ${z2(r)} = ${nf(GOAL/r)}개 가운데 적은 ${nf(b.n)}개</p>${F('경상의 노동일수',b.K,16,w,b.dK)}${F('진주의 노동일수',b.J,8,16,b.dJ)}<p>1개당 이득: 경상 |${z2(r)} − ${z2(b.oK)}| = ${z2(b.uK)}개, 진주 |2 − ${z2(r)}| = ${z2(b.uJ)}개</p>`:F('경상의 노동일수',b.K,16,w,b.dK)+F('진주의 노동일수',b.J,8,16,b.dJ));
 }
};
/* 단계별 설명(9단계, 세 부분). 두 사람의 생산가능곡선이 T에서 꺾이는 까닭을 한 시간씩 옮기며 보여 주고, 꺾인 곳의 두 기울기에서 교역조건의 범위까지 잇는다.
   숫자는 강의안 6·10·11번과 같다. h는 웹사이트로 옮긴 시간(1~8은 진주, 9~16은 경상), v는 경상의 하루 웹사이트 능력이다. 강의 문제의 답이 되는 조건(교역조건 1.75·2·1.25, 능력 32·48)은 쓰지 않는다. */
const Show={i:0,h:0,v:8,pick:'',parts:[['1부 왜 꺾이는가',0],['2부 교환',6],['3부 능력과 교역조건',7]],
 path:(h,v)=>h<=8?[2*h,24-h]:[16+(h-8)*v/8,16-2*(h-8)],
 S:[{h:0,v:8,ask:[['경상이에게','경상이에게 맡기면 프로그램을 더 많이 잃는다.'],['진주에게','맞다.']],t:'두 사람이 8시간 모두 프로그램만 만들면 경상 16개, 진주 8개로 24개이다(A). 웹사이트 2개가 필요하다면 <b>누구에게 맡길까?</b>'},
  {h:1,v:8,n:'진주에게 맡기면',t:'웹사이트 2개를 만들려면 경상이는 2시간 동안 프로그램 4개를, 진주는 1시간 동안 1개를 포기한다. <b>진주에게 맡기면</b> 프로그램이 3개 더 남는다.'},
  {h:8,v:8,t:'진주의 시간을 한 시간씩 옮긴다. 웹사이트가 2개 늘 때마다 프로그램은 1개씩만 줄어 선이 <b>완만하게</b> 내려간다.'},
  {h:8,v:8,ask:[['전과 같이 0.5개','0.5개는 진주가 만들 때의 값이다.'],['2개','맞다.']],t:'T에서 진주의 8시간을 모두 썼다. 웹사이트를 더 만들려면 이제 경상이가 나서야 한다. 웹사이트 1개를 더 얻으려면 <b>프로그램을 몇 개 포기할까?</b>'},
  {h:16,v:8,t:'경상이는 웹사이트 1개마다 프로그램 2개를 포기한다. 일하는 사람이 바뀌어 <b>기회비용이 0.5개에서 2개로</b> 커지므로 선이 가팔라진다. 그래서 T에서 꺾인다.'},
  {h:16,v:8,c:[0,8],n:'경상이부터 맡기면',t:'순서를 바꾸어 경상이부터 맡기면 점선이 된다. 시작(A)과 끝(C)은 같지만, 웹사이트가 8개일 때 남는 프로그램은 20개가 아니라 8개이다. <b>기회비용이 작은 사람부터</b> 맡겨야 바깥쪽 선에 이른다.'},
  {h:16,v:8,c:[8,0],n:'T에서는 하루에',bars:1,t:'T에서는 웹사이트와 프로그램을 하루에 16개씩 만든다. 30일이면 480개씩이므로 240개씩 바꾸어 나눈다. 혼자 만들면 45일 걸리던 일을 <b>두 사람 모두 30일</b>에 마친다.'},
  {h:16,v:24,c:[3,0],n:'진주에게 맡기면',t:'경상이의 웹사이트 능력이 하루 8개에서 24개로 높아졌다. 그래도 웹사이트 6개를 만들려면 경상이는 프로그램 4개를, 진주는 3개를 포기한다. 여전히 <b>진주부터</b> 맡기므로 T는 그대로이고, 꺾임만 완만해진다.'},
  {h:16,v:24,tl:1,t:'1대 1로 바꾸자고 하면 경상이는 거절한다. 혼자 25일이면 될 일이 30일 걸리기 때문이다. 프로그램 1개를 포기해 얻는 웹사이트는 T 앞에서 2개, T 뒤에서 1.5개이다. <b>이 두 기울기 사이</b>가 교역조건의 범위이다.'}],
 chart(){const i=Show.i,{h,v}=Show,P=k=>Show.path(k,v),g=Plot('c1',{x:[0,20+v],y:[0,26],xt:4,xt2:8,yt:4,lw:2.2,yl:'프로그램(개/일)',xl:'웹사이트(개/일)'});if(!g)return null;
  const p=P(h),T0=[16,16],C=[16+v,0],D='#153b45',gray='#6d7f85',dash='stroke-dasharray="4 5"';
  /* 같은 수의 웹사이트를 얻는 데 포기하는 프로그램을 삼각형으로 나타낸다 */
  const tri=(x,y,dx,dy,c)=>{g.line([[x,y],[x+dx,y],[x+dx,y-dy]],c,1.6);g.text(x,y,'웹 +'+dx,c,'start',3,-5).text(x+dx,y-dy/2,'−'+dy,c,'start',5,5);};
  if(i===5)g.area([[0,24],T0,C,[v,8]],cSAVE,.13).line([[0,24],[v,8],C],gray,2.2,dash).line([[8,20],[8,8]],D,1.6,'stroke-dasharray="3 3"').dot(8,20,cJ,5).dot(8,8,cK,5).text(8,20,'20개','','start',9,-4).text(8,8,'8개','','end',-9,14);
  if(i===7)g.line([T0,[24,0]],gray,2,dash).text(20,8,'전의 선',gray,'end',-7,12);
  if(i===1)g.line([[0,24],[2,20]],cK,3.6).dot(2,20,cK,5).text(2,20,'경상이에게: 20개 남음',cK,'start',11,9).text(2,23,'진주에게: 23개 남음',cJ,'start',11,2);
  if(h>0)g.line([[0,24],h<8?p:T0],cJ,4);if(h>8)g.line([T0,p],cK,4);
  /* 한 시간마다 찍는 눈금 */
  if(i>0&&i<6)for(let k=1;k<Math.min(16,Math.floor(h+1e-6)+1);k++)if(k!==8)g.dot(...P(k),k<8?cJ:cK,g.W<430?1.6:3);
  if((i===2||i===3||i===4)&&h>=8)tri(6,21,2,1,cJ);if(i===4&&h>=11)tri(18,12,2,4,cK);
  if(i===7&&v>23.9){tri(4,22,6,3,cJ);tri(22,12,6,4,cK);}
  if(i===8)g.text(8,20,'1개로 웹 2개',cJ,'start',8,-6).text(28,8,'1개로 웹 1.5개',cK,'start',8,-6);
  g.dot(0,24,D,5).text(0,24,'A','','start',9,-6,'m',1.1);
  if(h>=8&&i>1){if(i===3)g.raw(`<circle cx="${g.X(16)}" cy="${g.Y(16)}" r="${g.fs*.95}" fill="none" stroke="${D}" stroke-width="2"/>`);g.dot(16,16,D,6).text(16,16,'T','','start',i===3?17:9,-7,'m',1.2);}
  if(h>15.99)g.dot(...C,D,5).text(C[0],0,'C','','start',8,-7,'m',1.1);else if(h>0&&h!==8)g.dot(...p,h<8?cJ:cK,6);
  g.done(`두 사람이 하루에 만들 수 있는 조합. ${h<16?`지금은 웹사이트 ${nf(p[0])}개와 프로그램 ${nf(p[1])}개`:`경상의 웹사이트 능력 ${nf(v)}개, 선은 웹사이트 16개와 프로그램 16개인 T에서 꺾인다`}`);return null;},
 /* 두 사람의 8시간. 한 칸이 한 시간이다 */
 cells(){const s=Show.S[Show.i],h=Math.floor(Show.h+1e-6),c=s.c||[Math.min(8,h),Math.max(0,h-8)],v=Show.v,web=2*c[0]+c[1]*v/8,pro=(8-c[0])+2*(8-c[1]);
  const row=(n,k,col)=>`<span><b style="color:${col}">${n}</b></span>`+Array.from({length:8},(_,j)=>`<i${j<k?` class="on" style="background:${col}"`:''}>${j<k?'웹':'프'}</i>`).join('');
  $('cells').innerHTML=`<div class="hrs">${row('진주',c[0],cJ)}${row('경상',c[1],cK)}</div><p>${s.n||(h?'지금은':'A에서는')} 웹사이트 <b>${nf(web)}개</b>, 프로그램 <b>${nf(pro)}개</b>를 만든다.</p>`;},
 paint(){const s=Show.S[Show.i];S.w=s.v;S.r=1;render();},
 go(i,pick=''){if(i<0||i>=Show.S.length)return;cancelAnimationFrame(anim);Show.i=i;Show.pick=pick;const s=Show.S[i],a=Show.h,b=Show.v;drawP();Show.paint();
  const ms=Math.max(Math.abs(s.h-a)*260,Math.abs(s.v-b)*70);if(calm.matches||!ms){Show.h=s.h;Show.v=s.v;Show.paint();return;}
  const t0=performance.now(),f=n=>{const u=Math.min(1,Math.max(0,(n-t0)/ms));Show.h=u===1?s.h:a+(s.h-a)*u;Show.v=u===1?s.v:b+(s.v-b)*u;Show.paint();if(u<1)anim=requestAnimationFrame(f);};anim=requestAnimationFrame(f);}};
{const mode0=setMode,pred0=drawP,ren0=render,start0=start;
 document.querySelector('.lab-actions').insertAdjacentHTML('afterbegin','<button id="show" aria-pressed="false">단계별 설명</button>');
 setMode=m=>{const on=m==='show';$('show').setAttribute('aria-pressed',on);$('show').textContent=on?'설명 닫기':'단계별 설명';$('cellp').hidden=!on;if(!on){$('tlp').hidden=$('barp').hidden=false;$('key').hidden=false;mode0(m);return;}
  Sub.open=false;cancelAnimationFrame(anim);App.mode='show';App.picks={};App.checked=true;App.shown=[];document.body.className='m-show';for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',false);$('key').hidden=true;Show.h=0;Show.v=8;Show.go(0);};
 drawP=()=>{if(App.mode!=='show'){pred0();return;}const i=Show.i,s=Show.S[i],n=Show.S.length,part=Show.parts.findLastIndex(p=>i>=p[1]),lead=Show.pick?`<b>${Show.pick}</b> `:'';
  $('pred').innerHTML=`<div class="parts" role="group" aria-label="설명의 부분">${Show.parts.map(([t,k],j)=>`<button data-go="${k}" aria-pressed="${j===part}">${t}</button>`).join('')}</div><p class="stn">단계 ${i+1} / ${n}</p><p class="stt" aria-live="polite">${lead}${s.t}</p>`+(s.ask?`<div class="fork">${s.ask.map(a=>`<button data-pick="${a[1]}">${a[0]}</button>`).join('')}</div>`:'')
   +`<div class="row"><button data-go="${i-1}" ${i?'':'disabled'}>이전</button>${i<n-1?`<button class="${s.ask?'':'main'}" data-go="${i+1}">다음</button>`:'<button class="main" data-mode="quiz">강의 문제로</button>'}</div>`;};
 render=()=>{ren0();if(App.mode!=='show')return;const s=Show.S[Show.i];$('tlp').hidden=!s.tl;$('barp').hidden=!s.bars;$('cellp').hidden=!!s.tl;Show.cells();};
 start=()=>{start0();if(new URLSearchParams(location.search).get('mode')==='show')setMode('show');};
 $('show').addEventListener('click',()=>setMode(App.mode==='show'?'quiz':'show'));
 document.addEventListener('click',e=>{const b=e.target.closest('[data-go],[data-pick]');if(!b||App.mode!=='show')return;const back=+b.dataset.go<Show.i;if(b.dataset.pick)Show.go(Show.i+1,b.dataset.pick);else Show.go(+b.dataset.go);const r=document.querySelectorAll('#pred .row button');(back&&Show.i?r[0]:r[1])?.focus();});
 /* 발표용 리모컨과 방향키 */
 document.addEventListener('keydown',e=>{if(App.mode!=='show'||e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;const d={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[e.key];if(d){e.preventDefault();Show.go(Show.i+d);}});}
Object.assign(window.labTest,{deal,Show});
