/* 강의안 제9장의 두 협상. 보기 1 전기시장(25번): MB = 450 − 0.5Q, MC = 50 + 0.5Q(원, 억 kWh). 생산자 쪽(전기협회)이 1kWh에서 얻는 이득은 MB − MC = 400 − Q이다.
   보기 2 저감장치(24번 노트): 피해액 D, 설치비용 A, 거래비용 c(억원). who는 권리를 가진 쪽(F 어부, P 생산자 또는 공장)이다.
   협상으로 정해지는 금액은 하나로 가정하지 않고 [가장 작은 값, 가장 큰 값]으로 구한다. */
const cDEAL='#2f7d3a',cNO='#97400f',cBEST='#7d5600',cTC='#6b5a4a',cHARM='#5142a0',cCOST='#a5480f';
const elec=(who,x)=>{const Q=400-x,F=who==='F',pay=F?[x*Q,400*Q-Q*Q/2]:[x*x/2,x*x],d=pay[1]-pay[0],f0=F?0:-400*x,p0=F?0:80000;
  return{who,Q,s:F?0:400,pay,f0,p0,fish:[f0,f0+d],prod:[p0,p0+d],W0:f0+p0,W:Q*Q/2};};
const offer=(who,x,q)=>{const F=who==='F',max=F?400-q:x,min=F?x:400-q,g=max-min;return{max,min,st:Math.abs(g)<.5?'end':g>0?'deal':'no'};};
const dev=(who,D,A,c)=>{const P=who==='P',min=P?A:D,max=P?D:A,g=max-min,deal=g-c>1e-9,inst=P===deal,tot=(inst?A:D)+(deal?c:0),n=deal?g-c:0,f0=P?-D:0,p0=P?0:-A;
  return{min,max,g,deal,inst,tot,best:Math.min(A,D),loss:tot-Math.min(A,D),tot0:P?D:A,f0,p0,fish:[f0,f0+n],fac:[p0,p0+n]};};
const tr=(v,d=3)=>(+v.toFixed(d)||0).toLocaleString('ko-KR',{maximumFractionDigits:d}).replace('-','−');
const jo=v=>tr(v/1e4),rg=(r,f)=>Math.abs(r[1]-r[0])<1e-6?f(r[0]):f(r[0])+(r[0]<0?' ~ ':'~')+f(r[1]),ek=v=>nf(v)+(Math.round(v)?'억원':'원'),erg=(a,b)=>`${nf(a)}${a?'억':''}~${nf(b)}억원`;
/* 두 범위의 비교: 겹치지 않을 때만 늘거나 줄었다고 말할 수 있다 */
const rd=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])<1e-6?'<span class="eq">변화 없음</span>':b[0]>=a[1]-1e-6?'<span class="up">▲ 증가</span>':b[1]<=a[0]+1e-6?'<span class="dn">▼ 감소</span>':'<span class="eq">범위가 겹침</span>';
const one=v=>[v,v],YN=['된다','안 된다'],IN=['설치한다','설치하지 않는다'],CMP=['줄어든다','그대로이다','늘어난다'],WHO=['생산자','어부'];
const right=(v,w)=>w==='F'?'어부에게 권리':v===2?'공장에게 권리':'생산자에게 권리';
/* 제안과 반응을 한 문장으로 적는다 */
const talk=(who,x,q)=>{const o=offer(who,x,q),F=who==='F',a=F?'생산자 쪽':'어부',b=F?'어부':'생산자 쪽',Q=nf(400-x);
  return o.st==='end'?`낼 수 있는 최대 금액과 받아야 할 최소 금액이 ${nf(o.max)}원으로 같다. 협상은 여기서 끝난다.`:o.st==='deal'?`${a}은 최대 ${nf(o.max)}원까지 낼 수 있고 ${b}은 최소 ${nf(o.min)}원이면 된다. 생산량이 ${F?'늘어난다':'줄어든다'}.`.replace(/어부은/g,'어부는')
   :`${a}은 최대 ${nf(o.max)}원까지 낼 수 있지만 ${b}은 최소 ${nf(o.min)}원을 받아야 한다. 생산량은 ${Q}억 kWh로 돌아간다.`.replace(/어부은/g,'어부는');};
const devTalk=(who,D,A,c)=>{const r=dev(who,D,A,c),P=who==='P';
  return D===A?'설치비용과 피해액이 같아 협상으로 얻을 이득이 없다.':r.g<=0?(P?`피해액이 설치비용보다 작다. 어부가 낼 수 있는 금액으로는 공장을 움직일 수 없다.`:`공장이 오염시키려면 ${ek(D)} 이상을 주어야 한다. 설치하는 편이 나으므로 협상 없이 설치한다.`)
   :r.deal?`협상의 이득 ${ek(r.g)}이 거래비용 ${ek(c)}보다 크다. ${P?'어부가 돈을 주고 저감장치를 설치하게 한다':'공장이 돈을 주고 오염시키는 데 동의를 얻는다'}.`
   :`협상의 이득 ${ek(r.g)}이 거래비용 ${ek(c)}보다 크지 않아 협상하지 않는다. ${P?'공장은 저감장치를 설치하지 않는다':'공장은 동의를 얻지 못해 저감장치를 설치한다'}.`;};
