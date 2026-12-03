# DailyNest free-plan implementation status

## Included in this package
- Homepage four-card layout, navy navigation, welcome banner, desktop 2x2 / mobile single-column.
- Existing 19 core feature areas and Student Zone screens from the current project source.
- Expense, Khata, budget, tasks, calculators, manual UPI/CSV tracking, reports, reminders, activity calendar, backup/restore and local document locker.
- Student planner, exam/result, attendance, scholarship/admission tracker, owner-managed vacancy links and transcript-based study notes.
- Owner console for maintenance/announcement, app-level UID block/unblock, feedback review, vacancy management and backup-status messaging. Owner authorization uses verified `dailynest.owner@gmail.com` in both client and Firestore Rules.
- Expanded All Features directory with 38 local tracker modules, add/delete/search/category filtering and JSON export.
- Daily News renderer and RSS workflow.

## Free-plan limitations
- Expanded directory entries are local to the current browser and can be exported; they are not synced to Firestore.
- Locker files are stored in IndexedDB on the current device/browser only. 5 MB per file and 250 MB per user quota are enforced in the UI/storage logic.
- No Firebase Storage (requires paid Blaze billing for this project's current configuration), Google Drive OAuth, paid AI, serverless Admin SDK, or live external feeds.
- Work Hub, blood donor connect, community directory and agriculture tools are personal/local trackers, not public network marketplaces or verified live datasets.
- Owner UID block is application-level Firestore access restriction, not disabling the Auth account. MFA and owner-wide private backup restore are not implemented on static hosting.
- UPI/bank auto-sync and SMS/notification reading are not supported by a static website.

## Publish sequence
1. Keep a copy of current GitHub files and Firestore data.
2. Upload the contents of `daily-life-hub-main` to repository root.
3. Publish included `firestore.rules` only after confirming owner email is exactly `dailynest.owner@gmail.com`.
4. Run GitHub Actions workflow `Update DailyNest News` manually once.
5. Test with a normal account and the owner account.
