---
name: banagar-release
description: Check a Banagar PWA release before publishing, including Persian search, mobile layouts, version files and offline updates.
---
Use a disposable local browser profile with sample records. Run node docs/test15.cjs and node --check sw.js from the app root. Compare APP_VERSION, version.json and the service worker cache name. Verify the SHA-256 of every manifest entry after the last edit. Keep the executable UI in index.html for compatibility with the V14 updater. Run docs/mobile.html through a localhost server and sign in with a test account. Inspect 320, 360, 390, 430 and 768 CSS pixel widths. Check menus, RTL text, dialogs, keyboard, sleep and resume on real Android and iOS devices separately. Test offline reload and rollback on a disposable copy. Report observed results separately from untested steps. Exclude backups and user data from distribution.
