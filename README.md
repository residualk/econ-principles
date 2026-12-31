# 경제학원론 시각화 템플릿

PPT 강의에서 다룬 기본 내용을 바탕으로, 학생이 반대 방향·다른 폭·동시 변화를 스스로 확인하는 독립 실행형 HTML이다. 미시경제학(`microeco`), 경제자료 처리 및 분석(`ecodpa`)과 분리하여 관리한다.

- 공개 주소: https://residualk.github.io/econ-principles/

| 장 | 파일 | 주제 |
|---|---|---|
| 1 | `equilibrium.html` | 균형의 의미(마트, 고속도로, 청소) |
| 3 | `optimization.html` | 총가치 분석과 한계분석(하숙방, 디즈니 월드) |
| 4 | `market-shift.html` | 수요·공급의 이동과 균형 |
| 5 | `consumer-choice.html` | 가격·소득 변화와 소비자 선택 |
| 5 | `elasticity.html` | 수요의 가격탄력성과 총수입(청바지, 머그컵) |
| 6 | `cost-curves.html` | 비용곡선, 평균과 한계(치즈 포장 회사, 간식 가격) |
| 6 | `price-and-firm.html` | 시장가격과 기업의 선택 |
| 7 | `invisible-hand.html` | 완전경쟁과 보이지 않는 손(중고시장, 두 공장) |
| 8 | `comparative-advantage.html` | 비교우위와 교역조건 |
| 8 | `world-price.html` | 국제가격과 교역 |
| 9 | `externality.html` | 외부효과와 교정 정책 |
| 9 | `demand-sum.html` | 수요의 수평합산과 수직합산(사적 재화, 공공재, 무임승차) |
| 9 | `coase-bargaining.html` | 코즈 정리와 협상(전기시장, 저감장치) |
| 10 | `tax-incidence.html` | 조세귀착과 사중손실 |

## 세 가지 활동

| 활동 | 순서 | 주소 |
|---|---|---|
| 강의 문제(기본) | 버튼으로 예측 → 그래프로 확인 → 이유와 계산 확인 | `market-shift.html` |
| 내 조건으로 예측 | 조건 설정(그래프는 정지) → 예측 → 확인 | `market-shift.html?mode=own` |
| 자유 조정 | 조건을 바꾸면 바로 반영(기존 템플릿 방식) | `market-shift.html?mode=free` |

`elasticity.html`에는 수업에서 쓰는 ‘단계별 설명’ 화면이 하나 더 있다(`elasticity.html?mode=show`). ‘다음’과 ‘이전’ 단추, 방향키, 발표용 리모컨(PageUp·PageDown)으로 넘긴다.

`demand-sum.html`에는 수업에서 넘기며 보여 주는 ‘단계별 설명’이 있다. 위쪽 단추나 `demand-sum.html?mode=show`로 연다.

`coase-bargaining.html`에는 수업에서 쓰는 ‘단계별 설명’ 화면이 하나 더 있다(`coase-bargaining.html?mode=show`). 권리를 가진 쪽을 고르면 그쪽부터 보여 주는 분기형이고, 단추, 방향키, 발표용 리모컨(PageUp·PageDown)으로 넘긴다. 코드는 `src/coase-bargaining.js` 안에 있다.

`cost-curves.html`의 ‘단계별 설명’(`cost-curves.html?mode=show`)은 근로자를 한 명씩 늘리다가 여섯 곳에서 멈추는 과정형이다. 넘기는 방법은 같고, 움직이는 중에 누르면 멈출 곳으로 바로 간다. 코드는 `src/cost-curves.js` 안에 있다.

## 강의 문제 결과 제출

1. 학생: 강의 문제를 모두 확인하고 ‘결과 제출’에서 학번과 이름을 넣으면 `경제학원론_제5장_학번_이름.md`가 저장된다. 제8장은 자료가 둘이므로 `제8장-1`(비교우위와 교역조건), `제8장-2`(국제가격과 교역)로 구별한다. 제6장은 시장가격과 기업의 선택이 `제6장`, 비용곡선이 `제6장-2`이다. 제5장은 처음 자료가 `제5장`, 탄력성 자료가 `제5장-2`이다. 제9장은 외부효과가 `제9장`, 수요의 합산이 `제9장-2`, 코즈 협상이 `제9장-3`이다. 이 파일을 LMS 과제에 올린다.
2. 교수: `tools/check-results.html`을 열어 받은 .md 파일이나 .zip을 넣는다. 명단을 붙여 넣으면 미제출자도 표시되고, 결과는 엑셀용 CSV로 저장한다.

파일에는 첫 예측과 시도 횟수가 기록된다. 학번과 이름은 학생이 저장한 파일에만 들어가며 저장소나 서버로 전송되지 않는다. **학생이 낸 파일과 명단을 이 저장소에 올리지 않는다.** 확인코드는 브라우저에서 만들어지므로 단순한 수정만 걸러낸다. 참여 확인에만 쓴다.

## 고치는 방법

루트의 HTML은 생성 파일이므로 직접 고치지 않는다.

| 고칠 내용 | 원본 | 실행 |
|---|---|---|
| 모형, 문제, 설명 | `src/<주제>.js` | `python src/build.py` |
| 공통 화면과 예측 기능 | `src/predict-lab.css`, `src/predict-lab.js` | `python src/build.py` |
| 결과 제출, 제출 확인 페이지 | `src/submit.js`, `src/result-code.js`, `src/check-shell.html` | `python src/build.py` |
| ‘단계별 설명’ 화면(`build.py`에서 `steps=True`인 템플릿만) | `src/steps.js`, 단계는 `src/<주제>.js`의 `steps` | `python src/build.py` |
| 티스토리 게시물, 조작 매뉴얼 | `src/posts.py` | `python src/build_posts.py --pdf` |

`templates/lab-ui.css`와 `lab-ui.js`는 `microeco`의 공통 UI를 그대로 가져온 것이다. 작업은 `feature/...` 브랜치에서 하고, main 병합은 교수 승인 후에 한다.

## 검수

```
python src/build.py --check
python src/build_posts.py --check
python qa/verify_labs.py --only demand-sum
python qa/verify_submit.py --only demand-sum
python qa/verify_posts.py --only demand-sum
```

**바뀐 템플릿만 검수한다.** `--only`에 템플릿 이름을 쉼표로 적고, 비우면 전체를 검수한다. GitHub에서는 `qa/scope.py`가 main과 비교해 고른다. 공통 엔진이나 검수의 공통 부분을 고치면 전체를, 기록 문서만 고치면 아무것도 검수하지 않는다. 새 템플릿의 검산은 `qa/verify_labs.py`에 `model_<이름>` 함수로 더한다.

게시물 코드는 `templates/tistory-posts.html`을 브라우저에서 열어 복사한다.
