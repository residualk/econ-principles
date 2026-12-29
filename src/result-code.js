/* 결과 파일의 확인코드. 학생 화면과 확인 페이지가 함께 쓴다. 브라우저에서 계산하므로 실수나 단순 수정만 걸러낸다. */
const RESULT={salt:'econ-principles/1',
  hash(s){let a=0xdeadbeef,b=0x41c6ce57;for(const c of new TextEncoder().encode(s)){a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);}
    a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
    const h=((a>>>0).toString(32)+(b>>>0).toString(32)).toUpperCase().padStart(10,'0').slice(0,10);return h.slice(0,5)+'-'+h.slice(5);},
  sign(o){const {code,...r}=o;return RESULT.hash(RESULT.salt+JSON.stringify(r));},
  /* 글 안의 결과 자료를 모두 찾는다. 읽을 수 없으면 빈 배열이다. */
  parse(t){const out=[];for(const m of t.matchAll(/\{"v":1,"lab":.*?"code":"[0-9A-Z-]+"\}/g)){try{const o=JSON.parse(m[0]);if(typeof o.id==='string'&&typeof o.name==='string'&&Array.isArray(o.r))out.push(o);}catch{}}return out;}};
