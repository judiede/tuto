import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compile } from '../src/script/compile.ts';
import { parseScript } from '../src/script/sdk.ts';
import { execute, initialValues } from '../src/runtime/interpreter.ts';
import { createLesson } from '../src/runtime/lesson.ts';
import { mayCheck } from '../src/policy/approval.ts';

const read = id => readFileSync(new URL('../agents/' + id + '.agent', import.meta.url), 'utf8');
const source = read('tuto');
const plan = compile(source);
const inputs = { event: 'number', answer: 2 };
const state = initialValues(plan);
const correct = () => ({ correct: true });
const reject = () => assert.fail('Ein Adapter wurde aufgerufen');

test('SDK · echte Dokumente und unveränderliche Pläne', () => {
  for (const id of ['smoke', 'finn', 'tuto']) {
    const doc = parseScript(read(id));
    assert.equal(doc.hasErrors, false);
    assert.ok(doc.ast.start_agent);
    assert.ok(Object.isFrozen(compile(read(id))));
  }
  assert.throws(() => { plan.blocks.tutor[0].value.value = 'done'; }, TypeError);
  const old = compile(read('finn'));
  const r = execute(old, initialValues(old), { wants_hint: true, wrong_answer: false }, reject);
  assert.equal(r.response, 'hint');
  assert.equal(r.attempts, 0);
});

test('AS-01 · Parser meldet fehlenden Doppelpunkt und Syntaxfehler mit Fundstelle', () => {
  const invalid = read('invalid');
  assert.ok(parseScript(invalid).hasErrors);
  assert.throws(() => compile(invalid, 'invalid.agent'), /invalid\.agent:1:19 missing-token.*\ninvalid\.agent:4:27 syntax-error/);
});

for (const [label, before, after] of [
  ['Ziel fehlt', '@subagent.sum', '@subagent.unknown'],
  ['unbekannte Syntax', 'set @variables.step = 2', 'do_magic @variables.step'],
  ['unzulässige Anweisung', 'set @variables.step = 1', 'say "hi"'],
  ['ungenutzter fremder Block', '    before_reasoning:', '    after_reasoning:'],
  ['Prompt mit Logik', '| Stelle die zweite Frage.', 'set @variables.step = 3'],
  ['Prompt mit Interpolation', '| Stelle die zweite Frage.', '| {! @variables.answer }'],
  ['falscher Typ', 'step = 1', 'step = "x"'],
  ['nicht ganzzahlig', 'step = 1', 'step = 1.5'],
  ['falscher Initialwert', 'mutable number = 0', 'mutable number = "0"'],
  ['linked schreibgeschützt', 'step = 2', 'answer = 2'],
  ['Quelle fehlt', 'source: @MessagingSession.answer', ''],
  ['falsche Quelle', '@MessagingSession.answer', '@MessagingSession.other'],
  ['unerlaubte Arithmetik', 'attempts + 1', 'attempts * 2'],
  ['Ausgabe außerhalb Callback', 'if @variables.correct:', 'if @outputs.correct:'],
  ['anderes Ziel', 'flow://CheckAnswer', 'flow://Other'],
  ['unerwarteter Parameter', 'with answer =', 'with other ='],
  ['falsche Eingabe', 'with answer = @variables.answer', 'with answer = "2"'],
  ['falsche Ausgabe', 'correct: boolean', 'correct: number'],
  ['falscher Rückgabetyp', 'set @variables.correct = @outputs', 'set @variables.step = @outputs'],
  ['unbekanntes Feld', '    agent_name:', '    unexpected: "X"\n    agent_name:']
]) {
  test('AS-01/03 · ' + label, () => {
    const script = source.replace(before, after);
    assert.notEqual(script, source);
    assert.throws(() => compile(script, 'bad.agent'), /bad\.agent:\d+:\d+ /);
  });
}

