import type { Diagnostic, Position } from '@sf-agentscript/agentforce';
export type { BlockChild } from '@sf-agentscript/agentforce';

export const sdk = await import('@sf-agentscript/agentforce').catch(() => {
  throw new Error('Salesforce-Parser nicht verfügbar. Bitte npm.cmd ci ausführen.');
});

export function location(file: string, start?: Position) {
  return file + ':' + ((start?.line ?? 0) + 1) + ':' + ((start?.character ?? 0) + 1);
}

export function nodeLocation(file: string, node: unknown) {
  type Range = { start: Position };
  const n = node as { __cst?: { range: Range }; __keyRange?: Range };
  return location(file, n?.__keyRange?.start ?? n?.__cst?.range.start);
}

export function diagnostic(file: string, error: Diagnostic) {
  return location(file, error.range.start) + ' ' + (error.code ?? 'parser') + ' ' + error.message;
}

export function parseScript(source: string) {
  if (typeof sdk.parse !== 'function') throw new Error('Salesforce-Parser ohne parse()');
  if (Buffer.byteLength(source) > 65536) throw new Error('Script größer als 64 KiB');
  const doc = sdk.parse(source);
  if (typeof doc.hasErrors !== 'boolean' || !doc.ast || !Array.isArray(doc.diagnostics)) {
    throw new Error('Inkompatible Salesforce-Parser-API');
  }
  return doc;
}
