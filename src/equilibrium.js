/* 제1장 균형. 보기 1: 마트 계산대(강의안 16번 그림, 계산대 4곳·손님 12명), 보기 2: 중부1·중부2(16번 노트), 보기 3: 룸메이트 5명의 청소(17번 노트).
   세 사례 모두 ‘지금의 선택’을 정해 두고, 혼자 선택을 바꾸어 이득을 보는 사람이 있는지 확인한다. 시간·금액은 강의안에 없는 가정이다. */
const cA='#1f619c',cB='#a5480f',cMV='#b5521b',cEQ='#0a6e70',cOP='#7d5600',cNO='#7f949a',DK='#153b45';
const zz=v=>{const h=Math.round(v*100);return nf(h/100,h%10?2:h%100?1:0);},mi=v=>nf(v,Math.round(v*10)%10?1:0)+'분',car=x=>nf(Math.round(x*1000))+'대';
const mw=v=>{const w=Math.round(Math.abs(v)*1e4);return (v<0&&w?'−':'')+(w&&w<1e4?nf(w):zz(w/1e4)+(w?'만':''))+'원';};
/* 마트: 줄 i의 맨 뒤 손님은 n × t분이 걸린다. 옮기면 다른 줄의 맨 뒤에 서므로 (n + 1) × t분이다. */
const TT=t=>[2,2,2,t];
const queue=(n,t)=>{const u=TT(t),time=n.map((v,i)=>v*u[i]),join=n.map((v,i)=>(v+1)*u[i]),alt=n.map((_,i)=>Math.min(...join.filter((_,j)=>j!==i))),
  want=n.map((v,i)=>Array.from({length:v},(_,p)=>(p+1)*u[i]>alt[i]+1e-9)),lanes=want.map(w=>w.some(Boolean)),mv=want.flat().filter(Boolean).length,m=Math.min(...join),best=join.map((v,i)=>v===m?i:-1).filter(i=>i>=0);
  return{time,join,alt,want,lanes,mv,best,eq:!mv,max:Math.max(...time)};};
/* 이득이 가장 큰 손님부터 한 명씩 옮긴다 */
const hop=(n,t)=>{const q=queue(n,t);if(q.eq)return null;let i=0;q.time.forEach((v,k)=>{if(v-q.alt[k]>q.time[i]-q.alt[i]+1e-9)i=k;});let j=-1;q.join.forEach((v,k)=>{if(k!==i&&(j<0||v<q.join[j]))j=k;});return n.map((v,k)=>v+(k===j)-(k===i));};
const settle=(n,t)=>{let c=0,z;while((z=hop(n,t))&&c<200){n=z;c++;}return{n,c};};
/* 우르르 몰리기: 손님들이 지금 보이는 줄만 보고 한꺼번에 움직인다. 처음에는 이득이 있는 손님이 모두 같은 줄로 뛰고, 회차가 갈수록 눈치를 보며 일부만 옮긴다.
   끝까지 미리 계산한 뒤 보여 준다. 8회차부터는 한 명씩만 옮기므로 반드시 균형에서 멈춘다. */
const REACT=[1,1,.8,.6,.45,.35,.3],pick=a=>a[Math.floor(Math.random()*a.length)];
const stampede=(n0,t)=>{const u=TT(t);let id=0,L=n0.map(v=>Array.from({length:v},()=>id++)),R=[];
  for(let r=0;r<200;r++){const n=L.map(l=>l.length),q=queue(n,t);if(q.eq)break;let go=[];
    if(r<REACT.length){L.forEach((l,i)=>l.forEach((z,p)=>{if(q.want[i][p]&&Math.random()<REACT[r])go.push({z,i,p});}));}
    if(!go.length){const m=hop(n,t),i=n.findIndex((v,k)=>m[k]<v);go=[{z:L[i].at(-1),i,p:n[i]-1}];}
    const rank=[0,1,2,3].sort(()=>Math.random()-.5);
    for(const m of go){const o=[0,1,2,3].filter(j=>j!==m.i&&q.join[j]===q.alt[m.i]);m.j=r<3?rank.find(j=>o.includes(j)):pick(o);m.d=Math.random()*380;m.s=850+Math.random()*550;m.cx=Math.random();m.cy=Math.random()*4;}
    const out=new Set(go.map(m=>m.z)),to=L.map(l=>l.filter(z=>!out.has(z)));
    [...go].sort((a,b)=>a.d+a.s-b.d-b.s).forEach(m=>{m.np=to[m.j].length;to[m.j].push(m.z);m.bad=(m.np+1)*u[m.j]>=(m.p+1)*u[m.i];});
    R.push({from:L,to,go,n,m:to.map(l=>l.length),run:Math.max(...go.map(m=>m.d+m.s))});L=to;}
  return R;};
/* 여러 번 계산해 5회차 안팎으로 끝나는 과정을 고른다 */
const rush=(n,t)=>{let b=null;for(let i=0;i<60;i++){const R=stampede(n,t),z=Math.abs(R.length-5);if(!b||z<b.z)b={z,R};}return b.R;};
const NOTE=480,REST=650;
/* 고속도로: 모두 1만 대. x는 중부1의 차(천 대), w는 중부1의 폭, be는 중부2의 차가 1,000대 늘 때 길어지는 시간 */
const road=(x,w,be)=>{const f=z=>20+10*z/w,g=z=>60+be*(10-z),av=z=>(z*f(z)+(10-z)*g(z))/10,lim=v=>Math.max(0,Math.min(10,v)),xe=lim((40+10*be)/(10/w+be)),xo=lim((20+10*be)/(10/w+be));
  return{f,g,av,xe,xo,t1:f(x),t2:g(x),a:av(x),te:f(xe),ae:av(xe),ao:av(xo),dir:Math.abs(f(x)-g(x))<1e-6?'옮기지 않는다':f(x)>g(x)?(x>0?'중부2로':'옮기지 않는다'):(x<10?'중부1로':'옮기지 않는다')};};
/* 청소: 한 명이 청소하면 n명이 1만원씩 편익을 얻고, 청소한 사람은 수고 c를 들인다. 청소 한 번마다 n명이 s씩 모아 청소한 사람에게 준다. */
const room=(k0,n,c,s)=>{const k=Math.min(k0,n),y=j=>j-c+n*s-j*s,o=j=>j-j*s,g=1-c+(n-1)*s,ke=Math.abs(g)<1e-9?k:g>0?n:0,tot=j=>j*(n-c);
  return{k,y:y(k),o:o(k),pay:y,out:o,g,ke,tot,want:g>1e-9?'join':g<-1e-9?'quit':'',mv:g>1e-9?n-k:g<-1e-9?k:0};};
