/* Node-Tests fuer formula-engine.js (Parser, Auswertung, Abhaengigkeiten, Zirkelbezug).
 * Ausfuehren: node neural-sheets-formula-tests.js
 */
'use strict';
var fs = require('fs');
var path = require('path');
var NS = require(path.join(__dirname, 'formula-engine.js'));

var passed = 0, failed = 0, failures = [];
function check(name, actual, expected) {
  var a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a === e) { passed++; }
  else { failed++; failures.push(name + ': erwartet ' + e + ', erhalten ' + a); }
}
function isErrCode(v, code) { return NS.isErr(v) && v.code === code; }
function checkErr(name, v, code) {
  if (isErrCode(v, code)) passed++;
  else { failed++; failures.push(name + ': erwartet Fehler ' + code + ', erhalten ' + (NS.isErr(v) ? v.code : JSON.stringify(v))); }
}

// Testdaten fuer reine Formeltests: A1=10 A2=20 A3=30 B1="Hallo" B2=TRUE C1="x" C2="y"
var DATA = { '0,0': 10, '0,1': 20, '0,2': 30, '1,0': 'Hallo', '1,1': true, '2,0': 'x', '2,1': 'y', '3,0': 0 };
function get(sheet, c, r) {
  var v = DATA[c + ',' + r];
  return v === undefined ? null : v;
}
function ev(src) { return NS.evalFormula(src, { get: get, now: function () { return new Date(Date.UTC(2026, 11, 27, 12, 30, 15)); } }); }

// ---------- Tokenizer / Parser ----------
check('tokenize Zahl und Operator', NS.tokenize('1+2').map(function (t) { return t.type; }), ['num', 'op', 'num']);
check('parse Fehler bei offener Klammer', (function () { try { NS.parse('(1+2'); return 'ok'; } catch (e) { return e.name; } })(), 'ParseError');
check('parse Fehler bei unbekanntem Zeichen', (function () { try { NS.parse('1 $ 2'); return 'ok'; } catch (e) { return e.name; } })(), 'ParseError');
check('parse Fehler bei Text ohne Ende', (function () { try { NS.parse('"abc'); return 'ok'; } catch (e) { return e.name; } })(), 'ParseError');
checkErr('Syntaxfehler in evalFormula', ev('=1+'), NS.ERRORS.SYNTAX);

// ---------- Arithmetik und Rangfolge ----------
check('Punkt vor Strich', ev('=2+3*4'), 14);
check('Klammern', ev('=(2+3)*4'), 20);
check('Potenz rechtsoffen wie Excel links', ev('=2^3'), 8);
check('Vorzeichen vor Potenz: -2^2 = 4', ev('=-2^2'), 4);
check('Prozent', ev('=50%'), 0.5);
check('Prozent in Rechnung', ev('=200*10%'), 20);
checkErr('Division durch Null #DIV/0!', ev('=1/0'), NS.ERRORS.DIV0);
checkErr('Division durch leere Zelle', ev('=5/D9'), NS.ERRORS.DIV0);
check('Leere Zelle zaehlt als 0', ev('=A9+5'), 5);
check('Text in Rechnung #WERT!', isErrCode(ev('=B1+1'), '#WERT!'), true);
check('Zahl als Text wird gewandelt', ev('="3"+4'), 7);
check('Verkettung &', ev('="Ab"&"cd"'), 'Abcd');
check('Verkettung mit Zahl', ev('="N"&12'), 'N12');
check('Vergleich gleich (Text, ohne Gross/Klein)', ev('="ab"="AB"'), true);
check('Vergleich kleiner', ev('=3<5'), true);
check('Vergleich ungleich', ev('=3<>3'), false);
check('Vergleich <=', ev('=5<=5'), true);
check('Vergleich >=', ev('=4>=5'), false);
check('Stringvergleich', ev('="a"<"b"'), true);
check('Bool TRUE/FALSE', ev('=TRUE'), true);
check('Fehlerliteral', isErrCode(ev('=#NV'), '#NV'), true);

// ---------- Zellbezuege und Bereiche ----------
check('Zellbezug A1', ev('=A1'), 10);
check('Absoluter Bezug $A$2', ev('=$A$2'), 20);
check('Summe Bereich', ev('=SUM(A1:A3)'), 60);
check('Bereich rueckwaerts', ev('=SUM(A3:A1)'), 60);
check('Bereich als Einzelwert #WERT!', isErrCode(ev('=A1:A3'), '#WERT!'), true);
checkErr('Unbekannter Name #NAME?', ev('=FOO(1)'), NS.ERRORS.NAME);
checkErr('Unbekannte Zelle als Name #NAME?', ev('=XYZ'), NS.ERRORS.NAME);

