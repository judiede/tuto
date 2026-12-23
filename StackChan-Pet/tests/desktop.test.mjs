import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { once } from 'node:events';
import { compile } from '../src/script/compile.ts';
import { exercise, checkAnswer } from '../src/math/addition.ts';
import { newSession } from '../src/desktop/session.ts';
import { desktop } from '../src/desktop/server.ts';

const plan = compile(readFileSync(new URL('../agents/tuto.agent', import.meta.url), 'utf8'));
const settings = { topic: 'bridge', minutes: 5, rewards: true };
function send(session, action, values = {}, parent = false) {
  return session.apply({ action, revision: session.view().revision, ...values }, parent);
}
function answer(session, value) {
  return send(session, 'answer', { value });
}

for (const [topic, steps] of [['fill', ['1','2','3']], ['bridge', ['2','5','15']], ['mix', ['4','18','15']]]) {
  test('Klasse 1 · ' + topic + ' mit kostenlosen Tipps und Belohnungen', () => {
    const session = newSession(plan, { ...settings, topic });
    for (const [i, value] of steps.entries()) {
      const wrong = answer(session, '0');
      assert.equal(wrong.reply.id, 'retry');
      assert.equal(wrong.rewards.stars, i);
      assert.equal(answer(session, 'Tipp').reply.id, 'hint');
      const repeat = answer(session, 'Wiederholen');
      assert.equal(repeat.reply.id, 'repeat');
      assert.equal(repeat.rewards.stars, i);
      const reply = answer(session, value);
      assert.equal(reply.rewards.stars, i + 1);
      assert.equal(reply.rewards.coins, i === 2 ? 1 : 0);
      assert.equal(reply.reply.id, i === 2 ? 'done' : 'next');
    }
    const done = session.view();
    assert.equal(done.phase, 'finished');
    assert.deepEqual(answer(session, '15'), done);
    const next = send(session, 'next');
    assert.equal(next.round, 2);
    assert.equal(next.rewards.coins, 1);
    assert.equal(next.reply.step, 0);
    assert.equal(send(session, 'redeem', { sticker: 'Fuchs' }).rewards.coins, 1);
  });
}

test('Aufgaben bleiben im Zahlenraum und alle 36 Übergänge kommen vor', () => {
  const seen = new Set();
  for (let round = 0; round < 72; round++) {
    for (const topic of ['fill','bridge','mix']) {
      const task = exercise(topic, round);
      if (topic === 'bridge') seen.add(task.a + '+' + task.b);
      for (let step = 0; step < 3; step++) {
        const accepted = Array.from({length:21},(_,i) => i).filter(n => checkAnswer(task,step,n).correct);
        assert.equal(accepted.length, 1);
      }
    }
  }
  assert.equal(seen.size, 36);
});

test('Überholte Antworten, erfundene Prämien und doppelte Käufe werden ignoriert', () => {
  const session = newSession(plan, settings);
  const old = session.view().revision;
  answer(session, '2');
  assert.equal(send(session, 'answer', { revision: old, value:'5' }).reply.step, 1);
  answer(session, '5');
  const done = answer(session, '15');
  assert.deepEqual(send(session, 'redeem', { sticker: 'unlock' }), done);
  const redeem = { action:'redeem', sticker: 'Fuchs', revision: done.revision };
  const earned = session.apply(redeem, false);
  assert.deepEqual(earned.rewards.album, ['Fuchs']);
  assert.equal(earned.rewards.coins, 0);
  assert.deepEqual(session.apply(redeem, false), earned);
  assert.deepEqual(send(session, 'redeem', { sticker: 'Rakete' }), earned);
  send(session, 'next');
  for (const n of ['1','1','11']) answer(session, n);
  assert.equal(send(session, 'redeem', { sticker: 'Fuchs' }).rewards.coins, 1);
  assert.equal(send(session, 'redeem', { sticker: 'Dino' }).rewards.coins, 0);
});

test('Belohnungen sind optional und die Freigabe ist begrenzt', () => {
  for (const invalid of [{topic:'camera'}, {minutes:999}, {rewards:'true'}, {topic:'constructor'}]) {
    assert.throws(() => newSession(plan, { ...settings, ...invalid }));
  }
  const session = newSession(plan, { ...settings, rewards:false });
  for (const n of ['2','5','15']) assert.equal(answer(session, n).rewards, null);
  const done = session.view();
  assert.deepEqual(send(session, 'redeem', { sticker:'Dino' }), done);
});

test('Pause, Schutz vor unberechtigter Fortsetzung, Ablauf und sofortiger Abbruch', () => {
  let now = 1000;
  const session = newSession(plan, settings, () => now);
  answer(session, '2');
  const paused = send(session, 'pause');
  assert.equal(paused.reply, null);
  assert.deepEqual(answer(session, '5'), paused);
  assert.deepEqual(send(session,'resume'), paused);
  assert.equal(send(session,'resume',{},true).reply.step, 1);
  now += 300000;
  assert.equal(answer(session,'5').phase, 'expired');
  assert.equal(session.view().rewards, null);
  const second = newSession(plan, settings);
  answer(second, '2');
  assert.equal(send(second, 'stop', { revision:0 }).phase, 'stopped');
  assert.equal(answer(second, '5').reply, null);
});

test('Lokale Desktop-API prüft Origin, Elterncode und Freigabe je Sitzung', async t => {
  const {server, code} = desktop(plan);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  assert.equal(server.address().address, '127.0.0.1');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const page = await fetch(origin);
  assert.match(page.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.ok(!(await page.text()).includes(code));
  assert.equal((await fetch(origin + '/agents/tuto.agent')).status, 404);
  const post = (body, token = '', from = origin) => fetch(origin + '/session', {
    method:'POST', headers:{ 'Content-Type':'application/json', Origin:from, Authorization:'Bearer ' + token },
    body:JSON.stringify(body)
  });
  const start = {action:'start', code, ...settings};
  assert.equal((await post(start, '', 'http://example.invalid')).status, 403);
  assert.equal((await post({...start,code:'bad'})).status,403);
  const first = await (await post(start)).json();
  assert.equal(first.state.phase,'active');
  assert.equal((await post({ action:'answer', value:'2', revision:0 })).status,401);
  assert.equal((await post({ action:'answer', value:'Text' }, first.token)).status,400);
  const r = await (await post({action:'answer',value:'2',revision:0},first.token)).json();
  assert.equal(r.state.rewards.stars,1);
  assert.equal((await post({action:'resume'},first.token)).status,403);
  const second = await (await post(start)).json();
  assert.notEqual(first.token, second.token);
  assert.equal((await post({action:'next'}, first.token)).status,401);
  await post({action:'stop'},second.token);
  assert.equal((await post({action:'answer', value:'2'},second.token)).status,401);
  for (let i=0;i<5;i++) assert.equal((await post({...start, code:'bad'})).status,403);
  assert.equal((await post(start)).status,429);
});
