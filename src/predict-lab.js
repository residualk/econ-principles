/* 예측–확인 공통 모듈: 그래프, 조건 입력, 세 가지 활동, 예측 기록. 경제모형은 각 주제의 LESSON이 제공한다. */
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* 단조 3차 보간(PCHIP). 양 끝의 기울기는 끝 구간의 평균 기울기를 쓴다. */
function pchip(xs,ys){const n=xs.length,h=[],d=[],m=[];
  for(let i=0;i<n-1;i++){h[i]=xs[i+1]-xs[i];d[i]=(ys[i+1]-ys[i])/h[i];}
  m[0]=d[0];m[n-1]=d[n-2];
  for(let i=1;i<n-1;i++)if(d[i-1]*d[i]<=0)m[i]=0;else{const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i]);}
  return x=>{if(x<=xs[0])return ys[0]+m[0]*(x-xs[0]);if(x>=xs[n-1])return ys[n-1]+m[n-1]*(x-xs[n-1]);
    let i=0;while(x>xs[i+1])i++;const t=(x-xs[i])/h[i],t2=t*t,t3=t2*t;
    return (2*t3-3*t2+1)*ys[i]+(t3-2*t2+t)*h[i]*m[i]+(-2*t3+3*t2)*ys[i+1]+(t3-t2)*h[i]*m[i+1];};}
