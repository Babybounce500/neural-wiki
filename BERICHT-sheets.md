# Neural Sheets: Bericht

## Dateien

- `neural-sheets.html`: Oberfläche (Standalone, lädt `formula-engine.js`, `nv-api.js` und JSZip von cdnjs 3.10.1).
- `formula-engine.js`: eigener Tokenizer, rekursiver Abstieg-Parser, Auswerter, Arbeitsmappe mit Abhängigkeitsgraph. Kein `eval`, kein `new Function`. Browser: `window.NSFormula`, Node: `module.exports`.
- `neural-sheets-formula-tests.js`: Node-Tests für die Engine.
- `BERICHT-sheets.md`: dieser Bericht.

Bestehende Dateien wurden nicht verändert.

## Funktionen

**Raster und Bedienung**
- 26 Spalten (A bis Z, erweiterbar) x 200 Zeilen, Zeilen werden virtualisiert gerendert.
- Auswahl per Klick, Shift-Klick, Ziehen, Kopf-Klick für ganze Zeilen und Spalten.
- Bearbeitung in der Zelle (Doppelklick, F2, direktes Tippen) und in der Formelleiste.
- Tastatur: Pfeile, Umschalt+Pfeile, Enter, Tab, Entf, F2, Strg+C/X/V/Z/Y.
- Ziehpunkt zum Ausfüllen (Zahlenreihen fortgesetzt, Formeln mit relativem Verschieben).
- Spaltenbreite per Ziehen am Spaltenkopf.
- Zeilen und Spalten einfügen oder löschen. Bezüge in allen Formeln werden angepasst, Bezüge auf gelöschte Zellen ergeben `#BEZUG!`.
- Mehrere Blätter mit Tabs, Blätter hinzufügen und löschen.
- Format: fett, kursiv, Ausrichtung, Zellfarbe, Zahlenformat (Zahl, Prozent, Währung, Datum).
- Sortieren (A→Z, Z→A) und Filtern einer Spalte nach Text, Fixieren der ersten Zeile.
- Autosave im localStorage unter `ns-sheet`, alle Zugriffe in try/catch.
- DE/EN umschaltbar, Hell/Dunkel über `kk-theme` (`data-theme` auf `<html>`), `<meta name="robots" content="noindex,nofollow">`.

**Formeln**
- Zahlen, Texte, Zellbezüge (A1, $A$1), Bereiche (A1:B5), Blattbezüge (`Blatt!A1`, `'Blatt 2'!A1`).
- Operatoren `+ - * / ^ & = <> < > <= >=`, Prozent, Klammern. Rangfolge wie in Excel, `-2^2` ergibt 4.
- Funktionen: SUM, AVERAGE, MIN, MAX, COUNT, COUNTA, IF, AND, OR, NOT, ROUND, ABS, SQRT, POWER, MOD, CONCAT, CONCATENATE, LEFT, RIGHT, MID, LEN, UPPER, LOWER, TRIM, TEXT, TODAY, NOW, SUMIF, COUNTIF, AVERAGEIF, VLOOKUP, INDEX, MATCH, IFERROR.
- Deutsche Aliase: SUMME, MITTELWERT, ANZAHL, ANZAHL2, WENN, UND, ODER, NICHT, RUNDEN, WURZEL, POTENZ, REST, VERKETTEN, LINKS, RECHTS, TEIL, LÄNGE, GROSS, KLEIN, GLÄTTEN, HEUTE, JETZT, SUMMEWENN, ZÄHLENWENN, MITTELWERTWENN, SVERWEIS, VERGLEICH, WENNFEHLER.
- Dezimalkomma als Option (`decimalComma`), im UI bei Deutsch aktiv. Semikolon als Argumenttrenner ist immer erlaubt.
- Abhängigkeitsgraph mit Topologischer Sortierung. Zyklen (auch Selbstbezug) ergeben `#ZIRKEL!`, abhängige Zellen ebenfalls.
- Fehlerwerte: `#DIV/0!`, `#NAME?`, `#WERT!`, `#BEZUG!`, `#ZIRKEL!`, `#NV`, `#ZAHL!`, `#FEHLER!` (Syntax).

