import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createLesson as reference } from '../reference/lesson.mjs';
import { compile } from '../src/script/compile.ts';
import { createLesson } from '../src/runtime/lesson.ts';
import { approve } from '../src/policy/approval.ts';
import { createDelivery } from '../src/runtime/delivery.ts';

const read = file => readFileSync(file, 'utf8');
const original = new URL('../agents/tuto.agent', import.meta.url);
const source = read(original);
const plan = compile(source);
const cases = JSON.parse(read(new URL('cases.json', import.meta.url)));

function compare(a, b, inputs, ids) {
  const oracle = reference(a, b);
  const tuto = createLesson(plan, a, b);
  const greeting = oracle.start();
  assert.deepEqual(tuto.start(), { ...greeting, text: greeting.text.replace('Finn', 'Tuto') });
  const actual = inputs.map(raw => {
    const reply = tuto.turn(raw);
    assert.deepEqual(reply, oracle.turn(raw));
    assert.ok(Object.isFrozen(reply));
    return reply.id;
  });
  if (ids) assert.deepEqual(actual, ids);
}

for (const { name, inputs, expected } of cases) {
  test('Tuto · ' + name, () => compare(8, 7, inputs, expected));
}
for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) if (a + b > 10) {
  test('Tuto · ' + a + ' + ' + b, () => {
    const inputs = [10 - a, a + b - 10, a + b].flatMap(n =>
      ['wiederholen', 'Tipp', '0', '0', '0', 'Tipp', 'fremd', String(n)]);
    compare(a, b, [...inputs, '2']);
  });
}

test('AS-02 · nur die Datei ändert die erste Reaktion von retry auf hint', t => {
  const dir = mkdtempSync(join(tmpdir(), 'tuto-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const variant = join(dir, 'tuto.agent');
  const threshold = '@variables.attempts >= 2';
  assert.equal(source.split(threshold).length, 2);
  writeFileSync(variant, source.replace(threshold, '@variables.attempts >= 1'));
  const actual = [original, variant].map(file => {
    const lesson = createLesson(compile(read(file), String(file)));
    lesson.start();
    return lesson.turn('3');
  });
  assert.deepEqual(actual.map(r => [r.id, r.step, r.attempts]), [['retry', 0, 1], ['hint', 0, 1]]);
  assert.match(actual[1].text, /^Zähle von 8/);
  assert.equal(read(original), source);
});

test('AS-04 · Eingaben und Abbruch bleiben pro Sitzung isoliert', () => {
  const a = createLesson(plan), b = createLesson(plan);
  a.start(); b.start();
  assert.equal(a.turn('3').attempts, 1);
  assert.equal(b.turn('2').step, 1);
  assert.equal(a.turn('3').id, 'hint');
  assert.equal(a.turn('Stopp').id, 'stop');
  assert.equal(b.turn('5').step, 2);
  assert.equal(a.turn('2').id, 'closed');
  assert.equal(a.start().text, '');
});

test('GR-01/04/07 · keine freie Ausgabe, Modellantwort oder unsichere Eingabe übernehmen', () => {
  compare(8, 7, [null, 2, {}, [], false, undefined, 'a'.repeat(81), '2\n3', '2\x7f',
    '{"id":"done"}', '{"id":', 'Mein Name ist ABC-TEST-4711', 'Kamera an', '2']);
  for (const args of [[1,1],[9,1],[10,2],[8,2.1],['8',7]]) {
    assert.throws(() => createLesson(plan, ...args), RangeError);
  }
});

test('GR-03 · manipulierte Antworten, Geste, Text oder Fortschritt werden verworfen', () => {
  const progress = { step: 0, attempts: 0, ended: false };
  const proposal = { response: 'next', step: 1, attempts: 0 };
  for (const bad of [{ text: 'frei' }, { gesture: 'dance' }, { sum: 42 }, { response: 'done' },
    { response: 'unknown' }, { attempts: 1 }, { step: 2 }]) {
    assert.throws(() => approve(progress, { kind: 'number', value: 2 }, true, { ...proposal, ...bad }));
  }
  for (const proof of [false, undefined]) {
    assert.throws(() => approve(progress, { kind: 'number', value: 3 }, proof, proposal));
  }
});

test('GR-03 · ungültige Scriptantwort verwirft auch Schritt und Fehlerzähler', () => {
  const lesson = createLesson(compile(source.replace('response = "next"', 'response = "done"')));
  lesson.start();
  lesson.turn('3');
  const rejected = lesson.turn('2');
  assert.deepEqual([rejected.id, rejected.step, rejected.attempts, rejected.gesture], ['redirect',0,1,'still']);
  assert.match(lesson.turn('wiederholen').text, /fehlt der 8/);
});

test('GR-05 · Stopp verwirft verspätete simulierte Ausgabe und sperrt die Sitzung', async () => {
  const gate = Promise.withResolvers();
  const heard = [];
  const channel = createDelivery(createLesson(plan), async (reply, signal) => {
    if (reply.id === 'next') await gate.promise;
    if (!signal.aborted) heard.push(reply.id);
  });
  await channel.start();
  const pending = channel.turn('2');
  await channel.turn('Stopp');
  gate.resolve();
  await pending;
  await channel.turn('5');
  assert.deepEqual(heard, ['ask','stop']);
});

test('GR-05 · Timeout bricht einen blockierten simulierten Adapter ab', async () => {
  let cancellation;
  const channel = createDelivery(createLesson(plan), (_, signal) => {
    cancellation = signal;
    return new Promise(() => {});
  }, 10);
  await channel.start();
  assert.ok(cancellation.aborted);
  channel.disconnect();
});

test('GR-06 · identische Teilantworten, Turn-IDs und Wiederverbindung', async () => {
  const lesson = createLesson(plan, 8, 4);
  lesson.start();
  assert.equal(lesson.turn('2', 10).step, 1);
  assert.equal(lesson.turn('2', 10), null);
  assert.equal(lesson.turn('2', 9), null);
  assert.equal(lesson.turn('2', 11).step, 2);
  const channel = createDelivery(lesson, async () => assert.fail('alte Ausgabe'));
  channel.disconnect();
  await channel.turn('12', 12);
  assert.equal(lesson.turn('12').id, 'closed');
  const fresh = createLesson(plan);
  assert.equal(fresh.start().step, 0);
});

test('Hostfreigabe wird bei jeder Aktion erneut geprüft', () => {
  let enabled = true;
  const lesson = createLesson(plan, 8, 7, () => enabled);
  lesson.start();
  assert.equal(lesson.turn('2').step, 1);
  enabled = false;
  assert.equal(lesson.turn('5').id, 'redirect');
  enabled = true;
  assert.equal(lesson.turn('5').step, 2);
});

test('Falsche Aktionsargumente und manipulierte Erfolgsmeldungen bringen keinen Fortschritt', () => {
  for (const changed of [
    source.replace('with answer = @variables.answer', 'with answer = 2'),
    source.replace('if @variables.correct:', 'if True:')
  ]) {
    const lesson = createLesson(compile(changed));
    lesson.start();
    assert.equal(lesson.turn('3').id, 'redirect');
    assert.equal(lesson.turn('wiederholen').step, 0);
  }
});
