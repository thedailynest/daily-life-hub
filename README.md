# DailyNest

Static DailyNest web app for GitHub Pages.


## Backup & Restore improvements
- Backup downloads include the signed-in account ID and export timestamp.
- The restore screen shows selected file details and, for valid backups, the backup date plus expense/khata/task counts.
- Validation reports specific problems such as invalid JSON, wrong app, unsupported backup version, another account, or incomplete data.
- Restore downloads a safety copy before writing to Firestore and reports common permission/network failures separately.
- Restore must be tested with a backup belonging to the same signed-in account; never use another user's backup.

## Firebase Authentication setup
- Firebase Authentication → Sign-in method → Email/Password must be enabled.
- Firebase Authentication → Settings → Authorized domains: add `thedailynest.github.io` if it is not already listed.
- Signup creates a Firebase account and sends a verification link (Firebase Email/Password does not send a numeric OTP by default).
- Login is allowed after email verification. Forgot password sends Firebase's password-reset link.
- The Firebase web config is included in `app.js`; it is intended for browser apps. Protect data with Firebase Security Rules; never put service-account keys in this repository.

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


## My Profile
The workspace includes a My Profile page where a signed-in user can view their email and update their display name. The display name is updated in Firebase Authentication and saved in the user's Firestore `users/{uid}/appData/main` document using merge mode, preserving finance data.


## Login email alerts (EmailJS setup required once)
DailyNest attempts to send an email alert after every successful, email-verified login. Login is not blocked if the email service is temporarily unavailable. The alert includes the login email, local date/time, and browser/device user-agent (not an IP address).

1. Create a free account at https://www.emailjs.com/ and connect an email service.
2. Create an Email Template. Set **To Email** to `{{to_email}}`. Suggested subject: `New DailyNest login`.
3. Use these template variables in the email body: `{{app_name}}`, `{{login_email}}`, `{{login_time}}`, `{{device_info}}`.
4. In EmailJS, copy the Service ID, Template ID, and Public Key.
5. Open `app.js` and the `EMAIL_ALERT` object is already configured with the service ID, template ID, and public key for this project. Commit the updated `app.js` to GitHub.
6. Test by logging in with a verified account and check Inbox/Spam.

EmailJS public key is designed for browser use; do not put private keys or email account passwords in `app.js`. Configure EmailJS allowed origins/domain restrictions for `thedailynest.github.io` where available.
