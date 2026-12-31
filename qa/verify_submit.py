"""결과 제출과 확인 페이지 검수. 실제 화면에서 문제를 풀어 파일을 저장하고, 확인 페이지에 넣어 표를 비교한다."""
import argparse,csv,functools,http.server,io,json,pathlib,re,struct,sys,tempfile,threading,zipfile
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'src'))
from build import LABS
ap=argparse.ArgumentParser();ap.add_argument('--shots');ap.add_argument('--only',default='',help='쉼표로 적은 템플릿의 제출만 검수하고 확인 페이지는 건너뛴다');A=ap.parse_args();A.only='' if A.only=='all' else A.only;fail=[];CH={s:m.get('id',m['ch']) for s,m in LABS.items() if not A.only or s in A.only.split(',')}
def ok(c,m):
    if not c:fail.append(m);print('FAIL',m)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
def serve():
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT)));threading.Thread(target=s.serve_forever,daemon=True).start();return f'http://127.0.0.1:{s.server_port}'
B,B2=serve(),serve();TMP=pathlib.Path(tempfile.mkdtemp());SH=pathlib.Path(A.shots) if A.shots else None
if SH:SH.mkdir(parents=True,exist_ok=True)
def solve(fr,wrong):
    """wrong에 든 (문제, 항목)은 첫 예측을 틀리고, 틀린 문제는 다시 맞게 푼다."""
    for q in range(fr.evaluate('LESSON.quiz.length')):
        asks=fr.evaluate('q=>LESSON.quiz[q].ask.map(a=>[a.a,a.o||["up","eq","dn",...(LESSON.quiz[q].unsure?["?"]:[])]])',q)
        for again in (0,1):
            if again and not any((q,j) in wrong for j in range(len(asks))):continue
            fr.click(f'#pred [data-q="{q}"] >> nth=0')
            for j,(a,o) in enumerate(asks):fr.click(f'[data-j="{j}"][data-o="{next(v for v in o if v!=a) if (q,j) in wrong and not again else a}"]')
            fr.click('#chk')
def submit(pg,fr,i,n):
    if not fr.locator('#sid').count():fr.click('[data-submit]')
    fr.fill('#sid',i);fr.fill('#snm',n)
    with pg.expect_download() as d:fr.click('#sf .main')
    f=TMP/d.value.suggested_filename;d.value.save_as(f);return f