// ---------- Funktionen ----------
check('SUM', ev('=SUM(1,2,3)'), 6);
check('SUMME deutsch', ev('=SUMME(A1:A3;5)'), 65);
check('AVERAGE', ev('=AVERAGE(A1:A3)'), 20);
check('MITTELWERT deutsch', ev('=MITTELWERT(A1:A2)'), 15);
checkErr('AVERAGE leer #DIV/0!', ev('=AVERAGE(D5:D6)'), NS.ERRORS.DIV0);
check('MIN', ev('=MIN(A1:A3,5)'), 5);
check('MAX', ev('=MAX(A1:A3)'), 30);
check('COUNT zaehlt Zahlen', ev('=COUNT(A1:B2)'), 2);
check('COUNTA zaehlt nicht-leere', ev('=COUNTA(A1:C2)'), 6);
check('IF wahr', ev('=IF(A1>5;"gross";"klein")'), 'gross');
check('IF falsch', ev('=WENN(A1>50;"gross";"klein")'), 'klein');
check('IF lazy: Fehler im ungenutzten Zweig', ev('=IF(TRUE;1;1/0)'), 1);
check('AND', ev('=AND(A1>5;A2>5)'), true);
check('OR', ev('=OR(A1>50;A2>50)'), false);
check('NOT', ev('=NICHT(TRUE)'), false);
check('ROUND kaufmaennisch', ev('=ROUND(2.5;0)'), 3);
check('ROUND negativ', ev('=ROUND(-2.5;0)'), -3);
check('ROUND 2 Stellen', ev('=ROUND(3.14159;2)'), 3.14);
check('ABS', ev('=ABS(-7)'), 7);
check('SQRT', ev('=SQRT(16)'), 4);
checkErr('SQRT negativ #ZAHL!', ev('=SQRT(-1)'), NS.ERRORS.NUM);
check('POWER', ev('=POWER(2;10)'), 1024);
check('MOD negativ wie Excel', ev('=MOD(-3;2)'), 1);
checkErr('MOD durch 0', ev('=MOD(3;0)'), NS.ERRORS.DIV0);
check('CONCATENATE', ev('=CONCATENATE("a";1;TRUE)'), 'a1TRUE');
check('LEFT/RIGHT/MID', ev('=LEFT("Neural";3)&RIGHT("Neural";2)&MID("Neural";2;2)'), 'Neualeu');
check('LEN', ev('=LEN("abcd")'), 4);
check('UPPER/LOWER', ev('=UPPER("ab")&LOWER("CD")'), 'ABcd');
check('TRIM', ev('=TRIM("  a   b  ")'), 'a b');
check('TEXT Dezimal EN', ev('=TEXT(3.14159;"0.00")'), '3.14');
check('TEXT Dezimal DE mit Tausender', ev('=TEXT(1234.5;"#.##0,00")'), '1.234,50');
check('TEXT Prozent', ev('=TEXT(0.256;"0%")'), '26%');
check('TEXT Datum', ev('=TEXT(TODAY();"DD.MM.YYYY")'), '27.12.2026');
check('TODAY ganzzahlig', ev('=TODAY()'), Math.floor(NS.dateToSerial(new Date(Date.UTC(2026, 11, 27, 12, 30, 15)))));
check('NOW Bruchteil', ev('=NOW()') > ev('=TODAY()'), true);
check('SUMIF mit Kriterium >', ev('=SUMIF(A1:A3;">15")'), 50);
check('SUMIF mit Summenbereich', ev('=SUMIF(C1:C2;"x";A1:A2)'), 10);
check('COUNTIF Text Wildcard', ev('=COUNTIF(B1:C2;"H*")'), 1);
check('ZAEHLENWENN deutsch', ev('=ZÄHLENWENN(A1:A3;"<=20")'), 2);
check('AVERAGEIF', ev('=AVERAGEIF(A1:A3;">=20")'), 25);
check('VLOOKUP exakt', ev('=VLOOKUP("y";C1:C2;1;FALSE)'), 'y');
check('SVERWEIS deutsch exakt', ev('=SVERWEIS("y";C1:C2;1;0)'), 'y');
checkErr('VLOOKUP nicht gefunden #NV', ev('=VLOOKUP("zz";C1:C2;1;FALSE)'), NS.ERRORS.NA);
checkErr('VLOOKUP Spalte zu gross #BEZUG!', ev('=VLOOKUP("x";C1:C2;5;FALSE)'), NS.ERRORS.REF);
check('INDEX', ev('=INDEX(A1:A3;2)'), 20);
check('INDEX zweidimensional', ev('=INDEX(A1:B2;2;2)'), true);
check('MATCH exakt', ev('=MATCH(30;A1:A3;0)'), 3);
check('VERGLEICH approx', ev('=VERGLEICH(25;A1:A3;1)'), 2);
checkErr('MATCH nicht gefunden', ev('=MATCH(99;A1:A3;0)'), NS.ERRORS.NA);
check('IFERROR faengt Fehler', ev('=IFERROR(1/0;"leer")'), 'leer');
check('WENNFEHLER durchreichen', ev('=WENNFEHLER(5;0)'), 5);
check('Dezimalkomma ohne Option ist Trennzeichen (Syntaxfehler)', NS.isErr(NS.evalFormula('=1,5+1', { get: get })), true);
check('Dezimalkomma mit Option', NS.parse('1,5+1', { decimalComma: true }).l.v, 1.5);

