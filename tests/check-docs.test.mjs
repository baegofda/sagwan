import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const HOOK = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'hooks',
  'check-docs.mjs',
);
const VIOLATION = '빌드 실패 — 타입 오류가 있습니다.\n';
const CLEAN = '빌드가 실패했고, 타입 오류가 있습니다.\n';

const createProject = (files) => {
  const root = mkdtempSync(path.join(tmpdir(), 'sagwan-'));

  Object.entries(files).forEach(([file, content]) => {
    const target = path.join(root, file);

    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content);
  });

  return root;
};

const runHook = (root, filePath) =>
  spawnSync('node', [HOOK], {
    input: JSON.stringify({ tool_input: { file_path: filePath }, cwd: root }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: root },
    encoding: 'utf-8',
  });

test('위반이 있는 문서는 종료 코드 2로 알린다', () => {
  const root = createProject({ 'notes.md': VIOLATION });
  const result = runHook(root, 'notes.md');

  assert.equal(result.status, 2);
  assert.match(result.stderr, /1번째 줄: em dash/);
});

test('안쪽 폴더의 node_modules와 프로젝트 밖의 파일은 넘어간다', () => {
  const root = createProject({
    'packages/a/node_modules/x/README.md': VIOLATION,
    '..notes.md': VIOLATION,
  });
  const outside = createProject({ 'notes.md': VIOLATION });

  assert.equal(
    runHook(root, 'packages/a/node_modules/x/README.md').status,
    0,
  );
  assert.equal(runHook(root, path.join(outside, 'notes.md')).status, 0);
  assert.equal(runHook(root, '..notes.md').status, 2);
});

test('gitignore로 무시되는 파일은 넘어간다', () => {
  const root = createProject({
    '.gitignore': 'build/\n',
    'build/notes.md': VIOLATION,
    'docs/notes.md': VIOLATION,
  });

  spawnSync('git', ['init', '-q'], { cwd: root });

  assert.equal(runHook(root, 'build/notes.md').status, 0);
  assert.equal(runHook(root, 'docs/notes.md').status, 2);
});

test('설정 파일의 값이 잘못되면 위반이 없어도 알린다', () => {
  const unknown = createProject({
    '.sagwan.json': '{"style":"합쇼"}',
    'notes.md': CLEAN,
  });
  const broken = createProject({ '.sagwan.json': '{style', 'notes.md': CLEAN });
  const valid = createProject({
    '.sagwan.json': '{"style":"습니다체"}',
    'notes.md': CLEAN,
  });

  assert.match(runHook(unknown, 'notes.md').stderr, /style 값 "합쇼"/);
  assert.equal(runHook(unknown, 'notes.md').status, 2);
  assert.match(runHook(broken, 'notes.md').stderr, /JSON으로 읽지 못해서/);
  assert.equal(runHook(valid, 'notes.md').status, 0);
});
