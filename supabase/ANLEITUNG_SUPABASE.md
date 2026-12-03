# Cloud-Verbindung einrichten (Supabase) – Schritt für Schritt

Voraussetzung: Die App läuft schon über GitHub Pages. Alles hier machst du selbst; Supabase-Oberflächen ändern sich manchmal, die Namen können leicht abweichen.

## 1. Projekt anlegen
1. supabase.com → Konto anlegen → **New project**.
2. Name `gymtdplan`, **Region: Frankfurt (eu-central-1)**, ein starkes Datenbankpasswort wählen und **aufschreiben**.
3. Warten, bis das Projekt bereit ist.

## 2. Datenbank einrichten
1. Links **SQL Editor → New query**.
2. Öffne die Datei `supabase/schema.sql` aus der App, kopiere **den ganzen Inhalt** hinein, klicke **Run**.
3. Meldet Supabase einen Fehler, mach einen Screenshot und schick ihn mir. (Das Schema wurde noch nicht gegen einen echten Server getestet.)

## 3. Konten für euch zwei anlegen
1. **Authentication → Users → Add user → Create new user**: deine E-Mail + Passwort, „Auto Confirm User“ anhaken. Dasselbe für David.
2. **Danach Registrierung sperren:** Authentication → Sign In / Providers (oder „Settings“) → bei E-Mail **„Allow new users to sign up“ ausschalten**. So kann sich kein Fremder ein Konto anlegen.

## 4. Dich zum Administrator machen
1. Authentication → Users: bei deinem Konto die **User UID** kopieren.
2. SQL Editor → neue Query, mit deiner UID:
```sql
insert into public.user_roles (user_id, role) values ('DEINE-USER-UID', 'admin')
on conflict (user_id) do update set role = 'admin';
```
→ Run. David bleibt „user“.

## 5. Schlüssel holen (nur die richtigen!)
1. **Project Settings → API Keys** (oder „API“).
2. Kopiere **Project URL** (`https://xxxx.supabase.co`) und den **Publishable key** (`sb_publishable_…`; bei älteren Projekten der „anon public“ key).
3. **Niemals** den **secret key / service_role key** kopieren, in die App einfügen oder weitergeben. Die App lehnt ihn ab.

## 6. In der App eintragen
1. Als Administrator: **Bereiche → Admin Command → Cloud**.
2. Project URL und Publishable Key einfügen → **Speichern** → **Verbindung testen**.
   (Alternativ trägst du beides in `js/config.js` ein und lädst die Datei auf GitHub neu hoch.)
3. **Admin → Funktionen → Cloud-Synchronisierung**: einschalten, und festlegen, wer sie nutzen darf (z. B. „Alle Benutzer“).

## 7. Anmelden und synchronisieren
1. Auf jedem Handy: **Bereiche → Mein Profil → Cloud-Konto**: E-Mail und Passwort aus Schritt 3 → **Anmelden**.
2. **Hochladen** schickt Pläne und Trainings in die Cloud, **Herunterladen** holt sie auf das andere Handy. Das ist manuell und noch keine Echtzeit. Bei Konflikten gewinnt die neuere Änderung.

## 8. App-Update auf GitHub
Dateien des neuen ZIP in dein Repository hochladen (gleiche Namen überschreiben), **Commit changes**. Die installierte App holt sich die neue Version beim nächsten Öffnen mit Internet (der Cache heißt jetzt `gymtdplan-v6`).

## Prüfen, ob die Sicherheitsregeln greifen (wichtig!)
Teste mit Davids Konto: Er darf **keine** Rolle ändern und keine Rechte vergeben. Sag mir Bescheid, dann bauen wir gemeinsam einen Testplan.
