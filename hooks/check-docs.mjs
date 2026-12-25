import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

import { collectFindings, STYLES } from './findings.mjs';

const CONFIG_FILE = '.sagwan.json';
const SKIPPED_SEGMENTS = ['node_modules', 'dist', '.git'];
const MAX_FINDINGS = 20;

const readStdin = async () => {
  const chunks = [];

  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }

  return Buffer.concat(chunks).toString('utf-8');
};

const parse = (input) => {
  try {
    return JSON.parse(input);
  } catch {
    return null;
  }
};

const readText = (file) => {
  try {
    return readFileSync(file, 'utf-8');
  } catch {
    return null;
  }
};

const isIgnoredByGit = (root, relativePath) => {
  const result = spawnSync('git', ['check-ignore', '-q', '--', relativePath], {
    cwd: root,
    stdio: 'ignore',
  });

  return result.status === 0;
};

const readConfig = (root) => {
  const text = readText(path.join(root, CONFIG_FILE));

  if (text === null) {
    return { style: undefined, problem: null };
  }

  const config = parse(text);
  const isObject = config !== null && typeof config === 'object';

  if (!isObject) {
    return {
      style: undefined,
      problem: `${CONFIG_FILE}을 JSON으로 읽지 못해서 설정을 적용하지 않았습니다.`,
    };
  }

  const hasStyle = config.style !== undefined;
  const isKnownStyle = STYLES.includes(config.style);

  if (hasStyle && !isKnownStyle) {
    return {
      style: undefined,
      problem: `${CONFIG_FILE}의 style 값 ${JSON.stringify(config.style)}을 알 수 없어서 문체를 강제하지 않았습니다. 쓸 수 있는 값은 ${STYLES.join(', ')}입니다.`,
    };
  }

  return { style: config.style, problem: null };
};

const main = async () => {
  const payload = parse(await readStdin());
  const filePath = payload?.tool_input?.file_path;

  if (typeof filePath !== 'string' || !filePath.endsWith('.md')) {
    return;
  }

  const root = process.env.CLAUDE_PROJECT_DIR || payload.cwd || process.cwd();
  const absolutePath = path.resolve(root, filePath);
  const relativePath = path.relative(root, absolutePath);
  const segments = relativePath.split(path.sep);
  const isOutside = path.isAbsolute(relativePath) || segments[0] === '..';
  const isSkipped = segments.some((segment) =>
    SKIPPED_SEGMENTS.includes(segment),
  );

  if (isOutside || isSkipped || isIgnoredByGit(root, relativePath)) {
    return;
  }

  const text = readText(absolutePath);

  if (text === null) {
    return;
  }

  const { style, problem } = readConfig(root);
  const findings = collectFindings(text, { style });
  const hasFindings = findings.length > 0;

  if (!hasFindings && problem === null) {
    return;
  }

  if (!hasFindings) {
    process.stderr.write(
      `[sagwan] ${problem} 문서를 고칠 일은 아니니 사용자에게 설정 파일을 확인해 달라고 알립니다.`,
    );
    process.exitCode = 2;

    return;
  }

  const shown = findings
    .slice(0, MAX_FINDINGS)
    .map(({ line, label }) =>
      line === null ? `문서 전체: ${label}` : `${line}번째 줄: ${label}`,
    );
  const restCount = findings.length - shown.length;
  const rest = restCount > 0 ? [`그 밖에 ${restCount}건이 더 있습니다.`] : [];

  process.stderr.write(
    [
      `[sagwan] ${relativePath}에서 문서 규칙에 어긋나 보이는 곳을 찾았습니다.`,
      ...shown,
      ...rest,
      ...(problem === null ? [] : [`설정 확인: ${problem}`]),
      '패턴으로 찾은 것이라 잘못 짚은 줄이 있을 수 있습니다. 실제로 어긋난 줄만 고칩니다. 확인하지 않은 내용, 요구의 출처 구분, 메타 문장은 이 점검이 잡지 못하니 직접 봅니다.',
    ].join('\n'),
  );
  process.exitCode = 2;
};

main().catch(() => {});