function bisect(f,a,b){let fa=f(a);for(let i=0;i<60;i++){const c=(a+b)/2,fc=f(c);if((fc>0)===(fa>0)){a=c;fa=fc;}else b=c;}return(a+b)/2;}
const nf=(v,d=0)=>(Math.abs(v)<.5*10**-d?0:v).toLocaleString('ko-KR',{minimumFractionDigits:d,maximumFractionDigits:d}).replace('-','−');
/* 모형 안의 금액 1은 천원이다. won: 문장용 금액(7만 2천 원), man: 그래프·표용 만원 단위(7.2), pw: 가격(10원 단위 반올림) */
const man=v=>{const w=Math.round(v)/10;return nf(w,w%1?1:0);};
const won=v=>{const w=Math.round(Math.abs(v)),m=Math.floor(w/10),r=w%10;return (v<0&&w?'−':'')+(m?nf(m)+'만 ':'')+(r?r+'천 ':'')+(w?'원':'0원');};
const wp=v=>Math.round(v*100)*10,pw=v=>nf(wp(v))+'원';
let gid=0;
function Plot(id,o){
  const el=$(id),W=el.clientWidth,H=el.clientHeight,fs=parseFloat(getComputedStyle(document.documentElement).fontSize)*(W>620?1.1:1),T=o.top??fs*2.1,L=fs*(o.lw??2.9),B=fs*2.9,R=o.right!=null?o.right*fs/13:fs*1.2;
  if(!W||!H)return null;
  const [x0,x1]=o.x,[y0,y1]=o.y,X=v=>L+(v-x0)/(x1-x0)*(W-L-R),Y=v=>H-B-(v-y0)/(y1-y0)*(H-B-T),cid='g'+(++gid),k=fs/14;
  let s=`<defs><clipPath id="${cid}"><rect x="${L}" y="${T-2}" width="${W-L-R}" height="${H-B-T+2}"/></clipPath></defs>`,top='';
  const xt=(W<430&&o.xt2)||o.xt,pts=p=>p.map((a,i)=>(i?'L':'M')+X(a[0]).toFixed(1)+' '+Y(a[1]).toFixed(1)).join('');
  for(let v=x0;v<=x1+1e-9;v+=xt)s+=`<line x1="${X(v)}" x2="${X(v)}" y1="${T}" y2="${H-B}" stroke="var(--grid)"/><text class="tick" x="${X(v)}" y="${H-B+fs*1.2}" font-size="${fs*.93}" text-anchor="middle">${(o.xf||nf)(v)}</text>`;
  for(let v=y0;v<=y1+1e-9;v+=o.yt)s+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--grid)"/><text class="tick" x="${L-6}" y="${Y(v)+fs*.33}" font-size="${fs*.93}" text-anchor="end">${(o.yf||nf)(v)}</text>`;
  s+=`<path d="M${L} ${T-3}V${H-B}H${W-R}" fill="none" stroke="#52666d" stroke-width="1.3"/><text class="ax" x="2" y="${fs*.95}" font-size="${fs*.95}">${o.yl}</text><text class="ax" x="${W-R}" y="${H-3}" font-size="${fs*.95}" text-anchor="end">${o.xl}</text>`;
  const sub=t=>String(t).replace(/_(\w+|\*)/g,(m,a)=>`<tspan dy="${fs*.28}" font-size="${fs*.75}">${a}</tspan><tspan dy="${-fs*.28}">\u200b</tspan>`);
  const g={X,Y,W,H,L,R,T,B,fs,
    line(p,c,w=2.4,x=''){s+=`<path clip-path="url(#${cid})" d="${pts(p)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;return g},
    fn(f,a,b,c,w,x,n=90){const p=[];for(let i=0;i<=n;i++){const u=a+(b-a)*i/n;p.push([u,f(u)]);}return g.line(p,c,w,x)},
    area(p,c,op=.16){s+=`<path clip-path="url(#${cid})" d="${pts(p)}Z" fill="${c}" fill-opacity="${op}"/>`;return g},
    drop(x,y,c='#8b9aa0'){s+=`<path d="M${L} ${Y(y)}H${X(x)}V${H-B}" fill="none" stroke="${c}" stroke-width="1.2" stroke-dasharray="3 3"/>`;return g},
    dot(x,y,c,r=5,h=false){top+=`<circle cx="${X(x)}" cy="${Y(y)}" r="${r}" fill="${h?'#fff':c}" stroke="${h?c:'#fff'}" stroke-width="1.6"/>`;return g},
    text(x,y,t,c,a='start',dx=0,dy=0,cl='',z=1){top+=`<text class="${cl}" x="${X(x)+dx*k}" y="${Y(y)+dy*k}" font-size="${fs*z}" text-anchor="${a}" style="${c?'fill:'+c:''}">${sub(t)}</text>`;return g},
    raw(t){top+=t;return g},
    span(xa,xb,y,c,t,below){const a=X(Math.min(xa,xb)),b=X(Math.max(xa,xb)),yy=Y(y),q=below?1:-1;if(b-a<3)return g;top+=`<path d="M${a} ${yy+q*4}v${q*5}H${b}v${-q*5}" fill="none" stroke="${c}" stroke-width="1.6"/><text x="${(a+b)/2}" y="${yy+q*(below?fs*1.75:fs*1.05)}" font-size="${fs}" text-anchor="middle" style="fill:${c};font-weight:700">${t}</text>`;return g},
    arrow(xa,ya,xb,yb,c){const a=X(xa),b=Y(ya),e=X(xb),f=Y(yb),l=Math.hypot(e-a,f-b);if(l<13)return g;const u=(e-a)/l,v=(f-b)/l,z=8;top+=`<path d="M${a} ${b}L${e-u*z} ${f-v*z}" stroke="${c}" stroke-width="2.4"/><path d="M${e} ${f}L${e-u*z-v*z*.6} ${f-v*z+u*z*.6}L${e-u*z+v*z*.6} ${f-v*z-u*z*.6}Z" fill="${c}"/>`;return g},
    done(label){el.innerHTML=`<svg role="img" aria-label="${esc(label)}" width="${W}" height="${H}">${s}${top}</svg>`}};
  return g;}

/* S: 그래프에 보이는 상태, T: '내 조건으로 예측'에서 정해 둔 조건(확인 전에는 그래프에 나타나지 않는다) */
let S={},T={},anim=0,log=[];
const App={mode:'quiz',q:0,picks:{},checked:false,done:new Set()};
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const hiding=()=>App.mode!=='free'&&!App.checked;
const sliders=()=>LESSON.sliders.filter(c=>(c.view==null||c.view===S.view)&&(!c.only||c.only===App.mode));
const plain=o=>{const r={};for(const k in o)r[k]=o[k];return r;};
function goTo(t,ms=800){cancelAnimationFrame(anim);t=plain(t);const ks=Object.keys(t).filter(k=>typeof t[k]==='number'&&k!=='view');
  for(const k in t)if(typeof t[k]==='string')S[k]=t[k];
  if(t.view!=null&&t.view!==S.view){S.view=t.view;buildControls();}
  if(calm.matches||!ms){Object.assign(S,t);render();return;}
  const from={...S},t0=performance.now();
  const step=n=>{const u=Math.min(1,Math.max(0,(n-t0)/ms)),e=1-(1-u)**3;for(const k of ks)S[k]=from[k]+(t[k]-from[k])*e;if(u===1)Object.assign(S,t);render();if(u<1)anim=requestAnimationFrame(step);};
  anim=requestAnimationFrame(step);}
const mark=(a,b,dg)=>{const r=v=>+v.toFixed(dg),d=r(b)-r(a);return Math.abs(d)<1e-9?'eq':d>0?'up':'dn';};
const delta=(a,b,dg,u='')=>{const m=mark(a,b,dg);return m==='eq'?'<span class="eq">변화 없음</span>':`<span class="${m}">${m==='up'?'▲':'▼'} ${nf(Math.abs(+b.toFixed(dg)-+a.toFixed(dg)),dg)}${u}</span>`;};
const OPT={p:{up:'▲ 상승',eq:'변화 없음',dn:'▼ 하락'},q:{up:'▲ 증가',eq:'변화 없음',dn:'▼ 감소'}};
const label=(a,o)=>o==='?'?'알 수 없음':OPT[a.k||'q'][o]||o;

function buildControls(){$('sl').innerHTML=sliders().map(c=>`<div class="sl" style="--k:${c.c}"><div class="top"><label for="r-${c.k}">${c.t}</label><input type="number" id="n-${c.k}" min="${c.min}" max="${c.max}" step="${c.step}" aria-label="${c.t} 직접 입력(${c.u})"></div><input type="range" id="r-${c.k}" min="${c.min}" max="${c.max}" step="${c.step}" ${c.h?`aria-describedby="h-${c.k}"`:''}><small><span>${c.lo}</span><span>${c.u}, ${nf(c.step,c.sd??(c.step%1?1:0))}씩</span><span>${c.hi}</span></small>${c.h?`<p class="hp" id="h-${c.k}">${c.h}</p>`:''}</div>`).join('');
  for(const c of sliders()){const set=v=>{v=Math.max(c.min,Math.min(c.max,Math.round((v-c.min)/c.step)*c.step+c.min));v=+(v/(c.m||1)).toFixed(4);cancelAnimationFrame(anim);
      if(App.mode==='own'){T[c.k]=v;if(App.checked||anyMoved())again(false);LESSON.snap?.(T,c.k);drawP();render();}
      else{S[c.k]=v;LESSON.snap?.(S,c.k);render();}};
    $('r-'+c.k).addEventListener('input',e=>set(+e.target.value));
    $('n-'+c.k).addEventListener('change',e=>{if(e.target.value===''||!Number.isFinite(+e.target.value))renderControls(true);else set(+e.target.value);renderControls(true);});}}
const anyMoved=()=>sliders().some(c=>Math.abs(S[c.k]-LESSON.base[c.k])>1e-9);
function renderControls(force){const src=App.mode==='own'&&!App.checked?T:S,lock=App.mode==='quiz';
  for(const c of sliders()){const r=$('r-'+c.k),n=$('n-'+c.k);const v=src[c.k]*(c.m||1),z=c.r?Math.round(v/c.r)*c.r:+v.toFixed(c.dg||0);r.value=+v.toFixed(4);if(force||document.activeElement!==n)n.value=z||0;r.disabled=n.disabled=lock;}
  $('lock').textContent=lock?'강의 문제에서는 조건이 정해져 있다.':App.mode==='own'?'여기서 바꾼 조건은 예측을 확인할 때 그래프에 반영된다.':'조건을 바꾸면 그래프와 결과가 바로 바뀐다.';}

const asks=()=>App.mode==='quiz'?LESSON.quiz[App.q].ask:LESSON.own(T,S.view);
function setMode(m){Sub.open=false;cancelAnimationFrame(anim);const keep=App.mode==='own'&&!App.checked?null:S;App.mode=m;App.picks={};App.checked=false;
  document.body.className='m-'+m;for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',b.dataset.mode===m);
  if(m==='quiz'){openQ(App.q);return;}
  if(m==='own'){const v=S.view;Object.assign(S,LESSON.base,v?{view:v}:{});T={...S,...LESSON.first?.(S.view)};}
  else if(!keep)Object.assign(S,LESSON.base,S.view?{view:S.view}:{});
  buildControls();drawP();render();}
function openQ(i){Sub.open=false;App.q=i;App.picks={};App.checked=false;cancelAnimationFrame(anim);Object.assign(S,LESSON.base,LESSON.quiz[i].from||{});buildControls();drawP();render();}
function again(draw=true){App.picks={};App.checked=false;const v=S.view;Object.assign(S,LESSON.base,v?{view:v}:{});if(draw){drawP();render();}}
function check(){const A=asks();App.checked=true;const ok=A.map((a,j)=>App.picks[j]===a.a);
  log.unshift({t:App.mode==='quiz'?'강의 문제 '+(App.q+1):LESSON.cond(T,S.view),v:A.map(a=>a.n||a.q),ok});
  if(App.mode==='quiz'){App.done.add(App.q);Sub.record(App.q,A);}App.shown=A;drawP();drawLog();goTo({...S,...plain(App.mode==='quiz'?LESSON.quiz[App.q].set:LESSON.target?LESSON.target(T,S.view):T)},1100);}
/* 틀린 항목의 설명. 이유가 같은 항목은 한 번만 적는다. */
function fbs(A){const m=new Map();A.forEach((a,j)=>{const t=App.picks[j]!==a.a&&a.fb?.[App.picks[j]];if(t)m.set(t,[...(m.get(t)||[]),a.n||a.q]);});return[...m];}
function drawP(){if(Sub.open&&App.mode==='quiz'){drawSubmit();return;}const m=App.mode,box=$('pred');if(m==='free'){box.innerHTML='<p class="wait">예측 없이 조건을 바꾸며 결과를 바로 본다. 먼저 결과를 짐작해 보려면 위에서 다른 활동을 고른다.</p>'+(LESSON.free||'');return;}
  const q=LESSON.quiz[App.q],A=App.checked?App.shown:asks(),n=Object.keys(App.picks).length;
  box.innerHTML=(m==='quiz'?`<div class="mn">${LESSON.quiz.map((_,i)=>`<button data-q="${i}" aria-current="${i===App.q}" class="${App.done.has(i)?'done':''}" aria-label="강의 문제 ${i+1}">${i+1}</button>`).join('')}<span>${App.done.size}/${LESSON.quiz.length} 확인</span><button data-submit class="${App.done.size===LESSON.quiz.length?'main':''}">결과 제출</button></div><p class="sit">${q.t}</p>`
     :`<p class="sit"><b>내가 정한 조건:</b> ${LESSON.cond(T,S.view)}. ${LESSON.ownText(S.view)}</p>`)+
   A.map((a,j)=>{const os=a.o||['up','eq','dn',...(q.unsure&&m==='quiz'?['?']:[])];return `<div class="q ${os.length>3?'wide':''}"><p id="q${j}">${a.q}</p><div class="seg" role="group" aria-labelledby="q${j}">${os.map(o=>{const p=App.picks[j]===o,c=App.checked?(o===a.a?'ok':p?'no':''):'';return `<button data-j="${j}" data-o="${esc(o)}" aria-pressed="${p}" class="${c}" ${App.checked?'disabled':''}>${label(a,o)}${App.checked&&o===a.a?' ✓':''}</button>`}).join('')}</div></div>`}).join('')+
   (App.checked?`<p class="why" aria-live="polite"><b>예측 ${A.length}개 중 ${A.filter((a,j)=>App.picks[j]===a.a).length}개가 결과와 일치한다.</b> ${m==='quiz'?q.why:''}</p>`+
      fbs(A).map(([t,n])=>`<p class="fb"><b>${n.join(', ')}:</b> ${t}</p>`).join('')+
      `<div class="row">${m==='quiz'?(q.cases||[]).map((c,k)=>`<button data-case="${k}">${c[0]}</button>`).join('')+(App.q<LESSON.quiz.length-1?`<button class="main" data-q="${App.q+1}">다음 문제</button>`:'<button class="main" data-mode="own">내 조건으로 예측하기</button>'):`<button class="main" data-again>조건을 바꿔 다시 예측</button><button data-draw>조건 뽑기</button>`}<button data-cont>자유 조정으로 이어 보기</button></div>`
    :`<div class="row"><button class="main" id="chk" ${n<A.length?'disabled':''}>그래프로 확인하기</button>${m==='own'?'<button data-draw>조건 뽑기</button>':''}${n<A.length?`<span class="eq">${A.length-n}개를 더 고른다</span>`:''}</div>`);}
function drawLog(){const by={};for(const r of log)r.v.forEach((v,i)=>{(by[v]??=[0,0])[1]++;if(r.ok[i])by[v][0]++;});
  $('log').innerHTML=log.length?`<div class="tal">${Object.entries(by).map(([k,[a,b]])=>`<span>${esc(k)}</span><b>${a}/${b}</b>`).join('')}</div><ul class="log">${log.slice(0,12).map(r=>`<li><span>${esc(r.t)}</span><b aria-label="${r.ok.map(o=>o?'일치':'불일치').join(', ')}">${r.ok.map(o=>o?'○':'×').join('')}</b></li>`).join('')}</ul>`:'<p class="wait">예측을 확인하면 항목별 일치 횟수가 쌓인다. 이 화면에만 남고 제출되지 않는다.</p>';}
document.addEventListener('click',e=>{const b=e.target.closest('main button');if(!b)return;const d=b.dataset;
  if(d.mode)setMode(d.mode);else if(d.q!=null)openQ(+d.q);
  else if(d.j!=null){App.picks[d.j]=d.o;drawP();document.querySelector(`[data-j="${d.j}"][data-o="${CSS.escape(d.o)}"]`)?.focus();}
  else if(b.id==='chk')check();
  else if(d.case!=null)goTo({...S,...plain(LESSON.quiz[App.q].cases[+d.case][1])},900);
  else if(d.cont!=null)setMode('free');else if(d.again!=null)again();
  else if(d.draw!=null){again(false);for(const c of sliders())if(!c.fixed){const n=Math.round((c.max-c.min)/c.step);T[c.k]=+((c.min+c.step*Math.floor(Math.random()*(n+1)))/(c.m||1)).toFixed(4);LESSON.snap?.(T,c.k);}LESSON.lot?.(T);drawP();render();}
  else if(d.view!=null){cancelAnimationFrame(anim);Object.assign(S,LESSON.base,{view:+d.view});setMode(App.mode);}
  else if(d.ev!=null)goTo({...S,...plain(LESSON.events[+d.ev][1])});
  else LESSON.click?.(b);});
document.addEventListener('lab-reset',()=>{log=[];App.done.clear();Sub.reset();App.q=0;S={...LESSON.base};LESSON.onReset?.();setMode('quiz');drawLog();});
function render(){LESSON.draw(S);renderControls();$('res').hidden=hiding();$('rd').hidden=App.mode==='own'&&App.checked&&fbs(App.shown).length>0;$('wait').hidden=!hiding();
  document.querySelectorAll('[data-ev]').forEach(b=>{const t=LESSON.events[+b.dataset.ev][1];b.setAttribute('aria-pressed',Object.keys(t).every(k=>typeof t[k]==='string'?S[k]===t[k]:Math.abs(S[k]-t[k])<1e-6));});
  document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.view===S.view));
  document.querySelectorAll('[data-free]').forEach(b=>b.hidden=App.mode!=='free');}
const rows=r=>$('rt').innerHTML=r.map(([n,a,b,c])=>`<tr><td>${n}</td><td>${a}</td><td class="now">${b}</td><td>${c}</td></tr>`).join('');
const read=l=>$('rd').innerHTML=l.filter(Boolean).map(t=>`<li>${t}</li>`).join('');
/* 주소 끝에 ?mode=own 또는 ?mode=free를 붙이면 그 활동으로 바로 열린다. */
function start(){S={...LESSON.base};const m=new URLSearchParams(location.search).get('mode');setMode(['own','free'].includes(m)?m:'quiz');drawLog();new ResizeObserver(()=>{if(S.view||LESSON)render();}).observe($('mid'));
  document.querySelector('[data-ui=large]').addEventListener('click',()=>requestAnimationFrame(render));document.querySelector('[data-ui=detail]').addEventListener('click',()=>requestAnimationFrame(render));}
/* 검수용: 실제 화면이 쓰는 상태와 계산 함수를 그대로 내보낸다. */
window.labTest={get S(){return{...S}},get App(){return App},get T(){return{...T}},get log(){return log},setFree(o){if(App.mode!=='free')setMode('free');Object.assign(S,o);render();}};
