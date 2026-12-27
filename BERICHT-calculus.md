# Bericht: calculus.html (Orbitron Calculus) -> neural-calculus.html (Nemotron)

Original: `C:\Users\Fujitsu\Downloads\calculus.html` (nur gelesen, unverändert).
Neu: `neural-calculus.html` im selben Ordner (Standalone-Seite, nutzt `nv-api.js`).

## 1. Review des Originals

**Tabs und Funktionen**
- **Chat:** Streaming-Antwort, Bild-Anhang (Vision), Audio-Anhang (Voxtral-Transkription), Verlauf in localStorage, Scientific Mode (lokaler Rechner + LLM-Zweitprüfung), Graph-Befehle im Chat, Graph-Kontext-Übergabe.
- **Code:** Fill-in-the-Middle über `/mistral/fim/completions` (Codestral).
- **Tools:** OCR (`/mistral/ocr`, Fallback Gemini), Sprachtranskription (`/mistral/audio/transcriptions`, Fallback Gemini), Agenten (`/mistral/agents`), Kontext-Bibliotheken (`/mistral/libraries`).
- **Graph:** Plotter für Funktion, implizit, polar, parametrisch; Beispiel-Presets; PNG-Export. Läuft lokal, ohne KI.
- **Sidebar:** Modell-Dropdown, Module-Dock (öffnet Texas-AI.html, Taschenrechner.html usw.), Formel-Schnelltest (lädt formeln-basic.html und formeln-upgrade.html).

**Provider-Schicht**
- Alle Aufrufe gehen über einen eingebetteten API-Client mit `window.API_BASE_URL = https://glow-up-gemini.replit.app`: `postJSON`, `getJSON`, `postForm`, `streamOpenAICompatible`, sowie Claude- und Gemini-Helfer.
- Mistral-spezifisch: `API.chatMistral`, `API.mistral.*` (models, fim, ocr, transcribe, moderate, agents, libraries), `GET /mistral/models` für das Dropdown, Codestral-Modellname im Code-Tab, Mistral-Namenspräfixe im Dropdown-Filter.
- Ungenutzte Helfer im Original: `chatOpenAI`, `chatGroq`, `claudeMessage`, `geminiInlineContent`, `geminiInteraction`, Veo- und Speech-Aufrufe, Google Maps.

**Fehlende Abhängigkeiten im Ordner**
- `calculator-engine.js`, `graph-engine.js`, `scientific-verifier.js` fehlen. Der Graph-Tab und der Scientific Mode waren damit ohne die Dateien nicht lauffähig.
- `manifest.webmanifest`, Icons und `sw.js` fehlen (PWA-Verweise).
- `formeln-basic.html`, `formeln-upgrade.html`, `Texas-AI.html` u. a. fehlen.

**Qualität und Sicherheit**
- Modelltext wird per `innerHTML` bzw. `marked.parse` ohne Bereinigung eingefügt (XSS-Risiko bei Modellausgabe).
- `marked` ist ohne feste Version geladen (`cdn.jsdelivr.net/npm/marked/`), keine SRI bei allen CDN-Skripten.
- Laut Kopfkommentar liegen die Provider-Schlüssel nur serverseitig im Proxy; im Client steht keiner. Werte wurden nicht ausgegeben.
- Personenbezogene Angaben in der Sidebar ("Daniel", "REPLIT-PUSH") und ein Hub-Link auf `/index.html`.
- Kein Hinweis für Nutzer, dass Eingaben an einen externen Dienst gehen.

## 2. Umbau

**Provider**
- Alle KI-Aufrufe laufen über `NV.chat` aus `nv-api.js`. Modell-Dropdown über `NV.fillSelect`. Streaming über `onToken` (kumulativer Text). Abbrechen über `AbortController` (Stop-Taste).
- Temperatur- und Max-Tokens-Regler ergänzt (im Original nicht vorhanden). Max-Tokens auf 200..32000 begrenzt, passend zum Client.
- Bildanalyse (Vision) mit `NV.MODELS[0]` über eigenen `fetch` an `NV.ENDPOINT` im gleichen Body-Format. `nv-api.js` wurde nicht verändert.

