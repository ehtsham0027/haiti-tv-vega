import { readdir, mkdir, copyFile, readFile, writeFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import TOML from '@iarna/toml';
import { assertManifest, assertIcon, APP_TITLE, PACKAGE_ID, COMPONENT_ID } from './validate-config.mjs';

const native = path.resolve(process.argv[2]);
const buildNumber = process.argv[3];
const appVersion = process.argv[4];
const folder = path.join(native, 'build/armv7-release');
const packages = (await readdir(folder)).filter(file => file.endsWith('.vpkg'));
if (packages.length !== 1) throw new Error('Expected exactly one freshly built armv7 release VPKG.');
const source = path.join(folder, packages[0]);
const size = (await stat(source)).size;
if (size === 0 || size > 100 * 1024 * 1024) throw new Error('Empty package or package exceeds the 100 MiB artifact budget.');
function vpt(args, cwd = process.cwd()) {
  return execFileSync('vega', ['exec', 'vpt', ...args], { cwd, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024, stdio: ['ignore', 'pipe', 'inherit'] });
}
// Strict manifest/ABI validation is required. Do not disable ABI checks.
const validation = vpt(['validate', source]);
console.log(validation);
await writeFile('logs/vpt-package-validation.log', validation);
const rawInfo = vpt(['info', source, '--json']);
await writeFile('logs/vpt-package-info.json', rawInfo);
const metadata = JSON.parse(rawInfo);
if (metadata.id !== PACKAGE_ID || metadata.title !== APP_TITLE || metadata.version !== appVersion || String(metadata.build_number) !== buildNumber) throw new Error('VPT metadata does not match the requested package/title/version/build number.');
const contents = vpt(['show-contents', source]);
await writeFile('logs/vpt-package-contents.txt', contents);
const inspection = path.join(native, 'package-inspection/armv7');
await mkdir(inspection, { recursive: true });
// The installed CLI ignored --dest-path and extracted into its current working
// directory. Use VPT's default destination in an isolated inspection directory.
const unpackLog = vpt(['unpack', source], inspection);
await writeFile('logs/vpt-unpack.log', unpackLog);
// VPT may create a named package directory beneath the destination. Discover
// the real manifest root instead of assuming it is directly at --dest-path.
async function findManifests(directory, depth = 0) {
  if (depth > 12) throw new Error('Unexpected VPT extraction depth.');
  const matches = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) matches.push(...await findManifests(filename, depth + 1));
    else if (entry.name === 'manifest.toml') {
      const candidate = TOML.parse(await readFile(filename, 'utf8'));
      if (candidate.package?.id === PACKAGE_ID) matches.push(filename);
    }
  }
  return matches;
}
const manifests = await findManifests(inspection);
if (manifests.length !== 1) throw new Error(`Expected one extracted Haiti TV package manifest; found ${manifests.length}. See vpt-unpack.log.`);
const packageRoot = path.dirname(manifests[0]);
const packagedManifest = TOML.parse(await readFile(manifests[0], 'utf8'));
assertManifest(packagedManifest);
const packagedApp = JSON.parse(await readFile(path.join(packageRoot, 'bundle/assets/app.json'), 'utf8'));
if (packagedApp.name !== COMPONENT_ID || packagedApp.displayName !== APP_TITLE) throw new Error('Packaged AppRegistry identity/display name does not match the main component.');
await writeFile('logs/launcher-identity.json', JSON.stringify({ packageId: PACKAGE_ID, title: APP_TITLE, mainComponent: COMPONENT_ID, appRegistryName: packagedApp.name, icon: packagedManifest.package.icon, packageIdentityChecks: 'passed', deviceLauncherAppearance: 'NOT TESTED', youtubeDetailsRootCause: 'UNRESOLVED - requires affected launcher state/logs' }, null, 2) + '\n');
for (const file of ['index.html', 'app.js', 'app.css', 'logo.png', 'logo-small.png', 'splash.jpeg', 'background.jpeg', 'SHAKA-LICENSE']) {
  const actual = await readFile(path.join(packageRoot, 'assets/haiti', file));
  const expected = await readFile(path.join('dist/haiti', file));
  if (!actual.equals(expected)) throw new Error(`Packaged web asset differs or is missing: ${file}`);
}
const packagedIcon = await readFile(path.join(packageRoot, 'assets/image/HaitiTV.png'));
assertIcon(packagedIcon);
if (!packagedIcon.equals(await readFile('assets/logo.png'))) throw new Error('Packaged launcher icon differs from the supplied artwork.');
// RN 0.83 apps use the OS-provided runtime and ship compiled Hermes bytecode
// in bundle/. They do not need an app-owned native library in lib/.
const hermes = await readFile(path.join(packageRoot, 'bundle/index.hermes.bundle'));
if (hermes.length < 16) throw new Error('VPKG has no nonempty compiled Hermes payload.');
const digest = createHash('sha256').update(await readFile(source)).digest('hex');
const output = 'artifacts/package';
await mkdir(output, { recursive: true });
const filename = `Haiti-TV-Vega-v${appVersion}-build${buildNumber}-armv7.vpkg`;
await copyFile(source, path.join(output, filename));
await writeFile(path.join(output, 'SHA256SUMS.txt'), `${digest}  ${filename}\n`);
await writeFile(path.join(output, 'PACKAGE-INFO.json'), JSON.stringify(metadata, null, 2) + '\n');
await copyFile('logs/sdk-version.txt', path.join(output, 'SDK-VERSION.txt'));
await copyFile('logs/sdk-installed.txt', path.join(output, 'SDK-INSTALLED.txt'));
const status = { package: filename, packageId: PACKAGE_ID, title: APP_TITLE, version: appVersion, buildNumber, sha256: digest, bytes: size, sdk: JSON.parse(await readFile('vega-sdk-requirements.json', 'utf8')).vegaSdkVersion, node: process.versions.node, commit: process.env.GITHUB_SHA || null, runId: process.env.GITHUB_RUN_ID || null, vptValidation: 'passed (strict ABI)', metadata: 'passed', packagedWebAssets: 'matched', appRegistryIdentity: 'matched main component', packagedIcon: '512x512 PNG matched supplied artwork', compiledRuntime: 'Hermes bytecode present', hermesBytecodeBytes: hermes.length, physicalDevicePlayback: 'NOT TESTED', physicalDeviceLauncher: 'NOT TESTED - compatibility changes require client test', amazonSubmission: 'NOT PERFORMED' };
// This marker is written last; the workflow uploads a package only after this point.
await writeFile(path.join(output, 'VALIDATED.json'), JSON.stringify(status, null, 2) + '\n');
console.log(`Genuine release VPKG passed VPT and content validation: ${filename}\nSHA-256: ${digest}\nPhysical-device playback testing remains required.`);
