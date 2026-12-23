import { readFileSync } from 'node:fs';
import { compile } from '../script/compile.ts';
import { desktop } from './server.ts';

const source = readFileSync(new URL('../../agents/tuto.agent', import.meta.url), 'utf8');
const { server, code } = desktop(compile(source, 'tuto.agent'));
server.listen(0, '127.0.0.1', () => {
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Lokaler Start fehlgeschlagen');
  console.log('Tuto im Browser öffnen: http://127.0.0.1:' + address.port);
  console.log('Elterncode für diesen Teststart: ' + code);
  console.log('Nur auf diesem PC. Mit Strg+C beenden und die Testdaten verwerfen.');
});