// ---------- Unparse / Umschreiben ----------
check('unparse Rangfolge', NS.unparse(NS.parse('(1+2)*3')), '(1+2)*3');
check('unparse bleibt korrekt', NS.unparse(NS.parse('1+2*3')), '1+2*3');
check('shiftFormulaText relativ', NS.shiftFormulaText('=A1+$B$1', 1, 1), '=B2+$B$1');
check('shiftFormulaText bis #BEZUG!', NS.shiftFormulaText('=A1', 0, -1), '=#BEZUG!');
check('collectRefs Bereich', NS.collectRefs(NS.parse('SUM(A1:B2)+C3'), 'Sheet1').length, 2);

// ---------- Arbeitsmappe: Abhaengigkeiten, Reihenfolge, Zirkel ----------
(function () {
  var b = new NS.Book();
  b.addSheet('Sheet1');
  b.setRaw('Sheet1', 0, 0, '2');      // A1
  b.setRaw('Sheet1', 0, 1, '=A1*3');  // A2 = 6
  b.setRaw('Sheet1', 0, 2, '=A2+A1'); // A3 = 8
  b.setRaw('Sheet1', 1, 0, '=SUMME(A1:A3)'); // B1 = 16 (haengt von A3 ab, Reihenfolge!)
  b.recalc();
  check('Abhaengigkeit A2', b.valueAt('Sheet1', 0, 1), 6);
  check('Kette A3', b.valueAt('Sheet1', 0, 2), 8);
  check('Bereich ueber Kette B1', b.valueAt('Sheet1', 1, 0), 16);
  b.setRaw('Sheet1', 0, 0, '10');
  b.recalc();
  check('Neuberechnung nach Aenderung: B1 = 10+30+40', b.valueAt('Sheet1', 1, 0), 80);
  check('Neuberechnung A3 = 40', b.valueAt('Sheet1', 0, 2), 40);

  var z = new NS.Book();
  z.addSheet('Sheet1');
  z.setRaw('Sheet1', 0, 0, '=B1+1');
  z.setRaw('Sheet1', 1, 0, '=A1+1');
  z.setRaw('Sheet1', 2, 0, '=A1*2');  // haengt an Zirkel
  z.recalc();
  checkErr('Zirkelbezug A1', z.valueAt('Sheet1', 0, 0), NS.ERRORS.CIRC);
  checkErr('Zirkelbezug B1', z.valueAt('Sheet1', 1, 0), NS.ERRORS.CIRC);
  checkErr('Abhaengiger von Zirkel', z.valueAt('Sheet1', 2, 0), NS.ERRORS.CIRC);

  var s = new NS.Book();
  s.addSheet('Sheet1');
  s.setRaw('Sheet1', 0, 0, '=A1+1');
  s.recalc();
  checkErr('Selbstbezug #ZIRKEL!', s.valueAt('Sheet1', 0, 0), NS.ERRORS.CIRC);

  var m = new NS.Book();
  m.addSheet('Daten'); m.addSheet('Summen');
  m.setRaw('Daten', 0, 0, '5');
  m.setRaw('Summen', 0, 0, '=Daten!A1*2');
  m.setRaw('Summen', 0, 1, "='Daten'!A1+1");
  m.recalc();
  check('Blattbezug', m.valueAt('Summen', 0, 0), 10);
  check('Blattbezug quotiert', m.valueAt('Summen', 0, 1), 6);
  m.setRaw('Daten', 0, 0, '7');
  m.recalc();
  check('Blattbezug nach Aenderung', m.valueAt('Summen', 0, 0), 14);

  var rf = new NS.Book();
  rf.addSheet('Sheet1');
  rf.setRaw('Sheet1', 0, 0, '=NICHTDA!A1');
  rf.recalc();
  checkErr('Unbekanntes Blatt #BEZUG!', rf.valueAt('Sheet1', 0, 0), NS.ERRORS.REF);

  // Zeile einfuegen verschiebt Bezuege
  var ins = new NS.Book();
  ins.addSheet('Sheet1');
  ins.setRaw('Sheet1', 0, 0, '1');   // A1
  ins.setRaw('Sheet1', 0, 1, '2');   // A2
  ins.setRaw('Sheet1', 1, 0, '=SUM(A1:A2)');  // B1
  ins.setRaw('Sheet1', 1, 1, '=A2*10');       // B2
  ins.recalc();
  ins.structural('Sheet1', 'row', 1, 1);  // Zeile vor Zeile 2 einfuegen
  check('Einfuegen: Wert verschoben', ins.valueAt('Sheet1', 0, 2), 2);
  check('Einfuegen: Summe erweitert', ins.valueAt('Sheet1', 1, 0), 3);
  check('Einfuegen: Formel nachgezogen', ins.valueAt('Sheet1', 1, 2), 20);
  check('Einfuegen: Zeilenzahl', ins.sheet('Sheet1').rows, 201);

  // Zeile loeschen, Bezug auf geloeschte Zelle wird #BEZUG!
  var del = new NS.Book();
  del.addSheet('Sheet1');
  del.setRaw('Sheet1', 0, 0, '1');
  del.setRaw('Sheet1', 0, 1, '2');
  del.setRaw('Sheet1', 0, 2, '3');
  del.setRaw('Sheet1', 1, 0, '=A2*2');
  del.setRaw('Sheet1', 1, 2, '=A3*2');
  del.recalc();
  del.structural('Sheet1', 'row', 1, -1);  // Zeile 2 loeschen
  checkErr('Loeschen: Bezug auf geloeschte Zelle', del.valueAt('Sheet1', 1, 0), NS.ERRORS.REF);
  check('Loeschen: verbleibender Bezug (ehemals B3, jetzt B2)', del.valueAt('Sheet1', 1, 1), 6);

  // Sortieren
  var so = new NS.Book();
  so.addSheet('Sheet1');
  so.setRaw('Sheet1', 0, 0, 'b'); so.setRaw('Sheet1', 1, 0, '2');
  so.setRaw('Sheet1', 0, 1, 'a'); so.setRaw('Sheet1', 1, 1, '3');
  so.setRaw('Sheet1', 0, 2, 'c'); so.setRaw('Sheet1', 1, 2, '1');
  so.recalc();
  so.sortRange('Sheet1', 0, 0, 1, 2, 1, true);
  check('Sortieren aufsteigend nach Spalte B', [so.valueAt('Sheet1', 0, 0), so.valueAt('Sheet1', 0, 1), so.valueAt('Sheet1', 0, 2)], ['c', 'b', 'a']);

  // Serialisierung
  var js = JSON.parse(JSON.stringify(m.toJSON()));
  var back = NS.Book.fromJSON(js);
  check('JSON Rundreise Formel', back.valueAt('Summen', 0, 0), 14);
  check('JSON Rundreise Blattnamen', back.sheets.map(function (x) { return x.name; }), ['Daten', 'Summen']);

  // Format bleibt erhalten, auch bei leerer Zelle
  var f = new NS.Book();
  f.addSheet('Sheet1');
  f.setFmt('Sheet1', 0, 0, { b: true });
  f.setRaw('Sheet1', 0, 0, '');
  check('Format bleibt bei leerer Zelle', f.getCell('Sheet1', 0, 0).fmt.b, true);
})();

