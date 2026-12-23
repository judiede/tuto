import type { Lesson } from './lesson.ts';
import type { Reply } from '../policy/templates.ts';

type Sink = (reply: Reply, signal: AbortSignal) => Promise<void>;

// Optional cooperative adapter for delayed output. There is no audio driver in M2.
// A sink must clear its buffer on abort and recheck signal.aborted before playback.
export function createDelivery(lesson: Lesson, sink: Sink, timeoutMs = 2000) {
  let active: AbortController | undefined;
  let closed = false;

  function cancel() {
    active?.abort();
    active = undefined;
  }

  async function deliver(reply: Reply | null) {
    if (!reply || closed || reply.id === 'closed') return;
    cancel();
    if (reply.ended) closed = true;
    const controller = new AbortController();
    active = controller;
    const signal = controller.signal;
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const aborted = new Promise<void>(resolve => signal.addEventListener('abort', () => resolve(), { once: true }));
      await Promise.race([sink(reply, signal), aborted]);
    } finally {
      clearTimeout(timer);
      controller.abort();
      if (active === controller) active = undefined;
    }
  }

  return {
    start: () => deliver(lesson.start()),
    turn: (raw: unknown, id?: number) => deliver(lesson.turn(raw, id)),
    disconnect() {
      closed = true;
      cancel();
      lesson.turn('stop');
    }
  };
}