const L4=['1번','2번','3번','4번'],arr=o=>[o.n1,o.n2,o.n3,o.n4].map(v=>Math.round(v)),put=n=>({n1:n[0],n2:n[1],n3:n[2],n4:n[3]});
const df=(a,b,u='')=>{const m=mark(a,b,2);return m==='eq'?'<span class="eq">변화 없음</span>':`<span class="${m}">${m==='up'?'▲':'▼'} ${zz(Math.abs(b-a))}${u}</span>`;};
const NAME={1:'마트 계산대: 어느 줄에 설까',2:'고속도로: 중부1과 중부2 가운데 어느 길로 갈까',3:'룸메이트의 청소: 누가 청소할까'};
const LESSON={
 base:{view:1,n1:3,n2:3,n3:3,n4:3,t:2,x:4,w:1,be:0,k:5,n:5,c:3,s:0},
 first:v=>v===1?{n1:2,n2:4,n3:3,n4:4,t:1}:v===2?{x:7,w:1,be:5}:{k:2,n:5,c:3,s:.25},
 sliders:[...L4.map((z,i)=>({view:1,k:'n'+(i+1),t:z+' 줄',h:'지금 선 사람 수',u:'명',c:cA,min:0,max:8,step:1,lo:'0',hi:'8'})),
  {view:1,k:'t',t:'4번 계산대의 시간',h:'한 명을 계산하는 시간이다. 1~3번 계산대는 2분이다.',u:'분',c:cB,min:1,max:4,step:1,lo:'1',hi:'4'},
  {view:2,k:'x',t:'지금 중부1의 차',h:'모두 1만 대이고 나머지는 중부2로 간다.',u:'천 대',dg:1,c:cA,min:0,max:10,step:.5,lo:'0',hi:'10'},
  {view:2,k:'w',t:'중부1의 폭',h:'폭이 두 배이면 두 배의 차가 다닐 수 있다.',u:'배',dg:1,c:cA,min:.5,max:2,step:.5,lo:'0.5',hi:'2'},
  {view:2,k:'be',t:'중부2의 혼잡',h:'중부2의 차가 1,000대 늘 때 길어지는 시간이다.',u:'분',dg:1,c:cB,min:0,max:5,step:2.5,lo:'0 막히지 않음',hi:'5'},
  {view:3,k:'k',t:'지금 청소하는 사람',h:'나머지는 청소하지 않는다.',u:'명',c:cEQ,min:0,max:8,step:1,lo:'0',hi:'8'},
  {view:3,k:'n',t:'룸메이트의 수',h:'한 명이 청소하면 모두 1만원씩 편익을 얻는다.',u:'명',c:cA,min:1,max:8,step:1,lo:'1 혼자 산다',hi:'8'},
  {view:3,k:'c',t:'청소하는 수고',h:'청소한 사람만 부담하는 비용이다.',u:'만원',dg:1,c:cB,min:.5,max:6,step:.5,lo:'0.5',hi:'6'},
  {view:3,k:'s',t:'한 사람이 내는 돈',h:'한 번 청소할 때마다 모아서 청소한 사람에게 준다.',u:'만원',dg:2,sd:2,c:cOP,min:0,max:1,step:.25,lo:'0 갹출 없음',hi:'1'}],
 note:'',rush:null,hist:null,
 /* 몰리는 중에 다른 조작을 하면 그 자리에서 멈춘다 */
 halt(){if(this.rush){cancelAnimationFrame(anim);this.rush=null;}},
 /* 손님은 모두 20명까지, 청소하는 사람은 룸메이트의 수까지로 한다 */
 snap(o,k){this.halt();this.note='';if(/^n[1-4]$/.test(k)){const r=o.n1+o.n2+o.n3+o.n4-20;if(r>0){o[k]=Math.max(0,o[k]-r);this.note='손님은 모두 20명까지로 한다.';}}if((k==='k'||k==='n')&&o.k>o.n){o.k=o.n;if(k==='k')this.note='청소하는 사람은 룸메이트의 수를 넘을 수 없다.';}},
 onReset(){this.halt();this.hist=null;this.note='';},
 events:[['1·4·2·5명 (강의)',{view:1,n1:1,n2:4,n3:2,n4:5,t:2}],['3명씩 (강의)',{view:1,n1:3,n2:3,n3:3,n4:3,t:2}],['4번 계산대가 빨라짐',{view:1,n1:5,n2:5,n3:5,n4:5,t:1}],['4번 계산대가 새로 열림',{view:1,n1:4,n2:4,n3:4,n4:0,t:2}],
  ['중부1이 막힘 (강의)',{view:2,x:6,w:1,be:0}],['중부1의 차를 제한',{view:2,x:2,w:1,be:0}],['중부1을 넓힌 직후',{view:2,x:4,w:2,be:0}],['중부2도 막히는 길',{view:2,x:4,w:1,be:5}],
  ['모두 청소하는 약속',{view:3,k:5,n:5,c:3,s:0}],['1만원씩 갹출 (강의)',{view:3,k:0,n:5,c:3,s:1}],['룸메이트가 2명',{view:3,k:0,n:2,c:3,s:0}],['혼자 사는 경우',{view:3,k:0,n:1,c:.5,s:0}]],
 get free(){return '<h2 style="margin:12px 0 0">사례 고르기</h2><div class="evs">'+this.events.map((e,i)=>e[1].view===S.view?`<button data-ev="${i}">${e[0]}</button>`:'').join('')+'</div>';},
 cond:(T,v)=>v===1?`줄마다 ${arr(T).join('·')}명, 4번 계산대는 한 명에 ${T.t}분`:v===2?`중부1에 ${car(T.x)}, 중부1의 폭 ${zz(T.w)}배, ${T.be?`중부2는 1,000대마다 ${mi(T.be)}`:'중부2는 막히지 않음'}`:`룸메이트 ${T.n}명 중 ${Math.min(T.k,T.n)}명이 청소, 수고 ${mw(T.c)}, ${T.s?`${mw(T.s)}씩 갹출`:'갹출 없음'}`,
 ownText:v=>v===1?'다른 손님은 그대로 있고 한 명만 옮기는 경우를 생각한다.':v===2?'균형은 운전자들이 더는 길을 바꾸지 않는 상태이다.':'각자 자신의 순편익만 생각해 선택한다.',
 own(T,v){const F=(o,f)=>Object.fromEntries(o.map(k=>[k,f]));
  if(v===1){const n=arr(T),q=queue(n,T.t),i=q.time.reduce((b,z,k)=>z-q.alt[k]>q.time[b]-q.alt[b]+1e-9?k:b,0),j=q.join.findIndex((z,k)=>k!==i&&z===q.alt[i]),c=q.lanes.filter(Boolean).length;
   const f1=q.eq?'한 명만 옮겨서는 어느 손님도 더 빨리 끝나지 않는다. 줄의 길이나 시간이 조금 달라도 균형이다.':`${L4[i]} 줄의 맨 뒤 손님은 ${q.time[i]}분이 걸리는데 ${L4[j]} 줄로 옮기면 ${q.alt[i]}분이면 끝난다.`,
    f2=q.eq?f1:`맨 뒤 손님이 옮겨서 더 빨리 끝나는 줄은 ${L4.filter((_,k)=>q.lanes[k]).join(', ')}이다. 옮긴 줄에서는 맨 뒤에 서야 한다.`,f3=`새 손님은 맨 뒤에 서므로 자신까지 더해 계산한다. ${q.join.map((z,k)=>`${L4[k]} ${z}분`).join(', ')}이다.`,o2=['없다','한 줄','두 줄 이상'],o3=[...L4,'같다'];
   return[{n:'균형 여부',q:'지금 상태는?',o:['균형이다','균형이 아니다'],a:q.eq?'균형이다':'균형이 아니다',fb:F(['균형이다','균형이 아니다'],f1)},{n:'옮길 이유가 있는 줄',q:'옮길 이유가 있는 줄은?',o:o2,a:o2[Math.min(c,2)],fb:F(o2,f2)},{n:'새 손님에게 유리한 줄',q:'새 손님이 온다면 가장 빨리 끝나는 줄은? (둘 이상이면 ‘같다’)',o:o3,a:q.best.length>1?'같다':L4[q.best[0]],fb:F(o3,f3)}];}
  if(v===2){const r=road(T.x,T.w,T.be),p=`지금 중부1은 ${mi(r.t1)}, 중부2는 ${mi(r.t2)}이 걸린다. `,o=['중부1로','옮기지 않는다','중부2로'],st=r.dir==='옮기지 않는다';
   const f1=p+(st?'바꾸어서 빨라지는 운전자가 없다.':'더 짧은 길로 바꾸면 이득이다.'),f2=st?p+'이미 균형이므로 변하지 않는다.':`중부1의 차가 ${car(T.x)}에서 ${car(r.xe)}로 ${r.xe>T.x?'늘어나':'줄어'} ${mi(r.te)}이 된다.`,
    f3=st?'이미 균형이므로 변하지 않는다.':`평균은 지금 ${mi(r.a)}, 균형에서 ${mi(r.ae)}이다. ${r.ae>r.a+.05?'각자 빠른 길을 골랐지만 중부1이 막혀 평균은 길어진다.':r.ae<r.a-.05?'막히는 길에서 차가 빠져나가 평균도 짧아진다.':'짧아진 시간과 길어진 시간이 거의 같다.'}`,U=['up','eq','dn'];
   return[{n:'옮기는 방향',q:'운전자는 길을 바꿀까?',o,a:r.dir,fb:F(o,f1)},{n:'중부1의 통행시간',q:'균형에서 중부1의 시간은?',a:mark(r.t1,r.te,1),fb:F(U,f2)},{n:'평균 통행시간',q:'균형에서 전체 평균은?',a:mark(r.a,r.ae,1),fb:F(U,f3)}];}
  const r=room(T.k,T.n,T.c,T.s),got=(T.n-1)*T.s,U=['up','eq','dn'],o=['모두','지금 그대로','없다'],z=r.g>1e-9?1:r.g<-1e-9?-1:0,w=T.n-T.c;
  const f1=`한 번 청소하면 자신의 편익 1만원${got>0?`과 다른 룸메이트가 낸 ${mw(got)}`:''}을 얻고 수고 ${mw(T.c)}을 들인다. ${z>0?'얻는 것이 더 크다.':z<0?'수고가 더 크다.':'두 값이 같다.'}`,
   f2=z>0?'다른 사람이 어떻게 하든 청소하는 것이 자신에게 유리하다.':z<0?'다른 사람이 어떻게 하든 청소하지 않는 것이 자신에게 유리하다.':'청소하든 하지 않든 같으므로 바꿀 이유가 없다.',f3=`한 번 청소하면 모두가 얻는 편익은 ${mw(T.n)}, 수고는 ${mw(T.c)}이다. ${Math.abs(w)<1e-9?'두 값이 같다.':w>0?'편익이 더 크므로 많이 청소할수록 좋다.':'수고가 더 크므로 청소하지 않는 편이 낫다.'} 갹출한 돈은 룸메이트 사이에서 오갈 뿐이다.`;
  return[{n:'청소한 사람의 이득',q:'안 하던 사람이 청소하면 그 사람의 순편익은?',a:z>0?'up':z<0?'dn':'eq',fb:F(U,f1)},{n:'균형에서 청소하는 사람',q:'균형에서 청소하는 사람은?',o,a:z>0?'모두':z<0?'없다':'지금 그대로',fb:F(o,f2)},{n:'모두 청소할 때의 합계',q:'모두 청소하면 아무도 안 할 때보다 합계는?',a:Math.abs(w)<1e-9?'eq':w>0?'up':'dn',fb:F(U,f3)}];},
 quiz:[
  {t:'강의에서 본 균형이다. 계산대 네 곳에 3명씩 서 있고, 한 명을 계산하는 데 2분이 걸린다. 여기에 <b>손님 한 명이 더 와서 1번 줄만 4명</b>이 되었다.',set:{n1:4},
   ask:[{n:'맨 뒤 손님이 옮길 때의 시간',q:'1번 줄 맨 뒤 손님이 2번 줄로 옮기면 시간은?',a:'eq',fb:{dn:'2번 줄은 지금 3명이지만 자신이 옮기면 4명이 된다. 똑같이 8분이 걸린다.',up:'2번 줄에서도 네 번째 손님이 된다. 1번 줄과 같은 8분이다.'}},{n:'균형 여부',q:'지금 상태는?',o:['균형이다','균형이 아니다'],a:'균형이다',fb:{'균형이 아니다':'옮겨서 더 빨리 끝나는 손님이 한 명도 없다. 이것이 균형의 조건이다.'}}],
   why:'1번 줄은 8분, 다른 줄은 6분이 걸리지만 옮겨서 이득을 보는 손님은 없다. 균형은 모두가 똑같은 상태가 아니라 <b>아무도 자신의 선택을 바꿀 이유가 없는 상태</b>이다.',cases:[['1번 줄이 5명이면',{n1:5}]]},
  {t:'저녁이 되어 계산대마다 5명씩 서 있고 모두 10분이 걸린다. 그런데 <b>4번 계산대만 한 명을 1분 만에</b> 계산하게 되었다. 새로운 균형을 예측한다.',from:{n1:5,n2:5,n3:5,n4:5},set:{n1:4,n2:4,n3:4,n4:8,t:1},
   ask:[{n:'4번 줄의 길이',q:'4번 줄의 길이는 다른 줄보다?',o:['짧다','같다','길다'],a:'길다',fb:{'짧다':'빨라진 줄에서 손님이 떠날 이유가 없다.','같다':'길이가 같으면 4번 줄이 더 빨리 끝난다. 그러면 다른 줄의 손님이 4번 줄로 옮긴다.'}},{n:'4번 줄의 시간',q:'4번 줄의 시간은 다른 줄보다?',o:['짧다','같다','길다'],a:'같다',fb:{'짧다':'4번 줄이 더 빨리 끝나는 동안은 손님이 계속 옮겨 온다.','길다':'더 오래 걸리면 4번 줄의 손님이 다른 줄로 돌아간다.'}},{n:'1번 줄의 시간',q:'1번 줄의 시간은 처음보다?',a:'dn',fb:{eq:'1번 계산대의 속도는 그대로이지만 손님 일부가 4번 줄로 떠난다.',up:'손님이 떠나므로 남은 손님은 더 빨리 끝난다.'}}],
   why:'4번 줄은 8명, 다른 줄은 4명이지만 시간은 모두 8분이다. 균형에서 같아지는 것은 줄의 길이가 아니라 <b>걸리는 시간</b>이다. 빨라진 곳은 하나인데 네 줄이 모두 이득을 본다.',cases:[['한 명에 4분이면',{n1:6,n2:6,n3:5,n4:3,t:4}]]},
  {t:'중부1에 6,000대, 중부2에 4,000대가 달리고 있다. 중부1은 80분, 중부2는 60분이 걸린다. <b>교통방송에서 중부1이 막힌다고 한다.</b> 중부2는 차가 늘어도 막히지 않는다. 운전자들이 더는 길을 바꾸지 않을 때의 균형을 예측한다.',from:{view:2,x:6},set:{view:2,x:4},
   ask:[{n:'중부1의 차',q:'중부1의 차는?',o:['모두 떠난다','줄지만 남는다','변화 없음'],a:'줄지만 남는다',fb:{'모두 떠난다':'차가 줄면 중부1도 빨라진다. 두 길의 시간이 같아지면 더 떠날 이유가 없다.','변화 없음':'중부2가 20분 빠르므로 길을 바꾸는 운전자가 있다.'}},{n:'두 길의 통행시간',q:'중부1의 시간은 중부2보다?',o:['짧다','같다','길다'],a:'같다',fb:{'짧다':'중부1이 더 빨라지면 떠났던 차가 돌아온다.','길다':'중부1이 더 오래 걸리는 동안은 차가 계속 떠난다.'}}],
   why:'2,000대가 길을 바꾸면 두 길이 모두 60분이 된다. 방송을 들은 운전자가 모두 중부2로 가면 텅 빈 중부1은 20분이면 갈 수 있다. 그래서 자신의 선택은 <b>다른 운전자가 어떻게 할지에 대한 믿음</b>에 달려 있다.',cases:[['모두 중부2로 가면',{view:2,x:0}]]},
  {t:'중부1에 4,000대, 중부2에 6,000대가 달리고 두 길이 모두 60분인 균형이다. 정부가 <b>중부1의 폭을 두 배로 넓힌다.</b> 중부2는 차가 늘거나 줄어도 60분 그대로이다. 새로운 균형을 예측한다.',from:{view:2},set:{view:2,w:2,x:8},
   ask:[{n:'중부1의 차',q:'중부1의 차는?',a:'up',fb:{eq:'차가 그대로이면 중부1은 40분이 된다. 60분인 중부2에서 옮겨 온다.',dn:'넓어진 길을 떠날 이유가 없다.'}},{n:'중부1의 통행시간',q:'중부1의 통행시간은?',a:'eq',fb:{dn:'넓힌 직후에는 40분이다. 중부2보다 빠른 동안은 차가 계속 옮겨 온다.',up:'중부2보다 오래 걸리면 다시 중부2로 돌아간다.'}}],
   why:'넓힌 직후에는 40분으로 빨라지지만 4,000대가 옮겨 와 다시 60분이 된다. 정책의 효과를 알려면 <b>사람들이 선택을 바꾼 뒤의 균형</b>을 보아야 한다. 다만 중부2도 막히는 길이면(1,000대마다 5분) 두 길이 모두 80분에서 65분으로 빨라진다.',cases:[['넓힌 직후',{view:2,w:2,x:4}]]},
  {t:'다시 두 길이 모두 60분인 균형이다. 경찰이 <b>중부1에 들어가는 차를 4,000대에서 2,000대로 제한한다.</b> 나머지 2,000대는 중부2로 가야 한다. 중부2는 여전히 60분이다.',from:{view:2},set:{view:2,x:2},
   ask:[{n:'중부2로 옮긴 차의 시간',q:'중부2로 옮긴 차의 시간은?',a:'eq',fb:{up:'중부1에서도 60분이 걸렸다. 중부2는 차가 늘어도 60분이다.',dn:'중부2는 60분이 걸리는 길이다. 빨라지는 것은 중부1에 남은 차이다.'}},{n:'전체 평균 시간',q:'전체 평균 시간은?',a:'dn',fb:{eq:'중부1에 남은 2,000대는 60분이 아니라 40분 만에 도착한다.',up:'더 늦어진 차는 한 대도 없다.'}},{n:'제한을 풀었을 때',q:'제한을 풀면?',o:['그대로 유지된다','60분으로 돌아간다'],a:'60분으로 돌아간다',fb:{'그대로 유지된다':'중부1이 20분 빠르므로 중부2의 운전자가 다시 옮겨 온다.'}}],
   why:'늦어진 차는 없고 2,000대가 20분씩 빨라져 평균은 60분에서 56분이 된다. 그래도 균형이 아니므로 저절로 유지되지 않는다. 운전자는 자신 때문에 다른 차가 느려지는 것을 고려하지 않는다. <b>균형이 항상 바람직한 것은 아니다.</b>'},
  {t:'룸메이트 5명이 모두 청소하기로 약속했다. 한 명이 청소할 때마다 5명 모두 1만원만큼 편익을 얻고, 청소한 사람은 3만원만큼 수고를 들인다. 지금은 각자 5만원 − 3만원 = 2만원의 순편익을 얻는다. <b>각자 자신의 순편익만 생각한다면</b> 어떻게 될까?',from:{view:3},set:{view:3,k:0},
   ask:[{n:'혼자 약속을 어긴 사람',q:'혼자 어기면 그 사람의 순편익은?',a:'up',fb:{eq:'수고 3만원이 사라지는데 편익은 1만원만 줄어든다.',dn:'자신이 청소하지 않아도 다른 4명이 청소한 편익 4만원을 얻는다.'}},{n:'균형에서 청소하는 사람',q:'균형에서 청소하는 사람은?',o:['모두','일부','없다'],a:'없다',fb:{'모두':'그만두면 2만원을 더 얻으므로 약속을 지킬 이유가 없다.','일부':'남아서 청소하는 사람도 그만두면 똑같이 2만원을 더 얻는다.'}},{n:'균형에서 각자의 순편익',q:'균형에서 각자의 순편익은 처음보다?',a:'dn',fb:{up:'혼자만 어길 때의 결과이다. 모두 어기면 누구도 편익을 얻지 못한다.',eq:'수고는 사라지지만 5만원의 편익도 함께 사라진다.'}}],
   why:'혼자 그만두면 2만원이 4만원으로 늘어난다. 그런데 모두 그만두면 0원이 된다. 각자에게 가장 좋은 선택이 모여 모두에게 더 나쁜 균형이 되었다. 이것이 <b>무임승차 문제</b>이다.',cases:[['한 명만 어기면',{view:3,k:4}]]},
  {t:'아무도 청소하지 않는 균형이다. 이제 <b>한 번 청소할 때마다 5명이 1만원씩 모아 청소한 사람에게 준다.</b> 청소의 편익 1만원과 수고 3만원은 그대로이다.',from:{view:3,k:0},set:{view:3,k:5,s:1},
   ask:[{n:'혼자 청소한 사람',q:'혼자 청소하면 그 사람의 순편익은?',a:'up',fb:{dn:'받는 돈이 없을 때의 결과이다. 이제 5만원을 받으므로 자신이 낸 1만원을 빼도 4만원이 남는다.',eq:'5,000원씩 모을 때의 결과이다. 1만원씩 모으면 얻는 것이 더 크다.'}},{n:'균형에서 청소하는 사람',q:'균형에서 청소하는 사람은?',o:['모두','일부','없다'],a:'모두',fb:{'일부':'누구든지 청소하면 2만원을 더 얻는다. 남아 있을 이유가 없다.','없다':'청소해서 얻는 편익과 돈이 수고보다 크다.'}},{n:'균형에서 각자의 순편익',q:'균형에서 각자의 순편익은 처음보다?',a:'up',fb:{eq:'돈은 낸 만큼 돌려받지만, 깨끗한 방에서 얻는 편익이 수고보다 크다.',dn:'5만원을 내고 5만원을 받으므로 돈 때문에 손해를 보지 않는다.'}}],
   why:'모두 청소하면 각자 5만원을 내고 5만원을 받는다. 돈은 그대로인데 순편익은 0원에서 2만원이 된다. 갹출은 <b>유인을 바꾸어 균형을 옮긴다.</b> 금액이 너무 적으면 균형은 바뀌지 않는다.',cases:[['2,500원씩 모으면',{view:3,k:0,s:.25}]]}],
 draw(S,twice){const v=S.view,quiz=App.mode==='quiz',hid=hiding(),q0=quiz?{...LESSON.base,...LESSON.quiz[App.q].from}:null,th=document.querySelectorAll('#res thead th');
  $('vw').hidden=quiz;$('sl').className='v'+v;$('zn').textContent=quiz?'':LESSON.note;$('zn').hidden=!$('zn').textContent;
  $('c0').textContent=NAME[v];th[1].textContent=quiz?'처음':'지금';th[2].textContent=quiz?'변화 후':'균형';const hk=arr(S).join()+'/'+Math.max(1,Math.round(S.t)),hs=v===1&&!quiz&&!hid&&LESSON.hist?.key===hk?LESSON.hist:null;$('sec2').hidden=hid||(v===1&&!hs);$('st').hidden=hid;$('mvb').hidden=quiz||hid;$('mv1').hidden=v===2;$('mv1').textContent=v===3?'한 명 바꾸기':'한 명 옮기기';
  $('key').innerHTML=v===1?(LESSON.rush?`<b style="color:${cMV}">주황색</b>은 지금 보이는 줄만 보고 뛰는 손님이다. 오른쪽은 맨 뒤 손님이 걸리는 시간이다.`:hid?'계산대 앞에 손님이 줄을 서 있다. 오른쪽은 맨 뒤 손님이 계산을 마칠 때까지 걸리는 시간이다.':`<b style="color:${cMV}">주황색</b>은 혼자 옮기면 더 빨리 끝나는 손님, 점선은 옮겨 갈 자리이다. 오른쪽은 맨 뒤 손님이 걸리는 시간이다.`):v===2?'오른쪽으로 갈수록 중부1의 차가 많고 중부2의 차가 적다. 두 길을 합하면 언제나 1만 대이다.':'막대는 한 사람의 순편익(만원)이다. 빗자루를 든 사람이 청소한다.';
  const el=$('c1'),W=el.clientWidth,H=el.clientHeight,f=parseFloat(getComputedStyle(document.documentElement).fontSize)*(W>620?1.1:1);
  const pawn=(x,y,h,c,k='')=>k==='ghost'?`<g fill="#fff" stroke="${c}" stroke-width="1.6" stroke-dasharray="3 3"><rect x="${x-h*.2}" y="${y-h*.6}" width="${h*.4}" height="${h*.6}" rx="${h*.15}"/><circle cx="${x}" cy="${y-h*.8}" r="${h*.17}"/></g>`:`<g fill="${c}"><rect x="${x-h*.2}" y="${y-h*.6}" width="${h*.4}" height="${h*.6}" rx="${h*.15}"/><circle cx="${x}" cy="${y-h*.8}" r="${h*.17}"/></g>`;
  const tx=(x,y,t,c,a='middle',b=1,z=1)=>`<text x="${x}" y="${y}" font-size="${f*z}" text-anchor="${a}" style="fill:${c}${b?';font-weight:700':''}">${t}</text>`,svg=(s,l)=>el.innerHTML=`<svg role="img" aria-label="${esc(l)}" width="${W}" height="${H}">${s}</svg>`;
  const say=h=>{if($('st').dataset.h!==h){$('st').dataset.h=h;$('st').innerHTML=h;}};let done=true;$('mvR').hidden=v!==1||quiz||hid;
  if(v===1){const raw=[S.n1,S.n2,S.n3,S.n4],n=arr(S),t=Math.max(1,Math.round(S.t)),q=queue(n,t),e=quiz?null:settle(n,t),end=quiz?null:queue(e.n,t);done=q.eq;
   /* 옮기는 중이면 떠나는 손님과 도착할 자리를 잇는다 */
   let mvg=null;const tr=quiz?[arr(q0),arr({...q0,...LESSON.quiz[App.q].set})]:LESSON.tr;
   if(tr&&raw.some(z=>Math.abs(z-Math.round(z))>1e-6)){const i=tr[0].findIndex((z,k)=>z!==tr[1][k]),u=(raw[i]-tr[0][i])/(tr[1][i]-tr[0][i]);if(u>0&&u<1&&raw.every((z,k)=>Math.abs(tr[0][k]+(tr[1][k]-tr[0][k])*u-z)<1e-6))mvg={A:tr[0],B:tr[1],u};}
   const RU=!quiz&&!hid?LESSON.rush:null;
   if(App.mode==='own'&&q.eq&&!RU)$('mvR').hidden=true;$('mvR').textContent=RU?'멈추기':q.eq?'손님 흩어 놓기':'우르르 몰리기';
   if(W&&H){const cw=f*4.6,lab=f*(W<430?7.4:9.6),rh=Math.min(H/4,f*10),top=(H-rh*4)/2,mx=Math.max(8,...n,RU?RU.mx:0)+1,pw=(W-cw-lab-f*.8)/mx,ph=Math.min(rh*.74,pw*2),px=p=>cw+f*.6+(p+.5)*pw,by=i=>top+rh*(i+1)-rh*.13;let s='';
    for(let i=0;i<4;i++){const y=top+rh*i,u=TT(t)[i],w=q.lanes[i]&&!hid&&!mvg,base=RU?0:mvg?Math.min(mvg.A[i],mvg.B[i]):n[i];
     if(i)s+=`<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="var(--grid)"/>`;
     s+=`<rect x="0" y="${y+rh*.14}" width="${cw}" height="${rh*.72}" rx="5" fill="${i===3&&t!==2?cB:DK}"/><text x="${cw/2}" y="${y+rh*.5-f*.15}" font-size="${f}" text-anchor="middle" style="fill:#fff;stroke:none;font-weight:700">${L4[i]}</text><text x="${cw/2}" y="${y+rh*.5+f*1.05}" font-size="${f*.9}" text-anchor="middle" style="fill:#fff;stroke:none">한 명 ${u}분</text>`;
     for(let p=0;p<base;p++)s+=pawn(px(p),by(i),ph,w&&q.want[i][p]?cMV:cA);
     if(!hid&&!mvg&&!RU&&q.mv&&q.join[i]===Math.min(...q.join))s+=pawn(px(n[i]),by(i),ph,cMV,'ghost');
     const yy=y+rh*.5,sm=W<430,x=W-2;
     if(RU){const k=RU.R[RU.k],c=k.from[i].length-k.go.filter(m=>m.i===i&&RU.u>NOTE+m.d).length+k.go.filter(m=>m.j===i&&RU.u>NOTE+m.d+m.s).length;s+=tx(x,yy+f*.35,`${c}명, ${c*u}분`,c===Math.max(...k.m)&&RU.u>NOTE+k.run?cMV:DK,'end');}
     else if(!mvg)s+=n[i]?tx(x,yy-(hid?-f*.35:f*.2),sm?`${n[i]}명, ${q.time[i]}분`:`${n[i]}명 × ${u}분 = ${q.time[i]}분`,DK,'end')+(hid?'':tx(x,yy+f*1.1,`옮기면 ${q.alt[i]}분`,q.time[i]>q.alt[i]?cMV:'#52666d','end',q.time[i]>q.alt[i],.95)):tx(x,yy+f*.35,'0명','#52666d','end');}
    if(mvg){const out=[],into=[];mvg.A.forEach((a,i)=>{for(let p=mvg.B[i];p<a;p++)out.push([px(p),by(i)]);for(let p=a;p<mvg.B[i];p++)into.push([px(p),by(i)]);});for(let j=0;j<Math.max(out.length,into.length);j++){const a=out[j]||[W-lab,into[j][1]],b=into[j]||[W-lab,out[j][1]];s+=pawn(a[0]+(b[0]-a[0])*mvg.u,a[1]+(b[1]-a[1])*mvg.u,ph,cMV);}}
    if(RU)s+=crowd(RU,px,by,ph,W-lab-ph*.3,f);
    svg(s,`계산대 네 곳의 줄. ${n.map((z,i)=>`${L4[i]} ${z}명 ${q.time[i]}분`).join(', ')}`);}
   say(RU?RU.msg():q.eq?`<b>균형:</b> ${hs?`모두 ${hs.mv}번 옮겨 다닌 끝에 아무도 옮길 이유가 없어졌다. 한 명씩 차례로 옮겼다면 ${hs.one}번이면 된다.`:'옮겨서 더 빨리 끝나는 손님이 한 명도 없다.'}`:`<b style="color:${cMV}">균형이 아님:</b> 손님 ${q.mv}명은 혼자 옮기면 더 빨리 끝난다.`);
   if(hs){$('c2h').textContent='몰려다니는 동안 줄마다 걸리는 시간의 차이';const N=Math.max(3,hs.all),m=Math.max(...hs.hi),st=[2,4,5,10,20].find(z=>m/z<=4)||20,h=Plot('c2',{x:[0,N],y:[0,Math.ceil(m/st)*st],xt:1,yt:st,lw:2.8,right:16,top:22,yl:'시간(분)',xl:'몰려다닌 횟수'});
    if(h){const a=hs.hi.map((z,i)=>[i,z]),b=hs.lo.map((z,i)=>[i,z]);h.area([...a,...[...b].reverse()],cMV,.14).line(a,cMV,2.6).line(b,cA,2.6);a.forEach(p=>h.dot(...p,cMV,4));b.forEach(p=>h.dot(...p,cA,4));h.done(`가장 오래 걸리는 줄 ${hs.hi.join(', ')}분, 가장 빨리 끝나는 줄 ${hs.lo.join(', ')}분`);}
    const c2=`<b style="color:${cMV}">가장 오래 걸리는 줄</b>과 <b style="color:${cA}">가장 빨리 끝나는 줄</b>이다.${hs.mv?` 지금까지 ${hs.mv}번 옮겼고 ${hs.bad?`그중 ${hs.bad}번은 옮겨도 빨라지지 않은 헛걸음이다`:'헛걸음은 없었다'}.`:''}`;if($('c2n').dataset.h!==c2){$('c2n').dataset.h=c2;$('c2n').innerHTML=c2;}}
   const a=quiz?{n:arr(q0),q:queue(arr(q0),q0.t)}:{n,q},b=quiz?{n,q}:{n:e.n,q:end},cell=(z,i)=>`${z.n[i]}명, ${z.q.time[i]}분`;
   rows([...L4.map((z,i)=>[z+' 줄',cell(a,i),cell(b,i),df(a.q.time[i],b.q.time[i],'분')]),['가장 늦게 끝나는 시간(분)',a.q.max,b.q.max,df(a.q.max,b.q.max)],['옮길 이유가 있는 손님(명)',a.q.mv,b.q.mv,df(a.q.mv,b.q.mv)]]);
   const sp=n.some(z=>z)?Math.max(...q.time.filter((_,i)=>n[i]))-Math.min(...q.time.filter((_,i)=>n[i])):0;
   read([q.eq?(sp?`<b>시간이 달라도 균형:</b> 줄 사이에 ${sp}분의 차이가 있지만, 옮기면 자신이 한 명을 더하므로 이득이 없다.`:'<b>같은 시간:</b> 손님이 있는 줄은 걸리는 시간이 모두 같다.'):`<b>균형으로 가는 길:</b> 이득이 가장 큰 손님부터 ${e?.c||0}명이 차례로 옮기면 ${e?e.n.join('·'):''}명이 된다.`,t!==2?`<b>길이와 시간:</b> 4번 계산대는 한 명에 ${t}분이므로 줄의 길이만 보고 고르면 안 된다.`:null]);
   $('calc').innerHTML=`<p>걸리는 시간 = 사람 수 × 한 명을 계산하는 시간</p>`+L4.map((z,i)=>{if(!n[i])return `<p>${z} 줄: 손님이 없다.</p>`;const j=q.join.findIndex((x,k)=>k!==i&&x===q.alt[i]);return `<p>${z} 줄: ${n[i]} × ${TT(t)[i]} = ${q.time[i]}분, ${L4[j]} 줄로 옮기면 (${n[j]} + 1) × ${TT(t)[j]} = ${q.alt[i]}분${q.time[i]>q.alt[i]?' → 옮긴다':''}</p>`;}).join('');}
  else if(v===2){$('c2n').dataset.h='';const {x,w,be}=S,r=road(x,w,be),st=Math.abs(r.t1-r.t2)<.05,y1=w<.999?240:120,g=Plot('c1',{x:[0,10],y:[0,y1],xt:1,xt2:2,yt:y1/6,lw:2.8,right:16,yl:'통행시간(분)',xl:'중부1의 차(천 대)'});done=r.dir==='옮기지 않는다';
   if(g){const box=[],F=g.fs,cs=getComputedStyle(document.body),pen=document.createElement('canvas').getContext('2d'),wd=s=>{pen.font=`700 ${F}px ${cs.fontFamily}`;return pen.measureText(s).width+(parseFloat(cs.letterSpacing)||0)*s.length+F*.3;};
    const lineHit=(X,Y,W0)=>[r.f,r.g].some(fn=>[0,.25,.5,.75,1].some(e=>{const q=(X-W0/2+e*W0-g.L)/(g.W-g.L-g.R)*10;return q>=0&&q<=10&&Math.abs(g.Y(fn(q))-Y)<F*.72;}));
    /* 이름표: 곡선, 점, 다른 이름표와 겹치지 않는 첫 자리에 적는다 */
    const tag=(s,c,X,Y,cand)=>{const W0=wd(s);let bst=null;for(const [dx,dy] of cand){const cx=X+dx*F+Math.sign(dx)*W0/2,cy=Y+dy*F,l=cx-W0/2<g.L+2||cx+W0/2>g.W-2||cy<g.T||cy>g.H-g.B-F*.5,b=box.filter(k=>Math.abs(k[0]-cx)<(k[2]+W0)/2&&Math.abs(k[1]-cy)<(k[3]+F*1.15)/2).length,sc=(l?100:0)+b*20+(lineHit(cx,cy,W0)?3:0);if(!bst||sc<bst[0])bst=[sc,cx,cy];if(!sc)break;}g.raw(`<text x="${bst[1]}" y="${bst[2]+F*.35}" font-size="${F}" text-anchor="middle" style="fill:${c};font-weight:700">${s}</text>`);box.push([bst[1],bst[2],W0,F*1.15]);};
    const near=[[.7,1.25],[.7,-1.25],[-.7,-1.25],[-.7,1.25],[.9,2.3],[-.9,2.3],[.9,-2.3],[-.9,-2.3],[.9,0],[-.9,0],[.9,3.4],[-.9,3.4],[.9,-3.4],[-.9,-3.4],[2.2,1.25],[-2.2,1.25],[2.2,-1.25],[-2.2,-1.25],[2.6,0],[-2.6,0],[.9,4.6],[-.9,4.6],[.9,-4.6],[-.9,-4.6],[4,0],[-4,0]];
    if(!hid)g.line([[r.xo,0],[r.xo,y1]],cOP,1.6,'stroke-dasharray="5 4"');
    g.line([[x,0],[x,Math.max(r.t1,r.t2)]],'#52666d',1.4,'stroke-dasharray="3 3"').line([[0,r.f(0)],[10,r.f(10)]],cA,3).line([[0,r.g(0)],[10,r.g(10)]],cB,3);
    const P=[[x,r.t1],[x,r.t2]];if(!hid)P.push([r.xe,r.te]);for(const p of P)box.push([g.X(p[0]),g.Y(p[1]),F*.9,F*.9]);
    tag('중부1',cA,g.X(.05),g.Y(r.f(.05)),[[.3,1.2],[.3,-1.6],[2,1.4],[2,-2]]);tag('중부2',cB,g.X(.05),g.Y(r.g(.05)),[[.3,-1.1],[.3,1.2],[2.2,-1.1],[2.2,1.3]]);
    if(!hid&&Math.abs(r.xe-x)>.02){g.dot(r.xe,r.te,cEQ,6,true);tag('균형 '+mi(r.te),cEQ,g.X(r.xe),g.Y(r.te),near);}
    if(st){g.dot(x,r.t1,hid?DK:cEQ,6.5);tag((hid?'두 길 모두 ':'균형 ')+mi(r.t1),hid?DK:cEQ,g.X(x),g.Y(r.t1),near);}
    else{g.dot(x,r.t1,cA,5.5).dot(x,r.t2,cB,5.5);tag(mi(r.t1),cA,g.X(x),g.Y(r.t1),near);tag(mi(r.t2),cB,g.X(x),g.Y(r.t2),near);}
    if(!hid)tag('평균 최소 '+car(r.xo),cOP,g.X(r.xo),w<.999?g.Y(y1):g.Y(0),w<.999?[[.35,.9],[.35,2.2],[.35,3.5]]:[[.35,-.8],[-.35,-.8],[.35,-2],[-.35,-2],[.35,-3.3],[-.35,-3.3]]);
    g.done(`중부1 ${car(x)} ${mi(r.t1)}, 중부2 ${car(10-x)} ${mi(r.t2)}`);}
   say(done?'<b>균형:</b> 길을 바꾸어 빨라지는 운전자가 없다.':`<b style="color:${cMV}">균형이 아님:</b> 중부${r.t1>r.t2?1:2}의 운전자가 길을 바꾸면 ${mi(Math.abs(r.t1-r.t2))} 빨라진다.`);
   if(!hid){$('c2h').textContent='한 대당 평균 통행시간';const h=Plot('c2',{x:[0,10],y:[40,y1],xt:2,yt:y1/2-20,lw:2.8,right:16,top:22,yl:'평균(분)',xl:'중부1의 차(천 대)'});
    if(h)h.line([[r.xo,40],[r.xo,y1]],cOP,1.4,'stroke-dasharray="5 4"').fn(r.av,0,10,'#40545b',2.6).dot(r.xe,r.ae,cEQ,5,true).dot(x,r.a,DK,5).done(`평균 통행시간. 현재 ${mi(r.a)}, 균형 ${mi(r.ae)}, 가장 짧을 때 ${mi(r.ao)}`);
    $('c2n').innerHTML=`<b style="color:${cOP}">가장 짧은 평균</b>은 중부1에 ${car(r.xo)}가 갈 때의 ${mi(r.ao)}이고, <b style="color:${cEQ}">균형</b>에서는 ${mi(r.ae)}이다.`;}
   const z=quiz?road(q0.x,q0.w,q0.be):r,A=quiz?[q0.x,z.t1,z.t2,z.a]:[x,r.t1,r.t2,r.a],B=quiz?[x,r.t1,r.t2,r.a]:[r.xe,r.te,r.te,r.ae],R=(n,a,b)=>[n,nf(a,1),nf(b,1),delta(a,b,1)],C=(n,a,b)=>[n,nf(a*1000),nf(b*1000),delta(a*1000,b*1000,0)];
   rows([C(`<b style="color:${cA}">중부1의 차(대)</b>`,A[0],B[0]),C(`<b style="color:${cB}">중부2의 차(대)</b>`,10-A[0],10-B[0]),R('중부1의 통행시간(분)',A[1],B[1]),R('중부2의 통행시간(분)',A[2],B[2]),R('<b>평균 통행시간(분)</b>',A[3],B[3])]);
   read([done?'<b>같은 시간:</b> 빠른 길에는 차가 몰리므로 균형에서는 두 길의 통행시간이 같다.':`<b>조정의 방향:</b> ${r.t1>r.t2?'중부1의 차가 줄고 중부2의 차가 늘어난다':'중부2의 차가 줄고 중부1의 차가 늘어난다'}.`,`<b>평균이 가장 짧은 배분:</b> 균형에서는 이보다 중부1에 ${car(r.xe-r.xo)}가 더 몰린다. 운전자가 다른 차에 주는 지체를 고려하지 않기 때문이다.`,be?null:'<b>막히지 않는 길:</b> 중부2의 통행시간이 일정하므로 균형의 통행시간도 언제나 60분이다.']);
   $('calc').innerHTML=`<p>중부1: 20 + 10 × ${zz(x)} ÷ ${zz(w)} = ${mi(r.t1)}</p><p>중부2: 60${be?` + ${zz(be)} × ${zz(10-x)}`:''} = ${mi(r.t2)}</p><p>균형: 두 통행시간이 같은 중부1의 차 ${car(r.xe)}, ${mi(r.te)}</p><p>평균: (${zz(x)} × ${zz(r.t1)} + ${zz(10-x)} × ${zz(r.t2)}) ÷ 10 = ${mi(r.a)}</p>`;}
  else{$('c2n').dataset.h='';const n=Math.max(1,Math.round(S.n)),k=Math.min(n,Math.round(S.k)),c=S.c,s0=S.s,r=room(k,n,c,s0);done=!r.mv;
   if(W&&H){const vals=[0];for(let j=0;j<=n;j++){if(j)vals.push(r.pay(j));if(j<n)vals.push(r.out(j));}
    const hi=Math.max(1,...vals),lo=Math.min(-1,...vals),ih=Math.min(f*6.6,H*.27),T0=f*2.6,B0=H-ih-f*4,cw=W/n,Y=z=>B0-(z-lo)/(hi-lo)*(B0-T0),bw=Math.min(cw*.5,f*4.4);let s=tx(2,f*.95,'순편익(만원)','#52666d','start',0,.95);
    s+=`<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="#52666d" stroke-width="1.3"/>`;
    for(let i=0;i<n;i++){const cl=i<k,z=cl?r.y:r.o,X=cw*(i+.5),ch=!hid&&(cl?r.want==='quit':r.want==='join'),col=cl?cEQ:cNO,yb=H-f*1.7,h=Math.min(ih,cw*1.7);
     s+=`<rect x="${X-bw/2}" y="${Math.min(Y(0),Y(z))}" width="${bw}" height="${Math.max(1.5,Math.abs(Y(z)-Y(0)))}" rx="2" fill="${col}" fill-opacity="${cl?.85:.6}"/>`+tx(X,z<0?Y(z)+f*1.15:Y(z)-f*.45,zz(z),DK,'middle',1,cw<f*3.6?.82:1);
     s+=pawn(X,yb,h,ch?cMV:cl?cEQ:cNO);if(cl)s+=`<path d="M${X+h*.3} ${yb-h*.78}V${yb-h*.2}" stroke="#7d5600" stroke-width="${Math.max(2,h*.045)}"/><path d="M${X+h*.22} ${yb}L${X+h*.26} ${yb-h*.24}H${X+h*.34}L${X+h*.38} ${yb}Z" fill="#b98a1e"/>`;
     s+=tx(X,H-f*.35,cw<f*3.9?(cl?'함':'안 함'):cl?'청소함':'안 함',ch?cMV:cl?cEQ:'#52666d','middle',1,.95);}
    svg(s,`룸메이트 ${n}명 중 ${k}명이 청소한다. 청소하는 사람의 순편익 ${k?mw(r.y):'없음'}, 청소하지 않는 사람 ${k<n?mw(r.o):'없음'}`);}
   say(Math.abs(r.g)<1e-9?'<b>균형:</b> 청소하든 하지 않든 순편익이 같아 바꿀 이유가 없다.':done?`<b>균형:</b> ${k?'청소를 그만두면':'혼자 청소하면'} 순편익이 ${mw(Math.abs(r.g))} 줄어든다.`:`<b style="color:${cMV}">균형이 아님:</b> ${r.want==='quit'?'청소하는 사람이 그만두면':'청소하지 않는 사람이 청소하면'} 순편익이 ${mw(Math.abs(r.g))} 늘어난다.`);
   if(!hid){const a=n*(n-c),M=Math.max(2,Math.abs(a)),st=[1,2,5,10,20,40].find(z=>M/z<=3)||40,y0=a<0?-Math.ceil(M/st)*st:0,y1=a<0?st:Math.ceil(M/st)*st;$('c2h').textContent='룸메이트 모두의 순편익 합계';
    const h=Plot('c2',{x:[0,n],y:[y0,y1],xt:1,yt:st,lw:2.8,right:16,top:22,yl:'합계(만원)',xl:'청소하는 사람(명)'});if(h){h.line([[0,0],[n,0]],'#52666d',1.2).line([[0,0],[n,a]],'#40545b',2.6);for(let j=0;j<=n;j++)h.dot(j,r.tot(j),'#8b9aa0',3.5);h.dot(r.ke,r.tot(r.ke),cEQ,6,true).dot(k,r.tot(k),DK,5).done(`청소하는 사람 수에 따른 순편익 합계. 현재 ${mw(r.tot(k))}`);}
    const d=n-c;$('c2n').innerHTML=Math.abs(d)<1e-9?'한 번 청소할 때의 편익과 수고가 같아 합계가 변하지 않는다.':d>0?`합계는 모두 청소할 때 ${mw(a)}으로 가장 크다. ${Math.abs(r.g)<1e-9?'':r.g>0?'균형도 이와 같다.':'그러나 균형에서는 아무도 청소하지 않는다.'}`:`수고가 모두의 편익보다 커서 합계는 아무도 청소하지 않을 때 가장 크다. ${r.g<0?'균형도 이와 같다.':''}`;}
   const m0=quiz?q0:{k,n,c,s:s0},m1=quiz?{k,n,c,s:s0}:{k:r.ke,n,c,s:s0},a=room(m0.k,m0.n,m0.c,m0.s),b=room(m1.k,m1.n,m1.c,m1.s),yn=[a.k>0,b.k>0],on=[a.k<m0.n,b.k<m1.n],Q=(t,p,A,B)=>[t,p[0]?zz(A):'–',p[1]?zz(B):'–',p[0]&&p[1]?df(A,B):''];
   rows([['청소하는 사람(명)',a.k,b.k,df(a.k,b.k)],Q(`<b style="color:${cEQ}">청소하는 사람(만원)</b>`,yn,a.y,b.y),Q('청소하지 않는 사람(만원)',on,a.o,b.o),['<b>모두의 순편익 합계(만원)</b>',zz(a.tot(a.k)),zz(b.tot(b.k)),df(a.tot(a.k),b.tot(b.k))]]);
   read([r.g<-1e-9&&n-c>1e-9?'<b>무임승차:</b> 모두 청소하면 더 좋지만, 각자에게는 청소하지 않는 것이 유리하다.':r.g<-1e-9?`<b>무임승차 문제가 아닌 경우:</b> 청소하지 않는 것이 ${n>1?'모두에게도':'자신에게'} 가장 좋다.`:r.g>1e-9&&s0>0&&c>1+1e-9?'<b>유인의 변화:</b> 갹출한 돈이 청소한 사람에게 돌아가 청소하는 것이 자신에게도 유리하다.':r.g>1e-9?'<b>스스로 청소하는 경우:</b> 수고가 자신의 편익보다 작아 누가 시키지 않아도 청소한다.':null,s0>0?`<b>돈의 이동:</b> 갹출한 돈은 룸메이트 사이에서 오가므로 합계를 바꾸지 않는다.`:null]);
   const got=n*s0;$('calc').innerHTML=(k?`<p>청소하는 사람: 편익 ${zz(k)} − 수고 ${zz(c)}${s0?` + 받는 돈 ${zz(got)} − 내는 돈 ${zz(k*s0)}`:''} = ${zz(r.y)}만원</p>`:'')+(k<n?`<p>청소하지 않는 사람: 편익 ${zz(k)}${s0?` − 내는 돈 ${zz(k*s0)}`:''} = ${zz(r.o)}만원</p>`:'')+`<p>한 명이 청소할 때 자신의 이득: 1 − ${zz(c)}${s0?` + ${zz(s0)} × ${n-1}`:''} = ${zz(r.g)}만원</p><p>모두의 합계: ${zz(k)} × (${n} − ${zz(c)}) = ${zz(r.tot(k))}만원</p>`;}
  $('mv1').disabled=$('mvA').disabled=done||!!LESSON.rush;
  /* 안내문이 나타나 그래프의 자리가 달라졌으면 한 번 더 그린다 */
  if(!twice&&(el.clientHeight!==H||el.clientWidth!==W))LESSON.draw(S,true);
 },
 click(b){if(b.id==='mvR'){LESSON.stir();return;}if(b.id!=='mv1'&&b.id!=='mvA')return;LESSON.note='';const all=b.id==='mvA',v=S.view;
  if(v===1){const n=arr(S),e=all?settle(n,S.t):{n:hop(n,S.t)||n,c:1};LESSON.tr=[n,e.n];goTo({...S,...put(e.n)},Math.min(1500,500+150*e.c));}
  else if(v===2)goTo({...S,x:road(S.x,S.w,S.be).xe},900);
  else{const r=room(S.k,S.n,S.c,S.s);goTo({...S,k:all?r.ke:r.k+Math.sign(r.ke-r.k)},all?800:0);}}
};
/* 뛰는 손님: 몸을 기울이고 다리를 움직인다. 눈은 가는 쪽을 본다 */
function crowd(RU,px,by,h,xmax,f){const k=RU.R[RU.k],u=RU.u,go=new Map(k.go.map(m=>[m.z,m])),stand=[],run=[],ease=z=>z<.5?2*z*z:1-(2-2*z)**2/2;
 const fig=(x,y,c,{lean=0,step=0,look=0,mk='',gasp=0}={})=>{const l=step?Math.sin(step)*h*.16:0;return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${lean.toFixed(1)})">${step?`<path d="M${-h*.07} ${-h*.16}L${-h*.07-l} 0M${h*.07} ${-h*.16}L${h*.07+l} 0" stroke="${c}" stroke-width="${h*.09}" stroke-linecap="round"/>`:''}<g fill="${c}" stroke="#fff" stroke-width="1.4" paint-order="stroke" transform="translate(0 ${step?-h*.1:0})"><rect x="${-h*.2}" y="${-h*.6}" width="${h*.4}" height="${h*(step?.52:.6)}" rx="${h*.15}"/><circle cy="${-h*.8}" r="${h*.17}"/><g fill="#fff" stroke="none"><circle cx="${look*h*.05-h*.055}" cy="${-h*.83}" r="${h*.032}"/><circle cx="${look*h*.05+h*.055}" cy="${-h*.83}" r="${h*.032}"/>${gasp?`<ellipse cx="${look*h*.05}" cy="${-h*.72}" rx="${h*.035}" ry="${h*.045}"/>`:''}</g></g></g>${mk?`<text x="${x+h*.24}" y="${y-h*.86}" font-size="${Math.max(f,h*.3)}" text-anchor="middle" style="fill:${cMV};font-weight:700">${mk}</text>`:''}`;};
 k.from.forEach((l,i)=>{let np=0;l.forEach((z,p)=>{const m=go.get(z),x0=px(p),y0=by(i);
  if(!m){const a=ease(Math.max(0,Math.min(1,(u-NOTE-200)/500))),x=x0+(px(np)-x0)*a;np++;stand.push(fig(x,y0,cA,{look:Math.sin(u/260+z*2)}));return;}
  const e=(u-NOTE-m.d)/m.s,x1=px(m.np),y1=by(m.j);
  if(e<=0)run.push(fig(x0,y0-Math.abs(Math.sin(u/95+z))*h*.13,cMV,{mk:'!',look:Math.sin(u/70+z)}));
  else if(e<1){const a=ease(e),cx=Math.min(xmax,Math.max(x0,x1)+(xmax-Math.max(x0,x1))*(.25+.75*m.cx)),cy=by(Math.floor(m.cy)),b=1-a,w=Math.sin(e*Math.PI),X=Math.min(xmax,b*b*x0+2*a*b*cx+a*a*x1+Math.sin(u/110+z*3)*h*.16*w),Y=b*b*y0+2*a*b*cy+a*a*y1,dir=2*b*(cx-x0)+2*a*(x1-cx)>0?1:-1;run.push(fig(X,Y,cMV,{lean:dir*13+Math.sin(u/60+z)*5,step:u/48+z,look:dir,gasp:1}));}
  else run.push(fig(x1,y1,m.bad?cMV:cA,{mk:m.bad&&u>NOTE+k.run-150?'?!':'',gasp:m.bad,look:Math.sin(u/170+z)}));});});
 return stand.join('')+run.join('');}
