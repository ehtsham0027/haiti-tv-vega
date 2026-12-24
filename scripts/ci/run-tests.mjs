import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
mkdirSync('logs', { recursive: true });
function run(args, log) {
  const result = spawnSync(process.execPath, args, { encoding: 'utf8', env: process.env, maxBuffer: 10 * 1024 * 1024 });
  const output = (result.stdout || '') + (result.stderr || '');
  writeFileSync(log, output);
  process.stdout.write(output);
  if (result.error || result.status !== 0) throw result.error || new Error(`${args.join(' ')} failed with exit ${result.status}`);
  return output;
}
const core = run(['--test', '--test-reporter=tap', 'tests/core.test.mjs'], 'logs/core-tests.tap');
if (!/^# tests 6\s*$/m.test(core) || !/^# pass 6\s*$/m.test(core) || !/^# fail 0\s*$/m.test(core) || !/^# skipped 0\s*$/m.test(core)) throw new Error('Expected all 6 existing core tests, with no failures or skips.');
run(['node_modules/@playwright/test/cli.js', 'test'], 'logs/browser-tests.log');
const report = JSON.parse(readFileSync('logs/browser-tests.json', 'utf8'));
if (report.stats.expected !== 7 || report.stats.unexpected !== 0 || report.stats.skipped !== 0 || report.stats.flaky !== 0) throw new Error('Expected all 7 existing browser tests, with no failures, skips or flaky retries.');
writeFileSync('logs/tests-verified.json', JSON.stringify({ corePassed: 6, browserPassed: 7, totalPassed: 13, skips: 0, failures: 0, mediaAndApi: 'simulated' }, null, 2) + '\n');
console.log('All 13 existing tests passed. No real stream or Vega device playback is claimed.');
