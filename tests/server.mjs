import { build } from 'esbuild';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
const root = process.cwd();
const bundle = await build({
  entryPoints: ['src/web/app.mjs'], bundle: true, write: false, format: 'iife',
  define: { __VEGA_APP_VERSION__: JSON.stringify(process.env.VEGA_APP_VERSION || '24.0.0'), __VEGA_BUILD_NUMBER__: JSON.stringify(process.env.VEGA_BUILD_NUMBER || '27') },
  alias: { 'shaka-player/dist/shaka-player.compiled.js': path.join(root, 'tests/fake-player.mjs') },
});
const files = { '/': ['src/web/index.html', 'text/html'], '/index.html': ['src/web/index.html', 'text/html'], '/app.css': ['src/web/app.css', 'text/css'], '/logo.png': ['assets/logo.png', 'image/png'] };
for (const file of ['logo-small.png', 'splash.jpeg', 'background.jpeg']) files['/' + file] = ['assets/' + file, file.endsWith('.png') ? 'image/png' : 'image/jpeg'];
http.createServer(async (request, response) => {
  const url = request.url.split('?')[0];
  if (url === '/app.js') { response.writeHead(200, { 'Content-Type': 'text/javascript' }); response.end(bundle.outputFiles[0].contents); return; }
  const file = files[url];
  if (!file) { response.writeHead(404); response.end(); return; }
  response.writeHead(200, { 'Content-Type': file[1] }); response.end(await readFile(path.join(root, file[0])));
}).listen(4176, '127.0.0.1');
