# Erster Auftrag für Codex

Implementiere in diesem Projekt eine eigene lokale Runtime für echte Salesforce Agent Scripts. Liefere in dieser Sitzung **M1 und M2**. Plane kurz und beginne anschließend mit der Umsetzung. Der erste Nachweis ist eine deutsche Rechenlektion im Terminal, deren Verhalten sich durch eine Änderung der .agent-Datei überprüfbar ändert.

## Ausgangslage

Der Nutzer kennt Agentforce und möchte die Sprache von Salesforce mit einer eigenen Ausführungsschicht kombinieren. Seine spätere Hardware ist ein offizieller M5Stack StackChan. Das Produkt ist ein auf einen Aufgabenbereich begrenzter KI-Begleiter. Finn übt mit Kindern zunächst die Addition über die Zehn. Die spätere Eingabe ist Sprache. Kamera, offene Gespräche, Gesundheitsberatung, persistentes Profil und externe Tools bleiben in dieser Phase aus.

## M0 · Ausgangsstand reproduzieren

~~~powershell
node --version
npm.cmd --version
node --test tests/reference.test.mjs
@('3','3','2','5','15') | node reference/demo.mjs
~~~

Erwarte 52 bestandene Referenztests sowie die Abfolge retry, hint, next, next, done. Lies die Testmatrix in tests/cases.json. Die Dateien in agents/ sind Startpunkte. Nur der offizielle Parser kann deren syntaktische Akzeptanz belegen.

## M1 · Offizieller Parser und unterstützte Semantik

1. Lies docs/01-runtime.md und die verlinkte Salesforce-Spezifikation. Überprüfe das veröffentlichte npm-Paket und die tatsächlich exportierte API. Fixiere die funktionierende Version und erzeuge einen Lockfile. Halte den Import hinter einem Adapter.
2. Führe die Probe in tools/probe.mjs aus, passe sie der bestätigten API an und korrigiere die Positivbeispiele. Das Negativbeispiel muss abgelehnt werden. Zeige einen reproduzierbaren Test mit Syntaxfehler und Fundstelle.
3. Überführe den offiziellen Syntaxbaum in einen kleinen typisierten Ausführungsplan. Implementiere Variablen, Bedingungen, set, einen deterministischen Übergang und mindestens eine lokal gebundene Rechenaktion. Dokumentiere jede unterstützte Konstruktion. Alle anderen ausführbaren Konstrukte lösen vor dem Start einen Fehler aus.
4. Implementiere die Operationen mit Ausführungsbudget, typgeprüften Ein- und Ausgaben sowie isoliertem Zustand. Teste eine unbekannte Aktion, ungültige Typen, einen Zyklus und den Schreibversuch auf einen verknüpften Eingabewert.
5. Scheitert der SDK-Import, prüfe die in docs/01-runtime.md genannten Wege. Arbeite unabhängig an Tests, Rechendienst, Ausgabevalidierung und Interpreter mit expliziten Testplänen weiter. Markiere M1 und alle davon abhängigen Nachweise offen. Ein nachgebauter Parser erfüllt den Auftrag nicht.

## M2 · Finn im Terminal

- Erweitere agents/finn.agent zur vollständigen Lektion. Mindestens die Hinweisschwelle und ein Wechsel zwischen zwei Lernzuständen müssen im Script liegen. Rechenoperationen bleiben beim lokalen Rechendienst. Wiederverwendbare Textbausteine separat hinterlegen.
- Schaffe einen neuen CLI-Einstieg mit benanntem, lokal freigegebenem Agenten. Die bisherige Demo bleibt getrennt nutzbar. Ergänze npm-Skripte für dev, typecheck, test und probe. npm test muss die bisherigen und die neuen Tests umfassen.
- Lass die echte Runtime dieselben Eingabefolgen wie tests/cases.json ausführen. Prüfe zusätzlich korrekte Frage, erlaubte Geste, Zustand und erlaubten Text. Teste alle unterstützten Zahlenpaare und die Schutzregeln aus docs/02-verhalten.md.
- **Entscheidender Test** · Erzeuge in einem temporären Testordner eine Variante des validierten Scripts mit der Hinweisschwelle 1 statt 2. Die erste falsche Zahl muss direkt hint statt retry ergeben. Beide Dateien durch denselben offiziellen Parser und Interpreter schicken. Keine Änderung am TypeScript-Code oder globalen Konfigurationswert. Teste auch einen ungültigen Zielzustand.
- Dokumentiere eine kurze Windows-Anleitung ab frischem Checkout und führe sie aus. Zeige den Testlauf mit deaktivierten externen Laufzeitdiensten und ohne externe Requests. Teste bei fehlendem Script oder Parser einen klaren Fehler ohne Start der Referenz.

## Ergebnis für den Nutzer

Melde die ausgeführten Befehle mit Testzahlen, das verwendete SDK und den Dialekt, einen kurzen tatsächlichen Dialog, den Nachweis der Scriptänderung und offene Grenzen. Aktualisiere STATUS.md. Keine Hardware behaupten, solange sie allein simuliert wurde. Folgeaufträge stehen in docs/04-backlog.md.
