"""게시물 제작기와 게시물 화면 검수. 실제 티스토리가 아니라, 복사한 코드를 로컬 페이지에 넣어 확인한다."""
import argparse,functools,http.server,json,pathlib,sys,threading
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'src'))
from posts import POSTS
ap=argparse.ArgumentParser();ap.add_argument('--only',default='',help='쉼표로 적은 템플릿의 게시물만 검수한다');ONLY=ap.parse_args().only
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT)));threading.Thread(target=srv.serve_forever,daemon=True).start();B=f'http://127.0.0.1:{srv.server_port}'
fail=[]
def ok(c,m):
    if not c:fail.append(m);print('FAIL',m)
with sync_playwright() as p:
    br=p.chromium.launch(args=['--no-sandbox']);pg=br.new_page();pg.goto(B+'/templates/tistory-posts.html')
    for i,s in enumerate(POSTS):
        if ONLY and s not in ONLY.split(','):continue
        for mode in ['','?mode=own','?mode=free']:
            pg.select_option('#topic',str(i));pg.select_option('#mode',mode);code=pg.input_value('#code')
            ok(f'https://residualk.github.io/econ-principles/{s}.html{mode}"' in code,f'{s} 주소');ok(f'guides/{s}-guide.pdf' in code and (ROOT/f'guides/{s}-guide.pdf').exists(),f'{s} 매뉴얼')
            local=code.replace('https://residualk.github.io/econ-principles',B).replace("'https://residualk.github.io'",f"'{B}'")
            for w in (760,390):
                q=br.new_page(viewport={'width':w,'height':900});er=[];q.on('pageerror',lambda e:er.append(str(e)));q.route('**/post',lambda r:r.fulfill(body='<!doctype html><meta charset=utf-8><body style="margin:0">'+local,content_type='text/html'));q.goto(B+'/post');q.locator('iframe').scroll_into_view_if_needed();q.wait_for_timeout(700)
                fr=q.frames[1];hh=q.evaluate("document.querySelector('iframe').offsetHeight");body=fr.evaluate('document.body.getBoundingClientRect().height')
                ok(abs(hh-body)<=4,f'{s}{mode} {w}px 높이 {hh} {body}');ok(fr.evaluate('labTest.App.mode')==(mode[6:] or 'quiz'),f'{s}{mode} 첫 활동');ok(not er,str(er))
                d=q.locator('details',has=q.locator('summary',has_text='조작 방법'));li=d.locator('li');ok(d.count()==1 and li.count()==len(POSTS[s]['guide']),f'{s} 조작 방법 항목 {li.count()}')
                ok(not li.first.is_visible() and not q.locator('article details p').first.is_visible(),f'{s} 처음에는 접혀 있음');d.locator('summary').click();ok(all(li.nth(k).is_visible() for k in range(li.count())),f'{s} 누르면 펼쳐짐');d.locator('summary').click();ok(not li.first.is_visible(),f'{s} 다시 접힘')
                ok(q.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),f'{s} 게시물 가로 넘침');q.close()
    br.close()
print(json.dumps({'게시물 검사 실패':len(fail)},ensure_ascii=False));raise SystemExit(bool(fail))