test('GR-02 · Kamera, Datei und Netzwerk erreichen keinen Adapter', () => {
  let calls = 0;
  for (const name of ['Camera', 'ReadFile', 'Network']) {
    const script = source.replaceAll('CheckAnswer', name);
    assert.equal(parseScript(script).hasErrors, false);
    assert.throws(() => {
      const bad = compile(script);
      execute(bad, initialValues(bad), inputs, () => { calls++; return correct(); });
    }, /Aktion nicht freigegeben/);
  }
  assert.equal(calls, 0);
});

test('AS-03 · Zyklus terminiert ohne Teilfortschritt', () => {
  const cycle = compile(source.replace('transition to @subagent.advance', 'transition to @subagent.evaluate'));
  assert.throws(() => execute(cycle, state, inputs, correct), /transitions/);
  const lesson = createLesson(cycle);
  lesson.start();
  lesson.turn('3');
  const r = lesson.turn('2');
  assert.deepEqual([r.id, r.step, r.attempts, r.gesture], ['redirect', 0, 1, 'still']);
});

test('64 Anweisungen pro Eingabe, dann Abbruch', () => {
  const prelude = source.split('    before_reasoning:')[0] + '    before_reasoning:\n';
  const build = count => compile(prelude + '        set @variables.step = 1\n'.repeat(count) +
    '    reasoning:\n        instructions: ->\n            | Test\n');
  assert.equal(execute(build(64), state, inputs, reject).step, 1);
  assert.throws(() => execute(build(65), state, inputs, reject), /statements/);
  assert.equal(state.step, 0);
});

test('Acht Übergänge pro Eingabe, auch über Blockgrenzen hinweg', () => {
  const build = count => compile(Array.from({ length: count + 1 }, (_, i) =>
    (i ? 'subagent' : 'start_agent') + ' stage' + i + ':\n    description: "Test"\n' +
    (i < count ? '    before_reasoning:\n        transition to @subagent.stage' + (i + 1) + '\n' : '') +
    '    reasoning:\n        instructions: ->\n            | Test\n').join('\n'));
  execute(build(8), {}, {}, reject);
  assert.throws(() => execute(build(9), {}, {}, reject), /transitions/);
});

test('Vier Aktionsaufrufe, fünfter erreicht den Adapter nicht', () => {
  const call = source.slice(source.indexOf('            run '), source.indexOf('            transition'));
  const build = count => compile(source.replace(call, call.repeat(count)));
  let calls = 0;
  const dispatch = () => { calls++; return correct(); };
  execute(build(4), state, inputs, dispatch);
  assert.equal(calls, 4);
  assert.throws(() => execute(build(5), state, inputs, dispatch), /calls/);
  assert.equal(calls, 8);
});

test('Eingaben, Ausgabeform und Grenzen der Ganzzahlarithmetik', () => {
  for (const invalid of [{}, { ...inputs, answer: '2' }, { ...inputs, answer: NaN }, { ...inputs, step: 1 }]) {
    assert.throws(() => execute(plan, state, invalid, reject));
  }
  for (const bad of [true, null, {}, {correct: 1}, {correct: true, text:'frei'}]) {
    assert.throws(() => execute(plan, state, inputs, () => bad));
  }
  const overflow = compile(source.replace('attempts + 1', 'attempts + 1000000'));
  assert.throws(() => execute(overflow, {...state, attempts:1}, inputs, () => ({correct:false})), /Ungültiger Wert/);
});

test('Aktion ist an Rolle, Block, Eingabe und Zustand gebunden', () => {
  const current = { step: 0, attempts: 0, ended: false };
  const args = ['tutor','tutor','CheckAnswer',current,{kind:'number',value:2},{answer:2}];
  assert.ok(mayCheck(...args));
  for (const [i, value] of ['admin','other','Camera',{...current,ended:true},{kind:'hint'},{answer:3}].entries()) {
    assert.equal(mayCheck(...args.with(i, value)), false);
  }
});
