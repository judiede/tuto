import { exercise, topics } from '../math/addition.ts';
import type { Topic } from '../math/addition.ts';
import { createExerciseLesson } from '../runtime/lesson.ts';
import type { Lesson } from '../runtime/lesson.ts';
import type { Plan } from '../script/plan.ts';
import type { Reply } from '../policy/templates.ts';

export const stickers = ['Fuchs', 'Rakete', 'Dino', 'Pinguin', 'Planet', 'Roboter'] as const;
type Phase = 'active' | 'paused' | 'finished' | 'stopped' | 'expired';
export type Command = Record<string, unknown>;

export function newSession(plan: Plan, settings: Command, clock = Date.now) {
  const { topic, minutes, rewards } = settings;
  if (typeof topic !== 'string' || !Object.hasOwn(topics, topic) ||
      typeof minutes !== 'number' || ![5, 10, 15].includes(minutes) || typeof rewards !== 'boolean') {
    throw new Error('Ungültige Einstellungen');
  }
  const subject = topic as Topic;
  const deadline = clock() + minutes * 60_000;
  let revision = 0;
  let round = 0;
  let stars = 0;
  let coins = 0;
  const album = new Set<string>();
  let phase: Phase = 'active';
  let lesson: Lesson;
  let reply: Reply;
  let question: string;

  function begin() {
    lesson = createExerciseLesson(plan, exercise(subject, round), () => phase === 'active' && clock() < deadline);
    reply = lesson.start();
    question = reply.text;
    phase = 'active';
  }
  begin();

  function end(reason: 'expired' | 'stopped') {
    lesson.turn('Stopp');
    phase = reason;
    stars = coins = 0;
    album.clear();
    revision++;
  }

  function view() {
    const remaining = Math.max(0, Math.ceil((deadline - clock()) / 1000));
    if (!remaining && phase !== 'expired' && phase !== 'stopped') end('expired');
    const visible = phase === 'active' || phase === 'finished';
    return {
      revision, phase, remaining, topic: topics[subject], round: round + 1,
      question: visible ? question : '',
      reply: visible ? reply : null,
      rewards: rewards && visible ? { stars, coins, album: [...album], stickers } : null
    };
  }

  function apply(command: Command, parent: boolean) {
    const current = view();
    if (current.phase === 'expired' || current.phase === 'stopped') return current;
    // Stopping takes precedence over stale browser requests. Other actions
    // require the last observed revision to prevent double scoring or spending.
    if (command.action === 'stop') {
      end('stopped');
      return view();
    }
    if (command.revision !== revision) return current;
    switch (command.action) {
      case 'pause':
        if (phase !== 'active') return current;
        phase = 'paused';
        break;
      case 'resume':
        if (!parent || phase !== 'paused') return current;
        phase = 'active';
        break;
      case 'next':
        if (phase !== 'finished') return current;
        round++;
        begin();
        break;
      case 'redeem': {
        const name = stickers.find(s => s === command.sticker);
        if (!rewards || phase !== 'finished' || !name || album.has(name) || coins < 1) return current;
        coins--;
        album.add(name);
        break;
      }
      case 'answer': {
        if (phase !== 'active') return current;
        const result = lesson.turn(command.value);
        if (!result) return current;
        if (result.id === 'stop' || result.id === 'help') {
          end('stopped');
          return view();
        }
        reply = result;
        if (reply.id === 'next' || reply.id === 'done') {
          question = reply.id === 'next' ? lesson.start().text : reply.text;
          if (rewards) stars++;
          if (reply.id === 'done') {
            phase = 'finished';
            if (rewards) coins++;
          }
        }
        break;
      }
      default: return current;
    }
    revision++;
    return view();
  }
  return { view, apply };
}
