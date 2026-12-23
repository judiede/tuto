# 04 · Folgeaufträge für Codex

Pro Sitzung zuerst den aktuellen Stand prüfen. Die folgenden Aufgaben bauen auf dem funktionierenden Terminaldurchlauf mit echtem Agent Script auf. Die Prompts können direkt kopiert werden.

## M2a · Rechte und Transparenz

Ein lokal verwaltetes Verzeichnis ordnet jeder Fähigkeit eine Kennung, Beschreibung, erlaubte Aktionen und benötigte Rechte zu. Neue Fähigkeiten bleiben aus, bis Eltern sie freigeben. Systemgrenzen haben Vorrang vor Elternrechten, Script und Modell. Vor jedem Aufruf und jeder Ausgabe die aktuellen Rechte prüfen. Bei Entzug laufende Ausgaben abbrechen. Ohne gültige Konfiguration keine Freigabe.

Eltern sehen Berechtigungen, Sitzungszeiten und Sicherheitsereignisse mit Regel-ID. Nur lokale Speicherung mit Löschfunktion und standardmäßig höchstens sieben Tagen Aufbewahrung. Keine Aufnahmen, Transkripte, freien Eingaben, Kamerabilder oder persönlichen Profile. Unbestätigte Sensorzustände als unbekannt kennzeichnen. Abnahme mit synthetischen Ereignissen, abgelaufenen Rechten und Neustart.

## M2b · Elternsteuerung am Desktop

Erster Funktionstest über `npm.cmd run desktop` vorhanden. Er deckt Themenwahl, optionale Belohnungen, Zeitlimit, Pause, codegeschützte Fortsetzung und Beenden ab. Die Elternfreigabe gilt für den einzelnen lokalen Testprozess. Verwaltungsansicht, Sicherheitsereignisse, dauerhaft verwaltete Berechtigungen und mobile Kopplung sind offen.

Lokale, authentifizierte Bedienoberfläche auf dem Windows-PC. Aktivitäten freigeben, Sitzung starten, pausieren oder sperren, Zeitfenster, Dauer und Lautstärke begrenzen. Rechte und Protokoll einsehen und löschen. Eine getrennte Kontroll-API ermöglicht später die mobile App. Updates nur nach bewusster Freigabe. Kein Herstellerkonto, keine Fernsteuerung aus dem Internet. Ein lokaler Stopp am Gerät bleibt zwingend separat zu überprüfen.

## M3 · Deutscher Dialog am PC

> Lies STATUS.md und docs/03-stackchan.md. Implementiere lokale STT- und TTS-Adapter für Windows mit einer Sprechtaste und sofortigem Abbruch. Prüfe vor der Modellauswahl CPU, RAM, GPU, installierte Stimmen und Lizenzbedingungen. Verwende die Runtime aus M2 unverändert als Entscheidungsinstanz. Implementiere einen synthetischen Audiotest, einen Offline-Test und eine Latenzmessung für 20 Turns. Bei fehlenden Modellen liefere überprüfte lokale Installationsschritte, die Größen und die verbleibenden Tests. Keine Cloud-Ersatzlösung. Aktualisiere STATUS.md.

Abnahme · Die deutsche Lektion läuft nach lokaler Installation ohne Internet. Unsichere Erkennung löst keine falsche Bewertung aus. Beim Abbruch bleibt die Ausgabe stumm. Die Tests protokollieren nur aggregierte Messwerte.

## M4a · XiaoZhi ohne Hardware

> Baue gemäß docs/03-stackchan.md einen lokalen XiaoZhi-Gateway und einen simulierten StackChan. Starte an Loopback. Prüfe mit der hello-Fixture, gültigen synthetischen Opus-Daten, Abbruch, Verbindungsabbruch, fehlerhaften Frames und verspäteten Ergebnissen. Liefere PowerShell-Befehle für Start und Stopp sowie einen Offline-Integrationstest. Das Gerät bleibt unverändert. Dokumentiere den für die echte Firmware noch offenen Teil.

Abnahme · Der Simulator erhält eine abspielbare genehmigte Antwort über den gleichen Lernpfad wie das Terminal. Das Gateway kann keine Firmware verteilen. Unbehandelte Protokollversionen werden abgelehnt.

## M4b · Werksfirmware prüfen

Zunächst nur Versionsstand und verfügbare lokale Konfiguration ermitteln. Kein Update, Reset, Flashen oder Umstellen des Geräts. Herstellerdienste, Mikrofon, Kamera, autonome Bewegungen, Updates und Abschaltung getrennt bewerten. Keine Nutzung mit Kindern bei offenen Sicherheitsfragen.

## M4c · Offizieller M5Stack StackChan

