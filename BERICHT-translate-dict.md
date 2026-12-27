# Bericht: neural-translate.html und learning-dictionary.html

Stand: 2026-12-27. Arbeitsordner: `E:\AI-COURSE-PLATTFORM\work\neural-wiki-repo\`. Quellen (nur gelesen): `audit\quellen-grab\06-TRANSLATOR9.html`, `09-LEARNING-DICTIONARY.html`. Keine bestehenden Dateien geändert.

## neural-translate.html (aus 06-TRANSLATOR9)

Geändert gegenüber Original:
- KI-Aufrufe nur über `NV.chat` aus `nv-api.js`. Übersetzer = `NV.MODELS[0]`, Reviewer = `NV.MODELS[1]` (Fallback auf 0, wenn nur ein Modell da ist).
- Originalaufrufe entfernt: gpt-4o-mini über `BACKEND_URL/api/chat`, Claude Haiku über `/claude/messages`. Kein Backend mehr, keine Schlüssel.
- Review-Schleife: Übersetzung, dann Review (Score 1-10), bei Score unter 8 Überarbeitung. Maximal 2 Review-Runden. Die letzte Fassung wird als ungeprüft markiert, wenn sie nach der Überarbeitung nicht mehr bewertet wurde.
- Prompts: nur der Nutzertext plus feste Anweisungen. Kein Verlauf, kein Zusatzkontext. Der Reviewer bekommt Original und Übersetzung; die Blöcke sind als Daten gekennzeichnet.
- Ausgabe nur per `textContent`/`value`, kein `innerHTML` mit Modelltexten. Score-Parsing mit Bereichsprüfung.
- Export als TXT oder Markdown (Dateiname ohne Modelltext). Enthält Hinweis-Text.
- Hinweis sichtbar (exakt der verlangte Wortlaut), dazu Fußzeile mit Datenhinweis.
- DE/EN-Umschaltung über Textobjekt `T`, `aria-label`s, Tastatur (Strg/Cmd+Enter), Skip-Link, `role=status`/`aria-live`.
- `<meta name="robots" content="noindex,nofollow">`, keine externen Skripte außer dem lokalen `nv-api.js`, kein Tracking.
- Theme: `data-theme` auf `<html>`, Schlüssel `kk-theme`. Kein localStorage für Schlüssel oder Texte.
- Mobil: einspaltig unter 760px, 16px Seitenrand.

Gefunden im Original (kritisch): Backend-URL `theserver-open-ai.replit.app` (Fremdserver, entfernt), GPT-Ausgabe per `innerHTML` in den Chatverlauf (XSS-Risiko), Chatverlauf ohne Export-Hinweis, Platzhalter-Footer mit Fake-Links (Features, Preise, Impressum) entfernt, Behauptung "Enterprise-Niveau" und "Quality guaranteed" entfernt.

## learning-dictionary.html (aus 09-LEARNING-DICTIONARY)

Fast unverändert im Aufbau und Stil, aber:
- Alle API-Inhalte per DOM-API und `textContent` eingefügt. Das Original nutzte `innerHTML` mit Template-Strings für `entry.word`, Definitionen und Beispiele. Wiktionary-HTML wird per inertem `DOMParser` in Klartext gewandelt.
- Audio-`src` nur bei `https:`-URLs.
- Hosts unverändert: `api.dictionaryapi.dev` und `en.wiktionary.org` (REST). Keine weiteren Hosts, keine Schlüssel.
- `meta robots noindex,nofollow`, keine externen Skripte, keine CDNs.
- Theme über `kk-theme` (vorher `dict-theme`), `data-theme` auf `<html>`.
- Mobiles Layout (Breakpoint 520px), Sticky-Header, Eingabelänge begrenzt auf 100 Zeichen.
- DE/EN-Umschaltung, Tastatur, `aria-pressed` an den Quellen-Tabs, `aria-live` für Ergebnisse.

## Prüfungen

- Inline-Script beider Dateien extrahiert, `node --check`: OK.
- `parseReview` isoliert getestet (Score-Formate, fehlendes FEEDBACK, Bereichsfehler): OK.
- Grep: kein `innerHTML` mit Fremd- oder Modelltext (nur noch Kommentar im Dictionary), keine OpenAI-/Gemini-/Mistral-/Claude-Aufrufe, keine Schlüssel-Muster.
- Keine Netzwerkaufrufe zu KI-Diensten ausgeführt. Kein Live-Smoke-Test: die Übersetzung wurde nicht gegen NVIDIA getestet, und es gibt kein jsdom/Browser im Lauf, daher kein DOM-Durchlauf der Schleife.

## Offene Punkte

1. Live-Smoke-Test der Übersetzung gegen den NV-Endpunkt (`nv-api.js`) noch offen, bitte im Browser prüfen: Übersetzung, Review, Export.
2. Der Endpunkt in `nv-api.js` (`glow-up-gemini.replit.app`) ist Fremdinfrastruktur; ob der Proxy für öffentliche Nutzung freigegeben ist, ist ungeklärt (401-Hinweis im Client).
3. Die Modellliste (Nemotron-IDs) stammt aus `nv-api.js`; ob `MODELS[1]` als Reviewer tatsächlich verfügbar ist, ist nicht geprüft.
4. Religiöse Texte: Der Hinweis zur menschlichen Prüfung steht sichtbar, ein Freigabe-Flow (Pflichtprüfung im Alexandria-Projekt) ist nicht eingebaut.
5. Die Fußzeile der Dictionary-Seite nennt die externen Quellen; das Wort wird an diese Quellen gesendet (steht so im Text).
6. Die Dateien liegen als untracked im Repo; nicht committed oder gepusht (nicht beauftragt).