// ---------- Sicherheit: kein eval, kein Function-Konstruktor ----------
(function () {
  var src = fs.readFileSync(path.join(__dirname, 'formula-engine.js'), 'utf8');
  check('Quelltext ohne eval()', /\beval\s*\(/.test(src), false);
  check('Quelltext ohne new Function', /new\s+Function\s*\(/.test(src), false);
})();

// ---------- Sortieren mit relativen Bezuegen (Zeilenformeln) ----------
(function () {
  var b = new NS.Book(); b.addSheet('S');
  var rowsData = [[3, 10], [1, 20], [2, 30]];
  rowsData.forEach(function (d, i) { b.setRaw('S', 0, i, String(d[0])); b.setRaw('S', 1, i, String(d[1])); b.setRaw('S', 2, i, '=A' + (i + 1) + '*B' + (i + 1)); });
  b.sortRange('S', 0, 0, 2, 2, 0, true);
  check('sort A', [0, 1, 2].map(function (r) { return b.valueAt('S', 0, r); }), [1, 2, 3]);
  check('sort Formel folgt Zeile', [0, 1, 2].map(function (r) { return b.valueAt('S', 2, r); }), [20, 60, 30]);
})();

// ---------- Ergebnis ----------
var total = passed + failed;
console.log('Formel-Tests: ' + passed + ' von ' + total + ' bestanden, ' + failed + ' fehlgeschlagen.');
if (failures.length) { failures.forEach(function (f) { console.log('  FEHLER ' + f); }); }
if (total < 40) { console.log('  Hinweis: weniger als 40 Testfaelle'); process.exitCode = 1; }
process.exitCode = failed ? 1 : (total < 40 ? 1 : 0);
