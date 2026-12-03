# DailyNest — upload baseline and next steps

## Upload this ZIP
1. Keep a backup copy of your current GitHub repository first.
2. Extract this ZIP.
3. Open `daily-life-hub-main` and upload the files INSIDE it to the root of your existing GitHub repository, including the hidden `.github` folder.
4. Commit and push. Do not delete your Firebase project or Firestore data.

## Important status
This is a consolidated working baseline assembled from the latest available DailyNest project files. It is NOT a claim that every feature in the long-term feature list is complete.

- Browser app code passes `node --check app.js`.
- News JSON is valid; Refresh reloads `news.json`. GitHub Actions fetches RSS feeds twice daily (07:00 and 15:00 India time) after Actions is enabled.
- Document Locker currently saves to this browser/device, with 5 MB per-file and 250 MB per-user quota checks. Firebase Storage and Google Drive sync are not connected in this build.
- Owner tools use Firestore and require publishing `firestore.rules`. Account disabling and provider-managed 2FA are not performed by this static site.
- Work & Service Hub and several Government/Farmer modules remain planned/incomplete; some home-card shortcuts intentionally show a coming-soon notice.
- Existing Firestore paths are retained. Do not reset collections or replace your Firebase project.

## After upload
- Confirm Firebase Authentication authorized domains include your GitHub Pages/custom domain.
- Review the owner UID in `firestore.rules` and `app.js`, then publish Firestore rules in Firebase Console.
- In GitHub, enable Actions and allow workflows to commit `news.json`.
- Test login, add/edit/delete data, backup download/restore, locker, owner controls, and news refresh on a test account before relying on production data.
