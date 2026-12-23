import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { parseArgs } from 'node:util';
import { createLesson } from './runtime/lesson.ts';
import type { Reply } from './policy/templates.ts';

function say(reply: Reply | null) {
  if (!reply?.text) return;
  console.log((reply.gesture === 'nod' ? '[nickt] ' : '') + 'Tuto: ' + reply.text);
}

async function main() {
  const { values } = parseArgs({ options: { agent: { type: 'string', default: 'tuto' } } });
  if (values.agent !== 'tuto') throw new Error('Nur der lokale Agent tuto ist freigegeben.');
  const source = readFileSync(new URL('../agents/tuto.agent', import.meta.url), 'utf8');
  const { compile } = await import('./script/compile.ts');
  const lesson = createLesson(compile(source, 'tuto.agent'));
  const opening = lesson.start();
  console.log('Lokaler PC-Test | Tipp · Wiederholen · Stopp | Nicken simuliert');
  say(opening);
  const input = createInterface({ input: process.stdin, crlfDelay: Infinity, historySize: 0 });
  for await (const line of input) {
    const reply = lesson.turn(line);
    say(reply);
    if (reply?.ended) break;
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'Unbekannter Fehler';
  console.error('Start oder Ausführung fehlgeschlagen: ' + message);
  process.exitCode = 2;
});
