DailyNest Backup Access Fix

What changed:
- Kept Backup & Restore available to every signed-in account through the top navigation.
- Kept the word “Backup” visible on compact/mobile navigation instead of reducing it to an icon.
- Added a direct Backup & Restore shortcut inside My Profile so users can always find it.
- Bumped the service-worker cache version so browsers fetch the updated navigation.

How to use:
1. Replace the files in the GitHub Pages repository with the contents of this project folder.
2. Commit the changes.
3. Open DailyNest and hard-refresh (Ctrl+Shift+R).
4. Open My Profile and click “Open Backup & Restore”, or click “⬇ Backup” in the top bar.

Account safety:
- Each signed-in account can download and restore only its own account backup.
- The restore flow validates the account UID and downloads a safety copy before replacing data.
- Existing Firebase data and authentication are not reset by this update.
- Automatic cloud backups are private under users/{uid}/autoBackups. They are separate per account.
