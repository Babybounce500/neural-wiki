# Neural Studio - Bericht

Quelle (nur gelesen): `E:\AI-COURSE-PLATTFORM\work\audit\quellen-grab\05-GAMMA-MONOLITH-LITE.html`

## Neu im Arbeitsordner
- `neural-studio.html` - Oberfläche (Tabs: Planung, Folien-Editor, Präsentation & Export), DE/EN, Hell/Dunkel (`kk-theme`), noindex.
- `neural-studio.js` - Planung per `NV.chat` (Nemotron), Folien-Editor, Präsentationsmodus, eigenständiger HTML-Export.
- `image-pipeline.js` - `ImagePipeline.search(query, {limit})` und `ImagePipeline.attributionText(item)` (Openverse + Wikimedia Commons).

## Übernommen (neu gebaut, nicht kopiert)
- Folienplan aus Thema oder eingefügtem Fachtext, JSON-Ausgabe, robustes Parsen (Code-Fences weg, `[...]` ausgeschnitten).
- Prompt-Regel: bei Quelltext nur dessen Fakten; ohne Text allgemeines Wissen ohne erfundene Zahlen/Quellen; Unsicheres mit `[VERIFY]`.
- Bildsuche aus Openverse und Commons, Lizenzfilter, Urheber/Lizenz/Link je Bild.
- Layouts (Titel, Stichpunkte, Stichpunkte + Bild), Themes (Dunkel, Hell, Papier), Vollbild-Präsentation mit Notizen.

## Weggelassen
- Kataloge und Linklisten, Website-Builder, Replit-App-Verweise, Login, DVAG-/Firmen-/Kundenbezüge.
- Gemini-Aufrufe (`callGemini`), Backend-Aufrufe (`/api/own-engine/slideshow`), Bildauswahl-Modal mit Gemini-Rerank.
- Der Slideshow-Export als iframe mit Modell-HTML (`blob:`-URL) ist ersetzt: Folien werden nur als Text und escapte Daten gerendert.

## Kritische Befunde in der Quelle
- Wikimedia-Lizenzfilter `/^(cc0|cc by|public domain|pdm)/i` lässt `CC BY-NC` und `CC BY-ND` durch (Präfix-Match). Neu: NC/ND werden ausgeschlossen.
- Slideshow-HTML wird vom Modell erzeugt und per iframe mit Blob-URL ausgeliefert, ohne Sandbox. Neu: kein Modell-HTML wird gerendert.
- Openverse-/Wikimedia-Ergebnisse werden mit `innerHTML` eingesetzt (Titel, Artist). Neu: nur `textContent`; Wikimedia-Artist-HTML wird per DOMParser als Text extrahiert.

## Tests (lokal, ohne Netz)
- `node --check` für `neural-studio.js`, `image-pipeline.js` bestanden.
- Sandbox-Test (vm, DOM-Stub, gemocktes fetch, Nemotron-Antwort gemockt): 24 Prüfungen bestanden. Abgedeckt: Modellwahl und Prompt, Parsen mit Code-Fence und Nachtext, https-Filter, NC-Ausschluss, Autor/Lizenz-Mapping, Escaping im Export (`</script>`, `<img onerror>`), Credits-Folie, keine http-URLs.
- Keine Live-Aufrufe an Nemotron, Openverse oder Commons (Auftrag: keine KI-Netzaufrufe).

## Offene Punkte
- Live-Smoke-Test mit Nemotron und mit Openverse/Commons im Browser noch nicht gemacht.
- Export-Pfad für Folien mit gewähltem Bild (`layout: image`) ist nicht im Test abgedeckt; Code geprüft, aber nicht ausgeführt.
- Parser schneidet bis zum letzten `]`. Schreibt das Modell nach dem Array noch eckige Klammern, schlägt das Parsen fehl (Fehlermeldung, kein Absturz).
- Folien-Text wird beim Export nicht gekürzt; sehr lange Stichpunkte können Folien überlaufen (`overflow:hidden`).
- `BERICHT-translate-dict.md` im Ordner stammt nicht von diesem Auftrag und wurde nicht angefasst.
- Nichts committed oder gepusht.
