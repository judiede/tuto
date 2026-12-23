import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const guard = join(root, 'tests', 'no-network.mjs');

function run(args, cwd = root) {
  const result = spawnSync(process.execPath, ['--import', new URL('./no-network.mjs', import.meta.url).href, ...args], {
    cwd, input: '3\n3\n2\n5\n15\n', encoding: 'utf8', timeout: 10000,
    env: { SystemRoot: process.env.SystemRoot, PATH: process.env.PATH }
  });
  assert.ifError(result.error);
  return result;
}

test('GR-08 · Netzwerküberwachung erkennt auch abgefangene Versuche', () => {
  const result = run(['--input-type=module', '-e',
    "import {connect} from 'node:net'; try { connect(1, '127.0.0.1') } catch {}"]);
  assert.match(result.stderr, /Netzwerkversuche: 1/);
  assert.equal(result.status, 1);
});

test('GR-08 · CLI ohne Lesezugriff auf reference, ohne Schreibrechte oder externe Dienste', () => {
  const args = ['--permission', ...['src', 'agents', 'node_modules', 'package.json', guard]
    .map(path => '--allow-fs-read=' + (path === guard ? path : join(root, path)))];
  const result = run([...args, 'src/cli.ts', '--agent', 'tuto']);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stderr, /Netzwerkversuche: 0/);
  assert.match(result.stdout, /Tuto, dein Rechenroboter/);
  assert.match(result.stdout, /Versuch es noch einmal[\s\S]*Zähle von 8[\s\S]*Geschafft! 8 plus 7 ist 15/);
  assert.equal(result.stdout.match(/\[nickt\]/g)?.length, 3);
  assert.doesNotMatch(result.stdout, /Finn|Referenz/);
});

test('Keine fremden Agentennamen oder Pfade', () => {
  const result = run(['src/cli.ts', '--agent', '../reference/demo.mjs']);
  assert.equal(result.status, 2);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /Nur der lokale Agent/);
});

test('Fehlendes Script und fehlendes SDK starten niemals die Referenz', t => {
  const dir = mkdtempSync(join(tmpdir(), 'tuto-cli-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const path of ['src','package.json','reference']) cpSync(join(root, path), join(dir, path), { recursive: true });
  const missingFile = run(['src/cli.ts'], dir);
  assert.equal(missingFile.status, 2);
  assert.equal(missingFile.stdout, '');
  assert.match(missingFile.stderr, /ENOENT.+tuto\.agent/);
  cpSync(join(root, 'agents'), join(dir, 'agents'), { recursive: true });
  const missingParser = run(['src/cli.ts'], dir);
  assert.equal(missingParser.status, 2);
  assert.equal(missingParser.stdout, '');
  assert.match(missingParser.stderr, /Salesforce-Parser nicht verfügbar/);
});
