# DailyNest - testing report (5 Dec 2026)

Tested in a headless Chromium browser with Firebase Auth/Firestore replaced by an in-memory mock.
NOT tested against the real Firebase project (no network in the test environment).

## Passed
- App loads, login state, no JavaScript errors across all 32 sections, desktop and mobile
- Expense, Khata, Budget, Savings goal, Tasks (save, totals, survives page reload)
- Calculators: basic, GST, SIP, unit, age
- Bill reminders, Monthly planner, Shopping compare, UPI tracker (duplicate reference blocked)
- Student: study planner, exams, attendance (80% check), scholarship tracker, lecture summarizer
- Document Locker: save, list, download, delete (browser storage)
- Backup download + restore, Support ticket submit
- Owner panel: visible only to owner email; maintenance + announcement, vacancy links, block/unblock
- Blocked user is logged out; normal user cannot open the owner panel
- Firestore rules vs. code: every path/field the app uses is allowed by firestore.rules
- Government Schemes hub: tabs, search, filters, eligibility finder

## Fixed in this version
- Mobile/tablet: top menu pushed the page 63-280 px sideways on every screen (styles.css)
- Government Schemes, Scholarships, Jobs & Exams, Helplines were "coming soon" placeholders - now working
- Service worker no longer fails to install if one cached file is missing

## Known limits (free plan / website-only)
- Document Locker is per-device (no cloud sync without Firebase Storage Blaze plan)
- UPI SMS auto-read needs an Android app
- Finance Assistant and Lecture Summarizer are rule-based, not real AI
- Reminders only notify while the site is open
- Work & Service Hub (Post Work / Find Work / Reviews) is still a placeholder
- QR code and currency rates use free third-party web services (api.qrserver.com, frankfurter)
- Scheme data is a starting list; verify amounts/dates on the official site
