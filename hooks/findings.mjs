const HANGUL = /[가-힣]/;
const HAEYO = /(?<!필|중|개|수|주|소|강)요[.!?](\s|$)|[가-힣]죠[.!?](\s|$)/;
const HAPSYO = /(?<![아다지])니다[.!?](\s|$)/;
const KOREAN_CHECKS = [
  { label: 'em dash', pattern: /—/ },
  { label: '중간점', pattern: /·/ },
  {
    label: '명사형 종결',
    pattern: /([가-힣](함|됨|임)|있음|없음|완료|예정)\.(\s|$)/,
  },
];
const COUNT_LEAD = String.raw`(?<!(다음|다음의|아래|아래의|위|위의|총|모두|이)\s)(?<![\d.])`;
const SHEET_LEAD = String.raw`(?<!(사진|이미지|그림|카드|슬라이드|스크린샷|종이)\s)(?<![\d.])`;
const SECTION_NUMBER = String.raw`\d+(\.\d+)*`;
const SECTION = `${SHEET_LEAD}${SECTION_NUMBER}[장절항]`;
const STEP = `${COUNT_LEAD}${SECTION_NUMBER}단계`;
const NUMBERED_NOUN = '(절차|단계|항목|규칙|원칙|요구사항|질문|결정)';
const AFTER_NUMBER = String.raw`(\s?(참고|참조)|입니다|을|를|은|는|의|에|과|와|도|이|가|으로|부터|처럼|대로|[.,)]|\s*$)`;
const REFER_ENDING = String.raw`(합니다|하세요|하십시오|바랍니다|해 주세요|해 주십시오|하면 됩니다|하시기 바랍니다|[.)]|$)`;
const REFERENCE_PATTERNS = [
  /가정\s?[A-Z]?\d+(,\s?[A-Z]?\d+)*[을를]?\s?(따르|따릅|참고|참조)|가정\s?[A-Z]?\d+에 따라/,
  new RegExp(`${SECTION}에 (있습니다|나옵니다|적었습니다|설명|따라|따르면)`),
  new RegExp(`${SECTION}에서 (설명|다룹|다루|정의|소개)`),
  new RegExp(`${SECTION}[을를] (보세요|보십시오|봅니다|확인하세요)`),
  new RegExp(`(${SECTION}|${STEP})[을를]? (참고|참조)${REFER_ENDING}`),
  new RegExp(`(${SECTION}|${STEP})[을를] 따(르|릅)`),
  /(?<![A-Za-z])[A-Z]\d+[을를] 따릅/,
  new RegExp(`${NUMBERED_NOUN}\\s\\d+번${AFTER_NUMBER}`),
  new RegExp(
    `${NUMBERED_NOUN}\\s${SECTION_NUMBER}([을를]\\s?(따르|따릅|참고|참조)|에 (따라|따르면|있습니다|적었습니다))`,
  ),
  /\d+번 (항목|단계|절차|질문|요구사항|규칙|원칙|결정)(을|를|은|는|의|에|과|와|도|이|가|으로|부터|처럼|대로|[.,)]|\s|$)/,
  new RegExp(`(위|아래|앞)의?\\s\\d+번${AFTER_NUMBER}`),
  /(?<![가-힣])(표|그림|부록)\s?\d+(\.\d+)*\]?[을를]? (참고|참조)|(?<![가-힣])(표|그림|부록)\s?\d+(\.\d+)*에 (있습니다|나옵니다|적었습니다)|(?<![가-힣])(표|그림)\s?\d+(\.\d+)*[와과] 같/,
  /\b(see|per|as in|refer to|described in|defined in|listed in)\s+(the\s+)?(section|chapter|step|item|requirement|rule|table|figure|appendix)s?\s+[A-Z]?\d+(\.\d+)*\b|\(\s*(section|chapter|step|table|figure|appendix)\s+[A-Z]?\d+(\.\d+)*\s*\)|\bassumptions?\s+[A-Z]?\d+\b|(?<!\d\s?)§\s?\d/i,
];
const DEFINITION_LINE = /^\s*(#|\|)/;
const FENCE = /^(`{3,}|~{3,})/;
const STYLE_CHECKS = {
  습니다체: { label: '해요체로 보이는 어미', pattern: HAEYO },
  해요체: { label: '습니다체로 보이는 어미', pattern: HAPSYO },
};

export const STYLES = Object.keys(STYLE_CHECKS);

const stripQuoted = (line) =>
  line
    .replace(/`[^`]*`/g, '')
    .replace(/"[^"]*"/g, '')
    .replace(/“[^”]*”/g, '');

const readableLines = (text) => {
  const lines = [];
  let openFence = null;

  text.split('\n').forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    const fence = trimmed.match(FENCE)?.[1];

    if (openFence) {
      const isClosing =
        Boolean(fence) &&
        fence[0] === openFence[0] &&
        fence.length >= openFence.length &&
        trimmed === fence;

      if (isClosing) {
        openFence = null;
      }

      return;
    }

    if (fence) {
      const isClosedOnSameLine = trimmed.slice(fence.length).includes(fence);

      if (!isClosedOnSameLine) {
        openFence = fence;
      }

      return;
    }

    if (trimmed.startsWith('>')) {
      return;
    }

    lines.push({ number: index + 1, text: stripQuoted(rawLine) });
  });

  return lines;
};

const mixedStyleFindings = (koreanLines) => {
  const haeyoLines = koreanLines.filter(({ text }) => HAEYO.test(text));
  const hapsyoLines = koreanLines.filter(({ text }) => HAPSYO.test(text));
  const isMixed = haeyoLines.length > 0 && hapsyoLines.length > 0;

  if (!isMixed) {
    return [];
  }

  const isEven = haeyoLines.length === hapsyoLines.length;

  if (isEven) {
    return [
      {
        line: null,
        label: `해요체와 습니다체가 ${haeyoLines.length}줄씩 섞여 있음`,
      },
    ];
  }

  const isHaeyoMinority = haeyoLines.length < hapsyoLines.length;
  const minorityLines = isHaeyoMinority ? haeyoLines : hapsyoLines;
  const label = isHaeyoMinority
    ? '문체가 섞임(해요체로 보이는 어미)'
    : '문체가 섞임(습니다체로 보이는 어미)';

  return minorityLines.map(({ number }) => ({ line: number, label }));
};

export const collectFindings = (text, { style } = {}) => {
  const lines = readableLines(text);
  const koreanLines = lines.filter((line) => HANGUL.test(line.text));
  const styleCheck = STYLE_CHECKS[style];
  const koreanChecks = styleCheck
    ? [...KOREAN_CHECKS, styleCheck]
    : KOREAN_CHECKS;
  const findings = [];

  koreanLines.forEach(({ number, text: line }) => {
    koreanChecks.forEach(({ label, pattern }) => {
      if (pattern.test(line)) {
        findings.push({ line: number, label });
      }
    });
  });

  lines.forEach(({ number, text: line }) => {
    const isDefinition = DEFINITION_LINE.test(line);
    const isBareReference =
      !isDefinition && REFERENCE_PATTERNS.some((pattern) => pattern.test(line));

    if (isBareReference) {
      findings.push({ line: number, label: '번호만 가리키는 참조' });
    }
  });

  const styleFindings = styleCheck ? [] : mixedStyleFindings(koreanLines);

  return [...findings, ...styleFindings].sort(
    (first, second) => (first.line ?? 0) - (second.line ?? 0),
  );
};
