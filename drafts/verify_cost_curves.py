"""제6장 비용곡선 검수(초안). 화면의 계산을 분수로 따로 계산한 값과 비교하고, 여러 크기의 화면을 확인한다.
창 1이 병합되면 qa/verify_labs.py로 옮긴다. 사용: python drafts/verify_cost_curves.py HTML폴더 [--wide] [--btn] [--shots 폴더]"""
import argparse,itertools,json,pathlib,re
from fractions import Fraction as Fr
from decimal import Decimal,ROUND_HALF_UP
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('dir');ap.add_argument('--wide',action='store_true');ap.add_argument('--btn',action='store_true');ap.add_argument('--shots');A=ap.parse_args();fail=[];note=[];n_ok=0
def ok(c,m):
    global n_ok
    n_ok+=1
    if not c:fail.append(m);len(fail)<60 and print('FAIL',m)
rnd=lambda v,d=0:str(Decimal(v.numerator*10**6//v.denominator).scaleb(-6).quantize(Decimal(1).scaleb(-d),ROUND_HALF_UP)) if d is not None else v
num=lambda t:float(re.sub(r'[^\d.\-]','',t.replace('−','-')))
# 강의안 L2027 TH06 5번(총생산량)과 7번(비용표)의 값. 화면의 자료와 따로 적었다.
Q=[0,100,207,321,444,558,664,762,854,939,1019,1092,1161,1225,1284,1339,1390,1438]+[1483,1525,1564,1600,1633,1665,1695,1723,1749,1773,1795,1815,1833,1850,1866,1881,1895,1908,1920,1931]+[1934,1834]
T7='''100 1 100 72 200 272 2.72 0.72 2.00 0.72|207 2 107 144 200 344 1.66 0.70 0.97 0.67|321 3 114 216 200 416 1.30 0.67 0.62 0.63|444 4 123 288 200 488 1.10 0.6486 0.45 0.59|558 5 114 360 200 560 1.00 0.6452 0.36 0.63|664 6 106 432 200 632 0.95 0.6506 0.30 0.68|762 7 98 504 200 704 0.92 0.66 0.26 0.73|854 8 92 576 200 776 0.91 0.67 0.23 0.78|939 9 85 648 200 848 0.9031 0.69 0.21 0.85|1019 10 80 720 200 920 0.9028 0.71 0.20 0.90|1092 11 73 792 200 992 0.91 0.73 0.18 0.99|1161 12 69 864 200 1064 0.92 0.74 0.17 1.04|1225 13 64 936 200 1136 0.93 0.76 0.16 1.13|1284 14 59 1008 200 1208 0.94 0.79 0.16 1.22|1339 15 55 1080 200 1280 0.96 0.81 0.15 1.31|1390 16 51 1152 200 1352 0.97 0.83 0.14 1.41|1438 17 48 1224 200 1424 0.99 0.85 0.14 1.50'''
def C(n,w,fc):
    """근로자를 한 명씩 더하며 총비용을 쌓는다(화면의 식과 다른 방법)."""
    vc=Fr(0)
    for _ in range(n):vc+=w
    q=Q[n];mp=Q[n]-Q[n-1] if n else None;return dict(q=q,mp=mp,vc=vc,tc=vc+fc,atc=(vc+fc)/q if q else None,avc=vc/q if q else None,afc=Fr(fc)/q if q else None,mc=((vc+fc)-(vc-w+fc))/mp if n and mp>0 else None)
low=lambda w,fc:min(range(1,40),key=lambda n:((Fr(w)*n+fc)/Q[n],n))
way=lambda a,b:'eq' if a==b else 'up' if b>a else 'dn'
OVER="""()=>{const d=document.documentElement,bad=[];document.querySelectorAll('main button,main p,main td,main th,main label').forEach(e=>{if(e.offsetParent&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline')bad.push(e.textContent.slice(0,30))});
 const txt=[...document.querySelectorAll('.ch svg text')].filter(t=>{if(!t.getClientRects().length)return false;const r=t.getBoundingClientRect(),b=t.ownerSVGElement.getBoundingClientRect();return r.right>b.right+3||r.left<b.left-3||r.top<b.top-4}).map(t=>t.textContent);
 return{x:d.scrollWidth-innerWidth,y:d.scrollHeight-innerHeight,side:document.querySelector('#side').scrollHeight-document.querySelector('#side').clientHeight,ctrl:document.querySelector('#ctrl').scrollHeight-document.querySelector('#ctrl').clientHeight,mid:document.querySelector('#mid').scrollHeight-document.querySelector('#mid').clientHeight,bad,txt,nan:/NaN|undefined|Infinity/.test(document.querySelector('main').innerHTML)}}"""
CLASH="""()=>{const out=[];for(const g of document.querySelectorAll('#mid svg')){const B=g.getBoundingClientRect();if(!B.width)continue;const L=[...g.querySelectorAll('text:not(.tick):not(.ax)')].map(e=>[e.textContent,e.getBoundingClientRect()]);
 L.forEach(([n,r],i)=>{if(r.right>B.right+2||r.left<B.left-2||r.top<B.top-2||r.bottom>B.bottom+2)out.push([n,'잘림']);L.slice(i+1).forEach(([m,q])=>{const a=Math.min(r.right,q.right)-Math.max(r.left,q.left),b=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(a>3&&b>5)out.push([n,m]);});});}return out;}"""
URL=pathlib.Path(A.dir).resolve().joinpath('cost-curves.html').as_uri()
with sync_playwright() as p:
    try:br=p.chromium.launch(args=['--no-sandbox'])
    except Exception:br=p.chromium.launch(args=['--no-sandbox'],executable_path='/usr/bin/google-chrome')
    def page(w=1366,h=768,motion='reduce'):
        pg=br.new_page(viewport={'width':w,'height':h},reduced_motion=motion);css=('body{letter-spacing:.06em}' if A.wide else '')+('#pred .row button{padding-left:22px;padding-right:22px}' if A.btn else '')
        if css:pg.add_init_script("addEventListener('DOMContentLoaded',()=>document.head.insertAdjacentHTML('beforeend','<style>%s</style>'))"%css)
        pg.err=[];pg.on('pageerror',lambda e:pg.err.append(str(e)));return pg
    pg=page();pg.goto(URL)
    # 1. 자료와 강의안의 비용표
    ok(pg.evaluate('OQ')==Q,'총생산량 자료')
    for r in T7.split('|'):
        v=r.split();n=int(v[1]);c=C(n,72,200);s=pg.evaluate('n=>cost(n,72,200)',n)
        for k,t in zip(('q','mp','vc','fc','tc','atc','avc','afc','mc'),(v[0],*v[2:])):
            d=len(t.split('.')[1]) if '.' in t else 0;x=Fr(200) if k=='fc' else Fr(c[k])*(Fr(1));e=Fr(s[k]).limit_denominator(10**7)
            ok(abs(float(x)-float(t))<=.5000001*10**-d,f'7번 표 {n}명 {k} 따로 계산 {float(x)} {t}');ok(abs(s[k]-float(t))<=.5000001*10**-d,f'7번 표 {n}명 {k} 화면 {s[k]} {t}')
    # 2. 모든 조건: 값과 가장 낮은 점
    W=range(54,109,2);F=range(0,401,50);k=0
    for w,fc in itertools.product(W,F):
        R=pg.evaluate('([w,fc])=>({l:lowest(w,fc),v:lowest(w,0),c:Array.from({length:40},(_,n)=>cost(n,w,fc))})',[w,fc]);ok(R['l']==low(w,fc) and R['v']==low(w,0)==5,f'가장 낮은 점 {w},{fc} {R["l"]} {low(w,fc)}');k+=1
        for n in range(40):
            c=C(n,w,fc);s=R['c'][n]
            for z in ('q','mp','vc','tc','atc','avc','afc','mc'):ok((s[z] is None)==(c[z] is None) and (c[z] is None or abs(s[z]-float(c[z]))<1e-9),f'{w},{fc},{n} {z}')
            if n:ok(abs(s['atc']-s['avc']-s['afc'])<1e-12 and s['tc']==s['vc']+s['fc'],f'{w},{fc},{n} 비용의 관계')
    print('일당·고정비용 조합',k,'× 근로자 40가지')
    # 3. 내 조건으로 예측: 정답과 설명
    m=0
    for w,fc in itertools.product(W,F):
        R=pg.evaluate("([w,fc])=>Array.from({length:37},(_,i)=>LESSON.own({...LESSON.base,n:i+1,w,fc},1).map(a=>[a.a,Object.values(a.fb)[0]]))",[w,fc])
        for i,a in enumerate(R):
            n=i+1;x,y=C(n,w,fc),C(n+1,w,fc);g=low(w,fc)-low(72,200);m+=1
            ok([z[0] for z in a]==[way(x['mc'],y['mc']),way(x['atc'],y['atc']),'eq' if not g else 'up' if g>0 else 'dn'],f'정답 {w},{fc},{n} {a}')
            ok((y['mc']>x['atc'])==(y['atc']>x['atc']) and (y['mc']>y['atc'])==(y['atc']>x['atc']),f'한계와 평균 {w},{fc},{n}')
            t=a[1][1];u=[num(z) for z in re.findall(r'[\d,.]+(?=원)',t)];ok(abs(u[0]-float(y['mc'])*1000)<.51 and abs(u[1]-float(x['atc'])*1000)<.051 and abs(u[2]-float(y['atc'])*1000)<.051,f'설명의 숫자 {t}');ok(('높다' in t)==(y['atc']>x['atc']),f'설명의 방향 {t}')
            ok(not re.search(r'NaN|undefined|–',str(a)),f'설명 {a}')
    print('내 조건: 비용곡선',m);m=0
    for a,b in itertools.product(range(13),range(13)):
        a_,b_=Fr(a,2),Fr(b,2);m2=Fr(4,2);m3=(4+a_)/3;m4=(4+a_+b_)/4;R=pg.evaluate("([a,b])=>LESSON.own({...LESSON.base,view:2,a,b},2).map(x=>[x.a,Object.values(x.fb)[0]])",[a/2,b/2]);m+=1
        ok([x[0] for x in R]==[way(m2,m3),way(m3,m4)],f'평균 정답 {a},{b} {R}')
        for (z,t),(v,pv,q) in zip(R,((a_,m2,m3),(b_,m3,m4))):
            u=[num(x) for x in re.findall(r'[\d,.]+(?=원)',t)];ok(abs(u[0]-float(v)*1000)<.51 and (z=='eq' and '같다' in t or abs(u[1]-float(pv)*1000)<.51 and abs(u[2]-float(q)*1000)<.51),f'평균 설명 {a},{b} {t}')
    print('내 조건: 간식 가격',m)
    # 4. 화면의 표와 그래프
    pg.click('.modes [data-mode="free"]');m=0
    for w,fc,n in [(w,fc,n) for w in (54,62,72,78,90,108) for fc in (0,100,200,300,400) for n in range(40)]:
        g=pg.evaluate("o=>{labTest.setFree(o);return[[...document.querySelectorAll('#tb tr')].map(r=>[...r.children].map(c=>c.textContent)),document.querySelector('#st').textContent,document.querySelector('#c3').textContent]}",dict(view=1,w=w,fc=fc,n=n));m+=1;tb,st,c3=g;c=C(n,w,fc);cur=tb[1 if n else 0]
        ok(num(cur[1])==c['q'] and abs(num(cur[2])*10-float(c['vc']))<.51 and abs(num(cur[4])*10-float(c['tc']))<.51,f'표 {w},{fc},{n} {cur}')
        if n:
            y=C(n-1,w,fc);ok(abs(num(cur[5])-float(c['avc'])*1000)<.051 and abs(num(cur[6])-float(c['atc'])*1000)<.051,f'표의 평균 {w},{fc},{n} {cur}');ok(num(tb[2][1])==c['q']-y['q'],f'차이 {tb[2]}')
            if n>1:ok(('상승' if c['atc']>y['atc'] else '하락') in tb[2][6] and (tb[0][6]!=cur[6]),f'평균총비용의 방향 {w},{fc},{n} {tb}');ok((('상승' if c['avc']>y['avc'] else '하락') in tb[2][5]) and tb[0][5]!=cur[5],f'평균가변비용의 방향 {w},{fc},{n} {tb}')
            if n<39:ok(abs(num(st.split('=')[-1])-float(c['mc'])*1000)<.51 and all(k in c3 for k in ('MC','ATC','AVC','AFC')),f'한계비용 {st}')
            else:ok('뜻이 없다' in st,f'39명 {st}')
        else:ok('평균비용이 없다' in st,'0명')
    print('표와 그래프',m)
    for w,h in ((1366,768),(390,844)):
        pg.set_viewport_size({'width':w,'height':h});bad=[];pg.click('.modes [data-mode="free"]')
        for v,L in ((1,[dict(w=a,fc=b,n=n) for a in (54,72,108) for b in (0,50,200,400) for n in range(40)]),(2,[dict(a=a/2,b=b/2,m=m) for a in range(13) for b in range(13) for m in (2,3,4)])):
            pg.click(f'[data-view="{v}"]')
            for o in L:pg.evaluate('o=>labTest.setFree(o)',o);z=pg.evaluate(CLASH);z and bad.append((v,o,z))
        ok(not bad,f'{w} 이름 겹침·잘림 {len(bad)}: {bad[:12]}')
    # 5. 문제에 적은 숫자
    c=lambda n,w=72,fc=200:C(n,w,fc);r=lambda v,d=0:float(rnd(v*1000,d))
    ok([Q[20],Q[30],c(20)['mp'],c(30)['mp']]==[1564,1833,39,18],'1번');ok([r(c(6,72,300)['mc']),r(c(10,72,300)['mc']),r(c(10,72,300)['atc'],1),c(6)['mp'],c(10)['mp']]==[679,900,1001.0,106,80],'4번');ok([r(c(11,72,300)['mc']),r(c(12,72,300)['mc']),r(c(11,72,300)['atc'],1),r(c(12,72,300)['atc'],1)]==[986,1043,1000.0,1002.6],'5번');ok([Q[low(72,200)],Q[low(72,100)],Q[low(90,200)],Q[low(90,0)],Q[low(72,0)]]==[1019,854,939,558,558],'6·7번')
    # 6. 단계별 설명: 문장의 숫자, 강의 문제와 겹치지 않는지, 움직임
    pg.set_viewport_size({'width':1366,'height':768})
    used=pg.evaluate('LESSON.quiz.filter(q=>(q.from?.view??1)===1).flatMap((q,i)=>[...(q.low?[]:[q.from||{}]),q.set,...(q.cases||[]).map(c=>c[1])].map(x=>({...LESSON.base,...q.from,...x}))).map(s=>[s.n,s.w,s.fc])');ok(not [u for u in used if u[1]==72 and u[2]==200 and u[0]<=17],f'설명의 조건이 문제에 있음 {used}')
    WANT={1:['27만 2천','100개','2,720원'],2:['107개','673원'],4:['123개','585원'],5:['632원','649원','645원'],10:['900원','903.1원','902.8원'],17:[]};stops=pg.evaluate('LESSON.stops.map(s=>s.n)');ok(stops==list(WANT),f'멈추는 곳 {stops}')
    ok([r(c(1)['atc']),r(c(2)['mc']),r(c(4)['mc']),r(c(5)['mc']),r(c(4)['avc']),r(c(5)['avc']),r(c(10)['mc']),r(c(9)['atc'],1),r(c(10)['atc'],1)]==[2720,673,585,632,649,645,900,903.1,902.8],'설명의 숫자');ok(all(c(n)['atc']>c(n-1)['atc'] and c(n)['avc']>c(n-1)['avc'] for n in range(11,18)),'11~17명째 두 평균의 상승')
    pg.goto(URL+'?mode=show')
    for i,n in enumerate(stops):
        t=pg.inner_text('.stt');ok(f'{i+1} / 6' in pg.inner_text('.stn') and all(x in t for x in WANT[n]) and pg.evaluate('S.n')==n,f'단계 {i+1} {t}');ok(pg.locator('.stl li').count()==i+1,'지나온 곳');ok(pg.locator('#r-n').is_disabled(),'잠금')
        for w,h in ((1366,768),(1440,900),(1080,1760),(760,850),(390,844)):
            pg.set_viewport_size({'width':w,'height':h});pg.wait_for_timeout(60);o=pg.evaluate(OVER);ok(o['x']<=2 and not o['bad'] and not o['txt'] and not o['nan'] and (w<1366 or max(o['side'],o['ctrl'],o['y'],o['mid'])<=2),f'단계 {i+1} {w} {o}')
            if A.shots:pathlib.Path(A.shots).mkdir(parents=True,exist_ok=True);pg.screenshot(path=f'{A.shots}/show{i+1}-{w}.png',full_page=w<1000)
        pg.set_viewport_size({'width':1366,'height':768})
        if i<5:pg.keyboard.press('PageDown') if i%2 else pg.click('[data-walk="1"]')
    pg.click('#pred .main');ok(pg.evaluate('App.mode+App.q+App.done.size')=='quiz00' and pg.locator('#res').is_hidden() and pg.inner_text('#show')=='단계별 설명','설명에서 강의 문제로')
    for to in ('own','free'):
        pg.click('#show');pg.keyboard.press('ArrowRight');pg.click(f'.modes [data-mode="{to}"]');ok(pg.evaluate('App.mode')==to and pg.locator('#show[aria-pressed=false]').count()==1,f'설명에서 {to}')
    pg.click('#show');pg.keyboard.press('ArrowRight');pg.keyboard.press('ArrowLeft');pg.keyboard.press('ArrowLeft');ok('1 / 6' in pg.inner_text('.stn'),'방향키');pg.click('[data-ui=reset]');ok(pg.evaluate('App.mode')=='quiz','설명에서 초기화');ok(not pg.err,str(pg.err));pg.close()
    pg=page(motion='no-preference');pg.goto(URL+'?mode=show');rest=lambda:pg.wait_for_function('!Walk.on');rest();ok(pg.evaluate('S.n')==1,'1명에서 멈춤')
    for _ in range(3):pg.keyboard.press('PageDown');rest()
    pg.keyboard.press('PageDown')
    seen=set()
    for _ in range(60):seen.add(pg.evaluate('S.n'));pg.wait_for_timeout(45)
    ok(seen=={5,6,7,8,9,10},f'한 명씩 늘기 {seen}');pg.keyboard.press('PageDown');pg.wait_for_timeout(600);z=pg.evaluate('S.n');pg.keyboard.press('PageDown');pg.wait_for_timeout(60);ok(10<=z<17 and pg.evaluate('S.n')==17 and '6 / 6' in pg.inner_text('.stn'),f'움직이는 중에 누르면 바로 멈출 곳으로 {z}')
    pg.click('#show');pg.click('.mn [data-q="3"]');b=pg.evaluate('JSON.stringify(S)');pg.wait_for_timeout(500);ok(pg.evaluate('JSON.stringify(S)')==b,'설명을 닫은 뒤에 움직임이 남음');[pg.click(f'[data-j="{j}"]') for j in range(3)];pg.click('#chk');pg.wait_for_timeout(1500);ok(pg.evaluate('S.n')==10,'4번 움직임');ok(not pg.err,str(pg.err));pg.close()
    # 7. 활동과 화면(공통 검수와 같은 기준)
    for w,h in [(1366,768),(1440,900),(1300,900),(1080,1760),(1024,1366),(1000,850),(760,850),(390,844)]:
        pg=page(w,h);pg.goto(URL);pg.wait_for_timeout(150)
        def look(tag):
            pg.wait_for_timeout(50);o=pg.evaluate(OVER);ok(not o['nan'] and o['x']<=2 and not o['bad'] and not o['txt'],f'{w} {tag} {o}')
            if w>=1366 and tag.endswith('x') and max(o['side'],o['ctrl'])>2:note.append(f'{w}x{h} {tag} 오른쪽 패널 안에서 {o["side"]}px 스크롤')
            elif w>=1366:ok(max(o['y'],o['side'],o['ctrl'],o['mid'])<=2,f'{w}x{h} {tag} 한 화면 초과 {o}')
            if h>w>=1000:q=pg.evaluate('[...document.querySelectorAll("#mid .ch")].filter(e=>e.offsetParent).map(e=>e.clientHeight/e.clientWidth)');ok(q and max(q)<=1.25,f'{w} {tag} 비율 {q}');ok(w!=1080 or o['y']<=2,f'{w}x{h} {tag} 세로 화면 초과 {o["y"]}')
            z=pg.evaluate(CLASH);ok(not z,f'{w} {tag} 이름 겹침 {z}');z=pg.evaluate('[...document.querySelectorAll("#mid .ch")].filter(e=>e.offsetParent&&e.firstChild).map(e=>Math.abs(e.clientHeight-e.firstChild.clientHeight))');ok(max(z)<=1,f'{w} {tag} 그래프 높이 {z}')
            if A.shots:pathlib.Path(A.shots).mkdir(parents=True,exist_ok=True);pg.screenshot(path=f'{A.shots}/{w}-{tag}.png',full_page=w<1000)
        for q,wrong in itertools.product(range(7),(0,1)):
            if q or wrong:pg.click(f'.mn [data-q="{q}"]')
            asks=pg.evaluate('q=>LESSON.quiz[q].ask.map(a=>[a.a,a.o||["up","eq","dn"],Object.keys(a.fb||{}),a.n])',q);ok(pg.locator('#res').is_hidden(),f'문제{q+1} 예측 전 결과 노출');look(f'q{q+1}pre')
            for j,(a,o,fb,_) in enumerate(asks):ok(set(o)-{a}==set(fb),f'문제{q+1} 오답 설명');pg.click(f'[data-j="{j}"][data-o="{next(v for v in o if v!=a) if wrong else a}"]')
            pg.click('#chk');pg.wait_for_timeout(40);t=pg.inner_text('main');ok('달러' not in t and '천원' not in t,f'문제{q+1} 단위');ok(not re.search(r'원(로|와|가|는|를)(?![가-힣])',t),f'문제{q+1} 조사');ok(f'예측 {len(asks)}개 중 {0 if wrong else len(asks)}개' in pg.inner_text('.why'),f'문제{q+1} 채점')
            got=[x for t in pg.locator('.fb b').all_inner_texts() for x in t.rstrip(':').split(', ')];ok(sorted(got)==(sorted(a[3] for a in asks) if wrong else []),f'문제{q+1} 설명 항목 {got}');look(f'q{q+1}{"x" if wrong else "o"}')
            if not wrong:
                for i in range(pg.locator('[data-case]').count()):pg.locator('[data-case]').nth(i).click();look(f'q{q+1}case{i}')
        # 화면이 보여 주는 결과와 정답이 맞는지
        pg.click('.modes [data-mode="own"]')
        for v in (1,2):
            pg.click(f'[data-view="{v}"]');b=pg.evaluate('JSON.stringify(labTest.S)');k=pg.evaluate('sliders()[0].k');e=pg.locator(f'#n-{k}');e.fill(str(pg.evaluate('sliders()[0].min')));e.press('Tab');ok(pg.evaluate('JSON.stringify(labTest.S)')==b,'예측 전 그래프가 움직임')
            if v==1:t=pg.inner_text('#m1c')+pg.inner_text('#c3');ok('?' in t and 'MC' not in pg.inner_text('#c3') and not re.search(r'\d원',t),f'예측 전 비용 노출 {t}')
            look(f'own{v}a')
            for j in range(pg.locator('#pred .seg').count()):pg.locator(f'[data-j="{j}"]').first.click()
            pg.click('#chk');look(f'own{v}b');ok(pg.evaluate('JSON.stringify(labTest.S)')!=b,'확인 후 그대로')
            for i in range(4):pg.click('#pred [data-draw]');look(f'own{v}c');[pg.locator(f'[data-j="{j}"]').first.click() for j in range(pg.locator('#pred .seg').count())];pg.click('#chk');look(f'own{v}dx')
        pg.click('.modes [data-mode="free"]')
        for v in (1,2):
            pg.click(f'[data-view="{v}"]');ks=pg.evaluate('sliders().map(c=>[c.k,c.min/(c.m||1),c.max/(c.m||1)])')
            for i,cb in enumerate(itertools.product(*[(a,b) for _,a,b in ks])):pg.evaluate('o=>labTest.setFree(o)',dict(zip([k[0] for k in ks],cb)));look(f'free{v}{i}')
            for i in range(pg.locator('[data-ev]').count()):pg.locator('[data-ev]').nth(i).click();look(f'free{v}ev{i}')
        pg.click('[data-view="1"]');pg.evaluate('labTest.setFree({n:38})');pg.click('#one');pg.click('#one');ok(pg.evaluate('S.n')==39,'한 명 더 고용')
        for u in ('large','detail'):pg.click(f'[data-ui={u}]');pg.wait_for_timeout(80);ok(pg.evaluate(OVER)['x']<=2,f'{w} {u} 가로 넘침')
        if A.shots:pg.screenshot(path=f'{A.shots}/{w}-detail.png',full_page=True)
        ok(pg.locator('#explain').is_visible(),'상세 설명');pg.click('[data-ui=reset]');ok(pg.evaluate('labTest.log.length===0&&labTest.App.mode==="quiz"&&JSON.stringify(labTest.S)===JSON.stringify(LESSON.base)'),'초기화');ok(not pg.err,f'{w} {pg.err}');pg.close()
    br.close()
print('\n'.join(note));print(json.dumps({'확인':n_ok,'실패':len(fail)},ensure_ascii=False));raise SystemExit(1 if fail else 0)
