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

## Expanded DailyNest + Student Zone update

This update adds the separate Student Zone and the additional personal productivity/finance pages. New personal records are saved in the signed-in user's existing `users/{uid}/appData/main` document under `dailynestExtra` using Firestore merge writes. Existing expense, khata, task, budget, goal and backup fields are retained.

### Student Zone
- Smart Study Planner
- Exam & Result Tracker (marks and percentage)
- Subject-wise Attendance Manager with 75% calculation
- Scholarship & Admission Tracker
- Vacancy & Career Updates directory
- Lecture notes generator from pasted transcript text

### Vacancy website Owner Panel setup (required)
The owner panel is restricted in the app to the configured owner UID. Firestore server rules are the actual security boundary. The included `firestore.rules` file keeps each user's existing `/users/{uid}/...` data private and allows signed-in users to read the public vacancy directory while only the configured owner UID can change it.

1. Open Firebase Console → Firestore Database → Rules.
2. Review the included `firestore.rules` file. If you already have custom rules, merge these match blocks into your current rules rather than blindly replacing rules you rely on.
3. Publish the rules.
4. Upload the ZIP's `index.html`, `app.js`, `styles.css`, and other existing site files to the GitHub Pages repository root.
5. Sign in with the owner account. Owner Control Panel will appear in the navigation. Add official vacancy website links there.

The owner UID is embedded in `app.js` and `firestore.rules` for this project. Do not publish a different owner's UID or service-account credentials.

### Important capability boundaries
- UPI tracking supports manual entries and basic CSV import with duplicate-reference checks. A static website cannot read SMS from other UPI apps. Android SMS automation needs a separate Android app, permissions and Play policy compliance. PDF statement OCR is not included.
- Shopping comparison stores prices entered by the user; it does not scrape live store prices.
- Document Locker stores files in this browser/device using IndexedDB only. It does not upload to Firebase Storage or Google Drive. Browser quota is controlled by the browser/device and may vary.
- The lecture notes generator formats pasted transcript text into a study guide and practice prompts. It does not transcribe uploaded videos or fetch transcripts from video URLs, and it is not a connected generative-AI service. Video/URL transcription and true AI answers require a secure backend and API setup.
- Finance Assistant uses simple on-device calculations and rules, not a bank-connected AI model.
- Bill reminders and calendar entries are shown when the user opens DailyNest; push notifications are not configured.
- Vacancy directory contains links only. Students must verify eligibility, dates and application instructions on the linked official website.

### Data and backups
New student and extra-feature data is saved with Firestore merge mode in the existing account document. JSON backup/restore and automatic daily backups include the new `dailynestExtra` data. Document Locker files remain local to the current browser and are not included in cloud backups.

Keep a fresh JSON backup before replacing deployed files. GitHub Pages deployment and Firestore Rules publication are separate steps; uploading the ZIP to GitHub does not publish Firestore Rules.


## Free setup automation additions
- Installable app shell and basic offline caching are provided by `manifest.webmanifest` and `sw.js`. Firebase login, cloud sync and live data still need internet.
- Optional browser notifications can alert for bills, study plans, exams and scholarship deadlines due today or tomorrow. The user must grant notification permission. Checks run while DailyNest is open or returns to the foreground; this is not guaranteed background push when the browser is closed.
- The daily automatic Firestore backup is now started after the expanded Student Zone data is loaded, so the first backup is less likely to capture empty default arrays. The existing per-user Firestore path is unchanged.
- No paid services are activated. SMS reading, true AI video transcription/generation, Google Drive OAuth, cloud document upload, live product price feeds and server-scheduled push notifications remain outside the free static-site build.


## Scope: 19 Main DailyNest features + 6 Student Zone features

This free-tier package contains the agreed Main DailyNest modules and the separate Student Zone modules. Existing Firebase Authentication and the `users/{uid}/appData/main` document are retained; new structured data is merged under `dailynestExtra`.

### Free-tier behavior and limitations
- UPI: manual entry and CSV import with duplicate-reference checks; the website cannot read SMS from other UPI apps.
- Bank statements: CSV import is supported; PDF statement OCR is not included.
- Shopping: compares prices entered by the user; it does not scrape live retailer prices.
- Document Locker: IndexedDB on the current browser/device only; no Google Drive or Firebase Storage upload.
- Lecture Summarizer: creates a structured draft from pasted transcript text; no video upload, URL transcription, or connected generative-AI service.
- Finance Assistant: rule-based summaries, not a connected AI model.
- Reminders: browser notifications are checked while DailyNest is open; they are not guaranteed background push notifications.
- Vacancy directory: owner-managed website links; the app does not automatically verify or scrape vacancies.
- Android-only SMS access and native push notifications require a separately built Android app and permissions.

No paid service, API, Firebase billing plan, or third-party subscription is activated by this package.


### Smart Shopping & Price Comparison update
- Add the same product from multiple stores (for example, Amazon, Flipkart and a local shop) with the price you see.
- Search saved products, compare each store entry, and see the lowest entered price highlighted.
- Shows product count, price-entry count, lowest entered price and the difference between the highest and lowest entered price per product.
- Optional product links open in a new tab; only HTTP/HTTPS links are displayed.
- Prices are manually entered and may become outdated. Check delivery charges, seller rating, offers and checkout total on the retailer website. No live retailer scraping or automatic price feed is included.
