"""검수 범위의 판정을 확인한다. 사용: python qa/test_scope.py"""
from scope import plan
L=['a-one','b-two','c-three']
V0="X=1\ndef ok(c):pass\ndef model_a_one(pg):ok(1)\ndef model_b_two(pg):ok(2)\nfor s in X:ok(s)\n"
def run(ch,o={},n={},**k):r=plan(ch,L,lambda f:o.get(f),lambda f:n.get(f),**k);return r['labs'],r['posts'],r['check_page'],bool(r['why'])
Q='qa/verify_labs.py';T='templates/tistory-posts.html';ALL=(L,L,True,True);NO=([],[],False,False)
D=lambda body,data:f'<script>\nconst DATA=[{data}];\nconst PILOT_V12={{{data}}};\n{body}'
CASES=[
 ('기록만',run(['HANDOFF.md','README.md','docs/x.md']),NO),
 ('새 템플릿',run(['c-three.html','src/c-three.js','src/build.py','src/posts.py','index.html','guides/c-three-guide.html','guides/c-three-guide.pdf',T,Q],{Q:V0,T:D('x','1')},{Q:V0.replace('for s','def help_c():pass\ndef model_c_three(pg):ok(3)\nfor s'),T:D('x','1,2')}),(['c-three'],['c-three'],False,False)),
 ('공통 엔진',run(['src/predict-lab.js','a-one.html','b-two.html','c-three.html']),(L,L,False,False)),
 ('검산만 고침',run([Q],{Q:V0},{Q:V0.replace('ok(2)','ok(22)')}),(['b-two'],['b-two'],False,False)),
 ('검수의 공통 부분',run([Q],{Q:V0},{Q:V0.replace('for s in X:ok(s)','for s in X:ok(0)')}),ALL),
 ('검수의 공통 함수',run([Q],{Q:V0},{Q:V0.replace('def ok(c):pass','def ok(c):return c')}),ALL),
 ('검수의 공통 함수를 지움',run([Q],{Q:V0},{Q:V0.replace('def ok(c):pass\n','')}),ALL),
 ('주석과 빈 줄',run([Q],{Q:V0},{Q:'# 설명\n\n'+V0}),NO),
 ('게시물 자료',run([T,'guides/b-two-guide.html'],{T:D('x','1')},{T:D('x','2')}),([],['b-two'],False,False)),
 ('게시물의 공통 틀',run([T],{T:D('x','1')},{T:D('y','1')}),([],L,False,False)),
 ('제출 확인 페이지',run(['tools/check-results.html','src/check-shell.html']),([],[],True,False)),
 ('제출 검수',run(['qa/verify_submit.py']),([],[],True,False)),
 ('검수 설정',run(['.github/workflows/browser-qa.yml','HANDOFF.md']),ALL),
 ('범위 판정',run(['qa/scope.py']),ALL),
 ('모르는 파일',run(['new/thing.bin']),ALL),
 ('지운 템플릿',run(['old.html']),NO),
 ('코드 뒤의 기록',run(['a-one.html','HANDOFF.md']),(['a-one'],['a-one'],False,False)),
 ('손으로 실행',run([],force='x'),ALL)]
bad=[(n,g,w) for n,g,w in CASES if g!=w]
for b in bad:print('FAIL',*b)
print(f'범위 판정 {len(CASES)}가지, 실패 {len(bad)}');raise SystemExit(bool(bad))
