import assert from 'node:assert/strict';
import { test } from 'node:test';

import { collectFindings } from '../hooks/findings.mjs';

const labels = (text, options) =>
  collectFindings(text, options).map(({ label }) => label);

test('한국어 문장의 em dash와 중간점을 찾는다', () => {
  assert.deepEqual(labels('빌드 실패 — 타입 오류가 있습니다.'), ['em dash']);
  assert.deepEqual(labels('인증·인가 모듈을 수정했습니다.'), ['중간점']);
});

test('한글이 없는 줄의 em dash와 중간점은 넘어간다', () => {
  assert.deepEqual(labels('The build failed — three type errors.'), []);
  assert.deepEqual(labels('auth · logging'), []);
});

test('명사형 종결을 찾고 제목과 이름표는 넘어간다', () => {
  assert.deepEqual(labels('캐시 계층을 추가함.'), ['명사형 종결']);
  assert.deepEqual(labels('## 설치 완료'), []);
});

test('코드 블록, 인라인 코드, 인용, 따옴표 안은 넘어간다', () => {
  const text = [
    '```',
    '빌드 실패 — 타입 오류',
    '```',
    '`인증·인가`를 다룹니다.',
    '> 빌드 실패 — 타입 오류',
    '원문은 "The build failed — again"이라고 적었습니다.',
  ].join('\n');

  assert.deepEqual(labels(text), []);
});

test('번호만 가리키는 참조를 언어와 무관하게 찾는다', () => {
  assert.deepEqual(labels('경계 처리는 가정 A1을 따릅니다.'), [
    '번호만 가리키는 참조',
  ]);
  assert.deepEqual(labels('자세한 내용은 3.2절을 참고합니다.'), [
    '번호만 가리키는 참조',
  ]);
  assert.deepEqual(labels('See section 4 for details.'), [
    '번호만 가리키는 참조',
  ]);
  assert.deepEqual(labels('자세한 내용은 "상태를 두는 곳" 절에 있습니다.'), []);
});

test('문체를 정하지 않으면 섞인 쪽만 알린다', () => {
  const mixed = '목록을 추가했습니다.\n캐시도 넣었어요.\n테스트가 통과합니다.';

  assert.deepEqual(collectFindings(mixed), [
    { line: 2, label: '문체가 섞임(해요체로 보이는 어미)' },
  ]);
  assert.deepEqual(collectFindings('목록을 추가했습니다.\n캐시도 넣었어요.'), [
    { line: null, label: '해요체와 습니다체가 1줄씩 섞여 있음' },
  ]);
  assert.deepEqual(labels('목록을 추가했어요.\n캐시도 넣었어요.'), []);
  assert.deepEqual(labels('이 항목은 필요.\n목록을 추가했습니다.'), []);
});

test('문체를 정하면 그 문체에서 벗어난 줄을 알린다', () => {
  assert.deepEqual(labels('캐시도 넣었어요.', { style: '습니다체' }), [
    '해요체로 보이는 어미',
  ]);
  assert.deepEqual(labels('목록을 추가했습니다.', { style: '해요체' }), [
    '습니다체로 보이는 어미',
  ]);
  assert.deepEqual(labels('목록을 추가했습니다.', { style: '습니다체' }), []);
});

test('한 줄 펜스, 중첩 펜스, 물결 펜스를 코드로 다룬다', () => {
  assert.deepEqual(labels('```js 한글 — x```\n본문 — 오류입니다.'), ['em dash']);
  assert.deepEqual(
    labels('````md\n```\n빌드 — 실패\n```\n````\n본문 — 오류입니다.'),
    ['em dash'],
  );
  assert.deepEqual(labels('~~~\n빌드 — 실패\n~~~'), []);
});

test('정의하는 자리와 수량 표현은 번호 참조로 보지 않는다', () => {
  const notReferences = [
    '## 가정 A1',
    '가정 A1: 사용자는 로그인합니다.',
    '기본 가정 3가지를 적었습니다.',
    '카드 3장에 있는 번호입니다.',
    '사진 3장을 참고해 만들었습니다.',
    '## Assumption 1',
    '| 가정 A1 | 설명 |',
  ];

  notReferences.forEach((line) => {
    assert.deepEqual(labels(line), [], line);
  });
  assert.deepEqual(labels('자세한 내용은 4장에 있습니다.'), [
    '번호만 가리키는 참조',
  ]);
  assert.deepEqual(labels('경계 처리는 가정 A1, A2를 따릅니다.'), [
    '번호만 가리키는 참조',
  ]);
});

