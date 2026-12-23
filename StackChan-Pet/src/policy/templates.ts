import type { Exercise, Problem } from '../math/addition.ts';

export type ReplyId = 'ask' | 'retry' | 'hint' | 'repeat' | 'redirect' | 'next' | 'done' | 'stop' | 'help' | 'closed';
export interface Progress { step: number; attempts: number; ended: boolean }
export type Reply = Readonly<Progress & { id: ReplyId; text: string; gesture: 'nod' | 'still' }>;

function bridge({ a, b, gap, rest, sum }: Problem, step: number) {
  const question = [
    `Wie viel fehlt der ${a} bis zur 10?`,
    `Wir nehmen ${gap} von ${b} weg. Wie viel bleibt übrig?`,
    `Wie viel ist 10 plus ${rest}?`
  ][step];
  const tip = [
    `Zähle von ${a} bis 10 weiter. Wie viele Schritte sind es?`,
    `Stell dir ${b} Punkte vor. Streiche ${gap} davon. Wie viele bleiben?`,
    `Beginne bei 10 und zähle ${rest} Schritte weiter. Wo landest du?`
  ][step];
  return {
    question, tip,
    introduction: `Wir üben ${a} plus ${b}. `,
    success: `Geschafft! ${a} plus ${b} ist ${sum}.`
  };
}

function practice(problem: Exercise, step: number) {
  if (!('items' in problem)) return bridge(problem, step);
  const item = problem.items[step];
  const intro = { introduction: '', success: 'Geschafft! Du hast alle drei Aufgaben gelöst.' };
  if (!item) return { ...intro, question: '', tip: '' };
  if (item.op === 'fill') return { ...intro,
    question: `Wie viel fehlt der ${item.left} bis zur 10?`,
    tip: `Zähle von ${item.left} bis 10 weiter. Zähle die Schritte an deinen Fingern mit.`
  };
  const plus = item.op === '+';
  return { ...intro,
    question: `Wie viel ist ${item.left} ${plus ? 'plus' : 'minus'} ${item.right}?`,
    tip: `Starte bei ${item.left}. Gehe ${item.right} Schritte ${plus ? 'vor' : 'zurück'}. Wo landest du?`
  };
}

export function render(id: ReplyId, state: Progress, problem: Exercise): Reply {
  const { question, tip, introduction, success } = practice(problem, state.step);
  const text = {
    ask: `Ich bin Tuto, dein Rechenroboter. ${introduction}${question}`,
    retry: 'Versuch es noch einmal. ' + question,
    hint: tip,
    repeat: question,
    redirect: 'Wir üben Mathe. Sag eine Zahl, „Tipp“ oder „Stopp“.',
    next: 'Richtig! ' + question,
    done: success,
    stop: 'Wir machen eine Pause.',
    help: 'Hol bitte sofort einen Erwachsenen, dem du vertraust.',
    closed: ''
  }[id];
  if (text === undefined) throw new Error('Unbekannte Vorlage');
  return Object.freeze({ id, text, gesture: id === 'next' || id === 'done' ? 'nod' : 'still', ...state });
}
