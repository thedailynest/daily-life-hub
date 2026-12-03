# DailyNest consolidated package — implementation status

## Homepage reference
The dashboard uses the approved four-card layout and order:
1. Life & Personal Management
2. Student Zone
3. Work & Service Hub
4. Government Schemes & Public Services

Desktop: two columns by two rows. Mobile: one column. The dark navy top navigation, welcome banner, shortcuts, rounded cards and section colours follow the supplied reference. The Indian landmark artwork is represented with lightweight emoji/CSS decoration rather than the exact raster artwork in the screenshot.

## Working modules included in this source
- Firebase email/password sign-up, email verification, login, password reset.
- Expense manager, Digital Khata, budget/savings, tasks/notes, profile.
- Backup download and validated restore with a safety copy.
- Calculator tools: basic, percentage, GST, currency interface, unit conversion, SIP.
- PDF/image utility screens, quick tools and knowledge search.
- Person-wise Khata, UPI/CSV manual statement tracker, manual price comparison.
- Monthly budget planner, bill reminders, reports, personal finance assistant, activity calendar.
- Student dashboard, study planner, exam/result tracker, attendance, scholarship/admission tracker, owner-managed vacancy links, transcript-based lecture notes.
- Government document/service directory links.
- Personal Document Locker: 5 MB per file and 250 MB per user, enforced for My Device Storage in IndexedDB.
- Owner console: announcement/maintenance notice, UID-based app data block/unblock, feedback review, vacancy links.
- Daily News JSON renderer and scheduled GitHub Actions RSS updater.

## Not fully implemented / requires additional work or services
- Work & Service Hub is still a roadmap placeholder; posting, applying, reviews and moderation are not live.
- Government schemes, farmer tools, full opportunity alerts and the remaining extended modules are not all implemented as working modules.
- Daily News has an empty initial `news.json`; run the GitHub Actions workflow manually once after upload, then scheduled updates run twice daily.
- Google Drive and Firebase Cloud Locker storage are not connected; only browser-local device storage is active.
- Owner UID block is an application-level Firestore data-access block, not Firebase Authentication account disablement.
- Owner-wide backup restore and centrally enforced 2FA need trusted backend / Firebase Identity configuration.
- Static GitHub Pages cannot read SMS, UPI notifications or bank accounts. CSV/manual import is provided; no universal bank sync is claimed.
- Currency conversion requires a live exchange-rate source and may not work offline.

## Safe upload
1. Keep a copy of the current GitHub repository and Firebase data. Do not delete Firestore collections.
2. Upload the contents of this ZIP to the existing repository root, preserving the existing repository name and Pages settings.
3. Publish `firestore.rules` in Firebase Console only after reviewing it against the current project's existing rules.
4. In GitHub Actions, run **Update DailyNest News** once manually to populate `news.json`.
5. Test login, expense/khata save, backup download/restore, locker add/download/delete, and news refresh using a test account before relying on it.
