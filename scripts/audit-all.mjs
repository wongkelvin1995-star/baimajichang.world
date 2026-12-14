// npm run audit —— 依次运行全部验收（不含构建）；加 --mobile 同时运行移动端与性能测试
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const steps = ['gen-seo-files', 'audit-seo', 'audit-content', 'audit-keywords', 'audit-providers', 'audit-links'];
if (process.argv.includes('--mobile')) steps.push('test-mobile');
const summary = [];
for (const s of steps) {
  const r = spawnSync(process.execPath, [path.join('scripts', `${s}.mjs`)], { stdio: 'inherit' });
  let detail = '';
  const log = path.join('logs', `${s}.json`);
  if (fs.existsSync(log) && s !== 'gen-seo-files') {
    const j = JSON.parse(fs.readFileSync(log, 'utf8'));
    detail = `错误 ${j.errors.length} · 提醒 ${j.warnings.length}`;
  }
  summary.push({ step: s, ok: r.status === 0, detail });
}
console.log('\n========== 验收汇总 ==========');
for (const s of summary) console.log(`${s.ok ? '✓' : '✗'} ${s.step.padEnd(16)} ${s.detail}`);
if (summary.some((s) => !s.ok)) process.exit(1);
