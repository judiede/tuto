// Optional local integration test. Install the separate browser test dependency
// documented in the README. No browser download or personal Chrome profile.
import { chromium } from '../.local/browser-test/node_modules/playwright-core/index.mjs';
import { readFileSync } from 'node:fs';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { desktop } from '../src/desktop/server.ts';
import { compile } from '../src/script/compile.ts';

const { server, code } = desktop(compile(readFileSync(new URL('../agents/tuto.agent', import.meta.url), 'utf8')));
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = 'http://127.0.0.1:' + server.address().port;
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    if (new URL(route.request().url()).origin === origin) return route.continue();
    errors.push('Externer Request');
    return route.abort();
  });
  const click = name => page.getByRole('button', { name, exact: true }).click();
  const see = text => page.getByText(text, { exact: false }).first().waitFor();
  await page.goto(origin);
  await page.selectOption('#topic','bridge');
  await page.fill('#code',code);
  await click('Starten');
  await see('Wie viel fehlt der 8');
  await click('3');
  await see('Versuch es noch einmal');
  await click('3');
  await see('Zähle von 8');
  await click('2');
  await see('Wie viel bleibt übrig');
  await click('Pause');
  await see('Die Zeit läuft weiter');
  await page.fill('#resumeCode',code);
  await click('Fortsetzen');
  await click('5');
  await see('Wie viel ist 10 plus 5');
  await click('15');
  await see('Sterne 3 · Münzen 1');
  await click('🦊 Fuchs · 1 Münze');
  await see('Sterne 3 · Münzen 0');
  await see('Meine Sticker');
  await click('Nächste Runde');
  await see('Runde 2');
  await click('Sitzung beenden');
  await see('Sitzung beendet');
  await page.selectOption('#topic', 'mix');
  await page.uncheck('#rewards');
  await page.fill('#code',code);
  await click('Starten');
  await see('Wie viel ist 3 plus 1');
  assert.equal(await page.locator('#prizes').isVisible(), false);
  assert.deepEqual(errors, []);
  console.log('Chrome · Üben, Hilfe, Pause, Sticker, Neustart und abgeschaltete Belohnungen OK');
} finally {
  await browser?.close();
  server.close();
}
