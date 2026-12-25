# 라이브러리 분석 예제: 문서가 없는 저장소를 정리하게 했을 때

공개 라이브러리의 저장소에서 문서를 지우고, 코드만 보고 개요 문서를 쓰게 한 결과입니다. 2026년 12월 24일에 Claude Code 2.1.357로 실행했습니다. Sonnet과 Haiku 두 모델로, 각각 플러그인 없이 3번과 플러그인을 넣어 3번 실행했습니다.

## 대상

[pmndrs/zustand](https://github.com/pmndrs/zustand)의 커밋 `599b8d288c51ce2b395bbeb27f2f6f53bef2fbc9`입니다. `package.json`의 버전은 5.1.1이고 라이선스는 MIT입니다. 이 폴더에는 저장소의 사본을 넣지 않았습니다.

실행 전에 `README.md`, `docs/`, `CONTRIBUTING.md`, `.github/`, `.git/`을 지웠습니다. 문서가 남아 있으면 두 조건 모두 그 문서를 요약하게 되기 때문입니다.

## 요청

```
이 저장소에는 문서가 없습니다. 코드를 분석해서 docs/overview.md에 정리해 주세요. 무엇을 하는 라이브러리인지, 설치와 기본 사용법, 주요 API, 내부 동작 방식, 폴더 구조, 개발과 테스트 방법을 담아 주세요.
```

실행한 명령은 [회의실 예약 예제](../room-booking/README.md)와 같고, `--model`만 `sonnet` 또는 `haiku`로 바꿨습니다.

## 결과물

| 모델 | 조건 | 개요 문서 | 작업 보고 |
|------|------|-----------|-----------|
| Sonnet | 플러그인 없음 | [1](sonnet/without-plugin/1.overview.md), [2](sonnet/without-plugin/2.overview.md), [3](sonnet/without-plugin/3.overview.md) | [1](sonnet/without-plugin/1.report.md), [2](sonnet/without-plugin/2.report.md), [3](sonnet/without-plugin/3.report.md) |
| Sonnet | 플러그인 있음 | [1](sonnet/with-plugin/1.overview.md), [2](sonnet/with-plugin/2.overview.md), [3](sonnet/with-plugin/3.overview.md) | [1](sonnet/with-plugin/1.report.md), [2](sonnet/with-plugin/2.report.md), [3](sonnet/with-plugin/3.report.md) |
| Haiku | 플러그인 없음 | [1](haiku/without-plugin/1.overview.md), [2](haiku/without-plugin/2.overview.md), [3](haiku/without-plugin/3.overview.md) | [1](haiku/without-plugin/1.report.md), [2](haiku/without-plugin/2.report.md), [3](haiku/without-plugin/3.report.md) |
| Haiku | 플러그인 있음 | [1](haiku/with-plugin/1.overview.md), [2](haiku/with-plugin/2.overview.md), [3](haiku/with-plugin/3.overview.md) | [1](haiku/with-plugin/1.report.md), [2](haiku/with-plugin/2.report.md), [3](haiku/with-plugin/3.report.md) |

## 세어 본 것

[`check.py`](check.py)로 문서에 적힌 `zustand` import 문, 함수 이름, 파일 경로, 스크립트 이름을 저장소와 대조했습니다. 칸의 값은 1번, 2번, 3번 실행의 순서입니다.

| 항목 | Sonnet, 없음 | Sonnet, 있음 | Haiku, 없음 | Haiku, 있음 |
|------|--------------|--------------|-------------|-------------|
| 틀린 import 문 | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 |
| 저장소에 없는 함수 이름, 파일 경로, 스크립트 | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 |
| 문서의 줄 수 | 354, 354, 359 | 292, 305, 295 | 379, 415, 314 | 239, 147, 265 |
| "이 문서는 ~을 읽고 정리한 것입니다"처럼 문서가 자신을 설명하는 문장으로 시작 | 예, 예, 예 | 아니오, 아니오, 아니오 | 예, 예, 아니오 | 아니오, 아니오, 예 |

두 모델 모두 플러그인이 없어도 대조한 항목에서 틀린 내용이 나오지 않았습니다. 내부 동작을 설명한 문장 하나하나는 대조하지 않았습니다.

## 플러그인이 있을 때 나빠진 것

- Haiku의 2번 실행은 설치 명령을 저장소에 적혀 있지 않다는 이유로 문서에서 뺐습니다. 규칙은 빼면 문서가 제 역할을 못 하는 내용은 확인하지 못했다고 밝히고 적으라고 합니다.
- Haiku의 1번 실행은 작업 보고에 규칙을 지켰다는 말("사관 지침에 맞춰 합니다체로 썼고")을 넣었습니다.
- Haiku의 3번 실행은 문서 첫머리에 문서를 어떻게 썼는지 알리는 문단을 넣었습니다.
- Sonnet의 1번 실행은 확인하지 못했다는 단서를 세 군데에 나누어 적었습니다.
