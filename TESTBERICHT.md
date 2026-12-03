# Testbericht Phase 4b (1.12.2026)
Umgebung: Chromium (Playwright), Handy-Fenster 390×844, virtueller Fingerabdrucksensor, Test-Kamera, **simulierte** Server (Supabase, Gemini, Open Food Facts, Kartenkacheln). Kein echtes Handy, kein echtes Supabase-Projekt.

Ergebnis: **39/39** neue Prüfungen (Admin, Rechte, Profil, Cloud) + Regression 44/44, 33/33, 8/8 + Durchlauf über 41 Seiten ohne Fehler. Keine Konsolenfehler.
Neu geprüft: alle Admin-Reiter; Funktion ausschalten (auch Tab/Link verschwindet); „Nur Admin“-Modus; Leserecht (Hinweis, gesperrte Knöpfe, Datenbank-Schreibsperre); Benutzer können weder Funktionen noch Rollen noch eigene Rechte ändern; Benutzer sperren; letzter Admin bleibt; Profil optional (App ohne Profil voll nutzbar, erstellen, löschen, abschalten); Regel „Neue Funktionen“; Export; Cloud-Konfiguration lehnt geheime Schlüssel, service_role-JWT und falsche URL ab; simulierte Anmeldung, Upload und Download mit Benutzer-Token.
Beim Testen gefunden und behoben: Zugriffsprüfung wirkte nicht auf asynchron gezeichnete Seiten; „Nur Ansicht“-Hinweis verschwand beim Neuzeichnen; Standardregel für neue Funktionen wurde nach der ersten Änderung „eingefroren“; Schreibsperre warf statt abgelehntes Ergebnis zu liefern.

**Nicht getestet:** das SQL-Schema (kein Postgres verfügbar; nur Klammern, Dollar-Quotes und RLS-Abdeckung per Skript geprüft), echter Supabase-Server, echte Anmeldung, echtes Handy, echter Fingerabdruck, echte KI-Antworten, Sprachausgabe.
