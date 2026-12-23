# Tuto · Projektstand am 23.12.2026

| Teil | Zustand | Prüfnachweis |
| --- | --- | --- |
| M0 · deutsche Textreferenz | bestanden | Node 24.24.0 unter Windows, 52 von 52 Tests |
| M1 · Salesforce-Parser und Interpreter | bestanden im lokalen Profil | SDK-Import, Probe, Typecheck, 29 Script- und Interpretertests |
| M2 · Script steuert Tuto | bestanden im Terminal | 59 Lektionstests, 4 CLI-Tests, 52 unveränderte Referenztests |
| M2a/b · Elternkontrolle | teilweise | Desktop-Test mit Code, Zeitlimit, Pause, Themenwahl und abschaltbaren Belohnungen. 8 zusätzliche Tests und separater Chrome-Test bestanden. Zentraler Berechtigungsdienst und Protokoll offen |
| M3 · deutscher Sprachdialog am PC | offen | Ryzen 9 5900X, 32 GiB RAM, RTX 3080 Ti. Sprachmodelle und Latenz noch ungeprüft |
| M4 · XiaoZhi-Brücke und echter Roboter | offen | Herstellergerät bestätigt. Firmware und Verhalten des Geräts unbekannt |
| M5–M8 · Erweiterungen | später | Medien, mobile Elternsteuerung, Home Assistant und optionale lokale KI gemäß Roadmap |

## Arbeitsprotokoll

- 23.12.2026 · Windows x64, Node 24.24.0, npm 11.21.3. `node --test tests/reference.test.mjs` erneut 52/52. Referenzdemo mit 3, 3, 2, 5, 15 wie erwartet. Vor Installation fehlt der Parser. Die öffentliche Registry ist außerhalb der Entwicklungssandbox erreichbar. Kein Gerätezugriff.
- M1 · SDK 2.20.2 mit Lockfile installiert. `npm.cmd ls --all` zeigt Agentforce-Dialekt 2.101.1, Parser 4.0.38, JavaScript-Backend 3.7.2. Import erfolgreich. Der Parser verlangt Quellen für linked und lehnt verschachtelte Bedingungen ab. Nach Aufteilung auf Subagenten liefert `parse` für Tuto keine Diagnosen.
- M1/M2 · `npm.cmd run probe` akzeptiert smoke, finn und tuto. invalid scheitert unter anderem bei 1:19 und 4:27. `npm.cmd run typecheck` erfolgreich. Der erste Lauf von `@('3','3','2','5','15') | npm.cmd run dev -- --agent tuto` ergibt Rückfrage, Tipp, Rest, Summe und Abschluss. Alle drei Bewegungen sind simuliert.
- Abnahme im Arbeitsordner · 144/144 Tests. Die temporäre Schwelle 1 liefert sofort hint statt retry. Die CLI läuft in einem Node-Prozess ohne Schreibfreigabe und ohne Lesezugriff auf reference. Die instrumentierten Netzwerkschnittstellen melden im Dialog 0 Versuche. Eine Kontrollprobe erkennt einen blockierten Versuch.
- Reproduzierbarkeit · Frische Projektkopie im temporären Windows-Verzeichnis ohne node_modules, da das Repository noch keinen Commit hat. `npm.cmd ci --ignore-scripts --no-audit --no-fund` installiert 17 Pakete aus dem Lockfile. Auch mit `--offline` aus gefülltem Cache erfolgreich. Typecheck, Probe, `npm.cmd test` (144 bestanden, 0 Fehler, 0 übersprungen), AS-02 einzeln und beide Beispieldialoge aus der README erfolgreich.
- Desktop-Erweiterung · `npm.cmd run desktop` startet eine Browseroberfläche auf 127.0.0.1. Klasse 1 mit Ergänzen zur 10, Zehnerübergang und gemischten Aufgaben bis 20. Optionale Sterne, Münzen und sechs Sticker nur in der laufenden Sitzung. NFC steht als spätere Idee in der Roadmap.
- Erneute Abnahme · `npm.cmd run typecheck`, `npm.cmd run probe`, `npm.cmd test` erfolgreich (152/152, 0 übersprungen). `node tools/check-desktop.mjs` mit separat installiertem Playwright Core 1.56.1 und temporärem Chrome-Profil bestanden. Die CLI meldet im instrumentierten Test weiterhin 0 Netzwerkversuche. Der Desktop-Test nutzt eine lokale HTTP-Verbindung. Der Testprozess wurde beendet.

## Grenzen und nächster Auftrag

Die CLI startet ausschließlich `agents/tuto.agent`. `agents/finn.agent` ist ein korrigiertes Parserbeispiel, die unabhängige Referenz liegt unverändert in `reference/`. Die lokale Implementierung unterstützt einen [Teil der Sprache](docs/01-runtime.md). Ein fehlendes SDK oder Script führt zu Exit 2. Keine Salesforce-Org, Sprachmodelle, Cloud-Anfragen, laufenden Netzwerkdienste oder Geräteeinstellungen erforderlich.

Audioabbruch und verzögerte Ausgabe sind simuliert. Keine Aussage über den gesamten Netzverkehr des PCs oder die Werksfirmware. Keine Messung am StackChan, kein Flashen und keine Konfigurationsänderung. Die festen Hilfesätze decken keine beliebigen Notlagen ab. Kein unbeaufsichtigter Kindereinsatz.

**Als Nächstes** · [M2a](docs/04-backlog.md) umsetzen. Berechtigungen bei Entzug sofort durchsetzen, fehlende Rechte ablehnen und lokale, löschbare Sicherheitsereignisse ohne Gesprächsinhalte prüfen. Danach die Desktop-Testansicht zur Elternverwaltung erweitern. Der Elterncode im Terminal ist für Tests vorgesehen und schützt nicht vor Personen mit Zugriff auf das Terminal oder das Windows-Konto.

## Protokoll für jede weitere Sitzung

Datum und Umgebung · Änderung · Befehle und tatsächliche Testresultate · Gerätebeobachtung oder Simulation · Restrisiko · nächster konkreter Schritt. Niemals MAC-Adressen, Sprachaufnahmen, Zugangsdaten oder persönliche Inhalte eintragen.
