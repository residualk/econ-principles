/* 강의 문제 결과 파일. 첫 예측만 기록하며, 학번과 이름은 학생이 저장하는 파일에만 들어간다(서버로 보내지 않는다). */
const newRun=()=>[...crypto.getRandomValues(new Uint8Array(6))].map(b=>b.toString(16).padStart(2,'0')).join('');
const Sub={open:false,run:newRun(),first:[],tries:[],id:'',name:'',made:null,
  reset(){Object.assign(Sub,{open:false,run:newRun(),first:[],tries:[],id:'',name:'',made:null});},
  record(q,A){Sub.tries[q]=(Sub.tries[q]||0)+1;Sub.made=null;if(!Sub.first[q])Sub.first[q]={at:Date.now(),v:A.map((a,j)=>[a.q,label(a,App.picks[j]),label(a,a.a),App.picks[j]===a.a?1:0])};},
  left(){return LESSON.quiz.map((_,i)=>i).filter(i=>!Sub.first[i]);}};
const when=t=>{const d=new Date(t),p=v=>String(v).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;};
function makeResult(id,name){const at=Sub.first.map(f=>f.at),o={v:1,lab:LAB.slug,ch:LAB.ch,t:LAB.title,id,name,run:Sub.run,s:Math.min(...at),e:Math.max(...at),r:Sub.first.map((f,i)=>({n:Sub.tries[i],v:f.v}))};
  o.code=RESULT.sign(o);const all=o.r.flatMap(r=>r.v),ok=all.filter(v=>v[3]).length,td=s=>String(s).replace(/\|/g,'／');
  const md=`# 강의 문제 결과: ${o.ch} ${o.t}\n\n- 학번: ${id}\n- 이름: ${name}\n- 강의 문제: ${o.r.length}/${LESSON.quiz.length} 완료\n- 첫 예측 일치: ${ok}/${all.length}\n- 예측한 시간: ${when(o.s)} ~ ${when(o.e)}\n- 확인코드: ${o.code}\n\n| 문제 | 항목 | 첫 예측 | 결과 | 일치 |\n|---|---|---|---|---|\n${o.r.flatMap((r,i)=>r.v.map(v=>`| ${i+1} | ${td(v[0])} | ${td(v[1])} | ${td(v[2])} | ${v[3]?'○':'×'} |`)).join('\n')}\n\n아래는 확인용 자료이다. 고치지 말고 그대로 제출한다.\n\n\`\`\`\n${JSON.stringify(o)}\n\`\`\`\n`;
  return{md,file:`경제학원론_${o.ch}_${id}_${name.replace(/\s+/g,'')}.md`,ok,n:all.length};}
function drawSubmit(){const L=Sub.left(),m=Sub.made;
  $('pred').innerHTML=`<h2 style="margin:4px 0 6px">결과 제출</h2>`+(L.length?`<p class="sit">아직 확인하지 않은 문제가 있다. 모두 예측하고 확인하면 결과 파일을 만들 수 있다.</p><div class="row">${L.map(i=>`<button data-q="${i}">${i+1}번 문제로</button>`).join('')}</div>`
   :`<form id="sf" autocomplete="off"><div class="sf"><label for="sid">학번</label><input id="sid" maxlength="20" inputmode="numeric" value="${esc(Sub.id)}" required><label for="snm">이름</label><input id="snm" maxlength="30" value="${esc(Sub.name)}" required></div><p class="fb" id="serr" role="alert" hidden></p><p class="lab-note">학번과 이름은 지금 저장하는 파일에만 들어가고 다른 곳으로 전송되지 않는다. 틀린 예측이 있어도 참여로 인정된다.</p><div class="row"><button class="main" type="submit">결과 파일 저장(.md)</button><button type="button" data-back>문제로 돌아가기</button></div></form>`+
    (m?`<div aria-live="polite"><p class="why"><b>${esc(m.file)}</b> 파일을 만들었다. 이 파일을 과제 제출란에 올린다.</p><details class="lab-details"><summary>파일이 저장되지 않을 때</summary><p class="lab-note">아래 내용을 복사해 제출란에 붙여 넣는다.</p><textarea id="stx" readonly rows="5" aria-label="결과 파일 내용">${esc(m.md)}</textarea><div class="row"><button type="button" data-copy>내용 복사</button><span id="scp" role="status"></span></div></details></div>`:''));}
document.addEventListener('submit',e=>{if(e.target.id!=='sf')return;e.preventDefault();
  const id=$('sid').value.normalize('NFC').trim(),nm=$('snm').value.normalize('NFC').trim().replace(/\s+/g,' '),bad=!/^[0-9A-Za-z-]{4,20}$/.test(id)?'학번을 숫자로 정확히 입력한다.':!/^[\p{L}][\p{L} .·'-]*$/u.test(nm)?'이름을 글자로 입력한다.':'';
  Sub.id=id;Sub.name=nm;if(bad){$('serr').textContent=bad;$('serr').hidden=false;return;}
  Sub.made=makeResult(id,nm);const a=document.createElement('a'),u=URL.createObjectURL(new Blob([Sub.made.md],{type:'text/markdown;charset=utf-8'}));a.href=u;a.download=Sub.made.file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);drawSubmit();});
document.addEventListener('click',async e=>{const b=e.target.closest('main button');if(!b)return;
  if(b.dataset.submit!=null){Sub.open=true;drawP();($('sid')||$('pred').querySelector('button'))?.focus();}
  else if(b.dataset.back!=null){Sub.open=false;drawP();}
  else if(b.dataset.copy!=null){const t=$('stx');let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true;}catch{t.focus();t.select();try{ok=document.execCommand('copy');}catch{}}$('scp').textContent=ok?'복사했다.':'내용을 길게 눌러 직접 복사한다.';}});
