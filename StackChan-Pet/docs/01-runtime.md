# 01 · Tuto und der lokale Agent-Script-Dialekt

## Vom Script zur Antwort

1. Die CLI akzeptiert ausschließlich den Namen `tuto` und liest die zugehörige Datei relativ zum eigenen Modul. Kein Script darf Code laden. Die Vertrauensgrenze ist ein lokal geprüftes Script, das Erwachsene installieren. Es gibt keinen Upload fremder Scripts.
2. Der SDK-Adapter importiert [@sf-agentscript/agentforce 2.20.2](https://www.npmjs.com/package/@sf-agentscript/agentforce/v/2.20.2) aus dem [Salesforce-Projekt](https://github.com/salesforce/agentscript) unter Apache-2.0. Der Lockfile enthält den Agentforce-Dialekt 2.101.1, Parser 4.0.38 und das JavaScript-Backend 3.7.2. Der interne Paketname @agentscript/agentforce war bei npm nicht verfügbar. Node benötigt kein zusätzliches WASM-Setup.
3. `parse(source)` liefert ein Dokument mit `ast`, `diagnostics` und `hasErrors`. Parserfehler verhindern den Start. `npm.cmd run probe` prüft ausschließlich den Parser. Die Referenz und die Probe dienen nie als Ausweichpfad.
4. `compile(source, file)` traversiert die geordneten AST-Kinder einschließlich aller Zweige und Subagenten. Der Compiler löst Variablen, Aktionssignatur und Sprungziele auf. Unbekannte Konstrukte und doppelte Felder führen zum Abbruch. Der rekursiv eingefrorene Plan enthält nur lokale Daten und Operationen.
5. `createLesson(plan, a = 8, b = 7, canCheck = () => true)` bindet das Tuto-Profil. Der reine Rechendienst prüft die Aufgabe. `start()` liefert die erste Frage. Jede Eingabe beginnt bei `start_agent tutor`. Die Variablen bleiben pro Sitzung erhalten, der Aufrufstapel wird neu aufgebaut. Dieses Verhalten definiert die lokale Runtime. Es besteht kein Anspruch auf vollständige Agentforce-Semantik oder Deploybarkeit in einer Org.

## Unterstützte Syntax

Maßgeblich sind [Sprachspezifikation](https://github.com/salesforce/agentscript/blob/main/SPEC.md), der installierte Parser und die nachfolgende engere lokale Freigabe. Beispiele siehe [Tuto](../agents/tuto.agent), [Smoke-Test](../agents/smoke.agent) und [ältere Finn-Probe](../agents/finn.agent).

| Konstruktion | Lokale Bedeutung |
| --- | --- |
| `system.instructions`, `config.agent_name`, `description` | Statische Metadaten ohne Rechte oder Ausgabefunktion |
| `variables` | `boolean`, `string`, `number`. Ganzzahlen von −1 000 000 bis 1 000 000. `mutable` benötigt ein typgleiches Literal |
| `linked` | Schreibgeschütztes Hostfeld mit gleichnamiger Quelle `@MessagingSession.<name>`. Der Name steht lokal für ein Eingabefeld. Es wird keine Salesforce-Sitzung geöffnet |
| `start_agent`, `subagent` | Genau ein Einstieg und eindeutige Namen. Alle Ziele müssen existieren |
| `before_reasoning` | Deterministische Ausführung in Quellreihenfolge |
| `if`, `else`, `set` | Boolesche Bedingungen, typgleiche Zuweisung an mutable Variablen. Der installierte Dialekt lehnt verschachtelte Bedingungen ab |
| Ausdrücke | Literale, `@variables.name`, typgleiche Gleichheit und Ungleichheit, Zahlenvergleiche und begrenzte ganzzahlige Addition. Höchstens 16 Verschachtelungsebenen unter dem Wurzelausdruck |
| `actions.CheckAnswer` | Ein lokaler Vertrag mit dem festen Bezeichner `flow://CheckAnswer`. Kein Flow und keine URL werden aufgerufen. Genau ein erforderlicher Eingang `answer: number` und Ausgang `correct: boolean` |
| `run @actions.CheckAnswer` | Nur bei Deklaration im selben Block. Genau ein `with answer` und eine boolesche Zuweisung aus `@outputs.correct`. Keine weiteren Callback-Anweisungen |
| `transition to @subagent.name` | Verlässt sofort den gesamten aktuellen Pfad und führt das Ziel mit demselben Budget aus |
| `reasoning.instructions` | Nur statische Promptzeilen in einer Prozedur. Keine Interpolation, Modellaufrufe, Werkzeuge oder Wiedergabe dieser Texte |

Die Eingabegröße für ein Script ist auf 64 KiB begrenzt. Die Ausführungsbudgets gelten nach dem Parsen. Sie stellen keine Prozessisolierung für fremde Dateien dar.

## Sitzungen, Eingaben und Freigabe

- `turn(raw, turnId?)` verarbeitet pro Sitzung eine Eingabe synchron. Erlaubt sind kurze Texte bis 80 UTF-16-Codeeinheiten ohne ASCII-Steuerzeichen. Das Eingabemodul erkennt festgelegte Wörter und Zahlen von 0 bis 20. Sonstige Inhalte werden zu `redirect`. Es gibt kein Modell, keine Telemetrie und keine dauerhafte Gesprächsspeicherung.
- Der Host behandelt Stopp und die drei festen Notfallsätze vor jeder Scriptentscheidung. Nach Ende ist `closed` stumm. Eine neue Sitzung erfordert eine neue Instanz. Positive, streng steigende Turn-IDs gelten innerhalb einer Sitzung. Doppelte und veraltete IDs liefern `null` für keine Ausgabe. Stopp und Hilfe bleiben vorrangig.
- Das Script erhält nur `event` und `answer`. Bei einem Ereignis ohne Zahl ist `answer` 0 und die Rechenaktion gesperrt. `execute` erstellt eine Arbeitskopie. Die Grenzen pro Durchlauf sind 64 Anweisungen einschließlich `with` und Ausgabezuweisung, 8 Übergänge, 4 Aktionsaufrufe. Tuto erlaubt höchstens eine tatsächliche Bewertung je Zahl.
- Vor der Rechenaktion prüft der Host Rolle und Block `tutor`, Freigabe, aktive Phase, Namen, Parameter und Identität mit der eingegebenen Zahl. Nur der aktuelle Rechendienstaufruf liefert den Erfolgsnachweis. Ein vom Script gesetztes `correct` allein genügt nie.
- Tuto schlägt ausschließlich `response`, `step` und `attempts` vor. Die Freigabe prüft diese gemeinsam mit Ereignis, bisherigem Zustand und Rechennachweis. Nach einem ersten Fehler sind frühzeitige Hilfe oder Rückfrage erlaubt. Spätestens ab Fehler zwei ist Hilfe erforderlich. Der Zähler bleibt bei zwei stehen. So kann das Script die Schwelle innerhalb der Schutzregel verändern.
- Nur das Vorlagenmodul erzeugt Text und Geste aus geprüften Zahlen. `Reply` enthält `id`, `text`, `gesture`, `step`, `attempts`, `ended`. Nur bestätigter Fortschritt liefert `nod`. Erst nach vollständiger Prüfung wird der Entwurf übernommen. Bei Laufzeitfehlern bleibt der Zustand stehen und Tuto antwortet neutral. Ein ungültiger Einstieg verhindert den Start.
- Die CLI ist synchron. Für simulierte verzögerte Ausgaben stellt `createDelivery` einen kooperativen Adapter mit Abbruchsignal und zwei Sekunden Standardtimeout bereit. Der Empfänger muss das Signal beachten und eigene Puffer leeren. Stopp ersetzt offene Ausgabe durch die feste Pause, Disconnect schließt die Sitzung stumm. Audio und mechanischer Stopp bleiben separat zu prüfen.

## Weiterentwicklung

Ein zusätzliches Script erhält keine Berechtigungen durch seine Beschreibung. Neue Fähigkeiten brauchen explizite Hostfreigaben, geprüfte Ein- und Ausgaben sowie Negativtests. Aktuell existiert ausschließlich die lokale Rechenaktion. Die [Roadmap](04-backlog.md) trennt spätere Medien, Elternsteuerung und Hausautomation vom Lernprofil.
