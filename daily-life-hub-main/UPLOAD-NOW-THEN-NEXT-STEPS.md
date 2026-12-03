# DailyNest — upload baseline and next steps

## Upload this one ZIP
1. Keep a backup copy of the current GitHub repository first.
2. Extract this ZIP on your computer.
3. Open the `daily-life-hub-main` folder.
4. Upload/replace the repository files with the contents of that folder (including `.github/workflows/`).
5. Commit and push. Do not delete the Firebase project or Firestore data.

## Important status
This is a consolidated working baseline assembled from the latest available DailyNest project files. It is NOT a claim that every feature in the long-term feature list is complete.

- Browser app code passes `node --check app.js`.
- News JSON is valid; the Refresh button reloads `news.json`. GitHub Actions fetches RSS feeds twice daily (07:00 and 15:00 India time) after the workflow is enabled in the repository.
- Document Locker currently saves to this browser/device, with 5 MB per-file and 250 MB per-user quota checks. Firebase Storage and Google Drive sync are not connected in this build.
- Owner tools use Firestore and require publishing the included `firestore.rules`. Account disabling and provider-managed 2FA are not performed by this static site.
- Work & Service Hub and several Government/Farmer modules remain planned/incomplete; some home-card shortcuts intentionally show a coming-soon notice.
- Existing Firestore paths are retained. Do not reset collections or replace your Firebase project.

## Before going live
- Verify Firebase Authentication authorized domains include your GitHub Pages/custom domain.
- Publish `firestore.rules` in the Firebase Console only after reviewing the owner UID in the rules and `app.js`.
- In GitHub, enable Actions and allow the workflow to commit `news.json`.
- Test login, add/edit/delete data, backup download/restore, locker, owner controls, and news refresh on a test account before relying on production data.
