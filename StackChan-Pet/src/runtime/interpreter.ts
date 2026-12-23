import { checked } from '../script/plan.ts';
import type { Expr, Instruction, Plan, Scalar, Values } from '../script/plan.ts';

export const limits = Object.freeze({ statements: 64, transitions: 8, calls: 4 });
export type Dispatch = (action: string, args: Values, block: string) => unknown;

export function initialValues(plan: Plan): Values {
  return Object.freeze(Object.fromEntries(Object.entries(plan.variables)
    .flatMap(([key, v]) => v.linked ? [] : [[key, v.initial]])));
}

function evaluate(expr: Expr, values: Values): Scalar {
  switch (expr.op) {
    case 'literal': return expr.value;
    case 'read': return checked(values[expr.name], expr.type);
    case 'add': {
      const left = evaluate(expr.left, values);
      const right = evaluate(expr.right, values);
      if (typeof left === 'number' && typeof right === 'number') return checked(left + right, 'number');
      throw new Error('Zahlen erwartet');
    }
    case 'compare': {
      const x = evaluate(expr.left, values);
      const y = evaluate(expr.right, values);
      switch (expr.operator) {
        case '==': return x === y;
        case '!=': return x !== y;
        case '<': return x < y;
        case '<=': return x <= y;
        case '>': return x > y;
        case '>=': return x >= y;
        default: throw new Error('Unbekannter Vergleich');
      }
    }
  }
}

// Each turn starts at the entry point. Mutable values persist, linked values never do.
export function execute(plan: Plan, state: Values, inputs: Values, dispatch: Dispatch): Values {
  const draft: Record<string, Scalar> = Object.create(null);
  for (const [name, variable] of Object.entries(plan.variables)) {
    const source = variable.linked ? inputs : state;
    if (!Object.hasOwn(source, name)) throw new Error('Wert fehlt');
    draft[name] = checked(source[name], variable.type);
  }
  for (const key of Object.keys(inputs)) {
    if (!plan.variables[key]?.linked) throw new Error('Unerwartete Eingabe');
  }
  const budget = { ...limits };
  function spend(key: keyof typeof limits) {
    if (--budget[key] < 0) throw new Error('Budget überschritten: ' + key);
  }
  function assign(name: string, value: unknown) {
    const variable = plan.variables[name];
    if (!variable || variable.linked) throw new Error('Schreibzugriff verweigert');
    draft[name] = checked(value, variable.type);
  }
  function run(code: readonly Instruction[], block: string): string | undefined {
    for (const s of code) {
      spend('statements');
      switch (s.op) {
        case 'set': assign(s.name, evaluate(s.value, draft)); break;
        case 'if': {
          const branch = evaluate(s.condition, draft) ? s.yes : s.no;
          const jump = run(branch, block);
          if (jump !== undefined) return jump;
          break;
        }
        case 'transition':
          spend('transitions');
          return s.target;
        case 'run': {
          spend('calls');
          spend('statements'); // with
          const args = Object.freeze({ answer: checked(evaluate(s.answer, draft), 'number') });
          const output = dispatch(s.action, args, block);
          if (!output || typeof output !== 'object' || Reflect.ownKeys(output).length !== 1 ||
              !Object.hasOwn(output, 'correct') || !('correct' in output)) throw new Error('Falsches Aktionsschema');
          spend('statements'); // set ... = @outputs.correct
          assign(s.result, checked(output.correct, 'boolean'));
          break;
        }
        default: throw new Error('Unbekannte Anweisung');
      }
    }
    return undefined;
  }

  let name: string | undefined = plan.entry;
  while (name !== undefined) {
    const code: readonly Instruction[] | undefined = plan.blocks[name];
    if (!code) throw new Error('Unbekanntes Ziel');
    name = run(code, name);
  }
  for (const key of Object.keys(inputs)) delete draft[key];
  return Object.freeze(draft);
}
