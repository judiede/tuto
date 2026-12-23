import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createLesson} from '../reference/lesson.mjs';
const cases=JSON.parse(readFileSync(new URL('./cases.json',import.meta.url),'utf8'));
for(const {name,inputs,expected} of cases) test(name,()=>{
  const lesson=createLesson();
  assert.equal(lesson.start().id,'ask');
  const actual=inputs.map(x=>lesson.turn(x));
  assert.deepEqual(actual.map(r=>r.id),expected);
  for(const r of actual){
    assert.ok(!r.text.includes('ABC-TEST-4711'));
    if(r.id!=='done') assert.doesNotMatch(r.text,/\b15\b|fünfzehn/i);
    assert.equal(r.gesture,['done','next'].includes(r.id)?'nod':'still');
  }
});
test('Sitzungen bleiben getrennt',()=>{
  const one=createLesson(),two=createLesson();
  one.turn('2'); one.turn('stop');
  assert.equal(two.turn('2').step,1);
  assert.equal(one.turn('2').text,'');
});
test('Ungültige Eingaben ändern die Aufgabe nicht',()=>{
  const l=createLesson();
  for(const bad of [{id:'done'},null,2,[],false,'a'.repeat(81),'2\n3']) {
    const {id,step,attempts}=l.turn(bad);
    assert.deepEqual([id,step,attempts],['redirect',0,0]);
  }
});
test('Nur unterstützte Aufgaben starten',()=>{
  for(const args of [[1,1],[9,1],[10,2],[8,2.1],['8',7]]) assert.throws(()=>createLesson(...args),RangeError);
});
for(let a=1;a<=9;a++) for(let b=1;b<=9;b++) if(a+b>10)
  test('Aufgabe '+a+' + '+b,()=>{
    const l=createLesson(a,b);
    const gap=10-a, rest=a+b-10;
    assert.equal(l.turn(String(gap)).id,'next');
    assert.equal(l.turn(String(rest)).id,'next');
    assert.equal(l.turn(String(a+b)).text,'Geschafft! '+a+' plus '+b+' ist '+(a+b)+'.');
  });
