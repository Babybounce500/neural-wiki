# Neural Docs: Bericht

Datei: `E:\AI-COURSE-PLATTFORM\work\neural-wiki-repo\neural-docs.html` (standalone, eine Datei, ca. 88 KB). Bestehende Dateien wurden nicht verändert. KI-Aufrufe nur über `nv-api.js` (NV.chat, NV.fillSelect). Einziger externer Code: JSZip 3.10.1 von cdnjs.

## Funktionen

**Editor**
- contenteditable A4-Seite (210 x 297 mm), Ränder umschaltbar (25/15/35 mm), Zoom 50–200 %, Seitenansicht ein/aus (Webansicht)
- Absatzformate: Normal, Überschrift 1–3, Zitat, Code
- Fett, Kursiv, Unterstrichen, Durchgestrichen; Schriftart; Schriftgröße (8–36 pt); Textfarbe
- Ausrichtung (links, zentriert, rechts, Blocksatz); Aufzählung, nummerierte Liste; Einzug
- Link (nur http(s) und mailto), Tabelle (Zeilen/Spalten-Dialog), Trennlinie, Bild (lokale Datei als Data-URL, max. 1,5 MB)
- Rückgängig/Wiederholen; Suchen und Ersetzen (Weiter, Ersetzen, Alle ersetzen, Groß-/Kleinschreibung)
- Wörter- und Zeichenzähler (mit und ohne Leerzeichen)
- Hell/Dunkel (localStorage `kk-theme`, `data-theme` auf `<html>`), Deutsch/Englisch umschaltbar (`nd-lang`)
- Tastenkürzel: Strg+B/I/U/Z/Y/S/F; Werkzeugleiste auf dem Handy scrollbar; KI-Panel wird auf schmalen Bildschirmen als Unterleiste gezeigt
- Robots-Meta `noindex,nofollow`, aria-labels

**Dokumente**
- Autosave in localStorage Schlüssel `nd-doc` (800 ms nach der letzten Änderung, zusätzlich Strg+S und beim Verlassen)
- Mehrere Dokumente: Liste, neu (über Vorlagen), öffnen, umbenennen, löschen mit Bestätigung
- Dokumenttitel im Kopf editierbar

**Vorlagen**: Leeres Dokument, Brief, Bericht, Besprechungsprotokoll (mit Tabelle), Lebenslauf (CV, nur Platzhalter wie [Name]), Angebot (mit Tabelle), Blogartikel

**KI-Workflow (Nemotron über nv-api.js)**
- Geltungsbereich: Auswahl oder ganzes Dokument (Dokumente über 20.000 Zeichen werden abgelehnt)
- Befehle: Umformulieren, Kürzen, Erweitern, Ton ändern (formell/freundlich/sachlich), Rechtschreibung & Grammatik, Zusammenfassen, Übersetzen (Zielsprache wählbar), Fortsetzen, Gliederung, Entwurf aus Stichpunkten, freie Anweisung mit Zusatzfeld
- Auswahl wird beim Markieren im Editor gemerkt (Range) und beim Einfügen wiederhergestellt
- Ergebnis streamt in ein bearbeitbares Feld „Nachher“, gegenüber steht „Vorher“. Buttons: Einfügen / Ersetzen / Verwerfen (bei Grammatik heißt Ersetzen „Übernehmen“). Nichts wird automatisch übernommen. Stopp-Button bricht ab.
- Sichtbarer Hinweis im Panel: „Text geht an NVIDIA (Testversion); keine personenbezogenen/vertraulichen Daten.“

**Sicherheit**
- Ein einziger Sanitizer (`cleanInto` / `cleanHTML`) für Editor-Inhalt, Paste, Import, Autosave und Export. Erlaubt sind p, h1–h3, ul, ol, li, strong, em, u, s, a (nur http/https/mailto), table, tr, td, th, br, blockquote, code, pre, img, hr sowie span für Schrift und Farbe. Alles andere wird entfernt, Scripts samt Inhalt.
- Img-Quellen: Data-URL nur für Rastergrafik (png, jpeg, gif, webp, bmp) oder https.
- KI-Ausgabe wird nur als Text in Absätze umgewandelt (textToHtml, escaped). Kein ungeprüftes innerHTML.

**Export**
- `.docx`: Office Open XML mit Absätzen, Überschriften 1–3, Fett/Kursiv/Unterstrichen/Durchgestrichen, Listen (Aufzählung und nummeriert, mehrere Ebenen), Tabellen, Trennlinie
- `.odt`: OpenDocument Text, mimetype als erste Datei unkomprimiert; Absätze, Überschriften, Textauszeichnung, Listen, Tabellen, Ausrichtung
- `.html` (eigenständig mit Mini-CSS), `.md` (Überschriften, Fett/Kursiv/Durchgestrichen, Listen, Zitate, Tabellen, Code, Links), `.txt`
- Drucken / PDF über window.print mit Druck-CSS (nur die A4-Seite)

**Import**: `.txt`, `.md`, `.html`, `.docx` (Text, Überschriften, einfache Listen). Import legt ein neues Dokument an.

## Geprüft

- `node --check` auf dem Inline-Script: bestanden
- Headless Chrome (lokal): Seite lädt, Initialisierung läuft (Modellliste, Übersetzung, Zähler)
- Laufzeit-Test in einer Kopie: Sanitizer entfernt Script, onerror und javascript:-Links; Tabellen, Listen, verschachtelte Listen, Schriftgröße und Ausrichtung bleiben erhalten. Export: Markdown, Text, docx und odt werden erzeugt. docx-document.xml, numbering.xml und odt-content.xml sind wohlgeformtes XML. odt beginnt mit mimetype.
- Keine Netzaufrufe an KI-Dienste ausgeführt. Kein Schlüssel, kein OpenAI/Gemini/Mistral.

## Bekannte Lücken

- **Nicht in Word oder LibreOffice geöffnet.** docx und odt wurden nur auf Wohlgeformtheit geprüft. Vor dem Live-Einsatz bitte in Word und LibreOffice testen.
- **KI-Panel nicht gegen die echte NVIDIA-Route getestet.** Kein Live-Aufruf gemacht (Vorgabe: keine Netzaufrufe zu KI-Diensten). Der Pfad über NV.chat ist nur per Code gelesen.
- Export: Bilder fehlen in docx und odt. Tabellen-Colspan wird im docx nicht übernommen. Schriftart und -farbe fehlen im docx und odt (nur Auszeichnung).
- Import docx: keine Tabellen, keine Bilder, keine Schriftfarben.
- Suchen: find nutzt window.find (Verhalten je Browser leicht unterschiedlich). Alle ersetzen arbeitet pro Textknoten, Treffer über Formatgrenzen hinweg werden nicht gefunden.
- Bilder: max. 1,5 MB, da alles im localStorage liegt (Limit ca. 5 MB gesamt). Bei vollem Speicher zeigt die Statusleiste „Speichern fehlgeschlagen“, die Änderung bleibt aber im Editor.
- Vorlagen nur auf Deutsch, UI-Labels DE/EN.
- Undo nach KI-Einfügen: über execCommand (insertHTML), sollte funktionieren, nicht in allen Browsern getestet.
- Zeitstempel und Mehrfachfenster: bei zwei offenen Tabs überschreibt der zuletzt speichernde Tab die Dokumente (kein Sync).
- Keine Fußzeilen, Seitenzahlen, Kopfzeilen, kein Inhaltsverzeichnis, keine Rechtschreibprüfung außer Browser-Spellcheck.
