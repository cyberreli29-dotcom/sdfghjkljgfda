# 3BT1 – Lernplattform

Lernplattform der Klasse 3BT1 für Tests, Zusammenfassungen, Übungsaufgaben, Mindmaps, Mitschriften-Spenden und personalisierbare Avatare mit **echter Firebase E-Mail-Anmeldung**, **E-Mail-Bestätigung**, **Passwort-Reset** und **Cloud Firestore**.

## 1. Was muss ins GitHub-Repository?

Pushe das komplette Projekt **inklusive** `firebase-applet-config.json` und `public/` auf GitHub (das Projekt hat bereits eine passende `.gitignore`, sodass `node_modules/` und `dist/` automatisch ausgeschlossen bleiben):

- `index.html`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`
- `firebase-applet-config.json` (enthält nur öffentliche Client-Konfiguration, benötigt für das Bauen auf Cloudflare)
- `firestore.rules` & `firebase-blueprint.json`
- `public/_redirects` & `public/assets/...`
- `src/...`

## 2. Auf Cloudflare Pages veröffentlichen (Subdomain erhalten)

1. Projekt in ein GitHub-Repository pushen (`git init`, `git add .`, `git commit -m "3BT1 Lernplattform"`, `git push`).
2. Im **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** wählen.
3. GitHub-Repository auswählen und Build-Einstellungen setzen:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Auf **Save and Deploy** klicken. Danach erhältst du automatisch eine eigene Subdomain (z. B. `https://3bt1-lernplattform.pages.dev`).

## 3. Firebase Console einrichten (Wichtig für E-Mail-Login & Cloudflare-Link!)

Damit sich Mitschüler über deinen Cloudflare-Link mit E-Mail anmelden können, musst du in der **Firebase Console** (Projekt `gen-lang-client-0166496066`) zwei Dinge aktivieren:

1. **E-Mail/Passwort-Anmeldung aktivieren**:
   - **Authentication → Sign-in method → Anbieter hinzufügen → E-Mail/Passwort** aktivieren und speichern.
   - Optional: **Google** ebenfalls aktivieren.
2. **Cloudflare-Subdomain autorisieren**:
   - **Authentication → Settings → Authorized domains → Domain hinzufügen**.
   - Dort deine Cloudflare-Domain eintragen (z. B. `dein-projekt.pages.dev`).
3. **Admin-Account (`cyber.reli29@gmail.com`) einrichten**:
   - Registriere diesen Account einmalig über die Website mit deinem gewünschten Admin-Passwort und bestätige die E-Mail-Adresse (oder lege ihn direkt in **Authentication → Users** in der Firebase Console an und markiere ihn als verifiziert).
   - Danach kannst du unten auf der Login-Seite jederzeit **„Als Admin anmelden“** klicken und dich direkt nur mit deinem Admin-Passwort einloggen.
4. **Cloud Firestore & Aktivitäts-Statistiken**:
   - Die Datenbank (`ai-studio-e91f33e7-bae3-4ba2-b2e9-396b52b56036`) und die `firestore.rules` speichern automatisch `lastLoginAt`, `lastActiveAt`, `loginCount` und `totalSeconds` in `userPrivate`.
   - Als Admin siehst du im Tab **Benutzer** direkt auf der Website alle registrierten Mitschüler, wann sie sich zuletzt angemeldet haben, wie oft sie online waren und wie lange sie insgesamt gelernt haben – und kannst dort Spielertitel vergeben.

## Lokale Entwicklung

```bash
npm install
npm run dev
```
