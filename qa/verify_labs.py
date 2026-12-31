"""예측–확인 실습 검수. 사용: python qa/verify_labs.py [--only 템플릿,템플릿] [--shots 폴더]
템플릿마다 독립 검산을 model_<이름>(pg) 함수로 적는다(이름의 -는 _로 바꾼다). 목록은 src/build.py의 LABS에서 읽으므로 따로 적지 않는다.
화면이 실제로 쓰는 계산 함수(labTest)의 결과를, 여기서 따로 구현한 모형과 비교한다."""
import argparse,bisect as B,http.server,itertools,json,math,pathlib,sys,threading,functools
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1];sys.path.insert(0,str(ROOT/'src'))
from build import LABS
ap=argparse.ArgumentParser();ap.add_argument('--shots');ap.add_argument('--wide',action='store_true',help='글자 폭이 넓은 글꼴을 흉내 낸다');ap.add_argument('--only',default='',help='쉼표로 적은 템플릿만 검수한다. 비우면 모두 검수한다');A=ap.parse_args();fail=[];note=[]
SLUGS=A.only.split(',') if A.only else [*LABS]
if set(SLUGS)-set(LABS):raise SystemExit('없는 템플릿: '+', '.join(set(SLUGS)-set(LABS)))
def ok(c,m):
    if not c:fail.append(m);print('FAIL',m)
# ── 독립 모형 ──────────────────────────────────────
def pchip(x,y):
    n=len(x);h=[x[i+1]-x[i] for i in range(n-1)];d=[(y[i+1]-y[i])/h[i] for i in range(n-1)];m=[d[0]]+[0]*(n-2)+[d[-1]]
    for i in range(1,n-1):
        if d[i-1]*d[i]>0:
            a,b=2*h[i]+h[i-1],h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i])
    def f(v):
        if v<=x[0]:return y[0]+m[0]*(v-x[0])
        if v>=x[-1]:return y[-1]+m[-1]*(v-x[-1])
        i=B.bisect_right(x,v)-1;t=(v-x[i])/h[i];u=1-t
        return u*u*(1+2*t)*y[i]+t*u*u*h[i]*m[i]+t*t*(3-2*t)*y[i+1]-t*t*u*h[i]*m[i+1]
    return f
def root(f,a,b):
    fa=f(a)
    for _ in range(80):
        c=(a+b)/2
        if (f(c)>0)==(fa>0):a=c
        else:b=c
    return (a+b)/2
D=pchip([10,20,30,35,50,70,90,110],[78,63,51,46,35,25,17,11]);SS=pchip([5,17,35,50,70,85,110],[5,15,28,35,43,47,52])
def eq(d,s):
    p=root(lambda p:D(p)+d-SS(p)-s,8,110);return p,D(p)+d
Tj=[0,160,310,410,490,520,530,533,535];Ts=[0,100,185,260,325,385,435,480,520]
def bundle(pj,ps,m):return max(((Tj[j]+Ts[s],-(pj*j+ps*s),j,s) for j in range(9) for s in range(9) if pj*j+ps*s<=m))
OUT=[0,100,207,321,444,558,664,762,854,939,1019,1092,1161,1225,1284,1339,1390,1438,1483,1525,1564,1600,1633,1665,1695,1723,1749,1773,1795,1815,1833]
raw=[72/(OUT[i+1]-OUT[i]) for i in range(30)];mid=[(OUT[i+1]+OUT[i])/2 for i in range(30)]
mc=pchip(mid,[v if i<8 or i>28 else (raw[i-1]+2*v+raw[i+1])/4 for i,v in enumerate(raw)])
CUM=[0.]
for q in range(1,1801):CUM.append(CUM[-1]+mc(q-.5))   # 1개 단위 중점합: 화면의 심슨 적분과 다른 방법
def firm(p,w,fc):
    """이윤을 1개 단위로 전수 비교한다."""
    k=w/72;q=max(range(1801),key=lambda q:p*q-k*CUM[q]-fc);return (q,p*q-k*CUM[q]-fc)
sgn=lambda a,b,d:'eq' if round(b-a,9)==0 or f'{a:.{d}f}'==f'{b:.{d}f}' else 'up' if b>a else 'dn'
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(ROOT)));threading.Thread(target=srv.serve_forever,daemon=True).start()
BASE=f'http://127.0.0.1:{srv.server_port}/'
OVER="""()=>{const d=document.documentElement,bad=[];document.querySelectorAll('main button,main p,main td,main th,main label').forEach(e=>{if(e.offsetParent&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline')bad.push(e.textContent.slice(0,30))});
 const txt=[...document.querySelectorAll('.ch svg text')].filter(t=>{if(!t.getClientRects().length)return false;const r=t.getBoundingClientRect(),b=t.ownerSVGElement.getBoundingClientRect();return r.right>b.right+3||r.left<b.left-3||r.top<b.top-4}).map(t=>t.textContent);
 return{x:d.scrollWidth-innerWidth,y:d.scrollHeight-innerHeight,side:document.querySelector('#side').scrollHeight-document.querySelector('#side').clientHeight,ctrl:document.querySelector('#ctrl').scrollHeight-document.querySelector('#ctrl').clientHeight,bad,txt,nan:/NaN|undefined|Infinity/.test(document.querySelector('main').innerHTML)}}"""
# ── 1. 수치: 화면의 계산과 독립 계산. 템플릿마다 새 쪽(1440×900)을 받아 자기 화면만 연다 ──
def model_equilibrium(pg):
    # 1장 마트: 손님 한 명마다 다른 줄의 맨 뒤로 옮겨 보고, 옮긴 뒤의 시간을 다시 세어 비교한다(화면의 공식과 다른 방법)
    pg.goto(BASE+'equilibrium.html');n=0
    def done(lane,pos,t):return sum(t if lane==3 else 2 for _ in range(pos+1))
    def movers(q,t):
        out=[0]*4
        for i in range(4):
            for p in range(q[i]):
                if any(done(j,q[j],t)<done(i,p,t) for j in range(4) if j!=i):out[i]+=1
        return out
    ok(movers([3,3,3,3],2)==[0]*4 and movers([1,4,2,5],2)==[0,2,0,3],'강의안 1장 그림의 균형과 불균형')
    for t in range(1,5):
        Q=[q for q in itertools.product(range(9),repeat=4) if sum(q)<=20 and (sum(q)%3==t%3 or max(q)-min(q)<3)]
        R=pg.evaluate('([Q,t])=>Q.map(q=>{const [n1,n2,n3,n4]=q,b=labTest.queue(q,t),e=labTest.settle(q,t),o=LESSON.own({n1,n2,n3,n4,t},1);return[b.want.map(w=>w.filter(Boolean).length),e.n,o.map(a=>a.a),o.flatMap(a=>Object.values(a.fb)).join(" "),e.c]})',[Q,t])
        for q,(w,e,a,f,c) in zip(Q,R):
            m=movers(q,t);n+=1;ok(w==m,f'마트 옮길 손님 {q},{t}: {w} {m}');ok(sum(e)==sum(q) and not any(movers(e,t)) and c<100,f'마트 균형 {q},{t}: {e}')
            j=[done(i,q[i],t) for i in range(4)];b=[i for i in range(4) if j[i]==min(j)];ok(a==['균형이 아니다' if any(m) else '균형이다',['없다','한 줄','두 줄 이상'][min(2,sum(map(bool,m)))],'같다' if len(b)>1 else f'{b[0]+1}번'],f'1장 마트 정답 {q},{t}: {a}');ok(not __import__('re').search(r'NaN|undefined|0번',f),f'1장 마트 설명 {q},{t} {f}')
    print('1장 마트 배치',n);n=0
    # 1장 고속도로: 균형은 이분법, 평균이 가장 짧은 배분은 1대씩 바꾸며 찾는다
    for x,w,be in itertools.product([i*.5 for i in range(21)],(.5,1,1.5,2),(0,2.5,5)):
        j1=lambda z:20+z*10/w;j2=lambda z:60+be*(10-z);av=lambda z:(z*j1(z)+(10-z)*j2(z))/10
        e=root(lambda z:j1(z)-j2(z),0,10) if j1(10)>j2(10) else 10;best=min(range(10001),key=lambda i:av(i/1000))/1000
        g=pg.evaluate('([x,w,be])=>{const r=labTest.road(x,w,be),o=LESSON.own({x,w,be},2);return[[r.xe,r.te,r.ae,r.t1,r.t2,r.a],r.xo,r.ao,o.map(a=>a.a),o.flatMap(a=>Object.values(a.fb)).join(" ")]}',[x,w,be]);n+=1
        ok(all(abs(a-b)<1e-6 for a,b in zip(g[0],[e,j1(e),av(e),j1(x),j2(x),av(x)])),f'고속도로 {x},{w},{be}: {g[0]}');ok(abs(g[1]-best)<.0011 and abs(g[2]-av(best))<1e-3 and e>best,f'평균이 가장 짧은 배분 {w},{be}: {g[1]} {best}')
        d=j1(x)-j2(x);ok(g[3]==['옮기지 않는다' if abs(d)<1e-6 else '중부2로' if d>0 else '중부1로',sgn(j1(x),j1(e),1),sgn(av(x),av(e),1)],f'1장 고속도로 정답 {x},{w},{be}: {g[3]}');ok(not __import__('re').search(r'NaN|undefined',g[4]),'1장 고속도로 설명')
    print('1장 고속도로 조건',n);n=0
    # 1장 청소: 룸메이트를 한 명씩 두고 편익·수고·주고받는 돈을 모두 더해, 한 명이 선택을 바꾼 결과를 비교한다
    def pay(act,c,s):
        n_=len(act);v=[float(sum(act))]*n_
        for i in range(n_):
            if act[i]:
                v[i]-=c
                for j in range(n_):v[j]-=s;v[i]+=s
        return v
    for m,k,ci,si in itertools.product(range(1,9),range(0,9),range(1,13),range(0,5)):
        if k>m:continue
        c,s=ci*.5,si*.25;act=[1]*k+[0]*(m-k);v=pay(act,c,s);dev=[]
        for i in range(m):z=act[:];z[i]=1-z[i];dev.append(pay(z,c,s)[i]-v[i])
        cur=act[:]
        for _ in range(3):
            for i in range(m):
                z=cur[:];z[i]=1-z[i]
                if pay(z,c,s)[i]>pay(cur,c,s)[i]+1e-9:cur=z
        g=pg.evaluate('([k,n,c,s])=>{const r=labTest.room(k,n,c,s),o=LESSON.own({k,n,c,s},3);return[k?r.y:null,k<n?r.o:null,r.mv,r.ke,r.tot(k),o.map(a=>a.a),o.flatMap(a=>Object.values(a.fb)).join(" ")]}',[k,m,c,s]);n+=1
        ok((k==0 or abs(g[0]-v[0])<1e-9) and (k==m or abs(g[1]-v[-1])<1e-9) and g[2]==sum(d>1e-9 for d in dev) and g[3]==sum(cur) and abs(g[4]-sum(v))<1e-9,f'청소 {k},{m},{c},{s}: {g[:5]} {v} {dev} {cur}')
        one=pay([1]+[0]*(m-1),c,s)[0];al=sum(pay([1]*m,c,s));ok(g[5]==['eq' if abs(one)<1e-9 else 'up' if one>0 else 'dn','지금 그대로' if abs(one)<1e-9 else '모두' if one>0 else '없다','eq' if abs(al)<1e-9 else 'up' if al>0 else 'dn'],f'1장 청소 정답 {k},{m},{c},{s}: {g[5]}');ok(not __import__('re').search(r'NaN|undefined',g[6]),'1장 청소 설명')
    print('1장 청소 조건',n)
    # 1장 강의 문제: 확인한 뒤의 상태가 문제의 설명대로 균형인지(1번은 그대로 균형, 5번은 균형이 아님) 따로 계산한다
    Z=pg.evaluate('LESSON.quiz.map(q=>({...LESSON.base,...q.set}))');ok([not any(movers([z[f'n{i}'] for i in range(1,5)],z['t'])) for z in Z[:2]]==[True,True],'1장 1·2번 균형');ok(pg.evaluate('labTest.settle([5,5,5,5],1).n')==[4,4,4,8] and pg.evaluate('labTest.settle([5,5,5,5],4).n')==[6,6,5,3],'1장 2번 옮긴 결과')
    ok([abs(20+10*z['x']/z['w']-60)<1e-9 for z in Z[2:5]]==[True,True,False],'1장 3·4·5번 균형');ok([z['k'] for z in Z[5:]]==[0,5] and pay([1]*4+[0],3,0)[4]==4 and pay([1]*5,3,1)==[2]*5 and pay([1,0,0,0,0],3,.5)[0]==0,'1장 6·7번')
    # 1장: 조건 전체에서 그림의 이름이 잘리거나 겹치지 않는지 확인한다
    for w in (1366,390):
        pg.set_viewport_size({'width':w,'height':768 if w>999 else 900});pg.click('text=자유 조정')
        for v in (1,2,3):
            pg.click(f'[data-view="{v}"]')
            bad=pg.evaluate("""v=>{const R=[],out=[];if(v===1)for(const t of[1,2,4])for(const n of[[0,0,0,0],[8,8,4,0],[1,4,2,5],[0,0,0,8],[8,0,8,4],[5,5,5,5],[3,3,3,3],[4,4,4,8]])R.push({n1:n[0],n2:n[1],n3:n[2],n4:n[3],t});
              if(v===2)for(let x=0;x<=10;x+=.5)for(const w of[.5,1,1.5,2])for(const be of[0,2.5,5])R.push({x,w,be});if(v===3)for(let n=1;n<=8;n++)for(let k=0;k<=n;k++)for(const c of[.5,3,6])for(const s of[0,.25,1])R.push({k,n,c,s});
              for(const o of R){labTest.setFree(o);for(const g of document.querySelectorAll('#c1 svg,#c2 svg')){if(!g.getClientRects().length)continue;const B=g.getBoundingClientRect(),L=[...g.querySelectorAll('text:not(.tick):not(.ax)')].map(e=>[e.textContent,e.getBoundingClientRect()]);
               L.forEach(([n,r],i)=>{if(r.right>B.right+2||r.left<B.left-2||r.top<B.top-2||r.bottom>B.bottom+3)out.push([JSON.stringify(o),n,'잘림']);L.slice(i+1).forEach(([m,q])=>{const a=Math.min(r.right,q.right)-Math.max(r.left,q.left),b=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(a>3&&b>5)out.push([JSON.stringify(o),n,m]);});});}}return out;}""",v)
            ok(not bad,f'1장 보기{v} {w} 이름 겹침·잘림 {len(bad)}: {bad[:12]}')
    # 1장: 한 명씩 옮기기와 균형까지, 손님과 룸메이트 수의 한도
    pg.set_viewport_size({'width':1366,'height':768});pg.click('[data-view="1"]');pg.evaluate("labTest.setFree({n1:1,n2:4,n3:2,n4:5,t:2})")
    for want in ([2,4,2,4],[3,3,2,4],[3,3,3,3]):pg.click('#mv1');pg.wait_for_timeout(60);ok(pg.evaluate('[S.n1,S.n2,S.n3,S.n4]')==want,f'한 명 옮기기 {want}')
    ok(pg.is_disabled('#mv1') and '한 명도 없다' in pg.inner_text('#st'),'균형에서 단추 멈춤')
    for k in ('n1','n2','n3'):pg.fill(f'#n-{k}','8');pg.press(f'#n-{k}','Tab')
    ok(pg.evaluate('S.n1+S.n2+S.n3+S.n4')==20 and pg.locator('#zn').is_visible(),'손님 20명 한도');pg.click('[data-view="3"]');pg.fill('#n-n','2');pg.press('#n-n','Tab');ok(pg.evaluate('S.k')==2 and pg.input_value('#n-k')=='2','룸메이트 수의 한도');pg.click('#mvA');pg.wait_for_timeout(60);ok(pg.evaluate('S.k')==0,'청소 균형까지')
    # 1장 우르르 몰리기: 회차마다 손님을 따로 세어, 이득이 있는 손님만 옮겼는지와 균형에서 멈추는지 확인한다
    n=0
    for t in range(1,5):
        for q in ([1,4,2,5],[4,4,4,0],[0,0,0,8],[8,0,8,4],[2,4,3,4],[8,8,4,0],[1,0,0,1],[5,5,5,5]):
            for R in pg.evaluate('([q,t])=>Array.from({length:12},()=>labTest.rush(q,t))',[q,t]):
                cur=[list(range(sum(q[:i]),sum(q[:i+1]))) for i in range(4)];n+=1
                for k,r in enumerate(R):
                    c=[len(l) for l in cur];cost=lambda j:done(j,c[j],t);ok(r['from']==cur and r['n']==c and r['go'],f'몰리기 이어짐 {q},{t}')
                    for m in r['go']:ok(cur[m['i']][m['p']]==m['z'] and cost(m['j'])<done(m['i'],m['p'],t) and cost(m['j'])==min(cost(j) for j in range(4) if j!=m['i']),f'몰리기 이유 {q},{t}');ok(r['to'][m['j']][m['np']]==m['z'] and m['bad']==(done(m['j'],m['np'],t)>=done(m['i'],m['p'],t)),f'헛걸음 {q},{t}')
                    if k<2:ok(len(r['go'])==sum(movers(c,t)),f'처음 두 번은 모두 뜀 {q},{t}')
                    cur=r['to']
                ok(not any(movers([len(l) for l in cur],t)) and sorted(sum(cur,[]))==list(range(sum(q))) and len(R)<40,f'몰리기 끝이 균형 {q},{t} {len(R)}')
    print('1장 우르르 몰리기',n)
    pg.click('[data-view="1"]');pg.evaluate('labTest.setFree({n1:1,n2:4,n3:2,n4:5,t:2})');pg.click('#mvR');ok(pg.evaluate('arr(S).join()')=='3,3,3,3' and pg.locator('#c2').is_visible() and '한 명씩' in pg.inner_text('#st') and pg.inner_text('#mvR')=='손님 흩어 놓기','움직임 줄이기: 결과만 표시');pg.click('#mvR');ok(pg.evaluate('!queue(arr(S),S.t).eq&&arr(S).reduce((a,b)=>a+b)')==12 and pg.locator('#c2').is_hidden(),'손님 흩어 놓기')
    for w,h in ((1366,768),(390,844)):   # 실제로 움직이는 화면: 손님이 그림 밖으로 나가지 않고, 다른 조작을 하면 멈춘다
        mp=br.new_page(viewport={'width':w,'height':h});me=[];mp.on('pageerror',lambda e:me.append(str(e)));mp.goto(BASE+'equilibrium.html?mode=free');mp.evaluate('labTest.setFree({n1:1,n2:4,n3:2,n4:5,t:2})');mp.click('#mvR');out=0
        for i in range(12):
            mp.wait_for_timeout(180);g=mp.evaluate("(()=>{const B=document.querySelector('#c1').getBoundingClientRect(),P=[...document.querySelectorAll('#c1 svg>g')];return [P.length,P.filter(e=>{const r=e.getBoundingClientRect();return r.right>B.right+2||r.left<B.left-2||r.top<B.top-B.height*.06||r.bottom>B.bottom+B.height*.06}).length,document.documentElement.scrollWidth-innerWidth,!!LESSON.rush]})()");ok(g[0]==12 and not g[1] and g[2]<=2 and g[3],f'몰리기 화면 {w} {g}')
        mp.click('#mvR');ok(mp.evaluate('!LESSON.rush&&arr(S).reduce((a,b)=>a+b)===12'),f'멈추기 {w}')
        for how in ('mp.click(\'[data-view="2"]\')','mp.click(\'.modes [data-mode="quiz"]\')','mp.click("#mvA")','mp.click("[data-ui=reset]")','(mp.fill("#n-n1","2"),mp.press("#n-n1","Tab"))'):
            mp.click('.modes [data-mode="free"]');mp.click('[data-view="1"]');mp.evaluate('labTest.setFree({n1:1,n2:4,n3:2,n4:5,t:2})');mp.click('#mvR');mp.wait_for_timeout(700)
            if 'mvA' in how:ok(mp.is_disabled('#mvA'),'몰리는 동안 다른 이동 단추 멈춤');continue
            eval(how);ok(mp.evaluate('!LESSON.rush'),f'몰리기 중단 {how}');z=mp.evaluate('JSON.stringify(S)') if 'fill' in how else 0;mp.wait_for_timeout(300);ok(not z or z==mp.evaluate('JSON.stringify(S)'),'중단 뒤 그대로')
        ok(not me,f'몰리기 오류 {me}');mp.close()
    pg.click('[data-view="2"]');pg.evaluate('labTest.setFree({x:2,w:2,be:5})');pg.click('#mvA');pg.wait_for_timeout(60);ok(abs(pg.evaluate('S.x')-9)<1e-9 and pg.is_disabled('#mvA'),'고속도로 균형까지');pg.set_viewport_size({'width':1440,'height':900})
