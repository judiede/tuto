import {createInterface} from 'node:readline';
import {createLesson} from './lesson.mjs';
const lesson=createLesson();
const rl=createInterface({input:process.stdin,crlfDelay:Infinity});
console.log('Textdemo | Referenz ohne Agent Script, KI oder Gerät | Tipp · Wiederholen · Stopp');
const say=reply=>console.log((reply.gesture==='nod' ? '[nickt] ' : '')+'Finn: '+reply.text);
say(lesson.start());
for await (const line of rl) {
  const reply=lesson.turn(line);
  say(reply);
  if(reply.ended) break;
}
