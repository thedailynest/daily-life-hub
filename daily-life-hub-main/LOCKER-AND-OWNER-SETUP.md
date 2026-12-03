# DailyNest — Locker and Owner Console setup

## Confirmed Personal Document Locker limits
- Maximum size per file: **5 MB**.
- Maximum total stored size per signed-in user: **250 MB**.
- Current active storage implementation in this package: **My Device Storage** using IndexedDB in the current browser profile.
- Google Drive and DailyNest Cloud (Firebase) are listed as planned connection targets but are not enabled until their OAuth / Storage backend setup is completed. The UI does not claim that these cloud connections are live.
- Device-local files do not automatically follow a user to another browser/device. Browser storage can be cleared by the user/browser.

## Owner Console
The owner UID remains `OsPh1HAVzIfwTkxg4A9YyC0Jwxp1`.

Implemented owner operations in this static-client build:
- publish a public announcement and maintenance notice;
- application-level block/unblock by Firebase UID (Firestore rules also deny that UID access to its private `users/{uid}` data);
- review and resolve user feedback tickets;
- retain existing vacancy-directory management.

Not implemented as a client-only operation (requires trusted backend / Firebase Admin SDK or Identity Platform configuration):
- disabling/deleting a Firebase Authentication account itself;
- global inspection/restoration of every user's private backup data;
- provisioning or enforcing MFA enrollment for all users.

Password reset remains through Firebase Authentication's existing forgot-password flow. Do not put Firebase Admin credentials or service-account JSON in this GitHub Pages repository.

## Firebase setup required
1. Open Firebase Console → Firestore Database → Rules.
2. Replace the existing rules with `firestore.rules` from this package and Publish.
3. Keep the configured owner UID private; do not expose owner credentials in the repository.
4. Test with a normal user: submit a support ticket and confirm it cannot read other users' tickets or write site controls.
5. Test with the owner account: open Owner Control Panel and test settings, a test UID block/unblock, and resolving a test ticket.

## Important limitations
GitHub Pages is static hosting. Permission prompts do not provide bank integrations, SMS/UPI notification access, scheduled background jobs, Google Drive authorization, or Firebase Admin privileges. Those require separate supported integrations and backend deployment.
