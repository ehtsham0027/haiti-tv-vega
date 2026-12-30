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
const native = run(['--experimental-strip-types', '--test', '--test-reporter=tap', 'tests/native-errors.test.mjs'], 'logs/native-errors.tap');
if (!/^# tests 3\s*$/m.test(native) || !/^# pass 3\s*$/m.test(native) || !/^# fail 0\s*$/m.test(native) || !/^# skipped 0\s*$/m.test(native)) throw new Error('Expected all 3 WebView error-policy tests.');
const identity = run(['--test', '--test-reporter=tap', 'tests/identity.test.mjs'], 'logs/identity-tests.tap');
if (!/^# tests 3\s*$/m.test(identity) || !/^# pass 3\s*$/m.test(identity) || !/^# fail 0\s*$/m.test(identity) || !/^# skipped 0\s*$/m.test(identity)) throw new Error('Expected all 3 package identity tests.');
run(['node_modules/@playwright/test/cli.js', 'test'], 'logs/browser-tests.log');
const report = JSON.parse(readFileSync('logs/browser-tests.json', 'utf8'));
if (report.stats.expected !== 7 || report.stats.unexpected !== 0 || report.stats.skipped !== 0 || report.stats.flaky !== 0) throw new Error('Expected all 7 existing browser tests, with no failures, skips or flaky retries.');
writeFileSync('logs/tests-verified.json', JSON.stringify({ corePassed: 6, browserPassed: 7, nativeErrorPolicyPassed: 3, identityPassed: 3, totalPassed: 19, skips: 0, failures: 0, mediaAndApi: 'simulated' }, null, 2) + '\n');
console.log('All 19 tests passed. No real stream or Vega device launcher/playback verification is claimed.');
