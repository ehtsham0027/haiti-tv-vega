import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
const output = 'artifacts/diagnostics';
await mkdir(output, { recursive: true });
const files = await readdir('logs').catch(() => []);
let remaining = 20 * 1024 * 1024;
for (const file of files.sort()) {
  if (!/^[a-zA-Z0-9_.-]+\.(?:log|txt|json|toml|tap)$/.test(file)) continue;
  let bytes = await readFile(path.join('logs', file));
  // Keep the end of long logs, which normally contains the actionable failure.
  if (bytes.length > 1024 * 1024) bytes = Buffer.concat([Buffer.from('[Earlier log content truncated to fit the diagnostic budget]\n'), bytes.subarray(-1024 * 1024)]);
  if (bytes.length > remaining) continue;
  await writeFile(path.join(output, file), bytes);
  remaining -= bytes.length;
}
await writeFile(path.join(output, 'STATUS.txt'), 'See the workflow conclusion and first failed step. Logs alone do not establish a validated VPKG. Only the package artifact with VALIDATED.json passed package checks. Physical-device playback is not tested by this workflow.\n');
