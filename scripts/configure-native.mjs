import { readFile, writeFile, mkdir, cp, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import TOML from '@iarna/toml';
import { assertManifest, APP_TITLE, PACKAGE_ID, COMPONENT_ID, RUNTIME } from './validate-config.mjs';

export async function configureNative(destination) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const source = TOML.parse(await readFile(path.join(root, 'manifest.toml'), 'utf8'));
  assertManifest(source);
  const manifestPath = path.join(destination, 'manifest.toml');
  const generated = TOML.parse(await readFile(manifestPath, 'utf8'));
  const main = generated.components?.interactive?.find(component => component.categories?.includes('com.amazon.category.main'));
  if (generated.package?.id !== PACKAGE_ID || main?.id !== COMPONENT_ID || main?.['runtime-module'] !== RUNTIME) throw new Error('SDK template identity/runtime differs from the reviewed manifest; review the actual template instead of silently changing runtimes.');
  // Preserve SDK-generated capabilities while applying committed app declarations.
  const manifest = { ...generated, ...source };
  for (const section of ['needs', 'wants', 'offers']) {
    manifest[section] = { ...generated[section], ...source[section] };
    for (const kind of new Set([...Object.keys(generated[section] || {}), ...Object.keys(source[section] || {})])) {
      const before = generated[section]?.[kind];
      const after = source[section]?.[kind];
      if (Array.isArray(before) || Array.isArray(after)) {
        manifest[section][kind] = [...new Map([...(before || []), ...(after || [])].map(entry => [entry.id, entry])).values()];
      }
    }
    if (!Object.keys(manifest[section]).length) delete manifest[section];
  }
  manifest.package.version = process.env.VEGA_APP_VERSION || source.package.version;
  await writeFile(manifestPath, TOML.stringify(manifest));
  await mkdir(path.join(destination, 'src'), { recursive: true });
  await copyFile(path.join(root, 'src/native/App.tsx'), path.join(destination, 'src/App.tsx'));
  await copyFile(path.join(root, 'src/native/webview-errors.ts'), path.join(destination, 'src/webview-errors.ts'));
  await writeFile(path.join(destination, 'app.json'), JSON.stringify({ name: COMPONENT_ID, displayName: APP_TITLE }, null, 2) + '\n');
  await writeFile(path.join(destination, 'index.js'), "import { AppRegistry } from 'react-native';\nimport App from './src/App';\nimport { name } from './app.json';\nAppRegistry.registerComponent(name, () => App);\n");
  await writeFile(path.join(destination, 'tsconfig.ci.json'), JSON.stringify({ extends: './tsconfig.json', compilerOptions: { noEmit: true }, include: ['src/App.tsx'], exclude: ['node_modules'] }, null, 2));
  await mkdir(path.join(destination, 'assets/image'), { recursive: true });
  await copyFile(path.join(root, 'assets/logo.png'), path.join(destination, 'assets/image/HaitiTV.png'));
  await cp(path.join(root, 'dist/haiti'), path.join(destination, 'assets/haiti'), { recursive: true });
  await copyFile(path.join(root, 'vega-sdk-requirements.json'), path.join(destination, 'vega-sdk-requirements.json'));
  console.log(`Configured ${COMPONENT_ID} for Vega OS 2.0 / RN 0.83`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) throw new Error('Provide the SDK-generated project directory.');
  await configureNative(path.resolve(process.argv[2]));
}
