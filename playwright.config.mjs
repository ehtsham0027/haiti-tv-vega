import { defineConfig } from '@playwright/test';
import fs from 'node:fs';
const chrome = process.env.CHROME_PATH || (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : undefined);
export default defineConfig({
  testDir: './tests', testMatch: '*.spec.mjs', fullyParallel: true,
  retries: 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [['line'], ['json', { outputFile: 'logs/browser-tests.json' }]],
  use: { viewport: { width: 1920, height: 1080 }, launchOptions: chrome && fs.existsSync(chrome) ? { executablePath: chrome } : {}, baseURL: 'http://127.0.0.1:4176' },
  webServer: { command: 'node tests/server.mjs', url: 'http://127.0.0.1:4176', reuseExistingServer: false },
});
