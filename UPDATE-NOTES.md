DailyNest Combined Update – December 2026

Existing functionality retained:
- Email/password authentication and verification
- Expense Manager, decimal Digital Khata, Budget & Savings, Tasks & Notes
- Profile, backup/restore, automatic daily cloud backup
- Smart Calculator (currency, units, SIP), PDF/Image tools, Quick Online Tools, Knowledge Search

Additional Main DailyNest modules:
- Person-wise Khata history
- UPI transaction tracker: manual entry, CSV import, duplicate UTR/reference checks, CSV export
- Smart Shopping & Price Comparison (user-entered prices)
- Smart Monthly Budget Planner (category-wise spending limits)
- Bill & Recharge Reminders (in-app list)
- Financial Reports (monthly totals and category breakdown)
- Personal Document Locker (browser IndexedDB, local device only)
- Personal Finance Assistant (rule-based, on-device summary)
- Daily Activity Calendar (tasks, study plans, exams, bills and scholarship deadlines)

Separate Student Zone:
- Smart Study Planner
- Exam & Result Tracker
- Subject-wise Attendance Manager and 75% calculator
- Scholarship & Admission Tracker
- Vacancy & Career Updates with Owner Panel-managed website links
- Lecture Notes Generator from pasted transcript text

Security and setup:
- `firestore.rules` is included for the existing per-user private data and owner-controlled public vacancy directory.
- Review and publish Firestore Rules in Firebase Console. Merge with existing custom rules if applicable. GitHub Pages does not deploy Firestore Rules.
- Owner Panel is restricted to the configured Firebase UID in the UI and enforced server-side by the included Firestore Rules.

Not included / needs separate integration:
- No direct SMS reading or automatic UPI-app transaction detection on the website.
- No PDF bank statement OCR.
- No live shopping price scraping.
- No Firebase Storage or Google Drive document upload; locker is device-local only.
- No actual video upload/URL transcription or connected AI API for lecture summarization. Current tool structures pasted transcript text into draft notes and practice prompts.
- No generative AI finance assistant; current assistant is rule-based.
- No browser push notifications.

All personal cloud data additions use merge writes under the existing `users/{uid}/appData/main` path. Backup/restore includes the new structured data. Existing Firebase project and account data path are unchanged.


Free automation additions:
- Installable PWA app shell and basic offline cache (cloud features require internet).
- Optional browser reminders for bill, study, exam and scholarship dates (today/tomorrow), checked while the app is open.
- Daily cloud backup now starts after the extended Student Zone data is loaded.
- No paid API, hosting or billing activation.


### Smart Shopping enhancement
- Added product search, comparison summary cards, per-store price rows, lowest-price highlighting and optional product links.
- Existing shopping records remain compatible; no Firestore collection/path or existing expense/khata data was changed.
- Store prices remain manual entries; live price fetching is not enabled.
