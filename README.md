# DailyNest

Static DailyNest web app for GitHub Pages.

## Firebase Authentication setup
- Firebase Authentication → Sign-in method → Email/Password must be enabled.
- Firebase Authentication → Settings → Authorized domains: add `thedailynest.github.io` if it is not already listed.
- Signup creates a Firebase account and sends a verification link (Firebase Email/Password does not send a numeric OTP by default).
- Login is allowed after email verification. Forgot password sends Firebase's password-reset link.
- The Firebase web config is included in `app.js`; it is intended for browser apps. Protect data with Firebase Security Rules; never put service-account keys in this repository.

## Current data storage
Expense, khata, budget, savings goal and task data are still stored in this browser's localStorage. They are not yet synced to Firebase Cloud Firestore and do not automatically follow the user to another device.

## Deploy
Upload `index.html`, `styles.css`, `app.js`, and this README to the repository root and commit. GitHub Pages should deploy from `main` / root.


## Firestore cloud sync setup

DailyNest now stores the signed-in user's expenses, Digital Khata entries, tasks, monthly budget, and savings goal in Cloud Firestore at `users/{uid}/appData/main`.

1. In Firebase Console, open Firestore Database → Rules.
2. Confirm these rules are published (the app stores each user's data under their own UID):

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null
                         && request.auth.uid == userId;
    }
  }
}
```

3. Deploy the updated `app.js` to the root of the GitHub repository. Keep `index.html` and `styles.css` unchanged.
4. Open the website, log in with a verified email, and add a test expense. The first login copies existing data from that browser to Firestore if no cloud record exists yet.

Note: existing browser data is initially migrated only from the browser/device used for the first login. Data already stored in another browser/device is not automatically merged. Use the same account to see the cloud data across devices.