> Prüfe den bisherigen Simulator und leite aus der am Gerät festgestellten Firmwareversion den reversiblen lokalen Verbindungsweg ab. Führe die Tests aus docs/03-stackchan.md mit mir am Gerät durch. Kennzeichne jede reale Beobachtung. Nutze zuerst einen festen Satz und eine Erwachsenenstimme. Kein Flashen. Falls die Firmware eine lokale Sprachverbindung nicht zulässt, dokumentiere die konkrete Grenze und lasse die PC-Demo lauffähig.

Abnahme · Konfigurationsabruf, hello, Audio in beide Richtungen, Stopp, Wiederverbindung und Rückweg sind am Gerät nachgewiesen. Ein Nicken ist nur nach überprüfter Funktionsunterstützung freigegeben.

## M4d · Minimale Firmware bei Bedarf

Wenn die Werksfirmware den Offlinebetrieb oder die Elternkontrolle verhindert, in einem eigenen Auftrag das offizielle Board Support Package prüfen. Keine Installation ohne ausdrückliche Freigabe. Lokale Abschaltung, zeitlich begrenzte Rechte, sichtbarer Mikrofonstatus und sicherer Verbindungsverlust sind Abnahmekriterien.

## M5 · Weitere Aktivitäten

Lernspiele, Rätsel, Geschichten, Musik, Hörspiele und Abendroutine als getrennte, freiwillige Modi. Zuerst lokal gespeicherte Inhalte aus einer von Eltern freigegebenen Bibliothek. Kein Streamingdienst, kein Gerätebefehl aus Medieninhalten. Zeiten, Lautstärke und Abbruch je Aktivität prüfen. Das Abspielen einer Geschichte darf keine Hausautomation auslösen.

### Später · NFC für Spielideen

Eltern können lokale Tags einer freigegebenen Aktivität oder Figur zuordnen. Beispielsweise öffnet eine Fuchsfigur eine Ergänzungsrunde, eine Rakete eine Rechenreise. Das Gerät behandelt den Tag ausschließlich als Auswahlwunsch. Den eigentlichen Lernfortschritt bestätigt die Runtime. Eine Belohnung erfordert eine geprüfte Leistung.

Keine Zugangsdaten, Berechtigungen, Kinderprofile oder ausführbaren Inhalte auf Tags. Unbekannte, kopierte oder wiederholt aufgelegte Tags dürfen keine Sitzungen entsperren, Zeiten verlängern, Münzen erzeugen oder Geräte steuern. Erst simulierte Scans testen. Der reale NFC-Leser bleibt bis zum gesonderten Gerätetest aus.

## M6 · Mobile Elternsteuerung

Lokale Kopplung, widerrufbare Berechtigungen und authentifizierte, verschlüsselte Verbindungen im Heimnetz. Dieselbe Kontroll-API wie am Desktop, keine Fernzugriffe aus dem Internet.

## M7 · Home Assistant mit begrenzten Freigaben

Spätere optionale Integration über einen separaten lokalen Adapter. Nur explizit erlaubte Geräte, Aktionen, Zeiten und Werte zulassen. Beispielsweise ein einzelnes Nachtlicht mit begrenzter Helligkeit. Keine frei wählbaren Dienste, Szenen, Geräte-IDs oder allgemeinen MCP-Rechte. Lokalen Betrieb jeder beteiligten Integration prüfen. Rollläden zunächst sperren. Erst nach Prüfung der konkreten Anlage, der Herstellerhinweise und der Stoppfunktion mit gesonderter Elternbestätigung erwägen. Keine selbstständige Motorsteuerung durch Kinder. Abnahme zuerst mit simulierten Geräten.

## M8 · Lokale KI mit messbarem Nutzen

> Ergänze einen optionalen lokalen Modelladapter für die Auswahl erlaubter Hilfestile. Das Modell bekommt nur den aktuellen Lernschritt, die Fehlversuchsklasse und freigegebene Vorlagen-IDs. Keine Rohdaten. Erlaube als Antwort nur eine passende ID aus der aktuellen Auswahl, keine weiteren Felder. Teste Ausfall, Timeout, zusätzliche Felder und ungeeignete IDs. Vergleiche Antwortqualität und Latenz mit der deterministischen Lektion und lasse die Funktion standardmäßig aus, wenn kein Zusatznutzen messbar ist.

**Erweiterungen danach** · Zweiter Agent für das kleine Einmaleins, getrennte Sitzungen je Pet, optional NFC-Figuren für den 3D-Drucker. NFC-Tags dienen höchstens der Auswahl lokal freigegebener Profile und enthalten weder ausführbare Anweisungen noch Berechtigungen. Ernährungsberatung, offener Chat, Marketplace und Cloud-Betrieb sind eigene Produktentscheidungen.