def model_market_shift(pg):
    pg.goto(BASE+'market-shift.html')
    n=0
    for d,s in itertools.product(range(-12,13),repeat=2):
        r=pg.evaluate('([d,s])=>{const p=labTest.eq(d,s);return[p,labTest.qD(p)+d,LESSON.own({d,s}).map(a=>a.a)]}',[d,s]);P,Q=eq(d,s);n+=1
        ok(abs(r[0]-P)<1e-6 and abs(r[1]-Q)<1e-6,f'균형 {d},{s}');ok(r[2]==[sgn(50,P,1),sgn(35,Q,1)],f'4장 정답 {d},{s} {r[2]} {P:.3f} {Q:.3f}')
    print('4장 이동 조합',n)
def model_consumer_choice(pg):
    pg.goto(BASE+'consumer-choice.html');n=0
    for pj,ps,m in itertools.product([25,50,75,100,125,150],[25,50],[200,250,300,350,400]):
        r=pg.evaluate('([pj,ps,m])=>{const b=labTest.best(pj,ps,m);return[b.j,b.s,b.u,LESSON.own({pj,ps,m}).map(a=>a.a)]}',[pj,ps,m]);u,c,j,s=bundle(pj,ps,m);n+=1
        ok(r[2]==u and r[:2]==[j,s],f'최적 묶음 {pj},{ps},{m}: {r} {j},{s},{u}');ok(r[3]==[sgn(3,j,0),sgn(6,s,0),sgn(845,u,0)],f'5장 정답 {pj},{ps},{m}')
    # 만원당 한계편익 표를 독립 계산과 비교한다(가격 1 = 천원)
    for pj,ps in itertools.product([25,50,75,100,125,150],[25,50]):
        pg.evaluate('o=>labTest.setFree(o)',dict(pj=pj,ps=ps,m=300));got=[[float(x) for x in r] for r in pg.evaluate("[...document.querySelectorAll('#mb tr')].slice(1).map(r=>[...r.cells].slice(1).map(c=>c.textContent))")]
        want=[[(T[i]-T[i-1])/(pr/10) for i in range(1,9)] for T,pr in ((Tj,pj),(Ts,ps))];ok(all(abs(a-b)<=.0501 for g,w in zip(got,want) for a,b in zip(g,w)),f'만원당 한계편익 {pj},{ps} {got}')
    print('5장 가격·소득 조합',n)
def model_elasticity(pg):
    # 5장 탄력성: 분수로 정의식을 그대로 계산해 화면의 값, 정답, 표, 음영의 넓이와 비교한다
    import re
    from fractions import Fraction as Fr
    pg.set_viewport_size({'width':1366,'height':768});pg.goto(BASE+'elasticity.html');n=0
    def arc5(p,q,P,Q):return (Fr(abs(Q-q))/((Q+q)/Fr(2)))/(Fr(abs(P-p))/((P+p)/Fr(2)))
    def start5(p,q,P,Q):return (Fr(abs(Q-q))/q)/(Fr(abs(P-p))/p)
    way=lambda a,b:'eq' if a==b else 'up' if b>a else 'dn';jq=lambda p:5-Fr(2,5)*p;mq=lambda e,p:20*(1-e*(p-1))
    H=Fr(1,2);ok([jq(Fr(k,2)) for k in (5,10,15,20,25)]==[4,3,2,1,0] and start5(5*H,4,5,3)==Fr(1,4) and start5(5,3,5*H,4)==Fr(2,3) and arc5(5*H,4,5,3)==Fr(3,7),'강의안 5장 14번 숫자')
    ok([int(P*mq(e,P)*10000) for e,P in ((Fr(2),Fr(11,10)),(H,Fr(11,10)),(Fr(1),Fr(11,10)),(Fr(1),Fr(101,100)))]==[176000,209000,198000,199980],'강의안 5장 16번 숫자')
    CATS={-1:'1보다 작다',0:'1이다',1:'1보다 크다'};AREA5="""()=>{const e=document.querySelector('#c1'),c=e.querySelector('clipPath rect'),W=+c.getAttribute('width'),H=+c.getAttribute('height')-2,k=S.view===2?80:84,R={};e.querySelectorAll('path[fill-opacity]').forEach(x=>{const P=x.getAttribute('d').slice(1,-1).split('L').map(z=>z.split(' ').map(Number));let A=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1];});R[x.getAttribute('fill')]=Math.abs(A/2)/W/H*k;});return R;}"""
    ZERO=re.compile(r'NaN|undefined|null|Infinity');diff=0
    def check5(tag,o,p,q,P,Q,want,k):
        g=pg.evaluate("""([o,v])=>{App.mode==='free'||labTest.setFree({});const b=v===2?labTest.mug(o.e,o.r):labTest.jean(o.p0,o.p1),a=LESSON.own(o,v);labTest.setFree({view:v,...o});return[[b.q,b.Q,b.R0,b.R1,b.gain,b.loss],b.e,a.map(x=>x.a),a.flatMap(x=>Object.values(x.fb)).join(' '),document.querySelector('main').textContent,[...document.querySelectorAll('#rt td')].map(x=>x.textContent),document.querySelector('#ev .chip b')?.textContent]}""",[o,2 if 'e' in o else 1])
        a=arc5(p,q,P,Q) if P!=p else None;lo,hi,s,l=min(p,P),max(p,P),min(q,Q),max(q,Q);gain,loss=((hi-lo)*s,lo*(l-s)) if P>p else (lo*(l-s),(hi-lo)*s)
        ok(all(abs(x-float(y))<1e-9 for x,y in zip(g[0],(q,Q,p*q,P*Q,gain,loss))) and (g[1] is None if a is None else abs(g[1]-float(a))<1e-9),f'{tag} 값 {g[:2]}');ok(gain-loss==P*Q-p*q,f'{tag} 늘고 준 금액')
        ok(g[2]==want(a),f'{tag} 정답 {g[2]} {want(a)}');ok(not ZERO.search(g[3]) and not ZERO.search(g[4]),f'{tag} 글 {g[3][:80]}')
        num=lambda t:float(t.replace(',','').replace('−','-'));ok(abs(num(g[5][10])-float(P*Q*k))<1e-6 and abs(num(g[5][6])-float(Q))<1e-6 and abs(num(g[5][9])-float(p*q*k))<1e-6,f'{tag} 표 {g[5]}')
        if a is not None:
            ok((a>1)==((P>p)==(P*Q<p*q)) if P*Q!=p*q else a==1,f'{tag} 호탄력성과 총수입의 방향');sh=num(g[6]);ok(abs(sh-float(a))<.0051 and (sh==1)==(a==1),f'{tag} 화면의 호탄력성 {g[6]} {float(a)}')
            z=pg.evaluate(AREA5);ok(abs(z.get('#b5521b',0)-float(gain))<.04 and abs(z.get('url(#hx)',0)-float(loss))<.04,f'{tag} 음영 {z} {float(gain)} {float(loss)}')
        return a
    pg.click('.modes [data-mode="free"]')
    for i,j in itertools.product(range(51),range(51)):
        p,P=Fr(i,4),Fr(j,4);q,Q=jq(p),jq(P);n+=1
        a=check5(f'5장 청바지 {i/4}→{j/4}',dict(p0=i/4,p1=j/4),p,q,P,Q,lambda a:[way(q,Q),'1이다' if a is None else CATS[(a>1)-(a<1)],way(p*q,P*Q)],1)
        if a is not None and p and q:diff+=((start5(p,q,P,Q)>1)-(start5(p,q,P,Q)<1))!=((a>1)-(a<1))
    print('5장 청바지 가격 조합',n,'· 처음 점 기준이면 방향이 어긋나는 경우',diff);n=0;diff=0;pg.click('[data-view="2"]')
    for i,r in itertools.product(range(31),range(-20,21)):
        e,P=Fr(i,10),1+Fr(r,100);Q=mq(e,P);n+=1
        a=check5(f'5장 머그컵 {i/10},{r}',dict(e=i/10,r=r),Fr(1),Fr(20),P,Q,lambda a:[way(20,Q),'같다' if not r or e==1 else '작다' if e<1 else '크다',way(20,P*Q)],10000)
        if a is not None:diff+=((a>1)-(a<1))!=((e>1)-(e<1))
    print('5장 머그컵 탄력성·가격 변화율 조합',n,'· 1만원에서 잰 값과 방향이 어긋나는 경우',diff)
    ok(max(range(12501),key=lambda k:Fr(k,1000)*jq(Fr(k,1000)))==6250 and Fr(25,4)*jq(Fr(25,4))==Fr(15625,1000),'5장 총수입이 가장 큰 가격')
    ok([float(x) for x in (jq(3),3*jq(3),jq(8),8*jq(8))]==[3.8,11.4,1.8,14.4] and [round(float(arc5(a,jq(a),b,jq(b))),2) for a,b in ((5,3),(10,8),(5,Fr(15,2)))]==[.47,2.57,1] and [int(P*mq(e,P)*10000) for e,P in ((Fr(2),Fr(9,10)),(H,Fr(9,10)),(Fr(0),Fr(6,5)),(Fr(1),Fr(9,10)),(H,Fr(6,5)),(Fr(2),Fr(6,5)),(Fr(9,10),Fr(6,5)),(Fr(9,10),Fr(21,20)))]==[216000,189000,240000,198000,216000,144000,196800,200550],'5장 탄력성 문제와 해설의 숫자')
    # 5장 탄력성: 조건 전체에서 그래프의 이름이 잘리거나 겹치지 않는지 확인한다
    for w in (1366,390):
        pg.set_viewport_size({'width':w,'height':768 if w>999 else 900})
        for v in (1,2):
            pg.click(f'[data-view="{v}"]');bad=pg.evaluate("""v=>{const R=[],out=[];if(v===1)for(let a=0;a<=12.5;a+=.5)for(let b=0;b<=12.5;b+=.25)R.push({p0:a,p1:b});else for(let e=0;e<=30;e+=2)for(let r=-20;r<=20;r+=2)R.push({e:e/10,r});
              for(const o of R){labTest.setFree(o);for(const g of document.querySelectorAll('#c1 svg,#pad svg')){const B=g.getBoundingClientRect(),L=[...g.querySelectorAll('text:not(.tick):not(.ax)')].map(e=>[e.textContent,e.getBoundingClientRect()]);
               L.forEach(([n,r],i)=>{if(r.right>B.right+2||r.left<B.left-2||r.top<B.top-2||r.bottom>B.bottom+2)out.push([JSON.stringify(o),n,'잘림']);L.slice(i+1).forEach(([m,q])=>{const a=Math.min(r.right,q.right)-Math.max(r.left,q.left),b=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(a>3&&b>5)out.push([JSON.stringify(o),n,m]);});});}}return out;}""",v)
            ok(not bad,f'5장 탄력성 보기{v} {w} 이름 겹침·잘림 {len(bad)}: {bad[:14]}')
    # 5장 탄력성: 가격이 그대로인 조건은 예측에서 고를 수 없고 이유를 알린다
    pg.set_viewport_size({'width':1366,'height':768});pg.click('.modes [data-mode="own"]');pg.fill('#n-e','1');pg.fill('#n-r','0');pg.press('#n-r','Tab');ok(pg.input_value('#n-r')=='1' and pg.locator('#zn').is_visible(),'5장 변화율 0 처리');pg.fill('#n-r','7');pg.press('#n-r','Tab');ok(pg.locator('#zn').is_hidden(),'5장 안내 사라짐')
    pg.click('[data-view="1"]')
    for a,b in (('p0','p1'),('p1','p0')):
        for v in ('5','12.5'):pg.fill(f'#n-{a}',v);pg.press(f'#n-{a}','Tab');pg.fill(f'#n-{b}',v);pg.press(f'#n-{b}','Tab');ok(pg.input_value(f'#n-{b}')==('5.25' if v=='5' else '12.25') and pg.locator('#zn').is_visible(),f'5장 같은 가격 처리 {b} {v}')
    ok(pg.locator('#padbox').is_hidden() and pg.locator('#key').is_hidden() and '호탄력성' not in pg.inner_text('#ev') and pg.locator('#c1 path[fill-opacity]').count()==0,'5장 예측 전에 답이 보임')
    # 5장 단계별 설명: 두 그래프와 막대의 숫자를 분수로 따로 계산한 값과 비교하고, 앞 단계의 값이 남는지, 강의 문제에 같은 조건이 없는지 확인한다
    pg.goto(BASE+'elasticity.html?mode=show');n=pg.evaluate('LESSON.steps.length');used=pg.evaluate('LESSON.quiz.flatMap(q=>[q.set,...(q.cases||[]).map(c=>c[1])].map(x=>{const s={...LESSON.base,...q.from,...x};return s.view===2?"m"+s.e+","+s.r:"j"+s.p0+","+s.p1}))')
    pp=lambda x:f'{round(float(x)*100)}%';f2=lambda x:f'{float(x):.2f}';num5=lambda x:f'{float(x):g}';ch5=lambda a,b,m:'변화 없음' if a==b else f'{m(abs(b-a))} '+('증가' if b>a else '감소');man=lambda x:f'{num5(x)}만원';won5=lambda x:f'{int(x*10000):,}원'
    PAIR=[(5*H,5)]*4+[(15*H,10),(5*H,10)];TXT=[['100%','25%','0.25'],['0.67'],['0.43'],['5만원'],['2.33','5만원'],['10만원','0.25','4로'],['176,000원','209,000원']]
    OV5="""()=>{const out=[];for(const id of ['s1','s2']){const g=document.querySelector('#'+id+' svg'),B=g.getBoundingClientRect(),L=[...g.querySelectorAll('text')].filter(e=>e.textContent.trim()&&!e.classList.contains('ax')).map(e=>[e.textContent,e.getBoundingClientRect()]);
      L.forEach(([n,r],i)=>{if(r.right>B.right+3||r.left<B.left-1||r.top<B.top-2||r.bottom>B.bottom+2)out.push([id,n,'잘림']);L.slice(i+1).forEach(([m,q])=>{const a=Math.min(r.right,q.right)-Math.max(r.left,q.left),b=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(a>2&&b>5)out.push([id,n,m]);});});}return out;}"""
    AR5="""id=>{const e=document.getElementById(id),c=e.querySelector('clipPath rect'),W=+c.getAttribute('width'),H=+c.getAttribute('height')-2,R={};e.querySelectorAll('path[fill-opacity]').forEach(x=>{const P=x.getAttribute('d').slice(1,-1).split('L').map(z=>z.split(' ').map(Number));let A=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1];});const f=x.getAttribute('fill');R[f[0]==='u'?'hx':f]=Math.abs(A/2)/W/H*(S.view===2?48:65);});return R;}"""
    ok(n==7,'5장 단계 수')
    for i in range(n):
        pg.wait_for_timeout(60);t=pg.inner_text('.stt');g=[pg.inner_text('#s1'),pg.inner_text('#s2')];rw=[pg.locator('#cmp .rw').nth(k).inner_text().split('\n') for k in range(pg.locator('#cmp .rw').count())];ok(f'{i+1} / {n}' in pg.inner_text('.stn') and all(x in t for x in TXT[i]),f'5장 단계 {i+1} 문장 {t}')
        if i<6:
            a,b=PAIR[i];D=[(a,jq(a),b,jq(b)),(b,jq(b),a,jq(a))];V=[start5(*D[0]),start5(*D[1]),arc5(*D[0])];ok(arc5(*D[0])==arc5(*D[1]),'호탄력성의 대칭')
            ok(['j%g,%g'%(x[0],x[2]) in used for x in D]==[False,False],f'5장 단계 {i+1}의 조건이 강의 문제에 있음')
            for k in range(3):ok((f2(V[k]) in rw[k])==(i>=k or i>=3) and ('?' in rw[k])==(i<k),f'5장 단계 {i+1} 막대 {k+1} {rw[k]}')
            for k,(p,q,P,Q) in enumerate(D):
                if i<3 and (k==0 or i>0):
                    dp,dq=((p+P)/Fr(2),(q+Q)/Fr(2)) if i==2 else (p,q);w=[f'{num5(abs(P-p))} ÷ {num5(dp)} = {pp(abs(P-p)/dp)}',f'{num5(abs(Q-q))} ÷ {num5(dq)} = {pp(abs(Q-q)/dq)}',f'{pp(abs(Q-q)/dq)} ÷ {pp(abs(P-p)/dp)} = {f2(V[2] if i==2 else V[k])}',f'평균 {num5(dp)}' if i==2 else f'기준 {num5(dp)}']
                    ok(all(x in g[k] for x in w) and '총수입' not in g[k],f'5장 단계 {i+1} 그래프 {k+1} {w} {g[k]}')
                if i>2:
                    lo,hi,s,l=min(p,P),max(p,P),min(q,Q),max(q,Q);z=pg.evaluate(AR5,f's{k+1}');gain,loss=((hi-lo)*s,lo*(l-s)) if P>p else (lo*(l-s),(hi-lo)*s)
                    ok(f'총수입 {man(p*q)} → {man(P*Q)}' in g[k] and ch5(p*q,P*Q,man) in g[k] and abs(z['#b5521b']-float(gain))<.06 and abs(z['hx']-float(loss))<.06,f'5장 단계 {i+1} 총수입 {k+1} {z}')
                    gu=lambda e:'변화 없음' if e==1 else '증가' if (e<1)==(P>p) else '감소';real=ch5(p*q,P*Q,man);hit=real.endswith(gu(V[k]));ok(rw[k][-2]==gu(V[k]) and rw[k][-1]==('✓ ' if hit else '✗ ')+real and hit==(i!=5) and real.endswith(gu(V[2])),f'5장 단계 {i+1} 짐작과 실제 {rw[k]}')
            if i==1:ok(f2(V[0]) in g[0] and f2(V[1]) in g[1],'5장 앞 단계의 탄력성이 그래프에 남음')
        else:
            for k,e in enumerate((Fr(2),H)):P=Fr(11,10);Q=mq(e,P);ok('m%g,%g'%(e,10) not in used and f2(arc5(Fr(1),Fr(20),P,Q)) in rw[k] and f'200,000원 → {won5(P*Q)}' in g[k] and rw[k][-1]=='✓ '+ch5(Fr(20),P*Q,won5),f'5장 단계 7 머그컵 {rw[k]} {g[k]}')
        ok(pg.locator('#ctrl').is_hidden() and pg.locator('#res').is_hidden() and pg.locator('#c1').is_hidden(),'5장 단계별 설명에 조건·결과표가 보임')
        for w,h in ((1366,768),(1920,1080),(1080,1760),(760,850),(390,844)):
            pg.set_viewport_size({'width':w,'height':h});pg.wait_for_timeout(60);o=pg.evaluate(OVER);ov=pg.evaluate(OV5);ok(o['x']<=2 and not o['bad'] and not o['txt'] and not o['nan'] and (w<1100 or max(o['side'],o['y'])<=2) and not ov,f'5장 단계 {i+1} {w} 화면 {o} {ov}')
            hh=pg.evaluate("['w1','w2','cmp'].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return[r.top,r.bottom,r.left,r.right]})");ok(hh[2][0]>=max(hh[0][1],hh[1][1])-1 and (hh[1][0]>=hh[0][1]-1 if w<680 else hh[1][2]>=hh[0][3]-1),f'5장 단계 {i+1} {w} 칸 겹침 {hh}')
            if A.shots:pathlib.Path(A.shots).mkdir(parents=True,exist_ok=True);pg.screenshot(path=f'{A.shots}/elasticity-show{i+1}-{w}.png',full_page=w<1100)
        pg.set_viewport_size({'width':1366,'height':768})
        if i<n-1:pg.keyboard.press('PageDown') if i%2 else pg.click('[data-step="1"]')
    # 5장 단계별 설명: 움직임의 첫 순간처럼 값이 범위를 벗어나면 처음(끝)의 그림과 같아야 한다
    pic=lambda i,k:pg.evaluate("([i,k])=>{Steps.i=i;const x=LESSON.steps[i].s;Object.assign(S,{...LESSON.base,...x});if(x.view===2)S.r=x.r*k;else S.p1=x.p0+(x.p1-x.p0)*k;buildControls();render();return(document.querySelector('.two').innerHTML+document.querySelector('#cmp').innerHTML).replace(/clip-path=\"[^\"]*\"|clipPath id=\"[^\"]*\"/g,'');}",[i,k])
    for i in (0,1,4,5,6):
        a,z=pic(i,0),pic(i,1);ok(a!=z and pic(i,.4) not in (a,z) and all(pic(i,k)==a for k in (-3,-.5,-.05)) and pic(i,1.2)==z,f'5장 단계 {i+1} 움직임이 범위를 벗어남')
    pg.evaluate('Steps.go(6)')
    pg.click('#pred .main');ok(pg.evaluate('App.mode+App.q+App.done.size')=='quiz00' and pg.locator('#res').is_hidden() and pg.inner_text('#show')=='단계별 설명','단계별 설명에서 강의 문제로')
    pg.click('#show');pg.keyboard.press('ArrowRight');pg.keyboard.press('ArrowLeft');pg.keyboard.press('ArrowLeft');ok('1 / 7' in pg.inner_text('.stn'),'방향키');pg.click('[data-ui=reset]');ok(pg.evaluate('App.mode')=='quiz' and pg.locator('#show[aria-pressed=false]').count()==1,'단계별 설명에서 초기화');ok(not pg.err,f'5장 {pg.err}')
    ok(all(('const Steps=' in (ROOT/f'{s}.html').read_text(encoding='utf-8'))==(s=='elasticity') for s in LABS),'src/steps.js는 탄력성에만')
