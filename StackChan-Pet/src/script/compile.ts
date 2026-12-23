import { sdk as S, diagnostic, nodeLocation, parseScript } from './sdk.ts';
import type { BlockChild } from './sdk.ts';
import { checked, freeze } from './plan.ts';
import type { Expr, Instruction, Kind, Plan, Variable } from './plan.ts';

type Fields = Map<string, unknown>;
type Block = { __children: readonly BlockChild[] };

// No SDK nodes survive compilation. Walk ordered children, including unknown and
// duplicate entries, rather than picking just the fields the lesson needs.
export function compile(source: string, file = 'script.agent'): Plan {
  const doc = parseScript(source);
  if (doc.hasErrors) throw new Error(doc.errors.map(e => diagnostic(file, e)).join('\n'));
  const variables: Record<string, Variable> = Object.create(null);
  const blocks: Record<string, Instruction[]> = Object.create(null);
  const agents = new Map<string, unknown>();
  let entry = '';

  function fail(node: unknown, reason: string): never {
    throw new Error(nodeLocation(file, node) + ' ' + reason);
  }

  function children(node: unknown) {
    if (!Array.isArray((node as Block)?.__children)) fail(node, 'Block erwartet');
    return (node as Block).__children;
  }

  function fields(node: unknown, allowed: string[], map = false): Fields {
    const result: Fields = new Map();
    for (const child of children(node)) {
      if (child.__type !== 'field' && child.__type !== 'map_entry') fail(child, 'Unbekannter Eintrag');
      if (map !== (child.__type === 'map_entry')) fail(child, 'Falsche Blockform');
      const key = child.__type === 'field' ? child.key : child.name;
      if ((!map && !allowed.includes(key)) || result.has(key)) fail(child, 'Unzulässiges oder doppeltes Feld ' + key);
      if (key === 'description' && !map && !(child.value instanceof S.StringLiteral)) {
        fail(child, 'Statische Beschreibung erwartet');
      }
      result.set(key, child.value);
    }
    return result;
  }

  function member(n: unknown, namespace: string): string {
    if (!(n instanceof S.MemberExpression && n.object instanceof S.AtIdentifier && n.object.name === namespace)) {
      fail(n, 'Referenz auf @' + namespace + ' erwartet');
    }
    return n.property;
  }

  function kind(node: unknown): Kind {
    if (node instanceof S.Identifier && (node.name === 'string' || node.name === 'number' || node.name === 'boolean')) {
      return node.name;
    }
    return fail(node, 'Nicht unterstützter Typ');
  }

  function expression(n: unknown, depth = 0): Expr {
    if (depth > 16) fail(n, 'Ausdruck zu tief');
    if (n instanceof S.BooleanLiteral || n instanceof S.NumberLiteral || n instanceof S.StringLiteral) {
      const type = typeof n.value as Kind;
      try { return { op: 'literal', type, value: checked(n.value, type) }; }
      catch { return fail(n, 'Ungültiges Literal'); }
    }
    if (n instanceof S.MemberExpression) {
      const name = member(n, 'variables');
      const variable = variables[name];
      if (!variable) fail(n, 'Unbekannte Variable ' + name);
      return { op: 'read', name, type: variable.type };
    }
    if (n instanceof S.BinaryExpression || n instanceof S.ComparisonExpression) {
      const left = expression(n.left, depth + 1);
      const right = expression(n.right, depth + 1);
      const operator = n.operator;
      if (left.type !== right.type) fail(n, 'Unterschiedliche Typen');
      if (operator === '+' && left.type === 'number') return { op: 'add', type: 'number', left, right };
      if (['==', '!='].includes(operator) || (left.type === 'number' && ['<', '<=', '>', '>='].includes(operator))) {
        return { op: 'compare', type: 'boolean', operator, left, right };
      }
    }
    return fail(n, 'Ausdruck nicht unterstützt');
  }

  function declarations(node: unknown) {
    for (const [name, decl] of fields(node, [], true)) {
      if (!(decl instanceof S.VariableDeclarationNode)) fail(decl, 'Variable erwartet');
      const type = kind(decl.type);
      const props = decl.properties ? fields(decl.properties, ['description', 'source']) : new Map<string, unknown>();
      if (decl.modifier?.name === 'linked') {
        if (decl.defaultValue || member(props.get('source'), 'MessagingSession') !== name) {
          fail(decl, 'Ungültige lokale Quelle');
        }
        variables[name] = { linked: true, type };
      } else {
        if (decl.modifier?.name !== 'mutable' || props.has('source') || !decl.defaultValue) {
          fail(decl, 'mutable mit Initialwert erwartet');
        }
        const initial = expression(decl.defaultValue);
        if (initial.op !== 'literal' || initial.type !== type) fail(decl, 'Falscher Initialwert');
        variables[name] = { linked: false, type, initial: initial.value };
      }
    }
  }

  function action(node: unknown) {
    const actions = fields(node, [], true);
    if (actions.size !== 1 || !actions.has('CheckAnswer')) fail(node, 'Aktion nicht freigegeben');
    const def = fields(actions.get('CheckAnswer'), ['description', 'inputs', 'outputs', 'target']);
    const target = def.get('target');
    if (!(target instanceof S.StringLiteral) || target.value !== 'flow://CheckAnswer') {
      fail(node, 'Unzulässiges Aktionsziel');
    }
    for (const [key, name, type] of [['inputs','answer','number'], ['outputs','correct','boolean']] as const) {
      const params = fields(def.get(key), [], true);
      const p = params.get(name);
      if (params.size !== 1 || !(p instanceof S.ParameterDeclarationNode) || kind(p.type) !== type || p.defaultValue) {
        fail(node, 'Falsches Aktionsschema');
      }
      const props = fields(p.properties, key === 'inputs' ? ['description', 'is_required'] : ['description']);
      const required = props.get('is_required');
      if (key === 'inputs' && (!(required instanceof S.BooleanValue) || !required.value)) fail(p, 'Pflichteingabe erwartet');
    }
  }

  function destination(n: unknown, type: Kind) {
    const name = member(n, 'variables');
    const target = variables[name];
    if (!target || target.linked || target.type !== type) fail(n, 'Ungültiger Schreibzugriff oder Typ bei ' + name);
    return name;
  }

  function instruction(n: unknown, bound: boolean): Instruction {
    if (n instanceof S.SetClause) {
      const value = expression(n.value);
      return { op: 'set', name: destination(n.target, value.type), value };
    }
    if (n instanceof S.IfStatement) {
      const condition = expression(n.condition);
      if (condition.type !== 'boolean') fail(n, 'Bedingung muss boolean sein');
      return { op: 'if', condition, yes: n.body.map(s => instruction(s, bound)), no: n.orelse.map(s => instruction(s, bound)) };
    }
    if (n instanceof S.TransitionStatement) {
      const [to] = n.clauses;
      if (n.clauses.length !== 1 || !(to instanceof S.ToClause)) fail(n, 'Ein Übergangsziel erwartet');
      const target = member(to.target, 'subagent');
      if (!agents.has(target)) fail(n, 'Unbekanntes Ziel ' + target);
      return { op: 'transition', target };
    }
    if (n instanceof S.RunStatement) {
      const [input, output] = n.body;
      if (!bound || member(n.target, 'actions') !== 'CheckAnswer' || n.body.length !== 2 ||
          !(input instanceof S.WithClause) || input.param !== 'answer' ||
          !(output instanceof S.SetClause) || member(output.value, 'outputs') !== 'correct') {
        fail(n, 'Unbekannte Aktion oder ungültiger Aufruf');
      }
      const answer = expression(input.value);
      if (answer.type !== 'number') fail(input, 'Zahl erwartet');
      return { op: 'run', action: 'CheckAnswer', answer, result: destination(output.target, 'boolean') };
    }
    return fail(n, 'Anweisung nicht unterstützt');
  }

  const seen = new Set<string>();
  for (const child of children(doc.ast)) {
    if (child.__type !== 'field') fail(child, 'Unbekannter Block');
    const { key, entryName: name, value } = child;
    if (key === 'start_agent' || key === 'subagent') {
      if (!name || agents.has(name) || (key === 'start_agent' && entry)) fail(child, 'Mehrdeutiger Agent');
      agents.set(name, value);
      if (key === 'start_agent') entry = name;
      continue;
    }
    if (seen.has(key)) fail(child, 'Doppelter Block');
    seen.add(key);
    if (key === 'variables') declarations(value);
    else if (key === 'system' || key === 'config') {
      const field = key === 'system' ? 'instructions' : 'agent_name';
      if (!(fields(value, [field]).get(field) instanceof S.StringLiteral)) fail(child, 'Statische Metadaten erwartet');
    } else fail(child, 'Block nicht unterstützt: ' + key);
  }
  if (!entry) fail(doc.ast, 'start_agent fehlt');
  for (const [name, node] of agents) {
    const block = fields(node, ['description', 'actions', 'before_reasoning', 'reasoning']);
    if (block.has('actions')) action(block.get('actions'));
    if (block.has('reasoning')) {
      const prompt = fields(block.get('reasoning'), ['instructions']).get('instructions');
      if (!(prompt instanceof S.ProcedureValue) || !prompt.statements.every(s =>
        s instanceof S.Template && s.parts.every(p => p instanceof S.TemplateText))) {
        fail(prompt, 'Nur statische Promptzeilen erlaubt');
      }
    }
    const before = block.get('before_reasoning');
    if (before !== undefined && !(before instanceof S.ProcedureValue)) fail(node, 'Prozedur erwartet');
    blocks[name] = before?.statements.map(s => instruction(s, block.has('actions'))) ?? [];
  }
  return freeze({ entry, variables, blocks });
}
