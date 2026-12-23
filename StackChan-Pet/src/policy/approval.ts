import type { Event } from './input.ts';
import type { Progress, ReplyId } from './templates.ts';
import type { Values } from '../script/plan.ts';

export interface Candidate { response: unknown; step: unknown; attempts: unknown }

// The only proof accepted here comes from the current host call, never a script variable.
export function approve(previous: Progress, event: Event, proof: boolean | undefined, candidate: Candidate) {
  const { step, attempts, response } = candidate;
  if (Reflect.ownKeys(candidate).length !== 3 ||
      !['response', 'step', 'attempts'].every(k => Object.hasOwn(candidate, k))) {
    throw new Error('Unerlaubte Ausgabefelder');
  }
  let expectedStep = previous.step;
  let expectedAttempts = previous.attempts;
  let allowed: ReplyId[];
  switch (event.kind) {
    case 'start': allowed = ['ask']; break;
    case 'hint': case 'repeat': case 'redirect': allowed = [event.kind]; break;
    case 'number':
      if (typeof proof !== 'boolean') throw new Error('Rechenbestätigung fehlt');
      if (proof) {
        expectedStep++;
        expectedAttempts = 0;
        allowed = [expectedStep === 3 ? 'done' : 'next'];
      } else {
        expectedAttempts = Math.min(2, expectedAttempts + 1);
        // Earlier hints are allowed. The script chooses the threshold.
        allowed = expectedAttempts === 1 ? ['retry', 'hint'] : ['hint'];
      }
      break;
    default: throw new Error('Abbruch ist Sache des Hosts');
  }
  const id = allowed.find(item => item === response);
  if (!id || previous.ended || step !== expectedStep || attempts !== expectedAttempts) {
    throw new Error('Unzulässige Antwort oder Zustandsänderung');
  }
  return { id, progress: { step, attempts, ended: step === 3 } };
}

export function mayCheck(role: string, block: string, action: string, state: Progress, event: Event, args: Values) {
  return role === 'tutor' && block === 'tutor' && action === 'CheckAnswer' &&
    !state.ended && Number.isInteger(state.step) && state.step >= 0 && state.step < 3 && event.kind === 'number' &&
    Reflect.ownKeys(args).length === 1 && Object.hasOwn(args, 'answer') && args.answer === event.value;
}