/* 우르르 몰리기, 멈추기, 손님 흩어 놓기 */
LESSON.stir=function(){this.note='';if(this.rush){const r=this.rush,k=r.R[r.k];this.halt();if(r.u>=NOTE)r.close();render();return;}
 cancelAnimationFrame(anim);const n=arr(S),t=S.t=Math.round(S.t);
 if(queue(n,t).eq){let N=n.reduce((a,b)=>a+b,0)||12,m=[1,4,2,5];for(let i=0;i<300;i++){const c=[0,0,0,0];for(let j=0;j<N;j++)c[pick([0,1,2,3])]++;if(Math.max(...c)<=8&&queue(c,t).mv>=(i<200?Math.min(4,N/3):1)){m=c;break;}}this.hist=null;this.tr=[n,m];goTo({...S,...put(m)},700);return;}
 const R=rush(n,t),q=queue(n,t),H=this.hist={key:n.join()+'/'+t,all:R.length,hi:[q.max],lo:[Math.min(...q.time)],mv:0,bad:0,one:settle(n,t).c};
 const self=this,ru={R,k:0,u:0,mx:Math.max(...R.flatMap(r=>r.m)),
  close(){const r=R[ru.k];if(r.shut)return;r.shut=1;const e=queue(r.m,t);Object.assign(S,put(r.m));H.key=r.m.join()+'/'+t;H.hi.push(e.max);H.lo.push(Math.min(...e.time));H.mv+=r.go.length;H.bad+=r.go.filter(m=>m.bad).length;},
  msg(){const r=R[ru.k],J=[...new Set(r.go.map(m=>m.j))],c=r.go.length,bad=r.go.filter(m=>m.bad).length,where=J.length===1?`${L4[J[0]]} 줄`:'더 짧아 보이는 줄';
   if(ru.u>=NOTE+r.run)return bad?`<b style="color:${cMV}">헛걸음!</b> ${J.length===1?`${where}이 ${r.m[J[0]]}명이 되었다. `:''}옮긴 ${c}명 중 ${bad}명은 더 빨라지지 않았다.`:`옮긴 ${c}명이 모두 더 빨라졌다.`;
   return ru.k===0?`<b>${c}명이 ${where}을 보고 ${c>1?'한꺼번에 ':''}뛰기 시작한다.</b>`:ru.k<3?`<b>이번에는 ${c}명이 ${where}로 몰린다.</b>`:`<b>눈치를 보던 ${c}명이 ${where}로 옮긴다.</b>`;}};
 if(calm.matches){R.forEach((_,i)=>{ru.k=i;ru.close();});render();return;}
 this.rush=ru;let t0=performance.now();
 const step=now=>{if(self.rush!==ru)return;ru.u=Math.max(0,now-t0);const r=R[ru.k];if(ru.u>=NOTE+r.run)ru.close();if(ru.u>=NOTE+r.run+REST){if(ru.k===R.length-1){self.rush=null;render();return;}ru.k++;t0=now;ru.u=0;}render();if(self.rush===ru)anim=requestAnimationFrame(step);};
 anim=requestAnimationFrame(step);};
document.addEventListener('click',e=>{const b=e.target.closest('main button');if(b&&b.id!=='mvR')LESSON.halt();},true);
Object.assign(window.labTest,{queue,settle,hop,road,room,stampede,rush});
