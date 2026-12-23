const el = id => document.getElementById(id);
let token = '';
let state;
let pending = false;
let deadline = 0;
const icons = { Fuchs: '🦊', Rakete: '🚀', Dino: '🦕', Pinguin: '🐧', Planet: '🪐', Roboter: '🤖' };

function explain(message = '') {
  el('error').textContent = message;
  el('error').hidden = !message;
}
function reset(message) {
  token = '';
  state = undefined;
  el('setup').hidden = false;
  el('practice').hidden = true;
  for (const id of ['question', 'feedback', 'balance', 'album', 'shop']) el(id).replaceChildren();
  explain(message);
}
function tick() {
  if (!state) return;
  const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  el('time').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') + ' übrig';
  if (!seconds && !pending) reset('Die Übungszeit ist vorbei.');
}
function draw() {
  if (state.phase === 'stopped' || state.phase === 'expired') {
    reset(state.phase === 'expired' ? 'Die Übungszeit ist vorbei.' : 'Sitzung beendet.');
    return;
  }
  deadline = Date.now() + state.remaining * 1000;
  const { phase, reply, rewards } = state;
  el('setup').hidden = true;
  el('practice').hidden = false;
  el('topicName').textContent = state.topic;
  el('position').textContent = 'Runde ' + state.round + (reply ? ' · ' + reply.step + ' von 3 geschafft' : '');
  el('controls').hidden = phase !== 'active';
  el('resume').hidden = phase !== 'paused';
  el('next').hidden = phase !== 'finished';
  el('question').textContent = phase === 'paused' ? 'Pause. Die Zeit läuft weiter.' : state.question;
  el('feedback').textContent = ({
    next: 'Richtig!',
    retry: 'Versuch es noch einmal.',
    hint: reply?.text,
    redirect: reply?.text,
    repeat: 'Hier ist die Frage noch einmal.'
  })[reply?.id] ?? '';
  el('shop').replaceChildren();
  el('prizes').hidden = !rewards;
  if (rewards) {
    el('balance').textContent = '★ Sterne ' + rewards.stars + ' · Münzen ' + rewards.coins;
    el('album').textContent = rewards.album.length
      ? 'Meine Sticker   ' + rewards.album.map(s => icons[s] + ' ' + s).join('   ')
      : 'Für eine fertige Runde bekommst du eine Münze. Tipps sind kostenlos.';
    if (phase === 'finished' && rewards.coins) {
      for (const name of rewards.stickers) {
        if (rewards.album.includes(name)) continue;
        const button = document.createElement('button');
        button.textContent = icons[name] + ' ' + name + ' · 1 Münze';
        button.onclick = () => send('redeem', { sticker: name });
        el('shop').append(button);
      }
    }
  }
  tick();
}
async function send(action, data = {}) {
  if (pending) return;
  pending = true;
  explain();
  try {
    const response = await fetch('/session', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({ action, revision: state?.revision, ...data }), signal: AbortSignal.timeout(4000)
    });
    if (response.status === 401) return reset('Sitzung nicht mehr aktiv.');
    if (response.status === 403) return explain('Bitte prüfe den Elterncode im Terminal.');
    if (response.status === 429) return explain('Zu viele Versuche. Bitte warte 30 Sekunden.');
    if (!response.ok) return explain('Eingabe nicht angenommen.');
    const body = await response.json();
    if (action === 'topics') {
      for (const [key, title] of Object.entries(body)) el('topic').add(new Option(title, key));
      return;
    }
    if (body.token) token = body.token;
    state = body.state;
    draw();
  } catch {
    reset('Lokaler Dienst nicht erreichbar. Bitte Seite neu laden.');
  } finally {
    pending = false;
  }
}

el('settings').onsubmit = event => {
  event.preventDefault();
  send('start', { topic: el('topic').value, minutes: Number(el('minutes').value),
    rewards: el('rewards').checked, code: el('code').value });
  el('code').value = '';
};
el('resume').onsubmit = event => {
  event.preventDefault();
  send('resume', { code: el('resumeCode').value });
  el('resumeCode').value = '';
};
for (let i = 0; i <= 20; i++) {
  const button = document.createElement('button');
  button.textContent = i;
  button.onclick = () => send('answer', { value: String(i) });
  el('numbers').append(button);
}
el('hint').onclick = () => send('answer', { value: 'Tipp' });
el('repeat').onclick = () => send('answer', { value: 'Wiederholen' });
for (const action of ['next', 'pause', 'stop']) el(action).onclick = () => send(action);
setInterval(tick, 500);
send('topics');
