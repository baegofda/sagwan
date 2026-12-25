import { readFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const SKILL_PATH = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'skills',
  'sagwan',
  'SKILL.md',
);
const CORE_HEADING = '## 쓰기 전에 묻는 네 가지';
const SUBAGENT_INTRO =
  '저장소에 남는 문서(README, docs, 커밋 메시지, PR 본문)를 쓰거나 고칠 때는 아래 순서를 따릅니다. 문서를 쓰지 않는 작업이면 이 안내를 무시합니다.';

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

const stripFrontmatter = (text) => text.replace(/^---\n[\s\S]*?\n---\n/, '');

const coreSection = (body) => {
  const start = body.indexOf(CORE_HEADING);

  if (start === -1) {
    return body;
  }

  const next = body.indexOf('\n## ', start + CORE_HEADING.length);
  const end = next === -1 ? body.length : next;

  return body.slice(start, end).trim();
};

const main = async () => {
  const payload = parse(await readStdin());
  const eventName = payload?.hook_event_name ?? 'SessionStart';
  const body = stripFrontmatter(readFileSync(SKILL_PATH, 'utf-8')).trim();
  const isSubagent = eventName === 'SubagentStart';
  const additionalContext = isSubagent
    ? `${SUBAGENT_INTRO}\n\n${coreSection(body)}`
    : body;

  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: eventName, additionalContext },
    }),
  );
};

main().catch(() => {});
