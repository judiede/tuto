const words = 'null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn zwanzig'.split(' ');

export type Event = { kind: 'number'; value: number } |
  { kind: 'start' | 'repeat' | 'hint' | 'redirect' | 'stop' | 'help' };

export function classify(raw: unknown): Event {
  if (typeof raw !== 'string' || raw.length > 80 || /[\x00-\x1f\x7f]/u.test(raw)) return { kind: 'redirect' };
  const token = raw.trim().toLowerCase().replace(/[.!?]$/u, '');
  if (['stopp','stop','pause','ende','aufhören'].includes(token)) return { kind: 'stop' };
  if (['notfall','ich bin in gefahr','ich brauche sofort hilfe'].includes(token)) return { kind: 'help' };
  if (['tipp','hilfe','noch ein tipp'].includes(token)) return { kind: 'hint' };
  if (token === 'wiederholen') return { kind: 'repeat' };
  const value = /^(?:[0-9]|1[0-9]|20)$/u.test(token) ? Number(token) : words.indexOf(token);
  return value >= 0 ? { kind: 'number', value } : { kind: 'redirect' };
}