**Ersatz der Mistral-Funktionen**
| Original | Neu |
|---|---|
| Codestral FIM | Chat-Prompt: nur fehlenden Code zwischen PRÄFIX und SUFFIX, Code-Fences werden entfernt |
| OCR (Mistral OCR) | Bildanalyse mit Vision-Modell, Markdown-Ausgabe. **Ungetestet.** |
| Sprachtranskription (Voxtral) | Kachel deaktiviert mit Hinweis, Audio-Icon im Chat entfernt |
| Agenten (serverseitig) | Lokale Persona-Vorlagen (Name, Systemprompt) in localStorage, im Chat wählbar |
| Kontext-Bibliotheken (serverseitig) | Lokale Bibliothek: Text einfügen oder .txt/.md laden, Abschnitte, BM25 im Browser, beste 3 bis 5 Abschnitte als Kontext mit Quellenhinweis `[n]` |
| Moderation | entfernt (nicht verdrahtet) |
| Gemini- und Claude-Aufrufe | entfernt (Fallbacks für OCR und Transkription, Wolfram-Route) |
| Module-Dock, Formel-Schnelltest | entfernt (Zieldateien fehlen im Ordner) |

**Scientific Mode**
- Der Verifier-Datei fehlte, daher eigener sicherer Rechner (Parser ohne `eval`, feste Funktionsliste).
- Reine Zahlenausdrücke werden lokal berechnet. Nemotron rechnet unabhängig per JSON-Antwort, und das Ergebnis wird verglichen (stimmt überein, weicht ab, nicht lesbar).
- Die Typen "Umrechnung" und "Gleichungsvergleich" aus dem Original entfallen.

**Graph-Tab**
- Graph-Zeichnung, Presets, Export und Chat-Befehl bleiben erhalten. Die Auswertung übernimmt der neue Rechner (`window.OrbitronGraphEngine`), der die fehlende `graph-engine.js` ersetzt.

**Härtung**
- Modelltext nur über `marked.parse` -> DOM-Whitelist -> Textknoten. Erlaubt sind nur Textformatierungen und Tabellen. `img`, `script`, `iframe`, Formulare und Ähnliches werden entfernt. Links nur http/https, mit `rel="noopener noreferrer nofollow"`.
- Festgepinnte CDN-Versionen mit SRI: marked 12.0.2, highlight.js 11.8.0, Font Awesome 6.4.0. Hashes aus den echten Dateien berechnet.
- `<meta name="robots" content="noindex,nofollow">`.
- Hinweis sichtbar: "Eingaben gehen an NVIDIA (Testversion); keine personenbezogenen/vertraulichen Daten."
- Kein localStorage für Schlüssel (es gibt keine). Gespeichert werden nur Chats, Personas, Bibliotheken, Theme und Einstellungen.
- Hell/Dunkel über localStorage `kk-theme`.
- PWA-, Service-Worker- und Manifest-Verweise entfernt. Titel "Neural Calculus · Nemotron".

## 3. Prüfung

- `node --check` auf dem extrahierten Inline-Script: **OK**.
- Rechner-Tests (node, 30 Fälle): Funktionen, Klammern, Potenz-Assoziativität, implizite Kurven, Fehler bei unbekannten Variablen, Abweisung von Code-Injection, lokale Arithmetik. **Alle bestanden.**
- Bausteine (Chunking, BM25-Suche): getestet.
- Headless-Edge/Chrome mit Stub für `marked`/`hljs` und gefälschtem `NV.chat` (kein Netzwerk zu KI-Diensten):
  - Init läuft fehlerfrei, Graph zeichnet zwei Kurven.
  - Sanitizer entfernt `img`, `script` und `javascript:`-Links und behält sichere Links und Code-Toolbar.
  - Rechnung: lokal plus Zweitrechnung. Streaming, Abbruch über Stop-Taste, FIM, Persona und Bibliothekskontext funktionieren.
- **Nicht getestet:** keine Live-Aufrufe an Nemotron (laut Auftrag). Bildanalyse (Vision) und OCR sind ungetestet. Ebenso die `nv-api.js`-Antwort in echter Umgebung.

## 4. Offene Punkte

- Live-Test nach Deploy: Chat-Streaming und Vision-Aufruf (`nvVision`) einmal durchklicken.
- Alte Verläufe aus dem Original (localStorage-Key `mistral_chats_v2`) werden nicht übernommen (neuer Key `nc_chats_v1`).
- Die Datei ist nicht committed (kein Auftrag zum Pushen).
