# DailyLife Hub

Static frontend for the DailyLife Hub workspace. Includes dashboard, expense manager, digital khata, budget, tasks, calculator, PDF/image tools, quick tools, knowledge search, and authentication screens (login, sign-up, forgot password, OTP entry).

## Important: OTP authentication is not live yet
GitHub Pages serves static files only. The authentication UI is prepared to call a secure backend, but **does not send or verify real OTPs until the backend is deployed and configured**. Set `window.DAILY_LIFE_AUTH_ENDPOINT` to your backend base URL. Required POST routes: `/signup/send-otp`, `/signup/verify-otp`, `/login`, `/password/send-otp`, `/password/verify-otp`.

The backend must securely hash passwords, generate random 6-digit OTPs, store only hashed OTPs, expire OTPs, rate-limit requests/attempts, verify email before account activation, and change passwords only after successful OTP verification. Never put Firebase Admin credentials or email provider secrets in GitHub code. A production implementation can use Firebase/Firestore plus trusted server functions and an email provider. Finance/task data is currently browser-local and not cloud-synced; per-user cloud storage needs authenticated user IDs and database security rules.

## Deploy
Upload all files to repository root and commit. GitHub Pages source: `main` / root.
