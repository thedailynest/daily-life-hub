# DailyNest — Free plan feature package

## Free-only operating model
- Hosting: GitHub Pages.
- Main account/data: existing Firebase Authentication + Firestore Spark project.
- Personal Locker: IndexedDB on the current browser/device, 5 MB per file and 250 MB per signed-in user. It does not sync to another device.
- Expanded feature directory: local browser storage, scoped by signed-in UID, with JSON export.
- News: GitHub Actions RSS updater; run the workflow manually once after publishing to populate `news.json`.
- No Firebase Storage, paid APIs, paid AI, or paid server functions are required by this free build.

## Owner access fix
Owner console visibility and Firestore owner rules now use the verified Firebase email `dailynest.owner@gmail.com`, instead of the old hard-coded UID. The owner must sign in using that exact email and verify it. Publish the included `firestore.rules` in Firebase Console. If that email is not the intended owner account, do not publish the rules until the email is corrected in both `app.js` and `firestore.rules`.

Owner console currently supports maintenance/announcement settings, app-level UID block/unblock, complaint review, vacancy-link management and backup status notice. It does not disable Firebase Auth accounts, enable MFA, or restore every user's private backup; those require trusted backend/Identity configuration.

## Expanded feature directory
The `All Features` workspace includes local trackers for family/personal, student/career, work/community, government/agriculture and utility/safety topics. Entries can be added, deleted and exported as JSON. These are free local trackers, not public multi-user portals, official scheme databases, real-time mandi/weather feeds, AI services, SMS/UPI integrations or live job scraping. Use official links and independently verify eligibility/deadlines.

## Preserve existing data
Do not delete Firestore collections or reset the project. Existing `users/{uid}/appData/main` records are preserved using merge writes. Keep a JSON backup before publishing rules or replacing files.
