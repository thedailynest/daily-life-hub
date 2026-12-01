# DailyLife Hub

Responsive starter website with expense tracking, digital khata, monthly budget, savings goal, tasks/notes, calculator, quick tools and topic search.

## Upload to GitHub
1. Open your `daily-life-hub` repository.
2. Click **Add file → Upload files**.
3. Upload `index.html`, `styles.css` and `app.js` together from this ZIP (extract it first).
4. Commit changes.
5. Go to **Settings → Pages**.
6. Select **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.

## Important limitations
- This is a front-end prototype, not a production-ready multi-user service.
- Finance, khata, budget and task data are stored only in the current browser using localStorage. There is no real login, secure account or cloud sync yet. Do not enter sensitive financial data.
- Knowledge Search currently uses a Wikipedia summary endpoint and external YouTube/web search links. AI-generated answers, direct YouTube API results and richer PDF discovery require a secure backend/API integration.
- PDF merge/split/compression are not implemented yet. Image compression and image-to-print dialog are basic browser tools.
- QR code generation sends the entered text to a third-party service; do not enter private information.
- Before public launch, add secure authentication, database access policies, privacy policy, backups, API key protection and security testing.