**KI-Seitenleiste (nur über nv-api.js, Modell aus `NV.MODELS`)**
- Formel aus Beschreibung: Modell soll nur eine Formel liefern. Sie wird vom eigenen Parser geprüft, Vorschau mit Ergebnis, dann Übernehmen. An das Modell gehen nur Beschreibung und Zieladresse.
- Formel erklären: nur der Formeltext der aktiven Zelle.
- Fehler finden: Werte der gewählten Zellen (max. 200).
- Spalte ausfüllen: Batches zu 10 Zeilen, Fortschrittsanzeige, Abbrechen per AbortController, Vorschläge mit Übernehmen oder Verwerfen. Modellantwort wird als JSON-Array mit Längenprüfung gelesen.
- Daten bereinigen: nur Vorschläge, nichts wird automatisch geändert.
- Diagramm vorschlagen: Typ Balken, Linie oder Torte, dann „Diagramm erstellen“.
- Tabelle aus Text: Modell liefert CSV, Vorschau, Schreiben nur nach Bestätigung.
- Sichtbarer Hinweis: „Gewählte Zellen gehen an NVIDIA (Testversion); keine personenbezogenen oder vertraulichen Daten.“
- Alle Zellwerte und Modellausgaben werden nur über `textContent` angezeigt. Im Quelltext gibt es kein `innerHTML`.

**Diagramme**
- Balken, Linie und Torte als SVG, selbst gezeichnet, ohne Fremdbibliothek. Erste Textspalte wird als Beschriftung verwendet.

**Import und Export**
- Import: CSV, TSV, TXT (Trenner automatisch erkannt), XLSX (JSZip, Werte und Formeln).
- Export: CSV (Semikolon, UTF-8 mit BOM), TSV, XLSX (echtes Office Open XML mit Inline-Strings, Formeln, Schrift, Zahlenformate, Zellfarbe, Ausrichtung, Fixierung), ODS (OpenDocument, mit `of:=`-Formeln).
- CSV und TSV schützen Textzellen, die mit `= + - @` oder Tab/CR beginnen, durch ein vorangestelltes `'`.
- Drucken über eine Druckansicht mit allen Zeilen.

## Testergebnis

Syntax:
- `node --check formula-engine.js`: OK
- `node --check nv-api.js`: OK
- Inline-Skript aus `neural-sheets.html` per `node --check`: OK

Formel-Tests (`node neural-sheets-formula-tests.js`):
- **116 von 116 bestanden, 0 fehlgeschlagen.** Exit-Code 0.
- Abgedeckt sind Tokenizer und Parser, Fehlerfälle, Rangfolge, alle Funktionen inkl. deutscher Aliase, Kriterien mit Platzhaltern, VLOOKUP und MATCH (exakt und näherungsweise), Blattbezüge, Neuberechnung nach Änderung, Zirkelbezug, Zeilen einfügen und löschen mit Bezugsanpassung, Sortieren, JSON-Rundreise, Formaterhalt und ein Test, dass der Quelltext kein `eval` und kein `new Function` enthält.

Sicherheitsprüfung per Suche: kein `innerHTML` und kein `eval` in den Dateien. Externe Ressourcen: nur das JSZip-Skript von cdnjs in fester Version.

Ein Netzwerkaufruf zu KI-Diensten wurde nicht ausgeführt, wie vorgegeben.

## Bekannte Lücken

- **Nicht im Browser ausgeführt.** Die Oberfläche wurde nur syntaktisch geprüft. Ein Lauf mit echtem Browser (Ziehpunkt, Ziehen mit Maus, Tastatur, Diagramme, Export) steht aus.
- **XLSX- und ODS-Export und XLSX-Import sind ungetestet** gegen echte JSZip-Ausführung und gegen Excel oder LibreOffice.
- **Sortieren** verschiebt Zeilen, relative Bezüge in verschobenen Formeln werden nicht angepasst.
- **INDEX** mit nur einer Zeilenangabe bei mehrspaltigem Bereich liefert Spalte 1, nicht die ganze Zeile.
- Keine Array-Formeln, keine Schnittmengenlogik (Implicit Intersection) bei Bereichen in Einzelwertpositionen. Ergebnis ist dann `#WERT!`.
- Datumsfunktionen beschränken sich auf TODAY, NOW und TEXT.
- Beim XLSX-Import werden Formatierungen nicht übernommen, nur Werte und Formeln. Formeln mit Funktionen außerhalb der Liste ergeben `#NAME?`.
- Die Neuberechnung ist vollständig, nicht inkrementell. Die Kantenbildung ist quadratisch in der Zahl der Formeln. Für einige tausend Formeln ist das in Ordnung, für sehr große Mappen nicht.
- Filter und Fixierung werden nicht im Autosave gespeichert. Ein Filter wird beim Sortieren oder Einfügen aufgehoben.
- Ziehpunkt füllt nur nach unten und rechts.
- Undo speichert Snapshots der gesamten Mappe (max. 50 Stufen).
- Die Dezimalkomma-Option wirkt nur auf neue Eingaben und den Parser, bestehende Rohwerte werden nicht umgeschrieben.
