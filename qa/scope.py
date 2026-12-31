"""검수할 템플릿을 고른다(교수 결정: 바뀐 것만 검수한다. 미시경제학, EcoDPA와 같은 원칙).
main과 갈라진 곳부터 지금까지 바뀐 것을 모두 모아 판정한다. 마지막 커밋만 보지 않으므로 검수하지 않은 변경이 남지 않는다.
- 완성된 HTML이 달라진 템플릿만 검산과 화면 검수를 한다. 공통 엔진을 고치면 모든 HTML이 달라지므로 저절로 전체 검수가 된다.
- 검산(model_<이름>)만 고친 템플릿도 넣는다. 검수 스크립트의 공통 부분을 고치면 전체를 검수한다.
- 기록 문서만 고쳤으면 검수하지 않는다. 무엇에 영향을 주는지 모르는 파일이 바뀌면 전체를 검수한다.
사용: python qa/scope.py   (결과는 qa-results/scope.json, GitHub에서는 단계의 출력으로도 넘긴다)"""
import ast,json,os,pathlib,re,subprocess,sys
ROOT=pathlib.Path(__file__).resolve().parents[1];LABS_PY='qa/verify_labs.py'
def git(*a):return subprocess.check_output(['git',*a],cwd=ROOT)
def parts(src):
    """검수 스크립트를 공통 부분, 템플릿별 검산, 새로 더할 수 있는 함수로 나눈다."""
    com,mod,fn=[],{},{}
    for n in ast.parse(src).body:
        t=ast.dump(n)
        if isinstance(n,ast.FunctionDef):(mod if n.name.startswith('model_') else fn)[n.name]=t
        else:com.append(t)
    return com,mod,fn
def shell(t):
    """게시물 제작기에서 템플릿별 자료를 뺀 공통 부분."""
    return re.sub(r'(?m)^const (DATA|PILOT\w*)=.*$','',t)
def plan(changed,labs,old,new,force=''):
    """changed: 바뀐 경로, labs: 템플릿 이름, old/new: 경로의 내용(없으면 None)을 돌려주는 함수"""
    why=[force] if force else [];lab,post=set(),set();page=False
    for f in sorted(changed):
        stem=pathlib.PurePosixPath(f).name
        if f.endswith('.md') or f in('index.html','.gitignore'):continue
        if '/' not in f and f.endswith('.html'):
            if f[:-5] in labs:lab.add(f[:-5])
            continue
        if f.startswith('guides/'):
            s=re.sub(r'-guide\.(html|pdf)$','',stem)
            if s in labs:post.add(s)
        elif f=='templates/tistory-posts.html':
            if shell(old(f) or '')!=shell(new(f) or ''):post|=set(labs)
        elif f=='tools/check-results.html':page=True
        elif f=='qa/verify_submit.py':page=True
        elif f=='qa/verify_posts.py':post|=set(labs)
        elif f.startswith(('src/','templates/')):pass   # 완성된 파일의 차이로 판정한다(build.py --check가 원본과 같은지 확인한다)
        elif f==LABS_PY and old(f) and new(f):
            (c0,m0,f0),(c1,m1,f1)=parts(old(f)),parts(new(f))
            if c0!=c1 or any(f1.get(k)!=v for k,v in f0.items()):why.append(f+'의 공통 부분')
            for k in m1:
                if m0.get(k)!=m1[k]:lab|={s for s in labs if 'model_'+s.replace('-','_')==k}
        else:why.append(f)
    if why:lab=post=set(labs);page=True
    post=post|lab;order=lambda x:[s for s in labs if s in x]
    return dict(mode='전체' if why else '바뀐 템플릿만' if lab or post or page else '검수 없음(기록만 바뀜)',why=why,labs=order(lab),posts=order(post),check_page=page,changed=sorted(changed))
def main():
    sys.path.insert(0,str(ROOT/'src'));from build import LABS
    force='손으로 실행함' if os.environ.get('GITHUB_EVENT_NAME')=='workflow_dispatch' else '';ch=[];base=''
    try:base=git('merge-base','origin/main','HEAD').decode().strip();ch=[f for f in git('diff','--no-renames','--name-only','-z',base,'HEAD').decode().split('\0') if f]
    except subprocess.CalledProcessError as e:force=f'main과 비교하지 못함: {e}'
    def at(r):
        def read(f):
            try:return git('show',f'{r}:{f}').decode()
            except subprocess.CalledProcessError:return None
        return read
    r=plan(ch,[*LABS],at(base),at('HEAD'),force);r.update(base=base,head=git('rev-parse','HEAD').decode().strip())
    o=ROOT/'qa-results';o.mkdir(exist_ok=True);t=json.dumps(r,ensure_ascii=False,indent=1);(o/'scope.json').write_text(t,encoding='utf-8');print(t)
    all_=len(r['labs'])==len(LABS);out=dict(labs=','.join(r['labs']),posts=','.join(r['posts']),submit='all' if r['check_page'] or all_ else ','.join(r['labs']),policy=str(bool(r['why']) and not force).lower())
    if os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'],'a',encoding='utf-8') as g:g.writelines(f'{k}={v}\n' for k,v in out.items())
    if os.environ.get('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'],'a',encoding='utf-8') as g:g.write(f"## 검수 범위: {r['mode']}\n\n- 검산과 화면: {out['labs'] or '없음'}\n- 게시물: {out['posts'] or '없음'}\n- 제출: {out['submit'] or '없음'}\n- 전체 검수의 이유: {', '.join(r['why']) or '없음'}\n")
if __name__=='__main__':main()
