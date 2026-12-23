// Test-only preloader installed before the SDK or the CLI is loaded.
import { syncBuiltinESMExports } from 'node:module';
import net from 'node:net';
import tls from 'node:tls';
import http from 'node:http';
import https from 'node:https';
import http2 from 'node:http2';
import dns from 'node:dns';
import dgram from 'node:dgram';

let attempts = 0;
function blocked() {
  attempts++;
  throw new Error('Netzwerkzugriff im Offline-Test');
}

globalThis.fetch = blocked;
globalThis.WebSocket = blocked;
net.connect = net.createConnection = net.Socket.prototype.connect = blocked;
net.Server.prototype.listen = tls.connect = http2.connect = blocked;
http.request = http.get = https.request = https.get = blocked;
dgram.createSocket = blocked;
for (const api of [dns, dns.promises]) {
  for (const key of Object.keys(api)) {
    if (/^(lookup|resolve|reverse)/.test(key)) api[key] = blocked;
  }
}
syncBuiltinESMExports();
process.on('exit', () => {
  console.error('Netzwerkversuche: ' + attempts);
  if (attempts) process.exitCode = 1;
});
