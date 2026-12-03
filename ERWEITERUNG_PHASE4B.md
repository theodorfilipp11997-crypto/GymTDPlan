# Erweiterung Phase 4b: Admin-Rechte, optionales Profil, Supabase-Vorbereitung
Basis war deine hochgeladene `GymTDPlan_Phase4a.zip`. Nichts wurde entfernt, kein Neubau. Es wurden keine Cloud-Aktionen ausgeführt.

## Neue Funktionen
- **Funktionsverwaltung:** Jede Funktion (21 Schalter) lässt sich ein- und ausschalten; ausgeschaltet verschwindet sie überall (Seiten, Tabs, Links, Hub).
- **Berechtigungen:** Pro Funktion: „Alle Benutzer“ / „Nur Administratoren“ / „Nur ausgewählte“; pro Benutzer: Aus, Nur ansehen, Ansehen & bearbeiten. „Nur ansehen“ sperrt Eingabefelder, Knöpfe **und** lokale Datenbank-Schreibzugriffe.
- **Benutzerverwaltung:** Rollen (Admin/Benutzer), Zugang sperren, wer fremde Profile bearbeiten darf. Der letzte Administrator kann nicht entfernt oder gesperrt werden.
- **Regel für neue Funktionen:** zuerst für alle oder nur für Administratoren.
- **Optionales Profil:** Name, Über mich, Ziel, Lieblingssport, Foto, Sichtbarkeit. Niemand muss eins anlegen; Profil kann gelöscht werden.
- **Cloud-Vorbereitung:** Konfiguration (URL + Publishable Key) mit Schlüssel-Prüfung, Anmeldung, manueller Upload/Download von Plänen und Trainings.
- **Supabase-SQL:** 9 Tabellen mit Row Level Security, Rollen, Rechte-Funktion, Trigger.

## Administrator-Einstellungen (Bereiche → Admin Command)
- **Übersicht:** Status, Daten-Export, Löschen, Fehlerprotokoll, Funktionsliste (wie vorher).
- **Funktionen:** Regel für neue Funktionen · je Funktion: ein/aus, Wer darf es nutzen, Rechte je Benutzer.
- **Benutzer:** Rolle · Zugang sperren · Profile anderer bearbeiten · Rechte pro Funktion.
- **Profil:** Profilfunktion ein/aus (und wer) · Felder an/aus · Sichtbarkeit für Duo erlauben · Admins dürfen fremde Profile bearbeiten.
- **Cloud:** URL und Publishable Key, Verbindung testen, Cloud für Benutzer freigeben.
- **Zentral:** Admin-Einstellungen exportieren/importieren/zurücksetzen · Links zu den App-Einstellungen.

## Geänderte und neue Dateien
Neu: `js/flags.js`, `js/cloud.js`, `js/config.js`, `js/areas/adminx.js`, `js/areas/profile.js`, `supabase/schema.sql`, `supabase/ANLEITUNG_SUPABASE.md`, `ERWEITERUNG_PHASE4B.md`, `tests/test_phase4b.py`.
Geändert: `js/main.js` (Zugriffsprüfung, Hub/Tabs/Links, Leserechte), `js/db.js` (Schreibsperre), `js/auth.js` (gesperrte Benutzer), `js/areas/admin.js` (Reiter, Admin-Prüfung über Rollen), `js/features.js`, `css/app.css`, `sw.js` (Cache-Liste, Version v6), `FUNKTIONSLISTE.md`, `TESTBERICHT.md`.
`sw.js` geprüft: Alle App-Dateien sind im Cache, Anfragen an andere Server (Supabase) werden nicht abgefangen oder gespeichert.

## Was für Supabase noch fehlt
- Ein echtes Supabase-Projekt: Schema ausführen und **auf Fehler prüfen** (SQL und Client-Code sind noch nie gegen einen echten Server gelaufen).
- Die Admin-Einstellungen der App (lokal) sind noch **nicht** mit den Tabellen `feature_flags`/`user_permissions` verbunden. Bis dahin gilt die Rechteprüfung nur lokal. Die serverseitige Prüfung (RLS) schützt die Cloud-Daten erst dann vollständig, wenn die App die Rechte vom Server liest.
- Lokale Profile („Ich“/„David“) und Supabase-Konten sind noch nicht fest verknüpft.
- Profil-Sync, Rezepte/Läufe/Schlaf/Fotos, geteilte Pläne (Tabelle `plan_shares` ohne Oberfläche), Echtzeit-Sync, Datei-Speicher für Fotos, Passwort-Zurücksetzen per E-Mail.
- KI-Schlüssel liegen weiterhin lokal auf jedem Gerät (sicherer wäre später ein eigener Server-Dienst).
- Konfliktregel ist einfach: neuere Änderung (Gerätezeit) gewinnt.

## Wichtig
Lokale Rechte schützen die Oberfläche und die lokale Datenbank, aber nicht gegen Personen, die die Browser-Werkzeuge bedienen können. Echten Schutz bringt erst die serverseitige Prüfung mit Supabase.
