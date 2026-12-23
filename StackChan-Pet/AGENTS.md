# Arbeitsregeln für Codex

## Ziel und Prioritäten

- Baue eine eigene, lokal ausführbare Runtime für den **originalen Salesforce-Agent-Script-Sprachumfang in klar definierten Teilen**. Nutzer hat offiziellen M5Stack StackChan und einen Windows-PC. Antworte auf Deutsch. Code und Typen auf Englisch, Texte für Finn auf Deutsch.
- Lies STATUS.md und CODEX_START.md. Bei Folgeaufträgen verwende die passenden Abnahmen in docs/. Ändere schon vorhandene Nutzerarbeit nur soweit für den Auftrag erforderlich.
- Eine funktionierende, prüfbare End-to-End-Strecke geht vor allgemeinem Frameworkbau. Setze Änderungen direkt um und teste sie. Hinterlasse konkrete Befehle für PowerShell und aktualisiere STATUS.md mit Belegen, offenen Punkten und nächstem Auftrag.

## Grenzen

- Offiziellen Parser verwenden, Paket und Version festhalten. Keine YAML-Interpretation, keine RegEx-Ersatzsprache, kein eval oder dynamisches Laden von Code aus dem Script. Unbekannte Syntax und Aktionen sperren. Beispielsyntax bei Bedarf dem echten Dialekt anpassen.
- Referenz und Produktionscode getrennt halten. Die echte Runtime darf reference/ weder einlesen noch importieren. Auch ein Fehler darf sie nicht heimlich aktivieren. Vorhandene Tests beibehalten, zusätzliche Tests ergänzen.
- Die Runtime kann keine Cloud, Salesforce-Org oder API-Schlüssel voraussetzen. Netz für die projektlokale Beschaffung geprüfter Abhängigkeiten während der Entwicklung von Netz zur Laufzeit trennen. Keine automatischen Modell-Downloads, Cloud-Fallbacks oder Telemetrie.
- Keine Aufzeichnung von Kinderstimmen, Transkripten, Kamerabildern oder Gerätegeheimnissen. Nur synthetische Fixtures. Keine frei generierten Ausgaben direkt an Lautsprecher, Display oder Motoren.
- Standard ist ein reiner PC-Test. Kein Flashen, Gerätezurücksetzen, Ändern der OTA-Adresse, Öffnen der Firewall, Routeränderungen oder Veröffentlichen des Projekts im ersten Auftrag. Physische Tests und Eingriffe klar trennen.
- TypeScript strict für die neue Runtime, Node.js 24, npm und node:test bevorzugen. Abhängigkeiten klein halten. Hardware, Sprachmodelle und Netzwerk dürfen die Kern-Tests nicht blockieren. Im Windows-Terminal bei Bedarf npm.cmd nutzen.
- Kein pauschales Sicherheitsversprechen. Trenne getestete Eigenschaften, simulierte Funktionen, geplante Komponenten und offene Gefahren im Abschlussbericht.