def model_price_and_firm(pg):
    pg.goto(BASE+'price-and-firm.html');n=0;LRP=pg.evaluate('labTest.LRP')
    atc=min((CUM[q]+200)/q for q in range(1,1800));ok(abs(atc-LRP)<2e-4,f'최저 평균총비용 {atc} {LRP}')
    for i,w,fc in itertools.product(range(27),range(54,109,6),range(100,401,50)):
        P=.5+.05*i;P=LRP if abs(P-LRP)<.012 else P
        r=pg.evaluate('([p,w,fc])=>{const b=labTest.prof(p,w,fc);return[b.q,b.pi,LESSON.own({p,w,fc},1).map(a=>a.a)]}',[P,w,fc]);q,pi=firm(P,w,fc);n+=1
        near=q<600 and abs(P-w/72*min(CUM[z]/z for z in range(400,700)))<.0015   # 조업중단 경계
        if near:note.append(f'경계 {P:.2f},{w},{fc}');continue
        ok(abs(r[0]-q)<=1.6 and abs(r[1]-pi)<.35,f'기업 {P:.2f},{w},{fc}: {r[:2]} {q},{pi:.2f}')
        want='0' if abs(pi)<.5 else '양(+)' if pi>0 else '음(−)'
        if abs(abs(pi)-.5)>.35:ok(r[2][1]==want and r[2][2]==('계속 생산' if q else '조업중단'),f'6장 정답 {P:.2f},{w},{fc} {r[2]} {pi:.2f}')
        ok(r[2][0]==('eq' if abs(q-973)<=1 else 'up' if q>973 else 'dn'),f'6장 생산량 방향 {P:.2f},{w},{fc} {r[2][0]} {q}')
    print('6장 기업 조합',n,'경계 제외',len(note))
    # 조업중단 안내: 최저 평균가변비용에서 생산할 때의 손실을 독립 계산과 비교한다
    for P,w,fc in [(.55,72,200),(.6,72,200),(.5,108,400)]:
        pg.evaluate('o=>labTest.setFree({view:1,...o})',dict(p=P,w=w,fc=fc));q=min(range(300,1000),key=lambda q:CUM[q]/q);L=round(fc+w/72*CUM[q]-P*q);t=pg.inner_text('#bars p')
        m=__import__('re').search(r'손실이 (?:(\d+)만 ?)?(?:(\d)천 )?원',t);v=int(m[1] or 0)*10+int(m[2] or 0) if m else -99
        ok(abs(v-L)<=1 and v>fc,f'조업중단 안내 {P},{w},{fc}: {v} / {L} (천원, 반올림 1 허용)')
    for i in range(19):
        x=round(-.3+.05*i,2);r=pg.evaluate('x=>{const n=labTest.lrN(x),m=labTest.market(x,n),s=labTest.market(x,100);return[n,m.P,m.q,s.P,LESSON.own({x},2).map(a=>a.a)]}',x)
        ok(abs(r[1]-LRP)<1e-5 and (r[0]>100)==(x>0) or x==0,f'장기 {x} {r}');ok(x==0 or (r[3]>LRP)==(x>0),f'단기 가격 {x}')
        ok(r[4]==['eq' if x==0 else 'up' if x>0 else 'dn','eq','eq'],f'장기 정답 {x}')
def model_cost_curves(pg):
    # 6장 비용곡선: 화면의 계산을 분수로 따로 계산한 값과 비교하고, 단계별 설명과 이름표의 겹침을 확인한다
    import re
    from fractions import Fraction as Fr
    URL=BASE+'cost-curves.html';way=lambda a,b:'eq' if a==b else 'up' if b>a else 'dn';num=lambda t:float(re.sub(r'[^\d.\-]','',t.replace('−','-')))
    # 강의안 L2027 TH06 5번(총생산량)과 7번(비용표)의 값. 화면의 자료와 따로 적었다.
    Q=[0,100,207,321,444,558,664,762,854,939,1019,1092,1161,1225,1284,1339,1390,1438]+[1483,1525,1564,1600,1633,1665,1695,1723,1749,1773,1795,1815,1833,1850,1866,1881,1895,1908,1920,1931]+[1934,1834]
    T7='''100 1 100 72 200 272 2.72 0.72 2.00 0.72|207 2 107 144 200 344 1.66 0.70 0.97 0.67|321 3 114 216 200 416 1.30 0.67 0.62 0.63|444 4 123 288 200 488 1.10 0.6486 0.45 0.59|558 5 114 360 200 560 1.00 0.6452 0.36 0.63|664 6 106 432 200 632 0.95 0.6506 0.30 0.68|762 7 98 504 200 704 0.92 0.66 0.26 0.73|854 8 92 576 200 776 0.91 0.67 0.23 0.78|939 9 85 648 200 848 0.9031 0.69 0.21 0.85|1019 10 80 720 200 920 0.9028 0.71 0.20 0.90|1092 11 73 792 200 992 0.91 0.73 0.18 0.99|1161 12 69 864 200 1064 0.92 0.74 0.17 1.04|1225 13 64 936 200 1136 0.93 0.76 0.16 1.13|1284 14 59 1008 200 1208 0.94 0.79 0.16 1.22|1339 15 55 1080 200 1280 0.96 0.81 0.15 1.31|1390 16 51 1152 200 1352 0.97 0.83 0.14 1.41|1438 17 48 1224 200 1424 0.99 0.85 0.14 1.50'''
    def C(n,w,fc):
        """근로자를 한 명씩 더하며 총비용을 쌓는다(화면의 식과 다른 방법)."""
        vc=Fr(0)
        for _ in range(n):vc+=w
        q=Q[n];mp=Q[n]-Q[n-1] if n else None;return dict(q=q,mp=mp,vc=vc,tc=vc+fc,atc=(vc+fc)/q if q else None,avc=vc/q if q else None,afc=Fr(fc)/q if q else None,mc=((vc+fc)-(vc-w+fc))/mp if n and mp>0 else None)
    low=lambda w,fc:min(range(1,40),key=lambda n:((Fr(w)*n+fc)/Q[n],n))
    CLASH="""()=>{const out=[];for(const g of document.querySelectorAll('#mid svg')){const B=g.getBoundingClientRect();if(!B.width)continue;const L=[...g.querySelectorAll('text:not(.tick):not(.ax)')].map(e=>[e.textContent,e.getBoundingClientRect()]);
     L.forEach(([n,r],i)=>{if(r.right>B.right+2||r.left<B.left-2||r.top<B.top-2||r.bottom>B.bottom+2)out.push([n,'잘림']);L.slice(i+1).forEach(([m,q])=>{const a=Math.min(r.right,q.right)-Math.max(r.left,q.left),b=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(a>3&&b>5)out.push([n,m]);});});}return out;}"""
    pg.set_viewport_size({'width':1366,'height':768});pg.goto(URL)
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
    c=lambda n,w=72,fc=200:C(n,w,fc);r=lambda v,d=0:float(int(v*1000*10**d+Fr(1,2)))/10**d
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
            pg.set_viewport_size({'width':w,'height':h});pg.wait_for_timeout(60);o=pg.evaluate(OVER);ok(o['x']<=2 and not o['bad'] and not o['txt'] and not o['nan'] and (w<1366 or max(o['side'],o['ctrl'],o['y'])<=2),f'단계 {i+1} {w} {o}')
            if A.shots:pathlib.Path(A.shots).mkdir(parents=True,exist_ok=True);pg.screenshot(path=f'{A.shots}/cost-curves-show{i+1}-{w}.png',full_page=w<1000)
        pg.set_viewport_size({'width':1366,'height':768})
        if i<5:pg.keyboard.press('PageDown') if i%2 else pg.click('[data-walk="1"]')
    pg.click('#pred .main');ok(pg.evaluate('App.mode+App.q+App.done.size')=='quiz00' and pg.locator('#res').is_hidden() and pg.inner_text('#show')=='단계별 설명','설명에서 강의 문제로')
    for to in ('own','free'):
        pg.click('#show');pg.keyboard.press('ArrowRight');pg.click(f'.modes [data-mode="{to}"]');ok(pg.evaluate('App.mode')==to and pg.locator('#show[aria-pressed=false]').count()==1,f'설명에서 {to}')
    pg.click('#show');pg.keyboard.press('ArrowRight');pg.keyboard.press('ArrowLeft');pg.keyboard.press('ArrowLeft');ok('1 / 6' in pg.inner_text('.stn'),'방향키');pg.click('[data-ui=reset]');ok(pg.evaluate('App.mode')=='quiz','설명에서 초기화');ok(not pg.err,str(pg.err))
    pg=br.new_page(viewport={'width':1366,'height':768});pg.err=[];pg.on('pageerror',lambda e:pg.err.append(str(e)));pg.goto(URL+'?mode=show');rest=lambda:pg.wait_for_function('!Walk.on');rest();ok(pg.evaluate('S.n')==1,'1명에서 멈춤')
    for _ in range(3):pg.keyboard.press('PageDown');rest()
    pg.keyboard.press('PageDown')
    seen=set()
    for _ in range(60):seen.add(pg.evaluate('S.n'));pg.wait_for_timeout(45)
    ok(seen=={5,6,7,8,9,10},f'한 명씩 늘기 {seen}');pg.keyboard.press('PageDown');pg.wait_for_timeout(600);z=pg.evaluate('S.n');pg.keyboard.press('PageDown');pg.wait_for_timeout(60);ok(10<=z<17 and pg.evaluate('S.n')==17 and '6 / 6' in pg.inner_text('.stn'),f'움직이는 중에 누르면 바로 멈출 곳으로 {z}')
    pg.click('#show');pg.click('.mn [data-q="3"]');b=pg.evaluate('JSON.stringify(S)');pg.wait_for_timeout(500);ok(pg.evaluate('JSON.stringify(S)')==b,'설명을 닫은 뒤에 움직임이 남음');[pg.click(f'[data-j="{j}"]') for j in range(3)];pg.click('#chk');pg.wait_for_timeout(1500);ok(pg.evaluate('S.n')==10,'4번 움직임');ok(not pg.err,str(pg.err));pg.close()
    # 7. 게시물과 매뉴얼에 적은 숫자, 예측 전에 답이 보이지 않는지, 그래프가 칸에 맞는지
    ok([r(c(10)['mc']),r(c(10)['atc'],1),r(c(17)['mc']),r(c(17)['atc'],1),r(c(17,72,400)['atc'],1),Q[low(72,400)],Q[low(54,200)],Q[low(108,400)]]==[900,902.8,1500,990.3,1129.3,1161,1019,1019] and [next(n for n in range(2,39) if c(n)[k]>c(n-1)[k]) for k in ('mc','avc','atc')]==[5,6,11],'6장 매뉴얼의 숫자')
    for w,h in ((1366,768),(1300,900),(1000,850),(390,844)):
        pg=page(w,h);pg.goto(URL);pg.wait_for_timeout(120)
        def fit(tag):
            pg.wait_for_timeout(40);z=pg.evaluate('[...document.querySelectorAll("#mid .ch")].filter(e=>e.offsetParent&&e.firstChild).map(e=>Math.abs(e.clientHeight-e.firstChild.clientHeight))');ok(max(z)<=1,f'6장 비용곡선 {w} {tag} 그래프 높이 {z}');z=pg.evaluate(CLASH);ok(not z,f'6장 비용곡선 {w} {tag} 이름 겹침 {z}');o=pg.evaluate(OVER);ok(o['x']<=2 and not o['bad'] and not o['txt'] and not o['nan'],f'6장 비용곡선 {w} {tag} {o}')
        for q in range(7):
            pg.click(f'.mn [data-q="{q}"]');fit(f'문제{q+1} 전')
            for j,a in enumerate(pg.evaluate('q=>LESSON.quiz[q].ask.map(a=>a.a)',q)):pg.click(f'[data-j="{j}"][data-o="{a}"]')
            pg.click('#chk');fit(f'문제{q+1}')
            for i in range(pg.locator('[data-case]').count()):pg.locator('[data-case]').nth(i).click();fit(f'문제{q+1} 이어 보기 {i}')
        pg.click('.modes [data-mode="own"]');pg.click('[data-view="1"]');t=pg.inner_text('#m1c')+pg.inner_text('#c3');ok('?' in t and 'MC' not in pg.inner_text('#c3') and not re.search(r'\d원',t),f'6장 비용곡선 예측 전에 답이 보임 {t}');fit('내 조건 전')
        pg.click('.modes [data-mode="free"]')
        for v in (1,2):
            pg.click(f'[data-view="{v}"]')
            for i in range(pg.locator('[data-ev]').count()):pg.locator('[data-ev]').nth(i).click();fit(f'자유 {v}-{i}')
        pg.click('[data-view="1"]');pg.evaluate('labTest.setFree({n:38})');pg.click('#one');pg.click('#one');ok(pg.evaluate('S.n')==39,'6장 비용곡선 한 명 더 고용');ok(not pg.err,str(pg.err));pg.close()
