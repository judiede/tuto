import { readFileSync } from 'node:fs';

const allowed = ['smoke', 'finn', 'tuto', 'invalid'];
const ids = process.argv.length > 2 ? process.argv.slice(2) : allowed;
try {
  const { parseScript, diagnostic } = await import('../src/script/sdk.ts');
  for (const id of ids) {
    if (!allowed.includes(id)) throw new Error('Unbekanntes Beispiel');
    const file = id + '.agent';
    const doc = parseScript(readFileSync(new URL('../agents/' + file, import.meta.url), 'utf8'));
    const ok = doc.hasErrors === (id === 'invalid');
    console.log(id, ok ? 'OK' : 'FEHLER', 'hasErrors=' + doc.hasErrors);
    for (const error of doc.errors) console.log(diagnostic(file, error));
    if (!ok) process.exitCode = 1;
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
