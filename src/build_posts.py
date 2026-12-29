"""src/posts.py에서 티스토리 게시물 제작기와 조작 매뉴얼(HTML·PDF)을 만든다.
사용: python src/build_posts.py [--check | --pdf]   (--pdf는 Playwright 필요)"""
import html,json,pathlib,sys
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from posts import POSTS
ROOT=pathlib.Path(__file__).resolve().parents[1];h=html.escape;SITE='https://residualk.github.io/econ-principles/'
CSS=(ROOT/'src/guide.css').read_text(encoding='utf-8')
def card(e):return f'<article><h3>{h(e[0])}</h3><p class="purpose">{h(e[1])}</p><p><b>조작</b>　{h(e[2])}</p><p><b>관찰</b>　{h(e[3])}</p><p class="result"><b>확인</b>　{h(e[4])}</p></article>'
def guide(slug,p):
    url=SITE+slug+'.html'
    a=f'<h1>{h(p["title"])}</h1><p class="lead">{h(p["goal"])}</p><p class="link"><a href="{url}">시뮬레이터 열기</a>　<span>{h(url[8:])}</span></p><h2>화면 조작 방법</h2><ul class="controls">'+''.join(f'<li>{h(x)}</li>' for x in p['guide'])+f'</ul><h2>강의 예제 다시 보기</h2><p class="start"><b>시작 조건</b>　{h(p["start"])}</p>'+''.join(map(card,p['core']))
    b='<h1>더 살펴보기</h1><p class="lead">관심 있는 사례만 선택해서 확인한다.</p>'+''.join(map(card,p['extra']))+f'<h2>자유 탐색</h2><p class="start">{h(p["next"])}</p>'
    sh=lambda n,l,x:f'<section class="sheet"><header><span>경제학원론 · {h(p["chapter"])}</span><span>조작 매뉴얼</span></header>{x}<footer><span>{h(p["title"])} · {l}</span><span>{n} / 2</span></footer></section>'
    return f'<!doctype html>\n<!-- src/build_posts.py가 만든 파일이다. src/posts.py를 고친다. -->\n<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{h(p["title"])} · 조작 매뉴얼</title><style>\n{CSS}</style></head><body>\n{sh(1,"기본 조작과 강의 예제",a)}\n{sh(2,"추가 실험",b)}\n</body></html>\n'
def maker():
    t=(ROOT/'src/tistory-shell.html').read_text(encoding='utf-8');J=lambda o:json.dumps(o,ensure_ascii=False).replace('<','\\u003c')
    data=[[s,p['title'],p['goal'],'',[],''] for s,p in POSTS.items()]
    pilot={s:dict(question=p['question'],goal=p['goal'],guide=p['guide'],start=p['start'],core=p['core'],extra=p['extra'],next=p['next'],operationGuide=True,guidePages=p['pages']) for s,p in POSTS.items()}
    return t.replace('/*DATA*/',J(data)).replace('/*PILOT*/',J(pilot))
out={ROOT/f'guides/{s}-guide.html':guide(s,p) for s,p in POSTS.items()};out[ROOT/'templates/tistory-posts.html']=maker()
if '--check' in sys.argv:
    bad=[f.name for f,x in out.items() if not f.exists() or f.read_text(encoding='utf-8')!=x]
    if bad:raise SystemExit('원본과 다른 파일: '+', '.join(bad))
    print('verified')
else:
    for f,x in out.items():f.write_text(x,encoding='utf-8',newline='\n')
    if '--pdf' in sys.argv:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as pw:
            b=pw.chromium.launch(args=['--no-sandbox']);pg=b.new_page()
            for s in POSTS:
                pg.goto((ROOT/f'guides/{s}-guide.html').as_uri());hs=pg.evaluate("[...document.querySelectorAll('.sheet')].map(e=>e.offsetHeight)")
                pg.pdf(path=str(ROOT/f'guides/{s}-guide.pdf'),format='A4',print_background=True);print(s,'쪽 높이(px, A4=1123)',hs)
            b.close()
    print('built')
