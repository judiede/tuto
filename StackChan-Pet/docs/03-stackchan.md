# 03 · Vom PC zum offiziellen StackChan

## Ausgangslage am Zielgerät

**Stand M1/M2** · Reiner PC-Betrieb. Die folgenden Arbeiten gehören zu M3 und M4. Der physische Test in Abschnitt C erfordert einen gesonderten Auftrag. Der [Hersteller](https://docs.m5stack.com/en/StackChan/) beschreibt automatische Updateprüfungen im AI-Agent-Modus. Für den ersten Kontakt ein isoliertes Testnetz ohne Internet vorsehen. Der lokale Gateway darf keine Firmware liefern.

| Punkt | Wert |
| --- | --- |
| Gerät | Offizieller M5Stack StackChan, CoreS3 |
| Firmwareversion | Noch am Gerät ablesen |
| PC | Windows x64, Ryzen 9 5900X, 32 GiB RAM, RTX 3080 Ti. Sprachlatenz und freie Ressourcen noch ungemessen |
| Betriebsart | Lokal. Keine externe Inferenz oder Weiterleitung von Audio |
| Erstes Gerätetestsignal | Ein kurzer synthetischer Satz, danach Stopp |
| Noch offen | Custom OTA URL im Menü, gesprochener Dialekt des Protokolls, tatsächlich verfügbare Gesten |

Der offizielle Firmwarequelltext unterscheidet den allgemeinen StackChan-Server und die XiaoZhi-Konfiguration für den Sprachassistenten. Ein eigener Assistenten-Endpunkt allein belegt keinen vollständig lokalen Gerätebetrieb. Die ausgelieferte Firmware kann vom veröffentlichten Quelltext abweichen.

## A · Zuerst auf dem PC

1. CPU, RAM, GPU und lokale Modellbestände am tatsächlichen Rechner ermitteln. Kein bestimmtes GPU-Modell voraussetzen. Bei Bedarf folgende rein lesende PowerShell-Abfragen verwenden.

~~~powershell
Get-CimInstance Win32_Processor | Select-Object Name,NumberOfCores
Get-CimInstance Win32_ComputerSystem | Select-Object TotalPhysicalMemory
Get-CimInstance Win32_VideoController | Select-Object Name
Get-Command node,npm.cmd,ollama -ErrorAction SilentlyContinue
~~~

2. Lokal begrenzte Schnittstellen definieren. STT liefert einen finalen Text oder „unklar“. TTS akzeptiert ausschließlich bereits freigegebene Antworten. Kein Live-Streaming ungeprüfter Modellantworten und keine Audioaufnahmen auf Platte. Bei Sprachunsicherheit die Zahl bestätigen lassen.
3. CPU-taugliche Spracherkennung mit einer kleinen mehrsprachigen faster-whisper-Variante und lokale deutsche Sprachausgabe etwa mit Piper prüfen. Lizenz der Software und der konkreten Stimme vor Weitergabe dokumentieren. Modelle nach bewusstem einmaligem Download über feste lokale Pfade laden. Keine versteckten Nachladeversuche. Zuerst synthetisches Audio, dann kurze Erwachsenensätze per Sprechtaste.
4. PC-Demo mit 2, 5, 15, „Tipp“, „Wiederholen“ und „Stopp“ durchführen. Bei unklarer Zahl nicht raten. Audio während TTS nicht erneut als Lernantwort auswerten. Separaten lokalen Abbruch vorsehen. Keine Originaltranskripte, Audiodateien oder Modellantworten im Log.
5. Mit deaktiviertem Internet testen. Zeiten von Sprachende bis zum ersten hörbaren Ton in mindestens 20 Durchläufen messen. Median, p95 und Fehlannahmen dokumentieren. Erst nach dieser Messung ein größeres Modell erwägen.

## B · Gateway im Simulator

Ein weiterer lokaler Adapter verbindet dieselbe Sitzungslogik mit dem Gerät. Vorerst ausschließlich an Loopback binden. Beispielpfade nach dem Community-Projekt, keine fest vorgegebenen Herstellerports.

| Kanal | Beispiel im isolierten Test-LAN | Funktion |
| --- | --- | --- |
| XiaoZhi-Konfiguration | http://<PC-LAN-IP>:8003/xiaozhi/ota/ | Gibt den lokalen WebSocket-Endpunkt zurück. Keine Firmware anbieten |
| Sprache | ws://<PC-LAN-IP>:8000/xiaozhi/v1/ | Steuerdaten als JSON, Audiodaten als Opus |

Am Gerät bezeichnet localhost das Gerät selbst. Bei LAN-Tests die private Adresse des PCs verwenden. Unverschlüsseltes HTTP und WS nur für isolierte Tests mit synthetischen Daten. Für den späteren Betrieb mit persönlichen Daten authentifizierten, geschützten Transport und Zertifikatsunterstützung der Firmware vorab prüfen.

**Teststrecke** · Der Simulator meldet hello. Server prüft Version, Transport und Audioformat, liefert hello und eine neue Sitzungs-ID. Danach listen/start, begrenzte Audiodaten, listen/stop und lokale Erkennung. Die Antwort durchläuft denselben Interpreter und die Ausgabefreigabe. Dann tts/start, korrekt getaktete Opus-Pakete und tts/stop senden. Abbruch, Timeout oder Disconnect löschen Puffer und stoppen ausstehende Gesten. Keine alten Antworten in neue Sitzungen übernehmen.

XiaoZhi kennt mehrere Binärformate. Version 1 verwendet rohe Opus-Pakete, Versionen 2 und 3 haben eigene Header. 16 kHz, Mono und 60 ms sind ein Beispiel für den Uplink. Tatsächliche Werte aushandeln und unbehandelte Varianten erklärbar ablehnen. Mit fixtures/hello-v1.json starten. Eingabe vor hello, ungültige Paketlänge, doppelte Nachricht und Verbindungsabbruch testen.

## C · Erstkontakt mit dem realen Gerät

1. Firmwareversion und vorhandene Menüoptionen am eigenen Gerät ablesen. Aktuelle Konfiguration privat sichern. Keine Zugangsdaten, WLAN-Schlüssel, Tokens oder NVS-Dumps ins Projekt übernehmen.
2. Prüfen, ob das Portal die Option **Advanced → Custom OTA URL** anbietet. Ein Community-Projekt dokumentiert dies für die offizielle Version 1.5.1. Dort wird das Einrichtungsportal über das temporäre Geräte-WLAN und die Adresse 192.168.4.1 erreicht. Ohne passende Option hier abbrechen und die Versionsunterschiede prüfen. Kein pauschales Zurücksetzen oder Flashen.
3. Den zuvor getesteten Gateway nur für den vereinbarten Gerätetest an die benötigte private Schnittstelle binden. Kein Portforwarding, Tunnel oder öffentliches Hosting. Möglichst in einem isolierten WLAN ohne Internetzugang arbeiten. Zugriff auf das Testgerät begrenzen. Falls eine Änderung an Firewall oder Gerät erforderlich ist, Umfang und Rückweg vor der Änderung erläutern.
4. Erst im ausdrücklich gestarteten Hardwaretest den Konfigurationsendpunkt des PCs eintragen. Prüfen, ob eine Konfigurationsanfrage und danach ein WebSocket-hello ankommen. Bei weiterhin externen Verbindungsversuchen auch den separaten StackChan-Dienst, gespeicherte Endpunkte und die Firmwarevariante prüfen. Den Versuch bei ungeklärtem Datenabfluss beenden.
5. Zuerst einen festen Testsatz ausgeben. Danach eine einzige kurze Antwort eines Erwachsenen verarbeiten. Keine Audiodaten aufzeichnen. Nach erfolgreicher Lektion erst die konkret gemeldeten MCP-Fähigkeiten überprüfen und ein sicheres, begrenztes Nicken freigeben. Direkte Servo-Winkel aus Script, Sprache oder Modell bleiben gesperrt. Kamera, Infrarot und allgemeine MCP-Aufrufe bleiben deaktiviert.
6. **Rückweg** · Den vorherigen Wert der Custom OTA URL wiederherstellen. Nur falls die Einstellung zuvor leer war, wieder leeren. Temporäre Netzwerkfreigaben zurücknehmen, Gateway beenden und ursprüngliches Verhalten prüfen. Keine echte lokale Isolation behaupten, solange sie allein am PC nachgewiesen wurde.

## Abnahmeprotokoll zum Ausfüllen

| Nachweis | Ergebnis |
| --- | --- |
| Datum, Gerät und Firmware | offen |
| Lokaler Konfigurationsabruf und WebSocket-hello | offen |
| Protokollversion, Audioformat, TTS-Rückweg | offen |
| Komplette Lektion mit Erwachsenem | offen |
| Abbruch und Wiederverbindung ohne verspätete Antwort | offen |
| Externe Verbindungsversuche von PC und Gerät separat geprüft | offen |
| Ursprungszustand wiederherstellbar | offen |