def model_tax_incidence(pg):
    # 10장: 세금 쐐기를 이분법으로 풀고 잉여를 직접 적분해, 화면의 공식과 비교한다
    pg.goto(BASE+'tax-incidence.html');n=0;dem=lambda p,e:4*(1-e*(p-2)/2);sup=lambda p,e:4*(1+e*(p-2)/2);simp=lambda f,a,b:(b-a)/6*(f(a)+4*f((a+b)/2)+f(b))
    def solve_tax(t,e,s):
        pc=root(lambda p:dem(p,e)-sup(p-t,s),2-1e-6,2+t+1e-6) if t else 2;q=dem(pc,e);pp=pc-t
        cs=simp(lambda p:dem(p,e),2,pc)*1000;ps=simp(lambda p:sup(p,s),pp,2)*1000;rev=t*q*1000;return pc,pp,q,rev,cs+ps-rev,cs,ps
    base=solve_tax(1,1,1);ok([round(v,6) for v in base]==[2.5,1.5,3,3000,500,1750,1750],f'강의안 10장 숫자 {base}')
    for ti,ei,si in itertools.product(range(0,21),range(0,11),range(0,11)):
        if ei==si==0:continue
        t,e,s=round(ti*.1,1),round(ei*.2,1),round(si*.2,1);w=solve_tax(t,e,s);n+=1
        for who in 'sd':
            r=pg.evaluate('([t,ed,es,who])=>{const b=labTest.tax(t,ed,es);return[[b.Pc,b.Pp,b.Q,b.rev,b.dwl,b.dCS,b.dPS],LESSON.own({t,ed,es,who}).map(a=>a.a)]}',[t,e,s,who])
            ok(all(abs(a-b)<1e-5 for a,b in zip(r[0],w)),f'조세 {t},{e},{s}: {r[0]} {w}')
            want=['같다' if t==0 or e==s else '소비자' if w[0]-2>2-w[1] else '생산자',None,None]
            ok(r[1][0]==want[0],f'10장 부담 {t},{e},{s} {r[1][0]} {want[0]}')
            for j,(x,b) in enumerate(((w[4],500),(w[3],3000)),1):
                if abs(abs(x-b)-.5)>1e-3:ok(r[1][j]==('eq' if abs(x-b)<.5 else 'up' if x>b else 'dn'),f'10장 정답 {j} {t},{e},{s} {r[1][j]} {x}')
    print('10장 세금·탄력성 조합',n)
    for who in 'sd':   # 완전비탄력적: 한쪽이 모두 부담하고 사중손실이 없다
        for e,s,c in ((0,1,1),(1,0,0)):
            pg.evaluate('o=>labTest.setFree(o)',dict(t=1,ed=e,es=s,who=who));t=pg.inner_text('#side');ok('완전비탄력적' in t and '모두 부담' in t and '사중손실 없음' in pg.inner_text('#c1') and '사중손실이 없다' in pg.inner_text('#bars'),f'완전비탄력 설명 {e},{s},{who}');ok(pg.locator('#bars .br').first.locator('i').count()==1,'부담 막대는 한 칸')
    for m in ('own','free'):   # 둘 다 0은 고를 수 없고 이유를 알린다
        pg.click(f'.modes [data-mode="{m}"]')
        for a,b in (('ed','es'),('es','ed')):
            for k in (a,b):pg.fill(f'#n-{k}','0');pg.press(f'#n-{k}','Tab')
            ok(pg.input_value(f'#n-{b}')=='0' and pg.input_value(f'#n-{a}')=='0.2' and pg.locator('#zn').is_visible(),f'{m} 둘 다 0 처리');pg.fill(f'#n-{b}','1');pg.press(f'#n-{b}','Tab');ok(pg.locator('#zn').is_hidden(),f'{m} 안내 사라짐')
    # 문제의 정답을 계산 결과로 다시 확인한다(감소 폭 문제)
    h=solve_tax(.5,1,1);ok((500-h[4])/500>.5 and (3000-h[3])/3000<.5,'10장 2번 감소 폭');ok(abs(solve_tax(1,1.6,.4)[0]-2.2)<1e-6,'10장 5번 가격')
def model_externality(pg):
    # 9장: 당사자의 선택은 이분법으로, 사회적 잉여는 1단위씩 더해 구한다
    pg.goto(BASE+'externality.html');n=0
    for v,x,t in itertools.product((1,2),range(0,201,10),range(0,201,10)):
        mb=(lambda q:450-.5*q) if v==1 else (lambda q:350-.5*q);mc=lambda q:50+.5*q
        priv=(lambda q:mb(q)-mc(q)-t) if v==1 else (lambda q:mb(q)+t-mc(q));soc=(lambda q:mb(q)-mc(q)-x) if v==1 else (lambda q:mb(q)+x-mc(q))
        q=root(priv,0,900);W=lambda z:sum(soc(i+.5) for i in range(round(z)));best=max(range(0,701,10),key=W);wb=W(best);dw=wb-W(q);dw0=wb-W(root((lambda q:mb(q)-mc(q)),0,900));n+=1
        for pol in ('tax','sub') if v==1 else ('tax',):
            gov=t*q if (v==1 and pol=='tax') else -t*(400-q) if v==1 else -t*q
            r=pg.evaluate('([v,x,t,pol])=>{const b=labTest.ext(v,x,t,pol);return[[b.Q,b.Qo,b.P,b.tot,b.gov,b.dwl,b.max],LESSON.own({x,t,pol},v).map(a=>a.a),LESSON.own({x,t,pol},v).flatMap(a=>Object.values(a.fb)).join(" ")]}',[v,x,t,pol]);w=[q,best,mb(q),x*q,gov,dw,wb]
            ok(all(abs(a-b)<1e-5 for a,b in zip(r[0],w)),f'외부효과 {v},{x},{t},{pol}: {r[0]} {w}')
            want=['같다' if abs(q-best)<1e-6 else '많다' if q>best else '적다','eq' if abs(dw-dw0)<1e-6 else 'up' if dw>dw0 else 'dn','eq' if t==0 else 'up' if v==1 else 'dn'];ok(r[1]==want,f'9장 정답 {v},{x},{t}: {r[1]} {want}')
            ok(not __import__('re').search(r'NaN|undefined|(?<![\d,])0만 원|(?<![\d,])(\d[\d,]*(?:만 )?원)에서 \1으로',r[2]),f'9장 설명 {v},{x},{t}: {r[2][:80]}')
    print('9장 외부효과·정책 조합',n)
    # 9장: 조건 전체에서 곡선 이름이 그래프 밖으로 나가거나 서로 겹치지 않는지 확인한다
    bad=[]
    for w in (1366,390):
        pg.set_viewport_size({'width':w,'height':768 if w>999 else 900});pg.click('text=자유 조정')
        for v in (1,2):
            pg.click(f'[data-view="{v}"]')
            for pol in ('tax','sub')[:3-v]:bad+=[[w,v,pol]+z for z in pg.evaluate('''pol=>{const R=[],E=document.querySelector('#c1');for(let x=0;x<=200;x+=20)for(let t=0;t<=200;t+=20){S.x=x;S.t=t;S.pol=pol;render();const B=E.querySelector('svg').getBoundingClientRect(),L=[...E.querySelectorAll('text')].filter(e=>/^(MB|MC|MSB|MSC|M. \\+.*|최적.*|사중손실|(조세수입|세수|보조금 지출|지출) .*)$/.test(e.textContent)).map(e=>[e.textContent,e.getBoundingClientRect()]);
              L.forEach(([n,r],i)=>{if(r.right>B.right+1||r.left<B.left-1||r.top<B.top-1)R.push([x,t,n,'잘림']);L.slice(i+1).forEach(([m,q])=>{const a=Math.min(r.right,q.right)-Math.max(r.left,q.left),b=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(a>3&&b>5)R.push([x,t,n,m]);});});}return R;}''',pol)]
    # 9장: 정부 수입·지출 음영의 넓이가 표의 금액과 같은지 확인한다
    pg.set_viewport_size({'width':1366,'height':768});n=0
    for v,x,t,pol in [(v,x,t,p) for v in (1,2) for x in (0,60,100,200) for t in (10,100,200) for p in (('tax','sub') if v==1 else ('tax',))]:
        pg.click(f'[data-view="{v}"]');r=pg.evaluate('''([x,t,pol])=>{S.x=x;S.t=t;S.pol=pol;render();const e=document.querySelector('#c1'),k=[...e.querySelectorAll('path[fill-opacity="0.2"]')],c=e.querySelector('clipPath rect'),W=+c.getAttribute('width'),H=+c.getAttribute('height')-2,P=k[0].getAttribute('d').slice(1,-1).split('L').map(z=>z.split(' ').map(Number));let A=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1];});return [k.length,k[0].getAttribute('fill'),Math.abs(A/2)*700/W*500/H,labTest.ext(S.view,x,t,pol).gov];}''',[x,t,pol]);n+=1
        ok(r[0]==1 and abs(r[2]-abs(r[3]))<150 and r[1]==('#0a6e70' if r[3]>0 else '#a3245c'),f'9장 음영 {v},{x},{t},{pol}: {r}')
    print('9장 수입·지출 음영',n)
    ok(not bad,f'9장 곡선 이름 겹침 {len(bad)}: {bad[:40]}')