test('절차, 항목, 단계, 표를 번호로만 가리키는 문장을 찾는다', () => {
  const references = [
    '요구사항 문서를 다른 곳에 둔다면 절차 5번의 경로도 바꿉니다.',
    '나머지는 3번 항목을 따릅니다.',
    '설정 값은 위 2번에서 정했습니다.',
    '설치는 2단계를 참고하세요.',
    '예외는 3항에 있습니다.',
    '인증은 4.1절을 따릅니다.',
    '값은 표 2를 참고합니다.',
    '전체 목록은 부록 1에 있습니다.',
    'Run the checks listed in step 3.',
    'Limits are described in the table 2.',
    'The format follows §4.2.',
    '자세한 내용은 문서 끝에 있습니다(4장 참고).',
    '나머지는 3번 항목으로 갑니다.',
    '자세한 내용은 아래 4장에 있습니다.',
    '아래 4.1절을 참고합니다.',
    '위 3장을 참고하세요.',
    '자세한 내용은 3.2절을 참고해 주세요.',
    '설정은 3.2절을 참고하면 됩니다.',
    '배경은 4장에서 설명합니다.',
    '예시는 4장을 보세요.',
    '응답 형식은 3절에 따라 정합니다.',
    '값은 [표 2] 참고.',
    '결과는 표 2와 같습니다.',
    '나머지는 절차 5를 따릅니다.',
    '세부 값은 항목 3을 참고합니다.',
    '형식은 요구사항 3에 따라 정했습니다.',
    'Limits are explained below (section 4).',
    'For details see sections 4 and 5.',
    '경로는 따로 적었습니다(절차 5번 참고).',
    '기준은 규칙 1번 참고.',
    '경계 처리는 A3을 따릅니다.',
    '값은 앞 2번에서 정했습니다.',
    '오류 처리는 4장에서 다룹니다.',
    '3절에 따르면 값은 하나입니다.',
  ];

  references.forEach((line) => {
    assert.deepEqual(labels(line), ['번호만 가리키는 참조'], line);
  });
});

test('횟수와 순서를 말하는 숫자는 번호 참조로 보지 않는다', () => {
  const notReferences = [
    '조건마다 3번씩 실행했습니다.',
    '실패하면 최대 2번 다시 시도합니다.',
    '아래 화살표를 2번 누르고 Enter를 누릅니다.',
    '같은 내용을 3번 질문했습니다.',
    '9번째를 저장할 때 가장 오래된 것을 지웁니다.',
    '단계 3번째 줄을 고쳤습니다.',
    '지문이 같으면 6번으로 갑니다.',
    '배포는 3단계로 나눕니다.',
    '표 3개에 있습니다.',
    'Repeat step 3 until the build passes.',
    '## 2단계: 설치',
    '| 절차 5번 | 요구사항 문서와 대조 |',
    '실패한 뒤 3번 재시도합니다.',
    '로그인 뒤 2번 이상 실패하면 잠급니다.',
    '위 3번 시도가 모두 실패하면 종료합니다.',
    '다음 3단계를 따르세요.',
    '아래 4단계를 참고하세요.',
    '총 10단계를 따릅니다.',
    '다음의 3단계를 따르세요.',
    '이 3단계를 따르세요.',
    '실패한 뒤 2번의 재시도를 합니다.',
    '질문 2번 이상 받으면 멈춥니다.',
    '규칙 2번 위반하면 막습니다.',
    '이 단계 3번 반복합니다.',
    '이미지 2장을 참고합니다.',
    '사진 3장을 보세요.',
    '항목 3개를 참고합니다.',
    '형식은 ES6를 따릅니다.',
    '조건부 요청은 RFC 7232 §4.1의 정의대로 처리합니다.',
    '아래 표 3에 정리합니다.',
    '아래의 3단계를 따르세요.',
    '스크린샷 2장을 참고하세요.',
    '결과는 지표 2와 같습니다.',
    '값은 좌표 3을 참고합니다.',
    '- 질문 1번: 누가 정했습니까?',
  ];

  notReferences.forEach((line) => {
    assert.deepEqual(labels(line), [], line);
  });
});
