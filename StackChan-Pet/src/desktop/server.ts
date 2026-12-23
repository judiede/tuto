import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { randomBytes, randomInt } from 'node:crypto';
import type { Plan } from '../script/plan.ts';
import { newSession } from './session.ts';
import type { Command } from './session.ts';
import { topics } from '../math/addition.ts';

function asset(type: string, file: string) {
  return { type, data: readFileSync(new URL('./web/' + file, import.meta.url)) };
}
const assets = new Map([
  ['/', asset('text/html', 'index.html')],
  ['/app.js', asset('text/javascript', 'app.js')],
  ['/style.css', asset('text/css', 'style.css')]
]);

export function desktop(plan: Plan) {
  const code = String(randomInt(10_000_000, 100_000_000));
  let token = '';
  let session: ReturnType<typeof newSession> | undefined;
  let expiry: NodeJS.Timeout | undefined;
  function clearSession() {
    clearTimeout(expiry);
    session = undefined;
    token = '';
  }
  let failures = 0;
  let blockedUntil = 0;

  const server = createServer({ requestTimeout: 5000, headersTimeout: 5000 }, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    function send(status: number, body: unknown = {}) {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(body));
    }
    const address = server.address();
    if (!address || typeof address === 'string') return send(503);
    const host = '127.0.0.1:' + address.port;
    if (req.headers.host !== host) return send(403);
    if (req.method === 'GET') {
      const asset = assets.get(req.url ?? '');
      if (!asset) return send(404);
      res.writeHead(200, { 'Content-Type': asset.type + '; charset=utf-8' });
      res.end(asset.data);
      return;
    }
    if (req.method !== 'POST' || req.url !== '/session' || req.headers.origin !== 'http://' + host ||
        req.headers['content-type'] !== 'application/json') return send(403);
    try {
      let text = '';
      for await (const part of req.setEncoding('utf8')) {
        text += part;
        if (text.length > 1024) return send(413);
      }
      const cmd: Command = JSON.parse(text);
      if (!cmd || typeof cmd !== 'object' || Array.isArray(cmd)) return send(400);
      if (cmd.action === 'topics') return send(200, topics);
      const parent = cmd.action === 'start' || cmd.action === 'resume';
      if (parent) {
        if (Date.now() < blockedUntil) return send(429);
        if (cmd.code !== code) {
          if (++failures >= 5) { blockedUntil = Date.now() + 30_000; failures = 0; }
          return send(403);
        }
        failures = 0;
      }
      if (cmd.action === 'start') {
        session = newSession(plan, cmd);
        token = randomBytes(24).toString('hex');
        clearTimeout(expiry);
        expiry = setTimeout(clearSession, session.view().remaining * 1000).unref();
        return send(200, { token, state: session.view() });
      }
      if (!session || req.headers.authorization !== 'Bearer ' + token) return send(401);
      if (cmd.action === 'answer' && (typeof cmd.value !== 'string' ||
          !/^(?:[0-9]|1[0-9]|20|Tipp|Wiederholen)$/.test(cmd.value))) return send(400);
      const state = session.apply(cmd, parent);
      if (state.phase === 'stopped' || state.phase === 'expired') clearSession();
      return send(200, { state });
    } catch {
      return send(400);
    }
  });
  server.once('close', clearSession);
  return { server, code };
}
