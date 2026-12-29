/* 원유시장. 강의안 그래프와 노트의 수치를 지나는 곡선: 가격(달러/배럴) → 수량(억 배럴) */
const qD=pchip([10,20,30,35,50,70,90,110],[78,63,51,46,35,25,17,11]);
const qS=pchip([5,17,35,50,70,85,110],[5,15,28,35,43,47,52]);
const eq=(d,s)=>bisect(p=>qD(p)+d-qS(p)-s,8,110);
const P1=50,Q1=35,sg=v=>(v>0?'+':'')+nf(v);
const FP={up:'가격을 올리는 힘은 초과수요이다. 이 사건은 기존 가격에서 초과공급을 만든다.',dn:'가격을 내리는 힘은 초과공급이다. 이 사건은 기존 가격에서 초과수요를 만든다.',eq:'기존 가격에서 수요량과 공급량이 달라지므로 가격은 그대로 있을 수 없다.'};
const LESSON={
 base:{d:0,s:0,pp:50},first:()=>({d:5,s:-3}),
 sliders:[{k:'d',t:'수요곡선의 이동 폭',h:'+는 오른쪽, −는 왼쪽으로 이동한다.',u:'억 배럴',c:'var(--blue)',min:-12,max:12,step:1,lo:'− 감소',hi:'증가 +'},
  {k:'s',t:'공급곡선의 이동 폭',h:'+는 오른쪽, −는 왼쪽으로 이동한다.',u:'억 배럴',c:'var(--rust)',min:-12,max:12,step:1,lo:'− 감소',hi:'증가 +'},
  {k:'pp',t:'현재의 시장가격',h:'균형이 아닌 가격도 넣어 볼 수 있다.',u:'달러',c:'var(--violet)',min:25,max:85,step:1,lo:'하락',hi:'상승',only:'free'}],
 events:[['산유국의 생산 중단',{d:0,s:-8,pp:50}],['감염병 확산, 이동 급감',{d:-8,s:0,pp:50}],['프래킹 + 환경 우려',{d:-5,s:8,pp:50}],['신규 유전 가동',{d:0,s:8,pp:50}],['경기 회복, 이동 급증',{d:8,s:0,pp:50}],['감산 + 경기 회복',{d:6,s:-6,pp:50}]],
 get free(){return '<h2 style="margin:12px 0 0">사건 고르기</h2><div class="evs">'+this.events.map((e,i)=>`<button data-ev="${i}">${e[0]}${i<3?' (강의)':''}</button>`).join('')+'</div>';},
 cond:T=>`수요 ${sg(T.d)}, 공급 ${sg(T.s)}억 배럴`,
 ownText:()=>'새로운 균형은 처음 균형(50달러, 35억 배럴)과 비교해 어떻게 달라지는가?',
 own(T){const p=eq(T.d,T.s),q=qD(p)+T.d,gap=T.d-T.s,m=mark(P1,p,1),w=T.d*T.s;
  const fp=gap?`기존 가격 50달러에서 ${gap>0?'초과수요':'초과공급'} ${nf(Math.abs(gap))}억 배럴이 생기므로 가격이 ${gap>0?'오른다':'내려간다'}.`:'두 곡선이 같은 폭으로 이동해 기존 가격에서 수요량과 공급량이 여전히 같다.';
  const fq=w>0?`두 이동이 모두 거래량을 ${T.d>0?'늘린다':'줄인다'}.`:w<0?'수요와 공급의 이동이 거래량을 서로 반대 방향으로 움직인다. 어느 힘이 큰지는 계산으로 확인한다.':'한 곡선만 이동하면 거래량은 그 이동과 같은 방향으로 변한다.';
  return[{n:'균형가격',q:'균형가격은?',k:'p',a:m,fb:{up:fp,eq:fp,dn:fp}},{n:'균형거래량',q:'균형거래량은?',a:mark(Q1,q,1),fb:{up:fq,eq:fq,dn:fq}}];},
 quiz:[
  {t:'강의에서는 산유국의 생산 중단으로 공급이 <b>감소</b>한 경우를 보았다. 반대로 대규모 신규 유전이 가동되어 공급이 <b>증가</b>한다.',set:{d:0,s:8},
   ask:[{n:'균형가격',q:'균형가격은?',k:'p',a:'dn',fb:{up:FP.up,eq:FP.eq}},{n:'균형거래량',q:'균형거래량은?',a:'up',fb:{dn:'가격이 내려가면 수요량이 늘어난다. 새로운 균형은 수요곡선을 따라 오른쪽 아래에 있다.',eq:'공급곡선이 이동하면 교점도 수요곡선을 따라 이동한다.'}},
    {n:'곡선의 이동',q:'수요곡선은?',o:['오른쪽 이동','이동 없음','왼쪽 이동'],a:'이동 없음',fb:{'오른쪽 이동':'수요량이 늘어난 것이지 수요가 늘어난 것이 아니다. 수요곡선 위의 움직임(movement)과 수요곡선의 이동(shift)을 구별한다.','왼쪽 이동':'가격의 변화는 수요곡선을 이동시키지 않는다.'}}],
   why:'기존 가격 50달러에서 초과공급이 생겨 가격이 하락하고, 수요량은 수요곡선을 따라 늘어난다.'},
  {t:'강의에서는 감염병으로 수요가 <b>감소</b>한 경우를 보았다. 반대로 경기가 회복되어 원유 수요가 <b>증가</b>한다.',set:{d:8,s:0},
   ask:[{n:'균형가격',q:'균형가격은?',k:'p',a:'up',fb:{dn:FP.dn,eq:FP.eq}},{n:'균형거래량',q:'균형거래량은?',a:'up',fb:{dn:'가격 상승이 수요량을 일부 줄이지만, 처음 균형보다는 공급곡선을 따라 거래량이 늘어난다.',eq:'공급곡선이 우상향하므로 가격이 오르면 거래량도 늘어난다.'}},
    {n:'곡선의 이동',q:'공급곡선은?',o:['오른쪽 이동','이동 없음','왼쪽 이동'],a:'이동 없음',fb:{'오른쪽 이동':'가격이 올라 공급량이 늘어난 것이다. 공급곡선은 그대로이다.','왼쪽 이동':'수요의 변화는 공급곡선을 이동시키지 않는다.'}}],
   why:'기존 가격에서 초과수요가 생겨 가격이 오르고, 공급량은 공급곡선을 따라 늘어난다.'},
  {t:'경기 회복으로 수요가 <b>증가</b>하는 동시에 산유국이 감산하여 공급이 <b>감소</b>한다. 두 곡선의 이동 폭은 알려져 있지 않다.',unsure:1,set:{d:6,s:-6},
   ask:[{n:'균형가격',q:'균형가격은?',k:'p',a:'up',fb:{'?':'수요 증가도, 공급 감소도 가격을 올린다. 이동 폭을 몰라도 방향은 확실하다.',dn:FP.dn,eq:'두 변화가 모두 가격을 올리므로 서로 상쇄되지 않는다.'}},{n:'균형거래량',q:'균형거래량은?',a:'?',fb:{up:'수요 이동이 더 클 때만 맞다. 공급 이동이 더 큰 경우를 눌러 비교한다.',dn:'공급 이동이 더 클 때만 맞다. 수요 이동이 더 큰 경우를 눌러 비교한다.',eq:'두 힘이 정확히 상쇄될 때만 맞다.'}}],
   why:'두 변화 모두 가격을 올리므로 가격 상승은 확실하다. 거래량은 이동 폭의 상대적 크기에 달려 있다. 아래에서 두 경우를 비교한다.',cases:[['수요 이동이 더 클 때',{d:11,s:-3}],['공급 이동이 더 클 때',{d:3,s:-11}]]},
  {t:'전기차 보급으로 원유 수요가 <b>감소</b>하고, 채산성이 나빠진 유전이 문을 닫아 공급도 <b>감소</b>한다. 이동 폭은 알려져 있지 않다.',unsure:1,set:{d:-7,s:-7},
   ask:[{n:'균형가격',q:'균형가격은?',k:'p',a:'?',fb:{up:'공급 이동이 더 클 때만 맞다.',dn:'수요 이동이 더 클 때만 맞다.',eq:'두 이동 폭이 같을 때만 맞다. 문제에는 이동 폭이 주어지지 않았다.'}},{n:'균형거래량',q:'균형거래량은?',a:'dn',fb:{'?':'수요 감소도, 공급 감소도 거래량을 줄인다. 이동 폭을 몰라도 방향은 확실하다.',up:'두 변화가 모두 거래량을 줄인다.',eq:'두 변화가 모두 거래량을 줄이므로 상쇄되지 않는다.'}}],
   why:'두 변화 모두 거래량을 줄이므로 거래량 감소는 확실하다. 가격은 더 크게 이동한 쪽이 방향을 정한다.',cases:[['수요 이동이 더 클 때',{d:-11,s:-3}],['공급 이동이 더 클 때',{d:-3,s:-11}]]},
  {t:'수요와 공급에 모두 변화가 있은 뒤 원유 가격은 올랐는데 <b>거래량은 전과 같았다</b>. 어떤 이동이 있었는가?',set:{d:8,get s(){return bisect(s=>qD(eq(8,s))+8-Q1,-12,0);}},
   ask:[{n:'곡선의 이동',q:'수요곡선은?',o:['오른쪽 이동','이동 없음','왼쪽 이동'],a:'오른쪽 이동',fb:{'왼쪽 이동':'수요가 감소하면 거래량이 줄고 가격은 내려가는 힘을 받는다.','이동 없음':'수요가 그대로이면 가격이 오를 때 거래량이 줄어야 한다.'}},{n:'곡선의 이동',q:'공급곡선은?',o:['오른쪽 이동','이동 없음','왼쪽 이동'],a:'왼쪽 이동',fb:{'오른쪽 이동':'공급이 증가하면 거래량이 늘고 가격은 내려가는 힘을 받는다.','이동 없음':'공급이 그대로이면 가격이 오를 때 거래량이 늘어야 한다.'}}],
   why:'수요 증가가 늘린 거래량을 공급 감소가 상쇄해야 가격만 오른다. 관찰한 가격과 거래량에서 거꾸로 충격을 추론한 것이다.'}],
 draw(S){const {d,s}=S,P2=eq(d,s),Q2=qD(P2)+d,mv=Math.abs(d)+Math.abs(s)>.05,g=Plot('c1',{x:[0,70],y:[0,100],xt:10,yt:20,yl:'가격(달러/배럴)',xl:'수량(억 배럴)'});
  $('padbox').hidden=hiding();if(!hiding())pad(S);
  if(g){const curve=(f,sh,a,b,c,w,x)=>{const p=[];for(let i=0;i<=80;i++){const v=a+(b-a)*i/80,q=f(v)+sh;if(q>=0)p.push([q,v]);}g.line(p,c,w,x);};
  g.drop(Q1,P1);if(mv)g.drop(Q2,P2,'var(--green)');
  if(Math.abs(d)>.05)curve(qD,0,12,96,'var(--blue)',1.8,'stroke-opacity=".45" stroke-dasharray="7 5"');
  if(Math.abs(s)>.05)curve(qS,0,10,96,'var(--rust)',1.8,'stroke-opacity=".45" stroke-dasharray="7 5"');
  curve(qD,d,12,96,'var(--blue)',3);curve(qS,s,10,96,'var(--rust)',3);
  if(Math.abs(d)>1.2)g.arrow(qD(23),23,qD(23)+d,23,'var(--blue)');if(Math.abs(s)>1.2)g.arrow(qS(88),88,qS(88)+s,88,'var(--rust)');
  const pl=Math.max(14,bisect(p=>qD(p)+d-64,5,90));g.text(qD(pl)+d,pl,Math.abs(d)>.05?'D_2':'D_1','var(--blue)','start',5,-9,'m',1.25).text(qS(96)+s,96,Math.abs(s)>.05?'S_2':'S_1','var(--rust)','start',7,4,'m',1.25);
  const pp=S.pp,xd=qD(pp)+d,xs=qS(pp)+s,gap=xd-xs;
  if(Math.abs(pp-P1)>.4&&Math.abs(gap)>.6)g.line([[0,pp],[Math.max(xd,xs),pp]],'var(--violet)',1.4,'stroke-dasharray="3 4"');
  if(Math.abs(gap)>.6)g.dot(xd,pp,'var(--violet)',4).dot(xs,pp,'var(--violet)',4).span(xd,xs,pp,'var(--violet)',(gap>0?'초과수요 ':'초과공급 ')+nf(Math.abs(gap)),gap>0);
  g.dot(Q1,P1,'#40545b',5,mv).text(Q1,P1,'E_1','#40545b',!mv?'middle':gap>.6?'middle':Q2<Q1?'start':'end',!mv||gap>.6?0:Q2<Q1?9:-9,!mv||gap>.6?-13:gap<-.6?18:5,'m',1.15);
  if(mv)g.dot(Q2,P2,'var(--green)',6.5).text(Q2,P2,'E_2','var(--green)','middle',0,-14,'m',1.2);
  g.raw(`<text x="${g.L+4}" y="${g.Y(P1)-5}" font-size="${g.fs}">P₁ = ${nf(P1)}</text>`);
  if(mv&&Math.abs(P2-P1)>4.5)g.raw(`<text x="${g.L+4}" y="${g.Y(P2)-5}" font-size="${g.fs}" style="fill:var(--green);font-weight:700">P₂ = ${nf(P2,1)}</text>`);
  g.done(hiding()?'원유시장의 처음 균형. 50달러, 35억 배럴':`원유시장. 균형가격 ${nf(P2,1)}달러, 균형거래량 ${nf(Q2,1)}억 배럴`);}
  const pp=S.pp,gap=qD(pp)+d-qS(pp)-s;$('adj').disabled=Math.abs(pp-P2)<.3;
  rows([['균형가격(달러)',nf(P1),nf(P2,1),delta(P1,P2,1)],['균형거래량(억 배럴)',nf(Q1),nf(Q2,1),delta(Q1,Q2,1)]]);
  const now=`<b>시장가격 ${nf(pp,Math.abs(pp%1)>.05?1:0)}달러:</b> ${Math.abs(gap)<.25?'수요량과 공급량이 같아 가격이 더 움직이지 않는다.':`${gap>0?'초과수요':'초과공급'} ${nf(Math.abs(gap),1)}억 배럴이 생겨 가격이 ${gap>0?'오른다':'내려간다'}.`}`;
  read(App.mode==='quiz'?[now]:!mv?[now,'<b>출발점:</b> 강의에서 구한 균형이다.']:[now,Math.abs(d)<.05?'<b>수요량의 변화:</b> 수요곡선은 그대로이고, 가격 변화에 따라 곡선 위에서 움직인다.':Math.abs(s)<.05?'<b>공급량의 변화:</b> 공급곡선은 그대로이고, 가격 변화에 따라 곡선 위에서 움직인다.':d*s>0?`<b>확실한 것:</b> 두 이동이 모두 거래량을 ${d>0?'늘린다':'줄인다'}. 가격의 방향은 이동 폭의 차이가 정한다.`:`<b>확실한 것:</b> 두 이동이 모두 가격을 ${d>0?'올린다':'내린다'}. 거래량의 방향은 이동 폭의 상대적 크기가 정한다.`]);
  $('calc').innerHTML=`<p>균형은 ‘이동한 수요량 = 이동한 공급량’을 만족하는 가격이다.</p><table><tr><th>가격(달러)</th><th>수요량</th><th>공급량</th><th>차이</th></tr>${[P1-15,P1,P1+20].filter(p=>Math.abs(p-P2)>.05).concat(P2).sort((a,b)=>a-b).map(p=>{const a=qD(p)+d,b=qS(p)+s;return `<tr class="${p===P2?'best':''}"><td>${nf(p,1)}</td><td>${nf(a,1)}</td><td>${nf(b,1)}</td><td>${nf(a-b,1)}</td></tr>`}).join('')}</table>`;
 },
 click(b){if(b.id==='adj')goTo({...S,pp:eq(S.d,S.s)},1200);}
};
let flat=null;
function pad(S){const el=$('pad'),W=el.clientWidth,H=el.clientHeight,m=5,X=v=>m+(v+12)/24*(W-2*m),Y=v=>H-m-(v+12)/24*(H-2*m);if(!W)return;
  if(!flat){flat=[];for(let d=-12;d<=12;d++)flat.push([d,bisect(s=>{const p=eq(d,s);return qD(p)+d-Q1;},-30,30)]);}
  const f=parseFloat(getComputedStyle(document.documentElement).fontSize)*.93,z=flat.filter(a=>Math.abs(a[1])<=12.6),t=(x,y,a,b)=>`<text x="${X(x)}" y="${Y(y)}" font-size="${f}" text-anchor="middle">${a}</text>`+(b?`<text x="${X(x)}" y="${Y(y)+f*1.25}" font-size="${f}" text-anchor="middle">${b}</text>`:'');
  el.innerHTML=`<svg width="${W}" height="${H}" aria-hidden="true"><rect x="${m}" y="${m}" width="${W-2*m}" height="${H-2*m}" fill="#f4f8f8" stroke="var(--line)"/><path d="M${X(0)} ${m}V${H-m}M${m} ${Y(0)}H${W-m}" stroke="var(--line)"/><path d="M${X(-12)} ${Y(-12)}L${X(12)} ${Y(12)}" stroke="var(--rust)" stroke-width="1.8" stroke-dasharray="5 4"/><path d="M${z.map(a=>X(a[0])+' '+Y(a[1])).join('L')}" stroke="var(--blue)" stroke-width="1.8" stroke-dasharray="2 4" fill="none"/>`+
   t(0,9.6,'가격 ▼ 거래량 ▲')+t(0,-11,'가격 ▲ 거래량 ▼')+t(7.6,1.2,'가격 ▲','거래량 ▲')+t(-7.6,1.2,'가격 ▼','거래량 ▼')+`<circle cx="${X(S.d)}" cy="${Y(S.s)}" r="7" fill="var(--green)" stroke="#fff" stroke-width="2"/></svg>`;}
{const el=$('pad');let on=false;const mv=e=>{const r=el.getBoundingClientRect(),c=v=>Math.max(-12,Math.min(12,Math.round(v)));cancelAnimationFrame(anim);S.d=c((e.clientX-r.left)/r.width*25-12.5);S.s=c(12.5-(e.clientY-r.top)/r.height*25);render();};
 el.addEventListener('pointerdown',e=>{if(App.mode!=='free')return;on=true;el.setPointerCapture(e.pointerId);mv(e);});el.addEventListener('pointermove',e=>on&&mv(e));for(const t of['pointerup','pointercancel'])el.addEventListener(t,()=>on=false);}
Object.assign(window.labTest,{eq,qD,qS});
