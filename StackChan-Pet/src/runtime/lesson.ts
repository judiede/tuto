import type { Plan } from '../script/plan.ts';
import { addition, checkAnswer } from '../math/addition.ts';
import type { Exercise } from '../math/addition.ts';
import { classify } from '../policy/input.ts';
import type { Event } from '../policy/input.ts';
import { approve, mayCheck } from '../policy/approval.ts';
import { render } from '../policy/templates.ts';
import type { Progress, Reply } from '../policy/templates.ts';
import { execute, initialValues } from './interpreter.ts';

export function createLesson(plan: Plan, a = 8, b = 7, canCheck: () => boolean = () => true) {
  return createExerciseLesson(plan, addition(a, b), canCheck);
}

export function createExerciseLesson(plan: Plan, problem: Exercise, canCheck: () => boolean) {
  let state = initialValues(plan);
  let progress: Progress = { step: 0, attempts: 0, ended: false };
  let lastId = 0;
  let started = false;
  let busy = false;

  if (plan.entry !== 'tutor' || plan.variables.event?.type !== 'string' || !plan.variables.event.linked ||
      plan.variables.answer?.type !== 'number' || !plan.variables.answer.linked ||
      Object.values(plan.variables).filter(v => v.linked).length !== 2 ||
      state.step !== 0 || state.attempts !== 0 || state.response !== 'ask' || state.correct !== false) {
    throw new Error('Script passt nicht zum lokalen Tuto-Profil');
  }

  function processEvent(event: Event): Reply {
    if (progress.ended) return render('closed', progress, problem);
    if (event.kind === 'stop' || event.kind === 'help') {
      progress = { ...progress, ended: true };
      return render(event.kind, progress, problem);
    }
    if (busy) throw new Error('Eingabe wird bereits verarbeitet');
    busy = true;
    try {
      let proof: boolean | undefined;
      const inputs = Object.freeze({ event: event.kind, answer: event.kind === 'number' ? event.value : 0 });
      const draft = execute(plan, state, inputs, (action, args, block) => {
        if (proof !== undefined || !canCheck() || !mayCheck('tutor', block, action, progress, event, args) ||
            event.kind !== 'number') throw new Error('Aktion gesperrt');
        const result = checkAnswer(problem, progress.step, event.value);
        proof = result.correct;
        return result;
      });
      const approved = approve(progress, event, proof, {
        step: draft.step, attempts: draft.attempts, response: draft.response
      });
      const reply = render(approved.id, approved.progress, problem);
      state = draft;
      progress = approved.progress;
      return reply;
    } catch (error) {
      if (event.kind === 'start') throw new Error('Ungültiger Start der Tuto-Lektion', { cause: error });
      return render(progress.ended ? 'closed' : 'redirect', progress, problem);
    } finally {
      busy = false;
    }
  }

  return {
    start(): Reply {
      if (progress.ended) return render('closed', progress, problem);
      if (started) return render('repeat', progress, problem);
      const reply = processEvent({ kind: 'start' });
      started = true;
      return reply;
    },
    // Session-local monotonically increasing IDs. null suppresses duplicate delivery.
    turn(raw: unknown, turnId = lastId + 1): Reply | null {
      if (progress.ended) return render('closed', progress, problem);
      const event = classify(raw);
      if (event.kind === 'stop' || event.kind === 'help') return processEvent(event);
      if (!started) throw new Error('Sitzung noch nicht gestartet');
      if (busy || !Number.isSafeInteger(turnId) || turnId <= lastId) return null;
      lastId = turnId;
      return processEvent(event);
    }
  };
}
export type Lesson = ReturnType<typeof createLesson>;
