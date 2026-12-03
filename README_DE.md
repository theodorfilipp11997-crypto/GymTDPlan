# GymTDPlan – Phase 3b (KI-Foto-Scan, Rezepte, Sprache, neues Design)

Läuft komplett ohne Build-Schritt: reines HTML, CSS und JavaScript-Module. Es gibt nichts zu installieren, du lädst die Dateien nur auf einen Webspace.

## So bekommst du die App auf dein Handy (kostenlos, GitHub Pages)
1. Konto auf github.com anlegen (kostenlos).
2. Oben rechts **+ → New repository**. Name: `gymtdplan`, **Public**, dann **Create repository**.
3. **uploading an existing file** anklicken. Entpacke die ZIP auf dem Computer, ziehe den **Inhalt** des Ordners `GymTDPlan` (index.html, sw.js, manifest.webmanifest, Ordner css, js, icons) in das Fenster. **Commit changes**.
4. **Settings → Pages → Branch: main, Ordner /(root) → Save**. Nach 1–2 Minuten steht oben die Adresse `https://DEINNAME.github.io/gymtdplan/`.
5. Öffne die Adresse in **Chrome auf Android** → Menü (drei Punkte) → **App installieren** (oder „Zum Startbildschirm hinzufügen“).
Hinweis: Auf einem öffentlichen Repository sind die Dateien öffentlich sichtbar. Deine Daten liegen aber nur auf deinem Handy, nicht im Repository.

## Erster Start: Zugang einrichten
Beim ersten Öffnen fragt die App, wer das Handy nutzt (Ich oder David), nach Name und Passwort (mind. 8 Zeichen) und bietet **Fingerabdruck** an. Danach entsperrst du mit Fingerabdruck oder Passwort. David macht dasselbe auf seinem eigenen Handy. Nach 2 Minuten im Hintergrund sperrt die App wieder. Unter Einstellungen kannst du Passwort ändern, Fingerabdruck an/aus schalten und sperren.

## KI-Foto-Scan einrichten (einmalig)
1. Auf dem Handy `aistudio.google.com` öffnen, mit Google-Konto anmelden, **Get API key** → **Create API key** und den Schlüssel kopieren.
2. In der App: **Essen → Scanner → KI-Foto-Scan**, Schlüssel einfügen, **Speichern und testen**.
3. Foto aufnehmen. Die KI erkennt Lebensmittel und Mengen, du korrigierst, die Nährwerte kommen aus der Zutatenliste.
Wichtig: Der Schlüssel liegt nur auf deinem Handy. Das Foto wird zur Analyse an Google gesendet. Google bietet einen kostenlosen Tarif mit Limits an; prüfe aktuelle Limits und Bedingungen selbst und gib den Schlüssel nie weiter.

## Zutaten, Rezepte, Sprache
- 170+ Zutaten sind eingebaut; unter **Heute → Online suchen** findest du Millionen Produkte mit Bild (Open Food Facts, braucht Internet, ca. 10 Suchen pro Minute). **Eigene Zutat** legt eigene Werte und ein Foto an.
- Rezepte: **Kochmodus** führt Schritt für Schritt mit Timern. Eigene Rezepte kannst du mit Foto anlegen.
- **Einstellungen → Sprache**: Deutsch oder Englisch (Oberfläche; Übungs- und Rezepttexte bleiben Deutsch).

## Karte beim Laufen
Die Kartenkacheln kommen von CARTO/OpenStreetMap und brauchen Internet. Prüfe vor einer öffentlichen Nutzung deren Nutzungsbedingungen (CARTO: kostenlos für nicht-kommerzielle Nutzung mit Quellenangabe, die steht unten links in der Karte). Ohne Internet zeichnet die App die Route trotzdem auf einem dunklen Raster.

## Wichtig zu wissen
- Alle Daten bleiben **lokal auf dem Gerät** (IndexedDB). David hat nach dem Installieren auf seinem Handy eine eigene, getrennte Datenbank.
- Passwort und Fingerabdruck sind eine **Gerätesperre ohne Server**: Sie schützen die App-Oberfläche, aber die gespeicherten Daten sind nicht verschlüsselt. Ein vergessenes Passwort kann nicht zurückgesetzt werden (nur Profildaten löschen). Server-Konten, Rechte und die Synchronisierung mit David kommen mit Supabase.
- Updates: Dateien im Repository ersetzen; die App holt sich die neue Version beim nächsten Öffnen mit Internet.

## Dateien
- `js/main.js` Navigation und Start, `js/db.js` Datenbank, `js/ui.js` Hilfsfunktionen, `js/data.js` Übungen, Lebensmittel, Rezepte
- `js/areas/` ein Modul je Bereich (gym, run, body, food, ai, duo, admin, home)
- `FUNKTIONSLISTE.md` ehrliche Liste, `TESTBERICHT.md` was getestet wurde, `tests/test_e2e.py` der Testskript
