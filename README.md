# 경제학원론 시각화 템플릿

PPT 강의에서 다룬 기본 내용을 바탕으로, 학생이 반대 방향·다른 폭·동시 변화를 스스로 확인하는 독립 실행형 HTML이다. 미시경제학(`microeco`), 경제자료 처리 및 분석(`ecodpa`)과 분리하여 관리한다.

- 공개 주소: https://residualk.github.io/econ-principles/

| 장 | 파일 | 주제 |
|---|---|---|
| 4 | `market-shift.html` | 수요·공급의 이동과 균형 |
| 5 | `consumer-choice.html` | 가격·소득 변화와 소비자 선택 |
| 6 | `price-and-firm.html` | 시장가격과 기업의 선택 |

## 세 가지 활동

| 활동 | 순서 | 주소 |
|---|---|---|
| 강의 문제(기본) | 버튼으로 예측 → 그래프로 확인 → 이유와 계산 확인 | `market-shift.html` |
| 내 조건으로 예측 | 조건 설정(그래프는 정지) → 예측 → 확인 | `market-shift.html?mode=own` |
| 자유 조정 | 조건을 바꾸면 바로 반영(기존 템플릿 방식) | `market-shift.html?mode=free` |

예측 기록은 화면에만 남으며 저장하거나 전송하지 않는다.

## 고치는 방법

루트의 HTML은 생성 파일이므로 직접 고치지 않는다.

| 고칠 내용 | 원본 | 실행 |
|---|---|---|
| 모형, 문제, 설명 | `src/<주제>.js` | `python src/build.py` |
| 공통 화면과 예측 기능 | `src/predict-lab.css`, `src/predict-lab.js` | `python src/build.py` |
| 티스토리 게시물, 조작 매뉴얼 | `src/posts.py` | `python src/build_posts.py --pdf` |

`templates/lab-ui.css`와 `lab-ui.js`는 `microeco`의 공통 UI를 그대로 가져온 것이다. 작업은 `feature/...` 브랜치에서 하고, main 병합은 교수 승인 후에 한다.

## 검수

```
python src/build.py --check
python src/build_posts.py --check
python qa/verify_labs.py
python qa/verify_posts.py
```

게시물 코드는 `templates/tistory-posts.html`을 브라우저에서 열어 복사한다.
