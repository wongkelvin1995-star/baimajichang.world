// npm run indexnow -- [--submit] [--all] [--phase N]
// 只通知真实新增、修改或删除的 URL：以 dist/ 中每个页面 HTML 的哈希与上次成功提交时的记录比较。
// 默认只做“演练”（不发请求）；加 --submit 才会真正提交，且提交前会先确认线上验证文件可访问。
// 每次运行都会在 logs/indexnow.log 追加一行 JSON 记录（含错误信息）。IndexNow 不保证收录或排名。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ROOT, DIST, ensureDist, urlToFile } from './lib/dist.mjs';
import { allPages } from '../seo/registry.mjs';

ensureDist();
const args = process.argv.slice(2);
const SUBMIT = args.includes('--submit');
const ALL = args.includes('--all');
const phaseArg = args.includes('--phase') ? Number(args[args.indexOf('--phase') + 1]) : 3;
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'indexnow.config.json'), 'utf8'));
const STATE = path.join(ROOT, '.indexnow-state.json');
const LOG = path.join(ROOT, 'logs', 'indexnow.log');
fs.mkdirSync(path.dirname(LOG), { recursive: true });
const log = (o) => fs.appendFileSync(LOG, JSON.stringify({ time: new Date().toISOString(), ...o }) + '\n', 'utf8');

const reg = new Map(allPages().map((p) => [p.url, p]));
const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};

const current = {};
for (const u of urls) {
  const rel = u.replace(`https://${cfg.host}`, '');
  const r = reg.get(rel);
  if (!r || r.phase > phaseArg) continue;
  const html = fs.readFileSync(urlToFile(rel), 'utf8');
  current[u] = crypto.createHash('sha256').update(html).digest('hex').slice(0, 16);
}
const changed = Object.keys(current).filter((u) => ALL || state[u] !== current[u]);
const removed = ALL ? [] : Object.keys(state).filter((u) => !urls.includes(u));
const list = [...changed, ...removed];

console.log(`IndexNow ${SUBMIT ? '提交' : '演练（未发送请求）'}：阶段 ≤ ${phaseArg}，新增或修改 ${changed.length} 个，删除 ${removed.length} 个`);
for (const u of list.slice(0, 20)) console.log('  ' + u);
if (list.length > 20) console.log(`  …共 ${list.length} 个`);

if (!list.length) { log({ mode: SUBMIT ? 'submit' : 'dry-run', phase: phaseArg, count: 0, result: 'nothing-to-submit' }); process.exit(0); }
if (!SUBMIT) {
  log({ mode: 'dry-run', phase: phaseArg, count: list.length, changed: changed.length, removed: removed.length });
  console.log('\n未发送任何请求。确认网站已上线、验证文件可访问后，运行：npm run indexnow -- --submit');
  process.exit(0);
}

// 提交前确认验证文件已上线
try {
  const kr = await fetch(cfg.keyLocation, { redirect: 'follow' });
  const body = (await kr.text()).trim();
  if (!kr.ok || body !== cfg.key) throw new Error(`验证文件不可用：HTTP ${kr.status}`);
} catch (e) {
  log({ mode: 'submit', phase: phaseArg, count: list.length, result: 'aborted', error: String(e.message || e) });
  console.error('已中止：' + (e.message || e) + '。请先部署网站，并确认 ' + cfg.keyLocation + ' 可以访问。');
  process.exit(1);
}

let ok = true;
for (let i = 0; i < list.length; i += 10000) {
  const batch = list.slice(i, i + 10000);
  const res = await fetch(cfg.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: cfg.host, key: cfg.key, keyLocation: cfg.keyLocation, urlList: batch }),
  });
  const text = await res.text().catch(() => '');
  log({ mode: 'submit', phase: phaseArg, count: batch.length, status: res.status, response: text.slice(0, 500) });
  console.log(`HTTP ${res.status}${text ? '：' + text.slice(0, 200) : ''}`);
  if (![200, 202].includes(res.status)) ok = false;
}
if (ok) {
  const next = { ...state };
  for (const u of changed) next[u] = current[u];
  for (const u of removed) delete next[u];
  fs.writeFileSync(STATE, JSON.stringify(next, null, 1), 'utf8');
  console.log('已记录本次提交状态（.indexnow-state.json）。提交成功只代表通知已被接收，不代表收录。');
} else {
  process.exitCode = 1;
}