def model_coase_bargaining(pg):
    # 9장 코즈 협상, 전기시장: 1억 kWh씩 협상시켜 두 쪽이 더는 합의하지 않는 곳까지 간다. 각 단위에서 받을 최소와 낼 최대를 더한다
    pg.set_viewport_size({'width':1366,'height':768});pg.goto(BASE+'coase-bargaining.html');n=0;rx9=__import__('re');BAD9=rx9.compile(r'NaN|undefined|Infinity|어부은|어부이 ')
    def walk9(who,x):
        q=s=0 if who=='F' else 400;lo=hi=0.
        while True:
            m=q+.5 if who=='F' else q-.5;gain=(450-.5*m)-(50+.5*m);mx,mn=(gain,x) if who=='F' else (x,gain)
            if mx<=mn or not 0<=m<=400:break
            lo+=mn;hi+=mx;q+=1 if who=='F' else -1
        joy=sum((450-.5*(i+.5))-(50+.5*(i+.5)) for i in range(q));hurt=x*q;sg=1 if who=='F' else -1   # 돈은 어부가 받거나(+) 낸다(−)
        f=sorted((-hurt+sg*lo,-hurt+sg*hi));p=sorted((joy-sg*lo,joy-sg*hi));return q,s,[lo,hi],f,p,joy-hurt
    near=lambda a,b:all(abs(u-w)<1e-6 for u,w in zip(a,b))
    W9={(w,x):walk9(w,x) for w in 'FP' for x in range(0,201,10)}
    ok(W9['F',100][0]==W9['P',100][0]==300 and W9['F',100][2]==[30000,75000] and W9['P',100][2]==[5000,10000],'강의안 9장 25번의 협상')
    for (who,x),(Q,s,pay,f,pr,wel) in W9.items():
        r=pg.evaluate('([w,x])=>{const e=labTest.elec(w,x);return[[e.Q,e.s,e.W],e.pay,e.fish,e.prod]}',[who,x]);ok(near(r[0],(Q,s,wel)) and near(r[1],pay) and near(r[2],f) and near(r[3],pr),f'9장 협상 {who},{x}: {r} {W9[who,x]}')
        if x:ok(W9['F',x][3][0]>W9['P',x][3][1],f'9장 {x} 어부의 순이득은 어부에게 권리가 있을 때 언제나 크다')
        ok(abs((x*Q if who=='F' else x*(400-Q))-(x*Q if who=='F' else x*x))<1e-9,'세금·보조금과 비교')
        for q in range(0,401,10):
            gain=(450-.5*q)-(50+.5*q);mx,mn=(gain,x) if who=='F' else (x,gain);n+=1
            r=pg.evaluate('([w,x,q])=>{const o=labTest.offer(w,x,q),a=LESSON.own({who:w,x,q},1);return[o.max,o.min,a.map(z=>z.a),a.flatMap(z=>Object.values(z.fb)).join(" ")]}',[who,x,q])
            ok(near(r[:2],(mx,mn)) and r[2]==['생산자' if who=='F' else '어부','된다' if mx>mn else '안 된다','늘어난다' if Q>q else '그대로이다' if Q==q else '줄어든다'],f'9장 협상 정답 {who},{x},{q}: {r[:3]}');ok(not BAD9.search(r[3]),f'9장 협상 설명 {r[3][:80]}')
    print('9장 코즈 협상 전기시장 조합',n)
    # 화면의 표와 음영: 사중손실의 넓이는 지금 생산량과 최적 사이를 1단위씩 더한 값, 아래 그래프의 초록색은 협상의 이득과 같다
    AREA9="""sel=>{const e=document.querySelector(sel),c=e.querySelector('clipPath rect'),W=+c.getAttribute('width'),H=+c.getAttribute('height')-2;return[...e.querySelectorAll('path[fill-opacity]')].map(x=>{const P=x.getAttribute('d').slice(1,-1).split('L').map(z=>z.split(' ').map(Number));let A=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1];});return[x.getAttribute('fill'),+x.getAttribute('fill-opacity'),Math.abs(A/2)/W/H];})}"""
    num9=lambda t:[float(z.replace(',','').replace('−','-')) for z in t.split('~')];pg.click('.modes [data-mode="free"]')
    for (who,x),(Q,s,pay,f,pr,wel) in W9.items():
        for q in (0,130,300,400):
            pg.evaluate('o=>labTest.setFree(o)',dict(view=1,who=who,x=x,q=q));a=pg.evaluate(AREA9,'#c1');loss=sum(abs(400-(i+.5)-x) for i in range(min(q,Q),max(q,Q)));got=sum(z[2] for z in a)*350000;ok(abs(got-loss)<260,f'9장 협상 사중손실 {who},{x},{q}: {got} {loss}')
            b=[z[2]*160000 for z in pg.evaluate(AREA9,'#c2') if z[1]==.12];ok(len(b)==1 and abs(b[0]-(pay[1]-pay[0]))<260,f'9장 협상 이득의 넓이 {who},{x}: {b} {pay}')
            td=[t.split('~') and num9(t) for t in pg.evaluate("[...document.querySelectorAll('#rt tr')].map(r=>r.cells[2].textContent)")];w=lambda v:[v[0]/1e4] if abs(v[1]-v[0])<1e-9 else [z/1e4 for z in v]
            ok(td[0]==[Q] and near(td[1],[wel/1e4]) and all(len(a)==len(b) and near(a,b) for a,b in zip(td[2:],(w(pay),w(f),w(pr)))),f'9장 협상 표 {who},{x}: {td}');ok(not BAD9.search(pg.inner_text('main')),'9장 협상 글')
    # 저감장치: 줄 수 있는 금액과 거래비용의 분담을 모두 늘어놓아, 두 쪽 다 손해가 없고 합쳐서 이득인 합의가 있는지 찾는다
    n=0;pg.click('[data-view="2"]')
    for who,D9,A9,c in itertools.product('FP',range(0,101,10),range(0,101,10),range(0,41,5)):
        P9=who=='P';base=(-D9,0) if P9 else (0,-A9);other=(0,-A9) if P9 else (-D9,0);deals=[]   # (어부, 공장)
        for t in range(0,141,5):
            for cs in range(0,c+1,5):
                fi=other[0]+(-t if P9 else t)-cs-base[0];fa=other[1]+(t if P9 else -t)-(c-cs)-base[1]
                if fi>=0 and fa>=0 and fi+fa>0:deals.append((fi,fa))
        deal=bool(deals);inst=deal if P9 else not deal;tot=(A9 if inst else D9)+(c if deal else 0);best=min(A9,D9);rng=lambda k:[base[k]+(min(d[k] for d in deals) if deals else 0),base[k]+(max(d[k] for d in deals) if deals else 0)];n+=1
        r=pg.evaluate('([w,D,A,c])=>{const r=labTest.dev(w,D,A,c),a=LESSON.own({who:w,D,A,c},2);return[r.deal,r.inst,r.tot,r.loss,r.fish,r.fac,a.map(z=>z.a),a.flatMap(z=>Object.values(z.fb)).join(" ")]}',[who,D9,A9,c])
        ok(r[0]==deal and r[1]==inst and near(r[2:4],(tot,tot-best)) and near(r[4],rng(0)) and near(r[5],rng(1)),f'9장 저감장치 {who},{D9},{A9},{c}: {r[:6]} {deal,inst,tot,rng(0),rng(1)}')
        ok(r[6]==['된다' if deal else '안 된다','설치한다' if inst else '설치하지 않는다','있다' if tot>best else '없다'],f'9장 저감장치 정답 {who},{D9},{A9},{c}: {r[6]}');ok(not BAD9.search(r[7]) and not rx9.search(r'원(로|와|가|는|를)(?![가-힣])',r[7]),f'9장 저감장치 설명 {r[7][:90]}')
        if not c%20 and not D9%20:
            pg.evaluate('o=>labTest.setFree(o)',dict(view=2,who=who,D=D9,A=A9,c=c));t=pg.inner_text('main');ok(not BAD9.search(t) and (f'{tot}억원' if tot else '0원') in pg.inner_text('#bars'),f'9장 저감장치 화면 {who},{D9},{A9},{c}')
    print('9장 코즈 협상 저감장치 조합',n)
    # 강의 문제의 정답을 처음 조건과 바뀐 조건의 계산에서 다시 구한다
    way9=lambda a,b:'eq' if abs(a-b)<1e-9 else 'up' if b>a else 'dn';q9=pg.evaluate('LESSON.quiz.map(q=>[{...LESSON.base,...q.from},{...LESSON.base,...q.from,...q.set},q.ask.map(a=>a.a)])');a,b=W9['F',50],W9['P',50]
    ok([z[2] for z in q9[:3]]==[['된다','50~150원'],[way9(a[0],b[0]),way9(a[5],b[5]),'dn' if b[3][1]<a[3][0] else '?'],[way9(W9['P',100][1],W9['P',150][1]),way9(100,150),way9(W9['P',100][0],W9['P',150][0])]] and (a[0],b[0],W9['P',150][0])==(350,350,250) and (450-.5*250,50+.5*250)==(325,175),f'9장 협상 문제 1~3 {q9[:3]}')
    ok(q9[3][2]==['안 된다','설치하지 않는다','up'] and q9[4][2]==['설치한다','dn'] and q9[5][2]==['설치하지 않는다','70억~90억원'] and [(z[1]['who'],z[1]['D'],z[1]['A'],z[1]['c']) for z in q9[3:]]==[('P',70,50,30),('F',70,50,30),('F',70,90,0)],f'9장 협상 문제 4~6 {q9[3:]}')
    # 이름의 잘림과 겹침
    for w in (1366,390):
        pg.set_viewport_size({'width':w,'height':768 if w>999 else 900})
        bad=pg.evaluate("""()=>{const R=[],out=[];for(const who of 'FP'){for(let x=0;x<=200;x+=20)for(let q=0;q<=400;q+=20)R.push({view:1,who,x,q});for(let D=0;D<=100;D+=20)for(let A=0;A<=100;A+=20)for(let c=0;c<=40;c+=10)R.push({view:2,who,D,A,c});}
          for(const o of R){if(S.view!==o.view){S.view=o.view;buildControls();}labTest.setFree(o);for(const g of document.querySelectorAll('#c1 svg,#c2 svg')){const B=g.getBoundingClientRect();if(!B.width)continue;const L=[...g.querySelectorAll('text:not(.tick):not(.ax)')].map(e=>[e.textContent,e.getBoundingClientRect()]);
           L.forEach(([n,r],i)=>{if(r.right>B.right+2||r.left<B.left-2||r.top<B.top-2||r.bottom>B.bottom+2)out.push([JSON.stringify(o),n,'잘림']);L.slice(i+1).forEach(([m,q])=>{const a=Math.min(r.right,q.right)-Math.max(r.left,q.left),b=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(a>3&&b>5)out.push([JSON.stringify(o),n,m]);});});}}return out;}""")
        ok(not bad,f'9장 협상 {w} 이름 겹침·잘림 {len(bad)}: {bad[:16]}')
    # 단계별 설명: 두 갈래의 순서, 문장의 숫자, 강의 문제와 겹치지 않는 조건, 화면
    pg.set_viewport_size({'width':1366,'height':768});used={(z['who'],z['x'],z['q']) for y in q9[:3] for z in y[1:2]};LEC={'F':[(100,300,'받아들인다'),(300,100,'끝난다'),(350,50,'거절한다')],'P':[(400,0,'받아들인다'),(300,100,'끝난다'),(200,200,'거절한다')]}
    for order,first in (('FP',None),('PF','PF')):
        pg.goto(BASE+'coase-bargaining.html?mode=show');ok('1 / 8' in pg.inner_text('.stn') and pg.locator('#c2').is_hidden() and pg.locator('#res').is_hidden(),'9장 단계 1');path=[None]+[(w,)+t for w in order for t in LEC[w]]+[None]
        for i,z in enumerate(path):
            if i:pg.click(f'[data-br="{first}"]') if i==1 and first else pg.keyboard.press('PageDown') if i%2 else pg.click('[data-step="1"]')
            pg.wait_for_timeout(50);t=pg.inner_text('.stt');s=pg.evaluate('labTest.S');ok(f'{i+1} / 8' in pg.inner_text('.stn'),f'9장 단계 {i+1} 번호')
            if z:
                who,q,gain,word=z;ok((s['who'],s['q'],s['x'],s['view'])==(who,q,100,1) and (450-.5*q)-(50+.5*q)==gain and f'{q}억' in t and f'{gain}원' in t and '100원' in t and word in t,f'9장 단계 {order} {i+1} {s} {t}')
                ok({'받아들인다':'협상이 된다','끝난다':'협상이 끝난다','거절한다':'거절한다'}[word] in pg.inner_text('#chips') and (who,100,q) not in used and pg.locator('#res').is_hidden() and pg.locator('#r-x').is_disabled(),f'9장 단계 {i+1} 반응')
            if i==7:ok(pg.locator('#res').is_visible() and pg.inner_text('#rt').count('같다')==2 and '3~7.5' in pg.inner_text('#rt') and '0.5~1' in pg.inner_text('#rt'),'9장 비교 단계')
            for w,h in ((1366,768),(1080,1760),(760,850),(390,844)) if order=='FP' else ():
                pg.set_viewport_size({'width':w,'height':h});pg.wait_for_timeout(60);o=pg.evaluate(OVER);ok(o['x']<=2 and not o['bad'] and not o['txt'] and not o['nan'] and (w!=1366 or max(o['side'],o['ctrl'],o['y'])<=2),f'9장 단계 {i+1} {w} 화면 {o}')
                if A.shots:pathlib.Path(A.shots).mkdir(parents=True,exist_ok=True);pg.screenshot(path=f'{A.shots}/coase-bargaining-show{i+1}-{w}.png',full_page=w<1000)
            pg.set_viewport_size({'width':1366,'height':768})
        pg.keyboard.press('ArrowRight');ok('8 / 8' in pg.inner_text('.stn'),'마지막 단계');pg.keyboard.press('ArrowLeft');ok('7 / 8' in pg.inner_text('.stn') and pg.locator('#res').is_hidden(),'이전 단계');pg.keyboard.press('ArrowRight')
        pg.click('#pred .main');ok(pg.evaluate('App.mode+App.q+App.done.size')=='quiz00' and pg.locator('#res').is_hidden() and '예측을 고르고' in pg.inner_text('#wait'),'9장 단계별 설명에서 강의 문제로')
    pg.click('#show');pg.click('[data-ui=reset]');ok(pg.evaluate('App.mode')=='quiz' and pg.locator('#show[aria-pressed=false]').count()==1 and not pg.err,f'9장 단계별 설명에서 초기화 {pg.err}')
    # 예측 전에는 금액의 범위와 사중손실이 보이지 않는다. 권리를 바꾸어도 그래프는 그대로이다
    ok(pg.locator('#c2').is_hidden() and '원' not in pg.inner_text('#chips') and not pg.evaluate(AREA9,'#c1'),'9장 협상 예측 전에 답이 보임');pg.click('.modes [data-mode="own"]');before=pg.evaluate('JSON.stringify(labTest.S)');pg.click('[data-who="F"]');ok(pg.evaluate('labTest.T.who')=='F' and pg.evaluate('JSON.stringify(labTest.S)')==before and '어부에게 권리' in pg.inner_text('.sit'),'9장 협상 권리 선택')
    pg.set_viewport_size({'width':1440,'height':900})
