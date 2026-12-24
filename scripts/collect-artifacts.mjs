import { readdir, mkdir, copyFile, readFile, writeFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import TOML from '@iarna/toml';
import { assertManifest, PACKAGE_ID } from './validate-config.mjs';

const native = path.resolve(process.argv[2]);
const buildNumber = process.argv[3];
const appVersion = process.argv[4];
const folder = path.join(native, 'build/armv7-release');
const packages = (await readdir(folder)).filter(file => file.endsWith('.vpkg'));
if (packages.length !== 1) throw new Error('Expected exactly one freshly built armv7 release VPKG.');
const source = path.join(folder, packages[0]);
const size = (await stat(source)).size;
if (size === 0 || size > 100 * 1024 * 1024) throw new Error('Empty package or package exceeds the 100 MiB artifact budget.');
function vpt(args) {
  return execFileSync('vega', ['exec', 'vpt', ...args], { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024, stdio: ['ignore', 'pipe', 'inherit'] });
}
// Strict manifest/ABI validation is required. Do not disable ABI checks.
const validation = vpt(['validate', source]);
console.log(validation);
await writeFile('logs/vpt-package-validation.log', validation);
const rawInfo = vpt(['info', source, '--json']);
const metadata = JSON.parse(rawInfo);
if (metadata.id !== PACKAGE_ID || metadata.version !== appVersion || String(metadata.build_number) !== buildNumber) throw new Error('VPT metadata does not match the requested package/version/build number.');
const contents = vpt(['show-contents', source]);
await writeFile('logs/vpt-package-contents.txt', contents);
const inspection = path.join(native, 'package-inspection/armv7');
vpt(['unpack', source, '--dest-path', inspection]);
const packagedManifest = TOML.parse(await readFile(path.join(inspection, 'manifest.toml'), 'utf8'));
assertManifest(packagedManifest);
for (const file of ['index.html', 'app.js', 'app.css', 'logo.png', 'SHAKA-LICENSE']) {
  const actual = await readFile(path.join(inspection, 'assets/haiti', file));
  const expected = await readFile(path.join('dist/haiti', file));
  if (!actual.equals(expected)) throw new Error(`Packaged web asset differs or is missing: ${file}`);
}
async function countFiles(directory) {
  let total = 0;
  for (const entry of await readdir(directory, { withFileTypes: true })) total += entry.isDirectory() ? await countFiles(path.join(directory, entry.name)) : 1;
  return total;
}
if (await countFiles(path.join(inspection, 'lib')) === 0) throw new Error('VPKG has no compiled runtime payload.');
const digest = createHash('sha256').update(await readFile(source)).digest('hex');
const output = 'artifacts/package';
await mkdir(output, { recursive: true });
const filename = `Haiti-TV-Vega-v${appVersion}-build${buildNumber}-armv7.vpkg`;
await copyFile(source, path.join(output, filename));
await writeFile(path.join(output, 'SHA256SUMS.txt'), `${digest}  ${filename}\n`);
await writeFile(path.join(output, 'PACKAGE-INFO.json'), JSON.stringify(metadata, null, 2) + '\n');
await copyFile('logs/sdk-version.txt', path.join(output, 'SDK-VERSION.txt'));
await copyFile('logs/sdk-installed.txt', path.join(output, 'SDK-INSTALLED.txt'));
const status = { package: filename, packageId: PACKAGE_ID, version: appVersion, buildNumber, sha256: digest, bytes: size, sdk: JSON.parse(await readFile('vega-sdk-requirements.json', 'utf8')).vegaSdkVersion, node: process.versions.node, commit: process.env.GITHUB_SHA || null, runId: process.env.GITHUB_RUN_ID || null, vptValidation: 'passed (strict ABI)', metadata: 'passed', packagedWebAssets: 'matched', compiledRuntime: 'present', physicalDevicePlayback: 'NOT TESTED', amazonSubmission: 'NOT PERFORMED' };
// This marker is written last; the workflow uploads a package only after this point.
await writeFile(path.join(output, 'VALIDATED.json'), JSON.stringify(status, null, 2) + '\n');
console.log(`Genuine release VPKG passed VPT and content validation: ${filename}\nSHA-256: ${digest}\nPhysical-device playback testing remains required.`);
