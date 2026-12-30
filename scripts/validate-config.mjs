import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import TOML from '@iarna/toml';

export const PACKAGE_ID = 'com.haitinewstv.firetv';
export const APP_TITLE = 'Haiti TV Channel';
export const COMPONENT_ID = PACKAGE_ID + '.main';
export const RUNTIME = '/com.amazon.kepler.runtime.react_native_kepler_4@IReactNativeKepler_0';
export function assertIcon(bytes) {
  if (bytes.length > 1024 * 1024 || bytes.length < 24 || !bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) || bytes.readUInt32BE(16) !== 512 || bytes.readUInt32BE(20) !== 512) throw new Error('Launcher/settings icon must be a 512x512 PNG under 1 MiB.');
}
export function assertManifest(manifest) {
  if (manifest['schema-version'] !== 1 || manifest.package?.id !== PACKAGE_ID || manifest.package?.title !== APP_TITLE) throw new Error('Manifest identity/schema does not match Haiti TV Channel.');
  if (manifest.os?.version?.min !== '2.0' || manifest.os?.version?.target !== '2.0') throw new Error('Vega OS minimum and target must be 2.0.');
  const entries = manifest.components?.interactive?.filter(entry => entry.categories?.includes('com.amazon.category.main')) || [];
  if (entries.length !== 1 || entries[0].id !== COMPONENT_ID || entries[0]['runtime-module'] !== RUNTIME) throw new Error('Expected one RN 0.83 main component with the established ID/runtime.');
  if (entries[0]['launch-type'] !== 'singleton') throw new Error('Main component must retain singleton launch behavior.');
  if (manifest.package.icon !== '@image/HaitiTV.png') throw new Error('Unexpected application icon.');
  for (const id of ['com.amazon.media.server', 'com.amazon.mediametrics.service', 'com.amazon.mediabuffer.service', 'com.amazon.mediatransform.service', 'com.amazon.audio.stream', 'com.amazon.audio.control', 'com.amazon.gipc.uuid.*']) {
    if (!manifest.wants?.service?.some(service => service.id === id)) throw new Error(`Missing WebView media service ${id}`);
  }
  if (!manifest.offers?.service?.some(service => service.id === 'com.amazon.gipc.uuid.*')) throw new Error('Missing Group IPC offer.');
  if (!manifest.offers?.interaction?.some(entry => entry.id === COMPONENT_ID)) throw new Error('Launch interaction must reference the main component.');
  if (!manifest.offers?.module?.some(module => module['includes-messages']?.includes('pkg://' + COMPONENT_ID))) throw new Error('Launch message must be included in an offered module.');
  if (!manifest.message?.some(entry => entry.uri === 'pkg://' + COMPONENT_ID)) throw new Error('Main component launch message declaration is missing.');
}

export function validateConfig(nativeDirectory) {
  const folder = nativeDirectory || '.';
  const manifest = TOML.parse(readFileSync(path.join(folder, 'manifest.toml'), 'utf8'));
  assertManifest(manifest);
  assertIcon(readFileSync(path.join(folder, nativeDirectory ? 'assets/image/HaitiTV.png' : 'assets/logo.png')));
  const pkg = JSON.parse(readFileSync(path.join(folder, 'package.json'), 'utf8'));
  if (nativeDirectory) {
    const runtime = pkg.dependencies?.['@amazon-devices/react-native-kepler'] || '';
    if (!/^[~^]?4\./.test(runtime)) throw new Error(`SDK template did not resolve RN 0.83 (expected react-native-kepler 4.x, received ${runtime}).`);
    if (!pkg.dependencies?.['@amazon-devices/webview']) throw new Error('Missing native WebView dependency.');
    if (!existsSync(path.join(folder, 'assets/haiti/app.js'))) throw new Error('Web assets missing from native package assets.');
    const app = JSON.parse(readFileSync(path.join(folder, 'app.json'), 'utf8'));
    if (app.name !== COMPONENT_ID || app.displayName !== APP_TITLE) throw new Error('Native AppRegistry identity or display name mismatch.');
    const entrypoint = readFileSync(path.join(folder, 'index.js'), 'utf8');
    if (!entrypoint.includes("import { name } from './app.json'") || !entrypoint.includes('AppRegistry.registerComponent(name, () => App)')) throw new Error('Native entrypoint must register the reviewed app.json component name.');
  } else {
    const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
    if (JSON.stringify(pkg.devDependencies) !== JSON.stringify(lock.packages[''].devDependencies)) throw new Error('Root dependency lock differs from package.json.');
    if (pkg.engines.node !== '>=22.14.0 <23') throw new Error('Expected a compatible Node.js 22 range.');
    const sdk = JSON.parse(readFileSync('vega-sdk-requirements.json', 'utf8'));
    if (sdk.vegaSdkVersion !== '2.0.15159' || readFileSync('.nvmrc', 'utf8').trim() !== '22.14.0') throw new Error('Unexpected toolchain pins.');
  }
  console.log(`Validated ${nativeDirectory ? 'generated native configuration' : 'source manifest and toolchain pins'}. SDK/VPT validation runs separately.`);
}

if (process.argv[1] && path.basename(process.argv[1]) === 'validate-config.mjs') validateConfig(process.argv[2]);
