/* 보기 1: 강의안의 하숙방 네 곳. 한 달 등교시간 5·10·15·20시간, 임대료 54·46·40·37만원. 시간당 기회비용은 w(만원)이다.
     a는 모든 방의 임대료 변화, b는 외곽 방만의 임대료 변화이다. 편익은 같으므로 총비용이 가장 작은 방이 최적이다.
   보기 2: 강의안의 디즈니 월드 티켓 총비용(달러). 처음 4일은 네 파크를 좋아하는 순서대로 가고, 5일째부터 같은 순서로 다시 간다.
     첫 파크의 편익은 v, 다음 파크로 갈수록 g씩 작다. 다시 갈 때마다 편익은 직전 방문의 r%가 된다. F는 며칠을 머물든 같은 항공료이다. v, g, r, F는 가정이다. */
const RM=['매우 인근','인근','외곽','매우 외곽'],HR=[5,10,15,20],RT=[54,46,40,37],TC=[0,259.86,443.49,615.13,769.61,849.23,892.28,913.49,939.40,958.47,979.05];
const cNOW='#0a6e70',cREF='#8b9aa0',cUP='#a5480f',cDN='#0a6e70',cMB='#1f619c',cMC='#a5480f';
const mw=v=>nf(v,Math.abs(v-Math.round(v))>.04?1:0)+'만원',us=v=>nf(v,2).replace(/\.00$/,'')+'달러',sgn=(v,d)=>(v>1e-9?'+':'')+nf(v,d),least=c=>{const m=Math.min(...c);return c.map((x,i)=>x-m<1e-6?i:-1).filter(i=>i>=0);};
function rooms(w,a,b){const time=HR.map(h=>h*w),rent=RT.map((r,i)=>r+a+(i===2?b:0)),c=time.map((t,i)=>t+rent[i]),mc=[1,2,3].map(i=>c[i]-c[i-1]),best=least(c);return{time,rent,c,mc,best,min:Math.min(...c)};}
const bestName=x=>x.best.length>1?'둘 이상 같다':RM[x.best[0]];
function trip(v,g,r,F){const mb=[0],net=[0],tb=[0];for(let n=1;n<=10;n++){const k=Math.floor((n-1)/4),i=(n-1)%4;mb[n]=(v-g*i)*(r/100)**k;tb[n]=tb[n-1]+mb[n];net[n]=tb[n]-TC[n]-F;}
  const mc=TC.map((t,n)=>n?t-TC[n-1]:0),gain=mb.map((x,n)=>x-mc[n]),top=Math.max(...net);return{mb,tb,net,mc,gain,F,n:net.findIndex(x=>top-x<1e-6),top};}
