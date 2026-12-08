# NEXORA — Global Digital Ecosystem

This project replaces the former DailyNest interface with the NEXORA two-world structure:

- **DAILY LIFE:** 12 departments
- **NEXORA WORLD:** 10 technology divisions
- One universal Firebase Authentication account
- Premium responsive dashboard, dark/light/system themes, feature search, local workspace entries, JSON export, PWA shell

## Important implementation status

This ZIP is a full NEXORA-branded starter migration, not a claim that every advanced third-party service is already integrated. Every planned department and its feature directory is present. The initial workspace supports creating, searching, editing and deleting personal entries and exporting data. Advanced capabilities such as true AI generation, live banking/UPI capture, cloud file storage, public marketplace transactions, payment processing, SMS OTP, team collaboration, global exchange-rate feeds and server-side owner moderation require separate secure providers, APIs, Android permissions or backend functions. They are not simulated as completed integrations.

The initial workspace entries are stored in browser localStorage, separately per signed-in UID on that browser. Cloud sync is deliberately disabled in `config.js` until Firestore rules are published and a cloud data adapter is implemented and tested. Do not treat local browser storage as a cloud backup.

## 1. Firebase account setup

The existing DailyNest Firebase web configuration is retained in `config.js` as a starting connection to the existing Firebase project. Authentication uses Firebase Email/Password and email verification. In Firebase Console:

1. Enable Authentication → Sign-in method → Email/Password.
2. Add your GitHub Pages domain under Authentication → Settings → Authorized domains.
3. Confirm the owner email in `config.js` and in `firestore.rules` before deployment.
4. Publish the included Firestore rules only after reviewing them for your project.

**Data separation:** New rules use `/nexoraUsers/{uid}/...`; they do not grant access to old `/users/{uid}/...` DailyNest records. Existing Firebase accounts can sign in if the Firebase project remains the same, but old DailyNest data is not automatically migrated into NEXORA. This is intentional because the request was to remove the old feature set. Export any old data separately before changing production rules if you might need it later.

## 2. Owner configuration

Edit `config.js`:

```js
ownerEmail: "your-verified-owner-email@example.com",
enableCloudSync: false
```

The starter shows the Owner Admin navigation only for that email. This is a client-side visibility gate, not sufficient authorization for sensitive administrative actions. Any real user blocking, restore, moderation, billing or maintenance enforcement must be implemented in trusted backend functions and security rules. Do not expose service-account credentials in this repository.

## 3. Publish to GitHub Pages

1. Download and extract this ZIP.
2. Open the `daily-life-hub` folder.
3. Upload its contents (not the outer folder) to the root of your existing GitHub repository, replacing the old website files.
4. Commit the update to the branch configured for GitHub Pages.
5. Open the published website over HTTPS.

The old news updater scripts, old DailyNest feature code, old vacancy data and old news content are intentionally not included in this NEXORA replacement package.

## 4. Free-first operating policy

Use GitHub Pages, free-tier Firebase services and open-source/browser-side libraries while within their current provider limits. Free tiers can change and may impose quotas, storage caps, bandwidth limits, rate limits or billing requirements. Review current provider terms and billing alerts before public launch. Do not activate paid services without an explicit decision.

## 5. Test checklist

- Sign up, verify email, sign in, reset password and sign out.
- Check both section directories and all 22 department pages.
- Save, search, edit, delete and export workspace entries.
- Check theme switching and persistence.
- Test narrow mobile, tablet and desktop widths.
- Test PWA install and offline shell on HTTPS.
- Verify Firestore rules and owner configuration before enabling cloud features.

## 6. Files

- `index.html` — NEXORA app shell and views
- `styles.css` — premium responsive design system
- `app.js` — authentication, navigation, catalogs and workspace interactions
- `config.js` — Firebase and owner configuration
- `firestore.rules` — proposed NEXORA data access rules
- `sw.js` / `manifest.webmanifest` — PWA shell
- `assets/nexora-mark.svg` — brand mark

**Brand note:** NEXORA is a proposed brand name. Check trademark, company-name, domain and social handle availability before commercial launch.