with sync_playwright() as p:
    br=p.chromium.launch(args=['--no-sandbox'])
    def page(w=1366,h=768):
        pg=br.new_page(viewport={'width':w,'height':h},reduced_motion='reduce',accept_downloads=True);pg.err=[];pg.on('pageerror',lambda e:pg.err.append(str(e)));return pg
    F={}
    for slug,ch in CH.items():
        for w,h in ((1366,768),(390,844)):
            pg=page(w,h);pg.goto(f'{B}/{slug}.html');pg.click('[data-submit]');ok(pg.locator('#sf').count()==0 and '아직 확인하지 않은' in pg.inner_text('#pred'),f'{slug} 미완료 안내')
            wrong={(0,0),(1,min(1,pg.evaluate('LESSON.quiz[1].ask.length')-1))};solve(pg,wrong);pg.click('[data-submit]')
            pg.fill('#sid','12');pg.fill('#snm','홍길동');pg.click('#sf .main');ok(pg.locator('#serr').is_visible(),f'{slug} 학번 검사');pg.click('[data-back]')
            f=submit(pg,pg,'2027010001','홍길동');t=f.read_text(encoding='utf-8');o=json.loads(re.search(r'\{"v":1.*\}',t)[0]);n=pg.evaluate('LESSON.quiz.reduce((s,q)=>s+q.ask.length,0)');nq=pg.evaluate('LESSON.quiz.length')
            ok(f.name==f'경제학원론_{ch}_2027010001_홍길동.md',f'파일 이름 {f.name}');ok(f'첫 예측 일치: {n-2}/{n}' in t and f'{nq}/{nq} 완료' in t,f'{slug} 첫 예측 기록');ok([r['n'] for r in o['r']]==[2,2]+[1]*(nq-2),f'{slug} 시도 횟수');ok(o['ch']==ch and o['e']>=o['s'],f'{slug} 자료')
            ok(pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),f'{slug} {w} 가로 넘침');sd=pg.evaluate("document.querySelector('#side').scrollHeight-document.querySelector('#side').clientHeight");ok(w<1000 or sd<=2,f'{slug} 제출 화면 초과 {sd}')
            pg.evaluate("document.querySelector('#pred details').open=true");pg.click('[data-copy]');pg.wait_for_timeout(80);ok(pg.input_value('#stx').strip()==t.strip(),f'{slug} 복사할 내용');ok(pg.inner_text('#scp')!='',f'{slug} 복사 안내')
            if SH:pg.evaluate("document.querySelector('#pred details').open=false");pg.screenshot(path=str(SH/f'submit-{slug}-{w}.png'))
            pg.click('[data-ui=reset]');ok(pg.evaluate('Sub.first.length===0&&Sub.id===""'),f'{slug} 초기화 후 기록 삭제');ok(not pg.err,f'{slug} {pg.err}');pg.close()
            F[slug]=t
    if A.only:print(json.dumps({'제출 검사 실패':len(fail),'확인 페이지':'건너뜀'},ensure_ascii=False));raise SystemExit(bool(fail))
    # 블로그처럼 다른 주소의 iframe 안에서도 저장되는가
    pg=page(760,900);pg.goto(B2+'/README.md');pg.set_content(f'<iframe src="{B}/consumer-choice.html" style="width:100%;height:1100px;border:0"></iframe>');pg.wait_for_timeout(600);fr=pg.frames[1];solve(fr,{(0,0),(2,1)});f=submit(pg,fr,'2027010002','김 경상');ok(f.name.endswith('_2027010002_김경상.md'),'iframe 저장');k2=f.read_text(encoding='utf-8')
    f=submit(pg,fr,'2027010003','이진주');k3=f.read_text(encoding='utf-8');pg.close()   # 같은 화면에서 학번만 바꾸어 저장
    pg=page();pg.goto(B+'/market-shift.html');solve(pg,{(0,0)});k4=submit(pg,pg,'2027010004','박가좌').read_text(encoding='utf-8')
    evil=pg.evaluate("t=>{const o=RESULT.parse(t)[0];o.id='2027010009';o.run='zz';o.name='<img src=x onerror=window.hacked=1>';o.r[0].v[0][1]='=1+1';o.code=RESULT.sign(o);return JSON.stringify(o)}",k4);pg.close()
    tam=k4.replace('2027010004','2027010005')
    z=TMP/'과제.zip'
    with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as o:
        o.writestr('제출/홍길동/결과4.md',F['market-shift']);o.writestr('제출/홍길동/결과6.md',F['price-and-firm']);o.writestr('제출/박가좌.md',k4);o.writestr('제출/사진.png',b'x')
        i=io.BytesIO()
        with zipfile.ZipFile(i,'w') as q:q.writestr('b.md',tam)
        o.writestr('제출/묶음.zip',i.getvalue())
    files=[('a.md',F['consumer-choice']),('b.md',k2),('c.md',k3),('d.md','다른 과제입니다'),('e.txt',evil)]
    pg=page(1366,900);pg.goto(B+'/tools/check-results.html');req=[];pg.on('request',lambda r:req.append(r.url) if not r.url.startswith(('blob:','data:')) else None)
    pg.fill('#roster','학번\t이름\n2027010001\t홍길동\n2027010002\t김경상\n2027010003\t이진주\n2027010004\t박가자\n2027010007\t미제출');pg.set_input_files('#files',[*[dict(name=n,mimeType='text/markdown',buffer=t.encode()) for n,t in files],dict(name='과제.zip',mimeType='application/zip',buffer=z.read_bytes())]);pg.wait_for_timeout(600)
    T={r[0]:r for r in pg.evaluate("[...document.querySelectorAll('#t1 tr')].slice(1).map(r=>[...r.cells].map(c=>c.textContent))")};head=pg.evaluate("[...document.querySelectorAll('#t1 th')].map(c=>c.textContent)")
    ok(head==['학번','이름','제4장','제5장','제6장','마지막 예측','비고'],f'열 {head}');ok([c[0] for c in T['2027010001'][2:5]]==['○']*3 and T['2027010001'][6]=='',f"완료 {T['2027010001']}")
    ok(T['2027010002'][3][0]=='△' and '2027010003' in T['2027010002'][6],f"같은 실행 {T['2027010002']}");ok(T['2027010007'][2:5]==['–']*3,'미제출');ok(T['2027010005'][2]=='△' and '바뀐' in T['2027010005'][6] and '명단에 없는' in T['2027010005'][6],f"고친 파일 {T['2027010005']}");ok('박가좌' in T['2027010004'][6],f"이름 차이 {T['2027010004']}");ok(T['2027010004'][2][0]=='○','고친 사본 때문에 원본이 의심받지 않음')
    ok(pg.evaluate('window.hacked')is None and '<img' in T['2027010009'][1],'이름의 태그 실행');ok('d.md' in pg.inner_text('#badl'),'읽지 못한 파일');ok(not req,f'외부 전송 {req}')
    W=pg.evaluate('T2.map(m=>[m.lab,m.q,m.item,m.x,m.n])');w1=[r for r in W if r[0]=='consumer-choice' and r[1]==1][0:3];ok(W[0][3]/W[0][4]>=W[-1][3]/W[-1][4] and ['consumer-choice',1,'예산선은?',3,3] in W and ['consumer-choice',3,'청바지 수요량은?',2,3] in W,f'문항 집계 {w1}')
    if SH:pg.screenshot(path=str(SH/'check.png'),full_page=True)
    for b,n in (('#csv1','참여현황'),('#csv2','문항별결과')):
        with pg.expect_download() as d:pg.click(b)
        t=pathlib.Path(d.value.path()).read_bytes();ok(t.startswith(b'\xef\xbb\xbf') and n in d.value.suggested_filename,f'{n} 파일');R=list(csv.reader(io.StringIO(t.decode('utf-8-sig'))));ok(not any(re.match(r'[=+@-]',c) for r in R for c in r),f'{n} 수식');ok(len({len(r) for r in R})==1,f'{n} 열 수')
    pg.click('#clear');ok(pg.locator('#out').is_hidden(),'모두 지우기');pg.evaluate("document.querySelector('details').open=true");pg.fill('#paste',F['consumer-choice']+'\n'+k4);pg.click('#addp');ok(pg.evaluate('subs.length')==2,'붙여 넣기');pg.fill('#paste','\n'.join(F.values()));pg.click('#addp');h=pg.evaluate("[...document.querySelectorAll('#t1 th')].map(c=>c.textContent)");ok(h[2:-2]==sorted(CH.values(),key=lambda c:[int(x) for x in re.findall(r'\d+',c)]),f'장 순서 {h}');ok(not pg.err,str(pg.err));br.close()
print(json.dumps({'제출 검사 실패':len(fail)},ensure_ascii=False));raise SystemExit(bool(fail))
