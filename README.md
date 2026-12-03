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


## DailyNest Daily News (RSS headline prototype)

- The homepage now has a compact DailyNest News preview and a separate **Daily News** page. The four existing homepage cards and their layout are retained.
- Users can search headlines and filter by category (India, World, Madhya Pradesh, Education, Jobs, Technology, Business and Sports) and language (Hindi/English).
- The site displays headline, publisher/source, publication time and a link to the original news page. It does **not** copy full articles or generate summaries that are not present in the feed.
- `scripts/update_news.py` reads Google News RSS search feeds and writes a small static `news.json` index. `.github/workflows/update-news.yml` is configured to run twice daily at 07:00 and 15:00 IST, plus manual runs.

### One-time GitHub setup for automatic updates

1. Upload the complete ZIP contents to the repository root, including the `.github/workflows/update-news.yml` file and the `scripts` folder.
2. On GitHub, open **Settings → Actions → General → Workflow permissions**. Select **Read and write permissions** and save. The workflow also requests `contents: write`.
3. Open the **Actions** tab, select **Update DailyNest News**, and choose **Run workflow** once to populate the first headlines.
4. Check the workflow run. If it succeeds, GitHub Actions will commit updated `news.json` automatically on its schedule.

### Feed and usage limitations

- Google News RSS is used as a convenient discovery feed, not as a guaranteed or official news API. Feed availability, ranking, language detection, source labels and redirect links can change. Some stories may be repeated or delayed.
- Only headlines and attribution/link metadata are stored. DailyNest does not republish full article text, images or publisher summaries. Open the original publisher for the complete report.
- Before making DailyNest commercial, monetized or widely redistributing this feed, review the applicable Google News and publisher terms and obtain any permissions required. This prototype is not a legal clearance for redistribution.
- The scheduled updater runs only when GitHub Actions is enabled for the repository. GitHub may delay scheduled jobs; manual workflow dispatch is available.
- If all feeds fail, the script keeps the last successful `news.json` rather than replacing it with an empty list.

### Known safety fixes included in this ZIP

- Guard the optional legacy `date` and `page` elements so the current homepage does not crash when those older dashboard elements are absent.
- Guard optional legacy overview counters in `render()` so their absence does not stop Firestore data loading.
- Service worker cache was versioned and `news.json` is fetched network-first so fresh news is not stuck behind a stale cache.

The ZIP has been checked for JavaScript syntax and Python syntax. Live GitHub Actions execution, publisher-feed availability and Firebase login/cloud sync still need to be tested after upload. No Firestore rules, authentication configuration or cloud user data are changed by this news feature.


## Consolidated homepage/news update
- Restores the approved four-card homepage, live personal snapshot, rule-based assistant and browser voice input.
- Adds Daily News display backed by `news.json`; the GitHub Actions RSS updater is included.
- Existing student and personal-finance modules remain in the richer feature build.
- Voice recognition, notifications and service workers depend on browser support and explicit permissions.
- Features requiring a secure backend, third-party API, native Android access or moderation workflow are not activated by a static GitHub Pages site alone.


Important update note: This package intentionally does not include a replacement `news.json` or an additional scheduled workflow. Keep the existing `news.json` (which already contains fetched headlines) and your current `.github/workflows/main.yml`; it already runs `python scripts/update_news.py`. This avoids replacing live news data with an empty placeholder or creating duplicate schedules.

## Latest consolidated owner + locker update
See `LOCKER-AND-OWNER-SETUP.md` for the confirmed 5 MB per-file / 250 MB per-user locker limits, current device-storage behavior, Owner Console controls, and required Firestore setup. This build does not claim that Drive/Firebase file uploads, Firebase Auth account disabling, global backup restoration, or enforced MFA are active without a trusted backend/provider setup.
