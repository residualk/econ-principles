"""src/의 공통 모듈과 주제별 모형을 합쳐 독립 실행 HTML을 만든다. 사용: python src/build.py [--check]"""
import json,pathlib,sys
ROOT=pathlib.Path(__file__).resolve().parents[1]
R=lambda p:(ROOT/p).read_text(encoding='utf-8').strip()
UI='<div class="lab-actions"><button data-ui="detail" aria-pressed="false">상세 보기</button><button data-ui="large" aria-pressed="false">큰 글자</button><button data-ui="reset">초기화</button><button data-ui="full">전체 화면</button></div>'
LABS={
'market-shift':dict(ch='제4장',title='수요·공급의 이동과 균형',desc='원유시장의 수요와 공급을 이동시키기 전에 결과를 버튼으로 예측하고, 그래프로 확인하는 경제학원론 제4장 시각화 자료입니다.',
 css='#pad{height:178px;cursor:crosshair;touch-action:none;position:relative}#pad svg{display:block;max-width:none;margin:0}@media(max-width:999px){.ch{height:390px}}@media(max-width:679px){.ch{height:320px}}',
 btn='<button id="adj" data-free>균형까지 조정</button>',
 left='<section class="lab-panel" id="padbox"><h2>이동 지도</h2><div id="pad"></div><p class="lab-note">가로는 수요, 세로는 공급의 이동이다. 긴 점선은 가격이, 짧은 점선은 거래량이 변하지 않는 조합이다.</p></section>',
 mid='<section class="lab-panel grow"><h2>원유시장의 균형</h2><div class="ch" id="c1"></div></section>',
 explain='<h2>계산 방법과 가정</h2><p>곡선은 강의안의 원유시장 그래프와 노트의 수치를 지나도록 그렸다. 50달러에서 수요량과 공급량은 35억 배럴로 같고, 70달러에서는 25억과 43억, 35달러에서는 46억과 28억 배럴이다. 사이의 값은 단조 3차 보간으로 구한다.</p><p>곡선의 이동은 모든 가격에서 수량이 같은 폭으로 변하는 것으로 가정한다. 사건별 이동 폭은 방향을 보이기 위한 가정이며 실제 추정값이 아니다.</p><h3>수요의 변화와 수요량의 변화</h3><p>소득, 기호, 관련 재화의 가격, 구매자의 수, 미래에 대한 기대가 변하면 수요곡선이 이동한다. 원유 가격이 변하면 수요곡선 위에서 움직인다. 공급도 마찬가지로, 투입재 가격, 기술, 판매자의 수, 기대가 변할 때 공급곡선이 이동한다.</p>'),
'consumer-choice':dict(ch='제5장',money='금액은 학습용 가상 수치이다.',title='가격·소득 변화와 소비자 선택',desc='청바지와 스웨터의 가격과 소득이 변할 때 최적 묶음을 버튼으로 예측하고, 예산선과 수요곡선으로 확인하는 경제학원론 제5장 시각화 자료입니다.',
 css='.duo{display:grid;grid-template-columns:1fr 1fr;gap:12px;flex:1 1 0;min-height:0}.duo>div{display:flex;flex-direction:column;min-width:0;min-height:0}#mb{border-collapse:separate;border-spacing:3px 2px}#mb td,#mb th{text-align:center;border:0;padding:5px 0}#mb td:first-child,#mb th:first-child{text-align:left;width:66px;font-weight:700}#mb td:not(:first-child){background:#f0f4f4;border-radius:4px;color:var(--muted)}#mb td.buy{color:#fff;font-weight:700}#mb td.buy.j{background:#1f619c}#mb td.buy.s{background:#a5480f}@media(max-width:999px){.duo{flex:none}}@media(max-width:679px){.duo{grid-template-columns:1fr}.duo .ch{height:250px}#mb{border-spacing:2px;font-size:12px}#mb td:first-child,#mb th:first-child{width:44px}}',
 btn='<button id="all" data-free>수요곡선 전체 그리기</button>',left='',
 mid='<section class="lab-panel grow"><div class="duo"><div><p class="ct">예산선과 최적 묶음 <span id="spend"></span></p><div class="ch" id="c1"></div></div><div><p class="ct">청바지의 수요곡선</p><div class="ch" id="c2"></div></div></div></section><section class="lab-panel"><h2>만원당 한계편익</h2><table id="mb"></table><p class="lab-note">만원당 한계편익이 큰 단위부터 구매한다. 색칠한 칸이 그래프에 보이는 최적 묶음에서 구매한 단위이다.</p></section>',
 explain='<h2>계산 방법과 가정</h2><p>강의안의 총편익 표를 그대로 쓴다. 다만 스웨터 6벌의 총편익은 한계편익 50에 맞춰 435로 계산한다. 청바지와 스웨터를 0벌부터 8벌까지 조합해, 예산 안에서 총편익이 가장 큰 묶음을 찾는다.</p><h3>금액 단위</h3><p>강의안의 1달러를 1,000원으로 바꾸어 적었다. 환율로 환산한 값이나 실제 시장가격이 아니다. 그래프와 표는 만원 단위로 적으므로 강의안의 50달러는 5만원이 된다. 한계편익은 만원당으로 계산하므로 강의안의 달러당 4는 만원당 40이다. 숫자의 비율이 그대로여서 선택의 결과는 강의안과 같다.</p><h3>원당 한계편익 균등화</h3><p>재화를 무한히 나눌 수 있으면 최적 묶음에서 두 재화의 만원당 한계편익이 같다. 여기서는 한 벌 단위로만 살 수 있으므로 두 값이 정확히 같아지지 않는 경우가 있다. 청바지와 스웨터가 모두 2만 5천 원일 때가 그렇다.</p><h3>가격과 예산의 간격</h3><p>한 벌 단위로만 살 수 있으므로 가격은 2.5만원, 예산은 5만원씩 바꾼다. 간격이 더 좁으면 예산이 남거나, 가격이 오를 때 수요량이 늘어나는 경우가 섞인다. 지금의 간격에서도 가격과 소득의 조합에 따라 수요량이 이론과 다르게 움직일 수 있다. 예를 들어 청바지가 7.5만원일 때 예산을 25만원에서 30만원으로 늘리면 스웨터는 7벌에서 6벌로 줄어든다. 스웨터가 열등재여서가 아니라 한 벌 단위로 묶음을 바꾸기 때문이다.</p><p>스웨터 가격은 청바지 수요곡선이 이동하는 모습을 보기 위한 조건이므로 2.5만원과 5만원만 비교한다.</p><h3>표의 한도</h3><p>표가 8벌까지이므로 그 이상은 구매하지 않는 것으로 처리한다.</p>'),
'price-and-firm':dict(ch='제6장',money='금액은 학습용 가상 수치이다.',title='시장가격과 기업의 선택',desc='시장가격, 임금, 고정비용, 시장수요가 변할 때 기업의 생산과 진입·퇴출을 버튼으로 예측하고, 비용곡선으로 확인하는 경제학원론 제6장 시각화 자료입니다.',
 css='#v1,#v2{display:flex;flex-direction:column;flex:1 1 0;min-height:0}.duo{display:grid;grid-template-columns:1fr 1fr;gap:12px;flex:1 1 0;min-height:0}.duo>div{display:flex;flex-direction:column;min-width:0;min-height:0}.br{display:grid;grid-template-columns:52px minmax(0,1fr);align-items:center;margin-bottom:4px;font-weight:700}.br div{display:flex;height:23px;background:#edf2f2;border-radius:3px;overflow:hidden}.br i{font-style:normal;color:#fff;line-height:23px;padding-left:7px;white-space:nowrap;overflow:hidden}#bars{margin-top:8px}#bars p{margin:3px 0 0}@media(max-width:999px){#v1,#v2,.duo{flex:none}#v1 .ch{height:390px}}@media(max-width:679px){.duo{grid-template-columns:1fr}.duo .ch{height:270px}#v1 .ch{height:310px}}',
 btn='<button id="lr">장기균형까지 조정</button>',
 left='',
 mid='<section class="lab-panel grow"><div class="views" id="views"><button data-view="1" aria-pressed="true">단기: 가격과 생산량</button><button data-view="2" aria-pressed="false">장기: 진입과 퇴출</button></div><div id="v1"><p class="ct">개별 기업 <span>굵은 실선 구간이 단기 공급곡선이다</span></p><div class="ch" id="c1"></div><div id="bars"></div></div><div id="v2" hidden><div class="duo"><div><p class="ct">시장</p><div class="ch" id="c3"></div></div><div><p class="ct">개별 기업</p><div class="ch" id="c4"></div></div></div></div></section>',
 explain='<h2>계산 방법과 가정</h2><p>강의안의 치즈 포장 회사 자료(근로자 수와 하루 생산량, 일당 7만 2천 원, 고정비용 20만 원)로 한계비용을 구하고, 구간의 중간점을 매끄럽게 이었다. 가변비용은 한계비용을 더해 구한다. 매끄럽게 이었기 때문에 평균총비용의 최저점은 973개에서 약 900원으로, 강의안 표의 1,019개, 0.90달러와 생산량이 조금 다르다.</p><h3>금액 단위</h3><p>강의안의 1달러를 1,000원으로 바꾸어 적었다. 환율로 환산한 값이나 실제 시장가격이 아니다. 임금은 하루 5시간 일하는 근로자의 일당으로 가정한다. 가격은 10원, 이윤과 비용은 1천 원 단위로 반올림해 적는다.</p><h3>조업중단과 퇴출</h3><p>단기에는 고정비용을 피할 수 없으므로 가격이 평균가변비용의 최저점보다 낮을 때만 생산을 멈춘다. 장기에는 모든 비용을 피할 수 있으므로 가격이 평균총비용의 최저점보다 낮으면 시장에서 나간다.</p><h3>장기 화면의 가정</h3><p>시장수요곡선은 이 비용 자료에 맞춰 가정한 직선이다. 처음에는 비용조건이 같은 기업 100개가 장기균형에 있고, 진입과 퇴출이 비용조건을 바꾸지 않는다고 본다. 그래서 장기 시장공급곡선이 수평이 된다.</p>'),
}
def page(slug,m):
    return f'''<!doctype html>
<!-- src/build.py가 만든 파일이다. 고칠 때는 src/를 고치고 다시 만든다. -->
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{m['title']}</title><meta name="description" content="{m['desc']}">
<style>
{R('templates/lab-ui.css')}
{R('src/predict-lab.css')}
{m['css']}
</style></head><body>
<header class="lab-header"><h1>{m['title']}</h1>{UI}</header>
<main><div class="pl">
<div id="ctrl"><section class="lab-panel"><h2>실험 조건</h2><div id="sl"></div><p class="lab-note" id="lock"></p>{'<p class="lab-note">'+m['money']+'</p>' if m.get('money') else ''}{'<div class="row">'+m['btn']+'</div>' if m['btn'] else ''}</section>{m['left']}<section class="lab-panel" id="logbox"><h2>예측 기록</h2><div id="log"></div></section></div>
<div id="mid">{m['mid']}</div>
<div id="side"><section class="lab-panel"><div class="modes" role="group" aria-label="활동 선택"><button data-mode="quiz" aria-pressed="true">강의 문제</button><button data-mode="own" aria-pressed="false">내 조건으로 예측</button><button data-mode="free" aria-pressed="false">자유 조정</button></div><div id="pred"></div></section>
<section class="lab-panel"><h2>결과</h2><p class="wait" id="wait">예측을 고르고 확인하면 그래프가 움직이고 결과가 나타난다.</p><div id="res" hidden><table><thead><tr><th></th><th>처음</th><th>변화 후</th><th>변화</th></tr></thead><tbody id="rt"></tbody></table><ul class="read" id="rd"></ul><details class="lab-details"><summary>계산으로 확인</summary><div class="calc" id="calc"></div></details></div></section></div>
</div><section id="explain" class="lab-panel">{m['explain']}</section></main>
<script>
{R('templates/lab-ui.js')}
</script>
<script>
const LAB={json.dumps(dict(slug=slug,ch=m['ch'],title=m['title']),ensure_ascii=False)};
{R('src/result-code.js')}
{R('src/predict-lab.js')}
{R('src/submit.js')}
/* ───── 주제별 모형과 문제 ───── */
{R('src/'+slug+'.js')}
start();
</script></body></html>
'''
if __name__=='__main__':
    bad=[];files={slug+'.html':page(slug,m) for slug,m in LABS.items()}
    files['tools/check-results.html']=R('src/check-shell.html').replace('/*CODE*/',R('src/result-code.js'))+'\n'
    for slug,new in files.items():
        out=ROOT/slug
        if '--check' in sys.argv:
            if not out.exists() or out.read_text(encoding='utf-8')!=new:bad.append(slug)
        else:out.write_text(new,encoding='utf-8',newline='\n')
    if bad:raise SystemExit('원본과 다른 HTML: '+', '.join(bad))
    print('built' if '--check' not in sys.argv else 'verified',', '.join(LABS))
