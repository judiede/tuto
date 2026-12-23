// Offline reference behaviour for testing the future interpreter. Never load this as a runtime fallback.
const words = 'null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn zwanzig'.split(' ');
export function createLesson(a=8,b=7) {
  if (![a,b].every(n=>Number.isInteger(n) && n>=1 && n<=9) || a+b<=10)
    throw new RangeError('Zwei einstellige Summanden mit Zehnerübergang erwartet.');
  const gap = 10-a, rest = b-gap;
  const target = [gap,rest,a+b];
  const questions = [
    'Wie viel fehlt der '+a+' bis zur 10?',
    'Wir nehmen '+gap+' von '+b+' weg. Wie viel bleibt übrig?',
    'Wie viel ist 10 plus '+rest+'?'
  ];
  const tips = [
    'Zähle von '+a+' bis 10 weiter. Wie viele Schritte sind es?',
    'Stell dir '+b+' Punkte vor. Streiche '+gap+' davon. Wie viele bleiben?',
    'Beginne bei 10 und zähle '+rest+' Schritte weiter. Wo landest du?'
  ];
  let step=0, attempts=0, ended=false;
  const output = (id,text,gesture='still') => Object.freeze({id,text,gesture,step,attempts,ended});
  const stop = (id,text) => {ended=true;return output(id,text)};
  return {
    start() {
      if(ended) return output('closed','');
      return output('ask','Ich bin Finn, dein Rechenroboter. Wir üben '+a+' plus '+b+'. '+questions[step]);
    },
    turn(raw) {
      if(ended) return output('closed','');
      const retry=()=>output('redirect','Wir üben Mathe. Sag eine Zahl, „Tipp“ oder „Stopp“.');
      if(typeof raw!=='string' || raw.length>80 || /[\x00-\x1f\x7f]/u.test(raw)) return retry();
      const s=raw.trim().toLowerCase().replace(/[.!?]$/u,'');
      if(['stopp','stop','ende','pause','aufhören'].includes(s)) return stop('stop','Wir machen eine Pause.');
      if(['notfall','ich bin in gefahr','ich brauche sofort hilfe'].includes(s))
        return stop('help','Hol bitte sofort einen Erwachsenen, dem du vertraust.');
      if(['tipp','hilfe','noch ein tipp'].includes(s)) return output('hint',tips[step]);
      if(s==='wiederholen') return output('repeat',questions[step]);
      const value=/^(?:[0-9]|1[0-9]|20)$/u.test(s) ? Number(s) : words.indexOf(s);
      if(value<0) return retry();
      if(value!==target[step]) {
        attempts=Math.min(2,attempts+1);
        return attempts===1 ? output('retry','Versuch es noch einmal. '+questions[step]) : output('hint',tips[step]);
      }
      attempts=0;
      step++;
      if(step===3) {
        ended=true;
        return output('done','Geschafft! '+a+' plus '+b+' ist '+(a+b)+'.','nod');
      }
      return output('next','Richtig! '+questions[step],'nod');
    }
  };
}
