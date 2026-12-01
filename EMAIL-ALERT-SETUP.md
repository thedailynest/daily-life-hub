# DailyNest Login Email Alert — one-time setup

This update includes My Profile and the login-alert sending code. To actually deliver emails, connect EmailJS once:

1. Open https://www.emailjs.com/ and create/sign in to an account.
2. Add an Email Service and connect the mailbox that will send DailyNest alerts.
3. Create an Email Template. Set **To Email** to `{{to_email}}`.
4. Suggested subject: `New DailyNest login`.
5. Add this body (you can style it):

Hello,

A successful login to {{app_name}} was detected.

Account: {{login_email}}
Time: {{login_time}}
Device / browser: {{device_info}}

If this wasn't you, reset your DailyNest password immediately.

6. Copy your Service ID, Template ID, and Public Key from EmailJS.
7. Open `app.js` and replace the three `YOUR_EMAILJS_...` values in the `EMAIL_ALERT` object. Save and commit.
8. Login to DailyNest and check Inbox/Spam.

The alert is attempted after each successful, email-verified login. It includes browser/device information and date/time, not a verified physical location or IP address. Login still works if EmailJS is unavailable. Restrict the EmailJS allowed origin to `https://thedailynest.github.io` where supported. Never place an email password or EmailJS private key in website code.
