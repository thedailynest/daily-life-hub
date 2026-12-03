# DailyNest consolidated update

This package preserves the existing app and user-data paths and adds the following verified code changes:
- Personal Document Locker limits: 5 MB per file and 250 MB total per signed-in user, enforced for the local IndexedDB mode.
- Storage selector distinguishes active My Device Storage from Google Drive / DailyNest Cloud options that still require setup.
- Owner Console: maintenance/announcement controls, application-level UID block/unblock, support ticket review/resolution, and existing vacancy directory.
- Firestore rules for owner-only settings, user access records, private user data, and user-owned support tickets.
- Public announcement / maintenance notice display for signed-in users.

Not a claim that every long-term DailyNest roadmap feature is complete. Work & Service Hub, full Government Schemes directory, live Google Drive/Firebase file storage, Firebase Auth administrative disabling, global backup restore, and enforced MFA require further backend/provider work. See `LOCKER-AND-OWNER-SETUP.md`.
