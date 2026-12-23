# Tuto · Lokale Agent-Script-Runtime

Tuto übt im Windows-Terminal die Addition über die Zehn. [Die Lektion](agents/tuto.agent) steuert Fehlversuche, Tipps und Lernphasen. Der offizielle Salesforce-Parser liest die Datei bei jedem Start. Ein eigener TypeScript-Interpreter führt den dokumentierten Teil der Sprache aus.

**Die aktuelle Version ist ein PC-Test für Erwachsene.** Der Dialog läuft nach der Installation ohne Salesforce-Org, Modell, Mikrofon, Internet oder Gerät. `[nickt]` ist eine Textsimulation. Die physische Abschaltung und das Verhalten der Originalfirmware sind offen.

## Desktop-Test für Mathe in Klasse 1

Nach der einmaligen Installation im Projektordner genügt dieser Befehl.

~~~powershell
npm.cmd run desktop
~~~

1. Öffne die im Terminal ausgegebene Adresse mit `http://127.0.0.1` im Browser auf demselben PC. Der Port und der achtstellige Elterncode werden bei jedem Prozessstart neu gewählt.
2. Wähle eine Übung, 5, 10 oder 15 Minuten und optional Belohnungen. Gib den Elterncode aus dem Terminal ein. Der Code gilt bis zum Ende des Prozesses. Das Terminal für den Test außer Sichtweite halten.
3. Beantworte die Fragen über das Zahlenfeld. Probiere einen Tipp oder eine Pause aus. Zum Fortsetzen ist erneut der Code nötig. Die Zeit läuft während einer Pause weiter.
4. Nach drei richtigen Antworten kannst du mit „Nächste Runde“ fortfahren. „Sitzung beenden“ verwirft die Sammlung. Beende danach den lokalen Prozess mit Strg+C im Terminal.

| Übung | Beispiel der ersten Runde | Richtige Antworten |
| --- | --- | --- |
| Bis 10 ergänzen | Ergänze 9, 8 und 7 jeweils auf 10 | 1, 2, 3 |
| Über die 10 rechnen | 8 + 7 in drei Schritten | 2, 5, 15 |
| Plus und minus bis 20 | 3 + 1, 20 − 2, 8 + 7 | 4, 18, 15 |

Die drei Themen nutzen denselben Agent-Script-Ablauf. Ein richtiger Schritt bringt einen Stern. Eine abgeschlossene Runde bringt zusätzlich eine Münze. Nach der Runde lässt sich eine Münze gegen einen von sechs Stickern eintauschen. Tipps, Wiederholungen und Fehler kosten nichts. Ohne Belohnungen bleiben alle Aufgaben und Hilfen verfügbar.

**Testgrenzen** · Der Browser spricht nur mit einem lokalen Dienst auf diesem PC. Es gibt eine aktive Testsitzung pro Prozess. Eine neue Freigabe ersetzt die bisherige. Nach Neuladen ist eine neue Freigabe nötig. Die bisherige Sitzung im Server läuft spätestens mit dem Zeitlimit ab. Keine dauerhaften Profile und kein Bezug zu einem ANTON-Konto. Wer das Terminal oder den PC kontrolliert, kann den Testcode lesen. Dies ist noch keine umfassende Kindersicherung. NFC und der StackChan bleiben unbenutzt.

## Installation und Terminallektion in PowerShell

Node.js 24 mit npm verwenden. In den Ordner mit dieser README und der `package.json` wechseln. Aus dem übergeordneten Arbeitsverzeichnis geht das mit `Set-Location .\StackChan-Pet`.

~~~powershell
node --version
npm.cmd --version
npm.cmd ci --ignore-scripts --no-audit --no-fund
npm.cmd run typecheck
npm.cmd run probe
npm.cmd test
npm.cmd run dev -- --agent tuto
~~~

Nur die einmalige Paketbeschaffung benötigt Zugang zur Registry oder einen gefüllten npm-Cache. Der Lockfile fixiert die Abhängigkeiten. Die Probe erwartet drei gültige Dateien und absichtliche Fehler für `invalid.agent`. Sie endet in diesem Fall erfolgreich.

Tuto fragt, wie viel der 8 bis zur 10 fehlt. Gib pro Zeile eine Antwort ein. Mit **3, 3, 2, 5, 15** erhältst du eine zweite Chance, einen Tipp und drei bestätigte Rechenschritte. Auch „zwei“, „Tipp“, „Wiederholen“ und „Stopp“ funktionieren. Die Eingabe wird in der Konsole sichtbar. Nur synthetische Beispiele verwenden.

## Nachweise wiederholen

~~~powershell
@('3','3','2','5','15') | npm.cmd run dev -- --agent tuto
@('3','3','2','5','15') | node --import ./tests/no-network.mjs src/cli.ts --agent tuto
node --test --test-name-pattern=AS-02 tests/lesson.test.mjs
node tools/probe.mjs smoke invalid
~~~

- **Scriptsteuerung** · AS-02 kopiert Tuto in einen temporären Ordner und ändert ausschließlich `@variables.attempts >= 2` auf `>= 1`. Beide Dateien durchlaufen den gleichen Parser und Interpreter. Beim ersten Fehler wechselt die ID von `retry` zu `hint`. Das Original bleibt erhalten.
- **Offline-Test** · Der Vorlader sperrt und zählt Aufrufe der instrumentierten Node-Netzwerkfunktionen der CLI. Der Integrationstest prüft zusätzlich einen Kontrollversuch und begrenzt Dateizugriffe. Das ist keine Messung des gesamten Windows-Netzverkehrs. Der Desktop-Test benötigt die lokale Verbindung zwischen Browser und Node.
- **Referenzvergleich** · `npm.cmd run demo` startet ausdrücklich die alte Finn-Referenz. Nur die Tests vergleichen Tuto mit Finn. Die produktive CLI lädt ausschließlich Tuto. Fehlendes SDK, fehlende Datei und ungültige Scripts verhindern den Start.
- **Fehlerbehebung** · Bei fehlendem SDK die Installation aus dem Projektordner wiederholen. Scriptdiagnosen geben Datei, Zeile und Spalte ab 1 an. Der Parser verlangt für `linked` eine Quelle und verbietet verschachtelte `if`-Blöcke.

### Optionaler Oberflächentest mit installiertem Chrome

Der reguläre Testlauf braucht keinen Browser. Für einen zusätzlichen automatisierten Test in einem temporären Browserprofil kann Playwright Core separat im ignorierten Testordner installiert werden.

~~~powershell
npm.cmd install --prefix .local/browser-test --no-save --ignore-scripts --no-audit --no-fund playwright-core@1.56.1
node tools/check-desktop.mjs
~~~

## Architektur und nächste Schritte

- [Status und Prüfergebnisse](STATUS.md) sowie [ursprünglicher Auftrag](CODEX_START.md)
- [Lokaler Dialekt und Ausführung](docs/01-runtime.md) sowie [Lernverhalten und Schutzregeln](docs/02-verhalten.md)
- [PC und Hardwaretests](docs/03-stackchan.md), [Roadmap einschließlich Elternsteuerung](docs/04-backlog.md) und [Quellen](docs/05-quellen.md)

Zielgerät ist der offizielle M5Stack StackChan. Der PC, später optional ein Mini-PC, übernimmt Script, Freigaben und Sprachverarbeitung. Der Roboter soll die lokale Ein- und Ausgabe übernehmen. Vor einer Nutzung mit Kindern müssen Datenwege, Berechtigungen, Geräteverhalten und Abbruch am tatsächlichen Gerät geprüft werden.