def model_demand_sum(pg):
    # 9장 합산: 수요를 0.01만원·0.001개씩 훑어 두 사람을 따로 세고, 공급량은 이분법으로, 편익과 사중손실은 구간을 나눈 합으로 구한다
    pg.set_viewport_size({'width':1366,'height':768});pg.goto(BASE+'demand-sum.html');n=0;rx9=__import__('re');pg.click('text=자유 조정')
    val=lambda a,q:max(0.,a-10*q)
    def buys(a,p):   # 지불의사가 가격보다 큰 동안 0.001개씩 더 산다
        lo,hi=0,20000
        while lo<hi:
            m=(lo+hi)//2
            if val(a,m/1000)>p+1e-9:lo=m+1
            else:hi=m
        return lo/1000
    cross=lambda F:0. if F(0)<=40 else root(lambda q:F(q)-40-10*q,0,20)
    area9=lambda f,a,b,k=4000:0 if b<=a else sum(f(a+(b-a)*(i+.5)/k) for i in range(k))*(b-a)/k
    # 강의안: 제4장 10번의 표(철수·영희)와 제9장 7번의 네 차트
    ok([600-100*p_+1200-200*p_ for p_ in (5,4,3,2,1)]==[300,600,900,1200,1500],'강의안 4장 10번 표')
    G=pg.evaluate('[Array.from({length:17},(_,q)=>80-5*q).map(p=>labTest.priv(p,80).q),Array.from({length:9},(_,q)=>labTest.publ(q,80)).map(b=>[b.k,b.j,b.s])]');ok(all(abs(a-q)<1e-9 for q,a in enumerate(G[0])) and G[1]==[[80-10*q,80-10*q,160-20*q] for q in range(9)],f'강의안 9장 7번 차트 {G}')
    num=lambda t:float(t.replace(',','').replace('−','-'));now="[...document.querySelectorAll('#rt .now')].map(e=>e.textContent)"
    two=lambda k,j:'두 사람' if k>1e-6 and j>1e-6 else '경상만' if k>1e-6 else '진주만' if j>1e-6 else '없다'
    for pr,a in itertools.product(range(0,121,10),repeat=2):
        k,j,j0=buys(80,pr),buys(a,pr),buys(80,pr);n+=1
        g=pg.evaluate('([p,a])=>{const b=labTest.priv(p,a),o=LESSON.own({p,a},1);labTest.setFree({p,a});return[[b.k,b.j,b.q],o.map(x=>x.a),o.flatMap(x=>Object.values(x.fb)).join(" ")]}',[pr,a]);ok(all(abs(x-y)<.0011 for x,y in zip(g[0],(k,j,k+j))),f'9장 옆으로 {pr},{a}: {g[0]} {k},{j}')
        # 꺾이는 가격: 시장수요의 기울기가 바뀌는 곳을 1만원씩 훑어 찾는다
        Q=[buys(80,z)+buys(a,z) for z in range(0,131)];kk=[z for z in range(1,130) if abs(Q[z-1]-2*Q[z]+Q[z+1])>.02 and Q[z]>.02]
        ok(g[1]==[two(k,j),sgn(k+j0,k+j,1),'꺾이지 않는다' if not kk else '80만원' if kk==[80] else '80만원보다 낮다' if len(kk)==1 and kk[0]<80 else '?'],f'9장 옆으로 정답 {pr},{a}: {g[1]} {kk}');ok(not rx9.search(r'NaN|undefined|null',g[2]),f'9장 설명 {g[2]}')
        t=[num(x) for x in pg.evaluate(now)];ok(all(abs(x-y)<=.0511 for x,y in zip(t,(pr,a,k,j,k+j))),f'9장 옆으로 표 {pr},{a}: {t}')
        L=pg.evaluate("sumH(S.a)");ok(all(abs(x-buys(80,y)-buys(a,y))<.0021 for x,y in L),f'9장 옆으로 곡선 {a}: {L}')
    pg.click('[data-view="2"]')
    for q,a in itertools.product(range(0,13),range(0,121,10)):
        s=val(80,q)+val(a,q);Qo=cross(lambda z:val(80,z)+val(a,z));n+=1
        g=pg.evaluate('([q,a])=>{const b=labTest.publ(q,a),o=LESSON.own({q,a},2);labTest.setFree({q,a});return[[b.s,b.mc,b.Qo],o.map(x=>x.a),o.flatMap(x=>Object.values(x.fb)).join(" ")]}',[q,a]);ok(all(abs(x-y)<1e-6 for x,y in zip(g[0],(s,40+10*q,Qo))),f'9장 위로 {q},{a}: {g[0]} {s},{Qo}')
        W=lambda z:area9(lambda x:val(80,x)+val(a,x)-40-10*x,0,z,600);ok(all(W(Qo)>=W(max(0,Qo+e))-1e-3 for e in (-1,-.2,.2,1)),f'9장 효율적인 수량 {a}')
        ok(g[1]==[two(val(80,q),val(a,q)),'같다' if abs(s-40-10*q)<1e-6 else '크다' if s>40+10*q else '작다',sgn(4,Qo,1)],f'9장 위로 정답 {q},{a}: {g[1]}');ok(not rx9.search(r'NaN|undefined|null',g[2]),f'9장 설명 {g[2]}')
        t=[num(x) for x in pg.evaluate(now)];ok(all(abs(x-y)<=.0501 for x,y in zip(t,(val(80,q),val(a,q),s,40+10*q,Qo))),f'9장 위로 표 {q},{a}: {t}')
        L=pg.evaluate("sumV(80,S.a)");ok(all(abs(y-val(80,x)-val(a,x))<1e-6 for x,y in L),f'9장 위로 곡선 {a}: {L}')
    def free9(hj,hk):
        u,v=max(0,80-hk),max(0,80-hj);Q=cross(lambda z:val(u,z)+val(v,z));TC=area9(lambda x:40+10*x,0,Q);rk,rj=val(u,Q),val(v,Q);pj=TC*rj/(rk+rj) if Q>0 else 0;b=area9(lambda x:val(80,x),0,Q)
        return Q,TC-pj,pj,b-TC+pj,b-pj,area9(lambda x:2*val(80,x)-40-10*x,Q,4)
    L9=free9(30,0);pg.click('[data-view="3"]')
    for hj,hk in itertools.product(range(0,81,10),repeat=2):
        e=free9(hj,hk);n+=1
        g=pg.evaluate("""([hJ,hK])=>{const b=labTest.ride(hJ,hK),o=LESSON.own({hJ,hK},3);labTest.setFree({hJ,hK});const E=document.querySelector('#c3'),c=E.querySelector('clipPath rect'),W=+c.getAttribute('width'),H=+c.getAttribute('height')-2;let D=0;E.querySelectorAll('path[fill-opacity="0.36"]').forEach(k=>{const P=k.getAttribute('d').slice(1,-1).split('L').map(z=>z.split(' ').map(Number));let A=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1];});D+=Math.abs(A/2)*8/W*160/H;});
          return[[b.Q,b.pk,b.pj,b.nk,b.nj,b.dwl],o.map(x=>x.a),o.flatMap(x=>Object.values(x.fb)).join(" "),D]}""",[hj,hk]);ok(all(abs(x-y)<.002 for x,y in zip(g[0],e)),f'9장 무임승차 {hj},{hk}: {g[0]} {e}');ok(abs(g[3]-e[5])<1.2,f'9장 사중손실 음영 {hj},{hk}: {g[3]} {e[5]}');ok(min(e[1:5])>-1e-6 and abs(e[3]+e[4]+e[5]-240)<1e-3,f'9장 순편익의 합 {hj},{hk}: {e}')
        ok(g[1]==['4개 그대로' if e[0]>3.999 else '0개가 된다' if e[0]<1e-6 else '줄지만 남는다',sgn(L9[5],e[5],1),'같다' if abs(e[4]-e[3])<.05 else '진주' if e[4]>e[3] else '경상'],f'9장 무임승차 정답 {hj},{hk}: {g[1]} {e}');ok(not rx9.search(r'NaN|undefined|null',g[2]),f'9장 설명 {g[2]}')
        t=[num(x) for x in pg.evaluate(now)];ok(all(abs(x-y)<=.0511 for x,y in zip(t,e)),f'9장 무임승차 표 {hj},{hk}: {t} {e}')
    print('9장 합산·무임승차 조건',n)
    # 9장 합산: 문제와 해설, 매뉴얼에 적은 숫자
    r9=lambda *z:[round(x) for x in free9(*z)];ok([r9(0,0),r9(30,0),r9(0,30),r9(30,30),r9(80,0),r9(60,60)]==[[4,120,120,120,120,0],[3,118,47,77,148,15],[3,47,118,148,77,15],[2,50,50,90,90,60],[2,100,0,40,140,60],[0,0,0,0,0,240]],f'9장 합산 해설 숫자 {r9(30,0)}')
    ok([buys(80,40)+buys(50,40),buys(110,90)+buys(80,90),buys(110,80)+buys(80,80),buys(110,70)+buys(80,70),2*buys(80,20)]==[5,2,3,5,12] and cross(lambda z:val(80,z))==cross(lambda z:val(80,z)+val(0,z)) and abs(cross(lambda z:val(80,z))-2)<1e-9,'9장 합산 문제 숫자')
    # 9장 합산: 확인하기 전에는 3·4번의 합이 보이지 않는다. 5번의 사례 단추
    pg.click('.modes [data-mode="quiz"]')
    for q,h in ((2,'160만원'),(3,'100만원')):
        pg.click(f'.mn [data-q="{q}"]');t=pg.inner_text('#mid');ok('효율' not in t and h not in t and '더한다' not in t and '확인한 뒤에' in t and pg.locator('#padbox').is_hidden(),f'9장 합산 {q+1}번 예측 전 답 노출')
    pg.click('.mn [data-q="4"]');[pg.click(f'[data-j="{j}"] >> nth=0') for j in (0,1)];pg.click('#chk');pg.click('[data-case="0"]');pg.wait_for_timeout(60);ok(pg.evaluate('S.view')==1 and '방에 다는' in pg.inner_text('#c0'),'9장 합산 사례 단추');pg.click('[data-case="1"]');pg.wait_for_timeout(60);ok(pg.evaluate('S.view===2&&S.q===2&&S.a===0'),'9장 합산 사례 단추 되돌리기')
    # 9장 합산: 조건 전체에서 이름의 겹침과 잘림
    LAP="""ids=>{const out=[];for(const g of document.querySelectorAll(ids)){if(!g.getClientRects().length)continue;const B=g.getBoundingClientRect(),L=[...g.querySelectorAll('text:not(.tick):not(.ax)')].map(e=>[e.textContent,e.getBoundingClientRect()]);L.forEach(([n,r],i)=>{if(r.right>B.right+2||r.left<B.left-2||r.top<B.top-2||r.bottom>B.bottom+2)out.push([n,'잘림']);L.slice(i+1).forEach(([m,q])=>{const a=Math.min(r.right,q.right)-Math.max(r.left,q.left),b=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(a>3&&b>5)out.push([n,m]);});});}return out;}"""
    must={1:['시장수요량'],2:['효율적인 수량','한계비용'],3:['효율적인 수량','한계비용']}
    for w in (1366,760,390):
        pg.set_viewport_size({'width':w,'height':768 if w>999 else 900});pg.click('.modes [data-mode="free"]')
        for v,(x,y,X,Y) in {1:('p','a',range(0,121,10),range(0,121,10)),2:('q','a',range(13),range(0,121,10)),3:('hJ','hK',range(0,81,10),range(0,81,10))}.items():
            pg.click(f'[data-view="{v}"]');bad=[]
            for i,j in itertools.product(X,Y):
                pg.evaluate('o=>labTest.setFree(o)',{x:i,y:j});bad+=[[i,j]+z for z in pg.evaluate(LAP,'#c1 svg,#c2 svg,#c3 svg')];t=pg.evaluate("document.querySelector('#c3').textContent")
                bad+=[[i,j,m,'빠짐'] for m in must[v] if m not in t and not (v==1 and i>=max(80,j))]
            ok(not bad,f'9장 합산 보기{v} {w} 이름 {len(bad)}: {bad[:12]}')
    # 9장 단계별 설명: 여는 방법, 넘기기, 두 방법의 값. 강의 문제의 조건과 겹치지 않는다
    for w,h in ((1366,768),(1440,900),(1300,760),(1080,1760),(760,850),(390,844)):
        sp=page(w,h);sp.goto(BASE+'demand-sum.html?mode=show');sp.wait_for_timeout(150);ok(sp.evaluate('App.mode')=='show' and sp.locator('#ctrl').is_hidden() and sp.locator('#barbox').is_hidden() and sp.is_disabled('[data-step="-1"]'),f'단계별 설명 열기 {w}')
        for i,(z,c,d) in enumerate(((2,0,0),(2,1,0),(2,1,1),(5,1,1),(5,1,1))):
            o=sp.evaluate(OVER);bad=sp.evaluate(LAP,'#s1 svg,#s2 svg');ok(not bad and not o['nan'] and o['x']<=2 and not o['bad'] and not o['txt'],f'단계별 설명 {w} {i+1}: {bad} {o}');ok(w<1366 or o['y']<=2,f'단계별 설명 {w} {i+1} 한 화면 초과 {o["y"]}')
            a,b=sp.inner_text('#s1h'),sp.inner_text('#s2h');ok((f'= {round(2*buys(80,80-10*z))}개' in a)==bool(c) and (f'= {round(2*val(80,z))}만원' in b)==bool(d),f'단계별 설명 값 {i+1} {a} {b}');ok(sp.inner_text('.stn')==f'단계 {i+1} / 5','단계 표시')
            if A.shots:pathlib.Path(A.shots).mkdir(parents=True,exist_ok=True);sp.screenshot(path=f'{A.shots}/demand-sum-{w}-show{i+1}.png',full_page=w<1000)
            if i<4:(sp.click('[data-step="1"]') if i%2 else sp.keyboard.press(('ArrowRight','PageDown')[i//2]));sp.wait_for_timeout(60)
        ok('P = 80 − 5Q' in sp.inner_text('#s1') and 'P = 160 − 20Q' in sp.inner_text('#s2'),f'단계별 설명 곡선 이름 {w}');sp.keyboard.press('PageUp');sp.keyboard.press('ArrowLeft');sp.wait_for_timeout(60);ok(sp.inner_text('.stn')=='단계 3 / 5','뒤로 넘기기');sp.click('#show');ok(sp.evaluate('App.mode')=='quiz' and sp.locator('#ctrl').is_visible() and sp.inner_text('#show')=='단계별 설명',f'설명 닫기 {w}');sp.click('#show');sp.click('[data-ui=reset]');ok(sp.evaluate('App.mode==="quiz"&&JSON.stringify(labTest.S)===JSON.stringify(LESSON.base)'),'설명에서 초기화');ok(not sp.err,f'단계별 설명 {sp.err}');sp.close()
    Z=pg.evaluate('LESSON.quiz.flatMap(q=>[{...LESSON.base,...q.from},{...LESSON.base,...q.from,...q.set}])');ok(not [z for z in Z if (z['view']==1 and z['p'] in (60,30)) or (z['view']==2 and z['a']==80 and z['q'] in (2,5))],'단계별 설명과 겹치는 문제 조건')
    pg.set_viewport_size({'width':1440,'height':900})
def model_optimization(pg):
    # 3장 하숙방: 강의안의 표를 원 단위로 다시 적고, 네 곳의 총비용을 하나씩 더해 비교한다
    pg.set_viewport_size({'width':1366,'height':768});pg.goto(BASE+'optimization.html');n=0;import re as rx3
    HOUSE=[('매우 인근',5,540000),('인근',10,460000),('외곽',15,400000),('매우 외곽',20,370000)]
    def house(w,a,b):
        c=[]
        for name,h,rent in HOUSE:
            t=0
            for _ in range(h):t+=w
            c.append(t+rent+a+(b if name=='외곽' else 0))
        return c
    ok(house(10000,0,0)==[590000,560000,550000,570000] and house(15000,0,0)==[615000,610000,625000,670000],'강의안 3장 하숙방 총비용')
    pg.click('text=자유 조정')
    for w,a,b in itertools.product(range(0,20001,1000),(-100000,-50000,0,50000,100000),range(-50000,50001,10000)):
        c=house(w,a,b);m=min(c);win=[HOUSE[i][0] for i in range(4) if c[i]==m];n+=1
        g=pg.evaluate('([w,a,b])=>{const x=labTest.rooms(w,a,b),o=LESSON.own({w,a,b},1);return[x.c,x.mc,x.best,o.map(a=>a.a),o.flatMap(a=>Object.values(a.fb)).join(" ")]}',[w/10000,a/10000,b/10000])
        ok(all(abs(x*10000-y)<.01 for x,y in zip(g[0],c)) and all(abs(x*10000-(c[i+1]-c[i]))<.01 for i,x in enumerate(g[1])),f'3장 하숙방 {w},{a},{b}: {g[:2]} {c}')
        ok(g[3]==[win[0] if len(win)==1 else '둘 이상 같다','up' if c[3]>c[2] else 'dn' if c[3]<c[2] else 'eq','up' if m>550000 else 'dn' if m<550000 else 'eq'],f'3장 하숙방 정답 {w},{a},{b}: {g[3]} {win}');ok(not rx3.search(r'NaN|undefined|null',g[4]),'3장 하숙방 설명')
    print('3장 하숙방 조건',n);n=0
    # 3장 디즈니 월드: 출처의 값에서 4인 가족의 비용을 다시 계산하고, 0~10일의 순편익을 하루씩 더해 모두 비교한다
    ADULT=[174,365.96,540.04,684.81,732.73,780.09,806.22,833.34,854.25,874.46];TK=[0]+[int((2*a+2*a*.97)*1.065+.5) for a in ADULT];BED,EAT=round(187*1.135),round(2*62.78+2*25.82)
    ok(TK==[0,730,1536,2266,2874,3075,3273,3383,3497,3585,3669] and (BED,EAT)==(212,177) and round((TK[4]+4*(BED+EAT))/4)==1108,f'3장 비용의 산정 {TK} {BED} {EAT}')
    def daily(c,d):return 1110 if c=='s' else TK[d]-TK[d-1]+(BED+EAT if c=='r' else 0)
    def stay(v,dec,f,c):
        out=[0];mb=[];x=v;t=-f
        for d in range(1,11):t+=max(0,x)-daily(c,d);out.append(t);mb.append(max(0,x));x-=dec
        return out,mb
    top3=lambda o:max(range(11),key=lambda i:o[i])
    for v,dec,f in itertools.product(range(1000,2501,50),range(50,301,50),range(0,3001,500)):
        R={}
        for c in 'str':
            o,mb=stay(v,dec,f,c);R[c]=(top3(o),o,mb);n+=1;ok(sorted(o)[-1]>sorted(o)[-2],f'3장 여행 동점 {v},{dec},{f},{c}')
            g=pg.evaluate('T=>{const x=labTest.trip(T.v,T.s,T.F,T.c);return[x.net,x.n,x.top]}',dict(v=v,s=dec,F=f,c=c));ok(all(abs(x-y)<1e-6 for x,y in zip(g[0],o)) and g[1]==top3(o) and abs(g[2]-max(o))<1e-6,f'3장 여행 {v},{dec},{f},{c}: {g[1:]} {top3(o)}')
        g=pg.evaluate('T=>{const o=LESSON.own(T,2);return[o.map(a=>a.a),o.flatMap(a=>Object.values(a.fb)).join(" ")]}',dict(v=v,s=dec,F=f));m,b=R['s'][0],R['r'][0];d5=R['r'][2][4]-daily('r',5)
        ok(g[0]==['가지 않는다' if m==0 else '4일보다 짧다' if m<4 else '4일' if m==4 else '4일보다 길다','짧다' if b<m else '길다' if b>m else '같다','up' if d5>0 else 'dn' if d5<0 else 'eq'],f'3장 여행 정답 {v},{dec},{f}: {g[0]} {m} {b} {d5}');ok(not rx3.search(r'NaN|undefined|null|-\d',g[1]),f'3장 여행 설명 {v},{dec},{f}: {g[1]}')
    print('3장 여행 조건',n)
    # 3장 문제와 해설에 적은 숫자
    ans3=lambda *z:(top3(stay(*z)[0]),max(stay(*z)[0]))
    ok([ans3(1650,150,0,'s'),ans3(2000,150,0,'s'),ans3(1650,150,0,'r'),ans3(1650,150,0,'t')[0],ans3(1650,150,1500,'r'),ans3(1650,150,2500,'r')[0]]==[(4,1260),(6,3090),(8,2391),10,(8,891),0],'3장 문제의 최적 일수와 순편익')
    ok([daily('r',1),daily('r',5),TK[5]-TK[4],stay(1650,150,0,'s')[1][4],stay(2000,150,0,'s')[1][4:7]]==[1119,590,201,1050,[1400,1250,1100]] and all(daily('r',d)<1110 for d in range(4,11)),'3장 해설의 숫자')
    ok([min(house(5000,0,0)),min(house(10000,50000,0)),house(10000,0,30000)]==[470000,600000,[590000,560000,580000,570000]] and [house(x,0,0).count(min(house(x,0,0))) for x in (6000,12000,16000,0)]==[2,2,2,1],'3장 하숙방 해설의 숫자')
    # 3장 음영: 이득(초록)과 손해(주황)의 넓이가 날마다의 순편익과 맞는가. 산정 기준 단추와 비용 단추가 작동하는가
    pg.click('[data-view="2"]')
    for v,dec,c in itertools.product((1000,1650,2500),(50,150,300),'str'):
        o,_=stay(v,dec,0,c);d=[o[i+1]-o[i] for i in range(10)];pg.evaluate('o=>labTest.setFree(o)',dict(v=v,s=dec,F=0,c=c))
        a=pg.evaluate("""()=>{const e=document.querySelector('#c2'),c=e.querySelector('clipPath rect'),W=+c.getAttribute('width'),H=+c.getAttribute('height')-2,x=labTest.trip(S.v,S.s,S.F,S.c),ym=500*Math.ceil((Math.max(S.v,...x.mc)+190)/500),R=[0,0];e.querySelectorAll('path[fill-opacity="0.38"]').forEach(k=>{const P=k.getAttribute('d').slice(1,-1).split('L').map(z=>z.split(' ').map(Number)),x=P.map(z=>z[0]),y=P.map(z=>z[1]);R[k.getAttribute('fill')==='#0a6e70'?0:1]+=(Math.max(...x)-Math.min(...x))*(Math.max(...y)-Math.min(...y))*11/W*ym/H;});return R;}""")
        ok(abs(a[0]-sum(x for x in d if x>0))<40 and abs(a[1]+sum(x for x in d if x<0))<40,f'3장 음영 {v},{dec},{c}: {a} {d}')
    pg.click('[data-cost="t"]');ok(pg.evaluate('S.c')=='t','3장 비용 단추');pg.click('[data-basis]');pg.wait_for_timeout(200);ok(pg.is_visible('#basis') and '2,874달러' in pg.inner_text('#cost'),'3장 산정 기준 보기');pg.click('[data-ui="detail"]')
    pg.click('.modes [data-mode="own"]');ok(pg.is_hidden('#cw'),'3장 예측에서 비용 단추 숨김');pg.click('.modes [data-mode="free"]')
    for w in (1366,390):
        pg.set_viewport_size({'width':w,'height':768 if w>999 else 900})
        for v in (1,2):
            pg.click(f'[data-view="{v}"]')
            bad=pg.evaluate("""v=>{const R=[],out=[];if(v===1)for(let w=0;w<=20;w+=2)for(const a of[-10,0,10])for(const b of[-5,-3,0,3,5])R.push({w:w/10,a,b});else for(const v of[1000,1300,1650,2000,2500])for(const s of[50,150,300])for(const F of[0,1500,3000])for(const c of['s','t','r'])R.push({v,s,F,c});
              for(const o of R){labTest.setFree(o);for(const g of document.querySelectorAll('#c1 svg,#c2 svg')){const B=g.getBoundingClientRect(),L=[...g.querySelectorAll('text:not(.ax)')].map(e=>[e.textContent,e.getBoundingClientRect()]);
               L.forEach(([n,r],i)=>{if(r.right>B.right+2||r.left<B.left-2||r.top<B.top-2||r.bottom>B.bottom+2)out.push([JSON.stringify(o),n,'잘림']);L.slice(i+1).forEach(([m,q])=>{const a=Math.min(r.right,q.right)-Math.max(r.left,q.left),b=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(a>3&&b>5)out.push([JSON.stringify(o),n,m]);});});}}return out;}""",v)
            ok(not bad,f'3장 보기{v} {w} 이름 겹침·잘림 {len(bad)}: {bad[:16]}')
    pg.set_viewport_size({'width':1440,'height':900})
def model_invisible_hand(pg):
    # 7장 중고시장: 사람을 한 명씩 두고 거래하게 한 다음, 각자의 이득을 더해 비교한다. 가장 큰 잉여는 모든 거래량을 비교해 찾는다
    pg.set_viewport_size({'width':1366,'height':768});pg.goto(BASE+'invisible-hand.html');n=0
    def used(p,d,rev=False,force=None):
        buy=sorted([max(0,v+d) for v in (70,60,50,40,30,20,10)],reverse=True);sell=[10,20,30,40,50,60,70];best=max(range(8),key=lambda k:(sum(buy[:k])-sum(sell[:k]),k));W=sum(buy[:best])-sum(sell[:best])
        if force is None:
            wb=[v for v in buy if v-p>=0];ws=[c for c in sell if p-c>=0];x,y=len(wb),len(ws);k=min(x,y)
            if rev:wb.reverse();ws.reverse()
        else:wb,ws,x,y,k=buy,sell,0,0,force
        cs=ps=0
        for v,c in zip(wb[:k],ws[:k]):cs+=v-p;ps+=p-c
        return x,y,k,cs,ps,cs+ps,W,W-cs-ps,best,min(i for i in range(8) if sum(buy[:i])-sum(sell[:i])==W)
    ok(used(40,0)[:8]==(4,4,4,60,60,120,120,0) and used(40,0,force=5)[5:8]==(100,120,20),'강의안 7장 중고시장 숫자')
    AREA="""()=>{const e=document.querySelector('#c1'),c=e.querySelector('clipPath rect'),W=+c.getAttribute('width'),H=+c.getAttribute('height')-2,ym=S.d>.5?100:80,R={cs:0,ps:0,dw:0,lap:0},Z=[];e.querySelectorAll('path[fill-opacity]').forEach(k=>{const P=k.getAttribute('d').slice(1,-1).split('L').map(z=>z.split(' ').map(Number)),x=P.map(z=>z[0]),y=P.map(z=>z[1]),q=[Math.min(...x),Math.max(...x),Math.min(...y),Math.max(...y)];const s=8/W*ym/H,f=k.getAttribute('fill');R[f==='#1f619c'?'cs':f==='#a5480f'?'ps':'dw']+=(q[1]-q[0])*(q[3]-q[2])*s;for(const z of Z){const a=Math.min(z[1],q[1])-Math.max(z[0],q[0]),b=Math.min(z[3],q[3])-Math.max(z[2],q[2]);if(a>1&&b>1)R.lap+=a*b*s;}Z.push(q);});return R;}"""
    rx=__import__('re');pg.click('text=자유 조정')
    for d in (-20,0,20):
        pe=[p for p in range(10,71) if used(p,d)[0]==used(p,d)[1]];ok(pe==[40+d//2],f'7장 균형가격 {d}: {pe}')
        for p_,rev in itertools.product(range(10,71,5),(False,True)):
            e=used(p_,d,rev);z=used(pe[0],d);n+=1
            g=pg.evaluate('([p,d,ord])=>{const b=labTest.market(p,d,ord),o=LESSON.own({p,d,ord},1);labTest.setFree({p,d,ord});return[[b.D,b.Su,b.q,b.cs,b.ps,b.w,b.ws,b.dwl],o.map(a=>a.a),o.flatMap(a=>Object.values(a.fb)).join(" "),b.lost.reduce((s,k)=>s+k[2]-k[1],0)]}',[p_,d,'rev' if rev else 'fwd'])
            ok(all(abs(a-b)<1e-9 for a,b in zip(g[0],e)) and abs(g[3]-e[7])<1e-9,f'7장 가격 {p_},{d},{rev}: {g[0]} {e[:8]} {g[3]}')
            ok(g[1]==['초과수요' if e[0]>e[1] else '초과공급' if e[0]<e[1] else '균형',sgn(z[2],e[2],0),sgn(z[5],e[5],0)],f'7장 가격 정답 {p_},{d},{rev}: {g[1]}');ok(not rx.search(r'NaN|undefined|null',g[2]),f'7장 가격 설명 {p_},{d}: {g[2]}')
            a=pg.evaluate(AREA);ok(abs(a['cs']-e[3])<1.2 and abs(a['ps']-e[4])<1.2 and abs(a['dw']-e[7])<1.2 and a['lap']<.5,f'7장 음영 {p_},{d},{rev}: {a} {e}')
    pg.click('[data-view="2"]')
    for d,k in itertools.product((-20,0,20),range(7)):
        e=used(40+d//2,d,force=k);u=used(40+d//2,d,force=k+1);z=used(40+d//2,d);n+=1
        g=pg.evaluate('([n,d])=>{const b=labTest.forced(n,d),o=LESSON.own({n,d},2);labTest.setFree({n,d});return[[b.q,b.cs,b.ps,b.w,b.ws,b.dwl],o.map(a=>a.a),o.flatMap(a=>Object.values(a.fb)).join(" ")]}',[k,d]);ok(all(abs(a-b)<1e-9 for a,b in zip(g[0],e[2:8])),f'7장 거래량 {k},{d}: {g[0]} {e}')
        ok(g[1]==['너무 적다' if k<e[9] else '너무 많다' if k>e[8] else '알맞다',sgn(e[5],u[5],0),sgn(z[5],e[5],0)],f'7장 거래량 정답 {k},{d}: {g[1]}');ok(not rx.search(r'NaN|undefined|null',g[2]),f'7장 거래량 설명 {k},{d}');a=pg.evaluate(AREA);ok(abs(a['dw']-e[7])<1.2,f'7장 거래량 음영 {k},{d}: {a} {e}')
    print('7장 중고시장 조건',n);n=0
    # 7장 두 공장: 비용을 0.001만 개씩 나누어 모두 비교하고, 한계비용은 총비용의 차이로 구한다
    TC=(lambda q:4+7*q+.25*q**3,lambda q:15+7*q-1.2*q*q+.2*q**3);MCx=lambda k,q:(TC[k](q+1e-4)-TC[k](max(0,q-1e-4)))/(1e-4+min(q,1e-4))
    make=lambda k,p_:max(range(9001),key=lambda i:p_*i/1000-TC[k](i/1000))/1000
    ok([make(0,10),make(1,10)]==[2,5] and abs(TC[1](5)/5-9)<1e-9 and abs(min(TC[0](i/1000)/(i/1000) for i in range(1,9000))-10)<1e-6 and TC[1](7)>70,'강의안 7장 두 공장 숫자')
    pg.click('[data-view="3"]')
    for Q in range(4,9):
        cost=lambda x:TC[0](Q-x)+TC[1](x);lo=max(0,Q-5);bx=min(range(lo*1000,Q*1000+1),key=lambda i:cost(i/1000))/1000
        for i in range(17):
            x=max(lo,min(Q,i*.5));x=bx if abs(x-bx)<.3 else x;q=(Q-x,x);n+=1
            g=pg.evaluate('([Q,xn])=>{const x=labTest.near(Q,xn),b=labTest.plants(Q,x),o=LESSON.own({Q,xn},3);labTest.setFree({Q,xn:x});return[b.P,b.m,b.q,b.mc,b.tc,b.best.tc,b.over,b.pi,o.map(a=>a.a),o.flatMap(a=>Object.values(a.fb)).join(" ")]}',[Q,i*.5])
            ok(abs(g[1][1]-bx)<.002 and abs(g[2][1]-x)<.002 and abs(g[5]-cost(bx))<1e-4 and abs(g[4]-cost(x))<.01 and abs(g[6]-(cost(x)-cost(bx)))<.01,f'7장 두 공장 {Q},{i*.5}: {g[:7]} {bx} {cost(bx)}')
            ok(all(abs(make(k,g[0]+1e-6)-g[1][k])<.06 for k in (0,1)),f'7장 가격으로 정한 생산량 {Q}: {g[0]} {g[1]}');ok(all(abs(g[3][k]-MCx(k,q[k]))<.02 and abs(g[7][k]-(g[0]*q[k]-TC[k](q[k])))<.03 for k in (0,1)),f'7장 한계비용·이윤 {Q},{x}: {g[3]} {g[7]}')
            m=[MCx(0,q[0]),MCx(1,q[1])];same=cost(x)-cost(bx)<.005;ok(g[8]==['같다' if same else '새 공장' if m[1]>m[0] else '오래된 공장','같다' if same else '많다','eq' if Q==7 else 'up' if Q>7 else 'dn'],f'7장 두 공장 정답 {Q},{x}: {g[8]}');ok(not rx.search(r'NaN|undefined|null',g[9]),'7장 두 공장 설명')
            a=pg.evaluate("""()=>{let R=0;for(const id of['f0','f1']){const e=document.getElementById(id),c=e.querySelector('clipPath rect'),W=+c.getAttribute('width'),H=+c.getAttribute('height')-2;e.querySelectorAll('path[fill-opacity]').forEach(k=>{const P=k.getAttribute('d').slice(1,-1).split('L').map(z=>z.split(' ').map(Number));let A=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1];});R+=Math.abs(A/2)*8/W*30/H;});}return R;}""");ok(abs(a-g[6])<.25,f'7장 더 든 비용의 음영 {Q},{x}: {a} {g[6]}')
    print('7장 두 공장 조건',n)
    # 7장 강의 문제의 해설에 적은 숫자
    ok([round(TC[0](2)+TC[1](5),1),round(TC[0](0)+TC[1](7),1),round(70-TC[1](7),1),round(50-TC[1](5),1),make(0,7),make(1,7),round(TC[0](0)+TC[1](4),1),round(TC[0](2)+TC[1](2),1)]==[65,77.8,-3.8,5,0,4,40.6,45.8],f'7장 해설 숫자 {TC[0](2)+TC[1](2)}');ok([used(20,0)[2:6],used(20,0,True)[2:6],used(60,0)[2:6],used(50,20)[2:6]]==[(2,90,10,100),(2,10,10,20),(2,10,90,100),(5,100,100,200)],'7장 1·2·3·5번 숫자')
    # 7장: 조건 전체에서 그래프의 이름이 잘리거나 겹치지 않는지 확인한다
    for w in (1366,390):
        pg.set_viewport_size({'width':w,'height':768 if w>999 else 900})
        for v in (1,2,3):
            pg.click(f'[data-view="{v}"]')
            bad=pg.evaluate("""v=>{const R=[],out=[];if(v===1)for(let p=10;p<=70;p+=5)for(const d of[-20,0,20])for(const ord of['fwd','rev'])R.push({p,d,ord});if(v===2)for(let n=0;n<=6;n++)for(const d of[-20,0,20])R.push({n,d});if(v===3)for(let Q=4;Q<=8;Q++)for(let xn=0;xn<=8;xn+=.5)R.push({Q,xn:labTest.near(Q,xn)});
              for(const o of R){labTest.setFree(o);for(const g of document.querySelectorAll('#c1 svg,#f0 svg,#f1 svg')){if(!g.getClientRects().length)continue;const B=g.getBoundingClientRect(),L=[...g.querySelectorAll('text:not(.tick):not(.ax)')].map(e=>[e.textContent,e.getBoundingClientRect()]);
               L.forEach(([n,r],i)=>{if(r.right>B.right+2||r.left<B.left-2||r.top<B.top-2||r.bottom>B.bottom+2)out.push([JSON.stringify(o),n,'잘림']);L.slice(i+1).forEach(([m,q])=>{const a=Math.min(r.right,q.right)-Math.max(r.left,q.left),b=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(a>3&&b>5)out.push([JSON.stringify(o),n,m]);});});}}return out;}""",v)
            ok(not bad,f'7장 보기{v} {w} 이름 겹침·잘림 {len(bad)}: {bad[:14]}')
    # 7장: 균형으로 보내기, 거래 순서 단추
    pg.set_viewport_size({'width':1366,'height':768});pg.click('[data-view="1"]');pg.evaluate("labTest.setFree({p:20,d:20,ord:'rev'})");pg.click('#adj');pg.wait_for_timeout(60);ok(pg.evaluate('[S.p,S.ord].join()')=='50,fwd','균형으로 보내기');pg.click('.modes [data-mode="own"]');z=pg.evaluate('JSON.stringify(S)');pg.click('[data-ord="rev"]');ok(pg.evaluate('T.ord')=='rev' and pg.evaluate('JSON.stringify(S)')==z and '거꾸로' in pg.inner_text('.sit') and pg.locator('#adj').is_hidden(),'예측 전 거래 순서');pg.click('.modes [data-mode="free"]');pg.click('[data-view="3"]');pg.evaluate('labTest.setFree({Q:8,xn:4})');pg.click('#adj');pg.wait_for_timeout(60);ok(abs(pg.evaluate('S.xn')-5.467)<.002,'시장의 배분으로');pg.set_viewport_size({'width':1440,'height':900})
def names8(pg,slug,ids,grid):
    # 8장: 조건 전체에서 그래프의 이름이 잘리거나 겹치지 않는지 확인한다
    for w in (1366,390):
        pg.set_viewport_size({'width':w,'height':768 if w>999 else 900});pg.goto(BASE+slug+'.html');pg.click('text=자유 조정')
        bad=pg.evaluate("""ids=>{const R=[],out=[];GRID;for(const o of R){labTest.setFree(o);for(const v of document.querySelectorAll(ids)){const B=v.getBoundingClientRect(),L=[...v.querySelectorAll('text:not(.tick):not(.ax)')].map(e=>[e.textContent,e.getBoundingClientRect()]);
          L.forEach(([n,r],i)=>{if(r.right>B.right+2||r.left<B.left-2||r.top<B.top-2||r.bottom>B.bottom+2)out.push([JSON.stringify(o),n,'잘림']);L.slice(i+1).forEach(([m,q])=>{const a=Math.min(r.right,q.right)-Math.max(r.left,q.left),b=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(a>3&&b>5)out.push([JSON.stringify(o),n,m]);});});}}return out;}""".replace('GRID',grid),ids)
        ok(not bad,f'{slug} {w} 이름 겹침·잘림 {len(bad)}: {bad[:25]}')
def model_comparative_advantage(pg):
    # 8장 비교우위: 각자 자신의 노동일수를 가장 줄이는 거래량을 따로 구하고, 적은 쪽에 맞춘다(화면의 공식과 다른 방법)
    pg.set_viewport_size({'width':1366,'height':768});pg.goto(BASE+'comparative-advantage.html');n=0
    def person(a,b,r):
        """프로그램을 파는 양 z(음수면 사는 양)에 따른 노동일수. 240개씩 갖추고, 생산량은 음수가 될 수 없다."""
        days=lambda z:(240+z)/a+(240-z*r)/b;lo,hi=-240,240/r;d=days(hi)-days(lo)
        return days,(None if abs(d)<1e-9 else hi if d<0 else lo)
    def bargain(w,r):
        dk,zk=person(16,w,r);dj,zj=person(8,16,r);same=abs(w/16-2)<1e-9
        if same or (zk and zj and zk*zj>0):z=0            # 둘 다 팔려고 하거나 둘 다 사려고 하면 교역이 없다
        else:z=zk if zj is None else -zj if zk is None else math.copysign(min(abs(zk),abs(zj)),zk)
        if zj is None and z and abs(z)>(240 if z>0 else 240/r):z=math.copysign(240 if z>0 else 240/r,z)
        if zk is None and z and abs(z)>(240/r if z>0 else 240):z=math.copysign(240/r if z>0 else 240,z)
        return dk(z),dj(-z),dk(0),dj(0),z
    b=bargain(8,1);ok([round(v,6) for v in b]==[30,30,45,45,240],f'강의안 8장 처음 능력 {b}');b=bargain(24,1);ok([round(v,6) for v in b]==[25,45,25,45,0],f'강의안 8장 1대 1 거절 {b}')
    b=bargain(24,1.8);ok(abs((b[2]-b[0])-(b[3]-b[1]))<1e-9,'8장 노동일수 이득이 같은 교역조건');b=bargain(24,1.75);ok(abs(b[4]-240/1.75)<1e-9 and [round(v,1) for v in b[:2]]==[23.6,42.9],f'8장 1.75 {b}')
    for w,ri in itertools.product(range(8,49,4),range(10,61)):
        r=round(ri*.05,2);e=bargain(w,r);g=pg.evaluate('([w,r])=>{const b=labTest.deal(w,r),o=LESSON.own({w,r});return[[b.dK,b.dJ,b.aK,b.aJ,b.s*b.n],o.map(a=>a.a),o.flatMap(a=>Object.values(a.fb)).join(" "),b.uK,b.uJ,b.K,b.J]}',[w,r]);n+=1
        ok(all(abs(a-b)<1e-6 for a,b in zip(g[0],e)),f'비교우위 {w},{r}: {g[0]} {e}')
        gk,gj=e[2]-e[0],e[3]-e[1];ok(g[1]==['없음' if w==32 else '프로그램' if w<32 else '웹사이트','dn' if gk>1e-9 else 'eq','dn' if gj>1e-9 else 'eq'],f'8장 정답 {w},{r}: {g[1]}');ok(gk>-1e-9 and gj>-1e-9,f'손해 보는 교역 {w},{r}')
        for x,y in ((e[2],e[0]),(e[3],e[1])):ok((x-y<1e-9)==(f'{x:.1f}'==f'{y:.1f}'),f'표의 반올림 {w},{r} {x} {y}')
        z=abs(e[4]);ok(abs(g[3]*z/w-gk)<1e-6 and abs(g[4]*z/16-gj)<1e-6 and (not z or abs(g[3]+g[4]-abs(w/16-2))<1e-9),f'1개당 이득 {w},{r}')
        if w<32 and r>=1 and z:ok(abs(e[0]-(240+240/r)/16)<1e-9,f'강의 노트 방식과 경상의 노동일수 {w},{r}')
        ok(not __import__('re').search(r'NaN|undefined',g[2]),f'8장 설명 {w},{r}')
    print('8장 능력·교역조건 조합',n)
    names8(pg,'comparative-advantage','#c1 svg,#tl svg',"for(let w=8;w<=48;w+=4)for(let r=.5;r<3.01;r+=.1)R.push({w,r:+r.toFixed(2)})")
    # 8장 단계별 설명: 두 사람의 시간을 나누는 모든 방법을 늘어놓아 같은 웹사이트 수에서 프로그램이 가장 많은 조합과 비교한다
    from fractions import Fraction
    ways=lambda v:[(2*j+Fraction(k*v,8),(8-j)+2*(8-k)) for j in [Fraction(x,2) for x in range(17)] for k in [Fraction(x,2) for x in range(17)]]
    for v in (8,24):
        W=ways(v)
        for h2 in range(33):
            x,y=pg.evaluate('([h,v])=>labTest.Show.path(h,v)',[h2/2,v]);best=max(b for a,b in W if a>=x-1e-9);ok(abs(best-y)<1e-9,f'8장 설명의 선 {v} {h2/2}: {x},{y} {best}')
    lose=lambda n,v:(Fraction(n*8,v)*2,Fraction(n,2));ok(lose(2,8)==(4,1) and lose(6,24)==(4,3) and lose(1,8)==(2,Fraction(1,2)),'8장 설명 기회비용');ok((24-2*8,24-4)==(8,20) and (8,8) in ways(8) and (8,20) in ways(8),'8장 설명 순서를 바꾼 경우')
    b=bargain(8,1);ok(b[:4]==(30,30,45,45) and 16*30==480,'8장 설명 교환');ok(Fraction(480,16)==30 and 240/16+240/24==25,'8장 설명 거절');ok((Fraction(16,8),Fraction(24,16))==(2,Fraction(3,2)),'8장 설명 두 기울기')
    SAY=[('24개','누구에게'),('프로그램 4개','1개를 포기','3개 더'),('2개 늘','1개씩'),('8시간을 모두',),('0.5개에서 2개로','T에서 꺾인다'),('20개가 아니라 8개',),('480개씩','240개씩','45일','30일'),('8개에서 24개','프로그램 4개','3개','T는 그대로'),('25일','30일','2개','1.5개','교역조건의 범위')]
    CELL=['웹사이트 0개, 프로그램 24개','웹사이트 2개, 프로그램 23개','웹사이트 16개, 프로그램 16개','웹사이트 16개, 프로그램 16개','웹사이트 24개, 프로그램 0개','웹사이트 8개, 프로그램 8개','웹사이트 16개, 프로그램 16개','웹사이트 6개, 프로그램 21개','']
    SHLAP="""()=>{const out=[];for(const g of document.querySelectorAll('#c1 svg,#tl svg')){if(!g.getClientRects().length)continue;const B=g.getBoundingClientRect(),L=[...g.querySelectorAll('text:not(.tick):not(.ax)')].map(e=>[e.textContent,e.getBoundingClientRect()]);L.forEach(([n,r],i)=>{if(r.right>B.right+2||r.left<B.left-2||r.top<B.top-2||r.bottom>B.bottom+2)out.push([n,'잘림']);L.slice(i+1).forEach(([m,q])=>{const a=Math.min(r.right,q.right)-Math.max(r.left,q.left),b=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(a>3&&b>5)out.push([n,m]);});});}return out;}"""
    for w,h in ((1366,768),(1300,760),(1080,1760),(760,850),(390,844),(320,700)):
        pg.set_viewport_size({'width':w,'height':h});pg.goto(BASE+'comparative-advantage.html?mode=show');pg.wait_for_timeout(120);ok(pg.evaluate('App.mode')=='show' and pg.locator('#ctrl').is_hidden() and pg.locator('#res').is_hidden() and pg.is_disabled('#pred .row button >> nth=0'),f'8장 설명 열기 {w}')
        for i in range(9):
            if i:pg.keyboard.press('PageDown') if i%2 else pg.click('#pred .row button >> nth=1')
            pg.wait_for_timeout(60);t=pg.inner_text('.stt');ok(pg.inner_text('.stn')==f'단계 {i+1} / 9' and all(z in t for z in SAY[i]),f'8장 설명 {i+1} {t}');ok(not CELL[i] or CELL[i] in pg.inner_text('#cells'),f'8장 설명 시간 {i+1} {pg.inner_text("#cells")}')
            ok([pg.locator(z).is_visible() for z in('#cellp','#barp','#tlp')]==[i!=8,i==6,i==8],f'8장 설명 {i+1} 보이는 패널');o=pg.evaluate(OVER);bad=pg.evaluate(SHLAP);ok(o['x']<=2 and not o['bad'] and not o['txt'] and not o['nan'] and not bad and (w not in (1366,1300) or max(o['side'],o['y'])<=2),f'8장 설명 {i+1} {w} 화면 {o} {bad}')
            if A.shots:pathlib.Path(A.shots).mkdir(parents=True,exist_ok=True);pg.screenshot(path=f'{A.shots}/comparative-advantage-show{i+1}-{w}.png',full_page=w<1000)
        pg.keyboard.press('ArrowRight');ok(pg.inner_text('.stn')=='단계 9 / 9','8장 설명 마지막');pg.keyboard.press('ArrowLeft');pg.keyboard.press('PageUp');ok(pg.inner_text('.stn')=='단계 7 / 9' and '−15.0일' in pg.inner_text('#bars'),'8장 설명 뒤로');pg.click('[data-go="7"]');ok(pg.inner_text('.stn')=='단계 8 / 9','8장 설명 부분 고르기')
    for k,(a,word) in enumerate((('경상이에게','더 많이 잃는다'),('진주에게','맞다'))):pg.click('[data-go="0"] >> nth=0');pg.click(f'[data-pick] >> nth={k}');ok(pg.inner_text('.stn')=='단계 2 / 9' and word in pg.inner_text('.stt'),f'8장 설명 답 {a}')
    for k,word in enumerate(('진주가 만들 때의 값','맞다')):pg.evaluate('labTest.Show.go(3)');pg.click(f'[data-pick] >> nth={k}');ok(pg.inner_text('.stn')=='단계 5 / 9' and word in pg.inner_text('.stt'),f'8장 설명 답 {k}')
    pg.evaluate('labTest.Show.go(8)');pg.click('#pred .main');ok(pg.evaluate('App.mode+App.q+App.done.size')=='quiz00' and pg.locator('#res').is_hidden() and pg.locator('#cellp').is_hidden() and pg.locator('#barp').is_visible() and pg.locator('#key').is_visible(),'8장 설명에서 강의 문제로');pg.click('#show');pg.click('[data-ui=reset]');ok(pg.evaluate('App.mode')=='quiz' and pg.inner_text('#show')=='단계별 설명' and not pg.err,f'8장 설명에서 초기화 {pg.err}')
    Z=pg.evaluate('LESSON.quiz.map(q=>({...LESSON.base,...q.from,...q.set}))');ok(not [z for z in Z if (z['w'],z['r']) in ((8,1),(24,1))],f'8장 설명과 겹치는 문제 조건 {Z}')
def model_world_price(pg):
    # 8장 국제가격: 국내 균형은 이분법, 잉여는 적분으로 구한다
    pg.goto(BASE+'world-price.html');n=0
    integ=lambda f,a,b,k=2000:0 if b<=a else sum(f(a+(b-a)*(i+.5)/k) for i in range(k))*(b-a)/k*100
    def shoes(pw,dd,ds):
        d=lambda p:max(0,4.5+dd-p/2);s=lambda p:max(0,p/2-.5+ds);p0=root(lambda p:4.5+dd-p/2-(p/2-.5+ds),0,14)
        return p0,d(p0),d(pw),s(pw),integ(d,p0,14),integ(s,0,p0),integ(d,pw,14),integ(s,0,pw)
    ok([round(v,1) for v in shoes(7,0,0)]==[5,2,1,3,400,400,100,900] and [round(v,1) for v in shoes(3,0,0)]==[5,2,3,1,400,400,900,100],'강의안 8장 운동화 숫자')
    for pw,dd,ds in itertools.product(range(1,10),range(-2,3),range(-2,3)):
        e=shoes(pw,dd,ds);g=pg.evaluate('([pw,dd,ds])=>{const b=labTest.trade(pw,dd,ds),o=LESSON.own({pw,dd,ds});return[[b.P0,b.Q0,b.Qd,b.Qs,b.cs0,b.ps0,b.cs,b.ps],o.map(a=>a.a),o.flatMap(a=>Object.values(a.fb)).join(" ")]}',[pw,dd,ds]);n+=1
        ok(all(abs(a-b)<.05 for a,b in zip(g[0],e)),f'국제가격 {pw},{dd},{ds}: {g[0]} {e}');x=e[3]-e[2];dw=e[6]+e[7]-e[4]-e[5];y=abs(x)<1e-6
        ok(g[1]==['교역 없음' if y else '수출' if x>0 else '수입','없음' if y else '생산자' if e[7]-e[5]>1 else '소비자','eq' if y else 'up'],f'8장 국제가격 정답 {pw},{dd},{ds}: {g[1]}');ok(y or dw>1,f'교역의 이득 {pw},{dd},{ds} {dw}');ok(not __import__('re').search(r'NaN|undefined',g[2]),'8장 설명')
        # 네 구역의 음영 넓이가 잉여와 같은지 그림에서 직접 잰다
        a=pg.evaluate("""([pw,dd,ds])=>{labTest.setFree({pw,dd,ds});const e=document.querySelector('#c1'),c=e.querySelector('clipPath rect'),W=+c.getAttribute('width'),H=+c.getAttribute('height')-2,b=labTest.trade(pw,dd,ds),xm=Math.max(5,b.Qd,b.Qs),ym=Math.max(10,b.top),R={};
          e.querySelectorAll('path[fill-opacity]').forEach(k=>{const P=k.getAttribute('d').slice(1,-1).split('L').map(z=>z.split(' ').map(Number));let A=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1];});const id=k.getAttribute('fill')+k.getAttribute('fill-opacity');R[id]=(R[id]||0)+Math.abs(A/2)*xm/W*ym/H*100;});return R;}""",[pw,dd,ds])
        imp=x<-1e-6;exp_=x>1e-6;want={'#1f619c0.2':e[6] if exp_ else e[4],'#a5480f0.2':e[7] if imp else e[5],'#a5480f0.42':e[4]-e[6] if exp_ else 0,'#1f619c0.42':e[5]-e[7] if imp else 0,'#0a6e700.34':dw}
        ok(all(abs(a.get(k,0)-v)<2.5 for k,v in want.items()),f'8장 음영 {pw},{dd},{ds}: {a} {want}')
    print('8장 국제가격·수요·공급 조합',n)
    names8(pg,'world-price','#c1 svg',"for(let pw=1;pw<=9;pw++)for(let dd=-2;dd<=2;dd++)for(let ds=-2;ds<=2;ds++)R.push({pw,dd,ds})")
# 움직임: 화면 시각(n)을 직접 넣어 강의 문제의 모든 움직임을 확인한다. 시각이 시작보다 앞서면 처음 값에 머물고, 중간에는 두 값 사이에 있고, 끝에는 정한 값이 되어야 한다
MOVE="""()=>{const raf=requestAnimationFrame,out=[];let f=null,cnt=0;
 const num=o=>Object.keys(o).filter(k=>typeof o[k]==='number'&&k!=='view');
 try{LESSON.quiz.forEach((q,i)=>{for(const to of [q.set,...(q.cases||[]).map(c=>c[1])]){
   openQ(i);const a={...S},b={...S,...to},ks=num(b).filter(k=>a[k]!==b[k]);window.requestAnimationFrame=g=>{f=g;return 0;};f=null;goTo(b,1000);if(!f){out.push([i+1,'움직이지 않음']);continue;}
   const t=performance.now(),go=(d,why,bad)=>{const g=f;f=null;g(t+d);cnt++;const k=ks.find(bad);if(k)out.push([i+1,why,k,a[k],S[k],b[k]]);if(document.querySelector('main').innerHTML.includes('NaN'))out.push([i+1,why,'NaN']);};
   for(const d of [-1200,-50])go(d,'시작 전',k=>S[k]!==a[k]);
   go(300,'중간',k=>!(Math.min(a[k],b[k])<S[k]&&S[k]<Math.max(a[k],b[k])));
   go(1500,'끝',k=>S[k]!==b[k]);if(f)out.push([i+1,'멈추지 않음']);}});}
 finally{window.requestAnimationFrame=raf;openQ(0);}
 return[cnt,out];}"""
with sync_playwright() as p:
    br=p.chromium.launch(args=['--no-sandbox'])
    def page(w=1440,h=900,**k):
        pg=br.new_page(viewport={'width':w,'height':h},reduced_motion='reduce',**k);A.wide and pg.add_init_script("addEventListener('DOMContentLoaded',()=>document.head.insertAdjacentHTML('beforeend','<style>body{letter-spacing:.06em}</style>'))");pg.err=[];pg.on('pageerror',lambda e:pg.err.append(str(e)));return pg
    for slug in SLUGS:
        f=globals().get('model_'+slug.replace('-','_'));ok(f,f'{slug} 독립 검산이 없다')
        if f:pg=page();f(pg);ok(not pg.err,f'{slug} 검산 중 오류 {pg.err}');pg.close()
    # 2. 강의 문제: 정답을 고르면 모두 일치하고, 실제 그래프 상태의 방향과도 맞는가. 모든 오답에 설명이 있는가
    for slug in SLUGS:
        for w,h in [(1366,768),(1440,900),(1080,1760),(1024,1366),(1000,850),(760,850),(390,844)]:
            pg=page(w,h);pg.goto(BASE+slug+'.html');pg.wait_for_timeout(150);nq=pg.evaluate('LESSON.quiz.length');views=pg.evaluate("[...new Set([...document.querySelectorAll('[data-view]')].map(b=>+b.dataset.view))]") or [0]
            def look(tag):
                pg.wait_for_timeout(60);o=pg.evaluate(OVER);ok(not o['nan'],f'{slug} {w} {tag} NaN');ok(o['x']<=2,f'{slug} {w} {tag} 가로 넘침 {o["x"]}');ok(not o['bad'],f'{slug} {w} {tag} 글자 넘침 {o["bad"]}');ok(not o['txt'],f'{slug} {w} {tag} 그래프 글자 잘림 {o["txt"]}')
                if w>=1366 and tag.endswith('x') and max(o['side'],o['ctrl'])>2:note.append(f'{slug} {w}x{h} {tag} 오른쪽 패널 안에서 {o["side"]}px 스크롤')
                elif w>=1366:ok(o['y']<=2 and o['side']<=2 and o['ctrl']<=2,f'{slug} {w}x{h} {tag} 한 화면 초과 {o["y"]},{o["side"]},{o["ctrl"]}')
                if h>w>=1000:
                    r=pg.evaluate('[...document.querySelectorAll("#mid .ch")].filter(e=>e.offsetParent).map(e=>e.clientHeight/e.clientWidth)');ok(r and max(r)<=1.25,f'{slug} {w}x{h} {tag} 세로 화면 그래프 비율 {r}');ok(w!=1080 or o['y']<=2,f'{slug} {w}x{h} {tag} 세로 화면 초과 {o["y"]}')
                if A.shots:pathlib.Path(A.shots).mkdir(parents=True,exist_ok=True);pg.screenshot(path=f'{A.shots}/{slug}-{w}-{tag}.png',full_page=w<1000)
            for q in range(nq):
                for wrong in (0,1):
                    if q or wrong:pg.click(f'.mn [data-q="{q}"]')
                    asks=pg.evaluate('q=>LESSON.quiz[q].ask.map(a=>[a.a,a.o||["up","eq","dn",...(LESSON.quiz[q].unsure?["?"]:[])],Object.keys(a.fb||{})])',q)
                    ok(pg.locator('#res').is_hidden(),f'{slug} 문제{q+1} 예측 전 결과 노출')
                    for j,(a,o,fb) in enumerate(asks):
                        ok(set(o)-{a}==set(fb),f'{slug} 문제{q+1}-{j+1} 오답 설명 {set(o)-{a}} {fb}')
                        pg.click(f'[data-j="{j}"][data-o="{next(v for v in o if v!=a) if wrong else a}"]')
                    pg.click('#chk');pg.wait_for_timeout(40);t=pg.inner_text('.why');pt=pg.inner_text('main');ok(slug=='market-shift' or (slug=='optimization' and not __import__('re').search(r'(?<![0-9])천원',pt)) or ('달러' not in pt and '천원' not in pt),f'{slug} 문제{q+1} 단위 표기');ok(not __import__('re').search(r'원(로|와|가|는|를)(?![가-힣])',pt),f'{slug} 문제{q+1} 조사');want=f'예측 {len(asks)}개 중 {0 if wrong else len(asks)}개'
                    ok(want in t,f'{slug} 문제{q+1} {t[:30]}');names=pg.evaluate('q=>LESSON.quiz[q].ask.map(a=>a.n||a.q)',q);got=[x for t in pg.locator('.fb b').all_inner_texts() for x in t.rstrip(':').split(', ')];ok(sorted(got)==(sorted(names) if wrong else []),f'{slug} 문제{q+1} 설명 항목 {got}');look(f'q{q+1}{"x" if wrong else "o"}')
            pg.click('.modes [data-mode="own"]')
            for v in views:
                if v:pg.click(f'[data-view="{v}"]')
                before=pg.evaluate('JSON.stringify(labTest.S)');k=pg.evaluate('sliders()[0].k');el=pg.locator(f'#n-{k}');el.fill(str(pg.evaluate('sliders()[0].min')));el.press('Tab')
                ok(pg.evaluate('JSON.stringify(labTest.S)')==before,f'{slug} 예측 전 그래프가 움직임');ok(pg.input_value(f'#r-{k}')==str(pg.evaluate('sliders()[0].min')),f'{slug} 숫자–슬라이더 연동')
                look(f'own{v}a')
                for j in range(pg.locator('#pred .seg').count()):pg.locator(f'[data-j="{j}"]').first.click()
                pg.click('#chk');look(f'own{v}b');ok(pg.evaluate('JSON.stringify(labTest.S)')!=before,f'{slug} 확인 후 그래프가 그대로');pg.click('#pred [data-draw]');look(f'own{v}c')
            pg.click('.modes [data-mode="free"]')
            for v in views:
                if v:pg.click(f'[data-view="{v}"]')
                ks=pg.evaluate('sliders().map(c=>[c.k,c.min/(c.m||1),c.max/(c.m||1)])')
                for i,combo in enumerate(itertools.product(*[(a,b) for _,a,b in ks])):
                    pg.evaluate('o=>labTest.setFree(o)',dict(zip([k[0] for k in ks],combo)));look(f'free{v}{i}')
            for u in ['large','detail']:pg.click(f'[data-ui={u}]');pg.wait_for_timeout(80);ok(pg.evaluate(OVER)['x']<=2,f'{slug} {w} {u} 가로 넘침')
            if A.shots:pg.screenshot(path=f'{A.shots}/{slug}-{w}-detail.png',full_page=True)
            ok(pg.locator('#explain').is_visible(),f'{slug} 상세 설명');pg.click('[data-ui=reset]');ok(pg.evaluate('labTest.log.length===0&&labTest.App.mode==="quiz"&&JSON.stringify(labTest.S)===JSON.stringify({...LESSON.base,...LESSON.quiz[0].from})'),f'{slug} 초기화')
            ok(not pg.err,f'{slug} {w} {pg.err}');pg.close()
        # 움직임의 첫 순간과 끝
        pg=page();pg.goto(BASE+slug+'.html');pg.emulate_media(reduced_motion='no-preference');pg.wait_for_timeout(100);c,bad=pg.evaluate(MOVE);ok(c>=4*pg.evaluate('LESSON.quiz.length') and not bad,f'{slug} 움직임 {c}장면 가운데 {len(bad)}곳 {bad[:3]}');ok(not pg.err,f'{slug} 움직임 {pg.err}');note.append(f'{slug} 움직임 {c}장면');pg.close()
        # 3. iframe 높이 전달과 ping 응답
        for w in (760,390,1100):
            pg=page(w,900);pg.goto(BASE+'README.md');pg.set_content(f'<body style="margin:0"><iframe id=f src="{BASE}{slug}.html" style="width:100%;height:850px;border:0"></iframe><script>window.m=[];addEventListener("message",e=>m.push(e.data))</script>');pg.wait_for_timeout(500)
            a=pg.evaluate('m.length');ok(a>0 and pg.evaluate('m.at(-1).type==="econviz-height"&&m.at(-1).h>300'),f'{slug} 높이 메시지')
            pg.evaluate('m.length=0;f.contentWindow.postMessage({type:"econviz-ping"},"*")');pg.wait_for_timeout(150);ok(pg.evaluate('m.length')>0,f'{slug} ping 응답')
            hh=pg.evaluate('m.at(-1)?.h');pg.evaluate('h=>f.style.height=h+"px"',hh);pg.wait_for_timeout(300);ok(abs(pg.evaluate('m.at(-1).h')-hh)<=3,f'{slug} iframe 높이가 계속 커짐');note.append(f'{slug} iframe {w}px 높이 {hh}');pg.close()
    br.close()
print('\n'.join([x for x in note if '경계' not in x]));print(json.dumps({'실패':len(fail)},ensure_ascii=False))
raise SystemExit(1 if fail else 0)
