# 05 · Technische Quellen

Stand der Vorbereitung 22.12.2026. Branches können sich ändern. Für reproduzierbare Builds den tatsächlich benutzten Commit oder Paketstand in STATUS.md ergänzen.

## Salesforce

- [Offizielles Repository](https://github.com/salesforce/agentscript) · Tooling, Paketnamen, Parser, Compiler, Trennung von Sprache und Runtime. Apache-2.0-Lizenz im Repository prüfen und bei Weitergabe beachten.
- [Sprachspezifikation](https://github.com/salesforce/agentscript/blob/main/SPEC.md) · Variablen, start_agent, subagent, before_reasoning, Aktionen und Übergänge.
- [SDK-README](https://github.com/salesforce/agentscript/blob/main/packages/agentforce/README.md) · Einstieg für TypeScript. Interne und öffentliche Paketnamen unterscheiden.
- [Issue 35](https://github.com/salesforce/agentscript/issues/35) · Historischer Importfehler bei einer Paketversion. Keine Aussage über die heutige Verfügbarkeit.
- [Agent Script Language Characteristics](https://developer.salesforce.com/docs/ai/agentforce/guide/ascript-lang.html) · Unterschied zwischen deterministischen Operationen und Anweisungen an ein Sprachmodell.

## Orientierung für die Mathematikübungen

- [ANTON, Mathematik Klasse 1](https://anton.app/de/lernen/mathematik-1-klasse/thema-03-zahlen-bis-20/uebungen-01-zahlen-bis-20/) und [ANTON-Überblick](https://anton.app/de/) · Anregung für den Zahlenraum, kurze Übungsreihen, direkte Rückmeldungen, Hilfen und abschaltbare Belohnungen. Aufgaben, Texte, Belohnungsregeln und Oberfläche sind eigene lokale Umsetzungen. Kein Abruf von ANTON zur Laufzeit.

## M5Stack und XiaoZhi

- [Hersteller-Repository](https://github.com/m5stack/StackChan) · Hardware, Firmware und mögliche Verzögerungen zwischen Produkt und Quelltext.
- [Firmwarelizenz](https://github.com/m5stack/StackChan/blob/main/firmware/LICENSE) und [Board Support Package](https://github.com/m5stack/StackChan-BSP) · Grundlage einer späteren Prüfung eigener Firmware. [Issue 134](https://github.com/m5stack/StackChan/issues/134) beschreibt Grenzen der veröffentlichten Herstelleranmeldung.
- [Herstellerdokumentation](https://docs.m5stack.com/en/StackChan/) · Onlineupdates und autonome Bewegungen im AI-Agent-Modus.
- [Projektkonfiguration](https://github.com/m5stack/StackChan/blob/main/firmware/main/Kconfig.projbuild) · Getrennte Endpunkte für StackChan-Dienste und den Assistenten.
- [Firmwareabhängigkeiten](https://github.com/m5stack/StackChan/blob/main/firmware/repos.json) · Vor dem Test die verwendete XiaoZhi-Revision prüfen.
- [XiaoZhi-WebSocket-Protokoll](https://github.com/78/xiaozhi-esp32/blob/main/docs/websocket.md) · hello, JSON, Audio, Binärvarianten und Sitzungsablauf. Die lokale Fixture ist ein synthetisches Beispiel.
- [Community-Projekt mit offizieller Firmware 1.5.1](https://github.com/velikiy099/stackchan-customize) · Beispiel für Custom OTA URL und lokale Brücke unter macOS. Weder ein Windows-Nachweis noch eine Zusage für andere Versionen. Dessen externe KI-Dienste, Kamera- und CLI-Integration sind für Finn nicht vorgesehen.

## Lokale Sprachkomponenten zur Evaluation

- [faster-whisper](https://github.com/SYSTRAN/faster-whisper) · Spracherkennung am PC.
- [Piper](https://github.com/OHF-Voice/piper1-gpl) · Lokale Sprachsynthese. Code- und Stimmenlizenzen separat prüfen.

## Spätere Haussteuerung

- Home Assistant dokumentiert [Licht](https://www.home-assistant.io/integrations/light/) und [Rollläden](https://www.home-assistant.io/integrations/cover/). Die konkrete Installation und ihre Sicherheit müssen separat bewertet werden.
