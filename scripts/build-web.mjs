import { build } from 'esbuild';
import { mkdir, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist/haiti');
await mkdir(output, { recursive: true });
await build({ entryPoints: [path.join(root, 'src/web/app.mjs')], bundle: true, minify: true, target: 'chrome110', format: 'iife', outfile: path.join(output, 'app.js'), legalComments: 'eof', define: { __VEGA_APP_VERSION__: JSON.stringify(process.env.VEGA_APP_VERSION || '24.0.0'), __VEGA_BUILD_NUMBER__: JSON.stringify(process.env.VEGA_BUILD_NUMBER || '27') } });
for (const file of ['index.html', 'app.css']) await copyFile(path.join(root, 'src/web', file), path.join(output, file));
for (const file of ['logo.png', 'logo-small.png', 'splash.jpeg', 'background.jpeg']) {
  await copyFile(path.join(root, 'assets', file), path.join(output, file));
}
await copyFile(path.join(root, 'node_modules/shaka-player/LICENSE'), path.join(output, 'SHAKA-LICENSE'));
console.log(`Web assets built: ${output}`);
