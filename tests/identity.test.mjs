import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import TOML from '@iarna/toml';
import { assertManifest, validateConfig, APP_TITLE, COMPONENT_ID } from '../scripts/validate-config.mjs';
import { configureNative } from '../scripts/configure-native.mjs';

const sourceText = await readFile('manifest.toml', 'utf8');
const manifest = () => TOML.parse(sourceText);

test('rejects conflicting title, package identity and multiple main components', () => {
  assertManifest(manifest());
  for (const change of [
    value => { value.package.title = 'Wrong title'; },
    value => { value.package.id = 'com.example.other'; },
    value => { value.components.interactive.push({ ...value.components.interactive[0], id: 'com.example.other.main' }); },
    value => { value.components.interactive[0].id = 'com.example.other.main'; },
  ]) {
    const value = manifest(); change(value);
    assert.throws(() => assertManifest(value));
  }
});

test('rejects launch offers and messages mapped away from the main component', () => {
  for (const change of [
    value => { value.offers.interaction = [{ id: 'com.example.other.main' }]; },
    value => { value.offers.module[0]['includes-messages'] = ['pkg://com.example.other.main']; },
    value => { value.message[0].uri = 'pkg://com.example.other.main'; },
  ]) {
    const value = manifest(); change(value);
    assert.throws(() => assertManifest(value));
  }
});

test('native configurator preserves component identity and copies the supplied icon', async () => {
  const native = await mkdtemp(path.join(os.tmpdir(), 'haiti-vega-identity-'));
  try {
    await writeFile(path.join(native, 'manifest.toml'), sourceText);
    await writeFile(path.join(native, 'package.json'), JSON.stringify({ dependencies: { '@amazon-devices/react-native-kepler': '~4.0.0', '@amazon-devices/webview': '*' } }));
    await configureNative(native);
    validateConfig(native);
    const app = JSON.parse(await readFile(path.join(native, 'app.json'), 'utf8'));
    assert.deepEqual(app, { name: COMPONENT_ID, displayName: APP_TITLE });
    assert.deepEqual(await readFile(path.join(native, 'assets/image/HaitiTV.png')), await readFile('assets/logo.png'));
    await writeFile(path.join(native, 'app.json'), JSON.stringify({ ...app, name: 'com.example.other.main' }));
    assert.throws(() => validateConfig(native), /AppRegistry/);
    await writeFile(path.join(native, 'app.json'), JSON.stringify(app));
    await writeFile(path.join(native, 'index.js'), "AppRegistry.registerComponent('com.example.other.main', () => App);\n");
    assert.throws(() => validateConfig(native), /entrypoint/);
  } finally {
    await rm(native, { recursive: true, force: true });
  }
});
