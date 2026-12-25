import { readFileSync } from 'node:fs';
import { collectFindings } from '../hooks/findings.mjs';
const groups = JSON.parse(process.argv[2]);
for (const [name, files] of Object.entries(groups)) {
  const rows = files.map((f) => {
    const text = readFileSync(f, 'utf8');
    const found = collectFindings(text, {});
    const c = (k) => found.filter((x) => x.label.includes(k)).length;
    const haeyo = (text.match(/[가-힣](요|죠)[.!?](\s|$)/g) || []).length;
    const hapsyo = (text.match(/니다[.!?](\s|$)/g) || []).length;
    const haera = (text.match(/[가-힣](한다|된다|있다|없다|이다|았다|었다)\.(\s|$)/g) || []).length;
    return { em: c('em dash'), dot: c('중간점'), noun: c('명사'), mix: c('섞') + c('어미'), ref: c('참조') + c('번호'), haeyo, hapsyo, haera, labels: [...new Set(found.map((x) => x.label))] };
  });
  const col = (k) => rows.map((r) => r[k]).join(', ');
  console.log(`${name}\n  em dash: ${col('em')} | 중간점: ${col('dot')} | 명사형 종결: ${col('noun')} | 문체 혼용 줄: ${col('mix')} | 번호 참조: ${col('ref')}\n  해요체 문장: ${col('haeyo')} | 습니다체: ${col('hapsyo')} | 해라체: ${col('haera')}`);
  console.log('  라벨:', [...new Set(rows.flatMap((r) => r.labels))].join(' / '));
}