const T1=o=>rooms(o.w,o.a,o.b),T2=o=>trip(o.v,o.g,o.r,o.F),day=n=>n?n+'일':'가지 않는다';
const LESSON={
 base:{view:1,w:1,a:0,b:0,v:420,g:50,r:20,F:0},first:v=>v===1?{w:1.4,b:-2}:{r:10,F:200},
 sliders:[{view:1,k:'w',t:'시간당 기회비용',h:'등교하는 1시간을 다른 데 쓰면 얻을 수 있는 가치이다.',u:'만원',c:cUP,min:0,max:2,step:.1,dg:1,lo:'0',hi:'2'},
  {view:1,k:'a',t:'모든 방의 임대료 변화',h:'네 곳의 임대료가 똑같이 변한다.',u:'만원',c:cMB,min:-10,max:10,step:5,lo:'−10',hi:'+10'},
  {view:1,k:'b',t:'외곽 방의 임대료 변화',h:'‘외곽’ 한 곳의 임대료만 변한다.',u:'만원',c:cMB,min:-5,max:5,step:1,lo:'−5',hi:'+5'},
  {view:2,k:'v',t:'가장 좋아하는 파크의 편익',h:'첫날 하루의 편익이다.',u:'달러',c:cMB,min:200,max:500,step:20,lo:'200',hi:'500'},
  {view:2,k:'g',t:'선호 순서에 따른 편익의 차이',h:'다음 파크로 갈 때마다 줄어드는 편익이다.',u:'달러',c:cMB,min:0,max:60,step:10,lo:'0',hi:'60'},
  {view:2,k:'r',t:'다시 갈 때 남는 편익',h:'같은 파크의 직전 방문과 비교한 비율이다.',u:'%',c:cMB,min:0,max:50,step:5,lo:'0',hi:'50'},
  {view:2,k:'F',t:'항공료',h:'며칠을 머물든 똑같이 든다.',u:'달러',c:cUP,min:0,max:1000,step:100,lo:'0',hi:'1,000'}],
 events:[['1만원 (강의)',{view:1,w:1,a:0,b:0}],['1만 5천원 (강의)',{view:1,w:1.5,a:0,b:0}],['5천원',{view:1,w:.5,a:0,b:0}],['0원',{view:1,w:0,a:0,b:0}],['1만 2천원',{view:1,w:1.2,a:0,b:0}],['모든 임대료 5만원 상승',{view:1,w:1,a:5,b:0}],['외곽만 3만원 상승',{view:1,w:1,a:0,b:3}],['임금과 외곽 임대료가 함께 변함',{view:1,w:1.5,a:0,b:-4}],
  ['처음 조건',{view:2,v:420,g:50,r:20,F:0}],['다시 가면 편익이 없음',{view:2,v:420,g:50,r:0,F:0}],['다시 가면 10%',{view:2,v:420,g:50,r:10,F:0}],['다시 가면 15%',{view:2,v:420,g:50,r:15,F:0}],['다시 가면 25%',{view:2,v:420,g:50,r:25,F:0}],['항공료 500달러',{view:2,v:420,g:50,r:20,F:500}],['항공료 800달러',{view:2,v:420,g:50,r:20,F:800}],['파크를 덜 좋아함',{view:2,v:260,g:50,r:20,F:0}]],
 get free(){return '<h2 style="margin:12px 0 0">사례 고르기</h2><div class="evs">'+this.events.map((e,i)=>e[1].view===S.view?`<button data-ev="${i}">${e[0]}</button>`:'').join('')+'</div>';},
 cond(T,v){const p=x=>(x>0?'+':'−')+Math.abs(x)+'만원';return v===1?`시간당 기회비용 ${mw(T.w)}${T.a?`, 모든 임대료 ${p(T.a)}`:''}${T.b?`, 외곽 임대료 ${p(T.b)}`:''}`:`다시 가면 ${T.r}%, 첫 파크 ${T.v}·차이 ${T.g}·항공료 ${nf(T.F)}달러`;},
 ownText:v=>v===1?'강의의 조건(1만원)과 비교한다.':'처음 조건과 비교한다.',
 own(T,v){const F=(o,f)=>Object.fromEntries(o.map(k=>[k,f])),U=['up','eq','dn'];
  if(v===1){const b=T1(T),o=[...RM,'둘 이상 같다'],dr=b.rent[3]-b.rent[2],m=b.mc[2],
    f1=`총비용은 가까운 방부터 ${b.c.map(c=>nf(c,1).replace('.0','')).join(', ')}만원이다.`,f2=`시간의 비용 ${sgn(5*T.w,1).replace('.0','')}만원, 임대료 ${sgn(dr,0)}만원이다.`,f3=`강의에서 55만원, 지금 ${mw(b.min)}이다.`;
   return[{n:'최적의 방',q:'최적의 방은?',o,a:bestName(b),fb:F(o,f1)},{n:'외곽 → 매우 외곽',q:'외곽 → 매우 외곽: 총비용은?',a:mark(0,m,2),fb:F(U,f2)},{n:'가장 적은 총비용',q:'가장 적은 총비용은 강의보다?',a:mark(55,b.min,2),fb:F(U,f3)}];}
  const b=T2(T),z=T2(LESSON.base),o=['가지 않는다','8일보다 짧다','8일','8일보다 길다'],a=!b.n?o[0]:b.n<8?o[1]:b.n===8?o[2]:o[3];
  const f1=!b.n?'며칠을 머물러도 총편익이 총비용보다 작다.':`순편익은 ${b.n}일에서 가장 크다.${b.n>4&&b.gain[5]<0?' 5일째의 손해보다 뒤의 이득이 크다.':''}`,f2=`편익 ${us(b.mb[5])}, 한계비용 ${us(b.mc[5])}이다.`,f3=!b.n?'가지 않으면 0이다(처음 조건 716.60달러).':`처음 조건 716.60달러, 지금 ${us(b.top)}이다.`;
  return[{n:'최적의 여행일수',q:'최적의 여행일수는?',o,a,fb:F(o,f1)},{n:'5일째의 순편익',q:'5일째 하루를 더하면 순편익은?',a:mark(0,b.gain[5],2),fb:F(U,f2)},{n:'가장 큰 순편익',q:'가장 큰 순편익은 처음 조건보다?',a:mark(z.top,b.top,2),fb:F(U,f3)}];},
 quiz:[
  {t:'강의에서 본 하숙방 네 곳이다. 시간당 기회비용이 1만원일 때 최적은 총비용이 55만원인 ‘외곽’이었다. 아르바이트 임금이 올라 <b>시간당 기회비용이 1만 5천원</b>이 되었다.',set:{w:1.5},
   ask:[{n:'최적의 방',q:'최적의 방은?',o:RM,a:'인근',fb:{'매우 인근':'총비용이 61.5만원이다. 한 달에 5시간을 아끼려고 임대료 8만원을 더 내는 셈이다.','외곽':'총비용이 62.5만원으로 늘어난다. 등교시간이 길수록 비용이 더 많이 늘어난다.','매우 외곽':'등교시간 20시간의 비용만 30만원이다. 총비용이 67만원으로 가장 크다.'}},{n:'인근 → 외곽',q:'인근 → 외곽: 총비용은?',a:'up',fb:{eq:'시간의 비용은 7만 5천원 늘고 임대료는 6만원 줄어든다.',dn:'기회비용이 1만원일 때의 결과이다. 이제 5시간의 비용이 7만 5천원이다.'}}],
   why:'5시간의 비용이 7만 5천원으로 커져, 임대료를 6만원 아끼려고 외곽으로 옮길 이유가 없다. 총가치로 비교해도 ‘인근’이 61만원으로 가장 적다. 두 방법의 답은 같다.'},
  {t:'이번에는 반대이다. 방학이 되어 <b>시간당 기회비용이 5천원</b>으로 내려갔다. 기회비용이 1만원일 때의 최적은 ‘외곽’이었다.',set:{w:.5},
   ask:[{n:'최적의 방',q:'최적의 방은?',o:RM,a:'매우 외곽',fb:{'매우 인근':'총비용이 56.5만원으로 가장 크다. 시간이 싸지면 가까운 방의 장점이 줄어든다.','인근':'총비용이 51만원이다. 더 멀리 옮기면 비용이 계속 줄어든다.','외곽':'총비용이 47.5만원이다. 한 칸 더 옮기면 5천원이 더 줄어든다.'}},{n:'외곽 → 매우 외곽',q:'외곽 → 매우 외곽: 총비용은?',a:'dn',fb:{up:'기회비용이 1만원일 때의 결과이다. 이제 5시간의 비용은 2만 5천원이다.',eq:'시간의 비용은 2만 5천원 늘고 임대료는 3만원 줄어든다.'}}],
   why:'마지막 한 칸을 옮겨도 총비용이 5천원 줄어들어 ‘매우 외곽’이 최적이다. 기회비용이 6천원보다 낮으면 가장 먼 방이, 1만 6천원보다 높으면 가장 가까운 방이 최적이 된다.'},
  {t:'시간당 기회비용은 다시 1만원이다. <b>네 곳의 임대료가 모두 5만원씩 올랐다.</b>',set:{a:5},
   ask:[{n:'최적의 방',q:'최적의 방은?',o:RM,a:'외곽',fb:{'매우 인근':'가까운 방의 임대료도 똑같이 5만원 올랐다.','인근':'외곽으로 옮기면 여전히 총비용이 1만원 줄어든다.','매우 외곽':'옮기면 여전히 2만원이 더 든다.'}},{n:'외곽 → 매우 외곽',q:'외곽 → 매우 외곽: 한계비용은?',a:'eq',fb:{up:'두 방의 임대료가 똑같이 올라 차이는 3만원 그대로이다.',dn:'두 방의 임대료 차이는 변하지 않았다.'}},{n:'가장 적은 총비용',q:'가장 적은 총비용은?',a:'up',fb:{eq:'최적의 방은 그대로이지만 그 방의 임대료가 올랐다.',dn:'어느 방을 골라도 5만원을 더 내야 한다.'}}],
   why:'총비용은 60만원으로 늘지만 최적은 그대로이다. 무엇을 골라도 똑같이 드는 비용은 한계비용을 바꾸지 않으므로 선택도 바꾸지 않는다.'},
  {t:'시간당 기회비용은 1만원이다. 이번에는 <b>‘외곽’ 방의 임대료만 3만원 올라</b> 43만원이 되었다. 나머지 세 곳은 그대로이다.',set:{b:3},
   ask:[{n:'최적의 방',q:'최적의 방은?',o:RM,a:'인근',fb:{'매우 인근':'총비용이 59만원이다. 인근으로 옮기면 3만원이 줄어든다.','외곽':'총비용이 55만원에서 58만원으로 올라 가장 적은 곳이 아니다.','매우 외곽':'총비용이 57만원이다. ‘인근’의 56만원보다 많다.'}},{n:'외곽 → 매우 외곽',q:'외곽 → 매우 외곽: 총비용은?',a:'dn',fb:{up:'처음 조건의 결과이다. 이제 임대료를 6만원 아낀다.',eq:'시간의 비용은 5만원 늘고 임대료는 6만원 줄어든다.'}}],
   why:'마지막 한 칸의 한계비용이 −1만원이지만 ‘매우 외곽’은 최적이 아니다. 그 앞에서 늘어난 2만원을 되돌리지 못하기 때문이다. 줄었다가 늘고 다시 줄어드는 경우에는 총비용까지 비교해야 한다.'},
  {t:'디즈니 월드의 파크 네 곳을 좋아하는 순서대로 하루씩 가고, 5일째부터 같은 순서로 다시 간다. 다시 가면 편익이 없다고 보아 4일이 최적이었는데, <b>다시 가도 20%의 편익이 남는다</b>고 바꾸어 본다.',from:{view:2,r:0},set:{view:2,r:20},
   ask:[{n:'최적의 여행일수',q:'최적의 여행일수는?',o:['4일 그대로','8일','10일'],a:'8일',fb:{'4일 그대로':'5일째의 편익은 84달러로 한계비용 79.62달러보다 크다.','10일':'평균비용은 가장 낮지만 9일째부터 편익이 한계비용보다 작다.'}},{n:'9일째의 순편익',q:'9일째 하루를 더하면 순편익은?',a:'dn',fb:{up:'세 번째 가는 파크의 편익은 16.8달러, 한계비용은 19.07달러이다.',eq:'한계비용이 편익보다 2.27달러 크다.'}},{n:'하루 평균 비용',q:'하루 평균 비용은 8일보다 9일이?',o:['높다','같다','낮다'],a:'낮다',fb:{'높다':'117.43달러에서 106.50달러로 낮아진다.','같다':'9일째의 19.07달러는 그때까지의 평균보다 작다.'}}],
   why:'네 파크를 두 번씩 가는 8일이 최적이다. 평균비용은 계속 낮아지지만, 며칠을 머물지는 하루를 더할 때의 편익과 비용으로 정한다.'},
  {t:'다시 갈 때의 편익이 처음의 20%일 때 최적은 8일이었다. 이 비율이 <b>15%로 낮아졌다.</b> 5일째에 드는 한계비용은 79.62달러이다.',from:{view:2},set:{view:2,r:15},
   ask:[{n:'5일째의 순편익',q:'5일째 하루를 더하면 순편익은?',a:'dn',fb:{up:'5일째의 편익은 420달러의 15%인 63달러이다.',eq:'편익 63달러가 한계비용 79.62달러보다 작다.'}},{n:'최적의 여행일수',q:'최적의 여행일수는?',o:['4일','8일 그대로','10일'],a:'8일 그대로',fb:{'4일':'5일째의 손해 16.62달러에서 멈추었다. 6~8일째의 이득은 모두 53.83달러이다.','10일':'9일째의 편익은 9.45달러로 한계비용 19.07달러보다 작다.'}}],
   why:'5일째 하루는 손해이지만 6일째부터 티켓 값이 크게 싸져 8일이 여전히 최적이다. 처음 손해가 나는 곳에서 멈추면 4일을 고르게 된다. 한계비용이 들쭉날쭉하면 총가치로 확인해야 한다.'},
  {t:'다시 갈 때의 편익은 20%이고 최적은 8일이다. 지금까지 빼놓았던 <b>항공료 500달러</b>를 비용에 넣는다. 항공료는 며칠을 머물든 똑같이 든다.',from:{view:2},set:{view:2,F:500},cases:[['항공료 800달러',{F:800}],['항공료 500달러',{F:500}]],
   ask:[{n:'최적의 여행일수',q:'최적의 여행일수는?',o:['짧아진다','8일 그대로','길어진다'],a:'8일 그대로',fb:{'짧아진다':'하루를 줄여도 항공료는 줄지 않는다.','길어진다':'오래 머물러도 항공료는 돌려받지 못한다. 9일째의 편익이 한계비용보다 작은 것은 그대로이다.'}},{n:'가장 큰 순편익',q:'가장 큰 순편익은?',a:'dn',fb:{up:'비용이 늘었으므로 순편익은 늘지 않는다.',eq:'일수는 같아도 항공료만큼 비용이 늘어난다.'}}],
   why:'항공료는 하루를 더할 때의 비용이 아니므로 일수를 바꾸지 않는다. 순편익만 716.60달러에서 216.60달러로 줄어든다. 그러나 800달러이면 순편익이 음(−)이 되어 가지 않는 것이 최적이다. 아래 단추로 확인한다.'}],
 draw(S){const v=S.view,quiz=App.mode==='quiz',q0=quiz?{...LESSON.base,...LESSON.quiz[App.q].from}:{...LESSON.base,view:v},th=document.querySelectorAll('#res thead th'),nm=quiz?'처음':v===1?'강의':'처음 조건';
  $('vw').hidden=quiz;th[1].textContent=nm;th[2].textContent=quiz?'변화 후':'지금';$('mnt').hidden=v!==2;
  const b=(v===1?T1:T2)(S),a=(v===1?T1:T2)(q0),moved=(v===1?['w','a','b']:['v','g','r','F']).some(k=>Math.abs(S[k]-q0[k])>1e-9);
  const tick=(g,x,t,on)=>g.raw(`<text class="tick" x="${g.X(x)}" y="${g.H-g.B+g.fs*1.25}" font-size="${g.fs*.93}" text-anchor="middle"${on?` style="fill:${cNOW};font-weight:700"`:''}>${t}</text>`),lab=(g,x,y,t,c,dy,z=1)=>g.raw(`<text x="${g.X(x)}" y="${g.Y(y)+dy*g.fs}" font-size="${g.fs*z}" text-anchor="middle" style="fill:${c};font-weight:700">${t}</text>`);
  const cell=(g,x0,x1,lo,hi,c,o)=>g.area([[x0,lo],[x1,lo],[x1,hi],[x0,hi]],c,o),R=(n,x,y,d)=>[n,nf(x,d),nf(y,d),delta(x,y,d)],txt=(n,x,y)=>[`<b>${n}</b>`,x,y,x===y?'<span class="eq">변화 없음</span>':'<b>바뀜</b>'];
  if(v===1){
   $('h1').textContent='총가치 분석: 방마다의 총비용';$('k1').innerHTML=`<b style="color:${cNOW}">초록색</b>은 지금의 총비용이다.${moved?` 회색 점선은 ${quiz?'처음':'강의의'} 조건이다.`:''} 세로축은 0에서 시작하지 않는다.`;
   $('h2').textContent='한계분석: 한 칸 더 멀리 옮길 때';$('k2').innerHTML=`<b style="color:${cDN}">초록색</b>은 총비용이 줄어드는 이동, <b style="color:${cUP}">주황색</b>은 늘어나는 이동이다.`;
   const al=[...b.c,...(moved?a.c:[])],y0=5*Math.floor((Math.min(...al)-4)/5),y1=5*Math.ceil((Math.max(...al)+3)/5),g=Plot('c1',{x:[0,4],y:[y0,y1],xt:1,yt:y1-y0>30?10:5,lw:2.4,yl:'총비용(만원)',xl:'',xf:()=>''});
   if(g){if(moved)g.line(a.c.map((c,i)=>[i+.5,c]),cREF,2,'stroke-dasharray="6 5"');g.line(b.c.map((c,i)=>[i+.5,c]),cNOW,2.8);
    b.c.forEach((c,i)=>{const on=b.best.includes(i);if(moved)g.dot(i+.5,a.c[i],cREF,3.5);g.dot(i+.5,c,cNOW,on?7:4.5);lab(g,i+.5,c,nf(c,1).replace('.0',''),on?cNOW:'#40545b',-.75);if(on)lab(g,i+.5,c,'최적',cNOW,1.55);tick(g,i+.5,RM[i],on);});g.done(`총비용 ${RM.map((n,i)=>n+' '+mw(b.c[i])).join(', ')}`);}
   const yb=Math.max(...b.mc.map(Math.abs))>6.5?16:8,h=Plot('c2',{x:[0,4],y:[-yb,yb],xt:1,yt:yb/2,lw:2.4,yl:'한계비용(만원)',xl:'',xf:()=>''});
   if(h){b.mc.forEach((m,i)=>{const c=m>1e-6?cUP:cDN;cell(h,i+.75,i+1.25,Math.min(0,m),Math.max(0,m),c,.75);lab(h,i+1,m,Math.abs(m)<1e-6?'0':sgn(m,1).replace('.0',''),Math.abs(m)<1e-6?'#40545b':c,m>0||Math.abs(m)<1e-6?-.4:1.15);tick(h,i+1,['인근으로','외곽으로','매우 외곽으로'][i]);});h.line([[0,0],[4,0]],'#52666d',1.5);h.done(`한계비용 ${b.mc.map(m=>sgn(m,1)).join(', ')}만원`);}
   $('st').innerHTML=b.best.length>1?`${b.best.map(i=>`‘${RM[i]}’`).join(', ')}의 총비용이 <b>${mw(b.min)}</b>으로 같다. 어느 곳을 골라도 된다.`:`최적의 방은 <b>‘${RM[b.best[0]]}’</b>이고 총비용은 <b>${mw(b.min)}</b>이다.`;
   rows([txt('최적의 방',bestName(a),bestName(b)),R('가장 적은 총비용(만원)',a.min,b.min,1),R('인근 → 외곽(만원)',a.mc[1],b.mc[1],1),R('외곽 → 매우 외곽(만원)',a.mc[2],b.mc[2],1)]);
   const s=b.mc.map(m=>m>1e-6?1:m<-1e-6?-1:0),trap=s.some((x,i)=>x>0&&s.slice(i+1).some(y=>y<0));
   read([b.best.length>1?'<b>한계비용이 0:</b> 옮겨도 총비용이 같으면 어느 방을 골라도 최적이다.':`<b>두 방법의 답:</b> ‘${RM[b.best[0]]}’${b.best[0]===0?'에서 멀어지면 총비용이 늘어난다':b.best[0]===3?'까지 옮길 때마다 총비용이 줄어든다':'까지는 옮길수록 줄고, 더 가면 늘어난다'}.`,trap?'<b>주의:</b> 한계비용의 부호가 늘었다가 다시 줄어드는 쪽으로 바뀐다. 처음 멈춘 곳이 최적인지 총비용으로 확인해야 한다.':null,Math.abs(S.a)>.05?`<b>똑같이 변한 임대료:</b> 한계비용을 바꾸지 않으므로 선택에 영향을 주지 않는다.`:null].map(x=>trap&&x&&x.startsWith('<b>두 방법')?null:x));
   $('calc').innerHTML=RM.map((n,i)=>`<p>${n}: ${HR[i]} × ${nf(S.w,1)} + ${nf(b.rent[i],0)} = ${nf(b.c[i],1)}만원</p>`).join('')+`<p>한계비용 = 늘어난 등교시간의 비용 ${nf(5*S.w,1)} + 임대료의 변화(${[1,2,3].map(i=>sgn(b.rent[i]-b.rent[i-1],0)).join(', ')})</p>`;return;}
  $('h1').textContent='총가치 분석: 일수에 따른 순편익';$('k1').innerHTML=`<b style="color:${cNOW}">초록색</b>은 총편익에서 티켓 비용과 항공료를 뺀 값이다.${moved?' 회색 점선은 처음 조건이다.':''}`;
  $('h2').textContent='한계분석: 하루를 더 머물 때';$('k2').innerHTML=`<b style="color:${cMB}">파란 선</b>은 한계편익, <b style="color:${cMC}">주황 선</b>은 한계비용, 회색 점은 하루 평균 비용이다. 숫자는 그날의 순편익이다.`;
  const al=[...b.net,...(moved?a.net:[])],sp=Math.max(...al)-Math.min(...al),u=sp>1300?500:200,y0=u*Math.floor(Math.min(...al)/u),y1=u*Math.ceil((Math.max(...al)+sp*.14)/u),g=Plot('c1',{x:[0,11],y:[y0,y1],xt:1,yt:u,lw:y0<-999?4.4:y1>999?3.9:3.3,yl:'순편익(달러)',xl:'여행일수',xf:()=>''});
  if(g){const kx=g.X(1)-g.X(0),wide=Math.max(...b.net.map(c=>nf(c).length))*g.fs*.66+4<kx;g.line([[0,0],[11,0]],'#52666d',1.4);if(moved)g.line(a.net.map((c,i)=>[i+.5,c]),cREF,2,'stroke-dasharray="6 5"');g.line(b.net.map((c,i)=>[i+.5,c]),cNOW,2.8);
   b.net.forEach((c,i)=>{const on=i===b.n;g.dot(i+.5,c,cNOW,on?7:4);if(on||wide)lab(g,i+.5,c,nf(c),on?cNOW:'#40545b',-.8);tick(g,i+.5,i,on);});lab(g,b.n+.5,b.net[b.n],'최적',cNOW,1.6);g.done(`최적의 여행일수 ${day(b.n)}, 순편익 ${us(b.top)}`);}
  const top=Math.max(S.v,TC[1]),h=Plot('c2',{x:[0,11],y:[0,100*Math.ceil((top+45)/100)],xt:1,yt:100,lw:3.3,yl:'달러',xl:'몇 번째 날',xf:()=>''});
  if(h){const kx=h.X(1)-h.X(0);for(let n=1;n<=10;n++){const m=b.mb[n],c=b.mc[n],w=b.gain[n];cell(h,n,n+1,0,m,cMB,.13);cell(h,n,n+1,Math.min(m,c),Math.max(m,c),w>=0?cDN:cUP,.38);}
   h.line(TC.slice(1).map((t,i)=>[i+1.5,t/(i+1)]),cREF,1.6,'stroke-dasharray="3 4"');for(let n=1;n<=10;n++)h.dot(n+.5,TC[n]/n,cREF,2.6);
   for(let n=1;n<=10;n++){const m=b.mb[n],c=b.mc[n],w=b.gain[n];h.line([[n+.05,m],[n+.95,m]],cMB,3.4).line([[n+.05,c],[n+.95,c]],cMC,3.4);
    const t=nf(w,Math.abs(w)<9.95&&kx>h.fs*2.4?1:0),hi=Math.max(m,c),av=TC[n]/n,ya=h.Y(av),yy=h.Y(hi)-h.fs*.5,over=ya<yy+h.fs*.3&&ya>yy-h.fs*1.1;lab(h,n+.5,over?av:hi,t,w>=0?cDN:cUP,over?-.55:-.5,kx<h.fs*2.4?.84:1);
    tick(h,n+.5,n,n<=b.n);}
   h.done(`5일째 한계편익 ${us(b.mb[5])}, 한계비용 ${us(b.mc[5])}`);}
  $('mnt').innerHTML=`1~4일째는 네 파크를 좋아하는 순서대로 처음 가고, 5~8일째는 두 번째, 9·10일째는 세 번째 간다.`;
  $('st').innerHTML=b.n?`최적의 여행일수는 <b>${b.n}일</b>이고 순편익은 <b>${us(b.top)}</b>이다.`:'며칠을 머물러도 순편익이 음(−)이므로 <b>가지 않는 것</b>이 최적이다.';
  const bn=b.n,an=a.n;rows([txt('최적의 여행일수',an?an+'일':'안 간다',bn?bn+'일':'안 간다'),R('총편익(달러)',a.tb[an],b.tb[bn],2),R('총비용(달러)',TC[an]+(an?a.F:0),TC[bn]+(bn?b.F:0),2),R('<b>순편익(달러)</b>',a.top,b.top,2),R('5일째의 순편익(달러)',a.gain[5],b.gain[5],2)]);
  const last=b.gain.map((x,i)=>i&&x>0?i:0).reduce((p,c)=>Math.max(p,c),0),neg=bn?b.gain.findIndex((x,i)=>i&&i<=bn&&x<0):-1;
  read([neg>0?`<b>건너뛰어야 보이는 최적:</b> ${neg}일째는 ${us(-b.gain[neg])} 손해이지만 그 뒤의 이득이 더 크다. 손해가 나는 첫날에 멈추면 최적을 놓친다.`:bn?`<b>두 방법의 답:</b> ${bn}일째까지는 하루를 더할 때마다 순편익이 늘어난다.${bn<10?` ${bn+1}일째는 한계비용이 더 크다.`:''}`:null,!bn&&S.F>.5&&Math.max(...b.net.slice(1))+S.F>0?`<b>항공료의 역할:</b> 떠난다면 ${1+b.net.slice(1).indexOf(Math.max(...b.net.slice(1)))}일이 가장 좋지만, 그때의 순편익도 ${us(Math.max(...b.net.slice(1)))}이다.`:S.F>.5&&bn?'<b>항공료의 역할:</b> 순편익을 줄이지만 최적의 일수는 바꾸지 않는다.':null,bn&&bn<10?`<b>평균비용:</b> 10일까지 계속 낮아지지만 최적은 ${bn}일이다.`:null].slice(0,3));
  const cum=b.mb.slice(1).map(x=>nf(x,1).replace('.0',''));
  $('calc').innerHTML=`<p>날마다의 한계편익: ${cum.join(', ')}</p><p>날마다의 한계비용: ${b.mc.slice(1).map(x=>nf(x,2)).join(', ')}</p><p>${bn?`${bn}일의 순편익 = 총편익 ${nf(b.tb[bn],2)} − 티켓 ${nf(TC[bn],2)}${S.F?` − 항공료 ${nf(S.F)}`:''} = ${us(b.top)}`:`머물 때의 가장 큰 순편익 = ${us(Math.max(...b.net.slice(1)))}, 가지 않으면 0`}</p>`;
 },
 click(){}
};
Object.assign(window.labTest,{rooms,trip});