const LESSON={
 base:{view:1,who:'F',x:100,q:0,D:70,A:50,c:0},first:v=>v===2?{who:'P',D:80,A:60,c:10}:{who:'P',x:120,q:350},
 sliders:[{view:1,k:'x',t:'외부비용',h:'1kWh를 생산할 때 어부가 입는 피해이다.',u:'원',c:cHARM,min:0,max:200,step:10,lo:'0',hi:'200'},
  {view:1,k:'q',t:'지금 생산량',h:'이 생산량에서 1kWh를 바꾸는 협상을 본다.',u:'억 kWh',c:cDEAL,min:0,max:400,step:10,lo:'0',hi:'400'},
  {view:2,k:'D',t:'피해액',h:'저감장치가 없을 때 어부가 입는 피해이다.',u:'억원',c:cHARM,min:0,max:100,step:10,lo:'0',hi:'100'},
  {view:2,k:'A',t:'설치비용',h:'공장이 저감장치를 설치하는 데 드는 돈이다.',u:'억원',c:cCOST,min:0,max:100,step:10,lo:'0',hi:'100'},
  {view:2,k:'c',t:'거래비용',h:'협상하는 데 드는 돈과 시간이다.',u:'억원',c:cTC,min:0,max:40,step:5,lo:'0',hi:'40'}],
 events:[['어부에게 권리, 100억 kWh (강의)',{view:1,who:'F',x:100,q:100}],['어부에게 권리, 350억 kWh (강의)',{view:1,who:'F',x:100,q:350}],['생산자에게 권리, 400억 kWh (강의)',{view:1,who:'P',x:100,q:400}],['생산자에게 권리, 200억 kWh (강의)',{view:1,who:'P',x:100,q:200}],['외부비용이 없음',{view:1,who:'F',x:0,q:200}],['외부비용이 200원',{view:1,who:'P',x:200,q:300}],
  ['거래비용 없음 (강의)',{view:2,who:'P',D:70,A:50,c:0}],['거래비용 10억원',{view:2,who:'P',D:70,A:50,c:10}],['거래비용 30억원',{view:2,who:'P',D:70,A:50,c:30}],['거래비용 30억원, 어부에게 권리',{view:2,who:'F',D:70,A:50,c:30}],['설치비용이 더 큼',{view:2,who:'F',D:70,A:90,c:0}],['피해가 없음',{view:2,who:'P',D:0,A:50,c:0}]],
 get free(){return '<h2 style="margin:12px 0 0">사례 고르기</h2><div class="evs">'+this.events.map((e,i)=>e[1].view===S.view?`<button data-ev="${i}">${e[0]}</button>`:'').join('')+'</div>';},
 cond:(T,v)=>v===2?`${right(2,T.who)}, 피해액 ${ek(T.D)}, 설치비용 ${ek(T.A)}, 거래비용 ${T.c?ek(T.c):'없음'}`:`${right(1,T.who)}, 외부비용 ${nf(T.x)}원, 지금 생산량 ${nf(T.q)}${T.q?'억':''} kWh`,
 ownText:v=>v===2?'협상이 이루어지고 저감장치가 설치되는가?':'1kWh를 바꾸는 협상은 어떻게 되고, 협상은 어디에서 끝나는가?',
 lot(T){T.who=Math.random()<.5?'F':'P';},
 own(T,v=S.view){
  if(v===2){const r=dev(T.who,T.D,T.A,T.c),f=devTalk(T.who,T.D,T.A,T.c),f3=r.loss<1e-9?`비용이 ${T.A===T.D?'어느 쪽이든 같다':'덜 드는 쪽이 선택되고 거래비용도 쓰지 않는다'}. 사회 전체의 비용은 ${ek(r.tot)}이다.`:r.deal?`비용이 덜 드는 쪽이 선택되지만 협상하는 데 ${ek(T.c)}을 쓴다.`:`${ek(r.best)}으로 해결할 수 있는데 ${ek(r.tot)}의 비용이 든다.`;
   return[{n:'협상',q:'협상은?',o:YN,a:YN[r.deal?0:1],fb:{'된다':f,'안 된다':f}},{n:'저감장치',q:'저감장치는?',o:IN,a:IN[r.inst?0:1],fb:{'설치한다':f,'설치하지 않는다':f}},{n:'사회적 손실',q:'사회적 손실은?',o:['없다','있다'],a:r.loss<1e-9?'없다':'있다',fb:{'없다':f3,'있다':f3}}];}
  const o=offer(T.who,T.x,T.q),d=400-T.x-T.q,F=T.who==='F',f1=F?'권리가 없는 생산자 쪽이 금액을 제안한다.':'권리가 없는 어부가 금액을 제안한다.',f2=talk(T.who,T.x,T.q),f3=`생산자 쪽의 이득이 외부비용 ${nf(T.x)}원과 같아지는 ${nf(400-T.x)}억 kWh에서 끝난다.`;
  return[{n:'제안하는 쪽',q:'제안하는 쪽은?',o:WHO,a:WHO[F?0:1],fb:{'생산자':f1,'어부':f1}},{n:'협상',q:'협상은?',o:YN,a:YN[o.st==='deal'?0:1],fb:{'된다':f2,'안 된다':f2}},{n:'협상 뒤 생산량',q:'협상 뒤 생산량은?',o:CMP,a:CMP[Math.abs(d)<.5?1:d>0?2:0],fb:Object.fromEntries(CMP.map(k=>[k,f3]))}];},
 quiz:[
  {t:'전기시장에서 어부에게 권리가 있다. 강의와 달리 외부비용이 1kWh당 <b>50원</b>이다. 지금 250억 kWh를 생산하고 있고, 생산자는 1kWh를 더 생산하려 한다.',from:{view:1,who:'F',x:50,q:250},set:{x:50,q:250},cases:[['350억 kWh로 보기',{q:350}]],
   ask:[{n:'협상',q:'협상은?',o:YN,a:YN[0],fb:{'안 된다':'생산자 쪽이 얻는 이득이 어부가 입는 피해보다 크다. 그 사이의 금액이면 둘 다 이득을 본다.'}},{n:'제안할 금액',q:'생산자가 제안할 수 있는 금액은?',o:['0~50원','50~150원','150~325원'],a:'50~150원',fb:{'0~50원':'어부는 50원의 피해를 입으므로 그보다 적게 받으면 거절한다.','150~325원':'한계편익 325원에서 한계비용 175원을 빼야 생산자 쪽의 이득이다. 150원보다 많이 내면 손해이다.'}}],
   why:'250억 kWh에서 한계편익은 325원, 한계비용은 175원이다. 생산자 쪽은 150원까지 낼 수 있고 어부는 50원 이상 받으면 된다. 협상은 두 금액이 같아지는 350억 kWh까지 이어진다.'},
  {t:'앞 문제의 협상은 350억 kWh에서 끝난다. 외부비용 50원은 그대로 두고 권리가 <b>어부에서 생산자로</b> 바뀐다. 협상이 끝난 뒤를 비교한다.',from:{view:1,who:'F',x:50,q:350},set:{who:'P',q:350},
   ask:[{n:'협상 뒤 생산량',q:'협상 뒤 생산량은?',a:'eq',fb:{up:'협상을 시작하는 생산량은 400억 kWh로 바뀐다. 그러나 어부가 50원까지 내고 생산을 줄이게 한다.',dn:'350억 kWh보다 더 줄이려면 어부가 자신의 피해 50원보다 많이 내야 한다.'}},{n:'사회적 잉여',q:'사회적 잉여는?',a:'eq',fb:{up:'협상 뒤 생산량이 같으면 사회적 잉여도 같다. 주고받는 돈은 두 쪽 사이에서 옮겨 갈 뿐이다.',dn:'협상 뒤 생산량이 같으면 사회적 잉여도 같다. 주고받는 돈은 두 쪽 사이에서 옮겨 갈 뿐이다.'}},{n:'어부의 순이득',q:'어부의 순이득은?',a:'dn',fb:{up:'전에는 돈을 받았지만 이제는 돈을 내야 한다.',eq:'생산량은 같아도 돈을 내는 쪽이 바뀐다.'}}],
   why:'협상을 시작하는 생산량은 0에서 400억 kWh로 바뀌지만, 협상은 똑같이 350억 kWh에서 끝난다. 어부는 돈을 받는 대신 내야 하므로 금액을 어떻게 정하든 순이득이 줄어든다. 효율성은 같고 분배는 다르다는 것이 코즈 정리이다.'},
  {t:'생산자에게 권리가 있고 외부비용은 100원이다. 협상은 300억 kWh에서 끝났다. 그런데 오염이 심해져 외부비용이 <b>150원</b>으로 커진다.',from:{view:1,who:'P',x:100,q:300},set:{x:150,q:250},
   ask:[{n:'협상 전 생산량',q:'협상 전 생산량은?',a:'eq',fb:{up:'협상이 없으면 생산자는 외부비용을 고려하지 않는다. MB와 MC가 만나는 400억 kWh를 생산한다.',dn:'협상이 없으면 생산자는 외부비용을 고려하지 않는다. MB와 MC가 만나는 400억 kWh를 생산한다.'}},{n:'어부가 낼 최대 금액',q:'어부가 낼 최대 금액은?',a:'up',fb:{eq:'어부는 자신이 입는 피해만큼까지 낼 수 있다. 피해가 커졌다.',dn:'어부는 자신이 입는 피해만큼까지 낼 수 있다. 피해가 커졌다.'}},{n:'협상 뒤 생산량',q:'협상 뒤 생산량은?',a:'dn',fb:{eq:'어부가 더 많이 낼 수 있으므로 생산자가 생산을 더 줄일 이유가 생긴다.',up:'외부비용이 커지면 사회적 최적 생산량은 줄어든다.'}}],
   why:'어부가 1kWh당 150원까지 낼 수 있어 협상이 250억 kWh까지 이어진다. 커진 피해의 부담은 권리가 없는 어부에게 돌아간다.'},
  {t:'공장의 오염으로 어부가 70억원의 피해를 입는다. 저감장치를 설치하는 데 50억원이 들고, 공장에게 권리가 있다. 강의와 달리 협상에 <b>거래비용 30억원</b>이 든다.',from:{view:2,who:'P',D:70,A:50,c:0},set:{c:30},cases:[['거래비용 10억원이면',{c:10}]],
   ask:[{n:'협상',q:'협상은?',o:YN,a:YN[1],fb:{'된다':'협상의 이득은 70억원에서 50억원을 뺀 20억원이다. 30억원을 들이면 손해이다.'}},{n:'저감장치',q:'저감장치는?',o:IN,a:IN[1],fb:{'설치한다':'공장에게 권리가 있으므로 대가를 받지 않으면 설치할 이유가 없다.'}},{n:'사회 전체의 비용',q:'사회 전체의 비용은?',a:'up',fb:{eq:'50억원으로 막을 수 있던 피해 70억원이 그대로 남는다.',dn:'거래비용은 들지 않지만 설치비용보다 큰 피해가 남는다.'}}],
   why:'거래비용이 협상의 이득 20억원보다 크면 협상이 멈춘다. 저감장치가 설치되지 않아 사회 전체의 비용은 50억원에서 70억원으로 늘어난다.'},
  {t:'거래비용은 30억원 그대로이다. 이번에는 권리가 <b>공장에서 어부로</b> 바뀐다. 공장은 어부의 동의 없이 강을 오염시킬 수 없다.',from:{view:2,who:'P',D:70,A:50,c:30},set:{who:'F'},
   ask:[{n:'저감장치',q:'저감장치는?',o:IN,a:IN[0],fb:{'설치하지 않는다':'오염시키려면 어부에게 70억원 이상을 주어야 한다. 50억원을 들여 설치하는 편이 낫다.'}},{n:'사회 전체의 비용',q:'사회 전체의 비용은?',a:'dn',fb:{eq:'70억원의 피해가 50억원의 설치비용으로 바뀐다.',up:'거래비용은 협상할 때에만 든다. 여기서는 협상하지 않아도 공장이 설치한다.'}}],
   why:'협상하지 않아도 저감장치가 설치되어 사회 전체의 비용이 70억원에서 50억원으로 줄어든다. 거래비용이 크면 권리를 누구에게 주는지가 분배뿐 아니라 효율성도 바꾼다.'},
  {t:'어부에게 권리가 있고 거래비용은 없다. 그런데 이 공장에 맞는 저감장치의 설치비용은 피해액 70억원보다 큰 <b>90억원</b>이다.',from:{view:2,who:'F',D:70,A:50,c:0},set:{A:90},
   ask:[{n:'저감장치',q:'저감장치는?',o:IN,a:IN[1],fb:{'설치한다':'90억원을 들여 70억원의 피해를 막는 셈이다. 공장은 그보다 적은 돈으로 어부의 동의를 얻을 수 있다.'}},{n:'공장이 줄 금액',q:'공장이 어부에게 줄 금액은?',o:['50억~70억원','70억~90억원','90억원 초과'],a:'70억~90억원',fb:{'50억~70억원':'어부는 70억원의 피해를 입으므로 그보다 적게 받으면 동의하지 않는다.','90억원 초과':'90억원보다 많이 주느니 저감장치를 설치하는 편이 낫다.'}}],
   why:'오염이 남지만 이것이 효율적이다. 어부는 피해액 이상을 받으므로 손해를 보지 않는다. 설치비용이 피해액보다 크면 공장에게 권리가 있어도 저감장치를 설치하지 않는다.'}],
 draw(S){const v=S.view,quiz=App.mode==='quiz',show=App.mode==='show',src=App.mode==='own'&&!App.checked?T:S,hid=hiding(),from=quiz?{...this.base,...this.quiz[App.q].from}:null;
  $('vw').hidden=quiz||show;$('endw').hidden=v===2;$('whoP').textContent=v===2?'공장에게 권리':'생산자에게 권리';
  document.querySelectorAll('[data-who]').forEach(z=>{z.setAttribute('aria-pressed',(show?Show.br():src.who)===z.dataset.who);z.disabled=quiz||show;});
  $('c0').textContent=v===2?'저감장치를 둘러싼 협상':'전기시장의 협상';$('c2').hidden=v===2||hid||(show&&!Show.br());$('bars').hidden=v===1||hid;$('w2').hidden=!$('c2').hidden||!$('bars').hidden;
  $('sec2').className='lab-panel v'+v;$('w2').textContent=show?'권리를 가진 쪽을 고르면 주고받을 수 있는 금액이 나타난다.':'예측을 확인하면 나타난다.';
  $('h2').textContent=v===2?'사회 전체의 비용':show&&(!Show.br()||Show.last())?'1kWh를 바꿀 때 주고받을 수 있는 금액':`1kWh를 ${S.who==='F'?'더':'덜'} 생산할 때 주고받을 수 있는 금액`;
  const th=t=>document.querySelectorAll('#res thead th').forEach((e,i)=>{e.textContent=t[i];});
  if(v===2)this.draw2(S,hid,from,th);else this.draw1(S,hid,from,th,show);
 },
 draw1(S,hid,from,th,show){const {who,x,q}=S,F=who==='F',e=elec(who,x),o=offer(who,x,q),br=!show||Show.br(),cmpr=show&&Show.last(),vis=!hid&&br,MB=z=>450-.5*z,MC=z=>50+.5*z,SC=z=>MC(z)+x,far=Math.abs(q-e.Q)>=.5;
  $('key').innerHTML='<b style="color:#a5480f">생산자 쪽</b>은 전기의 생산과 소비로 이익을 얻는 모두이다. 이들이 1kWh에서 얻는 이득은 <span class="nb">MB − MC</span>이다.';
  const ok={deal:['협상이 된다',cDEAL],no:['거절한다',cNO],end:['협상이 끝난다',cBEST]}[o.st],pay=F?'생산자 쪽':'어부',get=F?'어부':'생산자 쪽';
  $('chips').innerHTML=vis&&!cmpr?`<div class="chip"><span>${pay}이 낼 최대 금액</span><b>${nf(o.max)}원</b></div><div class="chip"><span>${get}이 받을 최소 금액</span><b>${nf(o.min)}원</b></div><div class="chip" style="background:${ok[1]};color:#fff"><b>${ok[0]}</b></div>`.replace(/어부이/g,'어부가')
   :`<p class="wait">${cmpr?'권리가 누구에게 있든 협상은 300억 kWh에서 끝난다.':show?'보라색 선은 외부비용을 더한 한계사회비용이다.':'예측을 확인하면 주고받을 수 있는 금액이 나타난다.'}</p>`;
  const nar=$('c1').clientWidth<480,g=Plot('c1',{x:[0,700],y:[0,500],xt:100,xt2:200,yt:100,lw:2.6,yl:'가격(원/kWh)',xl:'생산량(억 kWh)'});
  if(g){const L=(f,c,w,z)=>g.line([[0,f(0)],[700,f(700)]],c,w,z),ya=500*47*(g.fs/14)/(g.H-g.B-g.T);
   if(vis&&far&&!cmpr)g.area([[e.Q,MB(e.Q)],[q,MB(q)],[q,SC(q)]],'var(--violet)',.3);
   g.line([[e.Q,0],[e.Q,MB(e.Q)]],cBEST,1.6,'stroke-dasharray="3 3"');if(br&&!cmpr)g.line([[q,0],[q,MC(q)]],'#52666d',1.4,'stroke-dasharray="3 3"');
   L(MB,'var(--blue)',3);L(MC,'var(--rust)',3);if(x>.5)L(SC,'var(--violet)',2.6);
   g.text(nar?600:640,MB(nar?600:640),'MB','var(--blue)','start',6,-6,'m',1.1);g.text(650,MC(650),'MC','var(--rust)','start',4,18,'m',1.1);
   if(x>.5){const y=Math.min(485,SC(650));g.text(2*(y-SC(0)),y,'MSC','var(--violet)','end',-8,2,'m',1.1);}
   if(vis&&!cmpr){if(400-q>.5)g.raw(`<line x1="${g.X(q)}" x2="${g.X(q)}" y1="${g.Y(MC(q))}" y2="${g.Y(MB(q))}" stroke="${ok[1]}" stroke-width="5"/>`);
    /* 이득의 이름은 한계편익곡선의 오른쪽 위에 둔다 */
    g.text(q,MB(q),(nar?'':'MB − MC = ')+nf(400-q)+'원',ok[1],'start',9,-11);
    const w=g.X(Math.max(q,e.Q))-g.X(Math.min(q,e.Q));if(w>g.fs*9)g.text(e.Q+(q-e.Q)*.7,MB(e.Q)+((MB(q)+SC(q))/2-MB(e.Q))*.7,'사중손실','#40338a','middle',0,5);}
   if(vis&&!cmpr){g.arrow(e.s,ya,e.Q,ya,cBEST);if(Math.abs(e.s-e.Q)>9)g.text(Math.max(e.s,e.Q),ya,'협상 방향',cBEST,'start',6,5);}if(cmpr)g.arrow(0,ya,e.Q,ya,cBEST).arrow(400,ya,e.Q,ya,cBEST).text(e.Q/2,ya,nar?'어부':'어부에게 권리',cBEST,'middle',0,-8).text(400,ya,nar?'생산자':'생산자에게 권리',cBEST,'start',6,5);
   if(br&&!cmpr)g.text(q,0,'지금 '+nf(q),'#40545b','start',5,-6);g.text(e.Q,0,'최적 '+nf(e.Q),cBEST,'start',5,br&&!cmpr?-22:-6);
   if(vis&&!cmpr){g.dot(q,MB(q),'var(--blue)',5);g.dot(q,MC(q),'var(--rust)',5);}g.dot(e.Q,MB(e.Q),'#a87400',6);
   g.done(`전기시장. 외부비용 ${nf(x)}원, 지금 생산량 ${nf(q)}억 kWh, 사회적 최적 ${nf(e.Q)}억 kWh`);}
  if(!$('c2').hidden){const h=Plot('c2',{x:[0,400],y:[0,400],xt:100,yt:100,lw:2.6,top:24,yl:'1kWh당 금액(원)',xl:'생산량(억 kWh)'});
   if(h){const tri=s=>[[e.Q,x],[s,400-s],[s,x]];
    if(cmpr)h.area(tri(0),cDEAL,.2).area(tri(400),cDEAL,.2);else{h.area(tri(e.s),cDEAL,.12);const m=F?Math.min(q,e.Q):Math.max(q,e.Q);h.area([[e.s,x],[e.s,400-e.s],[m,400-m],[m,x]],cDEAL,.24);}
    h.line([[0,400],[400,0]],cCOST,2.8).line([[0,x],[400,x]],cHARM,2.8);
    if(!cmpr&&o.st!=='end')h.raw(`<line x1="${h.X(q)}" x2="${h.X(q)}" y1="${h.Y(400-q)}" y2="${h.Y(x)}" stroke="${ok[1]}" stroke-width="5" ${o.st==='no'?'stroke-dasharray="5 4"':''}/>`);
    h.text(70,330,'생산자 쪽의 이득',cCOST,'start',9,-7);h.text(400,x,'어부의 피해',cHARM,'end',-4,-6);h.dot(e.Q,x,'#a87400',5.5);
    if(!cmpr){h.dot(q,400-q,cCOST,4.5);h.dot(q,x,cHARM,4.5);}
    h.done(`생산량에 따른 생산자 쪽의 이득과 어부의 피해. 두 금액은 ${nf(e.Q)}억 kWh에서 같다`);}}
  if(cmpr){const a=elec('F',x),b=e.who==='P'?e:elec('P',x),y='<span class="eq">같다</span>',n='<b>다르다</b>';th(['','어부 권리','생산자 권리','비교']);
   rows([['협상 전 생산량(억 kWh)','0','400',n],['협상 뒤 생산량(억 kWh)',nf(a.Q),nf(b.Q),y],['사회적 잉여(조원)',jo(a.W),jo(b.W),y],['돈을 내는 쪽','생산자','어부',n],['주고받는 금액(조원)',rg(a.pay,jo),rg(b.pay,jo),n],['어부의 순이득(조원)',rg(a.fish,jo),rg(b.fish,jo),n],['생산자 쪽의 순이득(조원)',rg(a.prod,jo),rg(b.prod,jo),n]]);}
  else{const two=from&&(from.who!==who||from.x!==x),a=two?elec(from.who,from.x):null,p=two?{Q:a.Q,W:a.W,pay:a.pay,fish:a.fish,prod:a.prod}:{Q:e.s,W:e.W0,pay:one(0),fish:one(e.f0),prod:one(e.p0)};
   th(two?['협상 뒤의 결과','처음','변화 후','변화']:['','협상 전','협상 뒤','변화']);
   rows([['생산량(억 kWh)',nf(p.Q),nf(e.Q),delta(p.Q,e.Q,0)],['사회적 잉여(조원)',jo(p.W),jo(e.W),((m,d)=>m==='eq'?'<span class="eq">변화 없음</span>':`<span class="${m}">${m==='up'?'▲':'▼'} ${d}</span>`)(mark(p.W,e.W,0),jo(Math.abs(e.W-p.W)))],['주고받는 금액(조원)',rg(p.pay,jo),rg(e.pay,jo),two&&a.who!==who?'방향이 반대':rd(p.pay,e.pay)],['어부의 순이득(조원)',rg(p.fish,jo),rg(e.fish,jo),rd(p.fish,e.fish)],['생산자 쪽의 순이득(조원)',rg(p.prod,jo),rg(e.prod,jo),rd(p.prod,e.prod)]]);}
  read([`<b>지금 생산량:</b> ${talk(who,x,q)}`,x<.5?'<b>외부비용이 없는 시장:</b> 어부가 피해를 입지 않으므로 권리가 누구에게 있든 400억 kWh를 생산한다.':`<b>협상의 끝:</b> 권리가 누구에게 있든 사회적 최적인 ${nf(e.Q)}억 kWh에서 끝난다.`,x<.5?null:`<b>세금·보조금과 비교:</b> 바뀐 생산량을 모두 1kWh당 ${nf(x)}원에 거래하면 ${jo(F?x*e.Q:x*x)}조원이다. 정부가 ${nf(x)}원의 ${F?'세금을 부과했을 때의 조세수입':'감축 보조금을 줄 때의 지출'}과 같다.`]);
  $('calc').innerHTML=`<p>협상의 끝: 400 − Q = ${nf(x)} → Q = ${nf(e.Q)}</p><p>${F?`가장 적게 = ${nf(x)}원 × ${nf(e.Q)}억 kWh = ${jo(e.pay[0])}조원`:`가장 적게 = ½ × ${nf(x)}원 × ${nf(x)}억 kWh = ${jo(e.pay[0])}조원`}</p><p>${F?`가장 많이 = ½ × (400 + ${nf(x)})원 × ${nf(e.Q)}억 kWh = ${jo(e.pay[1])}조원`:`가장 많이 = ${nf(x)}원 × ${nf(x)}억 kWh = ${jo(e.pay[1])}조원`}</p><p>사회적 잉여 = ½ × (400 − ${nf(x)})원 × ${nf(e.Q)}억 kWh = ${jo(e.W)}조원</p>`;
 },
 draw2(S,hid,from,th){const {who,D,A,c}=S,P=who==='P',r=dev(who,D,A,c);
  $('key').innerHTML='피해액, 설치비용, 거래비용을 같은 눈금으로 비교한다. 단위는 억원이다.';
  $('chips').innerHTML=hid?'<p class="wait">예측을 확인하면 협상의 결과가 나타난다.</p>':`<div class="chip" style="background:${r.deal?cDEAL:r.g>0?cNO:'#52666d'};color:#fff"><b>${r.deal?'협상이 된다':'협상하지 않는다'}</b></div><div class="chip"><span>저감장치</span><b>${IN[r.inst?0:1]}</b></div>${r.deal?`<div class="chip"><span>${P?'어부 → 공장':'공장 → 어부'}</span><b>${erg(r.min,r.max)}</b></div>`:''}`;
  /* 막대: 위 두 줄은 조건, 아래 두 줄은 협상의 이득과 거래비용. 이득과 비용은 받는 쪽의 최소 금액에서 시작한다 */
  const el=$('c1'),W=el.clientWidth,H=el.clientHeight,fs=parseFloat(getComputedStyle(document.documentElement).fontSize)*(W>620?1.1:1);
  if(W&&H){const L=fs*5.6,R=fs*1.4,top=fs*.8,X=z=>L+z/140*(W-L-R),n=4,step=Math.min((H-top-fs*3)/n,fs*7.5),bh=Math.min(step*.6,fs*3),bot=top+step*n;let s='';
   for(let z=0;z<=140;z+=20)s+=`<line x1="${X(z)}" x2="${X(z)}" y1="${top}" y2="${bot}" stroke="var(--grid)"/><text class="tick" x="${X(z)}" y="${bot+fs*1.3}" font-size="${fs*.93}" text-anchor="middle">${z}</text>`;
   s+=`<text class="ax" x="${W-R}" y="${bot+fs*2.7}" font-size="${fs*.95}" text-anchor="end">금액(억원)</text>`;
   const bar=(i,name,a,b,col,t)=>{const y=top+step*i+(step-bh)/2,w=X(b)-X(a),tw=[...t].reduce((p,k)=>p+(k>'가'?.98:.6),0)*fs,inn=w>tw+fs*1.1;
    s+=`<text x="0" y="${y+bh/2+fs*.35}" font-size="${fs}" style="font-weight:700">${name}</text>${w>.5?`<rect x="${X(a)}" y="${y}" width="${w}" height="${bh}" rx="3" fill="${col}"/>`:''}<text x="${inn?X(a)+fs*.6:X(b)+fs*.5}" y="${y+bh/2+fs*.35}" font-size="${fs}" style="fill:${inn?'#fff;stroke:none':col};font-weight:700">${t}</text>`;};
   const role=(k,z)=>hid?ek(z):W<480?`${ek(z)}, ${k.replace(/^\S+ /,'').replace(' 금액','')}`:`${ek(z)}, ${k}`;
   bar(0,'설치비용',0,A,cCOST,role(P?'공장이 받을 최소 금액':'공장이 낼 최대 금액',A));bar(1,'피해액',0,D,cHARM,role(P?'어부가 낼 최대 금액':'어부가 받을 최소 금액',D));
   if(hid)bar(2,'거래비용',0,c,cTC,c?ek(c):'없음');
   else{const st=r.g>0?r.min:0;bar(2,'협상 이득',st,st+Math.max(0,r.g),cDEAL,r.g>0?ek(r.g):'없음');bar(3,'거래비용',st,st+c,cTC,c?ek(c):'없음');
    if(r.g>0){const z=X(r.max);s+=`<line x1="${z}" x2="${z}" y1="${top+step*1.1}" y2="${bot}" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="4 3"/>`;}}
   el.innerHTML=`<svg role="img" aria-label="피해액 ${ek(D)}, 설치비용 ${ek(A)}, 거래비용 ${ek(c)}" width="${W}" height="${H}">${s}</svg>`;}
  if(!hid){const mx=Math.max(D,A)+40,seg=(z,col,t)=>z>.01?`<i style="width:${z/mx*100}%;background:${col}">${z/mx*($('bars').clientWidth-108)>t.length*11+12?t:''}</i>`:'',line=(l,h,z)=>`<div class="br"><span>${l}</span><div>${h}<em>${ek(z)}</em></div></div>`;
   $('bars').innerHTML=line('지금의 결과',seg(r.inst?A:D,r.inst?cCOST:cHARM,r.inst?'설치비용':'남은 피해')+seg(r.deal?c:0,cTC,'거래비용'),r.tot)+line('가장 적은 비용',seg(r.best,A<=D?cCOST:cHARM,A<=D?'설치비용':'남은 피해'),r.best)+`<p>${r.loss<1e-9?'비용이 가장 적게 드는 결과이다. 사회적 손실이 없다.':`사회적 손실은 ${ek(r.loss)}이다. ${r.deal?'협상에 쓴 거래비용이다.':'협상이 이루어지지 않아 비용이 더 드는 쪽이 남는다.'}`}</p>`;}
  const a=from?dev(from.who,from.D,from.A,from.c):null,yn=(p,q)=>p===q?'<span class="eq">변화 없음</span>':'<b>바뀜</b>',dl=z=>z?'된다':'안 된다',is=z=>z?'설치':'설치 안 함',pw=(z,w)=>z.deal?`${nf(z.min)}~${nf(z.max)}`:'0';
  th(from?['','처음','변화 후','변화']:['','협상 전','협상 뒤','변화']);
  const p=a?{i:a.inst,t:a.tot,l:a.loss,f:a.fish,k:a.fac}:{i:!P,t:r.tot0,l:r.tot0-r.best,f:one(r.f0),k:one(r.p0)};
  rows([['저감장치',is(p.i),is(r.inst),yn(p.i,r.inst)],['주고받는 금액(억원)',a?pw(a):'0',pw(r),a&&a.deal!==r.deal?`협상이 ${dl(r.deal)}`:r.deal?(P?'어부가 낸다':'공장이 낸다'):'<span class="eq">변화 없음</span>'],['사회 전체의 비용(억원)',nf(p.t),nf(r.tot),delta(p.t,r.tot,0)],['사회적 손실(억원)',nf(p.l),nf(r.loss),delta(p.l,r.loss,0)],['어부의 순이득(억원)',rg(p.f,nf),rg(r.fish,nf),rd(p.f,r.fish)],['공장의 순이득(억원)',rg(p.k,nf),rg(r.fac,nf),rd(p.k,r.fac)]]);
  const q=dev(P?'F':'P',D,A,c);
  read([`<b>협상:</b> ${devTalk(who,D,A,c)}`,D===A?'<b>권리의 배정:</b> 설치비용과 피해액이 같아 어느 쪽이 되든 사회 전체의 비용은 같다.':q.inst===r.inst?`<b>권리의 배정:</b> ${right(2,P?'F':'P')}가 있어도 저감장치는 똑같이 ${r.inst?'설치된다':'설치되지 않는다'}. 부담하는 쪽만 달라진다.`:`<b>권리의 배정:</b> ${right(2,P?'F':'P')}가 있으면 저감장치가 ${q.inst?'설치된다':'설치되지 않는다'}. 거래비용 때문에 협상할 수 없으면 권리의 배정이 결과를 바꾼다.`]);
  $('calc').innerHTML=`<p>협상의 이득 = 낼 수 있는 최대 금액 ${nf(r.max)} − 받아야 할 최소 금액 ${nf(r.min)} = ${tr(r.g)}억원</p><p>${r.g>0?`협상의 이득 ${nf(r.g)}억원 ${r.deal?'>':'≤'} 거래비용 ${ek(c)} → 협상이 ${dl(r.deal)}`:'협상의 이득이 없어 협상하지 않는다'}</p><p>사회 전체의 비용 = ${r.inst?'설치비용':'남은 피해'} ${nf(r.inst?A:D)}${r.deal&&c?` + 거래비용 ${nf(c)}`:''} = ${ek(r.tot)}</p>`;
 },
 click(b){if(b.id==='end'){goTo({...S,q:400-S.x},1600);return;}if(b.id==='beg'){goTo({...S,q:S.who==='F'?0:400},700);return;}
  if(b.dataset.who==null||App.mode==='quiz'||App.mode==='show')return;cancelAnimationFrame(anim);
  /* 권리가 바뀌면 협상을 시작하는 생산량부터 다시 본다. 예측할 때는 학생이 정한 생산량을 그대로 둔다 */
  if(App.mode==='own'){T.who=b.dataset.who;if(App.checked)again(false);drawP();}else{S.who=b.dataset.who;S.q=S.who==='F'?0:400;}render();}
};
/* 단계별 설명(분기형). 첫 화면에서 권리를 가진 쪽을 고르면 그쪽 세 단계, 다른 쪽 세 단계, 비교의 순서로 보여 준다. 숫자는 25번 노트와 같다(외부비용 100원). */
const Show={i:0,ord:'FP',n:8,
 S:{F:[[100,'어부의 동의를 얻어야 더 생산할 수 있다. 100억 kWh에서 생산자 쪽은 300원까지 낼 수 있고 어부의 피해는 100원이다. 어부는 <b>받아들인다</b>.'],[300,'300억 kWh에서는 생산자 쪽이 낼 수 있는 금액과 어부의 피해가 모두 100원이다. 협상은 <b>여기서 끝난다</b>.'],[350,'350억 kWh까지 늘리려 하면 생산자 쪽은 50원까지만 낼 수 있다. 어부의 피해는 100원이므로 어부는 <b>거절한다</b>.']],
  P:[[400,'어부가 돈을 주어야 생산을 줄인다. 400억 kWh에서 생산자 쪽의 이득은 0원이고 어부는 100원까지 낼 수 있다. 생산자는 <b>받아들인다</b>.'],[300,'300억 kWh에서는 어부가 낼 수 있는 금액과 생산자 쪽의 이득이 모두 100원이다. 협상은 <b>여기서 끝난다</b>.'],[200,'200억 kWh까지 줄이려 하면 생산자 쪽은 200원을 받아야 한다. 어부는 100원까지만 낼 수 있으므로 생산자는 <b>거절한다</b>.']]},
 br(){const i=Show.i;return i===0?'':i===7?'both':Show.ord[i<4?0:1];},last:()=>Show.i===7,
 st(){const b=Show.br();return b==='F'||b==='P'?Show.S[b][(Show.i-1)%3]:null;},
 go(i,ord){if(i<0||i>=Show.n)return;if(ord)Show.ord=ord;const was=Show.br();Show.i=i;const b=Show.br(),s=Show.st(),t={...LESSON.base,who:b==='P'||b==='both'?'P':'F',q:s?s[0]:b==='both'?300:0};
  cancelAnimationFrame(anim);if(was!==b)Object.assign(S,t,{q:b==='F'?0:b==='P'?400:t.q});if(S.view!==1||was!==b){S.view=1;buildControls();}drawP();goTo(t,900);}};
{const mode0=setMode,pred0=drawP,ctl0=renderControls,ren0=render,start0=start;
 document.querySelector('.lab-actions').insertAdjacentHTML('afterbegin','<button id="show" aria-pressed="false">단계별 설명</button>');
 setMode=m=>{$('show').setAttribute('aria-pressed',m==='show');$('show').textContent=m==='show'?'설명 닫기':'단계별 설명';if(m!=='show'){mode0(m);return;}
  Sub.open=false;cancelAnimationFrame(anim);App.mode='show';App.picks={};App.checked=true;App.shown=[];document.body.className='m-show';for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',false);Object.assign(S,LESSON.base);buildControls();Show.go(0,'FP');};
 drawP=()=>{if(App.mode!=='show'){pred0();return;}const i=Show.i,b=Show.br(),s=Show.st();
  $('pred').innerHTML=`<p class="stn">단계 ${i+1} / ${Show.n}${s?' · '+right(1,b):i?' · 비교':''}</p>`+(i===0?'<p class="stt" aria-live="polite">전기를 생산하면 1kWh마다 어부가 100원의 피해를 입는다. 강을 쓸 권리는 누구에게 있는가?</p><div class="fork"><button data-br="FP">어부에게 있다</button><button data-br="PF">생산자에게 있다</button></div>'
   :`<p class="stt" aria-live="polite">${s?s[1]:'권리가 누구에게 있든 협상 뒤 생산량은 300억 kWh, 사회적 잉여는 4.5조원으로 같다. 돈을 내는 쪽과 순이득은 다르다.'}</p><div class="row"><button data-step="-1">이전</button>${i<Show.n-1?`<button class="main" data-step="1">${i===3?right(1,Show.ord[1])+'가 있다면':i===6?'두 경우 비교하기':'다음'}</button>`:'<button class="main" data-mode="quiz">강의 문제로</button>'}</div>`);};
 renderControls=f=>{ctl0(f);if(App.mode!=='show')return;for(const c of sliders())$('r-'+c.k).disabled=$('n-'+c.k).disabled=true;$('lock').textContent='단계별 설명에서는 조건이 정해져 있다.';};
 render=()=>{ren0();if(App.mode==='show'&&!Show.last()){$('res').hidden=true;$('wait').hidden=false;$('wait').textContent='마지막 단계에서 두 경우의 결과를 비교한다.';}else $('wait').textContent='예측을 고르고 확인하면 그래프가 움직이고 결과가 나타난다.';};
 start=()=>{start0();if(new URLSearchParams(location.search).get('mode')==='show')setMode('show');};
 $('show').addEventListener('click',()=>setMode(App.mode==='show'?'quiz':'show'));
 document.addEventListener('click',e=>{const b=e.target.closest('[data-step],[data-br]');if(!b)return;const d=+b.dataset.step;if(b.dataset.br)Show.go(1,b.dataset.br);else Show.go(Show.i+d);(document.querySelector(`#pred [data-step="${d||1}"]`)||document.querySelector('#pred .main,#pred [data-br]'))?.focus();});
 /* 발표용 리모컨과 방향키 */
 document.addEventListener('keydown',e=>{if(App.mode!=='show'||e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;const d={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[e.key];if(d){e.preventDefault();Show.go(Show.i+d);}});}
Object.assign(window.labTest,{elec,offer,dev,Show});
