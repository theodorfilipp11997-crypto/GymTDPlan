# GymTDPlan – Funktionsliste (Stand 1.12.2026, Phase 4b)

## 1. Vollständig implementiert und im Test-Browser geprüft

- **Navigation, Dashboard mit Fortschrittsringen, 35 Seiten laden fehlerfrei** (Basis)
- **Passwort-Anmeldung (PBKDF2), Fehlversuch-Sperre, Auto-Sperre, zweites Profil David** (Konten) – Gerätesperre ohne Server; Daten nicht verschlüsselt
- **Admin: Funktionen ein/aus, Wer darf was (alle/Admin/ausgewählt, Aus/Ansehen/Bearbeiten), Benutzer sperren, Rollen, Regel für neue Funktionen, Export/Import** (Admin) – Lokal auf dem Gerät; ohne Server kein Schutz gegen Browser-Werkzeuge
- **Optionales Benutzerprofil (anlegen, bearbeiten, löschen), vom Admin steuerbar** (Profil) – Lokal; Profil-Sync zur Cloud noch nicht angeschlossen
- **Übungsanimationen (selbst gezeichnete Figuren, 23 Bewegungsmuster inkl. Gerätebewegungen)** (Gym Core) – Stilisierte Figuren, keine Fotos/Videos
- **Live-Training: Sätze, Pausentimer, Rekorde, RPE, Gewichtsvorschlag, Sprachansagen, Konfetti** (Gym Core) – Sprachausgabe nicht getestet
- **Essens-Scanner mit In-App-Kamera, Gerichtname, Zutaten mit kcal je Zutat, Korrektur, Als Rezept speichern, Verlauf** (Food) – Mit simulierter KI-Antwort und Test-Kamera; echte Erkennungsqualität offen

## 2. Vorhanden, aber teilweise/nicht einzeln getestet oder externe Einrichtung nötig

- **Installierbare PWA, Icon, Splashscreen, Schnellzugriffe, Offline-Cache** (Basis) – Dateien geprüft; Installation auf deinem Android noch offen
- **Lokale Datenbank, Export, Backup/Wiederherstellen, Löschen** (Basis) – Export getestet, Wiederherstellen nicht einzeln
- **Design: helleres Violett, Animationen, Tablet-/Querformat, reduzierte Animation** (Basis)
- **Sprache Deutsch/Englisch** (Basis) – Oberfläche größtenteils; Übungs- und Rezepttexte Deutsch
- **Einstellungen (Akzentfarbe, Schrift, Pause, Wochenziel, Töne, Vibration, Kalorien ausblenden, Allergene)** (Basis)
- **Einführung beim ersten Start** (Basis)
- **Fingerabdruck (WebAuthn) mit Diagnose-Check** (Konten) – Mit virtuellem Sensor getestet; dein echter Fingerabdruck noch nicht
- **PIN als Ersatz** (Konten)
- **Gesprochene Begrüßung mit weiblicher Stimme (Auswahl in Einstellungen, optional Premium-Stimme mit Schlüssel)** (Konten) – Stimme hängt von den Stimmen auf deinem Handy ab; nicht getestet
- **Server-Konten, Rechte, Row Level Security (Supabase): SQL-Schema und Client-Schicht vorbereitet** (Konten) – Nicht gegen einen echten Server getestet; Admin-Einstellungen der App werden noch nicht mit der Server-Tabelle abgeglichen
- **Cloud-Sync Pläne & Trainings (manuell, Last-Write-Wins), Konfiguration mit Schlüssel-Prüfung** (Cloud) – Nur mit simuliertem Server getestet
- **Duo: lokale Profile, Missionen** (Duo) – Kein Abgleich zwischen Handys
- **Trainingspläne (erstellen, bearbeiten, duplizieren, löschen), fertige Programme, Aufwärmen** (Gym Core) – Anlegen/Duplizieren getestet
- **Übungsbibliothek: 198 Übungen inkl. Geräte, Filter, eigene Übungen** (Gym Core)
- **1RM- und Hantelscheiben-Rechner, Verlauf, Replay** (Gym Core)
- **Alternativübung bei fehlendem Equipment (regelbasiert)** (Gym Core)
- **Coach, Wochenplaner, Technik-Check (regelbasiert), Sprachbefehle** (KI) – Kein KI-Sprachmodell außer optionalem Gemini-Chat
- **KI-Chat und KI-Funktionen mit Gemini (eigener Schlüssel)** (KI) – Nur mit simulierter Antwort getestet
- **Body Map (klickbar), Muskelbelastung, Schlaf, Check-in, Maße, Fortschrittsfotos** (Body)
- **Lauf-Karte (eigene Kachelkarte), Routenplanung, GPS-Lauf, Splits, Sprachansage pro km** (Run) – Kacheln und GPS nur simuliert
- **Intervalle, GPX-Export/Import, Schuhe, Wetter** (Run) – Wetter über Open-Meteo; nur simuliert getestet
- **Barcode-Scanner (Open Food Facts), Etikett-Scan, Kühlschrank-Foto** (Food) – Netzwerk simuliert
- **Zutaten: 171 lokal + Online-Suche mit Bildern + eigene Zutaten mit Foto** (Food) – Richtwerte, keine geprüfte Datenbank
- **Rezepte: 118 (viele Protein), Filter, Favoriten, eigene Rezepte mit Foto, Kochmodus mit Timer, „Was kann ich kochen?“** (Food) – Rezeptkarten/Kochmodus getestet
- **Wochenplaner, Einkaufsliste, Wasser-Tracker, Kalorien ausblenden** (Food) – Einkaufsliste getestet
- **Level, 50+ Erfolge, Streak, Quests, Skill Tree** (Universe) – Skill Tree getestet
- **Admin: Status, Export, Fehlerprotokoll, Funktionsübersicht** (Admin) – Ohne Server nicht wirklich geschützt

## 3. Noch nicht implementiert

- **Echtzeit-Sync mit David** (Duo) – Braucht Supabase
- **Form Guardian per Kamera-Videoanalyse** (KI) – Nur manuelle Checkliste
- **3D-Avatar (Three.js)** (Body) – Bibliothek nicht verfügbar
- **KI-generierte Rezeptbilder, Fotos je Rezeptschritt** (Food)
- **Legendary Ranking, 3D Fitness World, Widget Center** (Universe)
- **Zuverlässige Benachrichtigungen bei geschlossener App** (Admin) – Braucht Push-Server
- **Native Android-App** (Später)

