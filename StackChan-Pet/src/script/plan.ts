export type Scalar = string | boolean | number;
export type Kind = 'string' | 'boolean' | 'number';
export type Values = Readonly<Record<string, Scalar>>;
export type Variable = { type: Kind } & (
  | { linked: true }
  | { linked: false; initial: Scalar }
);
export type Expr = { type: Kind } & (
  | { op: 'literal'; value: Scalar }
  | { op: 'read'; name: string }
  | { op: 'compare'; operator: string; left: Expr; right: Expr }
  | { op: 'add'; left: Expr; right: Expr }
);
export type Instruction =
  | { op: 'set'; name: string; value: Expr }
  | { op: 'if'; condition: Expr; yes: readonly Instruction[]; no: readonly Instruction[] }
  | { op: 'transition'; target: string }
  | { op: 'run'; action: 'CheckAnswer'; answer: Expr; result: string };

export interface Plan {
  readonly entry: string;
  readonly variables: Readonly<Record<string, Variable>>;
  readonly blocks: Readonly<Record<string, readonly Instruction[]>>;
}

export function checked(value: unknown, type: Kind): Scalar {
  if (typeof value !== type ||
      (typeof value === 'number' && (!Number.isSafeInteger(value) || Math.abs(value) > 1_000_000))) {
    throw new Error('Ungültiger Wert für ' + type);
  }
  return value as Scalar;
}

export function freeze<T>(value: T): T {
  if (value && typeof value === 'object') {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
}
