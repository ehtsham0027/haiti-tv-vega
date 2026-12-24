import { readFileSync } from 'node:fs';
const { vegaSdkVersion } = JSON.parse(readFileSync('vega-sdk-requirements.json', 'utf8'));
const text = ['logs/sdk-version.txt', 'logs/sdk-installed.txt'].map(file => readFileSync(file, 'utf8')).join('\n').replace(/\x1b\[[0-9;]*m/g, '');
const escaped = vegaSdkVersion.replace(/\./g, '\\.');
const activeVersion = new RegExp(`(?:Active SDK Version[^\\n]*\\b${escaped}\\b|\\b${escaped}\\b[^\\n]*Active SDK Version)`, 'i');
if (!activeVersion.test(text)) throw new Error(`Expected active SDK ${vegaSdkVersion}; see sdk-version.txt and sdk-installed.txt. Build stopped instead of using an unverified SDK.`);
console.log(`Verified active Vega SDK ${vegaSdkVersion}`);
