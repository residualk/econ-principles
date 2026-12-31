/* ‘단계별 설명’ 화면. src/build.py에서 steps=True인 템플릿에만 들어간다. LESSON.steps의 단계를 ‘다음’과 ‘이전’으로 보여 준다.
   주소 끝에 ?mode=show를 붙이면 바로 열린다. 공통 엔진(predict-lab.js)의 함수를 감싸서 쓰므로 다른 템플릿은 달라지지 않는다. */
const Steps={i:0,now:()=>LESSON.steps[Steps.i],
  go(i){const L=LESSON.steps;if(i<0||i>=L.length)return;Steps.i=i;const t=L[i].s,x={...LESSON.base,...t},same=Object.keys(x).every(k=>S[k]===x[k]);
    /* move가 있는 단계는 처음 점에서 출발해 움직인다 */
    const go=!same||L[i].move;if(go){cancelAnimationFrame(anim);Object.assign(S,x,x.view===1?{p1:x.p0}:{r:0});buildControls();}
    drawP();if(go)goTo(x,900);else render();}};
{const mode0=setMode,pred0=drawP,ctl0=renderControls,start0=start,bar=document.querySelector('.lab-actions');
 bar.insertAdjacentHTML('afterbegin','<button id="show" aria-pressed="false">단계별 설명</button>');
 setMode=m=>{$('show').setAttribute('aria-pressed',m==='show');$('show').textContent=m==='show'?'설명 닫기':'단계별 설명';if(m!=='show'){mode0(m);return;}
   Sub.open=false;cancelAnimationFrame(anim);App.mode='show';App.picks={};App.checked=true;App.shown=[];document.body.className='m-show';for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',false);Steps.go(0);};
 drawP=()=>{if(App.mode!=='show'){pred0();return;}const n=LESSON.steps.length,i=Steps.i;
   $('pred').innerHTML=`<p class="stn">단계 ${i+1} / ${n}</p><p class="stt" aria-live="polite">${Steps.now().t}</p><div class="row"><button data-step="-1" ${i?'':'disabled'}>이전</button>${i<n-1?'<button class="main" data-step="1">다음</button>':'<button class="main" data-mode="quiz">강의 문제로</button>'}</div>`;};
 renderControls=f=>{ctl0(f);if(App.mode!=='show')return;for(const c of sliders())$('r-'+c.k).disabled=$('n-'+c.k).disabled=true;$('lock').textContent='단계별 설명에서는 조건이 정해져 있다.';};
 start=()=>{start0();if(new URLSearchParams(location.search).get('mode')==='show')setMode('show');};
 $('show').addEventListener('click',()=>setMode(App.mode==='show'?'quiz':'show'));
 document.addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(b){const d=+b.dataset.step;Steps.go(Steps.i+d);(document.querySelector(`#pred [data-step="${d}"]:not(:disabled)`)||document.querySelector('#pred .main'))?.focus();}});
 /* 발표용 리모컨과 방향키 */
 document.addEventListener('keydown',e=>{if(App.mode!=='show'||e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;const d={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[e.key];if(d){e.preventDefault();Steps.go(Steps.i+d);}});}
